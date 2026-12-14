-- Test de 20261211090000_secure_community_anonymity_and_age.sql (base de test uniquement).
--   psql "$TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/community_isolation.test.sql
-- Données fictives. Chaque vérification lève une exception en cas d'échec.
-- Ne jamais lancer en production.
--
-- Prouve :
--   1. participant_key (et user_id, user_name) illisibles par anon et authenticated ;
--   2. aucune écriture directe (INSERT/UPDATE/DELETE) sur les tables de la communauté ;
--   3. une mineure ne voit ni n'écrit dans un salon adulte, et inversement ;
--      âge non déclaré : aucun salon (ni adulte, ni ados) ;
--   4. les identifiants d'autrice renvoyés ne permettent de relier ni deux salons,
--      ni un message anonyme à son autrice ;
--   5. la tranche d'âge ne peut pas être relevée directement par la cliente ;
--   6. modération : message en attente invisible des autres, visible de son
--      autrice ; RPC de modération refusées à une non-modératrice ; file sans
--      identité d'autrice ; 3 signalements masquent un message ; filtre
--      anti-contact (y compris contournements) ; bannissement depuis un
--      message sans retirer ses autres messages publiés ; une modératrice
--      n'approuve pas son propre message ;
--   7. aucune fonction community n'est exécutable par anon, authenticated ou
--      public, sauf les deux accordées volontairement à authenticated.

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
  ('d0000000-0000-4000-8000-00000000000d', true),
  ('e0000000-0000-4000-8000-00000000000e', true),  -- modératrice
  ('f0000000-0000-4000-8000-00000000000f', true),  -- 15-17 ans
  ('a1000000-0000-4000-8000-0000000000a1', true),  -- adultes
  ('a2000000-0000-4000-8000-0000000000a2', true),
  ('a3000000-0000-4000-8000-0000000000a3', true);
update public.user_preferences set age_range = '35-49'
  where user_id in ('e0000000-0000-4000-8000-00000000000e', 'a1000000-0000-4000-8000-0000000000a1',
                    'a2000000-0000-4000-8000-0000000000a2', 'a3000000-0000-4000-8000-0000000000a3');
update public.user_preferences set age_range = '15-17' where user_id = 'f0000000-0000-4000-8000-00000000000f';
insert into public.community_moderators (user_id) values ('e0000000-0000-4000-8000-00000000000e');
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
select pg_temp.expect_state($q$select public.community_post_message('d0000000-0000-4000-8000-00000000000d', 'ados-soutien', 'x', false)$q$, 'PT403', 'âge inconnu qui écrit dans un salon ados');
select pg_temp.expect_state($q$select * from public.community_list_messages('d0000000-0000-4000-8000-00000000000d', 'ados-soutien')$q$, 'PT403', 'âge inconnu qui lit un salon ados');
do $$
begin
  if exists (
    select 1 from public.community_session('d0000000-0000-4000-8000-00000000000d') s
    where s.audience <> 'none' or cardinality(s.rooms) <> 0
  ) then
    raise exception 'âge inconnu : un salon est proposé';
  end if;
end $$;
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

-- ---------------------------------------------------------------------------
-- Modération
-- ---------------------------------------------------------------------------

-- Filtre anti-contact (fonction de base, qui fait foi ; schéma privé,
-- testé avec le rôle propriétaire).
reset role;
do $$
declare
  t text;
begin
  foreach t in array array[
    'appelle-moi au 77 123 45 67', 'mon num +221 77 123 45 67', '00221771234567',
    '76.123.45.67', 'écris au (33) 821-00-00', '+33 6 12 34 56 78',
    'ajoute-moi sur WhatsApp', 'mon snap c''est awa', 'sur insta', 'Telegram ?', 'tik tok',
    'awa.fictive@exemple.sn', 'suis-moi @awa_dkr', 'https://exemple.sn', 'www.exemple.com', 'va sur exemple.com',
    'on se voit demain ?', 'Rendez-vous samedi', 'viens chez moi', 'donne-moi ton numéro', 'écris-moi en privé',
    -- Contournements : séparateurs, pleine chasse, chiffres arabo-indiens,
    -- caractères de largeur nulle.
    '77/123/45/67', '77_123_45_67', '77,123,45,67', '７７１２３４５６７', '٧٧١٢٣٤٥٦٧',
    'whats' || chr(8203) || 'app', 'ｗｈａｔｓａｐｐ', 'insta' || chr(8288) || 'gram'
  ] loop
    if not community_private.has_contact(t) then
      raise exception 'contact non détecté : %', t;
    end if;
  end loop;
  foreach t in array array[
    'J''ai 25 ans et 2 enfants', 'Mes règles durent 5 jours sur 28', 'La pilule coûte 1500 FCFA',
    'Je signale ce message', 'Merci pour vos conseils, ça m''aide beaucoup', 'Le 12/10/2026 j''ai consulté'
  ] loop
    if community_private.has_contact(t) then
      raise exception 'faux positif du filtre : %', t;
    end if;
  end loop;
end $$;
set role service_role;

do $$
declare
  teen_msg uuid;
  contact_msg uuid;
  st text;
  n int;
begin
  -- Salon ados : en attente, visible de l'autrice seulement.
  select message_id, status into teen_msg, st
  from public.community_post_message('f0000000-0000-4000-8000-00000000000f', 'ados-regles', 'question fictive d''ado', false);
  if st <> 'pending' then raise exception 'message ado publié sans validation'; end if;
  if not exists (select 1 from public.community_list_messages('f0000000-0000-4000-8000-00000000000f', 'ados-regles')
                 where message_id = teen_msg and is_own and status = 'pending') then
    raise exception 'l''autrice doit voir son message en attente';
  end if;
  if exists (select 1 from public.community_list_messages('c0000000-0000-4000-8000-00000000000c', 'ados-regles')
             where message_id = teen_msg) then
    raise exception 'message en attente visible d''une autre';
  end if;

  -- Salon adulte : publié, sauf contact détecté.
  if (select status from public.community_post_message('a1000000-0000-4000-8000-0000000000a1', 'soutien', 'témoignage fictif', false)) <> 'approved' then
    raise exception 'message adulte ordinaire non publié';
  end if;
  select message_id, status into contact_msg, st
  from public.community_post_message('a3000000-0000-4000-8000-0000000000a3', 'soutien', 'écris-moi sur whatsapp 77 000 00 00', false);
  if st <> 'pending' then raise exception 'message avec contact publié en salon adulte'; end if;
  if exists (select 1 from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'soutien')
             where message_id = contact_msg) then
    raise exception 'message avec contact visible des autres';
  end if;
  -- Indice de la fonction : met aussi en attente.
  if (select status from public.community_post_message('a1000000-0000-4000-8000-0000000000a1', 'soutien', 'texte fictif', false, true)) <> 'pending' then
    raise exception 'indice de contact ignoré';
  end if;

  -- File de modération : sans identité d'autrice.
  if pg_get_function_result('public.community_moderation_queue(uuid, integer)'::regprocedure)
     ~* '(participant|user_id|author|pseudonym|display_name)' then
    raise exception 'la file de modération expose une identité d''autrice';
  end if;
  select count(*) into n from public.community_moderation_queue('e0000000-0000-4000-8000-00000000000e')
  where message_id in (teen_msg, contact_msg);
  if n <> 2 then raise exception 'file de modération incomplète (%)', n; end if;

  -- Approbation : le message ado devient visible des autres ados.
  perform public.community_approve_message('e0000000-0000-4000-8000-00000000000e', teen_msg);
  if not exists (select 1 from public.community_list_messages('c0000000-0000-4000-8000-00000000000c', 'ados-regles')
                 where message_id = teen_msg) then
    raise exception 'message approuvé invisible';
  end if;
  -- Déjà approuvé : plus rien à valider.
  begin
    perform public.community_approve_message('e0000000-0000-4000-8000-00000000000e', teen_msg);
    raise exception 'double approbation acceptée';
  exception when sqlstate 'PT404' then
    null;
  end;
end $$;

-- Non-modératrice : refusée.
select pg_temp.expect_state($q$select * from public.community_moderation_queue('b0000000-0000-4000-8000-00000000000b')$q$, 'PT403', 'file de modération par une non-modératrice');
select pg_temp.expect_state($q$select public.community_approve_message('b0000000-0000-4000-8000-00000000000b', (select id from public.community_messages where status = 'pending' limit 1))$q$, 'PT403', 'approbation par une non-modératrice');
select pg_temp.expect_state($q$select public.community_reject_message('c0000000-0000-4000-8000-00000000000c', (select id from public.community_messages where status = 'pending' limit 1), 'x')$q$, 'PT403', 'refus par une non-modératrice');
select pg_temp.expect_state($q$select public.community_ban_author('a1000000-0000-4000-8000-0000000000a1', (select id from public.community_messages limit 1), 'x')$q$, 'PT403', 'bannissement par une non-modératrice');

-- 3 signalements distincts masquent un message publié.
do $$
declare
  target uuid := (select message_id from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'soutien')
                  where body = 'témoignage fictif');
begin
  begin
    perform public.community_report_message('a1000000-0000-4000-8000-0000000000a1', target, 'auto');
    raise exception 'auto-signalement accepté';
  exception when sqlstate 'PT400' then null;
  end;
  if public.community_report_message('b0000000-0000-4000-8000-00000000000b', target, 'fictif') <> 'approved'
     or public.community_report_message('b0000000-0000-4000-8000-00000000000b', target, 'doublon') <> 'approved'
     or public.community_report_message('a2000000-0000-4000-8000-0000000000a2', target, 'fictif') <> 'approved' then
    raise exception 'message masqué avant 3 signalements distincts';
  end if;
  if public.community_report_message('a0000000-0000-4000-8000-00000000000a', target, 'fictif') <> 'pending' then
    raise exception '3 signalements distincts n''ont pas masqué le message';
  end if;
  if exists (select 1 from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'soutien') where message_id = target) then
    raise exception 'message signalé 3 fois encore visible';
  end if;
  if (select report_count from public.community_moderation_queue('e0000000-0000-4000-8000-00000000000e') where message_id = target) <> 3 then
    raise exception 'nombre de signalements absent de la file';
  end if;
  -- Validé par la modératrice : republié ; il faut 3 NOUVEAUX signalements.
  perform public.community_approve_message('e0000000-0000-4000-8000-00000000000e', target);
  if public.community_report_message('b0000000-0000-4000-8000-00000000000b', target, 'encore') <> 'approved' then
    raise exception 'anciens signalements comptés après la décision';
  end if;
end $$;

-- Une modératrice ne valide pas son propre message.
do $$
declare
  own uuid;
begin
  select message_id into own
  from public.community_post_message('e0000000-0000-4000-8000-00000000000e', 'soutien', 'rdv au centre fictif', false);
  begin
    perform public.community_approve_message('e0000000-0000-4000-8000-00000000000e', own);
    raise exception 'auto-approbation acceptée';
  exception when sqlstate 'PT400' then
    null;
  end;
end $$;

-- Messages de a3 AVANT bannissement : un signé publié, un anonyme publié,
-- un en attente (contact).
select status from public.community_post_message('a3000000-0000-4000-8000-0000000000a3', 'contraception', 'conseil fictif signé', false);
select status from public.community_post_message('a3000000-0000-4000-8000-0000000000a3', 'intimite', 'confidence fictive anonyme', true);
select status from public.community_post_message('a3000000-0000-4000-8000-0000000000a3', 'maternite', 'rdv samedi au marché fictif', true);

-- Refus avec motif, puis bannissement depuis un message.
do $$
declare
  contact_msg uuid := (select id from public.community_messages where text like 'écris-moi sur whatsapp%');
  other uuid := (select id from public.community_messages where text = 'texte fictif');
begin
  perform public.community_reject_message('e0000000-0000-4000-8000-00000000000e', other, 'motif fictif');
  if (select status from public.community_messages where id = other) <> 'rejected' then
    raise exception 'refus non enregistré';
  end if;
  perform public.community_ban_author('e0000000-0000-4000-8000-00000000000e', contact_msg, 'contact proposé');
  if (select audience from public.community_session('a3000000-0000-4000-8000-0000000000a3')) <> 'banned' then
    raise exception 'compte banni encore autorisé';
  end if;
  if (select status from public.community_messages where id = contact_msg) <> 'rejected'
     or exists (select 1 from public.community_messages
                where user_id = 'a3000000-0000-4000-8000-0000000000a3' and status = 'pending') then
    raise exception 'message visé ou message en attente du compte banni non retiré';
  end if;
  -- Ses autres messages publiés restent : les retirer relierait l'anonyme
  -- aux messages signés de la même personne.
  if not exists (select 1 from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'contraception')
                 where body = 'conseil fictif signé')
     or not exists (select 1 from public.community_list_messages('b0000000-0000-4000-8000-00000000000b', 'intimite')
                    where body = 'confidence fictive anonyme') then
    raise exception 'bannissement : messages publiés d''un autre salon retirés';
  end if;
  if not (select is_moderator from public.community_session('e0000000-0000-4000-8000-00000000000e'))
     or (select is_moderator from public.community_session('b0000000-0000-4000-8000-00000000000b')) then
    raise exception 'rôle de modératrice mal renvoyé';
  end if;
end $$;
select pg_temp.expect_state($q$select public.community_post_message('a3000000-0000-4000-8000-0000000000a3', 'soutien', 'retour', false)$q$, 'PT403', 'compte banni qui écrit');
select pg_temp.expect_state($q$select * from public.community_list_messages('a3000000-0000-4000-8000-0000000000a3', 'soutien')$q$, 'PT403', 'compte banni qui lit');
-- Un message en attente de f reste en attente pour la suite du test.
select status from public.community_post_message('f0000000-0000-4000-8000-00000000000f', 'ados-soutien', 'autre question fictive', true);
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
select pg_temp.expect_denied('select user_id from public.community_moderators', 'liste des modératrices');
select pg_temp.expect_denied('select user_id from public.community_bans', 'liste des comptes bannis');
select pg_temp.expect_denied('select status from public.community_messages', 'statut de modération');
select pg_temp.expect_denied($q$insert into public.community_moderators (user_id) values ('b0000000-0000-4000-8000-00000000000b')$q$, 'auto-promotion modératrice');
select pg_temp.expect_denied($q$select * from public.community_moderation_queue('e0000000-0000-4000-8000-00000000000e')$q$, 'file de modération appelée par une cliente');
select pg_temp.expect_denied($q$select public.community_approve_message('e0000000-0000-4000-8000-00000000000e', gen_random_uuid())$q$, 'approbation appelée par une cliente');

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
  -- 3 messages de a + le témoignage republié ; en attente et refusés exclus.
  if (select count(*) from public.community_messages where room_id = 'soutien') <> 4 then
    raise exception 'une adulte doit lire les messages publiés (sans autrice) des salons adultes, et eux seuls';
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
  if (select count(*) from public.community_messages where room_id = 'ados-regles') <> 1 then
    raise exception 'une mineure doit lire les messages approuvés des salons ados';
  end if;
  if exists (select 1 from public.community_messages where room_id = 'ados-soutien') then
    raise exception 'message ados en attente lisible en direct';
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
  if exists (select 1 from public.community_messages) or exists (select 1 from public.community_rooms) then
    raise exception 'âge inconnu : un salon ou un message est lisible';
  end if;
end $$;

-- Rôle anon : rien.
reset role;
set role anon;
select pg_temp.expect_denied('select id from public.community_messages', 'lecture anonyme des messages');
select pg_temp.expect_denied('select id from public.community_rooms', 'lecture anonyme des salons');
select pg_temp.expect_denied($q$insert into public.community_messages (room_id, participant_key, user_name, text) values ('soutien', 'pk', 'X', 'x')$q$, 'insert anonyme');
reset role;

-- Droits d'exécution : aucune fonction community_* (public) ni
-- community_private.* pour anon, authenticated ou public, sauf les deux
-- accordées volontairement à authenticated (utilisées par la RLS).
do $$
declare
  f record;
  v_role text;
begin
  for f in
    select p.oid, n.nspname || '.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as sig,
           n.nspname, p.proname
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where (n.nspname = 'public' and p.proname like 'community\_%')
       or n.nspname = 'community_private'
  loop
    foreach v_role in array array['anon', 'authenticated', 'public'] loop
      if has_function_privilege(v_role, f.oid, 'execute')
         and not (v_role = 'authenticated' and f.nspname = 'public'
                  and f.proname in ('community_audience_for_age', 'community_viewer_audience')) then
        raise exception 'fonction exécutable par % : %', v_role, f.sig;
      end if;
    end loop;
  end loop;
  if not has_function_privilege('authenticated', 'public.community_viewer_audience()', 'execute') then
    raise exception 'community_viewer_audience doit rester exécutable par authenticated (RLS)';
  end if;
  if has_schema_privilege('anon', 'community_private', 'usage')
     or has_schema_privilege('authenticated', 'community_private', 'usage')
     or has_schema_privilege('public', 'community_private', 'usage') then
    raise exception 'schéma community_private accessible à un rôle client';
  end if;
  if has_table_privilege('authenticated', 'public.user_preferences', 'truncate')
     or has_table_privilege('anon', 'public.user_preferences', 'trigger')
     or has_table_privilege('authenticated', 'public.user_preferences', 'references') then
    raise exception 'user_preferences : TRUNCATE/REFERENCES/TRIGGER encore accordés';
  end if;
end $$;

\echo 'community_isolation : toutes les vérifications passent'
