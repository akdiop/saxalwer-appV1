import {
  KPI_DEFINITIONS,
  MIN_CELL_SIZE,
  NOT_COMPUTED,
  closedPeriods,
  computeSnapshots,
  passesThreshold,
  type AirtableAggregateDraft,
  type EventCount,
  type Period,
} from '../../lib/datalab/kpis';
import { EVENT_CATALOGUE, type EventName } from '../../lib/datalab/events';

const WEEK: Period = { start: '2026-09-28', end: '2026-10-04', periodicity: 'Hebdomadaire' };
const MONTH: Period = { start: '2026-09-01', end: '2026-09-30', periodicity: 'Mensuelle' };

const c = (event: string, ui_language: string, n: number): EventCount => ({ event, ui_language, n });

// Champs du KPI Registry lus dans Airtable (Fréquence, Unité) le 2026-10-08.
const REGISTRY: Record<string, { frequency: string; unit: string }> = {
  'P-01': { frequency: 'Hebdomadaire', unit: '%' },
  'P-04': { frequency: 'Hebdomadaire', unit: '%' },
  'P-06': { frequency: 'Mensuelle', unit: '%' },
  'P-07': { frequency: 'Mensuelle', unit: '%' },
  'IND-09': { frequency: 'Mensuelle', unit: 'sessions' },
  'IND-11': { frequency: 'Mensuelle', unit: '%' },
};

// Formules QA de la table Analytics KPI Aggregates, transcrites.
const airtableCoherence = (d: AirtableAggregateDraft) => {
  if (d['Fin période'] < d['Début période']) return 'Dates inversées';
  if (d.Numérateur !== null && d.Numérateur < 0) return 'Numérateur négatif';
  if (d.Dénominateur !== null && d.Dénominateur <= 0) return 'Dénominateur non positif';
  const v = d['Valeur observée'];
  if (d.Unité === '%' && v !== null && (v < 0 || v > 100)) return 'Pourcentage hors 0–100';
  if (d.Unité === '%' && d.Numérateur !== null && d.Dénominateur !== null && d.Numérateur > d.Dénominateur) {
    return 'Ratio impossible';
  }
  return 'Cohérent';
};
const airtableConcordance = (d: AirtableAggregateDraft) => {
  if (d.Unité !== '%') return 'Non applicable';
  if (d.Numérateur === null || d.Dénominateur === null || d.Dénominateur <= 0 || d['Valeur observée'] === null) {
    return 'Non vérifiable';
  }
  const expected = Math.round((10000 * d.Numérateur) / d.Dénominateur) / 100;
  return Math.abs(d['Valeur observée'] - expected) > 0.02 ? 'Écart de calcul' : 'Calcul concordant';
};

const AIRTABLE_WRITABLE_FIELDS = [
  'Snapshot ID',
  'KPI lié',
  'Événement source',
  'Début période',
  'Fin période',
  'Périodicité',
  'Segment agrégé',
  'Numérateur',
  'Dénominateur',
  'Valeur observée',
  'Unité',
  'Statut QA',
  'Seuil confidentialité passé',
  'Publication autorisée',
  'Provenance',
  'Version méthode',
  'Date extraction',
  'Notes limitations',
].sort();

const big = [
  c('onboarding_started', 'fr', 80),
  c('onboarding_started', 'wo', 40),
  c('onboarding_completed', 'fr', 60),
  c('onboarding_completed', 'wo', 25),
  c('chat_response_delivered', 'fr', 300),
  c('chat_response_delivered', 'wo', 120),
  c('chat_error', 'fr', 21),
  c('chat_error', 'wo', 13),
];

const find = (drafts: AirtableAggregateDraft[], kpi: string, segment: string) =>
  drafts.find((d) => d['KPI lié'] === kpi && d['Segment agrégé'] === segment)!;

describe('correspondance avec le KPI Registry', () => {
  it('reprend la fréquence et l’unité du registre pour chaque KPI calculé', () => {
    for (const def of KPI_DEFINITIONS) {
      expect(REGISTRY[def.kpi]).toEqual({ frequency: def.periodicity, unit: def.unit });
    }
  });

  it('ne calcule que des KPI liés à des événements du catalogue, du flux usage', () => {
    for (const def of KPI_DEFINITIONS) {
      const draft = computeSnapshots({ counts: [], period: def.periodicity === 'Hebdomadaire' ? WEEK : MONTH, extractedOn: '2026-10-08' })
        .find((d) => d['KPI lié'] === def.kpi)!;
      for (const event of draft['Événement source']) {
        const spec = EVENT_CATALOGUE[event as EventName];
        expect(spec.stream).toBe('usage');
        expect(spec.kpis as readonly string[]).toContain(def.kpi);
      }
    }
  });

  it('documente chaque KPI lié du catalogue qui n’est pas calculé', () => {
    const linked = new Set(Object.values(EVENT_CATALOGUE).flatMap((s) => s.kpis as readonly string[]));
    const computed = new Set(KPI_DEFINITIONS.map((d) => d.kpi));
    for (const kpi of linked) {
      if (!computed.has(kpi)) expect(NOT_COMPUTED[kpi]).toBeTruthy();
    }
  });
});

describe('calcul et conformité au schéma Airtable', () => {
  const drafts = computeSnapshots({ counts: big, period: WEEK, extractedOn: '2026-10-08' });

  it('produit uniquement les champs inscriptibles de la table (aucune formule, aucune ligne individuelle)', () => {
    for (const d of drafts) {
      expect(Object.keys(d).sort()).toEqual(AIRTABLE_WRITABLE_FIELDS);
      expect(JSON.stringify(d)).not.toMatch(/event_id|user|session_id|device/);
    }
  });

  it('calcule P-01 par segment, avec un Global égal à la somme des langues', () => {
    expect(find(drafts, 'P-01', 'Global')).toMatchObject({ Numérateur: 85, Dénominateur: 120, 'Valeur observée': 70.83 });
    expect(find(drafts, 'P-01', 'Français')).toMatchObject({ Numérateur: 60, Dénominateur: 80, 'Valeur observée': 75 });
    expect(find(drafts, 'P-01', 'Wolof')).toMatchObject({ Numérateur: 25, Dénominateur: 40, 'Valeur observée': 62.5 });
  });

  it('passe les contrôles QA « Cohérence » et « Concordance » d’Airtable', () => {
    for (const d of drafts) {
      expect(airtableCoherence(d)).toBe('Cohérent');
      expect(['Calcul concordant', 'Non applicable', 'Non vérifiable']).toContain(airtableConcordance(d));
    }
  });

  it('ne publie jamais automatiquement et laisse la QA aux humains', () => {
    for (const d of drafts) {
      expect(d['Publication autorisée']).toBe(false);
      expect(d['Statut QA']).toBe('À vérifier');
      expect(d).not.toHaveProperty('Responsable QA');
    }
  });

  it('produit des identifiants de snapshot uniques et stables (synchronisation idempotente)', () => {
    const ids = drafts.map((d) => d['Snapshot ID']);
    expect(new Set(ids).size).toBe(ids.length);
    const again = computeSnapshots({ counts: big, period: WEEK, extractedOn: '2026-10-09' });
    expect(again.map((d) => d['Snapshot ID'])).toEqual(ids);
    expect(ids).toContain('P-01_HEBDO_2026-09-28_GLOBAL_dl-v1');
  });

  it('ne calcule que les KPI de la périodicité demandée', () => {
    expect(new Set(drafts.map((d) => d['KPI lié']))).toEqual(new Set(['P-01', 'P-04']));
    const monthly = computeSnapshots({ counts: big, period: MONTH, extractedOn: '2026-10-08' });
    expect(new Set(monthly.map((d) => d['KPI lié']))).toEqual(new Set(['P-06', 'P-07', 'IND-09', 'IND-11']));
  });

  it('calcule la part du wolof (IND-11) en segment global uniquement', () => {
    const monthly = computeSnapshots({
      counts: [c('article_opened', 'fr', 70), c('article_opened', 'wo', 20), c('audio_started', 'wo', 10)],
      period: MONTH,
      extractedOn: '2026-10-08',
    });
    const ind11 = monthly.filter((d) => d['KPI lié'] === 'IND-11');
    expect(ind11).toHaveLength(1);
    expect(ind11[0]).toMatchObject({ 'Segment agrégé': 'Global', Numérateur: 30, Dénominateur: 100, 'Valeur observée': 30 });
  });
});

describe('confidentialité des petits effectifs', () => {
  it('applique le seuil au numérateur, au dénominateur et au complément', () => {
    expect(passesThreshold(0, 50)).toBe(true);
    expect(passesThreshold(50, 50)).toBe(true);
    expect(passesThreshold(3, 50)).toBe(false);
    expect(passesThreshold(47, 50)).toBe(false); // 3 personnes déductibles
    expect(passesThreshold(5, 9)).toBe(false);
    expect(passesThreshold(4, null)).toBe(false);
    expect(passesThreshold(0, null)).toBe(true);
    expect(MIN_CELL_SIZE).toBeGreaterThanOrEqual(5);
  });

  it('masque une langue sous le seuil ET l’autre, pour empêcher la déduction par soustraction', () => {
    const drafts = computeSnapshots({
      counts: [
        c('onboarding_started', 'fr', 100),
        c('onboarding_completed', 'fr', 70),
        c('onboarding_started', 'wo', 6),
        c('onboarding_completed', 'wo', 4),
      ],
      period: WEEK,
      extractedOn: '2026-10-08',
    });
    const global = find(drafts, 'P-01', 'Global');
    expect(global['Seuil confidentialité passé']).toBe(true);
    expect(global['Valeur observée']).toBe(69.81); // 74 / 106
    for (const segment of ['Français', 'Wolof']) {
      const d = find(drafts, 'P-01', segment);
      expect(d['Seuil confidentialité passé']).toBe(false);
      expect([d.Numérateur, d.Dénominateur, d['Valeur observée']]).toEqual([null, null, null]);
      expect(d['Notes limitations']).toMatch(/seuil de confidentialité/);
    }
  });

  it('masque tout quand le total global est trop faible', () => {
    const drafts = computeSnapshots({
      counts: [c('onboarding_started', 'fr', 5), c('onboarding_completed', 'fr', 3)],
      period: WEEK,
      extractedOn: '2026-10-08',
    });
    expect(drafts.filter((d) => d['KPI lié'] === 'P-01').every((d) => d['Valeur observée'] === null)).toBe(true);
  });

  it('masque un ratio impossible (plus de complétions que de démarrages) au lieu de le publier', () => {
    const drafts = computeSnapshots({
      counts: [c('orientation_started', 'fr', 20), c('orientation_completed', 'fr', 35)],
      period: MONTH,
      extractedOn: '2026-10-08',
    });
    const d = find(drafts, 'P-06', 'Global');
    expect(d['Valeur observée']).toBeNull();
    expect(d['Notes limitations']).toMatch(/à recalculer/);
  });
});

describe('séparation des données', () => {
  it("ignore les événements d'audit, de recherche et les comptes invalides", () => {
    const base = [c('chat_session_started', 'fr', 40)];
    const polluted = [
      ...base,
      c('privacy_consent_changed', 'fr', 999),
      c('assessment_completed', 'fr', 999),
      c('app_mode_discret_enabled', 'fr', 999),
      c('inconnu', 'fr', 999),
      c('chat_session_started', 'fr', -5),
      c('chat_session_started', 'fr', 2.5),
    ];
    const clean = computeSnapshots({ counts: base, period: MONTH, extractedOn: '2026-10-08' });
    const dirty = computeSnapshots({ counts: polluted, period: MONTH, extractedOn: '2026-10-08' });
    expect(dirty).toEqual(clean);
  });
});

describe('périodes', () => {
  const now = Date.parse('2026-10-08T12:00:00Z'); // jeudi

  it('ne propose que des semaines closes, du lundi au dimanche', () => {
    expect(closedPeriods('Hebdomadaire', now, 2)).toEqual([
      { start: '2026-09-28', end: '2026-10-04', periodicity: 'Hebdomadaire' },
      { start: '2026-09-21', end: '2026-09-27', periodicity: 'Hebdomadaire' },
    ]);
  });

  it('ne propose que des mois et trimestres clos', () => {
    expect(closedPeriods('Mensuelle', now, 2)).toEqual([
      { start: '2026-09-01', end: '2026-09-30', periodicity: 'Mensuelle' },
      { start: '2026-08-01', end: '2026-08-31', periodicity: 'Mensuelle' },
    ]);
    expect(closedPeriods('Trimestrielle', now, 1)).toEqual([
      { start: '2026-07-01', end: '2026-09-30', periodicity: 'Trimestrielle' },
    ]);
    expect(closedPeriods('Mensuelle', Date.parse('2026-01-15T00:00:00Z'), 1)[0]).toEqual({
      start: '2025-12-01',
      end: '2025-12-31',
      periodicity: 'Mensuelle',
    });
  });
});
