-- Test de la migration préparatoire Data Lab (permissions, idempotence).
-- À exécuter sur une base de test APRÈS la migration :
--   psql "$TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/datalab_ingestion.test.sql
-- Chaque vérification lève une exception en cas d'échec. Ne jamais lancer en production.

-- 1. service_role : ingestion et idempotence
set role service_role;
select public.datalab_ingest(
  '[{"event_id":"11111111-1111-4111-8111-111111111111","event":"article_opened","schema_version":1,"stream":"usage","occurred_on":"2026-10-07","app_version":"1.0.0","ui_language":"wo","props":{}},
    {"event_id":"22222222-2222-4222-8222-222222222222","event":"privacy_consent_changed","schema_version":1,"stream":"audit","occurred_on":"2026-10-07","app_version":"1.0.0","ui_language":"fr","props":{"scope":"analytics","granted":false,"notice_version":"v1"}}]'::jsonb,
  '[{"counter_id":"33333333-3333-4333-8333-333333333333","event":"app_mode_discret_enabled","week_start":"2026-09-28","ui_language":"fr","app_version":"1.0.0","count":1}]'::jsonb
);
-- Renvoi identique (réponse perdue) : rien ne doit être compté deux fois.
select public.datalab_ingest(
  '[{"event_id":"11111111-1111-4111-8111-111111111111","event":"article_opened","schema_version":1,"stream":"usage","occurred_on":"2026-10-07","app_version":"1.0.0","ui_language":"wo","props":{}}]'::jsonb,
  '[{"counter_id":"33333333-3333-4333-8333-333333333333","event":"app_mode_discret_enabled","week_start":"2026-09-28","ui_language":"fr","app_version":"1.0.0","count":1}]'::jsonb
);
reset role;

do $$
begin
  if (select count(*) from datalab.usage_events) <> 1 then raise exception 'usage_events: % au lieu de 1', (select count(*) from datalab.usage_events); end if;
  if (select count(*) from datalab.consent_audit) <> 1 then raise exception 'consent_audit attendu 1'; end if;
  if exists (select 1 from datalab.usage_events where event = 'privacy_consent_changed') then raise exception 'audit mélangé à usage'; end if;
  if (select count from datalab.weekly_counters) <> 1 then raise exception 'compteur compté deux fois'; end if;
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'datalab' and column_name ~ '(user|device|ip|install|session)'
  ) then raise exception 'colonne identifiante présente dans datalab'; end if;
end $$;

-- 2. anon et authenticated : aucun accès au Data Lab
do $$
declare
  role_name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    execute format('set local role %I', role_name);
    begin
      perform public.datalab_ingest('[]'::jsonb, '[]'::jsonb);
      raise exception '% peut appeler datalab_ingest', role_name;
    exception when insufficient_privilege then null;
    end;
    begin
      perform 1 from datalab.usage_events;
      raise exception '% peut lire datalab.usage_events', role_name;
    exception when insufficient_privilege then null;
    end;
    begin
      perform public.datalab_purge_expired(interval '1 day');
      raise exception '% peut purger', role_name;
    exception when insufficient_privilege then null;
    end;
    reset role;
  end loop;
end $$;

-- 3. Durcissements : compteur de lectures fermé à anon, déclencheur non exposé
do $$
begin
  set local role anon;
  begin
    perform public.increment_article_read(1);
    raise exception 'anon peut incrémenter le compteur de lectures';
  exception when insufficient_privilege then null;
  end;
  reset role;

  set local role authenticated;
  perform public.increment_article_read(1);
  begin
    perform public.handle_new_user();
    raise exception 'authenticated peut exécuter handle_new_user';
  exception when insufficient_privilege then null;
  end;
  reset role;

  if not exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'set_updated_at'
      and array_to_string(p.proconfig, ',') like 'search_path=%'
  ) then raise exception 'set_updated_at sans search_path figé'; end if;
end $$;

-- 4. Contraintes : une langue ou une version inattendue est refusée
do $$
begin
  begin
    insert into datalab.usage_events (event_id, event, schema_version, occurred_on, app_version, ui_language)
    values (gen_random_uuid(), 'article_opened', 1, current_date, '1.0.0', 'en');
    raise exception 'langue invalide acceptée';
  exception when check_violation then null;
  end;
end $$;

select 'datalab_ingestion.test.sql : OK' as result;

-- 5. Comptes pour les KPI (migration 20261009100000) : agrégés, réservés à service_role
do $$
declare
  role_name text;
  total bigint;
begin
  set local role service_role;
  select sum(n) into total from public.datalab_event_counts('2026-10-01', '2026-10-07');
  reset role;
  if total is distinct from 1 then raise exception 'comptes KPI : % au lieu de 1', total; end if;

  if exists (
    select 1 from public.datalab_event_counts('2026-10-01', '2026-10-07') where event = 'privacy_consent_changed'
  ) then raise exception 'audit des consentements mélangé aux comptes d''usage'; end if;

  if exists (select 1 from public.datalab_event_counts(current_date - 1, current_date)) then
    raise exception 'période non close acceptée';
  end if;

  foreach role_name in array array['anon', 'authenticated'] loop
    execute format('set local role %I', role_name);
    begin
      perform public.datalab_event_counts('2026-10-01', '2026-10-07');
      raise exception '% peut lire les comptes KPI', role_name;
    exception when insufficient_privilege then null;
    end;
    reset role;
  end loop;
end $$;

select 'datalab_kpi_counts : OK' as result;
