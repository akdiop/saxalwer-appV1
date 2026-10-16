-- Notifications web (version installée sur l'écran d'accueil).
--
-- Le serveur ne garde que le strict nécessaire pour envoyer un signal
-- neutre par jour : l'adresse d'envoi du navigateur (fournie par Apple ou
-- Google), ses clés de chiffrement, l'heure choisie et le fuseau horaire.
-- Aucun lien avec un compte, aucune donnée de santé : le texte affiché est
-- préparé sur le téléphone.

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

create table if not exists public.push_subscriptions (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  hour smallint not null check (hour between 0 and 23),
  tz text not null default 'Africa/Dakar',
  last_sent_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Clés VAPID (générées par les fonctions au premier appel) et clé partagée
-- avec la tâche planifiée. Une seule ligne.
create table if not exists public.push_config (
  id boolean primary key default true check (id),
  vapid_public text,
  vapid_private text,
  cron_key text not null default encode(extensions.gen_random_bytes(24), 'hex')
);
insert into public.push_config (id) values (true) on conflict (id) do nothing;

-- RLS sans aucune policy : seules les fonctions (service_role) y accèdent.
alter table public.push_subscriptions enable row level security;
alter table public.push_config enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;
revoke all on public.push_config from anon, authenticated;

-- Toutes les heures : la fonction envoie le signal aux abonnements dont
-- c'est l'heure locale. push-dispatch est déployée sans vérification JWT
-- (`supabase functions deploy push-dispatch --no-verify-jwt`) : elle vérifie
-- elle-même la clé x-cron-key, qui n'est lisible que par service_role.
select cron.unschedule('push-dispatch-hourly')
where exists (select 1 from cron.job where jobname = 'push-dispatch-hourly');

select cron.schedule(
  'push-dispatch-hourly',
  '0 * * * *',
  $$
  select net.http_post(
    url := 'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/push-dispatch',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-key', (select cron_key from public.push_config where id)
    ),
    body := '{}'::jsonb
  );
  $$
);
