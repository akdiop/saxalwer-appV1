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

import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';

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
    titleWo: 'Kersa-yalla ak Fertilite',
    contentFr:
      "La fertilité est vue comme un don de Dieu. La Bible parle d'ouverture à la vie. Il est important de dialoguer avec ton conjoint et avec des conseillers spirituels de confiance pour naviguer les questions de planification familiale dans la foi.",
    contentWo:
      'Fertilite mooy baro bu Yalla jox. Bible bi wax na ci ubbeeku dund. Am na solo ci waxale ak sa jekkar ak conseils bu Yalla ci sunu yoon bu njeg.',
    faith: 'christianity',
    icon: 'heart',
    color: '#7A8C5A',
    category: 'Fertilité & Contraception',
    articleId: 15,
  },
  {
    id: 'islam-fertility',
    titleFr: 'Islam et Planification Familiale',
    titleWo: 'Islam ak Planification familiale',
    contentFr:
      "L'Islam permet la planification familiale pour protéger la santé de la mère et de la famille. Le Prophète (PSL) a autorisé l'espacement des naissances. Consulte un imam ou un savant de confiance pour des avis adaptés à ta situation.",
    contentWo:
      'Islam dafa yamal planification familiale ngir kaarange weru yaay ak ndey. Prophete (PSL) yamal na espacement ci doom yi. Jel Imam wala kenn ku xam Koran ngir gis tey wu la jem.',
    faith: 'islam',
    icon: 'moon',
    color: '#4A2F27',
    category: 'Fertilité & Contraception',
    articleId: 14,
  },
  {
    id: 'christian-pregnancy',
    titleFr: 'Christianisme et Grossesse',
    titleWo: 'Kersa-yalla ak Gatt',
    contentFr:
      "La grossesse est un moment sacré. Prier, demander conseil auprès de ta communauté chrétienne et prendre soin de ton corps et de ton bébé sont essentiels. Dieu t'accompagne à chaque étape.",
    contentWo:
      'Gatt mooy jamano bu tann. Takusaan, jel conseil ci sa communaute chretienne ak tangal sa yaram ak sa doom dagnu am solo. Yalla nekk na ci yaw ci jamano bu nekk.',
    faith: 'christianity',
    icon: 'heart',
    color: '#B5622A',
    category: 'Grossesse',
    articleId: 15,
  },
  {
    id: 'islam-pregnancy',
    titleFr: 'Islam et Maternité',
    titleWo: 'Islam ak Maternite',
    contentFr:
      "Le Coran honore les mères et les femmes enceintes. L'allaitement est encouragé jusqu'à 2 ans si possible. La période post-partum (Nifas) a des règles spécifiques : demande conseil à un savant.",
    contentWo:
      'Coran bi rafet na yaay yi ak jigeen yi mu gatt. Allaitement bi dagnu ko digal ba naar at su men. Post-partum (Nifas) am na leer yu bokk : jel xetu ci expert bu Coran.',
    faith: 'islam',
    icon: 'moon',
    color: '#D4AF37',
    category: 'Grossesse & Post-partum',
    articleId: 14,
  },
  {
    id: 'christian-body',
    titleFr: 'Christianisme et Soins du Corps',
    titleWo: 'Kersa-yalla ak Tangal yaram',
    contentFr:
      "Ton corps est un temple du Saint-Esprit (1 Cor 6:19). Prendre soin de ta santé reproductive est un acte de respect envers toi-même et envers Dieu. Ne néglige jamais ton bien-être.",
    contentWo:
      'Sa yaram mooy ker gu Saint-Esprit (1 Cor 6:19). Tangal sa weru yaram mooy boole bu rafetal sa bopp ak Yalla. Bul feey sa weru boppam.',
    faith: 'christianity',
    icon: 'sparkles',
    color: '#A65D40',
    category: 'Bien-être',
    articleId: 15,
  },
  {
    id: 'islam-body',
    titleFr: 'Islam et Santé Corporelle',
    titleWo: 'Islam ak Weru yaram',
    contentFr:
      "Le Prophète (PSL) a dit : \"Ton corps a un droit sur toi\". Protéger ta santé est une obligation religieuse. Le dépistage, la contraception et le soin de soi ne sont pas contraires à l'Islam.",
    contentWo:
      'Prophete (PSL) ko wax : "Sa yaram am na jamono ci yaw". Kaarange sa weru yaram mooy buro ci islam. Depistage, contraception, ak tangal bopp dagnu xamul ci Islam.',
    faith: 'islam',
    icon: 'star',
    color: '#4A2F27',
    category: 'Bien-être',
    articleId: 14,
  },
  {
    id: 'islam-menstruation',
    titleFr: 'Règles, jeûne et prière',
    titleWo: 'Règles, koor ak julli',
    contentFr:
      "Pendant les règles, la prière est suspendue sans avoir à être rattrapée, et le jeûne du Ramadan se rattrape plus tard dans l'année. Ce sont des allègements, pas une impureté de la personne — la femme garde toute sa dignité.",
    contentWo:
      'Ci diirub règles, julli bàyyeeku amul fesal, koor Ramadan dafay fesal ci ëllëg ci at mi. Yombalug lañu, du sobe boppu jigéen ji — dafa des ak dignitéam bu mat.',
    faith: 'islam',
    icon: 'moon',
    color: '#7A8C5A',
    category: 'Cycle & Règles',
    articleId: 140,
  },
  {
    id: 'christian-menstruation',
    titleFr: 'Les règles et la vie spirituelle',
    titleWo: 'Règles ak dundu diine',
    contentFr:
      "Aucune Église majeure n'impose de dispense de prière ou de communion liée aux règles aujourd'hui. Les gênes qui persistent viennent souvent de la culture, pas de l'enseignement religieux.",
    contentWo:
      'Benn Église bu mag bàyyiwul julli walla communion ndax règles tey. Yëngu-yëngu yi des, coutume lañu gëna bawoo, du jàngale diine.',
    faith: 'christianity',
    icon: 'sparkles',
    color: '#D4AF37',
    category: 'Cycle & Règles',
    articleId: 141,
  },
  {
    id: 'islam-breastfeeding',
    titleFr: 'Allaitement, foi et bien-être du bébé',
    titleWo: 'Nàmpal, ngëm ak wéru doom',
    contentFr:
      "Le Coran recommande deux ans d'allaitement « pour qui veut mener l'allaitement à son terme » — une recommandation, pas une obligation. Ne pas y arriver n'est jamais une faute.",
    contentWo:
      "Alxuraan bi digal na ñaari at nàmpal « ngir ku bëgg jeexal » — digal la, du obligation. Su ko manul, du njumte mukk.",
    faith: 'islam',
    icon: 'heart',
    color: '#B5622A',
    category: 'Grossesse & Post-partum',
    articleId: 142,
  },
  {
    id: 'christian-breastfeeding',
    titleFr: 'Allaitement et maternité chrétienne',
    titleWo: 'Nàmpal ak maternité chrétienne',
    contentFr:
      "La Bible ne prescrit ni méthode ni durée d'allaitement. Ce qui compte pour la foi, c'est l'amour porté à l'enfant — allaiter ou nourrir au biberon sont deux façons légitimes d'en prendre soin.",
    contentWo:
      "Bible bi jàngalewul méthode walla diirub nàmpal. Li am solo ngir ngëm mooy mbëggeel bi ñu jox doom ji — nàmpal walla biberon, ñaar yépp am solo lañu.",
    faith: 'christianity',
    icon: 'heart',
    color: '#7A8C5A',
    category: 'Grossesse & Post-partum',
    articleId: 143,
  },
  {
    id: 'universal-menopause',
    titleFr: 'Vivre la ménopause en paix avec sa foi',
    titleWo: 'Dund ménopause ci jàmm',
    contentFr:
      "La ménopause est une étape naturelle, pas une punition ni une fin. En islam, l'arrêt des règles libère la prière et le jeûne de toute suspension ; dans le christianisme, rien ne change dans la vie de l'Église.",
    contentWo:
      'Ménopause, etape naturel la, du mbugal walla jeex. Ci lislaam, jeexitalu règles dafay libéré julli ak koor ; ci christianisme, dara soppikuwul ci dundu Église bi.',
    faith: 'universal',
    icon: 'sparkles',
    color: '#D4AF37',
    category: 'Ménopause',
    articleId: 144,
  },
  {
    id: 'universal-screening',
    titleFr: 'Dépistage, pudeur et prévention',
    titleWo: 'Dépistage, kersa ak fagaru',
    contentFr:
      "Prendre soin de son corps et se faire dépister est encouragé par les traditions religieuses, pas condamné. La pudeur concerne le respect de la relation de soin, jamais une raison de renoncer à se soigner.",
    contentWo:
      'Tangal sa yaram ak def dépistage, ñu ngi ko digal ci traditions diine, du ñu ko tere. Kersa dafa aju ci teraanga relation soin bi, du firnde ngir bàyyi faju.',
    faith: 'universal',
    icon: 'star',
    color: '#4A2F27',
    category: 'IST & Dépistage',
    articleId: 145,
  },
  {
    id: 'universal-respect',
    titleFr: 'Respect, consentement et vie de couple',
    titleWo: 'Teraanga, consentement ak sëy',
    contentFr:
      "Toutes les traditions appellent au respect, à l'affection et à la protection dans le couple — jamais à la violence ou à la contrainte. Le consentement compte aussi dans le mariage.",
    contentWo:
      'Traditions yépp dañuy woo ci teraanga, mbëggeel ak aar ci sëy bi — du mukk violence walla contrainte. Consentement am na solo itam ci sëy bi.',
    faith: 'universal',
    icon: 'users',
    color: '#A65D40',
    category: 'Respect & Consentement',
    articleId: 146,
  },
  {
    id: 'universal-fgm',
    titleFr: 'Excision et religion : ce que disent vraiment les textes',
    titleWo: 'Xaraf ak diine : li texte yi dëgg-dëgg wax',
    contentFr:
      "Ni le Coran ni la Bible ne mentionnent l'excision. Al-Azhar et de nombreuses autorités religieuses la déclarent non obligatoire — c'est une coutume ethnique, pas une exigence de la foi.",
    contentWo:
      "Alxuraan walla Bible waxul xaraf. Al-Azhar ak kilifa diine yu bari dañu ko wax ni du obligation — coutume ethnique la, du digal diine.",
    faith: 'universal',
    icon: 'sparkles',
    color: '#A65D40',
    category: 'Protection',
    articleId: 147,
  },
  {
    id: 'islam-grief',
    titleFr: 'Fausse couche, deuil périnatal et foi',
    titleWo: 'Wadd doom, njumte ak ngëm',
    contentFr:
      "Une fausse couche n'est jamais une punition. Le deuil est reconnu et encouragé à être exprimé — la patience (sabr) n'exclut pas le chagrin.",
    contentWo:
      'Wadd doom, du mbugal mukk. Njumte, ñu ngi ko nangu te digal ñu ko wone — muñ (sabr) jalewul naqar.',
    faith: 'islam',
    icon: 'moon',
    color: '#D4AF37',
    category: 'Deuil',
    articleId: 148,
  },
  {
    id: 'christian-grief',
    titleFr: 'Fausse couche, deuil périnatal et foi',
    titleWo: 'Wadd doom, njumte ak ngëm',
    contentFr:
      "Le christianisme reconnaît la valeur de toute vie et n'enseigne jamais qu'une fausse couche est une punition. Pleurer cette perte est légitime, à n'importe quel terme.",
    contentWo:
      'Christianisme dafa nangu njariñu dund gu nekk te jàngalewul mukk ne wadd doom mbugal la. Jooy ñàkk bii am na solo, lu mu doon terme bi.',
    faith: 'christianity',
    icon: 'heart',
    color: '#7A8C5A',
    category: 'Deuil',
    articleId: 149,
  },
  {
    id: 'islam-intimacy',
    titleFr: 'Sexualité et plaisir dans le mariage',
    titleWo: 'Jaxaan ak neex ci sëy',
    contentFr:
      "L'islam reconnaît le plaisir des deux époux comme un droit mutuel. Le consentement compte à chaque fois, y compris dans le mariage.",
    contentWo:
      'Lislaam dafa nangu neexu ñaari sëy yi ni droit bu ñaar. Consentement am na solo saa su ne, ba ci sëy bi.',
    faith: 'islam',
    icon: 'heart',
    color: '#B5622A',
    category: 'Couple',
    articleId: 150,
  },
  {
    id: 'christian-intimacy',
    titleFr: 'Sexualité et plaisir dans le mariage',
    titleWo: 'Jaxaan ak neex ci sëy',
    contentFr:
      "La Bible affirme la réciprocité du plaisir et du désir entre époux (1 Corinthiens 7:3). En parler ouvertement fait partie d'un mariage sain.",
    contentWo:
      "Bible bi dafay firndeel réciprocité neex ak bëgg-bëgg diggante sëy yi (1 Corinthiens 7:3). Ko wax ci biti bokk na ci sëy bu wér.",
    faith: 'christianity',
    icon: 'sparkles',
    color: '#D4AF37',
    category: 'Couple',
    articleId: 151,
  },
  {
    id: 'universal-mental-health',
    titleFr: 'Santé mentale, dépression et foi',
    titleWo: 'Wéru xel, dépression ak ngëm',
    contentFr:
      "La dépression n'est ni une punition ni un manque de foi. Prier et se faire soigner (psychologue, psychiatre) se complètent, sans remplacer l'un l'autre.",
    contentWo:
      'Dépression du mbugal walla ñàkk ngëm. Julli ak faju (psychologue, psychiatre) dañuy dalaale, kenn du wuutu keneen.',
    faith: 'universal',
    icon: 'star',
    color: '#4A2F27',
    category: 'Santé mentale',
    articleId: 152,
  },
  {
    id: 'universal-unmarried-pregnancy',
    titleFr: 'Grossesse hors mariage : accueillir sans juger',
    titleWo: 'Gàtt bu suñu séy : nangu amul àtte',
    contentFr:
      "Aucune tradition religieuse n'enseigne qu'une femme enceinte hors mariage mérite d'être abandonnée sur le plan de la santé. Le suivi médical reste un droit, jamais un privilège.",
    contentWo:
      'Benn tradition diine jàngalewul ne jigéen ju ëmb suñu séy yelloo na ñu ko bàyyi ci wàllu wér. Topptoo médical, droit la, du privilège.',
    faith: 'universal',
    icon: 'heart',
    color: '#7A8C5A',
    category: 'Grossesse',
    articleId: 153,
  },
  {
    id: 'universal-hiv',
    titleFr: 'VIH, stigma et foi : vivre avec dignité',
    titleWo: 'VIH, stigma ak ngëm',
    contentFr:
      "Le VIH n'est jamais une punition divine. Avec un traitement bien suivi, une personne séropositive peut vivre normalement et ne pas transmettre le virus.",
    contentWo:
      'VIH, du mbugal mu Yàlla mukk. Ak faju bu sax, nit ku séropositif mën na dund normal te bañ jotti virus bi.',
    faith: 'universal',
    icon: 'star',
    color: '#B5622A',
    category: 'IST & Dépistage',
    articleId: 154,
  },
  {
    id: 'universal-vaccination',
    titleFr: 'Vaccination et religion : démêler le vrai du faux',
    titleWo: 'Vaccination ak diine',
    contentFr:
      "Aucune tradition religieuse n'interdit la vaccination. Le vaccin HPV, qui prévient le cancer du col, ne rend pas stérile — une rumeur largement démentie.",
    contentWo:
      'Benn tradition diine terewul vaccination. Vaccin HPV, buy moytu cancer col, taxul stérile — rumeur bu ñu démenti.',
    faith: 'universal',
    icon: 'sparkles',
    color: '#D4AF37',
    category: 'Prévention',
    articleId: 155,
  },
  {
    id: 'islam-pma',
    titleFr: 'PMA, adoption et infertilité',
    titleWo: 'PMA, adoption ak ñàkk doom',
    contentFr:
      "La FIV et l'insémination sont généralement admises avec les gamètes du couple marié. L'adoption (kafala) est encouragée, avec ses règles propres.",
    contentWo:
      'FIV ak insémination, ñu ngi leen gën a nangu ak gamètes sëy yu takk yi. Adoption (kafala) ñu ngi ko digal, ak dogal ci boppam.',
    faith: 'islam',
    icon: 'moon',
    color: '#4A2F27',
    category: 'Fertilité & Contraception',
    articleId: 156,
  },
  {
    id: 'christian-pma',
    titleFr: 'PMA, adoption et infertilité',
    titleWo: 'PMA, adoption ak ñàkk doom',
    contentFr:
      "Les positions varient selon les Églises sur la FIV, mais toutes encouragent l'adoption comme un chemin de parentalité à part entière.",
    contentWo:
      'Positions yi dañuy wuute ci Églises ci FIV, waaye yépp dañuy digal adoption ni yoon bu mat ngir doon waajur.',
    faith: 'christianity',
    icon: 'heart',
    color: '#A65D40',
    category: 'Fertilité & Contraception',
    articleId: 157,
  },
  {
    id: 'universal-circumcision',
    titleFr: 'Circoncision masculine : religion et santé',
    titleWo: 'Xaraf góor : diine ak wér',
    contentFr:
      "Contrairement à l'excision, la circoncision masculine a un fondement religieux reconnu et des bénéfices de santé documentés (réduction du risque VIH).",
    contentWo:
      'Safaan xaraf jigéen, xaraf góor am na fondement diine ñu xam ak njariñ wér ñu firndeel (wàññi risque VIH).',
    faith: 'universal',
    icon: 'users',
    color: '#D4AF37',
    category: 'Protection',
    articleId: 158,
  },
  {
    id: 'islam-polygamy',
    titleFr: 'Polygamie et santé : quelques repères',
    titleWo: 'Polygamie ak wér',
    contentFr:
      "Dépistage régulier, équité, charge émotionnelle : des repères de santé physique et mentale pour les foyers polygames, au-delà du débat théologique.",
    contentWo:
      'Dépistage bu sax, équité, yaram émotionnel : repères wér physique ak mentale ngir njaboot polygame yi.',
    faith: 'islam',
    icon: 'moon',
    color: '#B5622A',
    category: 'Santé mentale',
    articleId: 159,
  },
  {
    id: 'islam-puberty',
    titleFr: 'Puberté et premières règles',
    titleWo: 'Puberté ak njëkku règles',
    contentFr:
      "Préparer sa fille aux premières règles avant qu'elles n'arrivent réduit la peur — les règles sont un signe de bonne santé, pas une honte.",
    contentWo:
      'Waajal sa janq njëkku règles balaa mu am, dafay wàññi ragal — règles yi, siin wér lañu, du kersa.',
    faith: 'islam',
    icon: 'sparkles',
    color: '#7A8C5A',
    category: 'Cycle & Règles',
    articleId: 160,
  },
  {
    id: 'christian-puberty',
    titleFr: 'Puberté et premières règles',
    titleWo: 'Puberté ak njëkku règles',
    contentFr:
      "Le christianisme n'entoure les règles d'aucun rite ni interdit. Une conversation honnête et positive construit une relation de confiance.",
    contentWo:
      'Christianisme temewul règles yi ak benn rite walla tere. Waxtaan bu dëggu te positif dafay yékkati kóolute.',
    faith: 'christianity',
    icon: 'heart',
    color: '#D4AF37',
    category: 'Cycle & Règles',
    articleId: 161,
  },
  {
    id: 'universal-cancer',
    titleFr: 'Maladie grave, cancer et espérance spirituelle',
    titleWo: 'Feebar bu réy, cancer ak yaakaar spirituel',
    contentFr:
      "Un cancer n'est jamais une punition. La prière et la médecine se complètent — le dépistage précoce reste essentiel et sauve des vies.",
    contentWo:
      'Cancer du mbugal mukk. Julli ak médecine dañuy dalaale — dépistage bu gaaw dafa des am solo te musal bakkan.',
    faith: 'universal',
    icon: 'star',
    color: '#A65D40',
    category: 'Santé mentale',
    articleId: 162,
  },
  {
    id: 'universal-compassion',
    titleFr: 'Toutes confessions : Compassion envers soi',
    titleWo: 'Yepp : Nob ci sa bopp',
    contentFr:
      "Quelle que soit ta foi, tu mérites compassion, dignité et accès aux soins de santé. Ta spiritualité peut être une force dans ton parcours de santé. Tu n'es jamais seule.",
    contentWo:
      'Kon ngir sa gem, am nga jamono ci nob, dignite ak soxla ci weru yaram. Sa gem-gem ci Yalla men na dimbali la ci sa yoon bu wer. Amula benn ci sa biir.',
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
              {wo ? 'Jàng xibaar bi mépp' : "Lire l'article complet"}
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
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Dellu' : 'Retour'}
            >
              <Ionicons name="chevron-back" size={20} color="white" />
            </Pressable>

            <View style={styles.headerTitleWrap}>
              <Text style={styles.headerTitle}>{wo ? 'Gem-gem ak Wer' : 'Foi & Santé'}</Text>
              <Text style={styles.headerSubtitle}>
                {wo
                  ? 'Liggeey ci kersa-yalla ak weru yaram'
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
                <Text style={styles.introTitle}>{wo ? 'Yeg-yegal ci sa gem ak sa wer' : 'Harmoniser foi et santé'}</Text>
              </View>

              <Text style={styles.introText}>
                {wo
                  ? 'SaxalWér rafetal ni sa gem-gem ci Yalla dafa am solo ci sa yoon bu wer. Fii, amal na ressources ngir japp naka nga men a liggeey ci gem-gem ak wer ci ker wu bees.'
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
                <Text style={styles.externalTitle}>{wo ? 'Liggeey yu yees' : 'Aller plus loin'}</Text>
              </View>

              <Text style={styles.externalText}>
                {wo
                  ? 'Jel na xetu ci imam, pasteur, wala expert bu spirituel ngir gis tey wu la jem ci sa situation.'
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
                    ? 'Mode oral dafa dox'
                    : 'Mode oral tedd'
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
    fontSize: 30,
    fontWeight: '600',
    fontFamily: Fonts.serif,
    color: 'white',
    lineHeight: 34,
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
    fontSize: 28,
    fontWeight: '600',
    fontFamily: Fonts.serif,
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
    fontSize: 17,
    fontWeight: '600',
    color: BASE.deepGreen,
    marginBottom: 8,
    lineHeight: 22,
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
