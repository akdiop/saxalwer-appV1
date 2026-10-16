-- Compteur d'usage anonyme (utils/usagePing.ts), seulement avec l'accord
-- « statistiques ». Uniquement des totaux par jour : aucun identifiant,
-- aucune adresse IP, aucune donnée de santé.
--   actives     : téléphones ayant ouvert l'app ce jour-là (un signal max/jour)
--   first_opens : premières ouvertures (≈ installations, avec accord)
--   bucket      : ouvertures sur les 7 derniers jours, calculées sur le
--                 téléphone ('1', '2-3', '4+')

create table if not exists public.usage_daily (
  day date not null,
  platform text not null check (platform in ('web-installed', 'web-browser', 'ios', 'android')),
  bucket text not null check (bucket in ('1', '2-3', '4+')),
  actives integer not null default 0,
  first_opens integer not null default 0,
  primary key (day, platform, bucket)
);

alter table public.usage_daily enable row level security;
revoke all on public.usage_daily from anon, authenticated;

-- Incrément atomique, appelé seulement par la fonction usage-ping.
create or replace function public.usage_increment(p_day date, p_platform text, p_bucket text, p_first boolean)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.usage_daily (day, platform, bucket, actives, first_opens)
  values (p_day, p_platform, p_bucket, 1, case when p_first then 1 else 0 end)
  on conflict (day, platform, bucket) do update
    set actives = usage_daily.actives + 1,
        first_opens = usage_daily.first_opens + excluded.first_opens;
$$;

revoke all on function public.usage_increment(date, text, text, boolean) from public, anon, authenticated;
grant execute on function public.usage_increment(date, text, text, boolean) to service_role;
