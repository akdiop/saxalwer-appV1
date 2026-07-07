create extension if not exists pgcrypto;

create table if not exists public.community_messages (
  id uuid primary key default gen_random_uuid(),
  room_id text not null,
  user_id text not null,
  user_name text not null default 'Anonyme',
  text text not null,
  is_anonymous boolean not null default true,
  created_at timestamptz not null default now(),
  constraint community_messages_room_check check (
    room_id in (
      'endometriose',
      'contraception',
      'maternite',
      'menopause',
      'intimite',
      'soutien'
    )
  ),
  constraint community_messages_text_length check (
    char_length(text) between 1 and 1200
  )
);

create table if not exists public.community_room_joins (
  room_id text not null,
  user_id text not null,
  user_name text not null default 'Anonyme',
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table if not exists public.community_message_reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid references public.community_messages(id) on delete cascade,
  user_id text not null,
  reason text not null default 'reported',
  created_at timestamptz not null default now()
);

alter table public.community_messages enable row level security;
alter table public.community_room_joins enable row level security;
alter table public.community_message_reports enable row level security;

drop policy if exists "Public can read community messages" on public.community_messages;
create policy "Public can read community messages"
  on public.community_messages
  for select
  to anon
  using (true);

drop policy if exists "Public can create community messages" on public.community_messages;
create policy "Public can create community messages"
  on public.community_messages
  for insert
  to anon
  with check (true);

drop policy if exists "Public can join community rooms" on public.community_room_joins;
create policy "Public can join community rooms"
  on public.community_room_joins
  for insert
  to anon
  with check (true);

drop policy if exists "Public can report community messages" on public.community_message_reports;
create policy "Public can report community messages"
  on public.community_message_reports
  for insert
  to anon
  with check (true);

create index if not exists community_messages_room_created_idx
  on public.community_messages (room_id, created_at);