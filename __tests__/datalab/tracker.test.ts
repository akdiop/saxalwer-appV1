import {
  EVENT_CATALOGUE,
  EVENT_NAMES,
  READ_COMPLETION_RULE,
  type EventEnvelope,
} from '../../lib/datalab/events';
import {
  BATCH_SIZE,
  MAX_QUEUED_EVENTS,
  STORE_KEY,
  createTracker,
  isoWeekStart,
  type ConsentSnapshot,
  type KeyValueStore,
  type Transport,
  type TransportBatch,
} from '../../lib/datalab/tracker';

const DAY = 86_400_000;
const T0 = Date.parse('2026-10-07T10:00:00Z'); // un mercredi

const memoryStore = (): KeyValueStore & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return {
    data,
    getItem: async (k) => data.get(k) ?? null,
    setItem: async (k, v) => {
      data.set(k, v);
    },
    removeItem: async (k) => {
      data.delete(k);
    },
  };
};

const recordingTransport = (mode: 'accept' | 'fail' | 'partial' = 'accept') => {
  const batches: TransportBatch[] = [];
  const transport: Transport & { batches: TransportBatch[]; mode: typeof mode } = {
    batches,
    mode,
    async send(batch) {
      batches.push(JSON.parse(JSON.stringify(batch)));
      if (transport.mode === 'fail') throw new Error('offline');
      const ids = batch.events.map((e) => e.event_id);
      return {
        acceptedEventIds: transport.mode === 'partial' ? ids.slice(0, 1) : ids,
        aggregatesAccepted: transport.mode === 'accept',
      };
    },
  };
  return transport;
};

let uuidCounter = 0;
const setup = (
  overrides: Partial<{
    enabled: boolean;
    consent: ConsentSnapshot;
    transport: Transport | null;
  }> = {}
) => {
  const store = memoryStore();
  const consent: ConsentSnapshot = overrides.consent ?? { analytics: true, chatbot: true, research: false };
  const clock = { now: T0 };
  const tracker = createTracker({
    enabled: overrides.enabled ?? true,
    store,
    transport: overrides.transport === undefined ? recordingTransport() : overrides.transport,
    now: () => clock.now,
    uuid: () => `uuid-${(uuidCounter += 1).toString().padStart(6, '0')}`,
    getConsent: () => consent,
    getContext: () => ({ appVersion: '1.0.0', uiLanguage: 'wo' }),
  });
  return { tracker, store, consent, clock };
};

const instance = (n: number) => `instance-${n.toString().padStart(4, '0')}`;

describe('catalogue', () => {
  it('contient exactement les 17 événements du App Event Catalogue', () => {
    expect([...EVENT_NAMES].sort()).toEqual(
      [
        'onboarding_started',
        'onboarding_completed',
        'article_opened',
        'article_read_completed',
        'audio_started',
        'audio_completed',
        'chat_session_started',
        'chat_response_delivered',
        'chat_error',
        'orientation_started',
        'orientation_completed',
        'provider_contact_clicked',
        'assessment_started',
        'assessment_completed',
        'feedback_submitted',
        'privacy_consent_changed',
        'app_mode_discret_enabled',
      ].sort()
    );
  });

  it("n'accepte aucun texte libre dans les propriétés", () => {
    for (const name of EVENT_NAMES) {
      for (const rule of Object.values(EVENT_CATALOGUE[name].props) as { kind: string; maxLength?: number }[]) {
        expect(['enum', 'boolean', 'pattern']).toContain(rule.kind);
        if (rule.kind === 'pattern') expect(rule.maxLength).toBeLessThanOrEqual(16);
      }
    }
  });

  it('relie chaque événement à au moins un KPI du registre', () => {
    for (const name of EVENT_NAMES) {
      expect(EVENT_CATALOGUE[name].kpis.length).toBeGreaterThan(0);
    }
  });

  it("n'embarque aucun identifiant Airtable dans le code de l'application", () => {
    const fs = require('fs');
    const path = require('path');
    const dir = path.resolve(__dirname, '../../lib/datalab');
    for (const file of fs.readdirSync(dir)) {
      const text = fs.readFileSync(path.join(dir, file), 'utf8');
      expect(text).not.toMatch(/\b(app|tbl|rec|fld|sel)[A-Za-z0-9]{14}\b/);
    }
  });

  it('traite le mode discret et les clics de contact en agrégat seulement', () => {
    expect(EVENT_CATALOGUE.app_mode_discret_enabled.delivery).toBe('aggregate');
    expect(EVENT_CATALOGUE.provider_contact_clicked.delivery).toBe('aggregate');
    expect(EVENT_CATALOGUE.privacy_consent_changed.stream).toBe('audit');
  });
});

describe('interrupteur global et consentement', () => {
  it("ne stocke rien quand le Data Lab est désactivé", async () => {
    const { tracker, store } = setup({ enabled: false });
    await expect(tracker.track('onboarding_started', {}, { instanceId: instance(1) })).resolves.toBe('disabled');
    expect(store.data.size).toBe(0);
    await expect(tracker.flush()).resolves.toEqual({ sentEvents: 0, sentAggregates: 0 });
  });

  it("refuse et ne stocke rien sans consentement statistiques", async () => {
    const { tracker, store } = setup({ consent: { analytics: false, chatbot: true, research: false } });
    await expect(tracker.track('article_opened', {}, { instanceId: instance(1) })).resolves.toBe('no_consent');
    await expect(tracker.track('app_mode_discret_enabled', {})).resolves.toBe('no_consent');
    expect(store.data.size).toBe(0);
  });

  it('exige le consentement chatbot ET statistiques pour les événements du chatbot', async () => {
    const { tracker } = setup({ consent: { analytics: true, chatbot: false, research: false } });
    const result = await tracker.track(
      'chat_session_started',
      { chatbot_version: 'chat-v1', remote_available: true },
      { instanceId: instance(1) }
    );
    expect(result).toBe('no_consent');
  });

  it('exige le consentement recherche pour les évaluations', async () => {
    const { tracker } = setup();
    const result = await tracker.track(
      'assessment_started',
      { instrument_type: 'questionnaire', instrument_version: 'v1', period: 'T0' },
      { instanceId: instance(1) }
    );
    expect(result).toBe('no_consent');
  });

  it("enregistre l'audit de consentement même sans consentement statistiques", async () => {
    const { tracker } = setup({ consent: { analytics: false, chatbot: false, research: false } });
    const result = await tracker.track('privacy_consent_changed', {
      scope: 'analytics',
      granted: false,
      notice_version: 'v1',
    });
    expect(result).toBe('queued');
    const state = await tracker.inspect();
    expect(state.events[0].stream).toBe('audit');
  });
});

describe('non-transmission des données sensibles', () => {
  const attempts: [string, Record<string, unknown>][] = [
    ['chat_response_delivered', { success_code: 'ok_generative', latency_band: 'lt_2s', engine: 'generative', chatbot_version: 'chat-v1', message: "j'ai des pertes" }],
    ['chat_error', { error_code: 'Request failed: prompt=symptômes...', chatbot_version: 'chat-v1' }],
    ['orientation_completed', { completed: true, level: 'priority', risk_dimensions: ['violence'] }],
    ['article_opened', { article_id: 124, title: 'Le syndrome métabolique ovarien' }],
    ['provider_contact_clicked', { doctor_name: 'Dr X', phone: '+221770000000' }],
    ['feedback_submitted', { feedback_type: 'bug', transmission_status: 'sent', text: 'mon message' }],
    ['audio_started', { duration_band: 'lt_1min', latitude: 14.69, longitude: -17.44 }],
    ['article_read_completed', { completion_rule: 'cycle: règles le 3 octobre' }],
  ];

  it.each(attempts)('rejette %s avec une propriété interdite', async (name, props) => {
    const transport = recordingTransport();
    const { tracker } = setup({ transport, consent: { analytics: true, chatbot: true, research: true } });
    // Appel volontairement hors contrat pour simuler une erreur d'intégration.
    const result = await (tracker.track as (n: string, p: unknown, o: unknown) => Promise<string>)(
      name,
      props,
      { instanceId: instance(1) }
    );
    expect(result).toBe('invalid');
    await tracker.flush();
    const serialized = JSON.stringify(transport.batches);
    for (const value of Object.values(props)) {
      if (typeof value === 'string' && !['ok_generative', 'lt_2s', 'generative', 'chat-v1', 'bug', 'sent', 'lt_1min'].includes(value)) {
        expect(serialized).not.toContain(value);
      }
    }
    expect(transport.batches.every((b) => b.events.length === 0)).toBe(true);
  });

  it("n'expose dans l'enveloppe que le jour, la version et la langue", async () => {
    const { tracker } = setup();
    await tracker.track('article_read_completed', { completion_rule: READ_COMPLETION_RULE }, { instanceId: instance(1) });
    const [event] = (await tracker.inspect()).events as EventEnvelope[];
    expect(Object.keys(event).sort()).toEqual(
      ['app_version', 'event', 'event_id', 'occurred_on', 'props', 'schema_version', 'stream', 'ui_language'].sort()
    );
    expect(event.occurred_on).toBe('2026-10-07');
    expect(event.ui_language).toBe('wo');
    expect(JSON.stringify(event)).not.toContain(instance(1));
  });

  it('remplace une version ou une langue inattendues par une valeur neutre', async () => {
    const store = memoryStore();
    const tracker = createTracker({
      enabled: true,
      store,
      now: () => T0,
      uuid: () => 'uuid-ctx-00001',
      getConsent: () => ({ analytics: true, chatbot: false, research: false }),
      getContext: () => ({ appVersion: 'build pour Aïssatou', uiLanguage: 'en' }),
    });
    await tracker.track('onboarding_completed', {}, { instanceId: instance(1) });
    const [event] = (await tracker.inspect()).events;
    expect(event.app_version).toBe('unknown');
    expect(event.ui_language).toBe('fr');
  });

  it('exige un identifiant d’instance aléatoire bien formé', async () => {
    const { tracker } = setup();
    await expect(tracker.track('article_opened', {})).resolves.toBe('invalid');
    await expect(tracker.track('article_opened', {}, { instanceId: 'article 124 SOPK' })).resolves.toBe('invalid');
  });
});

describe('dédoublonnage', () => {
  it('par instance : une seule émission', async () => {
    const { tracker } = setup();
    await expect(tracker.track('article_opened', {}, { instanceId: instance(1) })).resolves.toBe('queued');
    await expect(tracker.track('article_opened', {}, { instanceId: instance(1) })).resolves.toBe('duplicate');
    await expect(tracker.track('article_opened', {}, { instanceId: instance(2) })).resolves.toBe('queued');
    expect((await tracker.inspect()).events).toHaveLength(2);
  });

  it('par période : au plus un incrément du mode discret par semaine', async () => {
    const { tracker, clock } = setup();
    await expect(tracker.track('app_mode_discret_enabled', {})).resolves.toBe('counted');
    await expect(tracker.track('app_mode_discret_enabled', {})).resolves.toBe('duplicate');
    clock.now = T0 + 7 * DAY;
    await expect(tracker.track('app_mode_discret_enabled', {})).resolves.toBe('counted');
    const state = await tracker.inspect();
    expect(state.events).toHaveLength(0);
    expect(state.aggregates.map((a) => [a.week_start, a.count])).toEqual([
      [isoWeekStart(T0), 1],
      [isoWeekStart(T0 + 7 * DAY), 1],
    ]);
  });

  it('anti-rebond : un double appui sur « Appeler » ne compte qu’une fois', async () => {
    const { tracker, clock } = setup();
    await tracker.track('provider_contact_clicked', {});
    clock.now += 1_000;
    await expect(tracker.track('provider_contact_clicked', {})).resolves.toBe('duplicate');
    clock.now += 10_000;
    await expect(tracker.track('provider_contact_clicked', {})).resolves.toBe('counted');
    const [counter] = (await tracker.inspect()).aggregates;
    expect(counter.count).toBe(2);
  });

  it('supporte des appels simultanés sans perte', async () => {
    const { tracker } = setup();
    await Promise.all(
      Array.from({ length: 20 }, (_, i) => tracker.track('article_opened', {}, { instanceId: instance(i) }))
    );
    expect((await tracker.inspect()).events).toHaveLength(20);
  });
});

describe('hors ligne et envoi', () => {
  it('garde la file quand le réseau échoue, puis la vide au retour', async () => {
    const transport = recordingTransport('fail');
    const { tracker } = setup({ transport });
    await tracker.track('onboarding_started', {}, { instanceId: instance(1) });
    await expect(tracker.flush()).resolves.toEqual({ sentEvents: 0, sentAggregates: 0 });
    expect((await tracker.inspect()).events).toHaveLength(1);
    transport.mode = 'accept';
    await expect(tracker.flush()).resolves.toEqual({ sentEvents: 1, sentAggregates: 0 });
    expect((await tracker.inspect()).events).toHaveLength(0);
  });

  it('envoie par lots et ne garde que les événements non acceptés', async () => {
    const transport = recordingTransport('partial');
    const { tracker } = setup({ transport });
    for (let i = 0; i < 3; i += 1) {
      await tracker.track('article_opened', {}, { instanceId: instance(i) });
    }
    await tracker.flush();
    expect((await tracker.inspect()).events).toHaveLength(2);
  });

  it('découpe les envois en lots de taille bornée', async () => {
    const transport = recordingTransport();
    const { tracker } = setup({ transport });
    for (let i = 0; i < BATCH_SIZE + 5; i += 1) {
      await tracker.track('article_opened', {}, { instanceId: instance(i) });
    }
    const result = await tracker.flush();
    expect(result.sentEvents).toBe(BATCH_SIZE + 5);
    expect(transport.batches.map((b) => b.events.length)).toEqual([BATCH_SIZE, 5]);
  });

  it('envoie un arriéré de compteurs par lots acceptés par le serveur (20 maximum)', async () => {
    const transport = recordingTransport();
    const { tracker, clock } = setup({ transport });
    for (let week = 0; week < 45; week += 1) {
      clock.now = T0 + week * 7 * DAY;
      await tracker.track('provider_contact_clicked', {});
    }
    clock.now = T0 + 46 * 7 * DAY;
    const result = await tracker.flush();
    expect(transport.batches.map((b) => b.aggregates.length)).toEqual([20, 20, 5]);
    expect(result.sentAggregates).toBe(45);
    expect((await tracker.inspect()).aggregates).toHaveLength(0);
  });

  it("n'envoie les compteurs agrégés qu'une fois la semaine terminée", async () => {
    const transport = recordingTransport();
    const { tracker, clock } = setup({ transport });
    await tracker.track('app_mode_discret_enabled', {});
    await expect(tracker.flush()).resolves.toEqual({ sentEvents: 0, sentAggregates: 0 });
    clock.now = T0 + 7 * DAY;
    await expect(tracker.flush()).resolves.toEqual({ sentEvents: 0, sentAggregates: 1 });
    expect(transport.batches.at(-1)?.aggregates[0]).toMatchObject({ event: 'app_mode_discret_enabled', count: 1 });
  });

  it('supprime les occurrences locales au-delà de la durée de conservation', async () => {
    const { tracker, clock } = setup({ transport: null });
    await tracker.track('article_opened', {}, { instanceId: instance(1) });
    clock.now = T0 + 32 * DAY;
    await tracker.track('article_opened', {}, { instanceId: instance(2) });
    const { events } = await tracker.inspect();
    expect(events).toHaveLength(1);
    expect(events[0].occurred_on).toBe('2026-11-08');
  });

  it('borne la taille de la file locale', async () => {
    const { tracker } = setup({ transport: null });
    for (let i = 0; i < MAX_QUEUED_EVENTS + 10; i += 1) {
      await tracker.track('article_opened', {}, { instanceId: instance(i) });
    }
    expect((await tracker.inspect()).events).toHaveLength(MAX_QUEUED_EVENTS);
  });

  it('ignore un stockage corrompu sans planter', async () => {
    const { tracker, store } = setup();
    store.data.set(STORE_KEY, '{pas du json');
    await expect(tracker.track('onboarding_started', {}, { instanceId: instance(1) })).resolves.toBe('queued');
  });
});

describe('retrait du consentement', () => {
  it("n'envoie pas les événements chatbot après retrait de l'accord chatbot, même avec les statistiques", async () => {
    const transport = recordingTransport();
    const { tracker, consent } = setup({ transport });
    await tracker.track('chat_session_started', { chatbot_version: 'chat-v1', remote_available: true }, { instanceId: instance(1) });
    await tracker.track('article_opened', {}, { instanceId: instance(2) });
    consent.chatbot = false;
    await tracker.flush();
    expect(transport.batches.flatMap((b) => b.events.map((e) => e.event))).toEqual(['article_opened']);
  });

  it("purge les événements chatbot au retrait de l'accord chatbot et garde le reste", async () => {
    const { tracker } = setup({ transport: null });
    await tracker.track('chat_error', { error_code: 'network', chatbot_version: 'chat-v1' }, { instanceId: instance(1) });
    await tracker.track('article_opened', {}, { instanceId: instance(2) });
    await tracker.applyConsentWithdrawal('chatbot');
    expect((await tracker.inspect()).events.map((e) => e.event)).toEqual(['article_opened']);
  });

  it("purge immédiatement la file d'usage et les compteurs, garde l'audit", async () => {
    const { tracker } = setup();
    await tracker.track('article_opened', {}, { instanceId: instance(1) });
    await tracker.track('app_mode_discret_enabled', {});
    await tracker.track('privacy_consent_changed', { scope: 'analytics', granted: false, notice_version: 'v1' });
    await tracker.applyConsentWithdrawal('analytics');
    const state = await tracker.inspect();
    expect(state.events.map((e) => e.event)).toEqual(['privacy_consent_changed']);
    expect(state.aggregates).toHaveLength(0);
  });

  it("n'envoie pas ce qui a été collecté avant un retrait non encore purgé", async () => {
    const transport = recordingTransport();
    const { tracker, consent } = setup({ transport });
    await tracker.track('article_opened', {}, { instanceId: instance(1) });
    consent.analytics = false;
    await tracker.flush();
    expect(transport.batches.flatMap((b) => b.events)).toHaveLength(0);
    expect((await tracker.inspect()).events).toHaveLength(0);
  });

  it('arrête la collecte après le retrait', async () => {
    const { tracker, consent } = setup();
    consent.analytics = false;
    await tracker.applyConsentWithdrawal('analytics');
    await expect(tracker.track('article_opened', {}, { instanceId: instance(9) })).resolves.toBe('no_consent');
  });

  it('« Effacer mes données » supprime toute trace locale', async () => {
    const { tracker, store } = setup();
    await tracker.track('onboarding_started', {}, { instanceId: instance(1) });
    await tracker.purgeAll();
    expect(store.data.has(STORE_KEY)).toBe(false);
  });
});
