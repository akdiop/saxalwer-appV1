import type { LifeSituation } from '../context/appcontext';

const BASE_ACCENTS: Record<string, string> = {
  beige: '#F5F1E6',
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  gold: '#D4AF37',
  green2: '#2D4B42',
};

export interface SituationTheme {
  accent: string;
  greeting: { fr: string; wo: string };
  subgreeting: { fr: string; wo: string };
  heroBadge: { fr: string; wo: string };
}

const SITUATION_THEMES: Partial<Record<LifeSituation, SituationTheme>> = {
  pregnant: {
    accent: BASE_ACCENTS.copper,
    greeting: { fr: 'Bienvenue,', wo: 'Dalal ak jàmm,' },
    subgreeting: {
      fr: 'Ton corps vit quelque chose de précieux. On est là.',
      wo: 'Sa yaram mi ngi dund lu am njariñ lool. Nu ngi fi.',
    },
    heroBadge: { fr: 'Grossesse', wo: 'Ëmb' },
  },
  trying: {
    accent: BASE_ACCENTS.terracotta,
    greeting: { fr: 'Bonjour,', wo: 'Asalaa maalekum,' },
    subgreeting: {
      fr: 'Chaque cycle est une nouvelle chance. Prenons soin de toi.',
      wo: 'Weer wu nekk ab jot bu bees la. Nan toppatoo sa bopp.',
    },
    heroBadge: { fr: 'Projet bébé', wo: 'Bëgg a am doom' },
  },
  postpartum: {
    accent: BASE_ACCENTS.gold,
    greeting: { fr: 'Bonjour,', wo: 'Asalaa maalekum,' },
    subgreeting: {
      fr: 'Le post-partum est une renaissance. Douceur avant tout.',
      wo: 'Ginnaaw wasin, mel na ni juddu bu bees. Lewet moo jiitu.',
    },
    heroBadge: { fr: 'Post-partum', wo: 'Ginnaaw wasin' },
  },
  menopause: {
    accent: BASE_ACCENTS.cocoa,
    greeting: { fr: 'Bonjour,', wo: 'Asalaa maalekum,' },
    subgreeting: {
      fr: 'Cette transition est une sagesse. Honorons-la ensemble.',
      wo: 'Jàll bii xam-xam la. Nan ko teral ànd.',
    },
    heroBadge: { fr: 'Plénitude', wo: 'Mat' },
  },
  cycles: {
    accent: BASE_ACCENTS.deepGreen,
    greeting: { fr: 'Bonjour,', wo: 'Asalaa maalekum,' },
    subgreeting: {
      fr: 'Écoute ton corps. Chaque cycle te parle.',
      wo: 'Déglul sa yaram. Weer wu nekk am na lu mu lay wax.',
    },
    heroBadge: { fr: 'Mon cycle', wo: 'Sama cycle' },
  },
  contraception: {
    accent: BASE_ACCENTS.green2,
    greeting: { fr: 'Bonjour,', wo: 'Asalaa maalekum,' },
    subgreeting: {
      fr: 'Ton corps, tes choix. On t\'accompagne à chaque étape.',
      wo: 'Sa yaram, sa tànn. Nu ngi ànd ak yaw ci tappaat bu nekk.',
    },
    heroBadge: { fr: 'Contraception', wo: 'Contraception' },
  },
  curious: {
    accent: BASE_ACCENTS.terracotta,
    greeting: { fr: 'Bienvenue,', wo: 'Dalal ak jàmm,' },
    subgreeting: {
      fr: 'Explore librement. Toutes les questions sont bienvenues.',
      wo: 'Xoolal ci sa coobare. Laaj bu nekk dalal nañu ko.',
    },
    heroBadge: { fr: 'Découverte', wo: 'Feeñal' },
  },
  general: {
    accent: BASE_ACCENTS.deepGreen,
    greeting: { fr: 'Bonjour,', wo: 'Asalaa maalekum,' },
    subgreeting: {
      fr: 'Cet espace est tien. Explore à ton rythme.',
      wo: 'Bérab bii sa bos la. Xoolal ci sa ndànk.',
    },
    heroBadge: { fr: 'Bien-être', wo: 'Dund gu dal' },
  },
};

// Certaines situations (ménopause) ne sont plausibles qu'à partir d'un
// certain âge. Si l'âge choisi contredit la situation enregistrée (ex:
// ménopause à 25-34 ans, possible via un choix explicite plus flexible dans
// l'onboarding), on retombe sur le thème général plutôt que d'afficher un
// message qui ne correspond pas du tout à la tranche d'âge de la personne.
const MIN_PLAUSIBLE_AGE: Partial<Record<LifeSituation, string[]>> = {
  menopause: ['15-17', '18-24', '25-34'],
};

export function getSituationTheme(
  lifeSituation: LifeSituation | null,
  selectedAge: string | null,
): SituationTheme | null {
  if (!lifeSituation) return null;
  if (selectedAge && MIN_PLAUSIBLE_AGE[lifeSituation]?.includes(selectedAge)) {
    return SITUATION_THEMES.general ?? null;
  }
  return SITUATION_THEMES[lifeSituation] ?? null;
}
