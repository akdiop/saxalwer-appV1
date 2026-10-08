/**
 * Mesure de recherche (phase E) — PRÉPARATOIRE, NON ACTIVÉE.
 *
 * Ce module ne contient AUCUN instrument : ni questions, ni échelles, ni
 * barèmes. Le choix des instruments (connaissances SSR, auto-censure,
 * confiance…) relève de l'équipe de recherche, après validation
 * méthodologique, éthique et juridique. Ce code fournit seulement le cadre
 * qui refuse d'administrer ou de noter un instrument tant que ces validations
 * ne sont pas documentées.
 *
 * Les scores calculés ici ne sont pas des mesures médicales. Les réglages
 * d'expérience de lib/scoring (autonomie numérique, contexte socio-culturel)
 * ne sont pas des instruments de recherche et ne doivent jamais en tenir lieu.
 */

/** Interrupteur global : aucune mesure de recherche tant qu'il vaut false. */
export const RESEARCH_ENABLED = false;

export const MOMENTS = ['T0', 'T1', 'T2'] as const;
export type Moment = (typeof MOMENTS)[number];

/** Correspondance avec le champ « Moment » de Research Measures. */
export const MOMENT_LABEL: Record<Moment, 'Baseline' | 'Post-test' | 'Follow-up'> = {
  T0: 'Baseline',
  T1: 'Post-test',
  T2: 'Follow-up',
};

export type ResearchLanguage = 'fr' | 'wo';

/** Champs de score de Research Measures, et l'effectif évaluable associé. */
export const SCORE_FIELDS = {
  'Score connaissances SSR (/100)': { scale: 'percent', countField: 'N réponses SSR évaluables' },
  'Score Mythe ou Réalité (%)': { scale: 'percent', countField: 'N items Mythe ou Réalité' },
  "Score capacité d'orientation (%)": { scale: 'percent', countField: 'N vignettes évaluables' },
  'Score auto-censure': { scale: 'instrument', countField: null },
  'Score compréhension': { scale: 'instrument', countField: null },
  'Confiance source initiale': { scale: 'instrument', countField: null },
  'Confiance SaxalWér post-usage': { scale: 'instrument', countField: null },
  'Littératie SSR': { scale: 'instrument', countField: null },
  'Confiance dans l’information': { scale: 'instrument', countField: null },
  'Confort pour chercher de l’information SSR': { scale: 'instrument', countField: null },
  'Confidentialité perçue': { scale: 'instrument', countField: null },
  'Acceptabilité culturelle': { scale: 'instrument', countField: null },
  Utilisabilité: { scale: 'instrument', countField: null },
  'Intention de consulter': { scale: 'instrument', countField: null },
} as const;
export type ScoreField = keyof typeof SCORE_FIELDS;

export type ItemDefinition =
  /** Item à clé de réponse (connaissances, mythe ou réalité, vignettes). */
  | { id: string; kind: 'answer_key'; options: string[]; correct: string[]; missingValues?: string[] }
  /** Item ordinal : bornes et sens fixés par l'instrument validé, jamais ici. */
  | { id: string; kind: 'ordinal'; min: number; max: number; reverse?: boolean; missingValues?: string[] };

export interface DomainDefinition {
  id: string;
  target: ScoreField;
  items: string[];
  /** Méthode de calcul déclarée par l'instrument validé. */
  scoring: 'percent_correct' | 'mean' | 'sum';
  /** Nombre minimal de réponses évaluables, fixé par le protocole. */
  minEvaluable: number;
  /** Référence de l'échelle (publication, manuel, rapport de validation). */
  sourceRef: string;
}

export interface LanguageVersion {
  translationVersion: string;
  backTranslated: boolean;
  cognitivelyTested: boolean;
}

export interface InstrumentDefinition {
  id: string;
  version: string;
  status: 'draft' | 'validated';
  items: ItemDefinition[];
  domains: DomainDefinition[];
  languages: Partial<Record<ResearchLanguage, LanguageVersion>>;
  approvals: {
    protocolRef?: string;
    ethicsRef?: string;
    methodValidationRef?: string;
    legalRef?: string;
    consentVersion?: string;
  };
}

/**
 * Registre des instruments : VIDE à dessein. Un instrument n'y entre
 * qu'après décision de l'équipe de recherche, avec ses références.
 */
export const INSTRUMENTS: readonly InstrumentDefinition[] = [];

/** Liste des obstacles qui empêchent d'administrer ou de noter l'instrument. */
export function instrumentBlockers(def: InstrumentDefinition, language: ResearchLanguage): string[] {
  const blockers: string[] = [];
  if (def.status !== 'validated') blockers.push('instrument_not_validated');
  for (const key of ['protocolRef', 'ethicsRef', 'methodValidationRef', 'legalRef', 'consentVersion'] as const) {
    if (!def.approvals[key]?.trim()) blockers.push(`missing_${key}`);
  }
  const lang = def.languages[language];
  if (!lang) blockers.push('language_not_available');
  else {
    if (!lang.backTranslated) blockers.push('translation_not_back_translated');
    if (!lang.cognitivelyTested) blockers.push('translation_not_cognitively_tested');
  }
  if (def.domains.length === 0) blockers.push('no_scoring_domain');

  const items = new Map(def.items.map((item) => [item.id, item]));
  const targets = new Set<string>();
  for (const domain of def.domains) {
    if (targets.has(domain.target)) blockers.push(`duplicate_target:${domain.id}`);
    targets.add(domain.target);
    if (!domain.sourceRef.trim()) blockers.push(`missing_source:${domain.id}`);
    if (!Number.isInteger(domain.minEvaluable) || domain.minEvaluable < 1 || domain.minEvaluable > domain.items.length) {
      blockers.push(`invalid_min_evaluable:${domain.id}`);
    }
    const kinds = domain.items.map((id) => items.get(id)?.kind);
    if (kinds.some((kind) => kind === undefined)) blockers.push(`unknown_item:${domain.id}`);
    const percent = SCORE_FIELDS[domain.target].scale === 'percent';
    if (domain.scoring === 'percent_correct') {
      if (!percent || kinds.some((kind) => kind !== 'answer_key')) blockers.push(`scoring_mismatch:${domain.id}`);
    } else if (percent || kinds.some((kind) => kind !== 'ordinal')) {
      blockers.push(`scoring_mismatch:${domain.id}`);
    }
  }
  for (const item of def.items) {
    if (item.kind === 'answer_key' && (item.correct.length === 0 || item.correct.some((c) => !item.options.includes(c)))) {
      blockers.push(`invalid_answer_key:${item.id}`);
    }
    if (item.kind === 'ordinal' && !(Number.isInteger(item.min) && Number.isInteger(item.max) && item.min < item.max)) {
      blockers.push(`invalid_range:${item.id}`);
    }
  }
  return blockers;
}
