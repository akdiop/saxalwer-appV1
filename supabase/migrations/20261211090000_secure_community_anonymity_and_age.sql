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
-- Modération (même migration, une seule application) :
-- - community_messages.status : 'pending' | 'approved' | 'rejected'. Seuls
--   les messages 'approved' sont lus par les autres ; l'autrice voit ses
--   messages 'pending' via community_list_messages (is_own).
-- - Salons 'teen' : tout message attend une validation. Tous salons : un
--   message qui contient un moyen de contact (téléphone, réseau social,
--   e-mail, lien) ou une proposition de rencontre attend aussi.
-- - 3 signalements distincts (depuis la dernière décision) remettent un
--   message publié en attente.
-- - Modératrices : table community_moderators (aucun accès client), RPC
--   de file d'attente / approbation / refus / bannissement, sans jamais
--   exposer l'identité de l'autrice. Compte banni : audience 'banned',
--   aucun salon accessible ; seuls le message visé et ses messages encore
--   en attente sont retirés (ses autres messages publiés restent, pour ne
--   pas relier un message anonyme à ses messages signés).
--
-- Âge inconnu (age_range NULL) = audience 'none' : aucun salon lisible ni
-- inscriptible (ni adulte, ni ados) tant que l'utilisatrice n'a pas déclaré
-- sa tranche d'âge (POST /community/age ; l'application la demande à
-- l'entrée de la communauté). Compte banni = audience 'banned' (aucun salon).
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

-- Filtre anti-contact. Motifs recopiés À L'IDENTIQUE de
-- supabase/functions/_shared/contactFilter.ts (vérifié par Jest :
-- __tests__/security/contactFilter.test.ts). Comparaison insensible à la casse.
create or replace function community_private.contact_patterns()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    '(^|[^a-z0-9])(whats ?app|watsap|wa\.me|snap ?chat|snap|insta|instagram|telegram|t\.me|tik ?tok|facebook|messenger|fb)([^a-z0-9]|$)',
    '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}',
    '(^|\s)@[a-z0-9_.]{3,}',
    '(https?://|www\.)',
    '[a-z0-9-]+\.(com|net|org|sn|fr|io|me|ly|app|link|co)([^a-z0-9]|$)',
    '(^|[^a-z])(on se voit|on peut se voir|se voir|se rencontrer|rendez-vous|rendez vous|rdv|viens chez|venir chez|passe chez|on se retrouve|retrouve-moi|retrouve moi)([^a-z]|$)',
    '(^|[^a-z])(ton|ta|tes|votre|vos) (num[eé]ro|num|tel|t[eé]l[eé]phone|adresse|contact)([^a-z]|$)',
    '(^|[^a-z])(en priv[eé]|inbox|dm|mp)([^a-z]|$)'
  ]::text[];
$$;

-- Normalisation avant filtrage (identique à contactFilter.ts) : NFKC
-- (pleine chasse, ligatures… ramenées à l'ASCII), suppression des
-- caractères de format invisibles (largeur nulle, marques de direction,
-- trait d'union conditionnel), chiffres arabo-indiens ramenés à 0-9.
create or replace function community_private.normalize_for_filter(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select translate(
    regexp_replace(normalize(coalesce(p_text, ''), NFKC), '[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF]', '', 'g'),
    '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹',
    '01234567890123456789'
  );
$$;

-- Vrai si le texte propose un contact hors application ou une rencontre.
-- Téléphone : séparateurs retirés (espace . ( ) - / _ , ;), puis 9 chiffres
-- consécutifs ou plus (+221 77 123 45 67, 77/123/45/67, 00221…, formats
-- internationaux ; une date jj/mm/aaaa, 8 chiffres, ne déclenche pas).
create or replace function community_private.has_contact(p_text text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  with t as (select community_private.normalize_for_filter(p_text) as v)
  select regexp_replace(t.v, '[\s.()/_,;-]', '', 'g') ~ '[0-9]{9,}'
      or exists (
        select 1
        from unnest(community_private.contact_patterns()) as pattern
        where t.v ~* pattern
      )
  from t;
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

-- Anciennes politiques client (noms exacts de la production) retirées dès
-- maintenant, avant le changement de type de room_id. Remplacées en partie 3.
drop policy if exists "community_messages_read_authenticated" on public.community_messages;
drop policy if exists "community_messages_own_rows" on public.community_messages;
drop policy if exists "community_profiles_own_rows" on public.community_profiles;
drop policy if exists "community_room_memberships_read_authenticated" on public.community_room_memberships;
drop policy if exists "community_room_memberships_own_rows" on public.community_room_memberships;
drop policy if exists "community_message_reports_own_rows" on public.community_message_reports;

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

-- La table de signalements existe déjà : on la réutilise. Les RPC font
-- ON CONFLICT (message_id, reporter_key) et ON CONFLICT (user_id) sur les
-- profils : on garantit les index uniques correspondants s'ils manquent.
do $$
declare
  v_has boolean;
begin
  select exists (
    select 1 from pg_index i
    where i.indrelid = 'public.community_message_reports'::regclass
      and i.indisunique and i.indpred is null
      and (select array_agg(a.attname::text order by a.attname)
             from pg_attribute a
            where a.attrelid = i.indrelid and a.attnum = any (i.indkey))
          = array['message_id', 'reporter_key']
  ) into v_has;
  if not v_has then
    create unique index community_message_reports_message_reporter_uidx
      on public.community_message_reports (message_id, reporter_key);
  end if;

  select exists (
    select 1 from pg_index i
    where i.indrelid = 'public.community_profiles'::regclass
      and i.indisunique and i.indpred is null
      and (select array_agg(a.attname::text order by a.attname)
             from pg_attribute a
            where a.attrelid = i.indrelid and a.attnum = any (i.indkey))
          = array['user_id']
  ) into v_has;
  if not v_has then
    create unique index community_profiles_user_id_uidx on public.community_profiles (user_id);
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- 1 bis. Modération : statut des messages, modératrices, comptes bannis
-- ---------------------------------------------------------------------------

-- Messages existants : publiés ('approved'), comme avant la migration.
alter table public.community_messages
  add column if not exists status text not null default 'approved',
  add column if not exists status_reason text,
  add column if not exists moderated_at timestamptz;

alter table public.community_messages drop constraint if exists community_messages_status_check;
alter table public.community_messages
  add constraint community_messages_status_check
  check (status in ('pending', 'approved', 'rejected'));
alter table public.community_messages drop constraint if exists community_messages_status_reason_check;
alter table public.community_messages
  add constraint community_messages_status_reason_check
  check (status_reason is null or char_length(status_reason) <= 160);

create index if not exists community_messages_room_status_created_idx
  on public.community_messages (room_id, status, created_at desc);
create index if not exists community_messages_pending_idx
  on public.community_messages (created_at)
  where status = 'pending';

-- Modératrices (comptes de l'équipe), ajoutées à la main par l'équipe
-- (éditeur SQL, rôle service). Aucune lecture ni écriture côté client.
create table if not exists public.community_moderators (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.community_moderators enable row level security;

-- Comptes bannis depuis un message. Pas de lecture côté client ; la
-- modératrice ne voit jamais l'identifiant du compte.
create table if not exists public.community_bans (
  user_id uuid primary key references auth.users (id) on delete cascade,
  reason text,
  created_at timestamptz not null default now(),
  constraint community_bans_reason_check check (reason is null or char_length(reason) <= 160)
);
alter table public.community_bans enable row level security;

-- ---------------------------------------------------------------------------
-- 2. Tranche d'âge -> audience
-- ---------------------------------------------------------------------------

create or replace function public.community_audience_for_age(p_age_range text)
returns text
language sql
immutable
set search_path = ''
as $$
  -- NULL ou valeur inconnue -> 'none' : aucun salon (voir l'en-tête).
  select case
    when p_age_range in ('18-24', '25-34', '35-49', '50+') then 'adult'
    when p_age_range = '15-17' then 'teen'
    else 'none'
  end;
$$;

create or replace function public.community_user_audience(p_user_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  -- Compte banni : 'banned', qui ne correspond à aucun salon.
  select case
    when exists (select 1 from public.community_bans b where b.user_id = p_user_id) then 'banned'
    else public.community_audience_for_age(
      (select up.age_range from public.user_preferences up where up.user_id = p_user_id)
    )
  end;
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
revoke insert, update, delete, truncate, references, trigger on public.user_preferences from anon, authenticated;
-- Liste des colonnes lue dans le schéma réel (toutes sauf user_id,
-- age_range, created_at) : la migration s'applique même si la production
-- a des colonnes en plus ou en moins par rapport au dépôt.
do $$
declare
  v_cols text;
begin
  select string_agg(quote_ident(c.column_name), ', ' order by c.ordinal_position)
    into v_cols
  from information_schema.columns c
  where c.table_schema = 'public' and c.table_name = 'user_preferences'
    and c.column_name not in ('user_id', 'age_range', 'created_at');
  if v_cols is not null and exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute format('grant update (%s) on public.user_preferences to authenticated', v_cols);
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- 3. Droits et politiques des tables de la communauté
-- ---------------------------------------------------------------------------

-- Remise à zéro explicite : en production, anon et authenticated ont des
-- droits de table (INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER,
-- voire SELECT) et des SELECT par colonne (participant_key, user_id,
-- user_name, reporter_key) sur les tables community_*. On retire TOUT, table
-- et colonnes, puis on n'accorde que le strict nécessaire ci-dessous.
do $$
declare
  r record;
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    return;
  end if;
  for r in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'v', 'm', 'p') and c.relname like 'community\_%'
  loop
    execute format('revoke all on table public.%I from anon, authenticated', r.relname);
  end loop;
  for r in
    select distinct cp.table_name, cp.column_name, cp.grantee
    from information_schema.column_privileges cp
    where cp.table_schema = 'public' and cp.table_name like 'community\_%'
      and cp.grantee in ('anon', 'authenticated')
  loop
    execute format('revoke all (%I) on table public.%I from %I', r.column_name, r.table_name, r.grantee);
  end loop;
end
$$;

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
  community_messages.status = 'approved'
  and exists (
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

revoke all on public.community_moderators from anon, authenticated;
revoke all on public.community_bans from anon, authenticated;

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

-- Session : audience, salons accessibles, rôle de modératrice.
-- (drop : le type de retour a changé pendant la préparation ; rejouable.)
drop function if exists public.community_session(uuid);
create function public.community_session(p_user_id uuid)
returns table (audience text, rooms text[], is_moderator boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select a.audience,
         coalesce((select array_agg(r.id order by r.id) from public.community_rooms r where r.audience = a.audience), '{}'::text[]),
         exists (select 1 from public.community_moderators mo where mo.user_id = p_user_id)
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
-- Messages 'approved' pour toutes ; en plus, ses propres messages 'pending'
-- pour l'autrice (is_own, status = 'pending').
drop function if exists public.community_list_messages(uuid, text, integer);
create function public.community_list_messages(p_user_id uuid, p_room_id text, p_limit integer default 100)
returns table (
  message_id uuid,
  author_key text,
  display_name text,
  body text,
  anonymous boolean,
  sent_at timestamptz,
  is_own boolean,
  status text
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
         coalesce(m.participant_key = v_me, false),
         m.status
  from (
    select cm.id, cm.room_id, cm.participant_key, cm.text, cm.is_anonymous, cm.created_at, cm.status
    from public.community_messages cm
    where cm.room_id = p_room_id
      and (
        cm.status = 'approved'
        or (cm.status = 'pending' and v_me is not null and cm.participant_key = v_me)
      )
    order by cm.created_at desc
    limit least(greatest(coalesce(p_limit, 100), 1), 200)
  ) m
  order by m.created_at asc;
end;
$$;

-- Écriture d'un message : audience, borne de taille, débit (30 / 10 min),
-- statut de modération ('pending' en salon ados ou si un contact est
-- détecté ; sinon 'approved'). p_contact_hint : détection faite par la
-- fonction community (même motifs) ; la base refait toujours sa propre
-- détection, l'indice ne peut qu'ajouter une mise en attente.
drop function if exists public.community_post_message(uuid, text, text, boolean);
drop function if exists public.community_post_message(uuid, text, text, boolean, boolean);
create function public.community_post_message(
  p_user_id uuid,
  p_room_id text,
  p_text text,
  p_is_anonymous boolean default true,
  p_contact_hint boolean default false
)
returns table (
  message_id uuid,
  author_key text,
  display_name text,
  body text,
  anonymous boolean,
  sent_at timestamptz,
  is_own boolean,
  status text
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
  v_status text := 'approved';
  v_reason text;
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

  if coalesce(p_contact_hint, false) or community_private.has_contact(v_text) then
    v_status := 'pending';
    v_reason := 'contact';
  elsif (select r.audience from public.community_rooms r where r.id = p_room_id) = 'teen' then
    v_status := 'pending';
    v_reason := 'teen_review';
  end if;

  v_key := public.community_ensure_participant(p_user_id);
  v_name := case when v_anonymous then 'Anonyme'
                 else community_private.room_pseudonym(v_key, p_room_id) end;

  insert into public.community_messages (room_id, participant_key, user_id, user_name, text, is_anonymous, status, status_reason)
  values (p_room_id, v_key, p_user_id, v_name, v_text, v_anonymous, v_status, v_reason)
  returning id, created_at into v_id, v_created;

  return query
  select v_id,
         case when v_anonymous then community_private.anonymous_author_key(v_id)
              else community_private.room_author_key(v_key, p_room_id) end,
         v_name,
         v_text,
         v_anonymous,
         v_created,
         true,
         v_status;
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

-- Signalement : seulement un message publié d'un salon de sa tranche
-- d'âge, pas le sien. 3 signalements distincts depuis la dernière décision
-- de modération remettent le message en attente (masqué). Renvoie le
-- statut du message après signalement.
drop function if exists public.community_report_message(uuid, uuid, text);
create function public.community_report_message(p_user_id uuid, p_message_id uuid, p_reason text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room text;
  v_status text;
  v_author text;
  v_moderated timestamptz;
  v_key text;
  v_reports integer;
begin
  select cm.room_id, cm.status, cm.participant_key, cm.moderated_at
    into v_room, v_status, v_author, v_moderated
  from public.community_messages cm
  where cm.id = p_message_id
  for update;
  if v_room is null or v_status <> 'approved' then
    raise exception 'unknown message' using errcode = 'PT404';
  end if;
  perform public.community_assert_room_access(p_user_id, v_room);
  v_key := public.community_ensure_participant(p_user_id);
  if v_key = v_author then
    raise exception 'cannot report own message' using errcode = 'PT400';
  end if;

  -- Un nouveau signalement après une décision remplace l'ancien.
  delete from public.community_message_reports rep
  where rep.message_id = p_message_id and rep.reporter_key = v_key
    and rep.created_at <= coalesce(v_moderated, '-infinity'::timestamptz);

  insert into public.community_message_reports (message_id, reporter_key, reporter_user_id, reason)
  values (
    p_message_id,
    v_key,
    p_user_id,
    coalesce(nullif(left(btrim(coalesce(p_reason, '')), 160), ''), 'inappropriate')
  )
  on conflict (message_id, reporter_key) do nothing;

  select count(distinct rep.reporter_key) into v_reports
  from public.community_message_reports rep
  where rep.message_id = p_message_id
    and rep.created_at > coalesce(v_moderated, '-infinity'::timestamptz);

  if v_reports >= 3 then
    update public.community_messages
    set status = 'pending', status_reason = 'reports'
    where id = p_message_id and status = 'approved';
    return 'pending';
  end if;
  return 'approved';
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. RPC de modération (service_role uniquement ; modératrice vérifiée ici)
-- ---------------------------------------------------------------------------

create or replace function public.community_assert_moderator(p_moderator_id uuid)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_moderator_id is null
     or not exists (select 1 from public.community_moderators mo where mo.user_id = p_moderator_id) then
    raise exception 'moderator only' using errcode = 'PT403';
  end if;
end;
$$;

-- File d'attente : contenu et contexte, AUCUNE identité d'autrice (ni
-- participant_key, ni user_id, ni pseudonyme).
create or replace function public.community_moderation_queue(p_moderator_id uuid, p_limit integer default 50)
returns table (
  message_id uuid,
  room_id text,
  room_audience text,
  body text,
  anonymous boolean,
  sent_at timestamptz,
  hold_reason text,
  report_count integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.community_assert_moderator(p_moderator_id);
  return query
  select cm.id,
         cm.room_id,
         r.audience,
         cm.text,
         cm.is_anonymous,
         cm.created_at,
         cm.status_reason,
         (select count(distinct rep.reporter_key)::integer
            from public.community_message_reports rep
           where rep.message_id = cm.id
             and rep.created_at > coalesce(cm.moderated_at, '-infinity'::timestamptz))
  from public.community_messages cm
  join public.community_rooms r on r.id = cm.room_id
  where cm.status = 'pending'
  order by cm.created_at asc
  limit least(greatest(coalesce(p_limit, 50), 1), 200);
end;
$$;

create or replace function public.community_approve_message(p_moderator_id uuid, p_message_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.community_assert_moderator(p_moderator_id);
  if exists (
    select 1 from public.community_messages cm
    where cm.id = p_message_id and cm.user_id = p_moderator_id
  ) then
    raise exception 'cannot approve own message' using errcode = 'PT400';
  end if;
  update public.community_messages
  set status = 'approved', status_reason = null, moderated_at = now()
  where id = p_message_id and status = 'pending';
  if not found then
    raise exception 'no pending message' using errcode = 'PT404';
  end if;
end;
$$;

create or replace function public.community_reject_message(p_moderator_id uuid, p_message_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.community_assert_moderator(p_moderator_id);
  update public.community_messages
  set status = 'rejected',
      status_reason = coalesce(nullif(left(btrim(coalesce(p_reason, '')), 160), ''), 'rejected'),
      moderated_at = now()
  where id = p_message_id and status = 'pending';
  if not found then
    raise exception 'no pending message' using errcode = 'PT404';
  end if;
end;
$$;

-- Bannit le compte de l'autrice d'un message, sans que la modératrice
-- n'apprenne qui elle est (rien n'est renvoyé). Sont retirés ('rejected',
-- motif 'banned') : le message visé et ses messages encore en attente.
-- Ses autres messages publiés restent : les retirer d'un coup révélerait
-- quels messages (dont les anonymes) sont de la même personne. Le
-- bannissement bloque ensuite toute lecture et écriture (audience 'banned').
create or replace function public.community_ban_author(p_moderator_id uuid, p_message_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_author uuid;
begin
  perform public.community_assert_moderator(p_moderator_id);
  select cm.user_id into v_author from public.community_messages cm where cm.id = p_message_id;
  if v_author is null then
    raise exception 'unknown message' using errcode = 'PT404';
  end if;
  if v_author = p_moderator_id then
    raise exception 'cannot ban own account' using errcode = 'PT400';
  end if;

  insert into public.community_bans (user_id, reason)
  values (v_author, nullif(left(btrim(coalesce(p_reason, '')), 160), ''))
  on conflict (user_id) do nothing;

  update public.community_messages
  set status = 'rejected', status_reason = 'banned', moderated_at = now()
  where (id = p_message_id and status <> 'rejected')
     or (user_id = v_author and status = 'pending');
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
    'public.community_post_message(uuid, text, text, boolean, boolean)',
    'public.community_room_identity(uuid, text)',
    'public.community_report_message(uuid, uuid, text)',
    'public.community_assert_moderator(uuid)',
    'public.community_moderation_queue(uuid, integer)',
    'public.community_approve_message(uuid, uuid)',
    'public.community_reject_message(uuid, uuid, text)',
    'public.community_ban_author(uuid, uuid, text)'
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
-- 6. Double verrou : rien de community_private n'est accessible aux rôles
--    clients (les RPC SECURITY DEFINER s'exécutent avec le propriétaire).
-- ---------------------------------------------------------------------------
revoke all on schema community_private from public;
revoke all on all tables in schema community_private from public;
revoke all on all functions in schema community_private from public;
revoke all on all sequences in schema community_private from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on schema community_private from anon, authenticated';
    execute 'revoke all on all tables in schema community_private from anon, authenticated';
    execute 'revoke all on all functions in schema community_private from anon, authenticated';
    execute 'revoke all on all sequences in schema community_private from anon, authenticated';
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- Retour arrière (à n'exécuter qu'en cas de besoin, avec l'ancienne
-- fonction community) : voir la note de déploiement. En résumé :
--   drop function public.community_*(...) ; drop policy ... ;
--   drop table public.community_bans, public.community_moderators ;
--   alter table public.community_messages drop column status, status_reason, moderated_at
--   (les messages en attente ou refusés redeviendraient visibles : les supprimer avant) ;
--   recréer les politiques et droits de 202606210001 + privacy_hardening ;
--   alter column room_id type public.community_room_id using room_id::public.community_room_id
--   (impossible tant que des messages existent dans les salons ados).
-- ---------------------------------------------------------------------------
