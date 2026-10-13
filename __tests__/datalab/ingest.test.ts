import {
  INGEST_RATE_LIMIT,
  MAX_BODY_BYTES,
  MAX_EVENTS_PER_BATCH,
  createIngestHandler,
  validateIngestBatch,
  type IngestDeps,
  type StoredAggregate,
  type StoredEvent,
} from '../../lib/datalab/ingest';

const NOW = Date.parse('2026-10-07T10:00:00Z'); // mercredi ; semaine courante = lundi 2026-10-05
const id = (n: number) => `${n.toString(16).padStart(8, '0')}-0000-4000-8000-000000000000`;

const event = (overrides: Record<string, unknown> = {}) => ({
  event_id: id(1),
  event: 'article_opened',
  schema_version: 1,
  stream: 'usage',
  occurred_on: '2026-10-07',
  app_version: '1.0.0',
  ui_language: 'wo',
  props: {},
  ...overrides,
});

const aggregate = (overrides: Record<string, unknown> = {}) => ({
  counter_id: id(900),
  event: 'app_mode_discret_enabled',
  week_start: '2026-09-28',
  ui_language: 'fr',
  app_version: '1.0.0',
  count: 1,
  ...overrides,
});

const batch = (events: unknown[] = [], aggregates: unknown[] = []) => ({ schema_version: 1, events, aggregates });

describe('validation des lots (événements falsifiés)', () => {
  const forged: [string, Record<string, unknown>][] = [
    ['événement inconnu', { event: 'user_location' }],
    ['propriété supplémentaire', { props: { article_id: 124 } }],
    ['texte libre', { event: 'chat_error', props: { error_code: 'prompt: mes règles', chatbot_version: 'chat-v1' } }],
    ['champ ajouté à l’enveloppe', { user_id: 'abc' }],
    ['flux usurpé (audit déclaré usage)', { event: 'privacy_consent_changed', stream: 'usage', props: { scope: 'analytics', granted: true, notice_version: 'v1' } }],
    ['événement agrégé envoyé à l’unité', { event: 'app_mode_discret_enabled' }],
    ['flux recherche fermé', { event: 'assessment_started', stream: 'research', props: { instrument_type: 'questionnaire', instrument_version: 'v1', period: 'T0' } }],
    ['date antidatée', { occurred_on: '2026-08-01' }],
    ['date future', { occurred_on: '2026-10-20' }],
    ['date impossible', { occurred_on: '2026-02-30' }],
    ['identifiant non UUID', { event_id: 'article-124' }],
    ['version de schéma inconnue', { schema_version: 2 }],
    ['langue hors liste', { ui_language: 'en' }],
    ['version d’app libre', { app_version: 'build de Fatou' }],
  ];

  it.each(forged)('rejette : %s', (_label, overrides) => {
    const result = validateIngestBatch(batch([event(overrides)]), NOW);
    expect(result?.events).toEqual([]);
  });

  it('accepte un événement conforme et ignore les doublons du lot', () => {
    const result = validateIngestBatch(batch([event(), event(), event({ event_id: id(2) })]), NOW);
    expect(result?.events.map((e) => e.event_id)).toEqual([id(1), id(2)]);
    expect(result?.rejectedEventIds).toEqual([]);
  });

  it('renvoie les identifiants rejetés pour que le client ne les renvoie plus', () => {
    const result = validateIngestBatch(batch([event({ event_id: id(7), props: { x: 1 } })]), NOW);
    expect(result?.rejectedEventIds).toEqual([id(7)]);
    expect(result?.reasons).toEqual({ props: 1 });
  });

  const forgedAggregates: [string, Record<string, unknown>][] = [
    ['semaine en cours (non close)', { week_start: '2026-10-05' }],
    ['date qui n’est pas un lundi', { week_start: '2026-09-30' }],
    ['semaine trop ancienne', { week_start: '2026-06-01' }],
    ['compte gonflé (mode discret : 1 max)', { count: 2 }],
    ['compte gonflé (contacts)', { event: 'provider_contact_clicked', count: 5000 }],
    ['compte négatif', { count: -3 }],
    ['compte décimal', { count: 1.5 }],
    ['événement non agrégé', { event: 'article_opened' }],
    ['champ en plus', { region: 'Dakar' }],
  ];

  it.each(forgedAggregates)('rejette le compteur : %s', (_label, overrides) => {
    const result = validateIngestBatch(batch([], [aggregate(overrides)]), NOW);
    expect(result?.aggregates).toEqual([]);
    expect(result?.rejectedAggregates).toBe(1);
  });

  it('accepte un compteur conforme', () => {
    const result = validateIngestBatch(batch([], [aggregate(), aggregate({ counter_id: id(901), event: 'provider_contact_clicked', count: 12 })]), NOW);
    expect(result?.aggregates).toHaveLength(2);
  });

  it('refuse un lot trop grand ou mal formé', () => {
    const many = Array.from({ length: MAX_EVENTS_PER_BATCH + 1 }, (_, i) => event({ event_id: id(i + 1) }));
    expect(validateIngestBatch(batch(many), NOW)).toBeNull();
    expect(validateIngestBatch({ events: [] }, NOW)).toBeNull();
    expect(validateIngestBatch({ schema_version: 1, events: 'x' }, NOW)).toBeNull();
  });
});

describe('fonction serveur : authentification, quota, stockage', () => {
  const setup = (overrides: Partial<IngestDeps> = {}) => {
    const stored: { events: StoredEvent[]; aggregates: StoredAggregate[] }[] = [];
    const logs: Record<string, unknown>[] = [];
    const rateCalls: string[] = [];
    const deps: IngestDeps = {
      getCallerUserId: async (req) =>
        req.headers.get('authorization') === 'Bearer jwt-valide' ? 'user-123' : null,
      checkRateLimit: async (key) => {
        rateCalls.push(key);
        return true;
      },
      store: async (events, aggregates) => {
        stored.push({ events, aggregates });
      },
      now: () => NOW,
      log: (entry) => logs.push(entry),
      corsHeaders: { 'Access-Control-Allow-Origin': '*' },
      ...overrides,
    };
    return { handler: createIngestHandler(deps), stored, logs, rateCalls };
  };

  const post = (body: unknown, token = 'jwt-valide') =>
    new Request('https://example.test/functions/v1/datalab-ingest', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });

  it('refuse un appel sans session vérifiée (clé publique seule)', async () => {
    const { handler, stored } = setup();
    const res = await handler(post(batch([event()]), 'cle-publique-anon'));
    expect(res.status).toBe(401);
    expect(stored).toHaveLength(0);
  });

  it('applique un quota par session', async () => {
    const { handler, stored, rateCalls } = setup({ checkRateLimit: async () => false });
    const res = await handler(post(batch([event()])));
    expect(res.status).toBe(429);
    expect(stored).toHaveLength(0);
    expect(rateCalls).toEqual([]);
    const ok = setup();
    await ok.handler(post(batch([event()])));
    expect(ok.rateCalls).toEqual(['datalab:user:user-123']);
    expect(INGEST_RATE_LIMIT).toBeGreaterThan(0);
  });

  it('ne consomme les quotas partagés (IP, global) qu’après authentification et quota de session', async () => {
    const shared: Request[] = [];
    const checkSharedLimits = async (req: Request) => (shared.push(req), true);
    const anon = setup({ checkSharedLimits });
    expect((await anon.handler(post(batch([event()]), 'cle-publique-anon'))).status).toBe(401);
    const userLimited = setup({ checkSharedLimits, checkRateLimit: async () => false });
    expect((await userLimited.handler(post(batch([event()])))).status).toBe(429);
    expect(shared).toHaveLength(0);

    const ok = setup({ checkSharedLimits });
    expect((await ok.handler(post(batch([event()])))).status).toBe(200);
    expect(shared).toHaveLength(1);

    const full = setup({ checkSharedLimits: async () => false });
    const res = await full.handler(post(batch([event()])));
    expect(res.status).toBe(429);
    expect(full.stored).toHaveLength(0);
  });

  it('refuse les corps trop volumineux et le JSON invalide', async () => {
    const { handler } = setup();
    expect((await handler(post('x'.repeat(MAX_BODY_BYTES + 1)))).status).toBe(413);
    expect((await handler(post('{pas du json'))).status).toBe(400);
    expect((await handler(post({ events: [] }))).status).toBe(400);
  });

  it('ne transmet jamais l’identité de la session au stockage ni aux journaux', async () => {
    const { handler, stored, logs } = setup();
    const res = await handler(post(batch([event()], [aggregate()])));
    expect(res.status).toBe(200);
    expect(JSON.stringify(stored)).not.toContain('user-123');
    expect(JSON.stringify(logs)).not.toContain('user-123');
    expect(await res.json()).toEqual({
      acceptedEventIds: [id(1)],
      rejectedEventIds: [],
      aggregatesAccepted: true,
    });
  });

  it('ne stocke que les éléments valides d’un lot mixte', async () => {
    const { handler, stored } = setup();
    await handler(post(batch([event(), event({ event_id: id(2), props: { title: 'SMOP' } })])));
    expect(stored[0].events.map((e) => e.event_id)).toEqual([id(1)]);
  });

  it('répond 503 sans perdre la file si le stockage échoue', async () => {
    const { handler } = setup({
      store: async () => {
        throw new Error('db down');
      },
    });
    expect((await handler(post(batch([event()])))).status).toBe(503);
  });

  it('plafonne les compteurs cumulés par session, événement et semaine (client falsifié)', async () => {
    const budget = new Map<string, number>();
    const { handler, stored } = setup({
      checkRateLimit: async (key, limit) => {
        const used = (budget.get(key) ?? 0) + 1;
        budget.set(key, used);
        return used <= limit;
      },
    });
    for (let i = 0; i < 6; i += 1) {
      await handler(post(batch([], [aggregate({ event: 'provider_contact_clicked', counter_id: id(1000 + i), count: 100 })])));
    }
    const accepted = stored.flatMap((s) => s.aggregates);
    expect(accepted).toHaveLength(3);
    expect(accepted.reduce((total, a) => total + a.count, 0)).toBe(300);
    expect([...budget.keys()].filter((k) => k.startsWith('datalab:agg:'))).toEqual([
      'datalab:agg:user-123:provider_contact_clicked:2026-09-28',
    ]);
  });

  it('refuse les autres méthodes HTTP', async () => {
    const { handler } = setup();
    const res = await handler(new Request('https://example.test/x', { method: 'GET' }));
    expect(res.status).toBe(405);
  });
});
