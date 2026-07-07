declare const Deno: {
  env: {
    get(name: string): string | undefined;
  };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

const ROOM_IDS = new Set([
  'endometriose',
  'contraception',
  'maternite',
  'menopause',
  'intimite',
  'soutien',
]);

type MessageInput = {
  userId?: string;
  userName?: string;
  text?: string;
  isAnonymous?: boolean;
};

type JoinInput = {
  roomId?: string;
  userId?: string;
  userName?: string;
};

type ReportInput = {
  userId?: string;
  reason?: string;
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

const normalizeMessage = (row: Record<string, unknown>) => ({
  id: String(row.id),
  roomId: String(row.room_id),
  userId: String(row.user_id),
  userName: String(row.user_name),
  text: String(row.text),
  timestamp: new Date(String(row.created_at)).getTime(),
  isAnonymous: Boolean(row.is_anonymous),
  syncStatus: 'synced',
});

const getRestConfig = (request: Request) => {
  const url = Deno.env.get('SUPABASE_URL')?.trim();
  const authorization = request.headers.get('authorization') ?? '';
  const apiKey = request.headers.get('apikey') ?? authorization.replace(/^Bearer\s+/i, '');

  if (!url || !authorization || !apiKey) {
    return null;
  }

  return { url, authorization, apiKey };
};

const restFetch = async (request: Request, path: string, init: RequestInit = {}) => {
  const config = getRestConfig(request);

  if (!config) {
    throw new Error('Missing Supabase configuration or client authorization');
  }

  return fetch(`${config.url}/rest/v1${path}`, {
    ...init,
    headers: {
      apikey: config.apiKey,
      Authorization: config.authorization,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
};

const getMessages = async (request: Request, roomId: string) => {
  const response = await restFetch(
    request,
    `/community_messages?room_id=eq.${encodeURIComponent(roomId)}&select=*&order=created_at.asc&limit=100`
  );

  if (!response.ok) {
    return json({ error: 'Unable to load room messages' }, 502);
  }

  const rows = (await response.json()) as Record<string, unknown>[];
  return json({ messages: rows.map(normalizeMessage) });
};

const createMessage = async (request: Request, roomId: string, payload: MessageInput) => {
  const userId = clean(payload.userId, 80);
  const userName = clean(payload.userName, 40) || 'Anonyme';
  const text = clean(payload.text, 1200);

  if (!userId || !text) {
    return json({ error: 'Missing userId or text' }, 400);
  }

  const response = await restFetch(request, '/community_messages?select=*', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      room_id: roomId,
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

const joinRoom = async (request: Request, payload: JoinInput) => {
  const roomId = clean(payload.roomId, 40);
  const userId = clean(payload.userId, 80);
  const userName = clean(payload.userName, 40) || 'Anonyme';

  if (!ROOM_IDS.has(roomId) || !userId) {
    return json({ error: 'Missing or invalid roomId/userId' }, 400);
  }

  const response = await restFetch(
    request,
    '/community_room_joins?on_conflict=room_id,user_id',
    {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({
        room_id: roomId,
        user_id: userId,
        user_name: userName,
        joined_at: new Date().toISOString(),
      }),
    }
  );

  if (!response.ok) {
    return json({ error: 'Unable to join room' }, 502);
  }

  return json({ ok: true });
};

const reportMessage = async (request: Request, messageId: string, payload: ReportInput) => {
  const userId = clean(payload.userId, 80);
  const reason = clean(payload.reason, 160) || 'inappropriate';

  if (!messageId || !userId) {
    return json({ error: 'Missing messageId or userId' }, 400);
  }

  const response = await restFetch(request, '/community_message_reports', {
    method: 'POST',
    body: JSON.stringify({
      message_id: messageId,
      user_id: userId,
      reason,
    }),
  });

  if (!response.ok) {
    return json({ error: 'Unable to report message' }, 502);
  }

  return json({ ok: true });
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(request.url);
    const parts = url.pathname.split('/').filter(Boolean);
    const functionIndex = parts.lastIndexOf('community');
    const route = functionIndex >= 0 ? parts.slice(functionIndex + 1) : parts;

    if (request.method === 'GET' && route[0] === 'rooms' && route[2] === 'messages') {
      const roomId = route[1] ?? '';
      return ROOM_IDS.has(roomId)
        ? getMessages(request, roomId)
        : json({ error: 'Unknown room' }, 404);
    }

    if (request.method === 'POST' && route[0] === 'rooms' && route[1] === 'join') {
      return joinRoom(request, (await request.json()) as JoinInput);
    }

    if (request.method === 'POST' && route[0] === 'rooms' && route[2] === 'messages') {
      const roomId = route[1] ?? '';
      return ROOM_IDS.has(roomId)
        ? createMessage(request, roomId, (await request.json()) as MessageInput)
        : json({ error: 'Unknown room' }, 404);
    }

    if (request.method === 'POST' && route[0] === 'messages' && route[2] === 'report') {
      return reportMessage(request, route[1] ?? '', (await request.json()) as ReportInput);
    }

    return json({ error: 'Not found' }, 404);
  } catch (error) {
    return json({ error: 'Unexpected community API error', details: String(error) }, 500);
  }
});