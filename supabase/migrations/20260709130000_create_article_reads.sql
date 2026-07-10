-- Compteurs de lecture réels des articles ("N lectrices").
-- Remplace les chiffres statiques inventés du catalogue : l'app incrémente
-- via la fonction dédiée (une fois par article et par installation) et lit
-- les totaux agrégés. Aucune donnée personnelle : uniquement des compteurs.

create table if not exists public.article_reads (
  article_id integer primary key,
  reads bigint not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.article_reads enable row level security;

-- Les totaux sont publics (aucune donnée personnelle).
create policy "anyone_can_read_article_counts"
  on public.article_reads
  for select
  to authenticated, anon
  using (true);

-- Pas d'insert/update direct : uniquement via la fonction d'incrément.
create or replace function public.increment_article_read(target_article_id integer)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.article_reads (article_id, reads, updated_at)
  values (target_article_id, 1, now())
  on conflict (article_id)
  do update set reads = public.article_reads.reads + 1, updated_at = now();
$$;

revoke all on function public.increment_article_read(integer) from public;
grant execute on function public.increment_article_read(integer) to authenticated;
