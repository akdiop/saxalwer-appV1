-- Planification quotidienne de public.purge_personal_data() (voir
-- 20261012130000_privacy_hardening.sql). PAS ENCORE APPLIQUÉE.
-- Active l'extension pg_cron (incluse dans Supabase, sans coût supplémentaire).

create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'saxalwer-purge-personal-data',
  '17 3 * * *', -- chaque jour à 03:17 UTC
  $$select public.purge_personal_data()$$
);
