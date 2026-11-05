-- Audit de sécurité du 12/10/2026, V-13 : les 4 triggers des formulaires du
-- site envoyaient la clé service_role (accès total à la base) en clair dans
-- leurs arguments. Ils envoient désormais :
--   - la clé anon publique (exigée par la passerelle, verify_jwt = true),
--   - un secret dédié dans l'en-tête x-saxalwer-webhook-secret, qui ne donne
--     accès qu'à la fonction notify-new-entry.
-- APPLIQUÉE le 13/10/2026 (éditeur SQL, puis correction de la clé anon via la
-- migration webhook_triggers_fix_anon_key). Envoi vérifié le 13/10/2026.
-- Ne jamais commiter les vraies valeurs : ce fichier garde les emplacements.
--
-- Ordre d'application (avec accord explicite) :
--   1. générer un secret aléatoire et le définir comme secret d'Edge Function
--      NOTIFY_WEBHOOK_SECRET (jamais commité) ;
--   2. appliquer ce fichier en remplaçant __ANON_KEY__ et
--      __NOTIFY_WEBHOOK_SECRET__ au moment de l'application (jamais commités) ;
--   3. tester un envoi de formulaire ;
--   4. ensuite seulement, faire tourner la clé service_role.

drop trigger if exists contact_resend on public.contact_messages;
create trigger contact_resend after insert on public.contact_messages
  for each row execute function supabase_functions.http_request(
    'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/notify-new-entry', 'POST',
    '{"Content-type":"application/json","Authorization":"Bearer __ANON_KEY__","x-saxalwer-webhook-secret":"__NOTIFY_WEBHOOK_SECRET__"}',
    '{}', '5000');

drop trigger if exists newsletter_resend on public.newsletter_subscriptions;
create trigger newsletter_resend after insert on public.newsletter_subscriptions
  for each row execute function supabase_functions.http_request(
    'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/notify-new-entry', 'POST',
    '{"Content-type":"application/json","Authorization":"Bearer __ANON_KEY__","x-saxalwer-webhook-secret":"__NOTIFY_WEBHOOK_SECRET__"}',
    '{}', '5000');

drop trigger if exists participation_resend on public.participation_requests;
create trigger participation_resend after insert on public.participation_requests
  for each row execute function supabase_functions.http_request(
    'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/notify-new-entry', 'POST',
    '{"Content-type":"application/json","Authorization":"Bearer __ANON_KEY__","x-saxalwer-webhook-secret":"__NOTIFY_WEBHOOK_SECRET__"}',
    '{}', '5000');

drop trigger if exists partner_resend on public.partner_requests;
create trigger partner_resend after insert on public.partner_requests
  for each row execute function supabase_functions.http_request(
    'https://frbmsqsqyefamxmfbsoz.supabase.co/functions/v1/notify-new-entry', 'POST',
    '{"Content-type":"application/json","Authorization":"Bearer __ANON_KEY__","x-saxalwer-webhook-secret":"__NOTIFY_WEBHOOK_SECRET__"}',
    '{}', '5000');
