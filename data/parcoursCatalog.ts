// Catalogue des modules « parcours » : sert au hub « Mes parcours » et à la
// tuile recommandée de l'accueil.

export interface ParcoursEntry {
  id: string;
  route: string;
  icon: string;
  fr: string;
  wo: string;
  descFr: string;
  descWo: string;
}

export const PARCOURS_CATALOG: ParcoursEntry[] = [
  {
    id: 'premieres-regles',
    route: '/premieres-regles',
    icon: 'flower-outline',
    fr: 'Mes premières règles',
    wo: 'Sama règles yu jëkk',
    descFr: 'Tout savoir, simplement et sans gêne.',
    descWo: 'Li nga wara xam, ci lu leer te amul gàcce.',
  },
  {
    id: 'regles-douloureuses',
    route: '/parcours-regles-douloureuses',
    icon: 'lightning-bolt-outline',
    fr: 'Règles douloureuses',
    wo: 'Règles yuy metti',
    descFr: 'Endométriose, SMOP : comprendre et se soulager.',
    descWo: 'Endométriose, SMOP : xam te wàññi metit bi.',
  },
  {
    id: 'contraception',
    route: '/parcours-contraception',
    icon: 'shield-check-outline',
    fr: 'Ma contraception',
    wo: 'Sama contraception',
    descFr: 'Choisir sa méthode, gérer un oubli.',
    descWo: 'Tànn sa pexe, xam li ngay def su nga fàttee.',
  },
  {
    id: 'projet-bebe',
    route: '/parcours-projet-bebe',
    icon: 'heart-plus-outline',
    fr: 'Mon projet bébé',
    wo: 'Sama yéene am doom',
    descFr: 'Se préparer et connaître sa période fertile.',
    descWo: 'Waajal te xam sa jamono bu mën a jur.',
  },
  {
    id: 'grossesse',
    route: '/grossesse',
    icon: 'baby-face-outline',
    fr: 'Ma grossesse',
    wo: 'Sama biir',
    descFr: 'Semaine après semaine, et les signes d’alerte.',
    descWo: 'Ayubés ci ayubés, ak màndarga yu jamp yi.',
  },
  {
    id: 'postpartum',
    route: '/parcours-postpartum',
    icon: 'human-female-girl',
    fr: 'Mon post-partum',
    wo: 'Sama ginnaaw wasin',
    descFr: 'Prendre soin de toi après la naissance.',
    descWo: 'Topptoo sa bopp ginnaaw wasin.',
  },
  {
    id: 'menopause',
    route: '/parcours-menopause',
    icon: 'white-balance-sunny',
    fr: 'Mon parcours ménopause',
    wo: 'Sama yoonu ménopause',
    descFr: 'Comprendre, se sentir mieux, savoir quand consulter.',
    descWo: 'Xam li soppiku, gëna dal te xam kañ nga wara seetlu.',
  },
];

/**
 * Parcours mis en avant sur l'accueil selon la situation de vie (déjà passée
 * par le garde-fou d'âge) et la tranche d'âge. null : rien à recommander.
 */
export function recommendedParcours(
  lifeSituation: string | null,
  selectedAge: string | null,
  pregnancyStatus?: string | null
): ParcoursEntry | null {
  const byId = (id: string) => PARCOURS_CATALOG.find((entry) => entry.id === id) ?? null;
  if (selectedAge === '15-17') return byId('premieres-regles');
  if (lifeSituation === 'menopause' || selectedAge === '50+') return byId('menopause');
  if (lifeSituation === 'postpartum' || pregnancyStatus === 'postpartum') return byId('postpartum');
  if (lifeSituation === 'pregnant' || pregnancyStatus === 'pregnant') return byId('grossesse');
  if (lifeSituation === 'trying') return byId('projet-bebe');
  if (lifeSituation === 'contraception') return byId('contraception');
  if (lifeSituation === 'cycles') return byId('regles-douloureuses');
  return null;
}
