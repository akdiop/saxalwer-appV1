// @ts-nocheck

// Fonction community : seul chemin d'écriture et de lecture nominative des
// salons. Elle résout l'identité de l'appelante (jamais un identifiant fourni
// par le client), puis appelle les RPC community_* avec la clé service_role
// (migration 20261211090000_secure_community_anonymity_and_age.sql). Ces RPC
// vérifient la tranche d'âge (salons 'adult' / 'teen' ; âge non déclaré ou compte banni = aucun salon)
// et ne renvoient jamais participant_key ni user_id : l'identifiant d'autrice
// est dérivé par salon (ou par message s'il est anonyme).
//
// Modération : les messages des salons ados, et ceux qui proposent un
// contact hors application (filtre _shared/contactFilter.ts, refait par la
// base), attendent une validation ; seule l'autrice les voit, avec le statut
// 'pending'. Routes /moderation/* : réservées aux modératrices inscrites
// (vérifié par les RPC), sans jamais renvoyer l'identité d'une autrice.
//
// verify_jwt : ACTIVÉ (une session Supabase, même anonyme, est requise).

import { corsHeaders } from '../_shared/cors.ts';
import { getCallerUserId } from '../_shared/auth.ts';
import { checkRateLimit, hashedIpKey } from '../_shared/rateLimit.ts';
import { detectContact } from '../_shared/contactFilter.ts';

declare const Deno: {
  env: {
    get(name: string): string | undefined;
  };
};

const ROOM_ID_PATTERN = /^[a-z][a-z0-9-]{1,39}$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const AGE_RANGES = new Set(['15-17', '18-24', '25-34', '35-49', '50+']);

const MAX_BODY_BYTES = 4096;
const MAX_TEXT_LENGTH = 1000;
const MAX_REASON_LENGTH = 160;

const TEN_MINUTES = 10 * 60 * 1000;
const MESSAGE_RATE_LIMIT_USER = 30;
const MESSAGE_RATE_LIMIT_IP = 120;
const REPORT_RATE_LIMIT_USER = 20;
const REPORT_RATE_LIMIT_IP = 60;

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

class HttpError extends Error {
  constructor(readonly status: number, readonly code: string) {
    super(code);
  }
}

// Corps JSON borné en taille, objet obligatoire. Lecture par flux : on
// s'arrête dès 4 Ko, même sans en-tête Content-Length (ou s'il ment).
const readJsonBody = async (request: Request): Promise<Record<string, unknown>> => {
  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > MAX_BODY_BYTES) {
    throw new HttpError(413, 'payload_too_large');
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  if (request.body) {
    const reader = request.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        throw new HttpError(413, 'payload_too_large');
      }
      chunks.push(value);
    }
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let raw: string;
  try {
    raw = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new HttpError(400, 'invalid_encoding');
  }
  if (!raw) {
    return {};
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new HttpError(400, 'invalid_json');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new HttpError(400, 'invalid_body');
  }
  return parsed as Record<string, unknown>;
};

// Texte libre : espaces normalisés, caractères de contrôle retirés (sauf
// retour à la ligne), longueur bornée APRÈS nettoyage (pas de troncature
// silencieuse d'un message trop long).
const cleanText = (value: unknown): string | null => {
  if (typeof value !== 'string') {
    return null;
  }
  const cleaned = value
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!cleaned || cleaned.length > MAX_TEXT_LENGTH) {
    return null;
  }
  return cleaned;
};

const rpc = async (name: string, args: Record<string, unknown>) => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    throw new HttpError(503, 'not_configured');
  }

  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });

  if (!response.ok) {
    // Statuts PTxxx des RPC : 400, 401, 403, 404, 429. Le reste = erreur amont.
    const status = [400, 401, 403, 404, 429].includes(response.status) ? response.status : 502;
    // Métadonnées seulement (jamais le contenu d'un message).
    console.error('community: rpc failed', name, response.status);
    throw new HttpError(status, status === 502 ? 'upstream_error' : 'rejected');
  }

  // Une RPC « returns void » répond 204 sans corps.
  const raw = await response.text();
  return raw ? JSON.parse(raw) : null;
};

type MessageRow = {
  message_id: string;
  author_key: string;
  display_name: string;
  body: string;
  anonymous: boolean;
  sent_at: string;
  is_own: boolean;
  status: string;
};

type QueueRow = {
  message_id: string;
  room_id: string;
  room_audience: string;
  body: string;
  anonymous: boolean;
  sent_at: string;
  hold_reason: string | null;
  report_count: number;
};

// Réponse au client : userId = identifiant d'autrice propre au salon (sert
// au blocage local), jamais participant_key.
const toClientMessage = (row: MessageRow, roomId: string) => ({
  id: String(row.message_id),
  roomId,
  userId: String(row.author_key),
  userName: row.anonymous ? 'Anonyme' : String(row.display_name),
  text: String(row.body),
  timestamp: new Date(String(row.sent_at)).getTime(),
  isAnonymous: Boolean(row.anonymous),
  isOwn: Boolean(row.is_own),
  // 'pending' : visible de l'autrice seule, en attente de validation.
  moderation: row.status === 'pending' ? 'pending' : 'approved',
  syncStatus: 'synced',
});

const getSession = async (userId: string) => {
  const rows = (await rpc('community_session', { p_user_id: userId })) as {
    audience: string;
    rooms: string[];
    is_moderator: boolean;
  }[];
  // 'none' : âge non déclaré ; 'banned' : compte banni. Aucun salon dans les deux cas.
  const session = rows[0] ?? { audience: 'none', rooms: [], is_moderator: false };
  return json({
    audience: session.audience,
    rooms: session.rooms ?? [],
    isModerator: Boolean(session.is_moderator),
  });
};

const setAgeRange = async (request: Request, userId: string) => {
  const body = await readJsonBody(request);
  const ageRange = typeof body.ageRange === 'string' ? body.ageRange : '';
  if (!AGE_RANGES.has(ageRange)) {
    return json({ error: 'invalid_age_range' }, 400);
  }
  const audience = await rpc('community_set_age_range', { p_user_id: userId, p_age_range: ageRange });
  return json({ audience: String(audience) });
};

const getMessages = async (userId: string, roomId: string) => {
  const rows = (await rpc('community_list_messages', {
    p_user_id: userId,
    p_room_id: roomId,
    p_limit: 100,
  })) as MessageRow[];
  return json({ messages: rows.map((row) => toClientMessage(row, roomId)) });
};

const createMessage = async (request: Request, userId: string, roomId: string) => {
  const body = await readJsonBody(request);
  const text = cleanText(body.text);
  if (!text) {
    return json({ error: 'invalid_text' }, 400);
  }
  // Anonyme par défaut si la valeur n'est pas un booléen explicite.
  const isAnonymous = typeof body.isAnonymous === 'boolean' ? body.isAnonymous : true;

  const userOk = await checkRateLimit(`community-message:user:${userId}`, MESSAGE_RATE_LIMIT_USER, TEN_MINUTES);
  const ipOk = userOk
    ? await checkRateLimit(await hashedIpKey('community-message:ip', request), MESSAGE_RATE_LIMIT_IP, TEN_MINUTES)
    : false;
  if (!userOk || !ipOk) {
    return json({ error: 'rate_limited' }, 429);
  }

  const rows = (await rpc('community_post_message', {
    p_user_id: userId,
    p_room_id: roomId,
    p_text: text,
    p_is_anonymous: isAnonymous,
    // Indice seulement : la base refait la détection et ne peut que
    // durcir (mise en attente), jamais publier.
    p_contact_hint: detectContact(text) !== null,
  })) as MessageRow[];

  return json({ message: rows[0] ? toClientMessage(rows[0], roomId) : null }, 201);
};

const joinRoom = async (request: Request, userId: string) => {
  const body = await readJsonBody(request);
  const roomId = typeof body.roomId === 'string' ? body.roomId : '';
  if (!ROOM_ID_PATTERN.test(roomId)) {
    return json({ error: 'invalid_room' }, 400);
  }
  const rows = (await rpc('community_room_identity', { p_user_id: userId, p_room_id: roomId })) as {
    audience: string;
    pseudonym: string;
  }[];
  return json({ ok: true, audience: rows[0]?.audience ?? 'none', pseudonym: rows[0]?.pseudonym ?? null });
};

const reportMessage = async (request: Request, userId: string, messageId: string) => {
  if (!UUID_PATTERN.test(messageId)) {
    return json({ error: 'invalid_message' }, 400);
  }
  // Débit : un signalement coûte peu mais 3 suffisent à masquer un message.
  const userOk = await checkRateLimit(`community-report:user:${userId}`, REPORT_RATE_LIMIT_USER, TEN_MINUTES);
  const ipOk = userOk
    ? await checkRateLimit(await hashedIpKey('community-report:ip', request), REPORT_RATE_LIMIT_IP, TEN_MINUTES)
    : false;
  if (!userOk || !ipOk) {
    return json({ error: 'rate_limited' }, 429);
  }
  const body = await readJsonBody(request);
  const reason =
    typeof body.reason === 'string' ? body.reason.trim().slice(0, MAX_REASON_LENGTH) : 'inappropriate';
  const status = await rpc('community_report_message', {
    p_user_id: userId,
    p_message_id: messageId,
    p_reason: reason || 'inappropriate',
  });
  // hidden : 3 signalements distincts, message retiré en attente de revue.
  return json({ ok: true, hidden: status === 'pending' });
};

// --- Modération (RPC : modératrice vérifiée côté base) ----------------------

const getModerationQueue = async (moderatorId: string) => {
  const rows = (await rpc('community_moderation_queue', { p_moderator_id: moderatorId, p_limit: 50 })) as QueueRow[];
  return json({
    messages: rows.map((row) => ({
      id: String(row.message_id),
      roomId: String(row.room_id),
      audience: String(row.room_audience),
      text: String(row.body),
      isAnonymous: Boolean(row.anonymous),
      timestamp: new Date(String(row.sent_at)).getTime(),
      reason: row.hold_reason ?? null,
      reportCount: Number(row.report_count ?? 0),
    })),
  });
};

const moderate = async (request: Request, moderatorId: string, messageId: string, action: string) => {
  if (!UUID_PATTERN.test(messageId)) {
    return json({ error: 'invalid_message' }, 400);
  }
  if (action === 'approve') {
    await rpc('community_approve_message', { p_moderator_id: moderatorId, p_message_id: messageId });
    return json({ ok: true });
  }
  const body = await readJsonBody(request);
  const reason = typeof body.reason === 'string' ? body.reason.trim().slice(0, MAX_REASON_LENGTH) : '';
  if (action === 'reject') {
    await rpc('community_reject_message', { p_moderator_id: moderatorId, p_message_id: messageId, p_reason: reason });
    return json({ ok: true });
  }
  if (action === 'ban') {
    await rpc('community_ban_author', { p_moderator_id: moderatorId, p_message_id: messageId, p_reason: reason });
    return json({ ok: true });
  }
  return json({ error: 'not_found' }, 404);
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const callerUserId = await getCallerUserId(request);

    if (!callerUserId) {
      return json({ error: 'authentication_required' }, 401);
    }

    const url = new URL(request.url);
    const parts = url.pathname.split('/').filter(Boolean);
    const functionIndex = parts.lastIndexOf('community');
    const route = functionIndex >= 0 ? parts.slice(functionIndex + 1) : parts;
    const roomId = route[1] ?? '';

    // GET /session (et /profile, ancien nom) : audience et salons accessibles.
    if (request.method === 'GET' && (route[0] === 'session' || route[0] === 'profile') && route.length === 1) {
      return await getSession(callerUserId);
    }

    if (request.method === 'POST' && route[0] === 'age' && route.length === 1) {
      return await setAgeRange(request, callerUserId);
    }

    if (request.method === 'POST' && route[0] === 'rooms' && route[1] === 'join' && route.length === 2) {
      return await joinRoom(request, callerUserId);
    }

    if (route[0] === 'rooms' && route[2] === 'messages' && route.length === 3) {
      if (!ROOM_ID_PATTERN.test(roomId)) {
        return json({ error: 'unknown_room' }, 404);
      }
      if (request.method === 'GET') {
        return await getMessages(callerUserId, roomId);
      }
      if (request.method === 'POST') {
        return await createMessage(request, callerUserId, roomId);
      }
    }

    if (request.method === 'POST' && route[0] === 'messages' && route[2] === 'report' && route.length === 3) {
      return await reportMessage(request, callerUserId, route[1] ?? '');
    }

    if (request.method === 'GET' && route[0] === 'moderation' && route[1] === 'queue' && route.length === 2) {
      return await getModerationQueue(callerUserId);
    }

    // POST /moderation/messages/:id/(approve|reject|ban)
    if (request.method === 'POST' && route[0] === 'moderation' && route[1] === 'messages' && route.length === 4) {
      return await moderate(request, callerUserId, route[2] ?? '', route[3] ?? '');
    }

    return json({ error: 'not_found' }, 404);
  } catch (error) {
    if (error instanceof HttpError) {
      return json({ error: error.code }, error.status);
    }
    console.error('community: unexpected error', error instanceof Error ? error.name : 'unknown');
    return json({ error: 'unexpected_error' }, 500);
  }
});
