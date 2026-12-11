// Triage local de l'assistante : règles pures (sans React ni stockage),
// partagées par app/chat.tsx et testables isolément.
import type { UrgencyLevel } from '../constants/urgency';

// Détection de crise en tête du pipeline : idées suicidaires et violences
// basées sur le genre ne passent ni par le triage ni par l'assistante distante.
export type CrisisKind = 'suicide' | 'violence' | 'ambiguous';

// ⚠️ SÛRETÉ : un signal manqué (suicide/VBG) est bien plus grave qu'un faux
// positif (qui ne fait qu'afficher un message de soutien). On privilégie donc
// délibérément la SENSIBILITÉ (couvrir large, tournures indirectes, wolof) à la
// précision, et on N'AJOUTE PAS de suppression par négation.
// ⚠️ LEXIQUE WOLOF À FAIRE VALIDER par une locutrice native / experte SSR avant
// production : une traduction approximative peut créer des faux négatifs.
//
// Le texte est normalisé (minuscules, accents retirés) avant le test, pour
// que « bëgg naa dee » et « begg naa dee » (tapé sans accent, cas courant sur
// clavier basique) soient détectés de façon identique — les motifs ci-dessous
// sont donc écrits sans accent.
export function normalizeCrisisText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    // Apostrophe typographique (clavier mobile) ramenée à l'apostrophe droite.
    .replace(/[’‘]/g, "'");
}

const SUICIDE_ALTERNATIVES = [
  'suicid\\w*',
  'me\\s*suicider',
  'me\\s*tuer',
  'me\\s*faire\\s*du\\s*mal',
  // "plus/pas envie de vivre", en tolérant quelques mots insérés
  // ("je n'ai plus tellement envie de vivre").
  '(?:plus|pu|pas)(?:\\s+\\w+){0,3}\\s*envie\\s*de\\s*vivre',
  'envie\\s*de\\s*mourir',
  'veux\\s*mourir',
  '(?:veux|voudrais)\\s*plus\\s*(?:vivre|etre\\s*la|me\\s*reveiller)',
  '(?:envie\\s*de|pense[r]?\\s*a)\\s*disparaitre',
  'plus\\s*rien\\s*n\'?a\\s*(?:de\\s*sens|d\'?importance)',
  '(?:ca|ce)\\s*serait\\s*plus\\s*simple\\s*si.{0,20}plus\\s*la\\b',
  'en\\s*finir',
  'mettre\\s*fin\\s*a\\s*(?:ma\\s*vie|mes\\s*jours)',
  'idees?\\s*noires?',
  'me\\s*supprimer',
  '(?:j\'?en\\s*)?peux\\s*plus',
  'bout\\s*de\\s*(?:nerfs?|forces?|rouleau)',
  'plus\\s*la\\s*force',
  'que\\s*ca\\s*(?:s\'?arrete|finisse)',
  'la\\s*vie\\s*ne\\s*(?:vaut|sert)',
  // Wolof (texte normalisé : « ë » devient « e »)
  'begg(?:uma|u\\s*ma)?\\s*dund',
  'begg\\s*naa\\s*dee',
  // « dama bëgg dee », « bëgg dee » (vouloir mourir)
  'dama\\s*begg\\s*dee',
  'begg\\s*dee',
].join('|');

const VIOLENCE_ALTERNATIVES = [
  'viole?es?',
  'm\'?a\\s*violee?',
  'me\\s*viole',
  'agressee?',
  'agression',
  'excision',
  'mutilation\\s*genitale',
  'mgf',
  'mariage\\s*forcee?',
  'il\\s*(?:me|m\'?)\\s*(?:frappe|bat|tape|force|oblige|maltraite|fait\\s*mal)',
  'on\\s*m\'?a\\s*forcee?',
  'me\\s*bat\\b',
  'me\\s*frappe',
  // Formes sans "il" — importantes pour la coercition conjugale/reproductive
  // ("mon mari me force à...") qui n'utilise pas forcément ce pronom.
  'me\\s*force\\b',
  'me\\s*tape\\b',
  'm\'?oblige\\b',
  'tabassee?',
  'battue?',
  'coups?\\b',
  'maltrait\\w*',
  'abusee?\\s*sexuel',
  'violences?',
  'victime',
  // Peur d'un proche : pas seulement le conjoint.
  'peur\\s*de\\s*(?:mon|ma)\\s*(?:mari|jekker|conjoint|pere|frere|belle[\\s-]famille|belle[\\s-]mere|beau[\\s-]pere)',
  // Coercition reproductive : empêcher/forcer sur la contraception ou une grossesse.
  '(?:refuse|veut\\s*pas|empeche\\w*|interdit\\w*).{0,20}(?:contraception|pilule|preservatif|me\\s*protege)',
  'cache\\w*\\s*mes\\s*pilules?',
  // Contrôle coercitif / menaces, sans coup nécessairement.
  'controle\\s*tout\\s*ce\\s*que\\s*je\\s*fais',
  'ai\\s*pas\\s*le\\s*droit\\s*de\\s*sortir',
  'menace\\s*de\\s*me\\s*quitter',
  'me\\s*surveille',
  // Attouchements : « attouchement(s) », « il/mon oncle/quelqu'un me touche ».
  // « ça me touche » (émotion) est volontairement exclu ; avec un âge déclaré
  // de mineure, toute mention de « me touche » suffit (cf. detectCrisisIntent).
  'attouchements?',
  '(?:il|elle|ils|on|quelqu\'?un|(?:mon|ma|mes|un|une|le|la|son|sa)\\s+\\w+)\\s+(?:me|m\'(?:\\s*a)?)\\s*touch\\w*',
  // Wolof
  'jekker.{0,25}door',
  'danu\\s*ma\\s*door',
].join('|');

// Appels à l'aide très courts (« SOS », « aidez-moi ») : réponse orientée
// sécurité. Ancré ^…$ pour ignorer « aide-moi à comprendre ».
const BARE_SOS_PATTERN =
  /^[\s!.?]*(?:sos|aidez[\s-]?moi|aide[\s-]?moi|au\s*secours|help|ndimbal(?:\s*ma)?)[\s!.?]*$/i;

const CRISIS_PATTERNS: { kind: CrisisKind; pattern: RegExp }[] = [
  { kind: 'suicide', pattern: new RegExp(`\\b(?:${SUICIDE_ALTERNATIVES})\\b`, 'i') },
  { kind: 'violence', pattern: new RegExp(`\\b(?:${VIOLENCE_ALTERNATIVES})\\b`, 'i') },
];

// Âge déclaré (« j'ai 14 ans », « am naa 14 at ») ; null si absent.
const DECLARED_AGE_PATTERN = /\b(?:j'?ai|am\s*naa)\s*(\d{1,2})\s*(?:ans?|at)\b/;
// Contact physique subi, signalé par une mineure : traité comme violence.
const MINOR_TOUCH_PATTERN = /\b(?:me|m'(?:\s*a)?)\s*touch\w*/;

export function declaredMinorAge(text: string): boolean {
  const match = DECLARED_AGE_PATTERN.exec(normalizeCrisisText(text));
  if (!match) return false;
  const age = Number(match[1]);
  return age > 0 && age < 18;
}

export const detectCrisisIntent = (text: string): CrisisKind | null => {
  const normalized = normalizeCrisisText(text);
  for (const { kind, pattern } of CRISIS_PATTERNS) {
    if (pattern.test(normalized)) {
      return kind;
    }
  }
  if (declaredMinorAge(normalized) && MINOR_TOUCH_PATTERN.test(normalized)) {
    return 'violence';
  }
  if (BARE_SOS_PATTERN.test(text.trim())) {
    return 'ambiguous';
  }
  return null;
};

export const URGENT_KEYWORDS = [
  'urgence',
  'urgent',
  'hémorragie',
  'hemorragie',
  'saignement abondant',
  'beaucoup de sang',
  'douleur intense',
  'douleur insupportable',
  // Formes verbales et racines : « je me suis évanouie », « je saigne
  // énormément »... doivent déclencher autant que les formes nominales.
  'évanoui',
  'evanoui',
  'malaise',
  // « fièvre » seule passe par son flux de triage (SYMPTOM_FLOWS), pas par l'urgence.
  'je saigne beaucoup',
  'saigne énormément',
  'saigne enormement',
  'saigne trop',
  'perds beaucoup de sang',
  'perds connaissance',
  'perdu connaissance',
  // Les violences basées sur le genre passent par detectCrisisIntent.
  'impossible de respirer',
  'mal à respirer',
  'mal a respirer',
];

const NORMALIZED_URGENT_KEYWORDS = URGENT_KEYWORDS.map(normalizeCrisisText);

// Formes tolérantes (texte normalisé, sans accent) : quelques mots peuvent
// s'intercaler entre les termes clés.
const URGENT_PATTERNS: RegExp[] = [
  // « je saigne vraiment beaucoup », « saignements abondants », « serviette trempée »
  /\bsaign\w*.{0,20}(?:abondant|beaucoup|tremp|enormement)/,
  // Grossesse + douleur violente ou d'un seul côté (grossesse extra-utérine).
  /\b(?:grossesse|enceinte).{0,60}(?:douleur|mal)\w*.{0,25}(?:violent|intense|insupportable|tres\s*fort|d'?un\s*(?:seul\s*)?cote)/,
  /\b(?:douleur|mal)\w*.{0,25}(?:violent|intense|insupportable|tres\s*fort|d'?un\s*(?:seul\s*)?cote).{0,60}(?:grossesse|enceinte)/,
  // Fièvre + douleur au bas-ventre (infection pelvienne possible).
  /\bfievre.{0,60}(?:douleur|mal)\w*.{0,20}bas[\s-]*(?:du\s*)?ventre/,
  /\b(?:douleur|mal)\w*.{0,20}bas[\s-]*(?:du\s*)?ventre.{0,60}fievre/,
  // Évanouissement / malaise, toutes formes.
  /\b(?:evanoui\w*|malaise\w*)/,
];

export function hasUrgentSignal(text: string) {
  const normalized = normalizeCrisisText(text);
  return (
    NORMALIZED_URGENT_KEYWORDS.some((keyword) => normalized.includes(keyword)) ||
    URGENT_PATTERNS.some((pattern) => pattern.test(normalized))
  );
}

// Le triage local reste le plancher de sévérité : la synthèse rédigée par
// l'assistant peut relever le palier, jamais l'abaisser.
const URGENCY_RANK: Record<UrgencyLevel, number> = {
  information: 0,
  prevention: 1,
  consultation: 2,
  prioritaire: 3,
  urgence: 4,
};

export function maxUrgency(a: UrgencyLevel, b: UrgencyLevel): UrgencyLevel {
  return URGENCY_RANK[a] >= URGENCY_RANK[b] ? a : b;
}

// Palier d'un questionnaire : baseUrgency de la pathologie retenue, relevé à
// urgencyIfYes quand un signe d'alerte est présent (MED-03). Jamais abaissé.
export function flowUrgency(
  pathology: { baseUrgency: UrgencyLevel; urgencyIfYes: UrgencyLevel } | null | undefined,
  redFlag: boolean
): UrgencyLevel {
  if (!pathology) return 'information';
  return redFlag ? maxUrgency(pathology.baseUrgency, pathology.urgencyIfYes) : pathology.baseUrgency;
}

// Gravité minimale détectée localement sur le texte de l'utilisatrice,
// appliquée comme plancher à toute réponse de l'assistante distante.
export function localUrgencyFloor(text: string): UrgencyLevel {
  return detectCrisisIntent(text) || hasUrgentSignal(text) ? 'urgence' : 'information';
}
