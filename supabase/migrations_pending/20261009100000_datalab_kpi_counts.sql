-- =============================================================================
-- PRÉPARATOIRE — NE PAS APPLIQUER sans validation explicite.
-- Dépend de 20261009090000_datalab_ingestion.sql.
-- =============================================================================
--
-- Fournit au calcul des KPI (lib/datalab/kpis.ts, côté serveur) des COMPTES
-- par événement et par langue sur une période close. Aucune ligne
-- individuelle, aucun identifiant d'événement, aucune propriété détaillée ne
-- sort de la base par cette fonction. Le journal d'audit des consentements
-- (datalab.consent_audit) n'y participe pas : séparation usage / opérationnel.

create or replace function public.datalab_event_counts(p_start date, p_end date)
returns table (event text, ui_language text, n bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select u.event, u.ui_language, count(*)::bigint as n
  from datalab.usage_events u
  where u.occurred_on between p_start and p_end
    and p_end < current_date          -- périodes closes uniquement
    and p_end - p_start <= 92         -- au plus un trimestre par appel
  group by u.event, u.ui_language
$$;

revoke all on function public.datalab_event_counts(date, date) from public, anon, authenticated;
grant execute on function public.datalab_event_counts(date, date) to service_role;
