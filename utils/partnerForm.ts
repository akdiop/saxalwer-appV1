/**
 * « Deviens partenaire » : ouvre le formulaire Airtable « Devenir partenaire
 * de SaxalWér » (table Partnership Inquiries) avec le type de profil, les
 * domaines et le type de collaboration déjà renseignés selon le partenaire
 * choisi. Les valeurs correspondent exactement aux choix du formulaire.
 */

export const PARTNER_FORM_URL = 'https://airtable.com/appXMF9cGz2rgksQ6/pagOoxXTaBLnnYbZr/form';

const FIELD_PROFILE = 'Quel type de structure ou de profil représentez-vous ?';
const FIELD_DOMAINS = 'Dans quels domaines intervenez-vous ?';
const FIELD_COLLAB = 'Quels types de collaboration avec SaxalWér vous intéressent ?';

export interface PartnerType {
  id: string;
  icon: string;
  fr: string;
  wo: string;
  pitchFr: string;
  pitchWo: string;
  profile: string;
  domains: string[];
  collaboration: string[];
}

export const PARTNER_TYPES: PartnerType[] = [
  {
    id: 'bajenu_gox',
    icon: 'account-group-outline',
    fr: 'Bajenu Gox / relais communautaire',
    wo: 'Bajenu Gox / jokkalekat ci gox',
    pitchFr: 'Accompagner les femmes de votre quartier et les orienter vers les soins, avec SaxalWér comme appui.',
    pitchWo: 'Ànd ak jigéeni seen gox te gindi leen ci faju, ak SaxalWér ni ndimbal.',
    profile: 'Organisation communautaire',
    domains: ['Mobilisation communautaire', 'Santé des femmes'],
    collaboration: ['Orientation vers les soins', 'Accès terrain / site'],
  },
  {
    id: 'health_pro',
    icon: 'stethoscope',
    fr: 'Sage-femme / professionnelle de santé',
    wo: 'Fajkat bu jigéen (sage-femme) / liggéeykatu wér-gu-yaram',
    pitchFr: 'Valider les contenus médicaux, former, ou accueillir des utilisatrices orientées par l’application.',
    pitchWo: 'Dëggal li ñu bind ci wér-gu-yaram, tàggat, walla dalal jigéen ñi appli bi yónnee.',
    profile: 'Professionnelle de santé',
    domains: ['Santé des femmes', 'SSR'],
    collaboration: ['Validation médicale', 'Orientation vers les soins'],
  },
  {
    id: 'health_facility',
    icon: 'hospital-building',
    fr: 'Structure de santé',
    wo: 'Bérab faj',
    pitchFr: 'Figurer dans le répertoire, recevoir des orientations et suivre leur effet sur l’accès aux soins.',
    pitchWo: 'Bokk ci lim bi, dalal nit ñi ñu yónnee te xool li mu indi ci dem ci faju.',
    profile: 'Structure de santé',
    domains: ['Services de santé / orientation', 'SSR'],
    collaboration: ['Orientation vers les soins', 'Accès terrain / site'],
  },
  {
    id: 'association',
    icon: 'hand-heart-outline',
    fr: 'Association de femmes / ONG',
    wo: 'Mbootaayu jigéen / ONG',
    pitchFr: 'Organiser des groupes de parole, faire remonter les besoins du terrain, recruter des testeuses.',
    pitchWo: 'Defar ay mbootaayu waxtaan, yékkati soxlay gox yi, woo ay jigéen ngir jéem appli bi.',
    profile: 'ONG / association',
    domains: ['Santé des femmes', 'Mobilisation communautaire'],
    collaboration: ['Recrutement de testeuses', 'Accès terrain / site'],
  },
  {
    id: 'youth',
    icon: 'school-outline',
    fr: 'Jeunes ambassadrices / école',
    wo: 'Ndaw yu jiite / lekool',
    pitchFr: 'Porter la voix des adolescentes et des jeunes femmes, et adapter les contenus à leur âge.',
    pitchWo: 'Yékkati baatu janq yi ak jigéen ñu ndaw ñi, te méngale li ñu bind ak seen at.',
    profile: 'École / établissement éducatif',
    domains: ['Adolescence / jeunesse', 'SSR'],
    collaboration: ['Recrutement de testeuses', 'Communication / visibilité'],
  },
  {
    id: 'research',
    icon: 'flask-outline',
    fr: 'Université / recherche',
    wo: 'Iniwérsite / gëstu',
    pitchFr: 'Co-construire des études, analyser les données agrégées et produire des recommandations de politiques publiques.',
    pitchWo: 'Ànd defar ay gëstu, xool xibaar yu ñu boole te defar ay digal ñeel pólitiku nguur.',
    profile: 'Université / recherche',
    domains: ['Recherche / évaluation', 'Économie de la santé / politiques publiques'],
    collaboration: ['Recherche', 'Données / évaluation', 'Comité scientifique / éthique'],
  },
  {
    id: 'institution',
    icon: 'bank-outline',
    fr: 'Institution publique',
    wo: 'Ndawi nguur',
    pitchFr: 'Utiliser les enseignements agrégés de SaxalWér pour éclairer les politiques de santé sexuelle et reproductive.',
    pitchWo: 'Jëfandikoo li SaxalWér jàng ci xibaar yu ñu boole ngir leeral pólitiku wér-gu-yaramu séy ak jur.',
    profile: 'Institution publique',
    domains: ['Économie de la santé / politiques publiques', 'SSR'],
    collaboration: ['Données / évaluation', 'Conseil stratégique / mentorat'],
  },
  {
    id: 'funder',
    icon: 'hand-coin-outline',
    fr: 'Bailleur / fondation',
    wo: 'Bailleur / fondation',
    pitchFr: 'Soutenir le développement de SaxalWér et de son laboratoire de données.',
    pitchWo: 'Dimbali SaxalWér ci yokkute ak ci laboratwaaru xibaar bi.',
    profile: 'Bailleur / fondation',
    domains: ['Santé des femmes', 'Santé numérique'],
    collaboration: ['Financement'],
  },
  {
    id: 'other',
    icon: 'dots-horizontal-circle-outline',
    fr: 'Autre profil',
    wo: 'Beneen',
    pitchFr: 'Tech, traduction, communication… Présentez-nous votre idée de collaboration.',
    pitchWo: 'Teknoloji, tekki, jokkoo… Wax nu sa xalaat ci liggéey ànd.',
    profile: 'Autre',
    domains: [],
    collaboration: [],
  },
];

export const partnerFormUrl = (type: PartnerType): string => {
  const params = [
    `prefill_${encodeURIComponent(FIELD_PROFILE)}=${encodeURIComponent(type.profile)}`,
    type.domains.length ? `prefill_${encodeURIComponent(FIELD_DOMAINS)}=${encodeURIComponent(type.domains.join(','))}` : null,
    type.collaboration.length
      ? `prefill_${encodeURIComponent(FIELD_COLLAB)}=${encodeURIComponent(type.collaboration.join(','))}`
      : null,
  ].filter(Boolean);
  return `${PARTNER_FORM_URL}?${params.join('&')}`;
};
