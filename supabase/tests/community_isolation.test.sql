-- Test de 20261211090000_secure_community_anonymity_and_age.sql (base de test uniquement).
--   psql "$TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/community_isolation.test.sql
-- Données fictives. Chaque vérification lève une exception en cas d'échec.
-- Ne jamais lancer en production.
--
-- Prouve :
--   1. participant_key (et user_id, user_name) illisibles par anon et authenticated ;
--   2. aucune écriture directe (INSERT/UPDATE/DELETE) sur les tables de la communauté ;
--   3. une mineure (ou âge inconnu) ne voit ni n'écrit dans un salon adulte, et inversement ;
--   4. les identifiants d'autrice renvoyés ne permettent de relier ni deux salons,
--      ni un message anonyme à son autrice ;
--   5. la tranche d'âge ne peut pas être relevée directement par la cliente.

create or replace function pg_temp.expect_denied(sql text, label text) returns void language plpgsql as $$
begin
  begin
    execute sql;
  exception when insufficient_privilege then
    return;
  end;
  raise exception 'devait être refusé : %', label;
end $$;

create or replace function pg_temp.expect_state(sql text, state text, label text) returns void language plpgsql as $$
declare
  got text;
begin
  begin
    execute sql;
  exception when others then
    got := sqlstate;
    if got = state then
      return;
    end if;
    raise exception 'attendu % mais obtenu % : %', state, got, label;
  end;
  raise exception 'devait échouer (%) : %', state, label;
end $$;

grant execute on function pg_temp.expect_denied(text, text) to anon, authenticated, service_role;
grant execute on function pg_temp.expect_state(text, text, text) to anon, authenticated, service_role;

-- Quatre comptes fictifs : deux adultes, une 15-17 ans, une d'âge inconnu.
insert into auth.users (id, is_anonymous) values
  ('a0000000-0000-4000-8000-00000000000a', true),
  ('b0000000-0000-4000-8000-00000000000b', true),
  ('c0000000-0000-4000-8000-00000000000c', true),
  ('d0000000-0000-4000-8000-00000000000d', true);
update public.user_preferences set age_range = '25-34'
  where user_id in ('a0000000-0000-4000-8000-00000000000a', 'b0000000-0000-4000-8000-00000000000b');
update public.user_preferences set age_range = '15-17'
  where user_id = 'c0000000-0000-4000-8000-00000000000c';
-- d : age_range NULL.

-- ---------------------------------------------------------------------------
-- Écritures via les RPC (rôle de la fonction community)
-- ---------------------------------------------------------------------------
set role service_role;

select * from public.community_post_message('a0000000-0000-4000-8000-00000000000a', 'soutien', 'message fictif 1', false);
select * from public.community_post_message('a0000000-0000-4000-8000-00000000000a', 'soutien', 'message fictif 2', false);
select * from public.community_post_message('a0000000-0000-4000-8000-00000000000a', 'soutien', 'message fictif anonyme', true);
select * from public.community_post_message('a0000000-0000-4000-8000-00000000000a', 'contraception', 'message fictif 3', false);
select * from public.community_post_message('c0000000-0000-4000-8000-00000000000c', 'ados-soutien', 'message fictif ado', false);

-- Cloisonnement par âge dans les RPC.
select pg_temp.expect_state($q$select public.community_post_message('c0000000-0000-4000-8000-00000000000c', 'soutien', 'x', false)$q$, 'PT403', 'mineure qui écrit dans un salon adulte');
select pg_temp.expect_state($q$select public.community_post_message('a0000000-0000-4000-8000-00000000000a', 'ados-soutien', 'x', false)$q$, 'PT403', 'adulte qui écrit dans un salon ados');
select pg_temp.expect_state($q$select public.community_post_message('d0000000-0000-4000-8000-00000000000d', 'soutien', 'x', false)$q$, 'PT403', 'âge inconnu qui écrit dans un salon adulte');
select pg_temp.expect_state($q$select * from public.community_list_messages('c0000000-0000-4000-8000-00000000000c', 'soutien')$q$, 'PT403', 'mineure qui lit un salon adulte');
select pg_temp.expect_state($q$select * from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'ados-soutien')$q$, 'PT403', 'adulte qui lit un salon ados');
select pg_temp.expect_state($q$select * from public.community_room_identity('c0000000-0000-4000-8000-00000000000c', 'intimite')$q$, 'PT403', 'mineure qui rejoint un salon adulte');
select pg_temp.expect_state($q$select * from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'inconnu')$q$, 'PT404', 'salon inconnu');

-- Bornes de taille.
select pg_temp.expect_state($q$select public.community_post_message('b0000000-0000-4000-8000-00000000000b', 'soutien', '   ', false)$q$, 'PT400', 'message vide');
select pg_temp.expect_state($q$select public.community_post_message('b0000000-0000-4000-8000-00000000000b', 'soutien', repeat('x', 1001), false)$q$, 'PT400', 'message trop long');

do $$
declare
  key_soutien text;
  key_contraception text;
  key_anonymous text;
  pk text;
  stable_name text;
  n int;
begin
  select cp.participant_key, cp.pseudonym into pk, stable_name
  from public.community_profiles cp where cp.user_id = 'a0000000-0000-4000-8000-00000000000a';

  -- Vue par une autre adulte (b).
  select count(*), count(distinct author_key) into n, key_soutien
  from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'soutien')
  where not anonymous;
  if n <> 2 or key_soutien <> '1' then
    raise exception 'les deux messages visibles de a dans un salon doivent partager un identifiant (n=%, clés=%)', n, key_soutien;
  end if;

  select author_key into key_soutien
  from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'soutien') where not anonymous limit 1;
  select author_key into key_contraception
  from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'contraception') limit 1;
  select author_key into key_anonymous
  from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'soutien') where anonymous;

  if key_soutien = key_contraception then
    raise exception 'même identifiant d''autrice dans deux salons : recoupement possible';
  end if;
  if key_anonymous = key_soutien then
    raise exception 'message anonyme relié aux messages visibles de son autrice';
  end if;
  if position(pk in key_soutien || key_contraception || key_anonymous) > 0
     or position(replace(pk, '-', '') in key_soutien || key_contraception || key_anonymous) > 0 then
    raise exception 'participant_key exposé dans un identifiant d''autrice';
  end if;
  if exists (
    select 1 from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'soutien')
    where anonymous and display_name <> 'Anonyme'
  ) then
    raise exception 'un message anonyme affiche un pseudonyme';
  end if;
  if exists (
    select 1 from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'soutien')
    where is_own
  ) then
    raise exception 'is_own vrai pour les messages d''une autre';
  end if;
  if (select count(*) from public.community_list_messages('a0000000-0000-4000-8000-00000000000a', 'soutien') where is_own) <> 3 then
    raise exception 'is_own doit être vrai pour ses propres messages';
  end if;
end $$;

-- Tranche d'âge : verrou 15-17 -> adulte, âge inconnu -> adulte possible.
do $$
begin
  if public.community_set_age_range('c0000000-0000-4000-8000-00000000000c', '25-34') <> 'teen' then
    raise exception 'une 15-17 ans ne doit pas pouvoir repasser adulte';
  end if;
  if (select age_range from public.user_preferences where user_id = 'c0000000-0000-4000-8000-00000000000c') <> '15-17' then
    raise exception 'tranche d''âge 15-17 modifiée';
  end if;
  if public.community_set_age_range('d0000000-0000-4000-8000-00000000000d', '18-24') <> 'adult' then
    raise exception 'déclaration adulte depuis un âge inconnu refusée';
  end if;
  if public.community_set_age_range('d0000000-0000-4000-8000-00000000000d', '15-17') <> 'teen' then
    raise exception 'passage vers une tranche plus jeune refusé';
  end if;
  if (select audience from public.community_session('a0000000-0000-4000-8000-00000000000a')) <> 'adult'
     or exists (select 1 from public.community_session('a0000000-0000-4000-8000-00000000000a') s where 'ados-soutien' = any (s.rooms)) then
    raise exception 'session adulte incorrecte';
  end if;
  if exists (select 1 from public.community_session('c0000000-0000-4000-8000-00000000000c') s where 'soutien' = any (s.rooms)) then
    raise exception 'session mineure : salon adulte proposé';
  end if;
end $$;
select pg_temp.expect_state($q$select public.community_set_age_range('d0000000-0000-4000-8000-00000000000d', '12-14')$q$, 'PT400', 'tranche d''âge inconnue');

-- Signalement : une mineure ne peut pas signaler un message d'un salon adulte.
do $$
declare
  adult_message uuid := (select id from public.community_messages where room_id = 'soutien' limit 1);
begin
  perform public.community_report_message('b0000000-0000-4000-8000-00000000000b', adult_message, 'raison fictive');
  begin
    perform public.community_report_message('c0000000-0000-4000-8000-00000000000c', adult_message, 'raison fictive');
    raise exception 'signalement inter-âges accepté';
  exception when sqlstate 'PT403' then
    null;
  end;
end $$;

-- Débit : 30 messages / 10 min.
do $$
begin
  for i in 1..30 loop
    perform public.community_post_message('b0000000-0000-4000-8000-00000000000b', 'maternite', 'message fictif ' || i, true);
  end loop;
end $$;
select pg_temp.expect_state($q$select public.community_post_message('b0000000-0000-4000-8000-00000000000b', 'maternite', 'de trop', true)$q$, 'PT429', 'débit');
reset role;

-- ---------------------------------------------------------------------------
-- Accès direct (REST) d'une adulte authentifiée
-- ---------------------------------------------------------------------------
set role authenticated;
set request.jwt.claim.sub = 'b0000000-0000-4000-8000-00000000000b';

select pg_temp.expect_denied('select participant_key from public.community_messages', 'participant_key des messages');
select pg_temp.expect_denied('select user_id from public.community_messages', 'user_id des messages');
select pg_temp.expect_denied('select user_name from public.community_messages', 'user_name (pseudonyme stable) des messages');
select pg_temp.expect_denied('select * from public.community_messages', 'select * des messages');
select pg_temp.expect_denied('select participant_key from public.community_profiles', 'profils communautaires');
select pg_temp.expect_denied('select participant_key from public.community_room_memberships', 'appartenances');
select pg_temp.expect_denied('select reporter_key from public.community_message_reports', 'signalements');
select pg_temp.expect_denied('select author_salt from community_private.secrets', 'secret de dérivation');

select pg_temp.expect_denied($q$insert into public.community_messages (room_id, participant_key, user_id, user_name, text) values ('soutien', 'pk-fictif', 'b0000000-0000-4000-8000-00000000000b', 'X', 'direct')$q$, 'insert direct de message');
select pg_temp.expect_denied($q$update public.community_messages set text = 'modifié'$q$, 'update direct de message');
select pg_temp.expect_denied($q$delete from public.community_messages$q$, 'delete direct de message');
select pg_temp.expect_denied($q$insert into public.community_profiles (participant_key, user_id) values ('pk-fictif', 'b0000000-0000-4000-8000-00000000000b')$q$, 'insert direct de profil');
select pg_temp.expect_denied($q$insert into public.community_message_reports (message_id, reporter_key) select id, 'pk' from public.community_messages limit 1$q$, 'insert direct de signalement');
select pg_temp.expect_denied($q$insert into public.community_rooms (id, audience) values ('nouveau', 'adult')$q$, 'création de salon');

select pg_temp.expect_denied($q$select public.community_post_message('b0000000-0000-4000-8000-00000000000b', 'soutien', 'contourne la fonction', false)$q$, 'RPC d''écriture appelée par une cliente');
select pg_temp.expect_denied($q$select * from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'soutien')$q$, 'RPC de lecture appelée par une cliente');
select pg_temp.expect_denied($q$select public.community_set_age_range('b0000000-0000-4000-8000-00000000000b', '25-34')$q$, 'RPC d''âge appelée par une cliente');

do $$
begin
  if has_column_privilege('authenticated', 'public.community_messages', 'participant_key', 'select') then
    raise exception 'authenticated a encore SELECT sur participant_key';
  end if;
  if (select count(*) from public.community_messages where room_id = 'soutien') <> 3 then
    raise exception 'une adulte doit lire les messages (sans autrice) des salons adultes';
  end if;
  if exists (select 1 from public.community_messages where room_id like 'ados-%') then
    raise exception 'une adulte lit un salon ados';
  end if;
  if exists (select 1 from public.community_rooms where audience = 'teen') then
    raise exception 'une adulte voit la liste des salons ados';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Accès direct d'une 15-17 ans, puis d'une personne d'âge inconnu
-- ---------------------------------------------------------------------------
set request.jwt.claim.sub = 'c0000000-0000-4000-8000-00000000000c';
do $$
begin
  if exists (select 1 from public.community_messages where room_id not like 'ados-%') then
    raise exception 'une mineure lit un salon adulte';
  end if;
  if (select count(*) from public.community_messages where room_id = 'ados-soutien') <> 1 then
    raise exception 'une mineure doit lire les salons ados';
  end if;
  if exists (select 1 from public.community_rooms where audience = 'adult') then
    raise exception 'une mineure voit la liste des salons adultes';
  end if;
end $$;
select pg_temp.expect_denied($q$update public.user_preferences set age_range = '25-34' where user_id = 'c0000000-0000-4000-8000-00000000000c'$q$, 'mineure qui se déclare adulte en direct');
select pg_temp.expect_denied($q$delete from public.user_preferences where user_id = 'c0000000-0000-4000-8000-00000000000c'$q$, 'suppression de ses préférences');
select pg_temp.expect_denied($q$insert into public.user_preferences (user_id, age_range) values ('c0000000-0000-4000-8000-00000000000c', '25-34')$q$, 'insertion de préférences');
-- Les autres préférences restent modifiables par leur propriétaire.
update public.user_preferences set language = 'wo' where user_id = 'c0000000-0000-4000-8000-00000000000c';

reset role;
update public.user_preferences set age_range = null where user_id = 'd0000000-0000-4000-8000-00000000000d';
set role authenticated;
set request.jwt.claim.sub = 'd0000000-0000-4000-8000-00000000000d';
do $$
begin
  if exists (select 1 from public.community_messages where room_id not like 'ados-%') then
    raise exception 'âge inconnu : lecture d''un salon adulte';
  end if;
end $$;

-- Rôle anon : rien.
reset role;
set role anon;
select pg_temp.expect_denied('select id from public.community_messages', 'lecture anonyme des messages');
select pg_temp.expect_denied('select id from public.community_rooms', 'lecture anonyme des salons');
select pg_temp.expect_denied($q$insert into public.community_messages (room_id, participant_key, user_name, text) values ('soutien', 'pk', 'X', 'x')$q$, 'insert anonyme');
reset role;

\echo 'community_isolation : toutes les vérifications passent'
