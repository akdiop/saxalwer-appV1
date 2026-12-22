export const COMMUNITY_COLORS = {
  deepGreen: '#0F3D2E',
  green2: '#1A3C34',
  sand: '#E8DCC8',
  beige: '#F5F1E6',
  copper: '#C26A3D',
  terracotta: '#B87050',
  cacao: '#4A2F27',
  warmWhite: '#FDFAF5',
  gold: '#D4AF37',
};

export type CommunityLanguage = 'fr' | 'wo';

export type CommunityMessage = {
  id: string;
  roomId: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: number;
  isAnonymous: boolean;
  /** Renseigné par le serveur : message de l'utilisatrice courante. */
  isOwn?: boolean;
  /**
   * Modération côté serveur : 'pending' = en attente de validation, visible
   * de l'autrice seule (salon ados, contact détecté ou message signalé).
   */
  moderation?: 'pending' | 'approved';
  syncStatus?: 'synced' | 'pending' | 'local-only';
};

/**
 * Public d'un salon. Les 15-17 ans n'accèdent qu'aux salons 'teen', les
 * adultes qu'aux salons 'adult' (même règle côté serveur, migration
 * 20261211090000).
 */
export type CommunityAudience = 'adult' | 'teen';

/**
 * Accès d'une utilisatrice : son public, ou 'none' (tranche d'âge non
 * déclarée : aucun salon tant qu'elle ne l'a pas indiquée) ou 'banned'
 * (compte banni par la modération : aucun salon) ou 'locked' (compte
 * enregistré adulte qui a ensuite demandé les salons 15-17 ans : aucun salon,
 * voir 20261221140000_community_minor_protection.sql).
 */
export type CommunityAccess = CommunityAudience | 'none' | 'banned' | 'locked';

const ADULT_AGE_RANGES = new Set(['18-24', '25-34', '35-49', '50+']);

export const communityAudienceForAge = (ageRange: string | null | undefined): CommunityAccess => {
  if (ageRange && ADULT_AGE_RANGES.has(ageRange)) {
    return 'adult';
  }
  return ageRange === '15-17' ? 'teen' : 'none';
};

export type CommunityRoom = {
  id: string;
  titleFr: string;
  titleWo: string;
  descFr: string;
  descWo: string;
  iconName:
    | 'heart'
    | 'shield-checkmark'
    | 'sparkles'
    | 'leaf'
    | 'moon'
    | 'people';
  color: string;
  audience: CommunityAudience;
};

export type CommunityProfile = {
  pseudonym: string;
  shareAge: boolean;
  shareSituation: boolean;
  shareNeeds: boolean;
};

export const DEFAULT_COMMUNITY_PROFILE: CommunityProfile = {
  pseudonym: '',
  shareAge: false,
  shareSituation: false,
  shareNeeds: false,
};

export const THEMATIC_ROOMS: CommunityRoom[] = [
  {
    id: 'endometriose',
    titleFr: "Endométriose et douleurs chroniques",
    titleWo: 'Endométriose ak metit yu yàgg',
    descFr: 'Un salon pour partager son vécu, ses repères de consultation et ses stratégies de soulagement.',
    descWo: 'Salon bu ñuy sédd seen dund, seen repères ngir consultation ak seen pexe ngir wàññi metit.',
    iconName: 'heart',
    color: COMMUNITY_COLORS.terracotta,
    audience: 'adult',
  },
  {
    id: 'contraception',
    titleFr: 'Contraception et choix éclairés',
    titleWo: 'Contraception ak tànn bu leer',
    descFr: 'Comparer les méthodes, poser ses questions et échanger sans jugement sur leurs effets.',
    descWo: 'Melooy méthodes yi, laaj sa laaj yi te wax ci seen effets te amul xaste.',
    iconName: 'shield-checkmark',
    color: COMMUNITY_COLORS.deepGreen,
    audience: 'adult',
  },
  {
    id: 'maternite',
    titleFr: 'Maternité et projet de grossesse',
    titleWo: 'Yaay ak projet ëmb',
    descFr: 'Un espace pour parler désir d’enfant, grossesse, préparation et soutien entre femmes.',
    descWo: 'Bereb bu ñuy wax bëgg am doom, gàtt, waajal ak ndimbal ci diggante jigéen.',
    iconName: 'sparkles',
    color: COMMUNITY_COLORS.gold,
    audience: 'adult',
  },
  {
    id: 'menopause',
    titleFr: 'Ménopause et transitions de vie',
    titleWo: 'Ménopause ak jall yu dund',
    descFr: 'Bouffées, sommeil, humeur, confort : parler de cette étape avec calme et expérience.',
    descWo: 'Bouffées, nelaw, humeur, confort : wax ci étape bii ak dal ak expérience.',
    iconName: 'leaf',
    color: COMMUNITY_COLORS.green2,
    audience: 'adult',
  },
  {
    id: 'intimite',
    titleFr: 'Santé intime et vie relationnelle',
    titleWo: 'Wér intime ak dund gu jëkkër',
    descFr: 'Un espace confidentiel pour poser des mots sur l’intimité, le confort et la santé sexuelle.',
    descWo: 'Bereb bu sutura ngir wax ci intimité, confort ak wér sexuelle.',
    iconName: 'moon',
    color: COMMUNITY_COLORS.copper,
    audience: 'adult',
  },
  {
    id: 'soutien',
    titleFr: 'Écoute, soutien et entraide',
    titleWo: 'Déglu, ndimbal ak jàppale',
    descFr: 'Pour les moments plus lourds, un salon bienveillant où déposer ce que l’on traverse.',
    descWo: 'Ci jamono yu gën a metti, salon bu am yërmandé ngir wone li nga di jaar.',
    iconName: 'people',
    color: COMMUNITY_COLORS.cacao,
    audience: 'adult',
  },
  // Salons réservés aux 15-17 ans. Wolof : à valider par une relectrice.
  {
    id: 'ados-regles',
    titleFr: 'Mes règles et mon corps',
    titleWo: 'Sama règles ak sama yaram',
    descFr: 'Premières règles, cycle, douleurs : poser ses questions entre filles du même âge.',
    descWo: 'Règles yu jëkk, cycle, metit : laaj sa laaj yi ak janq yu am sa at.',
    iconName: 'moon',
    color: COMMUNITY_COLORS.terracotta,
    audience: 'teen',
  },
  {
    id: 'ados-questions',
    titleFr: 'Mes questions santé',
    titleWo: 'Sama laaj yu wér-gu-yaram',
    descFr: 'Puberté, hygiène intime, relations, respect de soi : échanger sans jugement.',
    descWo: 'Puberté, set ci sa yaram, diggante ak nit ñi, teral sa bopp : waxtaan te amul xaste.',
    iconName: 'sparkles',
    color: COMMUNITY_COLORS.deepGreen,
    audience: 'teen',
  },
  {
    id: 'ados-soutien',
    titleFr: 'Écoute et entraide',
    titleWo: 'Déglu ak jappale',
    descFr: 'Pour les moments difficiles, un espace bienveillant. En cas de danger, parle à un adulte de confiance.',
    descWo: 'Ci jamono yu metti, bereb bu am yërmandé. Su amee loo xam ni dafa tiis, waxal ak mag bu nga wóolu.',
    iconName: 'people',
    color: COMMUNITY_COLORS.cacao,
    audience: 'teen',
  },
];

export const roomsForAudience = (audience: CommunityAccess): CommunityRoom[] =>
  THEMATIC_ROOMS.filter((room) => room.audience === audience);

export const isRoomAllowed = (roomId: string, audience: CommunityAccess): boolean =>
  THEMATIC_ROOMS.some((room) => room.id === roomId && room.audience === audience);
