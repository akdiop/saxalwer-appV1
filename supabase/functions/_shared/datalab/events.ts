// FICHIER GÉNÉRÉ — ne pas modifier. Source : lib/datalab/events.ts (npm run sync:datalab)
/**
 * Contrat d'événements du Data Lab — aligné sur la table Airtable
 * « App Event Catalogue » (base appXMF9cGz2rgksQ6, table tblIE0uzCHEnp0QSP).
 *
 * Règle de conception : aucune propriété n'accepte de texte libre. Chaque
 * valeur est une énumération fermée, un booléen ou une chaîne au format
 * strict (version). Un message, un symptôme, une réponse ou un nom ne peut
 * donc pas passer, même par erreur d'appel.
 */

export const EVENT_SCHEMA_VERSION = 1;

/** Version déclarée du moteur chatbot, transmise à la place de tout contenu. */
export const CHATBOT_VERSION = 'chat-v1';

export const LANGUAGES = ['fr', 'wo'] as const;
export type UiLanguage = (typeof LANGUAGES)[number];

export const LATENCY_BANDS = ['lt_2s', '2_5s', '5_10s', '10_30s', 'gt_30s'] as const;
export type LatencyBand = (typeof LATENCY_BANDS)[number];

export const AUDIO_DURATION_BANDS = ['lt_1min', '1_3min', '3_10min', 'gt_10min'] as const;
export type AudioDurationBand = (typeof AUDIO_DURATION_BANDS)[number];

export const CHAT_ERROR_CODES = [
  'network',
  'rate_limited',
  'server',
  'invalid_response',
  'unknown',
] as const;
export type ChatErrorCode = (typeof CHAT_ERROR_CODES)[number];

export const CHAT_SUCCESS_CODES = ['ok_generative', 'ok_local'] as const;
export const CHAT_ENGINES = ['generative', 'rules'] as const;

export const FEEDBACK_TYPES = ['suggestion', 'bug', 'appreciation', 'request', 'temoignage'] as const;
export const TRANSMISSION_STATUSES = ['sent', 'failed'] as const;

export const CONSENT_SCOPES = ['app_terms', 'chatbot', 'analytics', 'research'] as const;
export type ConsentScope = (typeof CONSENT_SCOPES)[number];

export const ASSESSMENT_PERIODS = ['T0', 'T1', 'T2'] as const;
export const ASSESSMENT_STATUSES = ['complete', 'partial'] as const;

/** Critère documenté de « lecture terminée » (article_read_completed). */
export const READ_COMPLETION_RULE = 'end_reached_20s_v1' as const;
/** Critère documenté de « audio terminé » (audio_completed). */
export const AUDIO_COMPLETION_RULE = 'played_to_end_v1' as const;

export type PropRule =
  | { kind: 'enum'; values: readonly string[] }
  | { kind: 'boolean' }
  | { kind: 'pattern'; regex: RegExp; maxLength: number };

/** Prérequis consentement, repris du champ « Prérequis consentement » du catalogue. */
export type ConsentRequirement =
  | 'analytics'
  | 'chatbot_and_analytics'
  | 'research'
  | 'operational';

/**
 * - event     : un enregistrement par occurrence (dans la file locale puis
 *               le stockage serveur protégé — jamais exporté tel quel).
 * - aggregate : seul un compteur par période est conservé ; aucune
 *               occurrence individuelle n'est mise en file.
 */
export type Delivery = 'event' | 'aggregate';

/**
 * Dédoublonnage :
 * - per_instance : une seule émission par instance (tentative, ouverture,
 *                  écoute, message) — l'appelant fournit un instanceId
 *                  aléatoire, jamais un identifiant de contenu.
 * - per_period   : au plus un incrément par installation et par semaine.
 * - debounce     : ignore les répétitions identiques rapprochées.
 */
export type DedupeRule =
  | { kind: 'per_instance' }
  | { kind: 'per_period' }
  | { kind: 'debounce'; windowMs: number };

export type Stream = 'usage' | 'research' | 'audit';

export interface EventSpec {
  stream: Stream;
  consent: ConsentRequirement;
  delivery: Delivery;
  dedupe: DedupeRule;
  props: Record<string, PropRule>;
  required: readonly string[];
  /** KPI liés dans le KPI Registry (champ « KPI liés »). */
  kpis: readonly string[];
  /** Lien cadre logique (champ « Lien cadre logique »). */
  logframe: string;
  /** Identifiant de l'enregistrement dans App Event Catalogue. */
  catalogueRecordId: string;
  /** Durée de conservation locale maximale d'une occurrence non transmise. */
  localRetentionDays: number;
}

const enumRule = (values: readonly string[]): PropRule => ({ kind: 'enum', values });
const bool: PropRule = { kind: 'boolean' };
const versionRule: PropRule = { kind: 'pattern', regex: /^v\d{1,3}$/, maxLength: 4 };

const LOCAL_RETENTION_DAYS = 30;

export const EVENT_CATALOGUE = {
  onboarding_started: {
    stream: 'usage',
    consent: 'analytics',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: {},
    required: [],
    kpis: ['P-01'],
    logframe: 'R2',
    catalogueRecordId: 'rec91Ua40JFDvqhpU',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  onboarding_completed: {
    stream: 'usage',
    consent: 'analytics',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: {},
    required: [],
    kpis: ['P-01'],
    logframe: 'R2',
    catalogueRecordId: 'rec0kg05llK4Crk44',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  article_opened: {
    stream: 'usage',
    consent: 'analytics',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: {},
    required: [],
    kpis: ['IND-11'],
    logframe: 'R1/R2',
    catalogueRecordId: 'rec1zlSwGpViyLyu4',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  article_read_completed: {
    stream: 'usage',
    consent: 'analytics',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: { completion_rule: enumRule([READ_COMPLETION_RULE]) },
    required: ['completion_rule'],
    kpis: ['IND-11'],
    logframe: 'R1/OS1',
    catalogueRecordId: 'recZilyzNY9OAERBj',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  audio_started: {
    stream: 'usage',
    consent: 'analytics',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: { duration_band: enumRule(AUDIO_DURATION_BANDS) },
    required: ['duration_band'],
    kpis: ['P-07', 'IND-11'],
    logframe: 'R1/R2',
    catalogueRecordId: 'recjASo3gCUNIetM9',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  audio_completed: {
    stream: 'usage',
    consent: 'analytics',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: {
      duration_band: enumRule(AUDIO_DURATION_BANDS),
      completion_rule: enumRule([AUDIO_COMPLETION_RULE]),
    },
    required: ['duration_band', 'completion_rule'],
    kpis: ['P-07'],
    logframe: 'R1/R2',
    catalogueRecordId: 'recZ2MQd6NtN3v0Bc',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  chat_session_started: {
    stream: 'usage',
    consent: 'chatbot_and_analytics',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: {
      chatbot_version: enumRule([CHATBOT_VERSION]),
      remote_available: bool,
    },
    required: ['chatbot_version', 'remote_available'],
    kpis: ['IND-09'],
    logframe: 'R2',
    catalogueRecordId: 'recguBZ0gEnj7sVgS',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  chat_response_delivered: {
    stream: 'usage',
    consent: 'chatbot_and_analytics',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: {
      success_code: enumRule(CHAT_SUCCESS_CODES),
      latency_band: enumRule(LATENCY_BANDS),
      engine: enumRule(CHAT_ENGINES),
      chatbot_version: enumRule([CHATBOT_VERSION]),
    },
    required: ['success_code', 'latency_band', 'engine', 'chatbot_version'],
    kpis: ['IND-09', 'P-04'],
    logframe: 'R2',
    catalogueRecordId: 'recD29GWxjEvSgKEC',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  chat_error: {
    stream: 'usage',
    consent: 'chatbot_and_analytics',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: {
      error_code: enumRule(CHAT_ERROR_CODES),
      chatbot_version: enumRule([CHATBOT_VERSION]),
    },
    required: ['error_code', 'chatbot_version'],
    kpis: ['P-04'],
    logframe: 'R2',
    catalogueRecordId: 'reccm0iTm3JnCdyqH',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  orientation_started: {
    stream: 'usage',
    consent: 'analytics',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: {},
    required: [],
    kpis: ['P-06'],
    logframe: 'OS2/R2',
    catalogueRecordId: 'recs0oOgDWktJGhz9',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  orientation_completed: {
    stream: 'usage',
    consent: 'analytics',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: { completed: bool },
    required: ['completed'],
    kpis: ['P-06'],
    logframe: 'OS2/R2',
    catalogueRecordId: 'recsaavEWGDjd3LwL',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  provider_contact_clicked: {
    stream: 'usage',
    consent: 'analytics',
    delivery: 'aggregate',
    dedupe: { kind: 'debounce', windowMs: 5_000 },
    props: {},
    required: [],
    kpis: ['P-18'],
    logframe: 'OS2',
    catalogueRecordId: 'recPZx9kiyAx25qLv',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  assessment_started: {
    stream: 'research',
    consent: 'research',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: {
      instrument_type: enumRule(['questionnaire']),
      instrument_version: versionRule,
      period: enumRule(ASSESSMENT_PERIODS),
    },
    required: ['instrument_type', 'instrument_version', 'period'],
    kpis: ['P-11', 'P-12'],
    logframe: 'R3',
    catalogueRecordId: 'reccRZRrG3MGbjqSu',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  assessment_completed: {
    stream: 'research',
    consent: 'research',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: {
      status: enumRule(ASSESSMENT_STATUSES),
      instrument_version: versionRule,
    },
    required: ['status', 'instrument_version'],
    kpis: ['P-11', 'P-12', 'IND-01', 'IND-02'],
    logframe: 'OS1/OS2',
    catalogueRecordId: 'recUoylgDcJAk4wrw',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  feedback_submitted: {
    stream: 'usage',
    consent: 'analytics',
    delivery: 'event',
    dedupe: { kind: 'per_instance' },
    props: {
      feedback_type: enumRule(FEEDBACK_TYPES),
      transmission_status: enumRule(TRANSMISSION_STATUSES),
    },
    required: ['feedback_type', 'transmission_status'],
    kpis: ['IND-10'],
    logframe: 'R3',
    catalogueRecordId: 'recbEqv2IbotJhumL',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  privacy_consent_changed: {
    stream: 'audit',
    consent: 'operational',
    delivery: 'event',
    dedupe: { kind: 'debounce', windowMs: 2_000 },
    props: {
      scope: enumRule(CONSENT_SCOPES),
      granted: bool,
      notice_version: versionRule,
    },
    required: ['scope', 'granted', 'notice_version'],
    kpis: ['P-02', 'P-26'],
    logframe: 'A5.1',
    catalogueRecordId: 'rec1BGaDVhkmffCHr',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
  app_mode_discret_enabled: {
    stream: 'usage',
    consent: 'analytics',
    delivery: 'aggregate',
    dedupe: { kind: 'per_period' },
    props: {},
    required: [],
    kpis: ['P-10'],
    logframe: 'R2',
    catalogueRecordId: 'recJzcBJkTwEq6tId',
    localRetentionDays: LOCAL_RETENTION_DAYS,
  },
} as const satisfies Record<string, EventSpec>;

export type EventName = keyof typeof EVENT_CATALOGUE;

export const EVENT_NAMES = Object.keys(EVENT_CATALOGUE) as EventName[];

type RuleValue<R> = R extends { kind: 'enum'; values: readonly (infer V)[] }
  ? V
  : R extends { kind: 'boolean' }
    ? boolean
    : string;

/** Propriétés typées de chaque événement, dérivées du catalogue. */
export type EventProps<N extends EventName> = {
  [K in keyof (typeof EVENT_CATALOGUE)[N]['props']]: RuleValue<(typeof EVENT_CATALOGUE)[N]['props'][K]>;
};

/** Enveloppe ajoutée par le traceur ; l'appelant ne la fournit jamais. */
export interface EventEnvelope {
  event_id: string;
  event: EventName;
  schema_version: typeof EVENT_SCHEMA_VERSION;
  stream: Stream;
  /** Jour seulement (AAAA-MM-JJ), jamais l'heure exacte. */
  occurred_on: string;
  app_version: string;
  ui_language: UiLanguage;
  props: Record<string, string | boolean>;
}

export interface AggregateCounter {
  /** Identifiant aléatoire du compteur, pour un envoi idempotent. */
  counter_id: string;
  event: EventName;
  /** Lundi de la semaine ISO (AAAA-MM-JJ). */
  week_start: string;
  ui_language: UiLanguage;
  app_version: string;
  count: number;
}

export const latencyBand = (ms: number): LatencyBand => {
  if (ms < 2_000) return 'lt_2s';
  if (ms < 5_000) return '2_5s';
  if (ms < 10_000) return '5_10s';
  if (ms < 30_000) return '10_30s';
  return 'gt_30s';
};

export const audioDurationBand = (seconds: number): AudioDurationBand => {
  if (seconds < 60) return 'lt_1min';
  if (seconds < 180) return '1_3min';
  if (seconds < 600) return '3_10min';
  return 'gt_10min';
};
