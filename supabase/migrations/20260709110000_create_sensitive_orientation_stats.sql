-- Statistiques anonymisées de l'orientation sensible.
-- Objectif produit : comprendre les niveaux de risque et dimensions
-- (tabous, autonomie de décision, accès aux soins, budget, mobilité...)
-- rencontrés par les utilisatrices, pour orienter le contenu éditorial,
-- les réglages du chatbot et les conseils généraux de l'app.
--
-- Anonymisation : AUCUN identifiant utilisateur ni réponse brute n'est
-- stocké — uniquement le niveau agrégé, les dimensions de risque et la
-- langue. Table en écriture seule côté app (pas de SELECT), lecture
-- réservée à l'équipe via le dashboard Supabase.

create table if not exists public.sensitive_orientation_stats (
  id uuid primary key default gen_random_uuid(),
  level text not null check (level in ('surveillance', 'recommended', 'priority')),
  risk_dimensions text[] not null default '{}',
  privacy_risk boolean not null default false,
  language text not null default 'fr' check (language in ('fr', 'wo')),
  created_at timestamptz not null default now()
);

alter table public.sensitive_orientation_stats enable row level security;

create policy "authenticated_can_insert_orientation_stats"
  on public.sensitive_orientation_stats
  for insert
  to authenticated
  with check (true);
