-- Security fix: the 20260707120000 migration added "to anon using (true)"
-- policies on community_messages / community_message_reports (a no-op
-- create table left the policies as the only effect) and created a
-- duplicate, unauthenticated community_room_joins table. Combined, these
-- let anyone with the public anon key read every community message and
-- spoof any identity, with no link to a real account. The authenticated,
-- ownership-bound policies from 202606210001_create_core_tables.sql are the
-- intended design (community_profiles/community_room_memberships already
-- tie every row to auth.users) and remain the only access path.

drop policy if exists "Public can read community messages" on public.community_messages;
drop policy if exists "Public can create community messages" on public.community_messages;
drop policy if exists "Public can report community messages" on public.community_message_reports;
drop policy if exists "Public can join community rooms" on public.community_room_joins;

drop table if exists public.community_room_joins;

-- Backend-only usage counters for cost-sensitive Edge Functions
-- (chat-assistant calls OpenAI, send-email-notification calls Resend).
-- RLS is enabled with no policies for anon/authenticated, so only the
-- service_role key (used exclusively inside the Edge Functions, never
-- shipped to clients) can read or write this table.
create table if not exists public.api_rate_limits (
  bucket_key text primary key,
  window_start timestamptz not null default now(),
  request_count integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.api_rate_limits enable row level security;
