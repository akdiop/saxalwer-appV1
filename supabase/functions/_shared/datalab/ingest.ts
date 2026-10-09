// FICHIER GÉNÉRÉ — ne pas modifier. Source : lib/datalab/ingest.ts (npm run sync:datalab)
/**
 * Ingestion serveur du Data Lab — logique pure, partagée avec la fonction
 * Supabase `datalab-ingest` (copiée par scripts/sync-datalab-shared.mjs).
 *
 * Tout lot reçu est considéré comme potentiellement falsifié : rien n'est
 * stocké sans validation complète contre le catalogue. Aucun identifiant
 * d'utilisatrice, d'appareil ni d'adresse IP n'est transmis au stockage.
 */
import { EVENT_CATALOGUE, EVENT_SCHEMA_VERSION, LANGUAGES, type EventName } from './events.ts';
import { validateEventProps } from './validate.ts';

export const MAX_BODY_BYTES = 64 * 1024;
export const MAX_EVENTS_PER_BATCH = 50;
export const MAX_AGGREGATES_PER_BATCH = 20;
export const MAX_EVENT_AGE_DAYS = 31;
export const MAX_AGGREGATE_AGE_WEEKS = 10;
/** Plafond par installation et par semaine pour les compteurs non dédoublonnés à la semaine. */
export const MAX_WEEKLY_COUNT = 100;
export const INGEST_RATE_LIMIT = 30;
export const INGEST_RATE_WINDOW_MS = 10 * 60 * 1000;
/**
 * Compteurs acceptés par session, par événement et par semaine : un appareil
 * honnête n'en envoie qu'un par langue et version d'app. Sans ce plafond
 * cumulé, un client falsifié pourrait multiplier les compteurs à 100 avec de
 * nouveaux counter_id.
 */
export const MAX_COUNTERS_PER_CALLER_WEEK = 3;
export const COUNTER_BUDGET_WINDOW_MS = 77 * 86_400_000;

const DAY_MS = 86_400_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const APP_VERSION = /^(\d{1,3}\.\d{1,3}\.\d{1,3}|unknown)$/;

const EVENT_KEYS = [
  'app_version',
  'event',
  'event_id',
  'occurred_on',
  'props',
  'schema_version',
  'stream',
  'ui_language',
].join(',');
const AGGREGATE_KEYS = ['app_version', 'count', 'counter_id', 'event', 'ui_language', 'week_start'].join(',');

export interface StoredEvent {
  event_id: string;
  event: EventName;
  schema_version: number;
  stream: 'usage' | 'audit';
  occurred_on: string;
  app_version: string;
  ui_language: string;
  props: Record<string, string | boolean>;
}

export interface StoredAggregate {
  counter_id: string;
  event: EventName;
  week_start: string;
  ui_language: string;
  app_version: string;
  count: number;
}

export interface IngestValidation {
  events: StoredEvent[];
  aggregates: StoredAggregate[];
  rejectedEventIds: string[];
  rejectedAggregates: number;
  reasons: Record<string, number>;
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const sameKeys = (value: Record<string, unknown>, expected: string) =>
  Object.keys(value).sort().join(',') === expected;

const parseDay = (value: unknown): number | null => {
  if (typeof value !== 'string' || !DAY.test(value)) return null;
  const ms = Date.parse(`${value}T00:00:00Z`);
  return Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== value ? null : ms;
};

const mondayOf = (ms: number) => {
  const date = new Date(ms);
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() - (day - 1));
  return Date.parse(date.toISOString().slice(0, 10) + 'T00:00:00Z');
};

const checkEvent = (raw: unknown, now: number): { ok: true; event: StoredEvent } | { ok: false; reason: string } => {
  if (!isPlainObject(raw) || !sameKeys(raw, EVENT_KEYS)) return { ok: false, reason: 'shape' };
  if (typeof raw.event_id !== 'string' || !UUID.test(raw.event_id)) return { ok: false, reason: 'event_id' };
  if (typeof raw.event !== 'string' || !Object.prototype.hasOwnProperty.call(EVENT_CATALOGUE, raw.event)) {
    return { ok: false, reason: 'unknown_event' };
  }
  const spec = EVENT_CATALOGUE[raw.event as EventName];
  if (raw.schema_version !== EVENT_SCHEMA_VERSION) return { ok: false, reason: 'schema_version' };
  if (spec.delivery !== 'event') return { ok: false, reason: 'aggregate_only' };
  if (raw.stream !== spec.stream) return { ok: false, reason: 'stream' };
  // Le flux recherche reste fermé tant que le protocole n'est pas validé.
  if (spec.stream === 'research') return { ok: false, reason: 'research_disabled' };
  const day = parseDay(raw.occurred_on);
  if (day === null || day < now - MAX_EVENT_AGE_DAYS * DAY_MS || day > now + DAY_MS) {
    return { ok: false, reason: 'occurred_on' };
  }
  if (typeof raw.app_version !== 'string' || !APP_VERSION.test(raw.app_version)) {
    return { ok: false, reason: 'app_version' };
  }
  if (!(LANGUAGES as readonly unknown[]).includes(raw.ui_language)) return { ok: false, reason: 'ui_language' };
  const props = validateEventProps(raw.event, raw.props);
  if (!props.ok) return { ok: false, reason: 'props' };
  return {
    ok: true,
    event: {
      event_id: raw.event_id.toLowerCase(),
      event: raw.event as EventName,
      schema_version: EVENT_SCHEMA_VERSION,
      stream: spec.stream as 'usage' | 'audit',
      occurred_on: raw.occurred_on as string,
      app_version: raw.app_version,
      ui_language: raw.ui_language as string,
      props: props.props,
    },
  };
};

const checkAggregate = (
  raw: unknown,
  now: number
): { ok: true; aggregate: StoredAggregate } | { ok: false; reason: string } => {
  if (!isPlainObject(raw) || !sameKeys(raw, AGGREGATE_KEYS)) return { ok: false, reason: 'shape' };
  if (typeof raw.counter_id !== 'string' || !UUID.test(raw.counter_id)) return { ok: false, reason: 'counter_id' };
  if (typeof raw.event !== 'string' || !Object.prototype.hasOwnProperty.call(EVENT_CATALOGUE, raw.event)) {
    return { ok: false, reason: 'unknown_event' };
  }
  const spec = EVENT_CATALOGUE[raw.event as EventName];
  if (spec.delivery !== 'aggregate') return { ok: false, reason: 'not_aggregate' };
  const week = parseDay(raw.week_start);
  const currentWeek = mondayOf(now);
  if (
    week === null ||
    mondayOf(week) !== week ||
    week >= currentWeek ||
    week < currentWeek - MAX_AGGREGATE_AGE_WEEKS * 7 * DAY_MS
  ) {
    return { ok: false, reason: 'week_start' };
  }
  const cap = spec.dedupe.kind === 'per_period' ? 1 : MAX_WEEKLY_COUNT;
  if (typeof raw.count !== 'number' || !Number.isInteger(raw.count) || raw.count < 1 || raw.count > cap) {
    return { ok: false, reason: 'count' };
  }
  if (typeof raw.app_version !== 'string' || !APP_VERSION.test(raw.app_version)) {
    return { ok: false, reason: 'app_version' };
  }
  if (!(LANGUAGES as readonly unknown[]).includes(raw.ui_language)) return { ok: false, reason: 'ui_language' };
  return {
    ok: true,
    aggregate: {
      counter_id: raw.counter_id.toLowerCase(),
      event: raw.event as EventName,
      week_start: raw.week_start as string,
      ui_language: raw.ui_language as string,
      app_version: raw.app_version,
      count: raw.count,
    },
  };
};

/** Valide un lot ; `null` si l'enveloppe du lot elle-même est invalide. */
export function validateIngestBatch(body: unknown, now: number): IngestValidation | null {
  if (!isPlainObject(body) || body.schema_version !== EVENT_SCHEMA_VERSION) return null;
  const rawEvents = body.events ?? [];
  const rawAggregates = body.aggregates ?? [];
  if (!Array.isArray(rawEvents) || !Array.isArray(rawAggregates)) return null;
  if (rawEvents.length > MAX_EVENTS_PER_BATCH || rawAggregates.length > MAX_AGGREGATES_PER_BATCH) return null;

  const result: IngestValidation = {
    events: [],
    aggregates: [],
    rejectedEventIds: [],
    rejectedAggregates: 0,
    reasons: {},
  };
  const seenEvents = new Set<string>();
  const seenCounters = new Set<string>();
  const countReason = (reason: string) => {
    result.reasons[reason] = (result.reasons[reason] ?? 0) + 1;
  };

  for (const raw of rawEvents) {
    const checked = checkEvent(raw, now);
    if (!checked.ok) {
      countReason(checked.reason);
      const id = isPlainObject(raw) ? raw.event_id : null;
      if (typeof id === 'string' && UUID.test(id)) result.rejectedEventIds.push(id.toLowerCase());
      continue;
    }
    if (seenEvents.has(checked.event.event_id)) continue;
    seenEvents.add(checked.event.event_id);
    result.events.push(checked.event);
  }

  for (const raw of rawAggregates) {
    const checked = checkAggregate(raw, now);
    if (!checked.ok) {
      countReason(checked.reason);
      result.rejectedAggregates += 1;
      continue;
    }
    if (seenCounters.has(checked.aggregate.counter_id)) continue;
    seenCounters.add(checked.aggregate.counter_id);
    result.aggregates.push(checked.aggregate);
  }

  return result;
}

export interface IngestDeps {
  /** Identité vérifiée auprès de Supabase Auth ; null si absente ou invalide. */
  getCallerUserId(request: Request): Promise<string | null>;
  checkRateLimit(bucketKey: string, limit: number, windowMs: number): Promise<boolean>;
  /**
   * Quotas partagés (par IP, global), vérifiés seulement APRÈS
   * l'authentification et le quota par session : un appel non authentifié
   * ne doit pas pouvoir épuiser le quota global des appels légitimes.
   */
  checkSharedLimits?(request: Request): Promise<boolean>;
  /** Stockage idempotent (événements par event_id, compteurs par counter_id). */
  store(events: StoredEvent[], aggregates: StoredAggregate[]): Promise<void>;
  now(): number;
  log(entry: Record<string, unknown>): void;
  corsHeaders: Record<string, string>;
}

export const createIngestHandler = (deps: IngestDeps) => async (request: Request): Promise<Response> => {
  const json = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...deps.corsHeaders, 'Content-Type': 'application/json' },
    });

  if (request.method === 'OPTIONS') return new Response('ok', { headers: deps.corsHeaders });
  if (request.method !== 'POST') return json(405, { error: 'method_not_allowed' });

  const userId = await deps.getCallerUserId(request);
  if (!userId) return json(401, { error: 'unauthenticated' });

  if (!(await deps.checkRateLimit(`datalab:user:${userId}`, INGEST_RATE_LIMIT, INGEST_RATE_WINDOW_MS))) {
    return json(429, { error: 'rate_limited' });
  }
  if (deps.checkSharedLimits && !(await deps.checkSharedLimits(request))) {
    return json(429, { error: 'rate_limited' });
  }

  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > MAX_BODY_BYTES) return json(413, { error: 'too_large' });
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return json(413, { error: 'too_large' });

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json(400, { error: 'invalid_json' });
  }

  const validation = validateIngestBatch(body, deps.now());
  if (!validation) return json(400, { error: 'invalid_batch' });

  // L'identifiant de session ne sert qu'aux clés de quota (table
  // opérationnelle api_rate_limits), jamais avec les données agrégées.
  const withinBudget: StoredAggregate[] = [];
  for (const aggregate of validation.aggregates) {
    const allowed = await deps.checkRateLimit(
      `datalab:agg:${userId}:${aggregate.event}:${aggregate.week_start}`,
      MAX_COUNTERS_PER_CALLER_WEEK,
      COUNTER_BUDGET_WINDOW_MS
    );
    if (allowed) {
      withinBudget.push(aggregate);
    } else {
      validation.rejectedAggregates += 1;
      validation.reasons.caller_cap = (validation.reasons.caller_cap ?? 0) + 1;
    }
  }
  validation.aggregates = withinBudget;

  try {
    await deps.store(validation.events, validation.aggregates);
  } catch {
    deps.log({ evt: 'store_error' });
    return json(503, { error: 'store_unavailable' });
  }

  deps.log({
    evt: 'ok',
    events: validation.events.length,
    aggregates: validation.aggregates.length,
    rejected_events: validation.rejectedEventIds.length,
    rejected_aggregates: validation.rejectedAggregates,
    reasons: validation.reasons,
  });

  return json(200, {
    acceptedEventIds: validation.events.map((e) => e.event_id),
    rejectedEventIds: validation.rejectedEventIds,
    aggregatesAccepted: true,
  });
};
