-- =============================================================================
-- Comptes anonymes : appareils de test et comptes vides.
--
-- Chaque installation (ou navigateur, fenêtre privée, réinstallation,
-- « Effacer mes données ») reçoit un compte anonyme : les essais de l'équipe
-- gonflent le nombre de comptes. Pas de rapprochement par adresse IP (IP
-- partagées par les opérateurs mobiles et les familles : risque de mélanger
-- les données de santé de plusieurs femmes ; donnée personnelle).
--
-- 1. public.test_accounts : comptes marqués « appareil de test » depuis
--    l'écran caché /appareil-test (RPC set_test_account, compte courant
--    seulement). Aucune lecture client.
-- 2. public.account_stats() : comptes réels (hors test), comptes vides,
--    comptes actifs ; service_role seulement (éditeur SQL).
-- 3. public.purge_empty_anonymous_accounts(p_dry_run) : supprime (via
--    delete_user_data) les comptes anonymes SANS AUCUNE donnée et inactifs
--    depuis 30 jours. Par défaut : simulation (ne supprime rien). Pas de
--    planification ici : elle est ajoutée après accord de la responsable.
-- Rejouable.
-- =============================================================================

create table if not exists public.test_accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.test_accounts enable row level security;
revoke all on public.test_accounts from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on public.test_accounts from anon, authenticated';
  end if;
end
$$;

-- Marque (ou démarque) le compte COURANT comme appareil de test. Renvoie
-- l'état final. Aucun autre compte ne peut être visé.
create or replace function public.set_test_account(p_on boolean default true)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'authentication required' using errcode = 'PT401';
  end if;
  if coalesce(p_on, true) then
    insert into public.test_accounts (user_id) values (v_uid) on conflict (user_id) do nothing;
    return true;
  end if;
  delete from public.test_accounts where user_id = v_uid;
  return false;
end;
$$;

-- Vrai si un compte n'a aucune donnée personnelle enregistrée (les lignes
-- créées automatiquement à l'inscription, profiles et user_preferences sans
-- tranche d'âge, ne comptent pas).
create or replace function public.account_is_empty(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not (
    exists (select 1 from public.appointments t where t.user_id = p_user_id)
    or exists (select 1 from public.article_favorites t where t.user_id = p_user_id)
    or exists (select 1 from public.community_messages t where t.user_id = p_user_id)
    or exists (select 1 from public.community_message_reports t where t.reporter_user_id = p_user_id)
    or exists (select 1 from public.community_profiles t where t.user_id = p_user_id)
    or exists (select 1 from public.community_moderators t where t.user_id = p_user_id)
    or exists (select 1 from public.community_bans t where t.user_id = p_user_id)
    or exists (select 1 from public.cycle_daily_logs t where t.user_id = p_user_id)
    or exists (select 1 from public.cycle_data t where t.user_id = p_user_id)
    or exists (select 1 from public.cycle_pill_logs t where t.user_id = p_user_id)
    or exists (select 1 from public.cycle_symptom_logs t where t.user_id = p_user_id)
    or exists (select 1 from public.feedback_entries t where t.user_id = p_user_id)
    or exists (select 1 from public.glossary_views t where t.user_id = p_user_id)
    or exists (select 1 from public.journal_entries t where t.user_id = p_user_id)
    or exists (select 1 from public.orientation_sessions t where t.user_id = p_user_id)
    or exists (select 1 from public.sensitive_orientation_sessions t where t.user_id = p_user_id)
    or exists (select 1 from public.quick_access_items t where t.user_id = p_user_id)
    or exists (select 1 from public.raffle_entries t where t.user_id = p_user_id)
    or exists (select 1 from public.raffle_winners t where t.user_id = p_user_id)
    or exists (select 1 from public.user_preferences t where t.user_id = p_user_id and t.age_range is not null)
  );
$$;

-- Dernière activité connue d'un compte (connexion ou rafraîchissement de session).
create or replace function public.account_last_seen(p_user_id uuid)
returns timestamptz
language sql
stable
security definer
set search_path = ''
as $$
  select greatest(
    (select coalesce(u.last_sign_in_at, u.created_at) from auth.users u where u.id = p_user_id),
    (select max(coalesce(s.refreshed_at, s.updated_at, s.created_at)) from auth.sessions s where s.user_id = p_user_id)
  );
$$;

-- Chiffres pour l'équipe (éditeur SQL) : select * from public.account_stats();
create or replace function public.account_stats()
returns table (
  total_accounts bigint,
  test_accounts bigint,
  real_accounts bigint,
  real_with_data bigint,
  real_active_30d bigint,
  empty_inactive_30d bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  with a as (
    select u.id,
           exists (select 1 from public.test_accounts t where t.user_id = u.id) as is_test,
           public.account_is_empty(u.id) as is_empty,
           public.account_last_seen(u.id) as last_seen,
           coalesce(u.is_anonymous, false) as is_anon
    from auth.users u
  )
  select count(*),
         count(*) filter (where is_test),
         count(*) filter (where not is_test),
         count(*) filter (where not is_test and not is_empty),
         count(*) filter (where not is_test and last_seen >= now() - interval '30 days'),
         count(*) filter (where is_anon and is_empty and last_seen < now() - interval '30 days')
  from a;
$$;

-- Nettoyage des comptes anonymes vides et inactifs depuis 30 jours.
-- p_dry_run = true (défaut) : compte seulement, ne supprime rien.
create or replace function public.purge_empty_anonymous_accounts(p_dry_run boolean default true)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_count integer := 0;
begin
  for v_id in
    select u.id
    from auth.users u
    where coalesce(u.is_anonymous, false)
      and u.created_at < now() - interval '30 days'
      and public.account_last_seen(u.id) < now() - interval '30 days'
      and public.account_is_empty(u.id)
  loop
    if not coalesce(p_dry_run, true) then
      perform public.delete_user_data(v_id);
    end if;
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

do $$
declare
  fn text;
begin
  foreach fn in array array[
    'public.set_test_account(boolean)',
    'public.account_is_empty(uuid)',
    'public.account_last_seen(uuid)',
    'public.account_stats()',
    'public.purge_empty_anonymous_accounts(boolean)'
  ]
  loop
    execute format('revoke all on function %s from public', fn);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on function %s from anon, authenticated', fn);
      execute format('grant execute on function %s to service_role', fn);
    end if;
  end loop;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function public.set_test_account(boolean) to authenticated';
  end if;
end
$$;
