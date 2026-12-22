-- Communauté : passage de 15-17 ans à adulte.
--
-- Jusqu'ici, une tranche « 15-17 » enregistrée ne pouvait jamais devenir
-- adulte : une jeune de 17 ans restait dans les salons 15-17 pour toujours.
-- Règle sûre, sans demander de date de naissance : on note la date de la
-- déclaration « 15-17 » ; trois ans plus tard, la personne a forcément
-- 18 ans (au plus jeune, 15 ans le jour de la déclaration), et elle peut
-- choisir une tranche adulte. Avant ces trois ans, rien ne change.
--
-- Les tranches 15-17 déjà enregistrées n'ont pas de date : on prend la
-- date d'application de cette migration (le plus prudent).

create table if not exists public.community_teen_since (
  user_id uuid primary key references auth.users (id) on delete cascade,
  since timestamptz not null default now()
);

alter table public.community_teen_since enable row level security;
revoke all on public.community_teen_since from anon, authenticated;

insert into public.community_teen_since (user_id)
select up.user_id
from public.user_preferences up
where up.age_range = '15-17'
on conflict (user_id) do nothing;

create or replace function public.community_set_age_range(p_user_id uuid, p_age_range text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_current text;
  v_found boolean;
  v_teen_since timestamptz;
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
    if p_age_range = '15-17' then
      insert into public.community_teen_since (user_id) values (p_user_id)
      on conflict (user_id) do nothing;
    end if;
  elsif v_current in ('18-24', '25-34', '35-49', '50+') and p_age_range = '15-17' then
    -- Adulte qui se déclare mineure : salons fermés (community_age_locks).
    insert into public.community_age_locks (user_id) values (p_user_id)
    on conflict (user_id) do nothing;
  elsif coalesce(v_current, '') = '15-17' and p_age_range <> '15-17' then
    -- 15-17 vers adulte : seulement trois ans après la déclaration.
    select ts.since into v_teen_since
    from public.community_teen_since ts
    where ts.user_id = p_user_id;
    if v_teen_since is null then
      insert into public.community_teen_since (user_id) values (p_user_id)
      on conflict (user_id) do nothing;
    elsif v_teen_since <= now() - interval '3 years' then
      update public.user_preferences set age_range = p_age_range where user_id = p_user_id;
      delete from public.community_teen_since where user_id = p_user_id;
    end if;
  elsif v_current is distinct from p_age_range then
    update public.user_preferences set age_range = p_age_range where user_id = p_user_id;
    if p_age_range = '15-17' then
      insert into public.community_teen_since (user_id) values (p_user_id)
      on conflict (user_id) do nothing;
    end if;
  end if;

  return public.community_user_audience(p_user_id);
end;
$$;

revoke all on function public.community_set_age_range(uuid, text) from public, anon, authenticated;
grant execute on function public.community_set_age_range(uuid, text) to service_role;
