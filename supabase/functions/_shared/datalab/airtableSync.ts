// FICHIER GÉNÉRÉ — ne pas modifier. Source : lib/datalab/airtableSync.ts (npm run sync:datalab)
/**
 * Data Lab — synchronisation des agrégats KPI vers la table Airtable
 * « Analytics KPI Aggregates ». Exécuté côté SERVEUR uniquement (fonction
 * Supabase datalab-airtable-sync), jamais dans l'application.
 *
 * - Mode « simulation » par défaut : produit les brouillons sans rien écrire.
 * - N'écrit que des agrégats (sortie de computeSnapshots) : aucune ligne
 *   d'événement individuelle ne quitte la base.
 * - Upsert par « Snapshot ID » (idempotent), par lots de 10 (limite Airtable).
 * - Un enregistrement déjà traité par l'équipe (Statut QA « Validé » ou
 *   « Rejeté », ou publication autorisée) n'est jamais écrasé : il est signalé.
 * - Un code KPI ou une clé d'événement introuvable dans Airtable bloque
 *   l'écriture de l'agrégat concerné (pas de lien partiel).
 * - Le jeton et les identifiants de base et de tables viennent des secrets du
 *   serveur : aucun identifiant Airtable n'est écrit dans ce code.
 */
import {
  KPI_DEFINITIONS,
  closedPeriods,
  computeSnapshots,
  type AirtableAggregateDraft,
  type EventCount,
  type Period,
  type Periodicity,
} from './kpis.ts';

export type SyncMode = 'dry_run' | 'write';

export const AIRTABLE_BATCH_SIZE = 10;
export const AIRTABLE_API_BASE = 'https://api.airtable.com/v0';

/** Champs Airtable utilisés pour résoudre les liens et contrôler l'existant. */
export const FIELDS = {
  kpiCode: 'ID',
  eventKey: 'Event key',
  snapshotId: 'Snapshot ID',
  qaStatus: 'Statut QA',
  publication: 'Publication autorisée',
} as const;

/** Statuts QA qu'une recalculation peut remplacer ; les autres sont protégés. */
const OVERWRITABLE_QA = new Set<unknown>([undefined, null, '', 'À vérifier', 'À recalculer']);

export interface AirtableTables {
  kpiRegistry: string;
  eventCatalogue: string;
  aggregates: string;
}

export interface AirtableRecord {
  id: string;
  fields: Record<string, unknown>;
}

export interface AirtableApi {
  listByField(table: string, field: string, values: string[], fields: string[]): Promise<AirtableRecord[]>;
  upsert(
    table: string,
    mergeOn: string,
    records: { fields: Record<string, unknown> }[]
  ): Promise<{ created: number; updated: number }>;
}

/** Valeurs autorisées dans une formule de filtre (codes KPI, clés, Snapshot ID). */
const SAFE_VALUE = /^[A-Za-z0-9_.-]{1,80}$/;
const SAFE_FIELD = /^[\p{L}\p{N} _'’.-]{1,60}$/u;

export function buildMatchFormula(field: string, values: string[]): string {
  if (!SAFE_FIELD.test(field)) throw new Error('unsafe_field');
  for (const value of values) {
    if (!SAFE_VALUE.test(value)) throw new Error('unsafe_value');
  }
  const terms = values.map((value) => `{${field}}='${value}'`);
  return terms.length === 1 ? terms[0] : `OR(${terms.join(',')})`;
}

const chunk = <T>(items: T[], size: number): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
};

/** Client REST minimal. Toute réponse non 2xx interrompt la synchronisation. */
export function createAirtableApi(config: {
  token: string;
  baseId: string;
  fetch: typeof fetch;
  apiBase?: string;
}): AirtableApi {
  const root = `${config.apiBase ?? AIRTABLE_API_BASE}/${encodeURIComponent(config.baseId)}`;
  const headers = { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' };

  const call = async (url: string, init: RequestInit) => {
    const response = await config.fetch(url, { ...init, headers });
    if (!response.ok) throw new Error(`airtable_${response.status}`);
    return response.json();
  };

  return {
    async listByField(table, field, values, fields) {
      const records: AirtableRecord[] = [];
      // Formules courtes : au plus 10 valeurs par requête.
      for (const group of chunk([...new Set(values)], 10)) {
        let offset: string | undefined;
        do {
          const params = new URLSearchParams({ filterByFormula: buildMatchFormula(field, group), pageSize: '100' });
          fields.forEach((name) => params.append('fields[]', name));
          if (offset) params.set('offset', offset);
          const page = await call(`${root}/${encodeURIComponent(table)}?${params}`, { method: 'GET' });
          records.push(...(page.records ?? []));
          offset = page.offset;
        } while (offset);
      }
      return records;
    },
    async upsert(table, mergeOn, records) {
      if (records.length > AIRTABLE_BATCH_SIZE) throw new Error('batch_too_large');
      const result = await call(`${root}/${encodeURIComponent(table)}`, {
        method: 'PATCH',
        body: JSON.stringify({ performUpsert: { fieldsToMergeOn: [mergeOn] }, records, typecast: false }),
      });
      return {
        created: (result.createdRecords ?? []).length,
        updated: (result.updatedRecords ?? []).length,
      };
    },
  };
}

export interface SyncPlan {
  toWrite: { fields: Record<string, unknown> }[];
  /** Snapshot ID déjà validés, rejetés ou publiés : jamais écrasés. */
  protectedIds: string[];
  /** Codes KPI ou clés d'événements absents d'Airtable. */
  unresolved: string[];
}

/** Prépare les enregistrements à écrire, sans aucun appel réseau. */
export function planSync(
  drafts: AirtableAggregateDraft[],
  kpiIndex: Map<string, string>,
  eventIndex: Map<string, string>,
  existing: Map<string, Record<string, unknown>>
): SyncPlan {
  const toWrite: SyncPlan['toWrite'] = [];
  const protectedIds: string[] = [];
  const unresolved = new Set<string>();

  for (const draft of drafts) {
    const current = existing.get(draft['Snapshot ID']);
    if (current && (!OVERWRITABLE_QA.has(current[FIELDS.qaStatus]) || current[FIELDS.publication] === true)) {
      protectedIds.push(draft['Snapshot ID']);
      continue;
    }
    const kpiRecord = kpiIndex.get(draft['KPI lié']);
    const eventRecords = draft['Événement source'].map((key) => eventIndex.get(key));
    if (!kpiRecord) unresolved.add(draft['KPI lié']);
    draft['Événement source'].forEach((key, i) => {
      if (!eventRecords[i]) unresolved.add(key);
    });
    if (!kpiRecord || eventRecords.some((id) => !id)) continue;

    toWrite.push({
      fields: {
        ...draft,
        'KPI lié': [kpiRecord],
        'Événement source': [...new Set(eventRecords as string[])],
      },
    });
  }
  return { toWrite, protectedIds, unresolved: [...unresolved].sort() };
}

export interface SyncDeps {
  api: AirtableApi;
  tables: AirtableTables;
  /** Comptes agrégés par événement et par langue (public.datalab_event_counts). */
  fetchCounts: (period: Period) => Promise<EventCount[]>;
  mode: SyncMode;
  now: () => number;
  /** Nombre de périodes closes à (re)calculer par périodicité. */
  lookback?: number;
  log?: (entry: Record<string, unknown>) => void;
}

export interface SyncReport {
  mode: SyncMode;
  periods: Period[];
  drafts: number;
  masked: number;
  written: { created: number; updated: number };
  protectedIds: string[];
  unresolved: string[];
  /** En simulation uniquement : les brouillons (agrégats) pour revue M&E. */
  preview?: AirtableAggregateDraft[];
}

export async function runSync(deps: SyncDeps): Promise<SyncReport> {
  const lookback = Math.min(Math.max(deps.lookback ?? 1, 1), 6);
  const today = new Date(deps.now()).toISOString().slice(0, 10);
  const periodicities = [...new Set(KPI_DEFINITIONS.map((def) => def.periodicity))] as Periodicity[];

  const periods = periodicities.flatMap((p) => closedPeriods(p, deps.now(), lookback));
  const drafts: AirtableAggregateDraft[] = [];
  for (const period of periods) {
    const counts = await deps.fetchCounts(period);
    drafts.push(...computeSnapshots({ counts, period, extractedOn: today }));
  }

  const kpiCodes = [...new Set(drafts.map((d) => d['KPI lié']))];
  const eventKeys = [...new Set(drafts.flatMap((d) => d['Événement source']))];
  const snapshotIds = drafts.map((d) => d['Snapshot ID']);

  const [kpis, events, existing] = await Promise.all([
    deps.api.listByField(deps.tables.kpiRegistry, FIELDS.kpiCode, kpiCodes, [FIELDS.kpiCode]),
    deps.api.listByField(deps.tables.eventCatalogue, FIELDS.eventKey, eventKeys, [FIELDS.eventKey]),
    deps.api.listByField(deps.tables.aggregates, FIELDS.snapshotId, snapshotIds, [
      FIELDS.snapshotId,
      FIELDS.qaStatus,
      FIELDS.publication,
    ]),
  ]);

  const index = (records: AirtableRecord[], field: string) =>
    new Map(records.map((r) => [String(r.fields[field] ?? ''), r.id] as [string, string]));
  const plan = planSync(
    drafts,
    index(kpis, FIELDS.kpiCode),
    index(events, FIELDS.eventKey),
    new Map(existing.map((r) => [String(r.fields[FIELDS.snapshotId] ?? ''), r.fields]))
  );

  const written = { created: 0, updated: 0 };
  if (deps.mode === 'write') {
    for (const batch of chunk(plan.toWrite, AIRTABLE_BATCH_SIZE)) {
      const result = await deps.api.upsert(deps.tables.aggregates, FIELDS.snapshotId, batch);
      written.created += result.created;
      written.updated += result.updated;
    }
  }

  const report: SyncReport = {
    mode: deps.mode,
    periods,
    drafts: drafts.length,
    masked: drafts.filter((d) => !d['Seuil confidentialité passé']).length,
    written,
    protectedIds: plan.protectedIds,
    unresolved: plan.unresolved,
    ...(deps.mode === 'dry_run' ? { preview: drafts } : {}),
  };
  // Journal : des nombres seulement, jamais de valeurs.
  deps.log?.({
    mode: report.mode,
    periods: periods.length,
    drafts: report.drafts,
    masked: report.masked,
    planned: plan.toWrite.length,
    created: written.created,
    updated: written.updated,
    protected: plan.protectedIds.length,
    unresolved: plan.unresolved.length,
  });
  return report;
}
