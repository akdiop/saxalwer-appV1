-- Audit de sécurité du 12/10/2026 : V-06, V-07, V-10, V-11 (partiel), purges (V-37).
-- Accord donné le 12/10/2026. Parties 3 et 4 (annuaire, communauté) APPLIQUÉES
-- le 12/10/2026 (migration privacy_hardening_access). Parties 1 et 2 (fonctions
-- de suppression et de purge) à coller dans l'éditeur SQL de Supabase : l'outil
-- de migration attend une confirmation pour DELETE qui n'aboutit pas.
-- Le fichier entier peut être rejoué sans risque (create or replace, alter, grant).
-- Testée en local : supabase/tests/privacy_hardening.test.sql
--
-- 1. Suppression du compte par l'utilisatrice elle-même (« Effacer mes données »).
-- 2. Purge des données personnelles aux durées annoncées dans la politique de
--    confidentialité (planification séparée : 20261012130100_privacy_purge_schedule.sql).
-- 3. Annuaire des professionnel·les : plus aucune lecture publique de la table
--    (aucun client ne la lit ; un futur annuaire passera par une vue limitée
--    aux colonnes consenties).
-- 4. Communauté : l'identifiant interne des autrices n'est plus lisible, et
--    l'appartenance aux salons n'est visible que par la personne concernée.

-- ---------------------------------------------------------------------------
-- 1. Suppression des données d'une utilisatrice
-- ---------------------------------------------------------------------------

create or replace function public.delete_user_data(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if target is null then
    return;
  end if;
  delete from public.appointments where user_id = target;
  delete from public.article_favorites where user_id = target;
  delete from public.community_message_reports where reporter_user_id = target;
  delete from public.community_messages where user_id = target;
  delete from public.community_room_memberships where user_id = target;
  delete from public.community_profiles where user_id = target;
  delete from public.cycle_daily_logs where user_id = target;
  delete from public.cycle_pill_logs where user_id = target;
  delete from public.cycle_symptom_logs where user_id = target;
  delete from public.cycle_data where user_id = target;
  delete from public.feedback_entries where user_id = target;
  delete from public.glossary_views where user_id = target;
  delete from public.journal_entries where user_id = target;
  delete from public.notification_preferences where user_id = target;
  delete from public.notifications where user_id = target;
  delete from public.orientation_sessions where user_id = target;
  delete from public.quick_access_items where user_id = target;
  delete from public.sensitive_orientation_sessions where user_id = target;
  delete from public.user_preferences where user_id = target;
  -- Contributions conservées sans lien avec la personne.
  update public.glossary_suggestions set suggested_by = null where suggested_by = target;
  update public.user_feedback set submitted_by = null where submitted_by = target;
  -- profiles, raffle_entries et raffle_winners suivent par ON DELETE CASCADE.
  delete from auth.users where id = target;
end;
$$;

revoke all on function public.delete_user_data(uuid) from public, anon, authenticated;
grant execute on function public.delete_user_data(uuid) to service_role;

-- Appelée par l'application, avec la session de l'utilisatrice : ne peut
-- supprimer que son propre compte.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  perform public.delete_user_data(me);
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Purge aux durées de la politique de confidentialité
-- ---------------------------------------------------------------------------

create or replace function public.purge_personal_data()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  inactive uuid;
  accounts int := 0;
  rate_rows int;
  contact_rows int;
  partner_rows int;
  participation_rows int;
  professional_rows int;
begin
  -- Comptes anonymes sans activité depuis 12 mois (ni connexion, ni
  -- rafraîchissement de session).
  for inactive in
    select u.id
    from auth.users u
    where u.is_anonymous
      and coalesce(u.last_sign_in_at, u.created_at) < now() - interval '12 months'
      and not exists (
        select 1 from auth.sessions s
        where s.user_id = u.id
          and coalesce(s.refreshed_at, s.updated_at, s.created_at) >= now() - interval '12 months'
      )
  loop
    perform public.delete_user_data(inactive);
    accounts := accounts + 1;
  end loop;

  -- Compteurs de limitation (clés contenant une adresse IP ou un identifiant).
  delete from public.api_rate_limits where updated_at < now() - interval '24 hours';
  get diagnostics rate_rows = row_count;

  -- Formulaires du site : 12 mois.
  delete from public.contact_messages where created_at < now() - interval '12 months';
  get diagnostics contact_rows = row_count;
  delete from public.partner_requests where created_at < now() - interval '12 months';
  get diagnostics partner_rows = row_count;
  delete from public.participation_requests where created_at < now() - interval '12 months';
  get diagnostics participation_rows = row_count;
  -- Demandes de professionnel·les non publiées : 12 mois.
  delete from public.health_professionals
  where coalesce(status, 'pending') <> 'approved' and created_at < now() - interval '12 months';
  get diagnostics professional_rows = row_count;

  return jsonb_build_object(
    'accounts', accounts,
    'rate_limits', rate_rows,
    'contact_messages', contact_rows,
    'partner_requests', partner_rows,
    'participation_requests', participation_rows,
    'health_professionals', professional_rows
  );
end;
$$;

revoke all on function public.purge_personal_data() from public, anon, authenticated;
grant execute on function public.purge_personal_data() to service_role;

-- ---------------------------------------------------------------------------
-- 3. Annuaire des professionnel·les de santé
-- ---------------------------------------------------------------------------

-- ALTER plutôt que DROP : même effet (plus aucune ligne lisible), et
-- appliquable via l'outil de migration sans confirmation interactive.
alter policy "Public can read approved health professionals" on public.health_professionals using (false);
revoke select on public.health_professionals from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. Communauté
-- ---------------------------------------------------------------------------

-- Messages : lisibles par les membres, sans la colonne user_id.
revoke select on public.community_messages from anon, authenticated;
grant select (id, room_id, participant_key, user_name, text, is_anonymous, reactions, created_at, updated_at)
  on public.community_messages to authenticated;

-- Appartenance aux salons : chacune ne voit que la sienne.
alter policy community_room_memberships_read_authenticated on public.community_room_memberships using (false);
