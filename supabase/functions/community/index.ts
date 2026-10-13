// @ts-nocheck

import { corsHeaders } from '../_shared/cors.ts';
import { getCallerUserId } from '../_shared/auth.ts';
import { checkRateLimit } from '../_shared/rateLimit.ts';

declare const Deno: {
  env: {
    get(name: string): string | undefined;
  };
};

const ROOM_IDS = new Set([
  'endometriose',
  'contraception',
  'maternite',
  'menopause',
  'intimite',
  'soutien',
]);

const PSEUDONYM_PREFIXES = ['Baobab', 'Teranga', 'Sutura', 'Jamm', 'Xale', 'Ndanane'];
const PSEUDONYM_SUFFIXES = ['Calme', 'Soleil', 'Lune', 'Espoir', 'Safir', 'Racine'];

const MESSAGE_RATE_LIMIT = 30;
const MESSAGE_RATE_WINDOW_MS = 10 * 60 * 1000;

type MessageInput = {
  userName?: string;
  text?: string;
  isAnonymous?: boolean;
};

type JoinInput = {
  roomId?: string;
  userName?: string;
};

type ReportInput = {
  reason?: string;
};

type CommunityProfileRow = {
  participant_key: string;
  pseudonym: string;
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const clean = (value: unknown, maxLength: number) =>
  typeof value === 'string'
    ? value.trim().replace(/\s+/g, ' ').slice(0, maxLength)
    : '';

const generatePseudonym = () => {
  const prefix = PSEUDONYM_PREFIXES[Math.floor(Math.random() * PSEUDONYM_PREFIXES.length)];
  const suffix = PSEUDONYM_SUFFIXES[Math.floor(Math.random() * PSEUDONYM_SUFFIXES.length)];
  const number = Math.floor(100 + Math.random() * 900);
  return `${prefix}${suffix}${number}`;
};

const normalizeMessage = (row: Record<string, unknown>) => ({
  id: String(row.id),
  roomId: String(row.room_id),
  userId: String(row.participant_key),
  userName: String(row.user_name),
  text: String(row.text),
  timestamp: new Date(String(row.created_at)).getTime(),
  isAnonymous: Boolean(row.is_anonymous),
  syncStatus: 'synced',
});

// Every REST call below is made with the CALLER's own JWT (never the
// service role), so Postgres RLS - not this function - is what ultimately
// decides what can be read or written. This function's job is only to
// resolve the caller's real identity and refuse requests without one.
const restFetch = async (
  request: Request,
  path: string,
  init: RequestInit = {}
) => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')?.trim();
  const authorization = request.headers.get('authorization') ?? '';

  if (!supabaseUrl || !anonKey || !authorization) {
    throw new Error('Missing Supabase configuration or client authorization');
  }

  return fetch(`${supabaseUrl}/rest/v1${path}`, {
    ...init,
    headers: {
      apikey: anonKey,
      Authorization: authorization,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
};

const getOrCreateCommunityProfile = async (
  request: Request,
  userId: string
): Promise<CommunityProfileRow> => {
  const selectResponse = await restFetch(
    request,
    `/community_profiles?user_id=eq.${userId}&select=participant_key,pseudonym`
  );

  if (selectResponse.ok) {
    const rows = (await selectResponse.json()) as CommunityProfileRow[];
    if (rows[0]) {
      return rows[0];
    }
  }

  const insertResponse = await restFetch(
    request,
    '/community_profiles?select=participant_key,pseudonym',
    {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        participant_key: crypto.randomUUID(),
        user_id: userId,
        pseudonym: generatePseudonym(),
      }),
    }
  );

  if (!insertResponse.ok) {
    throw new Error('Unable to create community profile');
  }

  const rows = (await insertResponse.json()) as CommunityProfileRow[];
  return rows[0];
};

// Colonnes explicites : user_id n'est pas lisible par les membres
// (migration 20261012130000_privacy_hardening.sql).
const getMessages = async (request: Request, roomId: string) => {
  const response = await restFetch(
    request,
    `/community_messages?room_id=eq.${encodeURIComponent(roomId)}&select=id,room_id,participant_key,user_name,text,is_anonymous,reactions,created_at&order=created_at.asc&limit=100`
  );

  if (!response.ok) {
    return json({ error: 'Unable to load room messages' }, 502);
  }

  const rows = (await response.json()) as Record<string, unknown>[];
  return json({ messages: rows.map(normalizeMessage) });
};

const createMessage = async (
  request: Request,
  roomId: string,
  userId: string,
  payload: MessageInput
) => {
  const text = clean(payload.text, 1000);

  if (!text) {
    return json({ error: 'Missing text' }, 400);
  }

  const withinLimit = await checkRateLimit(
    `community-message:user:${userId}`,
    MESSAGE_RATE_LIMIT,
    MESSAGE_RATE_WINDOW_MS
  );

  if (!withinLimit) {
    return json({ error: 'Too many messages, please slow down' }, 429);
  }

  const profile = await getOrCreateCommunityProfile(request, userId);
  const userName = clean(payload.userName, 32) || profile.pseudonym || 'Anonyme';

  const response = await restFetch(request, '/community_messages?select=id,room_id,participant_key,user_name,text,is_anonymous,reactions,created_at', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      room_id: roomId,
      participant_key: profile.participant_key,
      user_id: userId,
      user_name: userName,
      text,
      is_anonymous: Boolean(payload.isAnonymous),
    }),
  });

  if (!response.ok) {
    return json({ error: 'Unable to create room message' }, 502);
  }

  const rows = (await response.json()) as Record<string, unknown>[];
  return json({ message: rows[0] ? normalizeMessage(rows[0]) : null }, 201);
};

const joinRoom = async (request: Request, userId: string, payload: JoinInput) => {
  const roomId = clean(payload.roomId, 40);

  if (!ROOM_IDS.has(roomId)) {
    return json({ error: 'Missing or invalid roomId' }, 400);
  }

  const profile = await getOrCreateCommunityProfile(request, userId);
  const userName = clean(payload.userName, 32) || profile.pseudonym || 'Anonyme';

  const response = await restFetch(
    request,
    '/community_room_memberships?on_conflict=room_id,participant_key',
    {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({
        room_id: roomId,
        participant_key: profile.participant_key,
        user_id: userId,
        user_name: userName,
        last_seen_at: new Date().toISOString(),
      }),
    }
  );

  if (!response.ok) {
    return json({ error: 'Unable to join room' }, 502);
  }

  return json({ ok: true, participantKey: profile.participant_key, pseudonym: profile.pseudonym });
};

const reportMessage = async (
  request: Request,
  userId: string,
  messageId: string,
  payload: ReportInput
) => {
  if (!messageId) {
    return json({ error: 'Missing messageId' }, 400);
  }

  const reason = clean(payload.reason, 160) || 'inappropriate';
  const profile = await getOrCreateCommunityProfile(request, userId);

  const response = await restFetch(request, '/community_message_reports', {
    method: 'POST',
    body: JSON.stringify({
      message_id: messageId,
      reporter_key: profile.participant_key,
      reporter_user_id: userId,
      reason,
    }),
  });

  if (!response.ok) {
    return json({ error: 'Unable to report message' }, 502);
  }

  return json({ ok: true });
};

const getProfile = async (request: Request, userId: string) => {
  const profile = await getOrCreateCommunityProfile(request, userId);
  return json({ participantKey: profile.participant_key, pseudonym: profile.pseudonym });
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const callerUserId = await getCallerUserId(request);

    if (!callerUserId) {
      return json({ error: 'Authentication required' }, 401);
    }

    const url = new URL(request.url);
    const parts = url.pathname.split('/').filter(Boolean);
    const functionIndex = parts.lastIndexOf('community');
    const route = functionIndex >= 0 ? parts.slice(functionIndex + 1) : parts;

    if (request.method === 'GET' && route[0] === 'profile') {
      return getProfile(request, callerUserId);
    }

    if (request.method === 'GET' && route[0] === 'rooms' && route[2] === 'messages') {
      const roomId = route[1] ?? '';
      return ROOM_IDS.has(roomId)
        ? getMessages(request, roomId)
        : json({ error: 'Unknown room' }, 404);
    }

    if (request.method === 'POST' && route[0] === 'rooms' && route[1] === 'join') {
      return joinRoom(request, callerUserId, (await request.json()) as JoinInput);
    }

    if (request.method === 'POST' && route[0] === 'rooms' && route[2] === 'messages') {
      const roomId = route[1] ?? '';
      return ROOM_IDS.has(roomId)
        ? createMessage(request, roomId, callerUserId, (await request.json()) as MessageInput)
        : json({ error: 'Unknown room' }, 404);
    }

    if (request.method === 'POST' && route[0] === 'messages' && route[2] === 'report') {
      return reportMessage(request, callerUserId, route[1] ?? '', (await request.json()) as ReportInput);
    }

    return json({ error: 'Not found' }, 404);
  } catch (error) {
    console.error('community: unexpected error', String(error));
    return json({ error: 'Unexpected community API error' }, 500);
  }
});
