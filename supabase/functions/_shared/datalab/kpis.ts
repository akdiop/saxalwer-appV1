// FICHIER GÉNÉRÉ — ne pas modifier. Source : lib/datalab/kpis.ts (npm run sync:datalab)
/**
 * Data Lab — calcul des agrégats KPI au format de la table Airtable
 * « Analytics KPI Aggregates ». Exécuté côté serveur uniquement.
 *
 * Entrée : des COMPTES par événement et par langue, déjà agrégés par la base
 * (public.datalab_event_counts). Aucune ligne d'événement individuelle
 * n'entre ici, et aucune n'en sort.
 *
 * Les champs liés (KPI, événement source) sont exprimés par leurs codes
 * métier (« P-01 », « article_opened ») : la résolution vers les
 * enregistrements Airtable se fait au moment de la synchronisation, côté
 * serveur. Aucun identifiant Airtable n'est présent dans ce code.
 */
import { EVENT_CATALOGUE, type EventName } from './events.ts';

export const METHOD_VERSION = 'dl-v1';
export const PROVENANCE =
  'SaxalWér Data Lab — comptes agrégés de datalab.usage_events (flux « usage », événements consentis). Calcul automatisé, aucune donnée individuelle.';

/** Seuil de petits effectifs (k) : valeur proposée, à valider par l'équipe M&E. */
export const MIN_CELL_SIZE = 10;

export type Periodicity = 'Hebdomadaire' | 'Mensuelle' | 'Trimestrielle';
export type Segment = 'Global' | 'Français' | 'Wolof';
export type QaStatus = 'À vérifier';

export interface EventCount {
  event: string;
  ui_language: string;
  n: number;
}

type KpiKind =
  | { kind: 'ratio'; numerator: EventName[]; denominator: EventName[] }
  | { kind: 'count'; numerator: EventName[] }
  | { kind: 'language_share'; events: EventName[]; language: 'wo' };

export interface KpiDefinition {
  kpi: string;
  label: string;
  /** Repris du champ « Fréquence » du KPI Registry. */
  periodicity: Periodicity;
  /** Repris du champ « Unité » du KPI Registry. */
  unit: string;
  formula: KpiKind;
  segments: readonly Segment[];
  limitations: string;
}

export const KPI_DEFINITIONS: readonly KpiDefinition[] = [
  {
    kpi: 'P-01',
    label: 'Taux de complétion onboarding',
    periodicity: 'Hebdomadaire',
    unit: '%',
    formula: { kind: 'ratio', numerator: ['onboarding_completed'], denominator: ['onboarding_started'] },
    segments: ['Global', 'Français', 'Wolof'],
    limitations:
      "Unité : tentatives d'onboarding (pas des personnes). Seules les utilisatrices ayant accepté les statistiques sont comptées. Une tentative commencée en fin de semaine et terminée la semaine suivante est comptée sur deux semaines différentes.",
  },
  {
    kpi: 'P-04',
    label: "Taux d'échecs du chatbot",
    periodicity: 'Hebdomadaire',
    unit: '%',
    formula: { kind: 'ratio', numerator: ['chat_error'], denominator: ['chat_response_delivered'] },
    segments: ['Global', 'Français', 'Wolof'],
    limitations:
      "Mesure PROXY par requête et non par session (le registre définit « sessions avec échec / sessions tentées ») : les événements ne relient pas requêtes et sessions, par choix de confidentialité. Numérateur : échecs de l'assistante générative ; dénominateur : réponses affichées (une réponse locale est servie après chaque échec). Méthode à valider.",
  },
  {
    kpi: 'P-06',
    label: "Taux de parcours d'orientation complétés",
    periodicity: 'Mensuelle',
    unit: '%',
    formula: { kind: 'ratio', numerator: ['orientation_completed'], denominator: ['orientation_started'] },
    segments: ['Global', 'Français', 'Wolof'],
    limitations:
      "Parcours général et parcours sensible confondus (non distingués par conception). L'orientation délivrée ne prouve pas le recours effectif aux soins.",
  },
  {
    kpi: 'P-07',
    label: 'Taux de complétion audio',
    periodicity: 'Mensuelle',
    unit: '%',
    formula: { kind: 'ratio', numerator: ['audio_completed'], denominator: ['audio_started'] },
    segments: ['Global', 'Français', 'Wolof'],
    limitations:
      "Audio des articles uniquement. « Terminé » = lecture menée jusqu'à la fin (arrêt manuel non compté).",
  },
  {
    kpi: 'IND-09',
    label: 'Utilisation du chatbot IA',
    periodicity: 'Mensuelle',
    unit: 'sessions',
    formula: { kind: 'count', numerator: ['chat_session_started'] },
    segments: ['Global', 'Français', 'Wolof'],
    limitations:
      "Session = visite de l'écran assistante après accord chatbot. Utilisatrices ayant accepté les statistiques uniquement : sous-estime l'usage réel. Ne pas confondre avec le nombre d'interactions (cible du registre : 500 interactions).",
  },
  {
    kpi: 'IND-11',
    label: 'Utilisation du wolof',
    periodicity: 'Mensuelle',
    unit: '%',
    formula: { kind: 'language_share', events: ['article_opened', 'audio_started'], language: 'wo' },
    segments: ['Global'],
    limitations:
      "Méthode PROXY (la méthode du registre est « à formaliser ») : part des ouvertures d'articles et des écoutes audio faites avec l'interface en wolof. Utilisatrices ayant accepté les statistiques uniquement.",
  },
];

/** KPI du registre liés au catalogue mais NON calculables depuis l'application, et pourquoi. */
export const NOT_COMPUTED: Readonly<Record<string, string>> = {
  'P-02':
    "Le dénominateur (personnes à qui l'option a été présentée) n'est pas mesurable sans collecter de données avant consentement.",
  'P-10':
    "Le dénominateur (personnes avec opt-in actif) exige un identifiant persistant, exclu par conception ; seul un compteur hebdomadaire d'activations existe.",
  'P-18': "Indicateur déclaratif (enquête) : un clic sur « Appeler » n'est ni un contact ni une consultation.",
  'P-26': "Indicateur opérationnel (incidents) : relève du registre d'incidents, pas des événements de l'application.",
  'IND-10': 'Qualité perçue : nécessite un instrument de satisfaction validé, pas un simple comptage de retours.',
  'P-11': 'Recherche : relève de la phase E (protocole, consentement recherche dédié).',
  'P-12': 'Recherche : relève de la phase E (protocole, consentement recherche dédié).',
  'IND-01': 'Recherche : score validé requis (phase E), aucun score fictif.',
  'IND-02': 'Recherche : score validé requis (phase E), aucun score fictif.',
};

export interface AirtableAggregateDraft {
  'Snapshot ID': string;
  /** Code du KPI (« P-01 ») — résolu vers l'enregistrement lié lors de la synchronisation. */
  'KPI lié': string;
  /** Clés d'événements (« article_opened ») — résolues lors de la synchronisation. */
  'Événement source': string[];
  'Début période': string;
  'Fin période': string;
  Périodicité: Periodicity;
  'Segment agrégé': Segment;
  Numérateur: number | null;
  Dénominateur: number | null;
  'Valeur observée': number | null;
  Unité: string;
  'Statut QA': QaStatus;
  'Seuil confidentialité passé': boolean;
  'Publication autorisée': false;
  Provenance: string;
  'Version méthode': string;
  'Date extraction': string;
  'Notes limitations': string;
}

export interface Period {
  start: string; // AAAA-MM-JJ, inclus
  end: string; // AAAA-MM-JJ, inclus
  periodicity: Periodicity;
}

const DAY_MS = 86_400_000;
const toDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const atMidnight = (day: string) => Date.parse(`${day}T00:00:00Z`);

/** Périodes CLOSES les plus récentes (on ne publie jamais une période en cours). */
export function closedPeriods(periodicity: Periodicity, now: number, count: number): Period[] {
  const today = new Date(toDay(now) + 'T00:00:00Z');
  const periods: Period[] = [];
  if (periodicity === 'Hebdomadaire') {
    const weekday = today.getUTCDay() || 7;
    let end = today.getTime() - weekday * DAY_MS; // dimanche précédent
    for (let i = 0; i < count; i += 1) {
      periods.push({ start: toDay(end - 6 * DAY_MS), end: toDay(end), periodicity });
      end -= 7 * DAY_MS;
    }
    return periods;
  }
  const monthsPer = periodicity === 'Mensuelle' ? 1 : 3;
  let year = today.getUTCFullYear();
  let month = today.getUTCMonth();
  if (monthsPer === 3) month -= month % 3;
  for (let i = 0; i < count; i += 1) {
    const endExclusive = Date.UTC(year, month, 1);
    month -= monthsPer;
    if (month < 0) {
      month += 12;
      year -= 1;
    }
    periods.push({ start: toDay(Date.UTC(year, month, 1)), end: toDay(endExclusive - DAY_MS), periodicity });
  }
  return periods;
}

const LANGUAGE_OF: Record<Exclude<Segment, 'Global'>, string> = { Français: 'fr', Wolof: 'wo' };
const SEGMENT_CODE: Record<Segment, string> = { Global: 'GLOBAL', Français: 'FR', Wolof: 'WO' };
const PERIODICITY_CODE: Record<Periodicity, string> = {
  Hebdomadaire: 'HEBDO',
  Mensuelle: 'MENS',
  Trimestrielle: 'TRIM',
};

/** Seuls les événements du flux « usage » peuvent alimenter un KPI d'usage. */
const usageCounts = (counts: EventCount[]) =>
  counts.filter(
    (c) =>
      Object.prototype.hasOwnProperty.call(EVENT_CATALOGUE, c.event) &&
      EVENT_CATALOGUE[c.event as EventName].stream === 'usage' &&
      Number.isInteger(c.n) &&
      c.n >= 0
  );

const sum = (counts: EventCount[], events: readonly string[], language?: string) =>
  counts
    .filter((c) => events.includes(c.event) && (language === undefined || c.ui_language === language))
    .reduce((total, c) => total + c.n, 0);

const round2 = (value: number) => Math.round(value * 100) / 100;

/**
 * Règle de petits effectifs :
 * - ratio : dénominateur ≥ k, et ni le numérateur ni son complément
 *   (dénominateur − numérateur) ne sont entre 1 et k − 1 ;
 * - comptage : valeur nulle ou ≥ k.
 */
export const passesThreshold = (numerator: number, denominator: number | null, k = MIN_CELL_SIZE) => {
  const small = (value: number) => value > 0 && value < k;
  if (denominator === null) return !small(numerator);
  return denominator >= k && !small(numerator) && !small(denominator - numerator);
};

const sourceEvents = (formula: KpiKind): string[] =>
  formula.kind === 'language_share'
    ? [...formula.events]
    : formula.kind === 'ratio'
      ? [...formula.numerator, ...formula.denominator]
      : [...formula.numerator];

export function computeSnapshots(input: {
  counts: EventCount[];
  period: Period;
  extractedOn: string;
  k?: number;
}): AirtableAggregateDraft[] {
  const counts = usageCounts(input.counts);
  const k = input.k ?? MIN_CELL_SIZE;
  const drafts: AirtableAggregateDraft[] = [];

  for (const def of KPI_DEFINITIONS) {
    if (def.periodicity !== input.period.periodicity) continue;

    const perSegment = def.segments.map((segment) => {
      const language = segment === 'Global' ? undefined : LANGUAGE_OF[segment];
      let numerator: number;
      let denominator: number | null;
      if (def.formula.kind === 'ratio') {
        numerator = sum(counts, def.formula.numerator, language);
        denominator = sum(counts, def.formula.denominator, language);
      } else if (def.formula.kind === 'count') {
        numerator = sum(counts, def.formula.numerator, language);
        denominator = null;
      } else {
        numerator = sum(counts, def.formula.events, def.formula.language);
        denominator = sum(counts, def.formula.events);
      }
      return { segment, numerator, denominator, passes: passesThreshold(numerator, denominator, k) };
    });

    // Suppression complémentaire : si une langue est masquée, l'autre l'est
    // aussi, sinon elle se déduirait par soustraction du total global.
    const global = perSegment.find((s) => s.segment === 'Global');
    const languages = perSegment.filter((s) => s.segment !== 'Global');
    if (!global?.passes || languages.some((s) => !s.passes)) {
      languages.forEach((s) => {
        s.passes = false;
      });
    }

    for (const cell of perSegment) {
      const ratioImpossible =
        cell.denominator !== null && (cell.denominator === 0 || cell.numerator > cell.denominator);
      const publishable = cell.passes && !ratioImpossible;
      const value = !publishable
        ? null
        : cell.denominator === null
          ? cell.numerator
          : round2((100 * cell.numerator) / cell.denominator);

      const notes = [def.limitations];
      if (!cell.passes) {
        notes.push(`Valeurs masquées : effectif sous le seuil de confidentialité (k = ${k}) ou masquage complémentaire.`);
      } else if (ratioImpossible) {
        notes.push('Valeurs masquées : numérateur supérieur au dénominateur ou dénominateur nul sur la période, à recalculer.');
      }

      drafts.push({
        'Snapshot ID': [def.kpi, PERIODICITY_CODE[def.periodicity], input.period.start, SEGMENT_CODE[cell.segment], METHOD_VERSION].join('_'),
        'KPI lié': def.kpi,
        'Événement source': sourceEvents(def.formula),
        'Début période': input.period.start,
        'Fin période': input.period.end,
        Périodicité: def.periodicity,
        'Segment agrégé': cell.segment,
        Numérateur: publishable ? cell.numerator : null,
        Dénominateur: publishable ? cell.denominator : null,
        'Valeur observée': value,
        Unité: def.unit,
        'Statut QA': 'À vérifier',
        'Seuil confidentialité passé': cell.passes,
        'Publication autorisée': false,
        Provenance: PROVENANCE,
        'Version méthode': METHOD_VERSION,
        'Date extraction': input.extractedOn,
        'Notes limitations': notes.join(' '),
      });
    }
  }
  return drafts;
}
