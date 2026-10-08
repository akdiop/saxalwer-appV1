import {
  AIRTABLE_BATCH_SIZE,
  buildMatchFormula,
  createAirtableApi,
  planSync,
  runSync,
  type AirtableTables,
  type SyncDeps,
} from '../../lib/datalab/airtableSync';
import { KPI_DEFINITIONS, computeSnapshots, type EventCount, type Period } from '../../lib/datalab/kpis';

const NOW = Date.parse('2026-10-08T06:00:00Z');
const TABLES: AirtableTables = { kpiRegistry: 'KPI Registry', eventCatalogue: 'App Event Catalogue', aggregates: 'Analytics KPI Aggregates' };

// Champs inscriptibles de « Analytics KPI Aggregates » (lus le 2026-10-08).
const WRITABLE = [
  'Snapshot ID', 'KPI lié', 'Événement source', 'Début période', 'Fin période', 'Périodicité',
  'Segment agrégé', 'Numérateur', 'Dénominateur', 'Valeur observée', 'Unité', 'Statut QA',
  'Seuil confidentialité passé', 'Publication autorisée', 'Provenance', 'Version méthode',
  'Date extraction', 'Notes limitations',
].sort();

const ALL_EVENTS = [...new Set(KPI_DEFINITIONS.flatMap((d) => {
  const f = d.formula;
  return f.kind === 'language_share' ? f.events : f.kind === 'ratio' ? [...f.numerator, ...f.denominator] : f.numerator;
}))];

const healthyCounts = (): EventCount[] =>
  ALL_EVENTS.flatMap((event) => [
    { event, ui_language: 'fr', n: 200 },
    { event, ui_language: 'wo', n: 150 },
  ]);

/** Faux service Airtable : enregistre chaque requête, ne joint aucun réseau. */
function fakeAirtable(seed: Partial<Record<keyof AirtableTables, { id: string; fields: Record<string, unknown> }[]>> = {}) {
  const tables: Record<string, { id: string; fields: Record<string, unknown> }[]> = {
    [TABLES.kpiRegistry]: seed.kpiRegistry ?? KPI_DEFINITIONS.map((d, i) => ({ id: `kpi${i}`, fields: { ID: d.kpi } })),
    [TABLES.eventCatalogue]: seed.eventCatalogue ?? ALL_EVENTS.map((e, i) => ({ id: `evt${i}`, fields: { 'Event key': e } })),
    [TABLES.aggregates]: seed.aggregates ?? [],
  };
  const calls: { method: string; url: string; body?: any; auth: string | null }[] = [];
  const fetchImpl = (async (input: RequestInfo, init?: RequestInit) => {
    const url = new URL(String(input));
    const method = init?.method ?? 'GET';
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, url: String(input), body, auth: (init?.headers as Record<string, string>)?.Authorization ?? null });
    const table = decodeURIComponent(url.pathname.split('/').pop()!);
    if (method === 'GET') {
      const formula = url.searchParams.get('filterByFormula') ?? '';
      const pairs = [...formula.matchAll(/\{([^}]+)\}='([^']*)'/g)].map((m) => [m[1], m[2]]);
      const records = tables[table].filter((r) => pairs.some(([f, v]) => r.fields[f] === v));
      return new Response(JSON.stringify({ records }), { status: 200 });
    }
    const createdRecords: string[] = [];
    const updatedRecords: string[] = [];
    for (const rec of body.records) {
      const existing = tables[table].find((r) => r.fields['Snapshot ID'] === rec.fields['Snapshot ID']);
      if (existing) {
        Object.assign(existing.fields, rec.fields);
        updatedRecords.push(existing.id);
      } else {
        const id = `agg${tables[table].length}`;
        tables[table].push({ id, fields: { ...rec.fields } });
        createdRecords.push(id);
      }
    }
    return new Response(JSON.stringify({ records: [], createdRecords, updatedRecords }), { status: 200 });
  }) as typeof fetch;
  return { tables, calls, api: createAirtableApi({ token: 'pat-test', baseId: 'base-test', fetch: fetchImpl }) };
}

const deps = (api: SyncDeps['api'], overrides: Partial<SyncDeps> = {}): SyncDeps => ({
  api,
  tables: TABLES,
  fetchCounts: async () => healthyCounts(),
  mode: 'dry_run',
  now: () => NOW,
  ...overrides,
});

describe('synchronisation Airtable — mode simulation', () => {
  it('n’écrit rien par défaut et renvoie les brouillons pour revue', async () => {
    const fake = fakeAirtable();
    const report = await runSync(deps(fake.api));
    expect(fake.calls.filter((c) => c.method !== 'GET')).toEqual([]);
    expect(report.mode).toBe('dry_run');
    expect(report.written).toEqual({ created: 0, updated: 0 });
    expect(report.preview?.length).toBe(report.drafts);
    expect(report.drafts).toBeGreaterThan(0);
  });

  it('ne demande que des périodes closes', async () => {
    const asked: Period[] = [];
    await runSync(deps(fakeAirtable().api, { fetchCounts: async (p) => (asked.push(p), healthyCounts()) }));
    expect(asked).toEqual([
      { start: '2026-09-28', end: '2026-10-04', periodicity: 'Hebdomadaire' },
      { start: '2026-09-01', end: '2026-09-30', periodicity: 'Mensuelle' },
    ]);
  });
});

describe('synchronisation Airtable — écriture', () => {
  it('fait un upsert par Snapshot ID, par lots de 10, avec les liens résolus', async () => {
    const fake = fakeAirtable();
    const report = await runSync(deps(fake.api, { mode: 'write' }));
    const patches = fake.calls.filter((c) => c.method === 'PATCH');
    expect(patches.length).toBeGreaterThan(1);
    for (const patch of patches) {
      expect(patch.body.records.length).toBeLessThanOrEqual(AIRTABLE_BATCH_SIZE);
      expect(patch.body.performUpsert).toEqual({ fieldsToMergeOn: ['Snapshot ID'] });
      expect(patch.body.typecast).toBe(false);
      expect(patch.auth).toBe('Bearer pat-test');
      for (const rec of patch.body.records) {
        expect(Object.keys(rec.fields).sort()).toEqual(WRITABLE);
        expect(rec.fields['KPI lié']).toEqual([expect.stringMatching(/^kpi\d+$/)]);
        expect(rec.fields['Événement source'].every((id: string) => /^evt\d+$/.test(id))).toBe(true);
        expect(rec.fields['Publication autorisée']).toBe(false);
        expect(rec.fields['Statut QA']).toBe('À vérifier');
      }
    }
    expect(report.written.created).toBe(report.drafts);
  });

  it('est idempotente : une deuxième exécution met à jour sans créer de doublon', async () => {
    const fake = fakeAirtable();
    await runSync(deps(fake.api, { mode: 'write' }));
    const size = fake.tables[TABLES.aggregates].length;
    const second = await runSync(deps(fake.api, { mode: 'write' }));
    expect(fake.tables[TABLES.aggregates].length).toBe(size);
    expect(second.written).toEqual({ created: 0, updated: size });
  });

  it('n’écrase jamais un agrégat validé, rejeté ou publié', async () => {
    const fake = fakeAirtable();
    await runSync(deps(fake.api, { mode: 'write' }));
    const rows = fake.tables[TABLES.aggregates];
    rows[0].fields['Statut QA'] = 'Validé';
    rows[1].fields['Statut QA'] = 'Rejeté';
    rows[2].fields['Publication autorisée'] = true;
    rows[3].fields['Statut QA'] = 'À recalculer';
    const before = rows.slice(0, 3).map((r) => JSON.stringify(r.fields));
    const report = await runSync(deps(fake.api, { mode: 'write', fetchCounts: async () => healthyCounts().map((c) => ({ ...c, n: c.n + 50 })) }));
    expect(rows.slice(0, 3).map((r) => JSON.stringify(r.fields))).toEqual(before);
    expect(report.protectedIds.sort()).toEqual(rows.slice(0, 3).map((r) => r.fields['Snapshot ID']).sort());
    expect(rows[3].fields['Statut QA']).toBe('À vérifier');
  });

  it('n’écrit pas un agrégat dont le KPI ou un événement est absent d’Airtable', async () => {
    const fake = fakeAirtable({
      kpiRegistry: KPI_DEFINITIONS.filter((d) => d.kpi !== 'P-04').map((d, i) => ({ id: `kpi${i}`, fields: { ID: d.kpi } })),
      eventCatalogue: ALL_EVENTS.filter((e) => e !== 'audio_completed').map((e, i) => ({ id: `evt${i}`, fields: { 'Event key': e } })),
    });
    const report = await runSync(deps(fake.api, { mode: 'write' }));
    expect(report.unresolved).toEqual(['P-04', 'audio_completed']);
    const written = fake.tables[TABLES.aggregates].map((r) => String(r.fields['Snapshot ID']));
    expect(written.some((id) => id.startsWith('P-04_') || id.startsWith('P-07_'))).toBe(false);
    expect(written.some((id) => id.startsWith('P-01_'))).toBe(true);
  });

  it('n’envoie que des agrégats : aucune ligne d’événement, aucune donnée hors comptes', async () => {
    const fake = fakeAirtable();
    await runSync(deps(fake.api, { mode: 'write' }));
    const sent = JSON.stringify(fake.calls.map((c) => c.body ?? null));
    for (const forbidden of ['event_id', 'occurred_on', 'props', 'user', 'instance', 'counter_id']) {
      expect(sent).not.toContain(forbidden);
    }
  });

  it('interrompt la synchronisation sur une erreur Airtable', async () => {
    const failing = createAirtableApi({
      token: 't',
      baseId: 'b',
      fetch: (async () => new Response('{}', { status: 429 })) as typeof fetch,
    });
    await expect(runSync(deps(failing, { mode: 'write' }))).rejects.toThrow('airtable_429');
  });

  it('ne journalise que des nombres', async () => {
    const logs: Record<string, unknown>[] = [];
    await runSync(deps(fakeAirtable().api, { mode: 'write', log: (e) => logs.push(e) }));
    expect(logs).toHaveLength(1);
    for (const [key, value] of Object.entries(logs[0])) {
      if (key !== 'mode') expect(typeof value).toBe('number');
    }
  });
});

describe('garde-fous', () => {
  it('refuse les valeurs qui pourraient injecter une formule', () => {
    expect(buildMatchFormula('Snapshot ID', ['P-01_HEBDO_2026-09-28_GLOBAL_dl-v1'])).toBe(
      "{Snapshot ID}='P-01_HEBDO_2026-09-28_GLOBAL_dl-v1'"
    );
    expect(() => buildMatchFormula('ID', ["x'),TRUE(),('"])).toThrow('unsafe_value');
    expect(() => buildMatchFormula('ID}=1,{x', ['P-01'])).toThrow('unsafe_field');
  });

  it('les brouillons masqués partent sans valeurs', () => {
    const drafts = computeSnapshots({
      counts: [{ event: 'onboarding_started', ui_language: 'fr', n: 4 }],
      period: { start: '2026-09-28', end: '2026-10-04', periodicity: 'Hebdomadaire' },
      extractedOn: '2026-10-08',
    });
    const plan = planSync(
      drafts,
      new Map(KPI_DEFINITIONS.map((d) => [d.kpi, 'kpi'])),
      new Map(ALL_EVENTS.map((e) => [e, 'evt'])),
      new Map()
    );
    const p01 = plan.toWrite.find((r) => String(r.fields['Snapshot ID']).startsWith('P-01_'))!;
    expect(p01.fields['Numérateur']).toBeNull();
    expect(p01.fields['Valeur observée']).toBeNull();
    expect(p01.fields['Seuil confidentialité passé']).toBe(false);
  });

  it('aucun identifiant Airtable dans le code serveur ni dans les fonctions', () => {
    const fs = require('fs');
    const path = require('path');
    const walk = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((d: any) =>
        d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]
      );
    const files = [
      ...walk(path.resolve(__dirname, '../../supabase/functions')),
      ...walk(path.resolve(__dirname, '../../lib/datalab')),
      ...walk(path.resolve(__dirname, '../../lib/research')),
    ].filter((f) => /\.(ts|tsx|js|json)$/.test(f));
    for (const file of files) {
      expect(fs.readFileSync(file, 'utf8')).not.toMatch(/\b(app|tbl|rec|fld|sel)[A-Za-z0-9]{14}\b/);
    }
  });

  it('la fonction serveur est en simulation par défaut et réservée au service_role', () => {
    const fs = require('fs');
    const path = require('path');
    const source = fs.readFileSync(path.resolve(__dirname, '../../supabase/functions/datalab-airtable-sync/index.ts'), 'utf8');
    expect(source).toContain("env('DATALAB_AIRTABLE_SYNC_MODE') === 'write' && body?.mode !== 'dry_run' ? 'write' : 'dry_run'");
    expect(source).toContain('sameSecret(token, serviceRoleKey)');
  });
});
