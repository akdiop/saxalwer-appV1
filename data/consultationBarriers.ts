import type { BarrierId, ConsultationFeeling } from '../utils/consultationJournal';

// Textes wolof à faire relire par une locutrice native, comme le reste du
// contenu wolof de l'application.

export interface BarrierInfo {
  id: BarrierId;
  icon: string;
  fr: string;
  wo: string;
  helpFr: string;
  helpWo: string;
  route?: string;
  routeFr?: string;
  routeWo?: string;
}

export const BARRIERS: BarrierInfo[] = [
  {
    id: 'cost',
    icon: 'cash',
    fr: 'Le coût',
    wo: 'Njëg gi',
    helpFr:
      "Dans les structures publiques, le planning familial et les consultations prénatales sont souvent subventionnés. Le répertoire indique le type de chaque structure ; tu peux aussi demander le tarif par téléphone avant d'y aller.",
    helpWo:
      'Ci structures publiques yi, planning familial ak consultations prénatales yi dañuy faral di wàññi njëg gi. Répertoire bi dina la won fan la structure bu nekk bokk ; mën nga laaj njëg gi ci téléphone bala ngay dem.',
    route: '/carte',
    routeFr: 'Voir les centres',
    routeWo: 'Xool centres yi',
  },
  {
    id: 'distance',
    icon: 'map-marker-distance',
    fr: 'La distance ou le transport',
    wo: 'Fu sore walla transport',
    helpFr: 'La carte peut t’aider à repérer le centre le plus proche de chez toi, ou d’un endroit où tu passes déjà.',
    helpWo: 'Carte bi mën na la dimbali nga gis centre bi gën a jege sa kër, walla fu ngay faral di jaar.',
    route: '/carte',
    routeFr: 'Ouvrir la carte',
    routeWo: 'Ubbi carte bi',
  },
  {
    id: 'time',
    icon: 'clock-outline',
    fr: 'Le manque de temps',
    wo: 'Amuma jot',
    helpFr:
      'Préparer tes questions à l’avance rend la consultation plus courte et plus utile. Tu peux aussi demander les horaires où il y a le moins d’attente.',
    helpWo:
      'Waajal say laaj bala ngay dem dina tax consultation bi gaaw te am njariñ. Mën nga laaj itam waxtu yi ñu gën a néew.',
    route: '/ressources',
    routeFr: 'Préparer ma consultation',
    routeWo: 'Waajal sama consultation',
  },
  {
    id: 'fear_exam',
    icon: 'emoticon-confused-outline',
    fr: "La peur de l'examen",
    wo: 'Ragal examen bi',
    helpFr:
      "Tu peux demander à la professionnelle de t'expliquer chaque geste avant de le faire, venir accompagnée, et dire stop à tout moment. Ton accord compte.",
    helpWo:
      'Mën nga laaj professionnelle bi mu leeral la lépp bala muy def dara, ñëw ak ku la àndal, te wax « taxawal » saa su la neexee. Sa nangu am na solo.',
  },
  {
    id: 'shame',
    icon: 'eye-off-outline',
    fr: 'La gêne ou la honte',
    wo: 'Rus walla gàcce',
    helpFr:
      "Les professionnelles de santé entendent ces questions tous les jours. Si c'est difficile à dire, écris ta question à l'avance et montre-la.",
    helpWo:
      'Professionnelles santé yi dañuy dégg laaj yii bés bu nekk. Su la metee wax ko, bindal sa laaj bala ngay dem te won ko leen.',
    route: '/ressources',
    routeFr: 'Écrire mes questions',
    routeWo: 'Bind say laaj',
  },
  {
    id: 'family',
    icon: 'account-group-outline',
    fr: "Ce que va penser l'entourage",
    wo: 'Li sama mbokk yi di xalaat',
    helpFr:
      "Ce que tu notes ici reste sur ton téléphone, chiffré et protégé par le verrou de l'application. Une Bajenu Gox peut aussi t'accompagner en toute discrétion.",
    helpWo:
      'Li ngay bind fii dafay des ci sa téléphone, nëbbu te verrou app bi aar ko. Benn Bajenu Gox mën na la àndal itam ci sutura.',
    route: '/bajenu-gox',
    routeFr: 'Découvrir les Bajenu Gox',
    routeWo: 'Xam Bajenu Gox yi',
  },
  {
    id: 'partner',
    icon: 'account-alert-outline',
    fr: "Quelqu'un m'en empêche",
    wo: 'Am na ku ma ko tere',
    helpFr:
      "Personne n'a le droit de t'empêcher de te soigner. Si quelqu'un te contrôle ou te fait peur, tu peux en parler en toute confidentialité.",
    helpWo:
      'Kenn amul sañ-sañ tere la nga fajoo. Su am ku lay noote walla mu tiital la, mën nga ko wax ci sutura.',
    route: '/soutien',
    routeFr: 'Soutien et écoute',
    routeWo: 'Ndimbal ak déglu',
  },
  {
    id: 'trust',
    icon: 'shield-account-outline',
    fr: 'Je ne fais pas confiance aux soignants',
    wo: 'Gëmuma ñiy faj',
    helpFr:
      'Le répertoire signale les professionnelles dont l’identité a été vérifiée auprès de l’Ordre des médecins. Tu peux aussi choisir de consulter une femme.',
    helpWo:
      'Répertoire bi dina wone professionnelles yi ñu seetlu seen identité ci Ordre des médecins. Mën nga tànn itam nga dem ci jigéen.',
    route: '/medecins',
    routeFr: 'Voir le répertoire',
    routeWo: 'Xool répertoire bi',
  },
  {
    id: 'language',
    icon: 'translate',
    fr: 'La langue',
    wo: 'Làkk wi',
    helpFr:
      'Tu as le droit de demander que la consultation se passe en wolof ou de venir avec quelqu’un qui traduit. SaxalWér peut aussi te lire ses contenus à voix haute.',
    helpWo:
      'Am nga sañ-sañ laaj ñu def consultation bi ci wolof walla ñëw ak ku lay tekki. SaxalWér mën na la jàngal ay jukkiam ci kaw itam.',
  },
  {
    id: 'not_serious',
    icon: 'help-circle-outline',
    fr: "Je pense que ce n'est pas grave",
    wo: 'Defe naa ne du dara',
    helpFr:
      "C'est peut-être le cas. Mais si les signes durent, reviennent ou t'inquiètent, en parler reste utile. L'assistante peut t'aider à faire le point.",
    helpWo:
      'Mën na am. Waaye su màndarga yi yàggee, dellusi walla ñu jaaxal la, wax ko am na njariñ. Assistante bi mën na la dimbali nga xool ko bu baax.',
    route: '/chat',
    routeFr: "Parler à l'assistante",
    routeWo: 'Waxtaan ak assistante bi',
  },
  {
    id: 'childcare',
    icon: 'baby-face-outline',
    fr: 'La garde des enfants',
    wo: 'Kuy topptoo xale yi',
    helpFr:
      'Tu peux demander à l’avance si tu peux venir avec ton enfant, et à quelle heure il y a le moins d’attente.',
    helpWo:
      'Mën nga laaj bala ngay dem ndax mën nga ñëw ak sa doom, ak ban waxtu la ñu gën a néew.',
  },
  {
    id: 'other',
    icon: 'dots-horizontal',
    fr: 'Autre chose',
    wo: 'Leneen',
    helpFr: 'Tu peux l’écrire avec tes mots ci-dessous. Le nommer est déjà un premier pas.',
    helpWo: 'Mën nga ko bind ak say baat ci suuf. Tudd ko, loolu moo di jëmm bu jëkk.',
  },
];

export const getBarrier = (id: BarrierId): BarrierInfo => BARRIERS.find((b) => b.id === id) ?? BARRIERS[BARRIERS.length - 1];

export interface SmallStep {
  id: string;
  icon: string;
  fr: string;
  wo: string;
  route: string;
}

// Petites étapes pour celles qui ne sont pas prêtes : aucune n'engage à
// prendre rendez-vous.
export const SMALL_STEPS: SmallStep[] = [
  { id: 'learn', icon: 'book-open-variant', fr: 'Me renseigner sur ce qui m’inquiète', wo: 'Xam lu ma jaaxal', route: '/bibliotheque' },
  { id: 'questions', icon: 'comment-question-outline', fr: 'Noter mes questions, sans engagement', wo: 'Bind say laaj, te dara warlu ma', route: '/ressources' },
  { id: 'talk', icon: 'account-heart-outline', fr: 'En parler à une personne de confiance', wo: 'Wax ko ak ku ma wóolu', route: '/bajenu-gox' },
  { id: 'locate', icon: 'map-search-outline', fr: 'Repérer un centre, juste pour savoir', wo: 'Seet benn centre, ngir xam rekk', route: '/carte' },
];

export const FEELING_LABELS: Record<ConsultationFeeling, { fr: string; wo: string; icon: string }> = {
  reassured: { fr: 'Rassurée', wo: 'Dal naa', icon: 'emoticon-happy-outline' },
  neutral: { fr: 'Ni l’un ni l’autre', wo: 'Diggante', icon: 'emoticon-neutral-outline' },
  worried: { fr: 'Inquiète', wo: 'Jaaxle naa', icon: 'emoticon-sad-outline' },
  confused: { fr: 'Je n’ai pas tout compris', wo: 'Xamuma lépp', icon: 'emoticon-confused-outline' },
};
