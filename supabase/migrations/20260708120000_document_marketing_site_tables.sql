-- These 5 tables already exist on the live project (created outside of
-- version control, presumably from the saxalwer.com marketing site's own
-- setup) but were never captured in a migration file, so a fresh
-- `supabase db push` would not recreate them. Documenting them here with
-- `if not exists` so they become reproducible without touching any data on
-- the current project. Schema captured from the live database on 2026-07-08.

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  language text default 'fr',
  created_at timestamptz default now()
);

create table if not exists public.newsletter_subscriptions (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  language text default 'fr',
  created_at timestamptz default now()
);

create table if not exists public.participation_requests (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  age integer,
  city text,
  preferred_language text,
  participation_types text[],
  is_guardian_of_minor text,
  contact text not null,
  consent boolean default false,
  language text default 'fr',
  created_at timestamptz default now()
);

create table if not exists public.partner_requests (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  contact_name text not null,
  email text not null,
  partner_type text,
  message text,
  language text default 'fr',
  created_at timestamptz default now()
);

create table if not exists public.health_professionals (
  id uuid primary key default gen_random_uuid(),
  full_name text,
  professional_title text,
  order_number text,
  organization text,
  address text,
  region text,
  phone text,
  email text,
  website text,
  specialties text[],
  specialty_other text,
  languages text[],
  language_other text,
  consultation_mode text,
  availability text,
  consent_directory boolean default false,
  consent_contact_display boolean default false,
  consent_future_collaboration boolean default false,
  consent_content_validation boolean default false,
  signer_name text,
  signature_date date,
  certification boolean default false,
  status text default 'pending',
  language text,
  created_at timestamptz default now()
);

alter table public.contact_messages enable row level security;
alter table public.newsletter_subscriptions enable row level security;
alter table public.participation_requests enable row level security;
alter table public.partner_requests enable row level security;
alter table public.health_professionals enable row level security;

-- Public intake forms: anon can submit, never read back (matches the
-- policies already live on the project).
drop policy if exists "Allow public insert on contact" on public.contact_messages;
create policy "Allow public insert on contact"
  on public.contact_messages for insert to anon with check (true);

drop policy if exists "Allow public insert on newsletter" on public.newsletter_subscriptions;
create policy "Allow public insert on newsletter"
  on public.newsletter_subscriptions for insert to anon with check (true);

drop policy if exists "Allow public insert on participation" on public.participation_requests;
create policy "Allow public insert on participation"
  on public.participation_requests for insert to anon with check (true);

drop policy if exists "Allow public insert on partners" on public.partner_requests;
create policy "Allow public insert on partners"
  on public.partner_requests for insert to anon with check (true);

drop policy if exists "Allow public insert health professionals" on public.health_professionals;
create policy "Allow public insert health professionals"
  on public.health_professionals for insert to anon with check (true);

-- New: health_professionals had no SELECT policy at all (not even for
-- authenticated users), so the "Trouver une professionnelle" directory could
-- never actually read it. Expose only entries that completed moderation
-- (status = 'approved') and explicitly consented to appear in a public
-- directory (consent_directory = true) — never unreviewed submissions.
drop policy if exists "Public can read approved health professionals" on public.health_professionals;
create policy "Public can read approved health professionals"
  on public.health_professionals
  for select
  to anon, authenticated
  using (status = 'approved' and consent_directory = true);
