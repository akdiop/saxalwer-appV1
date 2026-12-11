-- APPLIQUÉE le 2026-12-11 (projet frbmsqsqyefamxmfbsoz).
-- Synchronisation Airtable -> Brevo (fonction airtable-sync) : identifiants SW-P-xxxx
-- des candidates testeuses, listes Brevo testeuses / 13-17 ans / partenaires.

-- Lignes Airtable déjà envoyées vers Brevo. Seulement l'identifiant Airtable de la ligne :
-- aucune donnée personnelle.
create table if not exists public.airtable_brevo_sync (
  record_id text primary key,
  synced_at timestamptz not null default now()
);
alter table public.airtable_brevo_sync enable row level security;
revoke all on public.airtable_brevo_sync from anon, authenticated;

-- Toutes les 15 minutes.
select cron.schedule(
  'airtable-sync',
  '*/15 * * * *',
  $$select net.http_post(
      url := 'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/airtable-sync',
      body := '{}'::jsonb,
      headers := '{"Content-Type":"application/json"}'::jsonb,
      timeout_milliseconds := 60000)$$
);

-- Reprise ponctuelle Supabase -> Airtable (fonction airtable-import) : verrou dans recap_state
-- (id 'airtable_import'). Supprimer cette ligne pour autoriser une nouvelle tentative.
