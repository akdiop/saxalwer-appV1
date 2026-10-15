/**
 * Mode discret « partout » (components/DiscreteScreenGuard) : les écrans au contenu intime qui n'ont pas leur
 * propre masquage (cycle, grossesse, journal… floutent déjà leurs cartes)
 * sont recouverts d'un voile neutre. Un appui sur « Afficher » le lève pour
 * cet écran seulement ; il revient au changement d'écran.
 *
 * Volontairement exclus : urgence et carte (accès rapide en cas de besoin),
 * accueil et écrans qui gèrent déjà le mode discret eux-mêmes.
 */
export const DISCREET_GUARDED_ROUTES = new Set([
  'article',
  'bibliotheque/[id]',
  'audio',
  'etape',
  'fiches-educatives',
  'glossaire',
  'mes-fiches',
  'mes-parcours',
  'parcours',
  'parcours-contraception',
  'parcours-menopause',
  'parcours-postpartum',
  'parcours-projet-bebe',
  'parcours-regles-douloureuses',
  'premieres-regles',
  'orientation',
  'orientation-sensible',
  'pas-seule',
  'reseau-confiance',
  'profil',
  'profil-numerique',
  'mon-contexte',
  'objectifs',
]);

export function isDiscreetGuarded(segments: string[]): boolean {
  const [first, second] = segments;
  if (!first) return false;
  if (first === 'bibliotheque') return second === '[id]';
  return DISCREET_GUARDED_ROUTES.has(first);
}
