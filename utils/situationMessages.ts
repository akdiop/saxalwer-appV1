import type { LifeSituation } from '../context/appcontext';

export interface ContextualMessage {
  show: boolean;
  type: 'support' | 'reassurance' | 'info';
  message: string;
}

interface MessageDef {
  fr: string;
  wo: string;
  type: 'support' | 'reassurance' | 'info';
}

const SITUATION_MESSAGES: Partial<Record<LifeSituation, MessageDef>> = {
  'prefer-not-say': {
    type: 'reassurance',
    fr: 'Tu n\'as pas à tout partager. Cet espace respecte ta vie privée à chaque étape.',
    wo: 'War ngoo wax lépp. Bérab bii dafay teral sa sutura ci tappaat bu nekk.',
  },
  pregnant: {
    type: 'support',
    fr: 'Ton corps fait un travail incroyable. Prends soin de toi et de toi seule en premier.',
    wo: 'Sa yaram mi ngi def liggéey bu doy waar. Toppatool sa bopp, yaw ci sa bopp, ci kanam.',
  },
  postpartum: {
    type: 'support',
    fr: 'Après l\'accouchement, ton corps mérite toute ta douceur. Tu ne traverses pas ça seule.',
    wo: 'Ginnaaw wasin, sa yaram yeyoo na lewet gu mat. Doo ko jàll sa kenn.',
  },
  trying: {
    type: 'reassurance',
    fr: 'Chaque cycle est une opportunité. Prends le temps qu\'il faut — il n\'y a pas d\'urgence.',
    wo: 'Weer wu nekk ab jot la. Jël diir bi nga soxla — amul lu jamp.',
  },
  menopause: {
    type: 'support',
    fr: 'La ménopause est une transition, pas une fin. Cette sagesse est la tienne.',
    wo: 'Ménopause jàll la, du jeex. Xam-xam bii yaw la bokk.',
  },
};

const AGE_MESSAGES: Partial<Record<string, MessageDef>> = {
  '15-17': {
    type: 'reassurance',
    fr: 'Tes questions sont normales et importantes. Cet espace est fait pour toi, en toute sécurité.',
    wo: 'Say laaj ni mu ware lañu te am nañu solo. Bérab bii ngir yaw lañu ko defar, ci kaaraange gu mat.',
  },
  '50+': {
    type: 'reassurance',
    fr: 'Ton bien-être à cette étape de vie mérite toute l\'attention. Tu comptes.',
    wo: 'Sa dund gu dal ci tappaatu dund bii yeyoo na toppatoo gu mat. Am nga solo.',
  },
};

// Une situation "ménopause" enregistrée pour un âge où ce n'est pas
// plausible (choix explicite plus flexible dans l'onboarding, ou ancien
// profil) ne doit pas afficher un message de ménopause à une personne de
// 25-34 ans : on ignore la situation dans ce cas et on retombe sur le
// message lié à l'âge, s'il y en a un.
const IMPLAUSIBLE_AGES: Partial<Record<LifeSituation, string[]>> = {
  menopause: ['15-17', '18-24', '25-34'],
};

export function getContextualMessage(
  selectedAge: string | null,
  lifeSituation: LifeSituation | null,
  language: string,
): ContextualMessage | null {
  const wo = language === 'wo';

  const situationIsPlausible =
    !lifeSituation || !selectedAge || !IMPLAUSIBLE_AGES[lifeSituation]?.includes(selectedAge);

  const def =
    (situationIsPlausible && lifeSituation && SITUATION_MESSAGES[lifeSituation]) ||
    (selectedAge && AGE_MESSAGES[selectedAge]);

  if (!def) return null;

  return {
    show: true,
    type: def.type,
    message: wo ? def.wo : def.fr,
  };
}
