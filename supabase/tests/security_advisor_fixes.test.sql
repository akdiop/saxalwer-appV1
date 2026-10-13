-- Test de 20261009120000_security_advisor_fixes.sql (base de test uniquement).
--   psql "$TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/security_advisor_fixes.test.sql
-- Chaque vérification lève une exception en cas d'échec. Ne jamais lancer en production.

create or replace function pg_temp.expect_denied(sql text, label text) returns void language plpgsql as $$
begin
  begin
    execute sql;
  exception when insufficient_privilege or check_violation then
    return;
  end;
  raise exception 'devait être refusé : %', label;
end $$;

grant execute on function pg_temp.expect_denied(text, text) to anon, authenticated;

set role anon;

-- Formulaires valides : acceptés.
insert into public.contact_messages (name, email, subject, message) values ('Awa', 'awa@example.sn', 'Bonjour', 'Message');
insert into public.newsletter_subscriptions (email) values ('awa@example.sn');
insert into public.participation_requests (first_name, contact, participation_types) values ('Awa', '771234567', array['tests']);
insert into public.partner_requests (organization, contact_name, email) values ('ONG', 'Fatou', 'fatou@ong.sn');
insert into public.health_professionals (full_name, email, consent_directory) values ('Dr Ndiaye', 'dr@clinique.sn', true);

-- Formulaires abusifs : refusés.
select pg_temp.expect_denied($q$insert into public.health_professionals (full_name, email, status, consent_directory) values ('Faux', 'f@x.sn', 'approved', true)$q$, 'auto-approbation dans l''annuaire');
select pg_temp.expect_denied($q$insert into public.contact_messages (name, email, message) values ('A', 'pas-un-email', 'x')$q$, 'e-mail invalide');
select pg_temp.expect_denied($q$insert into public.contact_messages (name, email, message) values ('A', 'a@b.sn', repeat('x', 5001))$q$, 'message trop long');
select pg_temp.expect_denied($q$insert into public.newsletter_subscriptions (email) values ('a@b.sn, c@d.sn')$q$, 'plusieurs adresses');
select pg_temp.expect_denied($q$insert into public.partner_requests (organization, contact_name, email) values ('', 'x', 'a@b.sn')$q$, 'organisation vide');
reset role;

do $$
begin
  if (select status from public.health_professionals where email = 'dr@clinique.sn') <> 'pending' then
    raise exception 'inscription non en attente';
  end if;
  if exists (select 1 from pg_policies where tablename = 'sensitive_orientation_stats' and cmd = 'INSERT') then
    raise exception 'politique d''insertion orientation encore présente';
  end if;
  if exists (select 1 from pg_policies where schemaname = 'storage' and policyname = 'anyone_can_read_audio_content') then
    raise exception 'listage du bucket audio encore possible';
  end if;
  if exists (select 1 from pg_extension where extname = 'pg_graphql') then
    raise exception 'pg_graphql encore présent';
  end if;
  if exists (
    select 1 from pg_policies
    where schemaname = 'public' and cmd = 'INSERT' and with_check = 'true'
      and tablename in ('contact_messages', 'newsletter_subscriptions', 'participation_requests', 'partner_requests', 'health_professionals')
  ) then
    raise exception 'politique « always true » restante';
  end if;
end $$;

-- L'annuaire public ne montre pas une inscription en attente.
set role anon;
do $$
begin
  if exists (select 1 from public.health_professionals where email = 'dr@clinique.sn') then
    raise exception 'inscription en attente visible publiquement';
  end if;
end $$;
reset role;

select 'security_advisor_fixes : OK' as resultat;
