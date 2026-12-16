/**
 * Programme Graines (option B) — logique pure, testée dans __tests__/seeds.test.ts.
 *
 * Les graines se calculent et se conservent sur le téléphone (stockage
 * sécurisé) : aucune action n'est envoyée au serveur. Seul le nombre de
 * tickets du tirage est transmis, au moment de l'échange.
 *
 * Garde-fous (docs/GRAINES.md) : aucune graine pour un consentement
 * (statistiques, recherche), ni pour des données de santé (cycle,
 * symptômes, journal, orientation), ni de classement entre utilisatrices.
 */

export type SeedAction =
  | 'article_read'
  | 'audio_completed'
  | 'quiz_answer'
  | 'glossary_term'
  | 'onboarding'
  | 'profile_complete'
  | 'rubric_discovered'
  | 'streak_week'
  | 'feedback';

export interface SeedRule {
  amount: number;
  /** Nombre maximal de gains par jour pour cette action (aucun si absent). */
  perDay?: number;
}

/** Chaque clé (article, question, rubrique…) ne rapporte qu'une fois. */
export const SEED_RULES: Record<SeedAction, SeedRule> = {
  article_read: { amount: 10, perDay: 5 },
  audio_completed: { amount: 10, perDay: 5 },
  quiz_answer: { amount: 3, perDay: 10 },
  glossary_term: { amount: 2, perDay: 20 },
  onboarding: { amount: 20 },
  profile_complete: { amount: 50 },
  rubric_discovered: { amount: 5 },
  streak_week: { amount: 25 },
  feedback: { amount: 10 },
};

export const TICKET_COST = 100;
/** Les graines expirent après 3 mois sans en gagner ; chaque gain repousse l'échéance de 3 mois. */
export const VALIDITY_MONTHS = 3;
export const MAX_TICKETS_PER_DRAW = 20;

export const LEVELS = [
  { id: 'graine', fr: 'Graine', wo: 'Jiwu', min: 0 },
  { id: 'pousse', fr: 'Pousse', wo: 'Gàncax gu sax', min: 200 },
  { id: 'arbre', fr: 'Arbre', wo: 'Garab', min: 600 },
  { id: 'baobab', fr: 'Baobab', wo: 'Guy', min: 1500 },
] as const;

export interface SeedState {
  version: 1;
  /** Total gagné depuis le début (fixe le niveau ; ne baisse pas quand on échange). */
  earned: number;
  spent: number;
  /** Graines perdues par expiration (le niveau, lui, ne baisse pas). */
  expired: number;
  /** Jour du dernier gain (AAAA-MM-JJ) : point de départ de la validité. */
  lastEarnDay: string;
  /** Actions déjà récompensées, au format « action:clé ». */
  rewarded: string[];
  /** Compteurs du jour (AAAA-MM-JJ, heure locale de l'appareil). */
  day: string;
  dayCounts: Partial<Record<SeedAction, number>>;
  /** Jours d'ouverture récents, pour la série de 7 jours. */
  openDays: string[];
  ticketsByDraw: Record<string, number>;
  /** Tickets déjà transmis au serveur, par tirage (pour renvoyer ceux en attente). */
  syncedByDraw: Record<string, number>;
}

export const EMPTY_SEEDS: SeedState = {
  version: 1,
  earned: 0,
  spent: 0,
  expired: 0,
  lastEarnDay: '',
  rewarded: [],
  day: '',
  dayCounts: {},
  openDays: [],
  ticketsByDraw: {},
  syncedByDraw: {},
};

const MAX_REWARDED = 5000;

export const localDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const balanceOf = (state: SeedState) => Math.max(0, state.earned - state.spent - state.expired);

const parseDay = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** Date d'expiration du solde (AAAA-MM-JJ), ou null s'il n'y a rien à perdre. */
export function expiresOn(state: SeedState): string | null {
  if (!state.lastEarnDay || balanceOf(state) <= 0) return null;
  const d = parseDay(state.lastEarnDay);
  d.setMonth(d.getMonth() + VALIDITY_MONTHS);
  return localDay(d);
}

/** Fait expirer le solde si aucune graine n'a été gagnée depuis 3 mois. */
export function applyExpiry(state: SeedState, now: Date): { state: SeedState; lost: number } {
  const limit = expiresOn(state);
  if (!limit || localDay(now) < limit) return { state, lost: 0 };
  const lost = balanceOf(state);
  return { state: { ...state, expired: state.expired + lost }, lost };
}

export function levelOf(earned: number) {
  let index = 0;
  LEVELS.forEach((level, i) => {
    if (earned >= level.min) index = i;
  });
  const current = LEVELS[index];
  const next = LEVELS[index + 1] ?? null;
  const progress = next ? (earned - current.min) / (next.min - current.min) : 1;
  return { current, next, toNext: next ? next.min - earned : 0, progress: Math.max(0, Math.min(1, progress)) };
}

/** Relit un état stocké ; repart de zéro s'il est illisible. */
export function parseSeedState(raw: string | null): SeedState {
  try {
    const value = raw ? JSON.parse(raw) : null;
    if (value && value.version === 1 && Number.isFinite(value.earned) && Number.isFinite(value.spent)) {
      return {
        ...EMPTY_SEEDS,
        ...value,
        expired: Number.isFinite(value.expired) ? value.expired : 0,
        lastEarnDay: typeof value.lastEarnDay === 'string' ? value.lastEarnDay : '',
        rewarded: Array.isArray(value.rewarded) ? value.rewarded.filter((k: unknown) => typeof k === 'string') : [],
        openDays: Array.isArray(value.openDays) ? value.openDays : [],
        ticketsByDraw: value.ticketsByDraw && typeof value.ticketsByDraw === 'object' ? value.ticketsByDraw : {},
        syncedByDraw: value.syncedByDraw && typeof value.syncedByDraw === 'object' ? value.syncedByDraw : {},
        dayCounts: value.dayCounts && typeof value.dayCounts === 'object' ? value.dayCounts : {},
      };
    }
  } catch {
    // illisible
  }
  return EMPTY_SEEDS;
}

const rollDay = (state: SeedState, today: string): SeedState =>
  state.day === today ? state : { ...state, day: today, dayCounts: {} };

/** Attribue des graines pour une action ; renvoie le gain (0 si déjà obtenu ou plafond atteint). */
export function award(
  state: SeedState,
  action: SeedAction,
  key: string,
  now: Date
): { state: SeedState; gained: number } {
  const rule = SEED_RULES[action];
  const id = `${action}:${key}`;
  // Un gain après 3 mois d'inactivité ne fait pas revivre les graines déjà expirées.
  let next = rollDay(applyExpiry(state, now).state, localDay(now));
  if (!rule || !key || next.rewarded.includes(id)) return { state: next, gained: 0 };
  const count = next.dayCounts[action] ?? 0;
  if (rule.perDay !== undefined && count >= rule.perDay) return { state: next, gained: 0 };
  next = {
    ...next,
    earned: next.earned + rule.amount,
    lastEarnDay: localDay(now),
    rewarded: [...next.rewarded, id].slice(-MAX_REWARDED),
    dayCounts: { ...next.dayCounts, [action]: count + 1 },
  };
  return { state: next, gained: rule.amount };
}

/** Lundi de la semaine (clé de la série hebdomadaire). */
function weekKey(date: Date): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const weekday = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - weekday);
  return localDay(d);
}

/** Enregistre l'ouverture du jour ; 7 jours d'affilée rapportent la série (une fois par semaine). */
export function recordOpen(state: SeedState, now: Date): { state: SeedState; gained: number } {
  const today = localDay(now);
  const days = Array.from(new Set([...state.openDays, today])).sort().slice(-7);
  let next: SeedState = { ...state, openDays: days };
  const expected = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    return localDay(d);
  });
  if (expected.every((d) => days.includes(d))) {
    return award(next, 'streak_week', weekKey(now), now);
  }
  next = rollDay(next, today);
  return { state: next, gained: 0 };
}

/** Échange des graines contre un ticket du tirage en cours. */
export function buyTicket(state: SeedState, drawId: string): { state: SeedState; ok: boolean } {
  const owned = state.ticketsByDraw[drawId] ?? 0;
  if (!drawId || balanceOf(state) < TICKET_COST || owned >= MAX_TICKETS_PER_DRAW) return { state, ok: false };
  return {
    state: {
      ...state,
      spent: state.spent + TICKET_COST,
      ticketsByDraw: { ...state.ticketsByDraw, [drawId]: owned + 1 },
    },
    ok: true,
  };
}

/** Tirages dont des tickets n'ont pas encore été transmis au serveur. */
export const pendingDraws = (state: SeedState): string[] =>
  Object.keys(state.ticketsByDraw).filter((id) => (state.ticketsByDraw[id] ?? 0) > (state.syncedByDraw[id] ?? 0));

export const markSynced = (state: SeedState, drawId: string, count: number): SeedState => ({
  ...state,
  syncedByDraw: { ...state.syncedByDraw, [drawId]: Math.max(state.syncedByDraw[drawId] ?? 0, count) },
});

/** Le profil compte comme complété avec un prénom (ou surnom) et une date de naissance, jamais des données de santé. */
export const isProfileComplete = (profile: { name?: string; birthdate?: string }) =>
  Boolean(profile.name?.trim() && profile.birthdate?.trim());

/** Rubriques dont la découverte rapporte des graines (jamais les parcours sensibles). */
export const DISCOVERY_ROUTES = [
  '/bibliotheque',
  '/glossaire',
  '/jeux',
  '/audio',
  '/carte',
  '/medecins',
  '/calendrier',
  '/ressources',
  '/faq',
  '/communaute',
  '/fiches-educatives',
] as const;
