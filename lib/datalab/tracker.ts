import {
  EVENT_CATALOGUE,
  EVENT_SCHEMA_VERSION,
  LANGUAGES,
  type AggregateCounter,
  type ConsentRequirement,
  type EventEnvelope,
  type EventName,
  type EventProps,
  type UiLanguage,
} from './events';
import { isValidInstanceId, validateEventProps } from './validate';

export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export interface ConsentSnapshot {
  analytics: boolean;
  chatbot: boolean;
  research: boolean;
}

export interface TransportBatch {
  events: EventEnvelope[];
  aggregates: AggregateCounter[];
}

export interface TransportResult {
  /** Identifiants d'événements acceptés (idempotence côté serveur). */
  acceptedEventIds: string[];
  aggregatesAccepted: boolean;
}

export interface Transport {
  send(batch: TransportBatch): Promise<TransportResult>;
}

export interface TrackerDeps {
  /** Interrupteur global. Faux : rien n'est stocké ni envoyé. */
  enabled: boolean;
  store: KeyValueStore;
  transport?: Transport | null;
  now: () => number;
  uuid: () => string;
  getConsent: () => ConsentSnapshot;
  getContext: () => { appVersion: string; uiLanguage: string };
}

export type TrackResult =
  | 'queued'
  | 'counted'
  | 'disabled'
  | 'no_consent'
  | 'invalid'
  | 'duplicate';

export interface TrackOptions {
  /** Identifiant aléatoire de l'occurrence (tentative, écoute, message...). */
  instanceId?: string;
}

interface PersistedState {
  v: 1;
  events: EventEnvelope[];
  aggregates: AggregateCounter[];
  /** clé de dédoublonnage → expiration (ms epoch). */
  ledger: Record<string, number>;
}

export const STORE_KEY = 'saxalwer_datalab_v1';
export const MAX_QUEUED_EVENTS = 500;
export const MAX_LEDGER_ENTRIES = 1_000;
export const BATCH_SIZE = 50;
/** Doit rester ≤ MAX_AGGREGATES_PER_BATCH côté serveur (ingest.ts). */
export const AGGREGATE_BATCH_SIZE = 20;
const DAY_MS = 86_400_000;
const INSTANCE_LEDGER_TTL_MS = 30 * DAY_MS;
const PERIOD_LEDGER_TTL_MS = 8 * DAY_MS;

const emptyState = (): PersistedState => ({ v: 1, events: [], aggregates: [], ledger: {} });

export const toDay = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

/** Lundi (UTC) de la semaine ISO contenant `ms` — le Sénégal est en UTC. */
export const isoWeekStart = (ms: number): string => {
  const date = new Date(ms);
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() - (day - 1));
  return date.toISOString().slice(0, 10);
};

const APP_VERSION_PATTERN = /^\d{1,3}\.\d{1,3}\.\d{1,3}$/;

const normalizeContext = (ctx: { appVersion: string; uiLanguage: string }) => ({
  appVersion: APP_VERSION_PATTERN.test(ctx.appVersion) ? ctx.appVersion : 'unknown',
  uiLanguage: (LANGUAGES as readonly string[]).includes(ctx.uiLanguage)
    ? (ctx.uiLanguage as UiLanguage)
    : ('fr' as UiLanguage),
});

export const consentAllows = (requirement: ConsentRequirement, consent: ConsentSnapshot): boolean => {
  switch (requirement) {
    case 'operational':
      return true;
    case 'analytics':
      return consent.analytics;
    case 'chatbot_and_analytics':
      return consent.analytics && consent.chatbot;
    case 'research':
      return consent.research;
  }
};

/** Consentement propre à l'événement (le flux seul ne suffit pas : chatbot). */
const eventAllowed = (event: EventEnvelope, consent: ConsentSnapshot): boolean => {
  const spec = EVENT_CATALOGUE[event.event];
  return spec ? consentAllows(spec.consent, consent) : false;
};

export type WithdrawalScope = 'analytics' | 'chatbot' | 'research';

const REQUIREMENTS_LOST: Record<WithdrawalScope, ConsentRequirement[]> = {
  analytics: ['analytics', 'chatbot_and_analytics'],
  chatbot: ['chatbot_and_analytics'],
  research: ['research'],
};

const parseState = (raw: string | null): PersistedState => {
  if (!raw) return emptyState();
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (parsed.v !== 1) return emptyState();
    return {
      v: 1,
      events: Array.isArray(parsed.events) ? parsed.events : [],
      aggregates: Array.isArray(parsed.aggregates) ? parsed.aggregates : [],
      ledger: parsed.ledger && typeof parsed.ledger === 'object' ? parsed.ledger : {},
    };
  } catch {
    return emptyState();
  }
};

export function createTracker(deps: TrackerDeps) {
  let chain: Promise<unknown> = Promise.resolve();

  // Sérialise toutes les opérations : deux événements simultanés ne
  // doivent jamais s'écraser mutuellement dans le stockage.
  const exclusive = <T>(task: () => Promise<T>): Promise<T> => {
    const run = chain.then(task, task);
    chain = run.catch(() => undefined);
    return run;
  };

  const load = async () => parseState(await deps.store.getItem(STORE_KEY));
  const save = (state: PersistedState) => deps.store.setItem(STORE_KEY, JSON.stringify(state));

  const prune = (state: PersistedState) => {
    const now = deps.now();
    for (const [key, expiresAt] of Object.entries(state.ledger)) {
      if (expiresAt <= now) delete state.ledger[key];
    }
    const keys = Object.keys(state.ledger);
    if (keys.length > MAX_LEDGER_ENTRIES) {
      keys
        .sort((a, b) => state.ledger[a] - state.ledger[b])
        .slice(0, keys.length - MAX_LEDGER_ENTRIES)
        .forEach((key) => delete state.ledger[key]);
    }
    state.events = state.events.filter((event) => {
      const retention = EVENT_CATALOGUE[event.event]?.localRetentionDays ?? 0;
      return Date.parse(event.occurred_on) + (retention + 1) * DAY_MS > now;
    });
    if (state.events.length > MAX_QUEUED_EVENTS) {
      state.events = state.events.slice(-MAX_QUEUED_EVENTS);
    }
  };

  const track = <N extends EventName>(
    name: N,
    props: EventProps<N>,
    options: TrackOptions = {}
  ): Promise<TrackResult> => {
    if (!deps.enabled) return Promise.resolve('disabled');

    const spec = EVENT_CATALOGUE[name];
    if (!spec) return Promise.resolve('invalid');
    if (!consentAllows(spec.consent, deps.getConsent())) {
      return Promise.resolve('no_consent');
    }

    const validation = validateEventProps(name, props);
    if (!validation.ok) return Promise.resolve('invalid');

    const now = deps.now();
    let dedupeKey: string;
    let ttl: number;
    switch (spec.dedupe.kind) {
      case 'per_instance':
        if (!isValidInstanceId(options.instanceId)) return Promise.resolve('invalid');
        dedupeKey = `${name}:i:${options.instanceId}`;
        ttl = INSTANCE_LEDGER_TTL_MS;
        break;
      case 'per_period':
        dedupeKey = `${name}:w:${isoWeekStart(now)}`;
        ttl = PERIOD_LEDGER_TTL_MS;
        break;
      case 'debounce':
        dedupeKey = `${name}:d:${JSON.stringify(validation.props)}`;
        ttl = spec.dedupe.windowMs;
        break;
    }

    return exclusive(async () => {
      const state = await load();
      prune(state);
      if (state.ledger[dedupeKey] && state.ledger[dedupeKey] > now) {
        await save(state);
        return 'duplicate' as const;
      }
      state.ledger[dedupeKey] = now + ttl;

      const ctx = normalizeContext(deps.getContext());
      let result: TrackResult;
      if (spec.delivery === 'aggregate') {
        const weekStart = isoWeekStart(now);
        const existing = state.aggregates.find(
          (c) =>
            c.event === name &&
            c.week_start === weekStart &&
            c.ui_language === ctx.uiLanguage &&
            c.app_version === ctx.appVersion
        );
        if (existing) {
          existing.count += 1;
        } else {
          state.aggregates.push({
            counter_id: deps.uuid(),
            event: name,
            week_start: weekStart,
            ui_language: ctx.uiLanguage,
            app_version: ctx.appVersion,
            count: 1,
          });
        }
        result = 'counted';
      } else {
        state.events.push({
          event_id: deps.uuid(),
          event: name,
          schema_version: EVENT_SCHEMA_VERSION,
          stream: spec.stream,
          occurred_on: toDay(now),
          app_version: ctx.appVersion,
          ui_language: ctx.uiLanguage,
          props: validation.props,
        });
        prune(state);
        result = 'queued';
      }
      await save(state);
      return result;
    });
  };

  /**
   * Envoie la file par lots. Les éléments dont le consentement a été retiré
   * entre-temps sont supprimés au lieu d'être envoyés. Sans transport
   * (collecte non branchée), rien ne part.
   */
  const flush = (): Promise<{ sentEvents: number; sentAggregates: number }> => {
    if (!deps.enabled || !deps.transport) {
      return Promise.resolve({ sentEvents: 0, sentAggregates: 0 });
    }
    const transport = deps.transport;
    return exclusive(async () => {
      const state = await load();
      prune(state);
      const consent = deps.getConsent();
      state.events = state.events.filter((event) => eventAllowed(event, consent));
      if (!consent.analytics) state.aggregates = [];

      let sentEvents = 0;
      let sentAggregates = 0;
      const currentWeek = isoWeekStart(deps.now());
      // Les compteurs de la semaine en cours restent locaux jusqu'à sa fin.
      const closedAggregates = state.aggregates.filter((c) => c.week_start < currentWeek);

      let pending = [...state.events];
      let pendingAggregates = closedAggregates;
      while (pending.length > 0 || pendingAggregates.length > 0) {
        const events = pending.slice(0, BATCH_SIZE);
        const aggregates = pendingAggregates.slice(0, AGGREGATE_BATCH_SIZE);
        let response: TransportResult;
        try {
          response = await transport.send({ events, aggregates });
        } catch {
          break;
        }
        const accepted = new Set(response.acceptedEventIds);
        const acceptedHere = events.filter((e) => accepted.has(e.event_id)).length;
        sentEvents += acceptedHere;
        state.events = state.events.filter((e) => !accepted.has(e.event_id));
        if (aggregates.length > 0 && response.aggregatesAccepted) {
          sentAggregates += aggregates.length;
          const sent = aggregates;
          state.aggregates = state.aggregates.filter((c) => !sent.includes(c));
        }
        if (aggregates.length > 0 && !response.aggregatesAccepted) break;
        pendingAggregates = pendingAggregates.slice(aggregates.length);
        pending = pending.slice(events.length);
        // Rejet partiel : on s'arrête et on retentera au prochain envoi.
        if (acceptedHere < events.length) break;
      }
      await save(state);
      return { sentEvents, sentAggregates };
    });
  };

  /** Arrêt effectif : supprime ce qui relève d'un consentement retiré. */
  const applyConsentWithdrawal = (scope: WithdrawalScope): Promise<void> =>
    exclusive(async () => {
      const state = await load();
      const lost = REQUIREMENTS_LOST[scope];
      state.events = state.events.filter((event) => {
        const spec = EVENT_CATALOGUE[event.event];
        return spec ? !lost.includes(spec.consent) : false;
      });
      if (scope === 'analytics') {
        state.aggregates = [];
        for (const key of Object.keys(state.ledger)) {
          const event = key.split(':')[0] as EventName;
          if (EVENT_CATALOGUE[event]?.stream === 'usage') delete state.ledger[key];
        }
      }
      await save(state);
    });

  /** « Effacer mes données » : supprime toute trace locale du Data Lab. */
  const purgeAll = (): Promise<void> => exclusive(() => deps.store.removeItem(STORE_KEY));

  const inspect = (): Promise<PersistedState> => exclusive(load);

  return { track, flush, applyConsentWithdrawal, purgeAll, inspect };
}

export type Tracker = ReturnType<typeof createTracker>;
