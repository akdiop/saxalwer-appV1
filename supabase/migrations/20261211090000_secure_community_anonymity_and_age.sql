-- =============================================================================
-- Communauté : anonymat réel des autrices et cloisonnement par âge.
-- Constats d'audit DB-02, DB-03 (participant_key lisible, écriture REST
-- directe), DB-04 et PRIV-07 (15-17 ans dans les salons des adultes).
--
-- PRÉPARATOIRE : à appliquer seulement avec l'accord explicite de la
-- responsable, d'un seul bloc (transaction), AVANT le déploiement de la
-- fonction community (qui appelle les RPC créées ici). La fonction n'est
-- pas encore déployée : aucun client en production n'en dépend.
-- Testée sur une base locale : supabase/tests/community_isolation.test.sql
-- Rejouable : create or replace, if exists / if not exists, on conflict.
--
-- Qui peut quoi, après cette migration :
-- - anon : rien sur les tables de la communauté.
-- - authenticated : lecture seule de (id, room_id, text, is_anonymous,
--   created_at) des messages des salons de SA tranche d'âge (RLS) ; aucune
--   colonne d'autrice (participant_key, user_id, user_name) ; aucune écriture
--   directe sur les tables de la communauté ; la tranche d'âge
--   (user_preferences.age_range) n'est plus modifiable directement.
-- - service_role (fonction community) : les RPC community_* ci-dessous, qui
--   vérifient la tranche d'âge et ne renvoient jamais participant_key.
--
-- Âge inconnu (age_range NULL) = traitée comme mineure (audience 'teen').
-- Choix de prudence : une personne dont on ignore l'âge ne doit pas pouvoir
-- échanger en texte libre avec des adultes. Conséquence : une adulte qui
-- n'a pas encore transmis sa tranche d'âge ne voit que les salons ados,
-- jusqu'à ce que l'application l'envoie (POST /community/age).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 0. Secret de dérivation des identifiants d'autrice (jamais exposé)
-- ---------------------------------------------------------------------------

create schema if not exists community_private;
revoke all on schema community_private from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on schema community_private from anon, authenticated';
  end if;
end
$$;

create table if not exists community_private.secrets (
  id smallint primary key default 1 check (id = 1),
  author_salt bytea not null check (octet_length(author_salt) >= 32),
  created_at timestamptz not null default now()
);
alter table community_private.secrets enable row level security;
revoke all on community_private.secrets from public;

insert into community_private.secrets (id, author_salt)
values (1, extensions.gen_random_bytes(32))
on conflict (id) do nothing;

-- HMAC-SHA256(secret, libellé) : sans le secret, impossible de recalculer
-- un identifiant à partir d'un participant_key (même ancien, déjà collecté).
create or replace function community_private.mac(p_label text)
returns bytea
language sql
stable
set search_path = ''
as $$
  select extensions.hmac(
    convert_to(p_label, 'UTF8'),
    (select s.author_salt from community_private.secrets s where s.id = 1),
    'sha256'
  );
$$;

-- Identifiant d'autrice propre à un salon : stable dans le salon (pour
-- bloquer), différent d'un salon à l'autre (aucun recoupement possible).
create or replace function community_private.room_author_key(p_participant_key text, p_room_id text)
returns text
language sql
stable
set search_path = ''
as $$
  select 'r' || left(encode(community_private.mac('author:' || p_room_id || ':' || p_participant_key), 'hex'), 24);
$$;

-- Message anonyme : identifiant propre au MESSAGE, donc aucun lien ni avec
-- les messages visibles de la même personne, ni entre ses messages anonymes.
create or replace function community_private.anonymous_author_key(p_message_id uuid)
returns text
language sql
stable
set search_path = ''
as $$
  select 'a' || left(encode(community_private.mac('anon:' || p_message_id::text), 'hex'), 24);
$$;

-- Pseudonyme affiché, dérivé par salon (même personne, pseudonymes
-- différents d'un salon à l'autre).
create or replace function community_private.room_pseudonym(p_participant_key text, p_room_id text)
returns text
language sql
stable
set search_path = ''
as $$
  with h as (select community_private.mac('name:' || p_room_id || ':' || p_participant_key) as b)
  select (array['Baobab', 'Teranga', 'Sutura', 'Jamm', 'Xale', 'Ndanane'])[1 + get_byte(h.b, 0) % 6]
      || (array['Calme', 'Soleil', 'Lune', 'Espoir', 'Safir', 'Racine'])[1 + get_byte(h.b, 1) % 6]
      || (100 + ((get_byte(h.b, 2) * 256 + get_byte(h.b, 3)) % 900))::text
  from h;
$$;

revoke all on all functions in schema community_private from public;

-- ---------------------------------------------------------------------------
-- 1. Salons et audience ('adult' | 'teen')
-- ---------------------------------------------------------------------------

create table if not exists public.community_rooms (
  id text primary key,
  audience text not null,
  created_at timestamptz not null default now(),
  constraint community_rooms_id_check check (id ~ '^[a-z][a-z0-9-]{1,39}$'),
  constraint community_rooms_audience_check check (audience in ('adult', 'teen'))
);
alter table public.community_rooms enable row level security;

insert into public.community_rooms (id, audience) values
  ('endometriose', 'adult'),
  ('contraception', 'adult'),
  ('maternite', 'adult'),
  ('menopause', 'adult'),
  ('intimite', 'adult'),
  ('soutien', 'adult'),
  ('ados-regles', 'teen'),
  ('ados-questions', 'teen'),
  ('ados-soutien', 'teen')
on conflict (id) do update set audience = excluded.audience;

-- room_id : type énuméré -> texte référencé par community_rooms (le type
-- public.community_room_id est conservé, inutilisé, pour le retour arrière).
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'community_messages'
      and column_name = 'room_id' and data_type <> 'text'
  ) then
    alter table public.community_messages alter column room_id type text using room_id::text;
  end if;
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'community_room_memberships'
      and column_name = 'room_id' and data_type <> 'text'
  ) then
    alter table public.community_room_memberships alter column room_id type text using room_id::text;
  end if;
end
$$;

alter table public.community_messages drop constraint if exists community_messages_room_id_fkey;
alter table public.community_messages
  add constraint community_messages_room_id_fkey
  foreign key (room_id) references public.community_rooms (id) on delete restrict;

alter table public.community_room_memberships drop constraint if exists community_room_memberships_room_id_fkey;
alter table public.community_room_memberships
  add constraint community_room_memberships_room_id_fkey
  foreign key (room_id) references public.community_rooms (id) on delete cascade;

-- ---------------------------------------------------------------------------
-- 2. Tranche d'âge -> audience
-- ---------------------------------------------------------------------------

create or replace function public.community_audience_for_age(p_age_range text)
returns text
language sql
immutable
set search_path = ''
as $$
  -- NULL ou valeur inconnue -> 'teen' (prudence, voir l'en-tête).
  select case
    when p_age_range in ('18-24', '25-34', '35-49', '50+') then 'adult'
    else 'teen'
  end;
$$;

create or replace function public.community_user_audience(p_user_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select public.community_audience_for_age(
    (select up.age_range from public.user_preferences up where up.user_id = p_user_id)
  );
$$;

-- Utilisée par les politiques RLS : audience de la session courante.
create or replace function public.community_viewer_audience()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select public.community_user_audience((select auth.uid()));
$$;

revoke all on function public.community_audience_for_age(text) from public;
revoke all on function public.community_user_audience(uuid) from public;
revoke all on function public.community_viewer_audience() from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on function public.community_audience_for_age(text) from anon';
    execute 'revoke all on function public.community_user_audience(uuid) from anon, authenticated';
    execute 'revoke all on function public.community_viewer_audience() from anon';
    execute 'grant execute on function public.community_audience_for_age(text) to authenticated, service_role';
    execute 'grant execute on function public.community_user_audience(uuid) to service_role';
    execute 'grant execute on function public.community_viewer_audience() to authenticated, service_role';
  end if;
end
$$;

-- La tranche d'âge ne se modifie plus directement (sinon une mineure
-- pourrait se déclarer adulte d'un appel REST) : elle passe par la RPC
-- community_set_age_range (fonction community). Les autres colonnes restent
-- modifiables par leur propriétaire. Les lignes sont créées par le
-- déclencheur handle_new_user et supprimées par delete_user_data.
revoke insert, update, delete on public.user_preferences from anon, authenticated;
grant update (
  selected_age, selected_needs, selected_goals, life_situation, discrete_mode,
  oral_mode, discrete_mode_manual, is_onboarded, has_consented,
  has_completed_tutorial, has_seen_welcome, privacy_concern, language,
  living_context, privacy_level, social_norms, context_education_level,
  preferred_tone, audio_preference, needs_support, updated_at
) on public.user_preferences to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Droits et politiques des tables de la communauté
-- ---------------------------------------------------------------------------

-- Salons : chacune ne voit que ceux de sa tranche d'âge.
revoke all on public.community_rooms from anon, authenticated;
grant select on public.community_rooms to authenticated;
drop policy if exists community_rooms_read_same_audience on public.community_rooms;
create policy community_rooms_read_same_audience
on public.community_rooms
for select
to authenticated
using (audience = (select public.community_viewer_audience()));

-- Messages : aucune écriture directe ; lecture limitée aux colonnes sans
-- autrice, et aux salons de la même tranche d'âge.
-- (REVOKE au niveau table retire aussi les droits par colonne existants,
-- dont le GRANT SELECT (… participant_key …) de privacy_hardening.)
revoke all on public.community_messages from anon, authenticated;
grant select (id, room_id, text, is_anonymous, created_at) on public.community_messages to authenticated;

drop policy if exists "community_messages_read_authenticated" on public.community_messages;
drop policy if exists "community_messages_own_rows" on public.community_messages;
drop policy if exists community_messages_read_same_audience on public.community_messages;
create policy community_messages_read_same_audience
on public.community_messages
for select
to authenticated
using (
  exists (
    select 1
    from public.community_rooms r
    where r.id = community_messages.room_id
      and r.audience = (select public.community_viewer_audience())
  )
);

-- Profils, appartenances, signalements : service_role uniquement (RLS
-- active, aucune politique pour les clients). L'appartenance à un salon
-- (« endometriose »…) est une donnée de santé : elle n'est plus enregistrée
-- par la fonction community (minimisation) ; les lignes existantes restent
-- illisibles par les clients.
revoke all on public.community_profiles from anon, authenticated;
drop policy if exists "community_profiles_own_rows" on public.community_profiles;

revoke all on public.community_room_memberships from anon, authenticated;
drop policy if exists "community_room_memberships_read_authenticated" on public.community_room_memberships;
drop policy if exists "community_room_memberships_own_rows" on public.community_room_memberships;

revoke all on public.community_message_reports from anon, authenticated;
drop policy if exists "community_message_reports_own_rows" on public.community_message_reports;

-- ---------------------------------------------------------------------------
-- 4. RPC appelées par la fonction community (service_role uniquement)
--    Codes d'erreur PTxxx : PostgREST renvoie directement le statut HTTP xxx.
-- ---------------------------------------------------------------------------

create or replace function public.community_assert_room_access(p_user_id uuid, p_room_id text)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_room_audience text;
begin
  if p_user_id is null then
    raise exception 'authentication required' using errcode = 'PT401';
  end if;
  select r.audience into v_room_audience from public.community_rooms r where r.id = p_room_id;
  if v_room_audience is null then
    raise exception 'unknown room' using errcode = 'PT404';
  end if;
  if v_room_audience <> public.community_user_audience(p_user_id) then
    raise exception 'room not available for this age group' using errcode = 'PT403';
  end if;
end;
$$;

create or replace function public.community_ensure_participant(p_user_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key text;
begin
  select cp.participant_key into v_key from public.community_profiles cp where cp.user_id = p_user_id;
  if v_key is null then
    insert into public.community_profiles (participant_key, user_id, pseudonym)
    values (gen_random_uuid()::text, p_user_id, '')
    on conflict (user_id) do nothing;
    select cp.participant_key into v_key from public.community_profiles cp where cp.user_id = p_user_id;
  end if;
  return v_key;
end;
$$;

-- Session : audience et salons accessibles.
create or replace function public.community_session(p_user_id uuid)
returns table (audience text, rooms text[])
language sql
stable
security definer
set search_path = ''
as $$
  select a.audience,
         coalesce((select array_agg(r.id order by r.id) from public.community_rooms r where r.audience = a.audience), '{}'::text[])
  from (select public.community_user_audience(p_user_id) as audience) a;
$$;

-- Tranche d'âge déclarée par l'application. Verrou de prudence : une
-- personne enregistrée '15-17' ne peut pas repasser adulte par ce chemin
-- (passer à une tranche plus jeune reste toujours possible).
create or replace function public.community_set_age_range(p_user_id uuid, p_age_range text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_current text;
  v_found boolean;
begin
  if p_user_id is null then
    raise exception 'authentication required' using errcode = 'PT401';
  end if;
  if p_age_range is null or p_age_range not in ('15-17', '18-24', '25-34', '35-49', '50+') then
    raise exception 'invalid age range' using errcode = 'PT400';
  end if;

  select up.age_range, true into v_current, v_found
  from public.user_preferences up
  where up.user_id = p_user_id
  for update;

  if not coalesce(v_found, false) then
    insert into public.profiles (id) values (p_user_id) on conflict (id) do nothing;
    insert into public.user_preferences (user_id, age_range) values (p_user_id, p_age_range)
    on conflict (user_id) do nothing;
  elsif v_current is distinct from p_age_range
    and not (coalesce(v_current, '') = '15-17' and p_age_range <> '15-17') then
    update public.user_preferences set age_range = p_age_range where user_id = p_user_id;
  end if;

  return public.community_user_audience(p_user_id);
end;
$$;

-- Lecture d'un salon : jamais participant_key / user_id ; identifiant et
-- pseudonyme d'autrice dérivés par salon (ou par message si anonyme).
create or replace function public.community_list_messages(p_user_id uuid, p_room_id text, p_limit integer default 100)
returns table (
  message_id uuid,
  author_key text,
  display_name text,
  body text,
  anonymous boolean,
  sent_at timestamptz,
  is_own boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_me text;
begin
  perform public.community_assert_room_access(p_user_id, p_room_id);
  select cp.participant_key into v_me from public.community_profiles cp where cp.user_id = p_user_id;

  return query
  select m.id,
         case when m.is_anonymous then community_private.anonymous_author_key(m.id)
              else community_private.room_author_key(m.participant_key, m.room_id) end,
         case when m.is_anonymous then 'Anonyme'
              else community_private.room_pseudonym(m.participant_key, m.room_id) end,
         m.text,
         m.is_anonymous,
         m.created_at,
         coalesce(m.participant_key = v_me, false)
  from (
    select cm.id, cm.room_id, cm.participant_key, cm.text, cm.is_anonymous, cm.created_at
    from public.community_messages cm
    where cm.room_id = p_room_id
    order by cm.created_at desc
    limit least(greatest(coalesce(p_limit, 100), 1), 200)
  ) m
  order by m.created_at asc;
end;
$$;

-- Écriture d'un message : audience, borne de taille, débit (30 / 10 min).
create or replace function public.community_post_message(
  p_user_id uuid,
  p_room_id text,
  p_text text,
  p_is_anonymous boolean default true
)
returns table (
  message_id uuid,
  author_key text,
  display_name text,
  body text,
  anonymous boolean,
  sent_at timestamptz,
  is_own boolean
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_text text := btrim(coalesce(p_text, ''));
  v_anonymous boolean := coalesce(p_is_anonymous, true);
  v_key text;
  v_name text;
  v_id uuid;
  v_created timestamptz;
begin
  perform public.community_assert_room_access(p_user_id, p_room_id);

  if char_length(v_text) < 1 or char_length(v_text) > 1000 then
    raise exception 'message length out of bounds' using errcode = 'PT400';
  end if;

  if (
    select count(*)
    from public.community_messages cm
    where cm.user_id = p_user_id
      and cm.created_at > now() - interval '10 minutes'
  ) >= 30 then
    raise exception 'too many messages' using errcode = 'PT429';
  end if;

  v_key := public.community_ensure_participant(p_user_id);
  v_name := case when v_anonymous then 'Anonyme'
                 else community_private.room_pseudonym(v_key, p_room_id) end;

  insert into public.community_messages (room_id, participant_key, user_id, user_name, text, is_anonymous)
  values (p_room_id, v_key, p_user_id, v_name, v_text, v_anonymous)
  returning id, created_at into v_id, v_created;

  return query
  select v_id,
         case when v_anonymous then community_private.anonymous_author_key(v_id)
              else community_private.room_author_key(v_key, p_room_id) end,
         v_name,
         v_text,
         v_anonymous,
         v_created,
         true;
end;
$$;

-- Entrée dans un salon : renvoie le pseudonyme propre à ce salon. Rien
-- n'est enregistré (l'appartenance à un salon de santé n'est pas stockée).
create or replace function public.community_room_identity(p_user_id uuid, p_room_id text)
returns table (audience text, pseudonym text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key text;
begin
  perform public.community_assert_room_access(p_user_id, p_room_id);
  v_key := public.community_ensure_participant(p_user_id);
  return query
  select public.community_user_audience(p_user_id), community_private.room_pseudonym(v_key, p_room_id);
end;
$$;

-- Signalement : seulement un message d'un salon de sa tranche d'âge.
create or replace function public.community_report_message(p_user_id uuid, p_message_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room text;
  v_key text;
begin
  select cm.room_id into v_room from public.community_messages cm where cm.id = p_message_id;
  if v_room is null then
    raise exception 'unknown message' using errcode = 'PT404';
  end if;
  perform public.community_assert_room_access(p_user_id, v_room);
  v_key := public.community_ensure_participant(p_user_id);

  insert into public.community_message_reports (message_id, reporter_key, reporter_user_id, reason)
  values (
    p_message_id,
    v_key,
    p_user_id,
    coalesce(nullif(left(btrim(coalesce(p_reason, '')), 160), ''), 'inappropriate')
  )
  on conflict (message_id, reporter_key) do nothing;
end;
$$;

do $$
declare
  fn text;
begin
  foreach fn in array array[
    'public.community_assert_room_access(uuid, text)',
    'public.community_ensure_participant(uuid)',
    'public.community_session(uuid)',
    'public.community_set_age_range(uuid, text)',
    'public.community_list_messages(uuid, text, integer)',
    'public.community_post_message(uuid, text, text, boolean)',
    'public.community_room_identity(uuid, text)',
    'public.community_report_message(uuid, uuid, text)'
  ]
  loop
    execute format('revoke all on function %s from public', fn);
    if exists (select 1 from pg_roles where rolname = 'anon') then
      execute format('revoke all on function %s from anon, authenticated', fn);
      execute format('grant execute on function %s to service_role', fn);
    end if;
  end loop;
end
$$;

-- ---------------------------------------------------------------------------
-- Retour arrière (à n'exécuter qu'en cas de besoin, avec l'ancienne
-- fonction community) : voir la note de déploiement. En résumé :
--   drop function public.community_*(...) ; drop policy ... ;
--   recréer les politiques et droits de 202606210001 + privacy_hardening ;
--   alter column room_id type public.community_room_id using room_id::public.community_room_id
--   (impossible tant que des messages existent dans les salons ados).
-- ---------------------------------------------------------------------------
