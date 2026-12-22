-- Protection des salons 15-17 ans contre les adultes qui se déclarent mineures.
--
-- On ne peut pas vérifier l'âge sans pièce d'identité (contraire à
-- l'anonymat et à la minimisation des données). On rend donc la tromperie
-- inutile et visible :
--
-- 1. Verrou d'âge : un compte enregistré adulte qui demande « 15-17 ans »
--    n'entre PAS dans les salons ados. Il est verrouillé (audience 'locked',
--    aucun salon), ce qui sort aussi des salons adultes une mineure qui se
--    serait trompée de bouton. Pour recommencer : « Effacer toutes mes données »
--    (nouveau compte). Le verrou inverse (15-17 -> adulte refusé) existe déjà.
-- 2. Repérage : dans un salon 15-17 ans, un message qui contient un signal
--    de manipulation (âge, école, quartier, photo, secret, cadeau, argent,
--    « parler ailleurs ») est marqué 'grooming' et passe en tête de la file de
--    modération. Motifs recopiés À L'IDENTIQUE de
--    supabase/functions/_shared/groomingFilter.ts (vérifié par Jest :
--    __tests__/security/groomingFilter.test.ts).
--
-- Retour arrière :
--   drop table public.community_age_locks;  puis recréer les fonctions
--   community_user_audience, community_set_age_range, community_post_message,
--   community_moderation_queue depuis 20261211090000, et account_is_empty
--   depuis 20261221130000.

-- ---------------------------------------------------------------------------
-- 1. Verrou d'âge
-- ---------------------------------------------------------------------------

create table if not exists public.community_age_locks (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.community_age_locks enable row level security;
revoke all on public.community_age_locks from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on public.community_age_locks from anon, authenticated';
  end if;
end
$$;

create or replace function public.community_user_audience(p_user_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  -- 'banned' puis 'locked' : aucun salon dans les deux cas.
  select case
    when exists (select 1 from public.community_bans b where b.user_id = p_user_id) then 'banned'
    when exists (select 1 from public.community_age_locks l where l.user_id = p_user_id) then 'locked'
    else public.community_audience_for_age(
      (select up.age_range from public.user_preferences up where up.user_id = p_user_id)
    )
  end;
$$;

-- Verrous de prudence :
-- - enregistrée '15-17' : ne repasse jamais adulte par ce chemin ;
-- - enregistrée adulte : une demande '15-17' verrouille le compte (aucun
--   salon) au lieu d'ouvrir les salons ados.
-- Passer d'une tranche adulte à une autre reste possible.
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
  elsif v_current in ('18-24', '25-34', '35-49', '50+') and p_age_range = '15-17' then
    insert into public.community_age_locks (user_id) values (p_user_id)
    on conflict (user_id) do nothing;
  elsif v_current is distinct from p_age_range
    and not (coalesce(v_current, '') = '15-17' and p_age_range <> '15-17') then
    update public.user_preferences set age_range = p_age_range where user_id = p_user_id;
  end if;

  return public.community_user_audience(p_user_id);
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Repérage des signaux de manipulation (salons 15-17 ans)
-- ---------------------------------------------------------------------------

create or replace function community_private.grooming_patterns()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    '(tu as|t.as|vous avez) quel [aâ]ge',
    'quel [aâ]ge (as-tu|tu as|t.as|avez-vous)',
    '(tu habites|t.habites|tu vis|tu restes|tu es) o[uù]([^a-z]|$)',
    '(quel|quelle|dans quel|dans quelle) (quartier|[eé]cole|lyc[eé]e|coll[eè]ge)([^a-z]|$)',
    '(envoie|envoies|envoyer|montre|montres)(-| )?(moi )?(une |ta |des |tes )?(photo|pic|selfie|vid[eé]o)',
    '(photo|pic|selfie)s? de toi',
    '(^|[^a-z])(nude|nudes|photo nue|toute nue)([^a-z]|$)',
    'dis (rien|pas|le pas) (a|à) (personne|tes parents|ta m[eè]re|ton p[eè]re|ta famille)',
    '(notre|un) (petit )?secret',
    'garde (le|ça|ca) pour toi',
    '(^|[^a-z])entre nous([^a-z]|$)',
    '(tu es|t.es) (seule|toute seule)',
    '(tes parents|ta m[eè]re|ton p[eè]re) (sont|est) (l[aà]|absente?s?|pas l[aà])',
    '(t.offrir|t.acheter|te payer|je te paie|je te paye|un cadeau)',
    '(orange money|wave|free money|transfert|du cr[eé]dit)',
    '(parler|discuter|continuer) ailleurs',
    'ajoute(-| )?moi',
    '(tu es|t.es) (tr[eè]s |trop |si )?(mature|belle|jolie|sexy|charmante)',
    'pas comme les (autres|filles) de ton [aâ]ge'
  ]::text[];
$$;

create or replace function community_private.has_grooming_signal(p_text text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select exists (
    select 1
    from unnest(community_private.grooming_patterns()) as pattern
    where community_private.normalize_for_filter(p_text) ~* pattern
  );
$$;

revoke all on function community_private.grooming_patterns() from public;
revoke all on function community_private.has_grooming_signal(text) from public;

-- Publication : identique à 20261211090000, avec la raison 'grooming' (en
-- priorité) pour un message de salon 15-17 ans qui contient un signal.
create or replace function public.community_post_message(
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
  v_teen boolean;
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

  v_teen := (select r.audience from public.community_rooms r where r.id = p_room_id) = 'teen';

  if coalesce(v_teen, false) and community_private.has_grooming_signal(v_text) then
    v_status := 'pending';
    v_reason := 'grooming';
  elsif coalesce(p_contact_hint, false) or community_private.has_contact(v_text) then
    v_status := 'pending';
    v_reason := 'contact';
  elsif coalesce(v_teen, false) then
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

-- File de modération : signaux de manipulation d'abord, puis ordre d'arrivée.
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
  order by coalesce(cm.status_reason = 'grooming', false) desc, cm.created_at asc
  limit least(greatest(coalesce(p_limit, 50), 1), 200);
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Un compte verrouillé n'est pas « vide » (pas de purge silencieuse).
-- ---------------------------------------------------------------------------

do $$
declare
  v_def text;
begin
  select pg_get_functiondef('public.account_is_empty(uuid)'::regprocedure) into v_def;
  if position('community_age_locks' in v_def) = 0 then
    v_def := replace(
      v_def,
      'or exists (select 1 from public.community_bans t where t.user_id = p_user_id)',
      'or exists (select 1 from public.community_bans t where t.user_id = p_user_id)
    or exists (select 1 from public.community_age_locks t where t.user_id = p_user_id)'
    );
    execute v_def;
  end if;
end
$$;
