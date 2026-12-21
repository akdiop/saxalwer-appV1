-- account_is_empty : ignorer les lignes créées automatiquement à l'ouverture de l'app.
--
-- Constat (production, 2026-12-21) : chaque compte reçoit une ligne cycle_data
-- (last_period_date null, longueurs 0, pilule false), une ligne
-- orientation_sessions et une ligne sensitive_orientation_sessions
-- (aucune étape, aucune réponse, non terminées), même sans
-- aucune utilisation. Elles faisaient passer 216 comptes pour « avec données ».
-- Seules les lignes réellement remplies comptent désormais.
-- À l'inverse, toute ligne de profiles, user_preferences, notifications,
-- notification_preferences ou community_room_memberships suffit à rendre le
-- compte « non vide » : on préfère ne pas purger que purger à tort.

create or replace function public.account_is_empty(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not (
    exists (select 1 from public.appointments t where t.user_id = p_user_id)
    or exists (select 1 from public.article_favorites t where t.user_id = p_user_id)
    or exists (select 1 from public.community_messages t where t.user_id = p_user_id)
    or exists (select 1 from public.community_message_reports t where t.reporter_user_id = p_user_id)
    or exists (select 1 from public.community_profiles t where t.user_id = p_user_id)
    or exists (select 1 from public.community_moderators t where t.user_id = p_user_id)
    or exists (select 1 from public.community_bans t where t.user_id = p_user_id)
    or exists (select 1 from public.cycle_daily_logs t where t.user_id = p_user_id)
    or exists (
      select 1 from public.cycle_data t
      where t.user_id = p_user_id
        and (
          t.last_period_date is not null
          or coalesce(t.cycle_length, 0) <> 0
          or coalesce(t.period_length, 0) <> 0
          or coalesce(t.pill_tracking, false)
        )
    )
    or exists (select 1 from public.cycle_pill_logs t where t.user_id = p_user_id)
    or exists (select 1 from public.cycle_symptom_logs t where t.user_id = p_user_id)
    or exists (select 1 from public.feedback_entries t where t.user_id = p_user_id)
    or exists (select 1 from public.glossary_views t where t.user_id = p_user_id)
    or exists (select 1 from public.journal_entries t where t.user_id = p_user_id)
    or exists (
      select 1 from public.orientation_sessions t
      where t.user_id = p_user_id
        and (
          t.completed_at is not null
          or coalesce(t.current_step, 0) > 0
          or coalesce(t.answers, '{}'::jsonb) not in ('{}'::jsonb, '[]'::jsonb)
        )
    )
    or exists (
      select 1 from public.sensitive_orientation_sessions t
      where t.user_id = p_user_id
        and (
          t.completed_at is not null
          or t.level is not null
          or coalesce(t.privacy_risk, false)
          or coalesce(cardinality(t.risk_dimensions), 0) > 0
          or coalesce(t.answers, '{}'::jsonb) not in ('{}'::jsonb, '[]'::jsonb)
        )
    )
    or exists (select 1 from public.quick_access_items t where t.user_id = p_user_id)
    or exists (select 1 from public.raffle_entries t where t.user_id = p_user_id)
    or exists (select 1 from public.raffle_winners t where t.user_id = p_user_id)
    -- Prudence : toute ligne de profil, de préférences ou de notifications
    -- compte comme une donnée (nom, date de naissance, santé, grossesse…).
    or exists (select 1 from public.profiles t where t.id = p_user_id)
    or exists (select 1 from public.user_preferences t where t.user_id = p_user_id)
    or exists (select 1 from public.notifications t where t.user_id = p_user_id)
    or exists (select 1 from public.notification_preferences t where t.user_id = p_user_id)
    or exists (select 1 from public.community_room_memberships t where t.user_id = p_user_id)
  );
$$;

do $$
begin
  execute 'revoke all on function public.account_is_empty(uuid) from public';
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on function public.account_is_empty(uuid) from anon, authenticated';
    execute 'grant execute on function public.account_is_empty(uuid) to service_role';
  end if;
end
$$;
