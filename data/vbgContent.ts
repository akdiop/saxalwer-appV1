export interface SupportArticle {
  id: string;
  category: 'VBG' | 'Psychologique' | 'Ressources';
  categoryWo?: string;
  title: string;
  titleWo?: string;
  summary: string;
  summaryWo?: string;
  content: string;
  contentWo?: string;
  disclaimer: string;
  disclaimerWo?: string;
  audioPlanned: boolean;
  sensitivity: 'ouvert' | 'sensible';
}

export interface VbgEmergency {
  intro: string;
  introWo?: string;
  numbers: {
    tel: string;
    label: string;
    labelWo?: string;
  }[];
  note: string;
  noteWo?: string;
}

export const VBG_EMERGENCY: VbgEmergency = {
  intro:
    'Si tu es en danger immédiat ou victime de violence, contacte rapidement les autorités ou l\'une de ces structures d\'urgence.',
  introWo:
    'Su fekkee nga nekk ci jamp léegi léegi walla dañu la metital, wooal gaaw ay autorité walla benn ci structure yu jamp yii.',
  numbers: [
    {
      tel: '17',
      label: 'Police',
      labelWo: 'Police',
    },
    {
      tel: '18',
      label: 'Pompiers',
      labelWo: 'Sapëur-pompier',
    },
    {
      tel: '1515',
      label: 'SAMU',
      labelWo: 'SAMU',
    },
    {
      // Allô 116 (Centre Ginddi, ministère de la Famille) : enfants en danger,
      // écoute et orientation des victimes de violences (« Wallu Allo 116 »).
      tel: '116',
      label: 'Allô 116 (violences)',
      labelWo: 'Allô 116 (fitna)',
    },
    {
      tel: '123',
      label: 'Gendarmerie',
      labelWo: 'Gendarmerie',
    },
  ],
  note: 'Tous les appels sont confidentiels. Tu peux aussi te rendre aux urgences de l\'hôpital le plus proche.',
  noteWo:
    'Woote yépp dañuy nekk ci sutura. Mën nga itam dem ci urgence bu lopitaan bu gën a jege.',
};

export const SUPPORT_ARTICLES: SupportArticle[] = [
  {
    id: 'vbg-1',
    category: 'VBG',
    categoryWo: 'VBG',
    title: 'Reconnaître les violences dans une relation',
    titleWo: 'Xàmmi lu bon ci demb',
    summary: 'Les différentes formes de violence dans les relations, comment les reconnaître.',
    summaryWo: 'Xeet yu bon yi mën a am ci demb, ak nan ñuy leen xàmmi.',
    content:
      'Les violences dans les relations peuvent prendre plusieurs formes : physiques, émotionnelles, sexuelles ou économiques. Si tu reconnais des comportements abusifs dans ta relation, tu n\'es pas seule et de l\'aide est disponible.',
    contentWo:
      'Lu bon ci demb mën na am ay xeet yu bare : ci yaram, ci xol, ci jaboot walla ci xaalis. Su gis nga jëf yu bon ci sa demb, doo ci sa bopp te ndimbal am na.',
    disclaimer:
      'Si tu es en situation de danger, contacte les autorités ou une professionnelle immédiatement.',
    disclaimerWo:
      'Su fekkee nga nekk ci jamp, wooal ay autorité walla benn doktoor bu gaaw.',
    audioPlanned: false,
    sensitivity: 'sensible',
  },
  {
    id: 'vbg-2',
    category: 'VBG',
    categoryWo: 'VBG',
    title: 'Comment obtenir de l\'aide',
    titleWo: 'Nan ñuy am ndimbal',
    summary: 'Les ressources et professionnelles qui peuvent t\'aider en cas de violence.',
    summaryWo: 'Xibaar ak doktoor yi mën a la dimbali su am lu bon.',
    content:
      'Plusieurs ressources sont disponibles : psychologues spécialisés, structures d\'accueil, lignes d\'écoute confidentielles. N\'hésite pas à parler à quelqu\'un de confiance.',
    contentWo:
      'Xibaar yu bare am nañu : sikoloog yu xam-xam, structure yu déggloo, limu telefon yu sutura. Bul woon xel ci wax ak kenn ku nga wóolu.',
    disclaimer:
      'Toute information partagée est confidentielle. SaxalWér respecte absolument ta vie privée.',
    disclaimerWo:
      'Xibaar bu ne nga séddoo dafay nekk ci sutura. SaxalWér dafay teral sa bopp bu wóor.',
    audioPlanned: true,
    sensitivity: 'sensible',
  },
  {
    id: 'psy-1',
    category: 'Psychologique',
    categoryWo: 'Xel',
    title: 'Gestion du stress et de l\'anxiété',
    titleWo: 'Topp sa stress ak sa xel',
    summary: 'Des techniques simples pour mieux gérer le stress au quotidien.',
    summaryWo: 'Jumtukaay yu woyof ngir gën a topp sa stress bés-bu-nekk.',
    content:
      'La respiration profonde, la méditation et l\'activité physique peuvent aider à réduire le stress. Prends soin de toi et accorde-toi des moments de détente.',
    contentWo:
      'Noppalu bu xóot, méditation ak jëf yu yaram mën nañu la dimbali ngir wàññi stress bi. Topp sa bopp te jox sa bopp waxtu ngir noppalu.',
    disclaimer: 'Ces conseils ne remplacent pas une consultation professionnelle si tu en as besoin.',
    disclaimerWo: 'Digal yii wuutewuñu benn consultation ak doktoor su ko soxlaa.',
    audioPlanned: false,
    sensitivity: 'ouvert',
  },
  {
    id: 'ressource-1',
    category: 'Ressources',
    categoryWo: 'Xibaar',
    title: 'Ressources en ligne pour la santé reproductive',
    titleWo: 'Xibaar ci internet ngir wér-gu-doom',
    summary: 'Des outils et informations pour comprendre ta santé reproductive.',
    summaryWo: 'Jumtukaay ak xibaar ngir xam sa wér-gu-doom.',
    content:
      'Consulte des professionnelles de santé, lis des articles fiables, ou utilise des applications de suivi de cycle pour mieux comprendre ton corps.',
    contentWo:
      'Dem ci doktoor, jàng xibaar yu wóor, walla jëfandikoo app yu wottu weer ngir gën a xam sa yaram.',
    disclaimer:
      'Les informations ici sont éducatives. Consulte une professionnelle pour un diagnostic ou traitement.',
    disclaimerWo:
      'Xibaar yii ngir jàng rekk lañu. Dem ci doktoor ngir benn diagnostic walla faju.',
    audioPlanned: false,
    sensitivity: 'ouvert',
  },
];
