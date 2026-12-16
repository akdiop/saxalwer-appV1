/**
 * Signal d'urgence déterministe (avant toute assistante distante) : affiche
 * les numéros d'urgence. Logique pure, testée par Jest.
 */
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

// Wolof, comparé au texte sans accents (« tuuru deret », « mënuma noyyi »).
// Mots entiers pour éviter « xem » dans « exemple ». À faire valider par le
// spécialiste wolof et l'équipe santé : un faux positif ne fait qu'afficher
// les numéros d'urgence, un oubli laisse passer une urgence.
const URGENT_WOLOF_PATTERN =
  /\b(?:tuuru\s+deret|deret\s+(?:bu|lu)\s+bare+|dafa\s+xem|dama\s+xem|xem\s+na+|menuma\s+noyyi|mennuma\s+noyyi)\b/;

// Sans accents des deux côtés : « hemorragie », « evanouie » et « mal a
// respirer » tapés sans accents déclenchent comme leurs formes accentuées.
const stripAccents = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const URGENT_KEYWORDS_PLAIN = URGENT_KEYWORDS.map(stripAccents);

export function hasUrgentSignal(text: string) {
  const plain = stripAccents(text);
  return (
    URGENT_KEYWORDS_PLAIN.some((keyword) => plain.includes(keyword)) ||
    URGENT_WOLOF_PATTERN.test(plain)
  );
}
