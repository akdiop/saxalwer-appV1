-- Suggestions de termes du glossaire proposées par les utilisatrices
-- ("Tu ne trouves pas un terme ? Propose-le !").
-- Table en écriture seule côté app : les utilisatrices (sessions anonymes
-- incluses) peuvent proposer un terme mais jamais relire la liste, qui est
-- destinée à la relecture éditoriale via le dashboard Supabase.

create table if not exists public.glossary_suggestions (
  id uuid primary key default gen_random_uuid(),
  term text not null check (char_length(term) between 2 and 80),
  details text check (details is null or char_length(details) <= 500),
  language text not null default 'fr' check (language in ('fr', 'wo')),
  suggested_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (suggested_by, term)
);

alter table public.glossary_suggestions enable row level security;

create policy "authenticated_can_insert_glossary_suggestions"
  on public.glossary_suggestions
  for insert
  to authenticated
  with check (suggested_by = auth.uid());
