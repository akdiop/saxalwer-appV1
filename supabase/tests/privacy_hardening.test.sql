-- Test de 20261012130000_privacy_hardening.sql (base de test uniquement).
--   psql "$TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/privacy_hardening.test.sql
-- Données fictives. Chaque vérification lève une exception en cas d'échec.
-- Ne jamais lancer en production.

-- Colonnes d'auth présentes en production mais absentes des stubs locaux.
alter table auth.users add column if not exists last_sign_in_at timestamptz;
create table if not exists auth.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  refreshed_at timestamp
);

create or replace function pg_temp.expect_denied(sql text, label text) returns void language plpgsql as $$
begin
  begin
    execute sql;
  exception when insufficient_privilege then
    return;
  end;
  raise exception 'devait être refusé : %', label;
end $$;
grant execute on function pg_temp.expect_denied(text, text) to anon, authenticated;

-- Deux utilisatrices fictives, une ancienne inactive.
insert into auth.users (id, is_anonymous, created_at, last_sign_in_at) values
  ('11111111-1111-1111-1111-111111111111', true, now(), now()),
  ('22222222-2222-2222-2222-222222222222', true, now(), now()),
  ('33333333-3333-3333-3333-333333333333', true, now() - interval '2 years', now() - interval '2 years');
insert into auth.sessions (user_id, refreshed_at) values
  ('33333333-3333-3333-3333-333333333333', (now() - interval '20 months')::timestamp);

insert into public.journal_entries (user_id, mood, content) values
  ('11111111-1111-1111-1111-111111111111', 'calme', 'note fictive'),
  ('33333333-3333-3333-3333-333333333333', 'calme', 'note fictive ancienne');
insert into public.community_profiles (participant_key, user_id, pseudonym) values
  ('pk-1', '11111111-1111-1111-1111-111111111111', 'Baobab'),
  ('pk-2', '22222222-2222-2222-2222-222222222222', 'Fromager');
insert into public.community_messages (room_id, participant_key, user_id, user_name, text) values
  ('soutien', 'pk-1', '11111111-1111-1111-1111-111111111111', 'Baobab', 'message fictif');
insert into public.community_room_memberships (room_id, participant_key, user_id, user_name) values
  ('soutien', 'pk-1', '11111111-1111-1111-1111-111111111111', 'Baobab');
-- Depuis 20261211090000, les salons adultes ne sont lisibles que par les
-- adultes (âge inconnu = mineure) : les deux comptes fictifs sont adultes.
update public.user_preferences set age_range = '25-34'
  where user_id in ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');
insert into public.health_professionals (full_name, email, phone, status, consent_directory, consent_contact_display)
  values ('Dr Fictif', 'dr@exemple.sn', '770000000', 'approved', true, false);
insert into public.health_professionals (full_name, email, status, consent_directory, created_at) values
  ('Demande ancienne', 'old@exemple.sn', 'pending', true, now() - interval '13 months'),
  ('Demande récente', 'new@exemple.sn', 'pending', true, now());
insert into public.api_rate_limits (bucket_key, window_start, request_count, updated_at) values
  ('chat-assistant:ip:192.0.2.1', now() - interval '3 days', 1, now() - interval '3 days'),
  ('chat-assistant:ip:192.0.2.2', now(), 1, now());
insert into public.contact_messages (name, email, message, created_at) values
  ('Ancienne', 'a@exemple.sn', 'vieux', now() - interval '13 months'),
  ('Récente', 'r@exemple.sn', 'récent', now());

-- Annuaire : plus aucune lecture publique.
set role anon;
select pg_temp.expect_denied('select phone from public.health_professionals', 'lecture anonyme de l''annuaire');
reset role;
set role authenticated;
select pg_temp.expect_denied('select email from public.health_professionals', 'lecture authentifiée de l''annuaire');

-- Communauté vue par une autre utilisatrice.
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
select pg_temp.expect_denied('select user_id from public.community_messages', 'user_id des messages');
do $$ begin
  if (select count(*) from public.community_messages) <> 1 then
    raise exception 'les messages du salon doivent rester lisibles';
  end if;
  -- Invisible : zéro ligne (privacy_hardening) ou plus aucun droit
  -- (20261211090000).
  begin
    if (select count(*) from public.community_room_memberships) <> 0 then
      raise exception 'l''appartenance d''une autre doit être invisible';
    end if;
  exception when insufficient_privilege then
    null;
  end;
end $$;

-- Anonyme sans session : suppression refusée.
reset role;
set role anon;
select pg_temp.expect_denied('select public.delete_my_account()', 'suppression par un rôle anonyme');
select pg_temp.expect_denied('select public.purge_personal_data()', 'purge par un rôle anonyme');
reset role;
set role authenticated;
select pg_temp.expect_denied($q$select public.delete_user_data('22222222-2222-2222-2222-222222222222')$q$, 'suppression du compte d''une autre');

-- L'utilisatrice 1 supprime son compte.
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
select public.delete_my_account();
reset role;
do $$ begin
  if exists (select 1 from auth.users where id = '11111111-1111-1111-1111-111111111111') then
    raise exception 'compte non supprimé';
  end if;
  if exists (select 1 from public.journal_entries where user_id = '11111111-1111-1111-1111-111111111111')
     or exists (select 1 from public.community_messages where user_id = '11111111-1111-1111-1111-111111111111')
     or exists (select 1 from public.community_profiles where user_id = '11111111-1111-1111-1111-111111111111') then
    raise exception 'données restantes après suppression';
  end if;
  if not exists (select 1 from auth.users where id = '22222222-2222-2222-2222-222222222222') then
    raise exception 'le compte d''une autre a été supprimé';
  end if;
end $$;

-- Purge.
do $$
declare result jsonb := public.purge_personal_data();
begin
  if (result->>'accounts')::int <> 1 then raise exception 'purge comptes : %', result; end if;
  if exists (select 1 from auth.users where id = '33333333-3333-3333-3333-333333333333') then
    raise exception 'compte inactif non purgé';
  end if;
  if not exists (select 1 from auth.users where id = '22222222-2222-2222-2222-222222222222') then
    raise exception 'compte actif purgé à tort';
  end if;
  if (select count(*) from public.api_rate_limits) <> 1 then raise exception 'purge des compteurs IP'; end if;
  if (select count(*) from public.contact_messages) <> 1 then raise exception 'purge des messages de contact'; end if;
  if (select count(*) from public.health_professionals) <> 2 then
    raise exception 'purge annuaire : la fiche publiée et la demande récente doivent rester';
  end if;
end $$;

\echo 'privacy_hardening : toutes les vérifications passent'
