/**
 * Brouillon d'enregistrement « Research Measures » — format seulement.
 *
 * Aucune transmission n'est implémentée : le circuit (saisie en session
 * encadrée, export chiffré, ou autre) sera fixé par le protocole validé.
 * Le brouillon ne contient ni nom, ni contact, ni réponse brute, ni texte
 * libre : uniquement un code d'appariement aléatoire, des versions et des
 * scores calculés. Les liens « Participant » et « Session » sont posés par
 * l'équipe de recherche, jamais par l'application.
 */
import { MOMENT_LABEL, SCORE_FIELDS, type InstrumentDefinition, type Moment, type ResearchLanguage, type ScoreField } from './instruments';
import type { DomainScore } from './scoring';

const PAIR_ALPHABET = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';
export const PAIR_ID_PATTERN = /^PR-[ABCDEFGHJKMNPQRSTVWXYZ23456789]{10}$/;

/** Code d'appariement T0/T1 aléatoire, sans lien avec l'identité. */
export function newPairId(randomBytes: (n: number) => Uint8Array): string {
  // Tirage sans biais : on écarte les octets ≥ 240 (240 = 8 × 30).
  let code = '';
  while (code.length < 10) {
    for (const byte of randomBytes(16)) {
      if (byte < 240 && code.length < 10) code += PAIR_ALPHABET[byte % PAIR_ALPHABET.length];
    }
  }
  return `PR-${code}`;
}

export interface ResearchMeasureDraft {
  'Measure ID': string;
  Moment: (typeof MOMENT_LABEL)[Moment];
  Date: string;
  'Version questionnaire': string;
  'Instrument ID': string;
  'Consentement recherche version': string;
  'Langue utilisée': 'Français' | 'Wolof';
  'Version traduction / langue': string;
  'ID paire T0-T1': string;
  'Statut complétude': 'Complet' | 'Incomplet';
  'QA mesure': 'À vérifier';
  [score: string]: string | number | null;
}

export function buildResearchMeasureDraft(input: {
  pairId: string;
  moment: Moment;
  date: string;
  instrument: InstrumentDefinition;
  language: ResearchLanguage;
  scores: DomainScore[];
}): ResearchMeasureDraft {
  if (!PAIR_ID_PATTERN.test(input.pairId)) throw new Error('invalid_pair_id');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) throw new Error('invalid_date');
  const lang = input.instrument.languages[input.language];
  if (!lang) throw new Error('language_not_available');

  const draft: ResearchMeasureDraft = {
    'Measure ID': `${input.pairId}_${input.moment}_${input.instrument.id}-${input.instrument.version}`,
    Moment: MOMENT_LABEL[input.moment],
    Date: input.date,
    'Version questionnaire': input.instrument.version,
    'Instrument ID': input.instrument.id,
    'Consentement recherche version': input.instrument.approvals.consentVersion ?? '',
    'Langue utilisée': input.language === 'wo' ? 'Wolof' : 'Français',
    'Version traduction / langue': `${input.language}-${lang.translationVersion}`,
    'ID paire T0-T1': input.pairId,
    'Statut complétude': input.scores.every((s) => s.score !== null) ? 'Complet' : 'Incomplet',
    'QA mesure': 'À vérifier',
  };
  for (const s of input.scores) {
    draft[s.target as ScoreField] = s.score;
    const countField = SCORE_FIELDS[s.target].countField;
    if (countField) draft[countField] = s.nEvaluable;
  }
  return draft;
}
