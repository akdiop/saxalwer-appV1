-- =============================================================================
-- PRÉPARATOIRE — NE PAS APPLIQUER sans validation explicite.
-- Placée hors de supabase/migrations/ pour qu'aucun `supabase db push` ne
-- l'applique par mégarde. À déplacer dans migrations/ le jour de la décision,
-- APRÈS avoir rapatrié dans le dépôt l'état réel de la base (écart constaté
-- en phase A : tables principales hors historique, migration raffle absente).
-- =============================================================================
--
-- 1. Stockage du Data Lab, séparé et fermé :
--    - schéma `datalab` non exposé par l'API (aucun droit pour anon/authenticated) ;
--    - aucun identifiant d'utilisatrice, d'appareil ni d'adresse IP ;
--    - écriture uniquement via public.datalab_ingest, exécutable par service_role seul
--      (appelée par la fonction Edge datalab-ingest après validation complète) ;
--    - flux « audit » (consentements) dans une table distincte du flux « usage ».
-- 2. Durcissements issus de l'audit (phase A).

create schema if not exists datalab;
revoke all on schema datalab from public, anon, authenticated;

create table if not exists datalab.usage_events (
  event_id uuid primary key,
  event text not null,
  schema_version smallint not null check (schema_version = 1),
  occurred_on date not null,
  app_version text not null check (app_version ~ '^(\d{1,3}\.\d{1,3}\.\d{1,3}|unknown)$'),
  ui_language text not null check (ui_language in ('fr', 'wo')),
  props jsonb not null default '{}'::jsonb check (jsonb_typeof(props) = 'object'),
  received_on date not null default current_date
);

-- Journal d'audit des consentements (catalogue : « horodatage sécurisé dans
-- système autorisé ») : l'horodatage fiable est celui du serveur.
create table if not exists datalab.consent_audit (
  event_id uuid primary key,
  scope text not null check (scope in ('app_terms', 'chatbot', 'analytics', 'research')),
  granted boolean not null,
  notice_version text not null check (notice_version ~ '^v\d{1,3}$'),
  occurred_on date not null,
  received_at timestamptz not null default now()
);

create table if not exists datalab.weekly_counters (
  event text not null,
  week_start date not null,
  ui_language text not null check (ui_language in ('fr', 'wo')),
  app_version text not null,
  count bigint not null default 0 check (count >= 0),
  primary key (event, week_start, ui_language, app_version)
);

-- Reçus d'idempotence : un compteur renvoyé (réponse perdue) n'est compté qu'une fois.
create table if not exists datalab.counter_receipts (
  counter_id uuid primary key,
  received_on date not null default current_date
);

alter table datalab.usage_events enable row level security;
alter table datalab.consent_audit enable row level security;
alter table datalab.weekly_counters enable row level security;
alter table datalab.counter_receipts enable row level security;
revoke all on all tables in schema datalab from public, anon, authenticated;

create or replace function public.datalab_ingest(p_events jsonb, p_aggregates jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  item jsonb;
  stored_events integer := 0;
  stored_counters integer := 0;
  receipt_inserted integer;
begin
  for item in select * from jsonb_array_elements(coalesce(p_events, '[]'::jsonb)) loop
    if item->>'stream' = 'audit' then
      insert into datalab.consent_audit (event_id, scope, granted, notice_version, occurred_on)
      values (
        (item->>'event_id')::uuid,
        item->'props'->>'scope',
        (item->'props'->>'granted')::boolean,
        item->'props'->>'notice_version',
        (item->>'occurred_on')::date
      )
      on conflict (event_id) do nothing;
    elsif item->>'stream' = 'usage' then
      insert into datalab.usage_events (event_id, event, schema_version, occurred_on, app_version, ui_language, props)
      values (
        (item->>'event_id')::uuid,
        item->>'event',
        (item->>'schema_version')::smallint,
        (item->>'occurred_on')::date,
        item->>'app_version',
        item->>'ui_language',
        coalesce(item->'props', '{}'::jsonb)
      )
      on conflict (event_id) do nothing;
    else
      continue;
    end if;
    get diagnostics receipt_inserted = row_count;
    stored_events := stored_events + receipt_inserted;
  end loop;

  for item in select * from jsonb_array_elements(coalesce(p_aggregates, '[]'::jsonb)) loop
    insert into datalab.counter_receipts (counter_id)
    values ((item->>'counter_id')::uuid)
    on conflict (counter_id) do nothing;
    get diagnostics receipt_inserted = row_count;
    if receipt_inserted = 1 then
      insert into datalab.weekly_counters (event, week_start, ui_language, app_version, count)
      values (
        item->>'event',
        (item->>'week_start')::date,
        item->>'ui_language',
        item->>'app_version',
        (item->>'count')::bigint
      )
      on conflict (event, week_start, ui_language, app_version)
      do update set count = datalab.weekly_counters.count + excluded.count;
      stored_counters := stored_counters + 1;
    end if;
  end loop;

  return jsonb_build_object('events', stored_events, 'counters', stored_counters);
end;
$$;

revoke all on function public.datalab_ingest(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.datalab_ingest(jsonb, jsonb) to service_role;

-- Conservation : DURÉES À VALIDER (protection des données / CDP) avant
-- planification. Aucune tâche planifiée n'est créée ici.
create or replace function public.datalab_purge_expired(
  p_event_retention interval,
  p_receipt_retention interval default interval '90 days'
)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from datalab.usage_events where received_on < current_date - p_event_retention;
  delete from datalab.counter_receipts where received_on < current_date - p_receipt_retention;
$$;

revoke all on function public.datalab_purge_expired(interval, interval) from public, anon, authenticated;
grant execute on function public.datalab_purge_expired(interval, interval) to service_role;

-- -----------------------------------------------------------------------------
-- Durcissements issus de l'audit (phase A)
-- -----------------------------------------------------------------------------

-- Le compteur de lectures n'est plus appelable sans session ; l'app ne l'appelle
-- plus qu'avec le consentement statistiques.
revoke execute on function public.increment_article_read(integer) from public, anon;

-- Fonction de déclencheur : n'a pas à être exposée en RPC.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- search_path figé (alerte « Function Search Path Mutable »).
alter function public.set_updated_at() set search_path = public;
