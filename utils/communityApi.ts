import {
  CommunityAccess,
  CommunityMessage,
  CommunityProfile,
  DEFAULT_COMMUNITY_PROFILE,
  THEMATIC_ROOMS,
  communityAudienceForAge,
} from '../data/community';
import { supabase, supabaseConfig } from '../lib/supabase';
import { secureStorage } from './secureStorage';

const COMMUNITY_PROFILE_KEY = 'saxalwer_community_profile';
const COMMUNITY_USER_ID_KEY = 'saxalwer_community_user_id';
const COMMUNITY_MESSAGES_KEY = 'saxalwer_community_messages';
const COMMUNITY_QUEUE_KEY = 'saxalwer_community_message_queue';
const PSEUDONYM_PREFIXES = ['Baobab', 'Teranga', 'Sutura', 'Jamm', 'Xale', 'Ndanane'];
const PSEUDONYM_SUFFIXES = ['Calme', 'Soleil', 'Lune', 'Espoir', 'Safir', 'Racine'];

const publicAnonKey = supabaseConfig.publicKey;
const functionsBaseUrl = supabaseConfig.functionsBaseUrl;

export const communityHasRemoteApi = Boolean(functionsBaseUrl && publicAnonKey);

type MessageStore = Record<string, CommunityMessage[]>;

// Le client ne lit ni n'écrit jamais directement les tables community_* :
// tout passe par la fonction community (service_role côté serveur), qui
// vérifie la tranche d'âge et ne renvoie jamais participant_key.

/** Erreur HTTP de la fonction community (refus explicite du serveur). */
export class CommunityApiError extends Error {
  constructor(readonly status: number) {
    super(`community_api_${status}`);
  }
}

// Refus définitifs : inutile de garder le message en file d'attente.
const isPermanentRejection = (error: unknown) =>
  error instanceof CommunityApiError && [400, 403, 404, 413].includes(error.status);

type SendMessageInput = {
  roomId: string;
  userId: string;
  userName: string;
  text: string;
  isAnonymous: boolean;
};

type CommunityApiOptions = {
  offline?: boolean;
};

type QueuedMessage = SendMessageInput & {
  localId: string;
  queuedAt: number;
};

const buildApiUrl = (path: string) => {
  return `${functionsBaseUrl}/community${path}`;
};

// Community access now requires a real Supabase session: the anon key alone
// no longer authorizes reads or writes (see the 20260708090000 migration).
// Without a session we behave like the offline/local-only path.
const getAccessToken = async (): Promise<string | null> => {
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
};

const buildAuthHeaders = (token: string) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
  ...(publicAnonKey ? { apikey: publicAnonKey } : {}),
});

const makeId = () => `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
const normalizePseudonym = (value: string) => value.trim().replace(/\s+/g, ' ').slice(0, 32);

export const generateCommunityPseudonym = () => {
  const prefix = PSEUDONYM_PREFIXES[Math.floor(Math.random() * PSEUDONYM_PREFIXES.length)];
  const suffix = PSEUDONYM_SUFFIXES[Math.floor(Math.random() * PSEUDONYM_SUFFIXES.length)];
  const number = Math.floor(100 + Math.random() * 900);

  return normalizePseudonym(`${prefix}${suffix}${number}`);
};

const normalizeRemoteMessage = (message: CommunityMessage): CommunityMessage => ({
  ...message,
  syncStatus: 'synced',
});

const sortMessages = (messages: CommunityMessage[]) => {
  return [...messages].sort((a, b) => a.timestamp - b.timestamp);
};

const mergeMessages = (...groups: CommunityMessage[][]) => {
  const byId = new Map<string, CommunityMessage>();

  for (const group of groups) {
    for (const message of group) {
      byId.set(message.id, message);
    }
  }

  return sortMessages([...byId.values()]);
};

const getSeedMessages = (): MessageStore => {
  const now = Date.now();

  return {
    endometriose: [
      {
        id: makeId(),
        roomId: 'endometriose',
        userId: 'seed_1',
        userName: 'Awa',
        text: "Je gere mieux les douleurs avec des pauses et une bouillotte. Et vous ?",
        timestamp: now - 3600000,
        isAnonymous: false,
        syncStatus: 'synced',
      },
    ],
    contraception: [
      {
        id: makeId(),
        roomId: 'contraception',
        userId: 'seed_2',
        userName: 'Anonyme',
        text: 'J hesite entre implant et pilule, vos retours m aideraient.',
        timestamp: now - 2200000,
        isAnonymous: true,
        syncStatus: 'synced',
      },
    ],
    maternite: [],
    menopause: [],
    intimite: [],
    soutien: [],
  };
};

const ensureMessageStore = async (): Promise<MessageStore> => {
  const raw = await secureStorage.getItem(COMMUNITY_MESSAGES_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as MessageStore;
      return parsed;
    } catch {
      await secureStorage.removeItem(COMMUNITY_MESSAGES_KEY);
    }
  }

  const seeded = getSeedMessages();
  await secureStorage.setItem(COMMUNITY_MESSAGES_KEY, JSON.stringify(seeded));
  return seeded;
};

const saveMessageStore = async (store: MessageStore) => {
  await secureStorage.setItem(COMMUNITY_MESSAGES_KEY, JSON.stringify(store));
};

const getQueuedMessages = async (): Promise<QueuedMessage[]> => {
  const raw = await secureStorage.getItem(COMMUNITY_QUEUE_KEY);

  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw) as QueuedMessage[];
  } catch {
    await secureStorage.removeItem(COMMUNITY_QUEUE_KEY);
    return [];
  }
};

const saveQueuedMessages = async (queue: QueuedMessage[]) => {
  await secureStorage.setItem(COMMUNITY_QUEUE_KEY, JSON.stringify(queue));
};

const upsertRoomMessages = async (roomId: string, nextMessages: CommunityMessage[]) => {
  const store = await ensureMessageStore();
  const nextStore = {
    ...store,
    [roomId]: sortMessages(nextMessages),
  };

  await saveMessageStore(nextStore);
  return nextStore[roomId];
};

const getRoomMessagesFromStore = async (roomId: string) => {
  const store = await ensureMessageStore();
  return sortMessages(store[roomId] ?? []);
};

const queueLocalMessage = async (message: CommunityMessage) => {
  const queue = await getQueuedMessages();

  await saveQueuedMessages([
    ...queue,
    {
      localId: message.id,
      queuedAt: Date.now(),
      roomId: message.roomId,
      userId: message.userId,
      userName: message.userName,
      text: message.text,
      isAnonymous: message.isAnonymous,
    },
  ]);
};

const replaceQueuedMessage = async (
  roomId: string,
  localId: string,
  nextMessage: CommunityMessage
) => {
  const currentMessages = await getRoomMessagesFromStore(roomId);
  const withoutLocal = currentMessages.filter((message) => message.id !== localId);
  await upsertRoomMessages(roomId, mergeMessages(withoutLocal, [nextMessage]));
};

const sendRemoteMessage = async (input: SendMessageInput) => {
  const token = await getAccessToken();

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(buildApiUrl(`/rooms/${input.roomId}/messages`), {
    method: 'POST',
    headers: buildAuthHeaders(token),
    // Ni identifiant ni pseudonyme envoyés : le serveur les dérive par salon.
    body: JSON.stringify({
      text: input.text,
      isAnonymous: input.isAnonymous,
    }),
  });

  if (!response.ok) {
    throw new CommunityApiError(response.status);
  }

  const data = (await response.json()) as { message?: CommunityMessage };
  return data.message ? normalizeRemoteMessage(data.message) : null;
};

export const getCommunityProfile = async (): Promise<CommunityProfile> => {
  const raw = await secureStorage.getItem(COMMUNITY_PROFILE_KEY);
  if (!raw) {
    return DEFAULT_COMMUNITY_PROFILE;
  }

  try {
    return {
      ...DEFAULT_COMMUNITY_PROFILE,
      ...(JSON.parse(raw) as Partial<CommunityProfile>),
    };
  } catch {
    return DEFAULT_COMMUNITY_PROFILE;
  }
};

export const saveCommunityProfile = async (profile: CommunityProfile) => {
  const nextProfile = {
    ...DEFAULT_COMMUNITY_PROFILE,
    ...profile,
    pseudonym: normalizePseudonym(profile.pseudonym),
  };

  await secureStorage.setItem(COMMUNITY_PROFILE_KEY, JSON.stringify(nextProfile));
  return nextProfile;
};

export const ensureCommunityProfile = async (): Promise<CommunityProfile> => {
  const profile = await getCommunityProfile();
  const pseudonym = normalizePseudonym(profile.pseudonym);

  if (pseudonym) {
    if (pseudonym !== profile.pseudonym) {
      return saveCommunityProfile({ ...profile, pseudonym });
    }

    return {
      ...profile,
      pseudonym,
    };
  }

  return saveCommunityProfile({
    ...profile,
    pseudonym: generateCommunityPseudonym(),
  });
};

// Identifiant LOCAL de l'appareil, pour reconnaître ses propres messages
// en attente ou hors ligne. Jamais envoyé au serveur ; les messages
// synchronisés portent `isOwn`, calculé côté serveur.
export const getCommunityUserId = async (fallbackName: string) => {
  const raw = await secureStorage.getItem(COMMUNITY_USER_ID_KEY);
  // Les anciennes versions stockaient ici le participant_key du serveur
  // (UUID) : on le remplace par un identifiant purement local.
  if (raw && !/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(raw)) {
    return raw;
  }

  const base = normalizePseudonym(fallbackName).replace(/\s+/g, '_') || 'user';
  const generated = `${base}_${Math.random().toString(36).slice(2, 11)}`;
  await secureStorage.setItem(COMMUNITY_USER_ID_KEY, generated);
  return generated;
};

/**
 * Accès communautaire (adultes / 15-17 ans / non déclaré / banni). Transmet
 * la tranche d'âge connue localement au serveur (POST /age), qui reste
 * l'autorité : une 15-17 ans ne peut pas repasser adulte. Sans tranche
 * locale, lit la session (le serveur peut connaître une déclaration
 * antérieure). Par prudence, 'teen' l'emporte dès que l'appareil ou le
 * serveur l'indique ; sans aucune tranche : 'none' (aucun salon).
 */
export const syncCommunityAudience = async (
  ageRange: string | null | undefined,
  options: CommunityApiOptions = {}
): Promise<CommunityAccess> => {
  const localAudience = communityAudienceForAge(ageRange);

  if (!communityHasRemoteApi || options.offline) {
    return localAudience;
  }

  const token = await getAccessToken();
  if (!token) {
    return localAudience;
  }

  try {
    const response = ageRange
      ? await fetch(buildApiUrl('/age'), {
          method: 'POST',
          headers: buildAuthHeaders(token),
          body: JSON.stringify({ ageRange }),
        })
      : await fetch(buildApiUrl('/session'), { headers: buildAuthHeaders(token) });

    if (response.ok) {
      const data = (await response.json()) as { audience?: string };
      if (data.audience === 'banned' || data.audience === 'locked') {
        return data.audience;
      }
      if (data.audience === 'teen' || localAudience === 'teen') {
        return 'teen';
      }
      if (data.audience === 'adult') {
        return 'adult';
      }
    }
  } catch {
    // Réseau indisponible : audience locale.
  }

  return localAudience;
};

export const loadRoomMessages = async (
  roomId: string,
  options: CommunityApiOptions = {}
): Promise<CommunityMessage[]> => {
  const localMessages = await getRoomMessagesFromStore(roomId);

  if (!communityHasRemoteApi || options.offline) {
    return localMessages;
  }

  const token = await getAccessToken();

  if (!token) {
    return localMessages;
  }

  try {
    const response = await fetch(buildApiUrl(`/rooms/${roomId}/messages`), {
      headers: buildAuthHeaders(token),
    });

    if (response.ok) {
      const data = (await response.json()) as { messages?: CommunityMessage[] };
      const remoteMessages = (data.messages ?? []).map(normalizeRemoteMessage);
      const unsyncedLocalMessages = localMessages.filter(
        (message) => message.syncStatus === 'pending' || message.syncStatus === 'local-only'
      );
      const merged = mergeMessages(remoteMessages, unsyncedLocalMessages);

      await upsertRoomMessages(roomId, merged);
      return merged;
    }
  } catch {
    // Fall back to local storage when network calls fail.
  }

  return localMessages;
};

/**
 * Entrée dans un salon : renvoie le pseudonyme propre à ce salon (différent
 * d'un salon à l'autre), ou null hors ligne / en mode local.
 */
export const joinCommunityRoom = async (
  roomId: string,
  options: CommunityApiOptions = {}
): Promise<string | null> => {
  if (!communityHasRemoteApi || options.offline) {
    return null;
  }

  const token = await getAccessToken();

  if (!token) {
    return null;
  }

  try {
    const response = await fetch(buildApiUrl('/rooms/join'), {
      method: 'POST',
      headers: buildAuthHeaders(token),
      body: JSON.stringify({ roomId }),
    });
    if (response.ok) {
      const data = (await response.json()) as { pseudonym?: string | null };
      return typeof data.pseudonym === 'string' ? data.pseudonym : null;
    }
  } catch {
    // Silent fail to preserve chat usability in local mode.
  }

  return null;
};

export const sendRoomMessage = async (
  input: SendMessageInput,
  options: CommunityApiOptions = {}
): Promise<CommunityMessage | null> => {
  if (communityHasRemoteApi && !options.offline) {
    try {
      const nextMessage = await sendRemoteMessage(input);

      if (nextMessage) {
        const roomMessages = await getRoomMessagesFromStore(input.roomId);
        await upsertRoomMessages(input.roomId, mergeMessages(roomMessages, [nextMessage]));
      }

      return nextMessage;
    } catch (error) {
      // Refus du serveur (salon d'une autre tranche d'âge, texte invalide,
      // débit) : on ne met pas en file, l'écran affiche l'erreur.
      if (error instanceof CommunityApiError && error.status < 500) {
        throw error;
      }
      // Sinon (réseau, serveur indisponible) : file locale ci-dessous.
    }
  }

  const syncStatus = communityHasRemoteApi ? 'pending' : 'local-only';
  const nextMessage: CommunityMessage = {
    id: makeId(),
    roomId: input.roomId,
    userId: input.userId,
    userName: input.userName,
    text: input.text,
    isAnonymous: input.isAnonymous,
    timestamp: Date.now(),
    syncStatus,
  };

  const roomMessages = await getRoomMessagesFromStore(input.roomId);
  await upsertRoomMessages(input.roomId, mergeMessages(roomMessages, [nextMessage]));

  if (syncStatus === 'pending') {
    await queueLocalMessage(nextMessage);
  }

  return nextMessage;
};

export const syncQueuedRoomMessages = async () => {
  if (!communityHasRemoteApi) {
    return;
  }

  const queue = await getQueuedMessages();

  if (queue.length === 0) {
    return;
  }

  const remaining: QueuedMessage[] = [];

  for (const queuedMessage of queue) {
    try {
      const syncedMessage = await sendRemoteMessage(queuedMessage);

      if (syncedMessage) {
        await replaceQueuedMessage(queuedMessage.roomId, queuedMessage.localId, syncedMessage);
        continue;
      }
    } catch (error) {
      if (isPermanentRejection(error)) {
        // Refus définitif : retiré de la file et de l'affichage local.
        const roomMessages = await getRoomMessagesFromStore(queuedMessage.roomId);
        await upsertRoomMessages(
          queuedMessage.roomId,
          roomMessages.filter((message) => message.id !== queuedMessage.localId)
        );
        continue;
      }
      // Keep the message in queue for the next sync cycle.
    }

    remaining.push(queuedMessage);
  }

  await saveQueuedMessages(remaining);
};

/**
 * Signale un message. Renvoie true si le serveur l'a masqué (3 signalements
 * distincts : retour en attente de modération).
 */
export const reportMessage = async (
  messageId: string,
  userId: string,
  options: CommunityApiOptions = {}
): Promise<boolean> => {
  if (communityHasRemoteApi && !options.offline) {
    const token = await getAccessToken();

    if (token) {
      try {
        const response = await fetch(buildApiUrl(`/messages/${messageId}/report`), {
          method: 'POST',
          headers: buildAuthHeaders(token),
          body: JSON.stringify({ reason: 'inappropriate' }),
        });
        if (response.ok) {
          const data = (await response.json()) as { hidden?: boolean };
          return data.hidden === true;
        }
        return false;
      } catch {
        // Keep local fallback path below.
      }
    }
  }

  const key = `saxalwer_reported_${messageId}`;
  await secureStorage.setItem(key, JSON.stringify({ reportedAt: Date.now(), userId }));
  return false;
};

/** Session communautaire : audience et rôle de modératrice (serveur). */
export const getCommunitySession = async (): Promise<{
  audience: CommunityAccess | null;
  isModerator: boolean;
} | null> => {
  if (!communityHasRemoteApi) {
    return null;
  }
  const token = await getAccessToken();
  if (!token) {
    return null;
  }
  try {
    const response = await fetch(buildApiUrl('/session'), { headers: buildAuthHeaders(token) });
    if (!response.ok) {
      return null;
    }
    const data = (await response.json()) as { audience?: string; isModerator?: boolean };
    return {
      audience:
        data.audience === 'adult' ||
        data.audience === 'teen' ||
        data.audience === 'none' ||
        data.audience === 'banned' ||
        data.audience === 'locked'
          ? data.audience
          : null,
      isModerator: data.isModerator === true,
    };
  } catch {
    return null;
  }
};

/** Message en attente, tel que vu par une modératrice : jamais d'autrice. */
export type ModerationItem = {
  id: string;
  roomId: string;
  audience: string;
  text: string;
  isAnonymous: boolean;
  timestamp: number;
  reason: string | null;
  reportCount: number;
};

export type ModerationAction = 'approve' | 'reject' | 'ban';

/** File de modération (refusée par le serveur hors modératrices : 403). */
export const loadModerationQueue = async (): Promise<ModerationItem[]> => {
  const token = await getAccessToken();
  if (!communityHasRemoteApi || !token) {
    throw new CommunityApiError(401);
  }
  const response = await fetch(buildApiUrl('/moderation/queue'), { headers: buildAuthHeaders(token) });
  if (!response.ok) {
    throw new CommunityApiError(response.status);
  }
  const data = (await response.json()) as { messages?: ModerationItem[] };
  return data.messages ?? [];
};

export const moderateMessage = async (
  messageId: string,
  action: ModerationAction,
  reason = ''
): Promise<void> => {
  const token = await getAccessToken();
  if (!communityHasRemoteApi || !token) {
    throw new CommunityApiError(401);
  }
  const response = await fetch(buildApiUrl(`/moderation/messages/${messageId}/${action}`), {
    method: 'POST',
    headers: buildAuthHeaders(token),
    body: JSON.stringify({ reason: reason.trim().slice(0, 160) }),
  });
  if (!response.ok) {
    throw new CommunityApiError(response.status);
  }
};

export const roomById = (roomId: string) => THEMATIC_ROOMS.find((room) => room.id === roomId);
