import {
  INSTRUMENTS,
  RESEARCH_ENABLED,
  instrumentBlockers,
  type InstrumentDefinition,
} from '../../lib/research/instruments';
import { scoreAssessment } from '../../lib/research/scoring';
import { DESCRIPTIVE_DISCLAIMER, describePairedChange, type MeasurePoint } from '../../lib/research/prepost';
import { PAIR_ID_PATTERN, buildResearchMeasureDraft, newPairId } from '../../lib/research/measures';
import { validateIngestBatch } from '../../lib/datalab/ingest';

/**
 * INSTRUMENT FICTIF — TEST UNIQUEMENT. Ni ses items, ni ses bornes, ni ses
 * références ne constituent un instrument proposé : il sert à vérifier que le
 * moteur applique exactement ce qu'un instrument déclare.
 */
const fixture = (overrides: Partial<InstrumentDefinition> = {}): InstrumentDefinition => ({
  id: 'TEST-FIXTURE',
  version: 'v0',
  status: 'validated',
  items: [
    { id: 'k1', kind: 'answer_key', options: ['a', 'b', 'nsp'], correct: ['a'], missingValues: ['nsp'] },
    { id: 'k2', kind: 'answer_key', options: ['a', 'b'], correct: ['b'] },
    { id: 'k3', kind: 'answer_key', options: ['a', 'b'], correct: ['a'] },
    { id: 'o1', kind: 'ordinal', min: 1, max: 4 },
    { id: 'o2', kind: 'ordinal', min: 1, max: 4, reverse: true },
  ],
  domains: [
    { id: 'knowledge', target: 'Score connaissances SSR (/100)', items: ['k1', 'k2', 'k3'], scoring: 'percent_correct', minEvaluable: 2, sourceRef: 'test' },
    { id: 'scale', target: 'Confidentialité perçue', items: ['o1', 'o2'], scoring: 'mean', minEvaluable: 2, sourceRef: 'test' },
  ],
  languages: { fr: { translationVersion: 't1', backTranslated: true, cognitivelyTested: true } },
  approvals: { protocolRef: 'test', ethicsRef: 'test', methodValidationRef: 'test', legalRef: 'test', consentVersion: 'r-v1' },
  ...overrides,
});

describe('verrous de la phase E', () => {
  it('la recherche est désactivée et aucun instrument n’est livré', () => {
    expect(RESEARCH_ENABLED).toBe(false);
    expect(INSTRUMENTS).toEqual([]);
  });

  it('le flux recherche reste fermé à l’ingestion', () => {
    const result = validateIngestBatch(
      {
        schema_version: 1,
        events: [{
          event_id: '00000001-0000-4000-8000-000000000000', event: 'assessment_completed', schema_version: 1,
          stream: 'research', occurred_on: '2026-10-07', app_version: '1.0.0', ui_language: 'fr',
          props: { status: 'completed', instrument_version: 'v1' },
        }],
        aggregates: [],
      },
      Date.parse('2026-10-07T10:00:00Z')
    );
    expect(result?.events).toEqual([]);
  });

  it('aucun score sans validation, références, traduction contrôlée', () => {
    const cases: [Partial<InstrumentDefinition>, string][] = [
      [{ status: 'draft' }, 'instrument_not_validated'],
      [{ approvals: { protocolRef: 'x', ethicsRef: '', methodValidationRef: 'x', legalRef: 'x', consentVersion: 'x' } }, 'missing_ethicsRef'],
      [{ approvals: { protocolRef: 'x', ethicsRef: 'x', methodValidationRef: 'x', consentVersion: 'x' } }, 'missing_legalRef'],
      [{ languages: { fr: { translationVersion: 't', backTranslated: false, cognitivelyTested: true } } }, 'translation_not_back_translated'],
      [{ languages: { fr: { translationVersion: 't', backTranslated: true, cognitivelyTested: false } } }, 'translation_not_cognitively_tested'],
      [{ domains: [] }, 'no_scoring_domain'],
    ];
    for (const [overrides, blocker] of cases) {
      const result = scoreAssessment(fixture(overrides), 'fr', { k1: 'a', k2: 'b', k3: 'a', o1: 2, o2: 3 });
      expect(result.status).toBe('blocked');
      expect(result.status === 'blocked' && result.blockers).toContain(blocker);
    }
    expect(instrumentBlockers(fixture(), 'wo')).toContain('language_not_available');
  });

  it('refuse une méthode incohérente avec le champ cible', () => {
    const def = fixture();
    def.domains[1] = { ...def.domains[1], target: 'Score Mythe ou Réalité (%)' };
    expect(instrumentBlockers(def, 'fr')).toContain('scoring_mismatch:scale');
  });
});

describe('calcul déclaré par l’instrument', () => {
  it('pourcentage de bonnes réponses sur les items évaluables, « ne sait pas » exclu si déclaré', () => {
    const result = scoreAssessment(fixture(), 'fr', { k1: 'nsp', k2: 'b', k3: 'b', o1: 4, o2: 1 });
    expect(result).toEqual({
      status: 'scored',
      domains: [
        { domain: 'knowledge', target: 'Score connaissances SSR (/100)', nEvaluable: 2, score: 50 },
        // o2 inversé : 1 → 4 ; moyenne (4 + 4) / 2
        { domain: 'scale', target: 'Confidentialité perçue', nEvaluable: 2, score: 4 },
      ],
    });
  });

  it('pas de score si trop peu de réponses évaluables ; valeurs hors bornes ignorées', () => {
    const result = scoreAssessment(fixture(), 'fr', { k1: 'a', k2: 'zzz', o1: 9, o2: 2 });
    expect(result.status === 'scored' && result.domains).toEqual([
      { domain: 'knowledge', target: 'Score connaissances SSR (/100)', nEvaluable: 1, score: null, reason: 'insufficient_evaluable' },
      { domain: 'scale', target: 'Confidentialité perçue', nEvaluable: 1, score: null, reason: 'insufficient_evaluable' },
    ]);
  });
});

describe('comparaison T0/T1 descriptive', () => {
  const points = (n: number, change = 10): MeasurePoint[] =>
    Array.from({ length: n }, (_, i) => [
      { pairId: `p${i}`, moment: 'T0' as const, score: 40 + i, instrumentVersion: 'v1', translationVersion: 'fr-t1' },
      { pairId: `p${i}`, moment: 'T1' as const, score: 40 + i + (i % 2 === 0 ? change : 0), instrumentVersion: 'v1', translationVersion: 'fr-t1' },
    ]).flat();

  it('est toujours marquée descriptive, sans test ni taille d’effet', () => {
    const result = describePairedChange(points(30));
    expect(result.status).toBe('described');
    if (result.status !== 'described') return;
    expect(result.interpretation).toBe('descriptive_only');
    expect(result.disclaimer).toBe(DESCRIPTIVE_DISCLAIMER);
    expect(result.nPairs).toBe(30);
    expect(result.meanChange).toBe(5);
    expect(Object.keys(result)).not.toEqual(expect.arrayContaining(['pValue']));
    expect(Object.keys(result).some((k) => /p_?value|effect|signif|impact/i.test(k))).toBe(false);
  });

  it('masque les petits effectifs et n’apparie que les paires complètes', () => {
    expect(describePairedChange(points(9)).status).toBe('suppressed');
    const unpaired = [...points(12), { pairId: 'seule', moment: 'T0' as const, score: 50, instrumentVersion: 'v1', translationVersion: 'fr-t1' }];
    const result = describePairedChange(unpaired);
    expect(result.status === 'described' && result.unpaired).toBe(1);
    // 6 hausses, 6 stables : sous k = 10, donc masquées
    expect(result.status === 'described' && [result.increased, result.unchanged, result.decreased]).toEqual([null, null, 0]);
  });

  it('refuse de comparer deux versions d’instrument ou de traduction', () => {
    const mixed = points(12);
    mixed[1] = { ...mixed[1], translationVersion: 'fr-t2' };
    expect(describePairedChange(mixed)).toEqual({ status: 'blocked', reason: 'mixed_versions' });
  });
});

describe('brouillon Research Measures', () => {
  const bytes = (seed: number) => (n: number) => Uint8Array.from({ length: n }, (_, i) => (seed * 37 + i * 101) % 256);

  it('code d’appariement aléatoire au format attendu, sans identité', () => {
    expect(newPairId(bytes(1))).toMatch(PAIR_ID_PATTERN);
    expect(newPairId(bytes(1))).not.toBe(newPairId(bytes(2)));
  });

  it('ne contient que versions, code d’appariement et scores', () => {
    const def = fixture();
    const scored = scoreAssessment(def, 'fr', { k1: 'a', k2: 'b', k3: 'a', o1: 2, o2: 3 });
    if (scored.status !== 'scored') throw new Error('fixture');
    const draft = buildResearchMeasureDraft({ pairId: 'PR-ABCDEFGHJK', moment: 'T0', date: '2026-10-08', instrument: def, language: 'fr', scores: scored.domains });
    expect(draft).toEqual({
      'Measure ID': 'PR-ABCDEFGHJK_T0_TEST-FIXTURE-v0',
      Moment: 'Baseline',
      Date: '2026-10-08',
      'Version questionnaire': 'v0',
      'Instrument ID': 'TEST-FIXTURE',
      'Consentement recherche version': 'r-v1',
      'Langue utilisée': 'Français',
      'Version traduction / langue': 'fr-t1',
      'ID paire T0-T1': 'PR-ABCDEFGHJK',
      'Statut complétude': 'Complet',
      'QA mesure': 'À vérifier',
      'Score connaissances SSR (/100)': 100,
      'N réponses SSR évaluables': 3,
      'Confidentialité perçue': 2,
    });
    expect(draft).not.toHaveProperty('Participant');
    expect(draft).not.toHaveProperty('Barrières aux soins');
    expect(() => buildResearchMeasureDraft({ pairId: 'Aminata', moment: 'T0', date: '2026-10-08', instrument: def, language: 'fr', scores: [] })).toThrow('invalid_pair_id');
  });
});
