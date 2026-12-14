import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import { useApp } from '../context/appcontext';
import BackButton from '../components/BackButton';

const BASE = {
  beige: '#F5F1E6',
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  gold: '#D4AF37',
};

type FaithType = 'christianity' | 'islam' | 'universal';

type FaithResource = {
  id: string;
  titleFr: string;
  titleWo: string;
  contentFr: string;
  contentWo: string;
  faith: FaithType;
  icon: 'heart' | 'moon' | 'sparkles' | 'star' | 'users';
  color: string;
  category: string;
  // Article complet correspondant dans la bibliothèque (data/articles.ts) —
  // ces cartes ne sont plus que des résumés, le contenu détaillé (versets,
  // avis des écoles/Églises, mythes, ressources) vit dans l'article.
  articleId?: number;
};

const FAITH_RESOURCES: FaithResource[] = [
  {
    id: 'christian-fertility',
    titleFr: 'Christianisme et Fertilité',
    titleWo: 'Diiney nasaraan ak mën a am doom',
    contentFr:
      "La fertilité est vue comme un don de Dieu. La Bible parle d'ouverture à la vie. Il est important de dialoguer avec ton conjoint et avec des conseillers spirituels de confiance pour naviguer les questions de planification familiale dans la foi.",
    contentWo:
      'Mën a am doom, dañu koy xoole ni may bu Yàlla. Biib bi dafay wax ci ubbeeku ci dund. Am na solo nga waxtaan ak sa jëkkër ak ay kilifay diine yu nga wóolu ngir xool mbiri yamale juddu ci biir ngëm.',
    faith: 'christianity',
    icon: 'heart',
    color: '#7A8C5A',
    category: 'Fertilité & Contraception',
    articleId: 15,
  },
  {
    id: 'islam-fertility',
    titleFr: 'Islam et Planification Familiale',
    titleWo: 'Lislaam ak yamale juddu (planification familiale)',
    contentFr:
      "L'Islam permet la planification familiale pour protéger la santé de la mère et de la famille. Le Prophète (PSL) a autorisé l'espacement des naissances. Consulte un imam ou un savant de confiance pour des avis adaptés à ta situation.",
    contentWo:
      'Lislaam dafay may yamale juddu ngir aar wér-gu-yaramu yaay ji ak njaboot gi. Yonent bi (Jàmm ak Mucc ci moom) mayoon na ñu xaajale juddu yi. Laajal ab imaam walla ab boroom xam-xam bu nga wóolu ngir am digal yu dëppoo ak sa nekkin.',
    faith: 'islam',
    icon: 'moon',
    color: '#4A2F27',
    category: 'Fertilité & Contraception',
    articleId: 14,
  },
  {
    id: 'christian-pregnancy',
    titleFr: 'Christianisme et Grossesse',
    titleWo: 'Diiney nasaraan ak ëmb',
    contentFr:
      "La grossesse est un moment sacré. Prier, demander conseil auprès de ta communauté chrétienne et prendre soin de ton corps et de ton bébé sont essentiels. Dieu t'accompagne à chaque étape.",
    contentWo:
      'Ëmb jamono ju sell la. Ñaan, laaj digal ci sa mbootaayu nasaraan ak toppatoo sa yaram ak sa doom am nañu solo lool. Yàlla ànd na ak yaw ci tappaat bu nekk.',
    faith: 'christianity',
    icon: 'heart',
    color: '#B5622A',
    category: 'Grossesse',
    articleId: 15,
  },
  {
    id: 'islam-pregnancy',
    titleFr: 'Islam et Maternité',
    titleWo: 'Lislaam ak doon yaay',
    contentFr:
      "Le Coran honore les mères et les femmes enceintes. L'allaitement est encouragé jusqu'à 2 ans si possible. La période post-partum (Nifas) a des règles spécifiques : demande conseil à un savant.",
    contentWo:
      'Alxuraan dafay teral yaay yi ak jigéen ñu ëmb. Dañuy xiir ci nàmpal ba ñaari at bu mënee. Jamonoy ginnaaw wasin (Nifaas) am na ay àtte yu ko jagoo : laajal ab boroom xam-xam.',
    faith: 'islam',
    icon: 'moon',
    color: '#D4AF37',
    category: 'Grossesse & Post-partum',
    articleId: 14,
  },
  {
    id: 'christian-body',
    titleFr: 'Christianisme et Soins du Corps',
    titleWo: 'Diiney nasaraan ak toppatoo yaram',
    contentFr:
      "Ton corps est un temple du Saint-Esprit (1 Cor 6:19). Prendre soin de ta santé reproductive est un acte de respect envers toi-même et envers Dieu. Ne néglige jamais ton bien-être.",
    contentWo:
      'Sa yaram këru Xel mu Sell mi la (1 Kor 6:19). Toppatoo sa wér-gu-yaramu jur, teral sa bopp la ak teral Yàlla. Bul yab mukk sa wér.',
    faith: 'christianity',
    icon: 'sparkles',
    color: '#A65D40',
    category: 'Bien-être',
    articleId: 15,
  },
  {
    id: 'islam-body',
    titleFr: 'Islam et Santé Corporelle',
    titleWo: 'Lislaam ak wér-gu-yaram',
    contentFr:
      "Le Prophète (PSL) a dit : \"Ton corps a un droit sur toi\". Protéger ta santé est une obligation religieuse. Le dépistage, la contraception et le soin de soi ne sont pas contraires à l'Islam.",
    contentWo:
      'Yonent bi (Jàmm ak Mucc ci moom) nee na : « Sa yaram am na ay sañ-sañ ci yaw ». Aar sa wér-gu-yaram warugar bu diine la. Seetu (dépistage), fagaru ëmb ak toppatoo sa bopp juuyoowuñu ak Lislaam.',
    faith: 'islam',
    icon: 'star',
    color: '#4A2F27',
    category: 'Bien-être',
    articleId: 14,
  },
  {
    id: 'islam-menstruation',
    titleFr: 'Règles, jeûne et prière',
    titleWo: 'Weer, koor ak julli',
    contentFr:
      "Pendant les règles, la prière est suspendue sans avoir à être rattrapée, et le jeûne du Ramadan se rattrape plus tard dans l'année. Ce sont des allègements, pas une impureté de la personne — la femme garde toute sa dignité.",
    contentWo:
      'Ci jamonoy weer, julli dafay taxaw te du ñu ko fey, te kooru Ramadaan dañu koy fey ginnaaw ci at mi. Ay yombal lañu, du ne jigéen ji ci boppam dafa set-adi — jigéen ji dafay des ak sagam gu mat.',
    faith: 'islam',
    icon: 'moon',
    color: '#7A8C5A',
    category: 'Cycle & Règles',
    articleId: 140,
  },
  {
    id: 'christian-menstruation',
    titleFr: 'Les règles et la vie spirituelle',
    titleWo: 'Weer ak dundu diine',
    contentFr:
      "Aucune Église majeure n'impose de dispense de prière ou de communion liée aux règles aujourd'hui. Les gênes qui persistent viennent souvent de la culture, pas de l'enseignement religieux.",
    contentWo:
      'Tey, amul benn Egliis bu mag bu tere julli walla komeñoŋ ndax weer. Gàcce yi des, lu ëpp aada lañu jóge, du njàngalem diine.',
    faith: 'christianity',
    icon: 'sparkles',
    color: '#D4AF37',
    category: 'Cycle & Règles',
    articleId: 141,
  },
  {
    id: 'islam-breastfeeding',
    titleFr: 'Allaitement, foi et bien-être du bébé',
    titleWo: 'Nàmpal, ngëm ak wér-gu-yaramu doom ji',
    contentFr:
      "Le Coran recommande deux ans d'allaitement « pour qui veut mener l'allaitement à son terme » — une recommandation, pas une obligation. Ne pas y arriver n'est jamais une faute.",
    contentWo:
      "Alxuraan dafay digal ñaari ati nàmpal « ñeel ku bëgg a mottali nàmpal bi » — digal la, du warugar. Mënul ko def du bàkkaar mukk.",
    faith: 'islam',
    icon: 'heart',
    color: '#B5622A',
    category: 'Grossesse & Post-partum',
    articleId: 142,
  },
  {
    id: 'christian-breastfeeding',
    titleFr: 'Allaitement et maternité chrétienne',
    titleWo: 'Nàmpal ak doon yaay ci diiney nasaraan',
    contentFr:
      "La Bible ne prescrit ni méthode ni durée d'allaitement. Ce qui compte pour la foi, c'est l'amour porté à l'enfant — allaiter ou nourrir au biberon sont deux façons légitimes d'en prendre soin.",
    contentWo:
      "Biib bi tëralul anamu nàmpal walla diiram. Li am solo ci ngëm mooy mbëggeel ji ñu am ci doom ji — nàmpal walla jox ko biberoŋ, ñaari yoon yu jaadu lañu ngir toppatoo ko.",
    faith: 'christianity',
    icon: 'heart',
    color: '#7A8C5A',
    category: 'Grossesse & Post-partum',
    articleId: 143,
  },
  {
    id: 'universal-menopause',
    titleFr: 'Vivre la ménopause en paix avec sa foi',
    titleWo: 'Dund ménopause ci jàmm ak sa ngëm',
    contentFr:
      "La ménopause est une étape naturelle, pas une punition ni une fin. En islam, l'arrêt des règles libère la prière et le jeûne de toute suspension ; dans le christianisme, rien ne change dans la vie de l'Église.",
    contentWo:
      'Ménopause tappaat bu ni mu ware la, du mbugal, du jeex. Ci Lislaam, weer wi bu taxawee, julli ak koor dootuñu taxaw ; ci diiney nasaraan, dara du soppeeku ci dundu Egliis.',
    faith: 'universal',
    icon: 'sparkles',
    color: '#D4AF37',
    category: 'Ménopause',
    articleId: 144,
  },
  {
    id: 'universal-screening',
    titleFr: 'Dépistage, pudeur et prévention',
    titleWo: 'Seetu (dépistage), kersa ak moytu',
    contentFr:
      "Prendre soin de son corps et se faire dépister est encouragé par les traditions religieuses, pas condamné. La pudeur concerne le respect de la relation de soin, jamais une raison de renoncer à se soigner.",
    contentWo:
      'Aada diine yi dañuy xiir ci toppatoo sa yaram ak def seetu, duñu ko tere. Kersa mi dafa jëm ci teral diggante fajkat bi ak ki ñuy faj, du mukk lay ngir bàyyi faju.',
    faith: 'universal',
    icon: 'star',
    color: '#4A2F27',
    category: 'IST & Dépistage',
    articleId: 145,
  },
  {
    id: 'universal-respect',
    titleFr: 'Respect, consentement et vie de couple',
    titleWo: 'Teraanga, nangu ak dundu séy',
    contentFr:
      "Toutes les traditions appellent au respect, à l'affection et à la protection dans le couple — jamais à la violence ou à la contrainte. Le consentement compte aussi dans le mariage.",
    contentWo:
      'Aada diine yépp dañuy woo ci teraanga, mbëggeel ak aar ci séy — du mukk ci fitna walla ci sas ku dul nangu. Nangu (consentement) am na solo itam ci séy.',
    faith: 'universal',
    icon: 'users',
    color: '#A65D40',
    category: 'Respect & Consentement',
    articleId: 146,
  },
  {
    id: 'universal-fgm',
    titleFr: 'Excision et religion : ce que disent vraiment les textes',
    titleWo: 'Xaraf (excision) ak diine : li bind yi wax dëgg-dëgg',
    contentFr:
      "Ni le Coran ni la Bible ne mentionnent l'excision. Al-Azhar et de nombreuses autorités religieuses la déclarent non obligatoire — c'est une coutume ethnique, pas une exigence de la foi.",
    contentWo:
      "Alxuraan ak Biib bi, kenn ci ñoom waxul xaraf. Al-Azhar ak kilifay diine yu bare nee nañu du warugar — aaday xeet la, du lu ngëm laaj.",
    faith: 'universal',
    icon: 'sparkles',
    color: '#A65D40',
    category: 'Protection',
    articleId: 147,
  },
  {
    id: 'islam-grief',
    titleFr: 'Fausse couche, deuil périnatal et foi',
    titleWo: 'Doom bu wadd, tiisu ñàkk doom ak ngëm',
    contentFr:
      "Une fausse couche n'est jamais une punition. Le deuil est reconnu et encouragé à être exprimé — la patience (sabr) n'exclut pas le chagrin.",
    contentWo:
      'Doom bu wadd du mbugal mukk. Tiis bi dañu koy nangu te xiir ñu feeñal ko — muñ (sabr) du tere naqar.',
    faith: 'islam',
    icon: 'moon',
    color: '#D4AF37',
    category: 'Deuil',
    articleId: 148,
  },
  {
    id: 'christian-grief',
    titleFr: 'Fausse couche, deuil périnatal et foi',
    titleWo: 'Doom bu wadd, tiisu ñàkk doom ak ngëm',
    contentFr:
      "Le christianisme reconnaît la valeur de toute vie et n'enseigne jamais qu'une fausse couche est une punition. Pleurer cette perte est légitime, à n'importe quel terme.",
    contentWo:
      'Diiney nasaraan dafay nangu njariñu dund gu nekk te du mukk jàngale ne doom bu wadd mbugal la. Jooy ñàkk bii jaadu na, ci bépp jamono ci ëmb bi.',
    faith: 'christianity',
    icon: 'heart',
    color: '#7A8C5A',
    category: 'Deuil',
    articleId: 149,
  },
  {
    id: 'islam-intimacy',
    titleFr: 'Sexualité et plaisir dans le mariage',
    titleWo: 'Séy ak bànneex ci biir séy',
    contentFr:
      "L'islam reconnaît le plaisir des deux époux comme un droit mutuel. Le consentement compte à chaque fois, y compris dans le mariage.",
    contentWo:
      'Lislaam dafay nangu bànneexu ñaari séy yi ni sañ-sañ bu ñu bokk. Nangu (consentement) am na solo saa su nekk, ba ci biir séy.',
    faith: 'islam',
    icon: 'heart',
    color: '#B5622A',
    category: 'Couple',
    articleId: 150,
  },
  {
    id: 'christian-intimacy',
    titleFr: 'Sexualité et plaisir dans le mariage',
    titleWo: 'Séy ak bànneex ci biir séy',
    contentFr:
      "La Bible affirme la réciprocité du plaisir et du désir entre époux (1 Corinthiens 7:3). En parler ouvertement fait partie d'un mariage sain.",
    contentWo:
      "Biib bi dafay wax ne bànneex ak bëgg-bëgg dañuy dox ci ñaari séy yi (1 Korent 7:3). Waxtaan ci lu leer bokk na ci séy gu wér.",
    faith: 'christianity',
    icon: 'sparkles',
    color: '#D4AF37',
    category: 'Couple',
    articleId: 151,
  },
  {
    id: 'universal-mental-health',
    titleFr: 'Santé mentale, dépression et foi',
    titleWo: 'Wér-gu-xel, tiis bu xóot (dépression) ak ngëm',
    contentFr:
      "La dépression n'est ni une punition ni un manque de foi. Prier et se faire soigner (psychologue, psychiatre) se complètent, sans remplacer l'un l'autre.",
    contentWo:
      'Tiis bu xóot (dépression) du mbugal te du ñàkk ngëm. Ñaan ak faju (psychologue, psychiatre) dañuy mottalante, kenn du wuutu keneen.',
    faith: 'universal',
    icon: 'star',
    color: '#4A2F27',
    category: 'Santé mentale',
    articleId: 152,
  },
  {
    id: 'universal-unmarried-pregnancy',
    titleFr: 'Grossesse hors mariage : accueillir sans juger',
    titleWo: 'Ëmb bu dul ci séy : nangu te bañ a àtte',
    contentFr:
      "Aucune tradition religieuse n'enseigne qu'une femme enceinte hors mariage mérite d'être abandonnée sur le plan de la santé. Le suivi médical reste un droit, jamais un privilège.",
    contentWo:
      'Amul benn aada diine buy jàngale ne jigéen ju ëmb te nekkul ci séy yeyoo na ñu bàyyi ko ci wàllu wér-gu-yaram. Toppatoo doktoor sañ-sañ la, du mukk ndam lu ñu ko may.',
    faith: 'universal',
    icon: 'heart',
    color: '#7A8C5A',
    category: 'Grossesse',
    articleId: 153,
  },
  {
    id: 'universal-hiv',
    titleFr: 'VIH, stigma et foi : vivre avec dignité',
    titleWo: 'VIH, xeeb ak ngëm : dund ak sag',
    contentFr:
      "Le VIH n'est jamais une punition divine. Avec un traitement bien suivi, une personne séropositive peut vivre normalement et ne pas transmettre le virus.",
    contentWo:
      'VIH du mbugalu Yàlla mukk. Ak faju gu ñu topp bu baax, nit ku am VIH mën na dund ni ñépp te du ko wàllee kenn.',
    faith: 'universal',
    icon: 'star',
    color: '#B5622A',
    category: 'IST & Dépistage',
    articleId: 154,
  },
  {
    id: 'universal-vaccination',
    titleFr: 'Vaccination et religion : démêler le vrai du faux',
    titleWo: 'Pikiir ak diine : xàmmee dëgg ak fen',
    contentFr:
      "Aucune tradition religieuse n'interdit la vaccination. Le vaccin HPV, qui prévient le cancer du col, ne rend pas stérile — une rumeur largement démentie.",
    contentWo:
      'Amul benn aada diine bu tere pikiir. Pikiiru HPV, buy moytu kaanseru col bi, du tere jur — waxi nit la lu ñu weddi bu baax.',
    faith: 'universal',
    icon: 'sparkles',
    color: '#D4AF37',
    category: 'Prévention',
    articleId: 155,
  },
  {
    id: 'islam-pma',
    titleFr: 'PMA, adoption et infertilité',
    titleWo: 'PMA, jël doom ak ëmb bu yeex',
    contentFr:
      "La FIV et l'insémination sont généralement admises avec les gamètes du couple marié. L'adoption (kafala) est encouragée, avec ses règles propres.",
    contentWo:
      'FIV ak insémination, lu ëpp dañu leen nangu bu dee jur yu ñaari séy yi (gamètes) lañu jëfandikoo. Jël doom (kafala) dañu ci xiir, ak ay àtte yu ko jagoo.',
    faith: 'islam',
    icon: 'moon',
    color: '#4A2F27',
    category: 'Fertilité & Contraception',
    articleId: 156,
  },
  {
    id: 'christian-pma',
    titleFr: 'PMA, adoption et infertilité',
    titleWo: 'PMA, jël doom ak ëmb bu yeex',
    contentFr:
      "Les positions varient selon les Églises sur la FIV, mais toutes encouragent l'adoption comme un chemin de parentalité à part entière.",
    contentWo:
      'Egliis yi wuute nañu ci FIV, waaye ñoom ñépp dañuy xiir ci jël doom ni yoon wu mat ngir doon waajur.',
    faith: 'christianity',
    icon: 'heart',
    color: '#A65D40',
    category: 'Fertilité & Contraception',
    articleId: 157,
  },
  {
    id: 'universal-circumcision',
    titleFr: 'Circoncision masculine : religion et santé',
    titleWo: 'Xaraf góor : diine ak wér-gu-yaram',
    contentFr:
      "Contrairement à l'excision, la circoncision masculine a un fondement religieux reconnu et des bénéfices de santé documentés (réduction du risque VIH).",
    contentWo:
      'Bu dul xaraf jigéen (excision), xaraf góor am na fondamaa ci diine bu ñu nangu ak njariñ ci wér-gu-yaram yu ñu firndeel (dafay wàññi loraangeu VIH).',
    faith: 'universal',
    icon: 'users',
    color: '#D4AF37',
    category: 'Protection',
    articleId: 158,
  },
  {
    id: 'islam-polygamy',
    titleFr: 'Polygamie et santé : quelques repères',
    titleWo: 'Takk ñaari jabar walla lu ëpp ak wér-gu-yaram : ay màndarga',
    contentFr:
      "Dépistage régulier, équité, charge émotionnelle : des repères de santé physique et mentale pour les foyers polygames, au-delà du débat théologique.",
    contentWo:
      'Seetu bu sax, yemale, coono ci xol : ay màndarga ci wér-gu-yaramu yaram ak xel ñeel kër yu am ay jabar yu bare, bu dul werante diine.',
    faith: 'islam',
    icon: 'moon',
    color: '#B5622A',
    category: 'Santé mentale',
    articleId: 159,
  },
  {
    id: 'islam-puberty',
    titleFr: 'Puberté et premières règles',
    titleWo: 'Mag ak weer yu jëkk yi',
    contentFr:
      "Préparer sa fille aux premières règles avant qu'elles n'arrivent réduit la peur — les règles sont un signe de bonne santé, pas une honte.",
    contentWo:
      'Waajal sa doom ju jigéen ci weer yu jëkk yi balaa ñuy ñëw dafay wàññi ragal — weer wi màndarga la ci wér-gu-yaram, du gàcce.',
    faith: 'islam',
    icon: 'sparkles',
    color: '#7A8C5A',
    category: 'Cycle & Règles',
    articleId: 160,
  },
  {
    id: 'christian-puberty',
    titleFr: 'Puberté et premières règles',
    titleWo: 'Mag ak weer yu jëkk yi',
    contentFr:
      "Le christianisme n'entoure les règles d'aucun rite ni interdit. Une conversation honnête et positive construit une relation de confiance.",
    contentWo:
      'Diiney nasaraan defalul weer wi benn aada walla benn tere. Waxtaan bu dëggu te baax dafay tabax kóolute.',
    faith: 'christianity',
    icon: 'heart',
    color: '#D4AF37',
    category: 'Cycle & Règles',
    articleId: 161,
  },
  {
    id: 'universal-cancer',
    titleFr: 'Maladie grave, cancer et espérance spirituelle',
    titleWo: 'Jàngoro ju metti, kaanser ak yaakaaru diine',
    contentFr:
      "Un cancer n'est jamais une punition. La prière et la médecine se complètent — le dépistage précoce reste essentiel et sauve des vies.",
    contentWo:
      'Kaanser du mbugal mukk. Ñaan ak faju dañuy mottalante — seetu bu gaaw am na solo lool te dafay musal ay dund.',
    faith: 'universal',
    icon: 'star',
    color: '#A65D40',
    category: 'Santé mentale',
    articleId: 162,
  },
  {
    id: 'universal-compassion',
    titleFr: 'Toutes confessions : Compassion envers soi',
    titleWo: 'Diine yépp : yërmandeel sa bopp',
    contentFr:
      "Quelle que soit ta foi, tu mérites compassion, dignité et accès aux soins de santé. Ta spiritualité peut être une force dans ton parcours de santé. Tu n'es jamais seule.",
    contentWo:
      'Lu sa ngëm mën a doon, yeyoo nga yërmande, sag ak faju. Sa ngëm mën na doon doole ci sa yoonu wér-gu-yaram. Doo kenn mukk.',
    faith: 'universal',
    icon: 'users',
    color: '#7A8C5A',
    category: 'Spiritualite & Soutien',
  },
];

function ResourceIcon({ icon, color }: { icon: FaithResource['icon']; color: string }) {
  if (icon === 'heart') {
    return <Ionicons name="heart" size={18} color={color} />;
  }
  if (icon === 'moon') {
    return <Ionicons name="moon" size={18} color={color} />;
  }
  if (icon === 'star') {
    return <Ionicons name="star" size={18} color={color} />;
  }
  if (icon === 'users') {
    return <Ionicons name="people" size={18} color={color} />;
  }
  return <Ionicons name="sparkles" size={18} color={color} />;
}

function ResourceCard({
  resource,
  wo,
  index,
  onOpenArticle,
}: {
  resource: FaithResource;
  wo: boolean;
  index: number;
  onOpenArticle: (articleId: number) => void;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    const delay = index * 50;
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 260,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 260,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, opacity, translateY]);

  const { articleId } = resource;

  const mainRow = (
    <View style={styles.resourceMainRow}>
      <View style={[styles.resourceIconWrap, { backgroundColor: `${resource.color}20` }]}>
        <ResourceIcon icon={resource.icon} color={resource.color} />
      </View>

      <View style={styles.resourceContentWrap}>
        <Text style={[styles.resourceCategory, { color: resource.color }]}>{resource.category}</Text>
        <Text style={styles.resourceTitle}>{wo ? resource.titleWo : resource.titleFr}</Text>
        <Text style={styles.resourceText}>{wo ? resource.contentWo : resource.contentFr}</Text>

        {articleId ? (
          <View style={styles.resourceCtaRow}>
            <Text style={[styles.resourceCtaText, { color: resource.color }]}>
              {wo ? 'Jàng bind bi bépp' : "Lire l'article complet"}
            </Text>
            <Ionicons name="arrow-forward" size={13} color={resource.color} />
          </View>
        ) : null}
      </View>
    </View>
  );

  return (
    <Animated.View
      style={[
        styles.resourceCard,
        {
          opacity,
          transform: [{ translateY }],
          borderColor: `${resource.color}25`,
        },
      ]}
    >
      <View style={[styles.resourceAccentBar, { backgroundColor: resource.color }]} />

      {articleId ? (
        <Pressable
          onPress={() => onOpenArticle(articleId)}
          style={({ pressed }) => pressed && styles.pressed}
          accessibilityRole="button"
        >
          {mainRow}
        </Pressable>
      ) : (
        mainRow
      )}
    </Animated.View>
  );
}

function FaithResourcesContent() {
  const router = useRouter();
  const { language, oralMode, discreteMode } = useApp();
  const wo = language === 'wo';

  const christianityResources = useMemo(
    () =>
      FAITH_RESOURCES.filter(
        (resource) => resource.faith === 'christianity' || resource.faith === 'universal'
      ),
    []
  );

  const islamResources = useMemo(
    () => FAITH_RESOURCES.filter((resource) => resource.faith === 'islam' || resource.faith === 'universal'),
    []
  );

  const openArticle = (articleId: number) => {
    router.push(`/bibliotheque/${articleId}` as never);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.pageWrap, discreteMode && styles.discreteWrap]}>
          <View style={styles.header}>
            <BackButton variant="onDark" />

            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitle}>{wo ? 'Ngëm ak wér-gu-yaram' : 'Foi & Santé'}</Text>
              <Text style={styles.headerSubtitle}>
                {wo
                  ? 'Gindikaayu diine ak wér-gu-yaramu jur'
                  : 'Ressources spirituelles et santé reproductive'}
              </Text>
            </View>

            <View style={styles.headerSparkleWrap}>
              <Ionicons name="sparkles" size={20} color="white" />
            </View>
          </View>

          <View style={styles.content}>
            <View style={styles.introCard}>
              <View style={styles.introTitleRow}>
                <View style={styles.introHeartWrap}>
                  <Ionicons name="heart" size={16} color={BASE.terracotta} />
                </View>
                <Text style={styles.introTitle}>{wo ? 'Méngale ngëm ak wér-gu-yaram' : 'Harmoniser foi et santé'}</Text>
              </View>

              <Text style={styles.introText}>
                {wo
                  ? 'SaxalWér xam na ne ngëm ak diine lu ëpp ñoo nekk ci biir sunuy tànn ci wér-gu-yaram. Ay gindikaay a ngi nii ngir xam ni diiney nasaraan ak Lislaam di xoole wér-gu-yaramu jur, te kenn du la àtte.'
                  : 'SaxalWér reconnaît que la foi et la spiritualité sont souvent au cœur des choix de santé. Voici des ressources pour comprendre comment le christianisme et l’islam abordent la santé reproductive, sans jugement.'}
              </Text>
            </View>

            <View style={styles.sectionWrap}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons name="sunny" size={20} color={BASE.gold} />
                <Text style={styles.sectionTitle}>{wo ? 'Christianisme' : 'Christianisme'}</Text>
              </View>

              <View style={styles.sectionCardsWrap}>
                {christianityResources.map((resource, index) => (
                  <ResourceCard
                    key={resource.id}
                    resource={resource}
                    wo={wo}
                    index={index}
                    onOpenArticle={openArticle}
                  />
                ))}
              </View>
            </View>

            <View style={styles.sectionWrap}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons name="moon" size={20} color={BASE.deepGreen} />
                <Text style={styles.sectionTitle}>Islam</Text>
              </View>

              <View style={styles.sectionCardsWrap}>
                {islamResources.map((resource, index) => (
                  <ResourceCard
                    key={resource.id}
                    resource={resource}
                    wo={wo}
                    index={index}
                    onOpenArticle={openArticle}
                  />
                ))}
              </View>
            </View>

            <View style={styles.externalCard}>
              <View style={styles.externalTitleRow}>
                <Ionicons name="open-outline" size={14} color={BASE.copper} />
                <Text style={styles.externalTitle}>{wo ? 'Dem ba ci kanam' : 'Aller plus loin'}</Text>
              </View>

              <Text style={styles.externalText}>
                {wo
                  ? 'Bul xaar-xaarlu ci laaj ab imaam, ab pastëer walla ab kilifay diine bu nga wóolu ngir am digal yu dëppoo ak sa nekkin.'
                  : "N'hésite pas à consulter un imam, un pasteur ou un conseiller spirituel de confiance pour des avis adaptés à ta situation personnelle."}
              </Text>
            </View>

            <View style={styles.footerAssistWrap}>
              <MaterialCommunityIcons
                name={oralMode ? 'volume-high' : 'volume-off'}
                size={14}
                color={BASE.copper}
              />
              <Text style={styles.footerAssistText}>
                {wo
                  ? oralMode
                    ? 'Anam baat dox na'
                    : 'Anam baat taxaw na'
                  : oralMode
                    ? 'Mode vocal actif'
                    : 'Mode vocal désactivé'}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function FaithResourcesScreen() {
  return <FaithResourcesContent />;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BASE.beige,
  },
  scroll: {
    flex: 1,
    backgroundColor: BASE.beige,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  pageWrap: {
    minHeight: '100%',
    backgroundColor: BASE.beige,
  },
  discreteWrap: {
    opacity: 0.06,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: BASE.deepGreen,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  headerTitleWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '600',
    color: 'white',
    lineHeight: 29,
  },
  headerSubtitle: {
    fontSize: 12,
    opacity: 0.7,
    color: 'white',
    marginTop: 2,
  },
  headerSparkleWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 24,
  },
  introCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 20,
    shadowColor: BASE.deepGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 3,
    marginBottom: 24,
  },
  introTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  introHeartWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: `${BASE.terracotta}20`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: BASE.deepGreen,
    flex: 1,
  },
  introText: {
    fontSize: 13,
    color: BASE.cocoa,
    opacity: 0.72,
    lineHeight: 21,
  },
  sectionWrap: {
    marginBottom: 32,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: BASE.deepGreen,
  },
  sectionCardsWrap: {
    gap: 12,
  },
  resourceCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 16,
    shadowColor: BASE.deepGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  resourceAccentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  resourceMainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginLeft: 8,
  },
  resourceIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  resourceContentWrap: {
    flex: 1,
  },
  resourceCategory: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  resourceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: BASE.deepGreen,
    marginBottom: 8,
    lineHeight: 21,
  },
  resourceText: {
    fontSize: 12,
    color: BASE.cocoa,
    opacity: 0.75,
    lineHeight: 19,
  },
  resourceCtaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  resourceCtaText: {
    fontSize: 11,
    fontWeight: '700',
  },
  externalCard: {
    backgroundColor: `${BASE.copper}12`,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: `${BASE.copper}20`,
    marginBottom: 18,
  },
  externalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  externalTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: BASE.copper,
    textTransform: 'uppercase',
    letterSpacing: 1.1,
  },
  externalText: {
    fontSize: 12,
    color: BASE.cocoa,
    opacity: 0.7,
    lineHeight: 19,
  },
  footerAssistWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    backgroundColor: 'white',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: `${BASE.copper}25`,
  },
  footerAssistText: {
    fontSize: 11,
    color: BASE.copper,
    fontWeight: '600',
  },
});
