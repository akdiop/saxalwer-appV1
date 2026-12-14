/**
 * Campagnes de sensibilisation affichées en bannière sur l'accueil pendant
 * leur période (mois de l'appareil, 1 = janvier). Ajouter une campagne ici
 * suffit : la bannière apparaît et disparaît d'elle-même.
 */
export interface AwarenessCampaign {
  id: string;
  /** Mois d'affichage (1-12). */
  month: number;
  title: { fr: string; wo: string };
  text: { fr: string; wo: string };
  cta: { fr: string; wo: string; route: string };
  secondary?: { fr: string; wo: string; route: string };
  theme: { background: string; accent: string; text: string };
  icon: 'ribbon';
}

export const AWARENESS_CAMPAIGNS: readonly AwarenessCampaign[] = [
  {
    id: 'octobre-rose',
    month: 10,
    title: { fr: 'Octobre rose', wo: 'Octobre rose' },
    text: {
      fr: "Un mois pour parler du cancer du sein. Détecté tôt, il se soigne beaucoup mieux : apprends l'autopalpation et parles-en autour de toi.",
      wo: 'Weer ngir wax ci cancer sein. Bu ñu ko gisee ci teel, dañu koy gën a faj : jàngal autopalpation te wax ci ak say mbokk.',
    },
    cta: { fr: "Apprendre l'autopalpation", wo: 'Jàng autopalpation', route: '/bibliotheque/245' },
    secondary: { fr: 'Femmes noires : un risque différent', wo: 'Jigéen ñu ñuul : risque bu wuute', route: '/bibliotheque/240' },
    theme: { background: '#FCE8EE', accent: '#C2185B', text: '#6D1235' },
    icon: 'ribbon',
  },
];

export function activeCampaign(date: Date = new Date()): AwarenessCampaign | null {
  const month = date.getMonth() + 1;
  return AWARENESS_CAMPAIGNS.find((c) => c.month === month) ?? null;
}
