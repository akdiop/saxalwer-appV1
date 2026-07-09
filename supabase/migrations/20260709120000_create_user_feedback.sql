-- Retours et témoignages envoyés depuis l'app (écran Suggestions & Feedback).
-- Insert-only côté app : la lecture est réservée à l'équipe via le dashboard.
-- Les témoignages (type = 'temoignage') sont relus avant toute publication,
-- avec le pseudonyme facultatif choisi par l'utilisatrice.

create table if not exists public.user_feedback (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('suggestion', 'bug', 'appreciation', 'request', 'temoignage')),
  message text not null check (char_length(message) between 3 and 2000),
  rating int check (rating is null or rating between 0 and 5),
  display_name text check (display_name is null or char_length(display_name) <= 40),
  language text not null default 'fr' check (language in ('fr', 'wo')),
  submitted_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.user_feedback enable row level security;

create policy "authenticated_can_insert_feedback"
  on public.user_feedback
  for insert
  to authenticated
  with check (submitted_by = auth.uid());
