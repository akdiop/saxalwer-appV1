-- =============================================================================
-- Corrections du conseiller de sécurité Supabase (2026-10-09).
-- APPLIQUÉE en production le 2026-10-12, sous une forme équivalente à base de
-- « alter policy » (migrations security_fix_public_form_policies et
-- security_fix_disable_unused_policies) : les « drop » attendaient une
-- confirmation qui n'aboutissait pas. Reste à faire : le point 5 (pg_graphql),
-- à lancer dans le SQL Editor.
-- Testée sur une base locale : supabase/tests/security_advisor_fixes.test.sql
-- =============================================================================

-- 1. Formulaires publics du site : « WITH CHECK (true) » remplacé par des
--    contrôles de forme (champs requis, longueurs bornées, e-mail valide).
--    Les formulaires restent ouverts aux visiteurs (rôle anon), mais on ne
--    peut plus y déposer des volumes arbitraires.

drop policy if exists "Allow public insert on contact" on public.contact_messages;
create policy "Allow public insert on contact" on public.contact_messages
  for insert to anon
  with check (
    length(btrim(name)) between 1 and 200
    and email ~* '^[A-Z0-9._%+-]{1,64}@[A-Z0-9.-]{1,190}\.[A-Z]{2,24}$'
    and length(coalesce(subject, '')) <= 300
    and length(btrim(message)) between 1 and 5000
    and length(coalesce(language, '')) <= 10
  );

drop policy if exists "Allow public insert on newsletter" on public.newsletter_subscriptions;
create policy "Allow public insert on newsletter" on public.newsletter_subscriptions
  for insert to anon
  with check (
    email ~* '^[A-Z0-9._%+-]{1,64}@[A-Z0-9.-]{1,190}\.[A-Z]{2,24}$'
    and length(coalesce(language, '')) <= 10
  );

drop policy if exists "Allow public insert on participation" on public.participation_requests;
create policy "Allow public insert on participation" on public.participation_requests
  for insert to anon
  with check (
    length(btrim(first_name)) between 1 and 100
    and length(btrim(contact)) between 3 and 200
    and length(coalesce(city, '')) <= 100
    and length(coalesce(preferred_language, '')) <= 50
    and coalesce(array_length(participation_types, 1), 0) <= 10
    and length(coalesce(is_guardian_of_minor, '')) <= 20
    and length(coalesce(language, '')) <= 10
  );

drop policy if exists "Allow public insert on partners" on public.partner_requests;
create policy "Allow public insert on partners" on public.partner_requests
  for insert to anon
  with check (
    length(btrim(organization)) between 1 and 200
    and length(btrim(contact_name)) between 1 and 200
    and email ~* '^[A-Z0-9._%+-]{1,64}@[A-Z0-9.-]{1,190}\.[A-Z]{2,24}$'
    and length(coalesce(partner_type, '')) <= 100
    and length(coalesce(message, '')) <= 5000
    and length(coalesce(language, '')) <= 10
  );

-- 2. Annuaire des professionnel·les : FAILLE. Une inscription publique
--    pouvait arriver directement avec status = 'approved' et
--    consent_directory = true, donc apparaître dans l'annuaire public sans
--    vérification. Toute inscription arrive désormais « pending » ; seule
--    l'équipe (service_role) peut l'approuver.
drop policy if exists "Allow public insert health professionals" on public.health_professionals;
create policy "Allow public insert health professionals" on public.health_professionals
  for insert to anon
  with check (
    coalesce(status, 'pending') = 'pending'
    and length(btrim(coalesce(full_name, ''))) between 1 and 200
    and email ~* '^[A-Z0-9._%+-]{1,64}@[A-Z0-9.-]{1,190}\.[A-Z]{2,24}$'
    and length(coalesce(professional_title, '')) <= 200
    and length(coalesce(order_number, '')) <= 100
    and length(coalesce(organization, '')) <= 200
    and length(coalesce(address, '')) <= 300
    and length(coalesce(region, '')) <= 100
    and length(coalesce(phone, '')) <= 50
    and length(coalesce(website, '')) <= 300
    and length(coalesce(specialty_other, '')) <= 200
    and length(coalesce(language_other, '')) <= 100
    and length(coalesce(availability, '')) <= 500
    and coalesce(array_length(specialties, 1), 0) <= 30
    and coalesce(array_length(languages, 1), 0) <= 20
  );

-- 3. sensitive_orientation_stats : l'envoi depuis l'application a été
--    supprimé (il transmettait niveau de risque et types de violence). La
--    politique d'insertion n'a plus d'usage : on la retire. Les lignes
--    existantes restent, lisibles par le seul service_role.
drop policy if exists "authenticated_can_insert_orientation_stats" on public.sensitive_orientation_stats;

-- 4. Bucket audio public : les URL publiques fonctionnent sans politique
--    SELECT ; celle-ci permettait seulement de LISTER tous les fichiers.
drop policy if exists "anyone_can_read_audio_content" on storage.objects;

-- 5. API GraphQL : ni l'application ni le site ne l'utilisent (REST
--    uniquement). La retirer supprime l'exposition du schéma (60
--    avertissements). Réversible : create extension pg_graphql;
drop extension if exists pg_graphql;
