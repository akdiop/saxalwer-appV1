-- Synchronisation Brevo, récapitulatif hebdomadaire et déclencheur de l'annuaire.
-- APPLIQUÉE le 10/12/2026 (MCP Supabase, avec accord explicite). Envois vérifiés le
-- 10/12/2026 : inscription newsletter de test ajoutée à la liste Brevo, récapitulatif reçu.
-- Ne jamais commiter les vraies valeurs : ce fichier garde les emplacements.
--
-- Prérequis :
--   - secret d'Edge Function BREVO_API_KEY (clé Brevo limitée à « contact : Tous »),
--     saisi dans le tableau de bord Supabase, jamais commité ;
--   - Brevo > Sécurité > IP autorisées : blocage des IP inconnues DÉSACTIVÉ pour les
--     clés API (les fonctions Supabase sortent par des IP Amazon qui changent ;
--     sinon Brevo répond 401) ;
--   - fonctions déployées : brevo-sync (verify_jwt désactivé, ne fait confiance qu'à
--     l'identifiant de la ligne), daily-recap (verify_jwt désactivé, n'écrit qu'à
--     contact@saxalwer.com, une fois par 6 jours au plus), notify-new-entry.

-- 1. Nouvelles inscriptions newsletter -> liste Brevo « SaxalWér - Newsletter » (id 5).
drop trigger if exists brevo_sync on public.newsletter_subscriptions;
create trigger brevo_sync after insert on public.newsletter_subscriptions
  for each row execute function supabase_functions.http_request(
    'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/brevo-sync', 'POST',
    '{"Content-Type":"application/json"}', '{}', '5000');

-- 2. Nouvelles demandes de participation (avec consentement) -> liste « Futures testeuses » (id 6).
drop trigger if exists brevo_sync on public.participation_requests;
create trigger brevo_sync after insert on public.participation_requests
  for each row execute function supabase_functions.http_request(
    'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/brevo-sync', 'POST',
    '{"Content-Type":"application/json"}', '{}', '5000');

-- 3. Annuaire des professionnel·les : aucun déclencheur n'appelait notify-new-entry
--    (ni accusé de réception, ni notification interne). Même en-têtes que les 4 autres
--    déclencheurs (voir 20261012130200_webhook_secret_triggers.sql).
drop trigger if exists health_professionals_resend on public.health_professionals;
create trigger health_professionals_resend after insert on public.health_professionals
  for each row execute function supabase_functions.http_request(
    'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/notify-new-entry', 'POST',
    '{"Content-type":"application/json","Authorization":"Bearer __ANON_KEY__","x-saxalwer-webhook-secret":"__NOTIFY_WEBHOOK_SECRET__"}',
    '{}', '5000');

-- 4. Récapitulatif hebdomadaire : chaque lundi à 8 h (heure de Dakar = UTC).
select cron.unschedule('daily-recap') where exists (select 1 from cron.job where jobname = 'daily-recap');
select cron.unschedule('weekly-recap') where exists (select 1 from cron.job where jobname = 'weekly-recap');
select cron.schedule('weekly-recap', '0 8 * * 1', $$
  select net.http_post(
    url := 'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/daily-recap',
    body := '{}'::jsonb,
    headers := '{"Content-Type":"application/json"}'::jsonb)
$$);

-- État du récapitulatif hebdomadaire (anti-doublon sur 6 jours).
-- Table à part : purge_personal_data() vide api_rate_limits après 24 h,
-- ce qui effaçait le verrou hebdomadaire. Aucune donnée personnelle ici.
create table if not exists public.recap_state (
  id text primary key,
  last_sent_at timestamptz not null default 'epoch'
);
alter table public.recap_state enable row level security;
revoke all on public.recap_state from anon, authenticated;
insert into public.recap_state (id) values ('weekly') on conflict do nothing;
