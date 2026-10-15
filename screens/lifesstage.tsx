/**
 * LifeStageDetail page — Figma → React Native conversion
 * Dynamic route: /etape/[stage]
 * stage = 'young' | 'pregnant' | 'mature'
 *
 */
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';
import { LifeStagePoster } from '../components/article/LifeStagePoster';
import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { ARTICLES, type Article } from '../data/articles';
import { useSpeak } from '../hooks/usespeak';

type StageKey = 'young' | 'autonomie' | 'fertilite' | 'pregnant' | 'postpartum' | 'mature';

const BASE = {
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  gold: '#D4AF37',
  sand: '#D4A853',
};

// ---------------------------------------------------------------------------
// Stage data
// ---------------------------------------------------------------------------
const STAGE_DATA: Record<
  StageKey,
  {
    label: string; labelWo: string;
    sub: string; subWo: string;
    color: string;
    activities: { icon: string; iconSet: 'feather' | 'mci'; title: string; titleWo: string; desc: string; descWo: string; route: string }[];
    sports: { name: string; nameWo: string; icon: string; iconSet: 'feather' | 'mci'; note: string; noteWo: string }[];
    myths: { myth: string; mythWo: string; truth: string; truthWo: string }[];
    tips: { icon: string; iconSet: 'feather' | 'mci'; title: string; titleWo: string; desc: string; descWo: string; route?: string }[];
  }
> = {
  young: {
    label: 'Découverte',
    labelWo: 'Sëttali',
    sub: 'Corps, émotions et premières explorations',
    subWo: 'Yëgël sa xam-xam ci yow',
    color: '#C17F3B',
    activities: [
      { icon: 'heart', iconSet: 'feather', title: 'Écoute de soi', titleWo: 'Dégante sa boppam', desc: 'Apprends à reconnaître les émotions et les signaux de ton corps.', descWo: 'Xam sa yëgëm ak xamnaa sa yaram.', route: '/bibliotheque/135' },
      { icon: 'book-open', iconSet: 'feather', title: 'Éducation sexuelle', titleWo: 'Jàngale ci yëgëm', desc: 'Comprendre la physiologie, le consentement et les relations saines.', descWo: 'Xam réewum yaram, dëggël ak waxataane bu baax.', route: '/bibliotheque/103' },
      { icon: 'shield', iconSet: 'feather', title: 'Prévention IST', titleWo: 'Jiitu IST', desc: 'Méthodes de protection et dépistage régulier.', descWo: 'Yëgël jiitu ak gis-gis ci bi yëgg.', route: '/bibliotheque/4' },
    ],
    sports: [
      { name: 'Yoga', nameWo: 'Yoga', icon: 'activity', iconSet: 'feather', note: 'Flexibilité et conscience corporelle', noteWo: 'Xam sa yaram ci kanam' },
      { name: 'Danse', nameWo: 'Tànk', icon: 'music', iconSet: 'feather', note: 'Expression et connexion', noteWo: 'Bàyyi sa xol jàppanti' },
      { name: 'Course à pied', nameWo: 'Daw', icon: 'activity', iconSet: 'feather', note: 'Endurance et libération d\'endorphines', noteWo: 'Teggin ak yaram bu dëgg' },
    ],
    myths: [
      { myth: 'Le premier rapport est toujours douloureux.', mythWo: 'Sax bu njëkk dafa metti.', truth: 'Avec le bon partenaire et de la préparation, ce n\'est pas nécessairement le cas.', truthWo: 'Ak partenaire bi baax ak dëggël, dafa mën fàttal.' },
      { myth: 'L\'hymen prouve la virginité.', mythWo: 'Hymen dafa wone jëfandikoo.', truth: 'L\'hymen peut varier naturellement et n\'est pas un indicateur fiable.', truthWo: 'Hymen dafa soppi ak yaram te du xewël dëgg.' },
    ],
    tips: [
      { icon: 'moon', iconSet: 'feather', title: 'Suivi du cycle', titleWo: 'Xool sa cycle', desc: 'Apprenez à connaître les phases de votre cycle menstruel.', descWo: 'Jàng ci xewël sa yaram ci kàddu.' },
      { icon: 'heart', iconSet: 'feather', title: 'Consentement', titleWo: 'Dëggël', desc: 'Comprendre et communiquer ses limites et désirs.', descWo: 'Xam te wax sa dëgg ak sa dëkk.' },
    ],
  },
  autonomie: {
    label: 'Autonomie',
    labelWo: 'Sag bopp',
    sub: 'Choix éclairés, équilibre et vie active',
    subWo: 'Tànn yu leer, jàmm ak dund gu am doole',
    color: '#B5622A',
    activities: [
      { icon: 'shield', iconSet: 'feather', title: 'Choisir sa contraception', titleWo: 'Tànn sa contraception', desc: 'Comparer les méthodes et trouver celle qui convient à ta vie.', descWo: 'Comparer méthodes yi ak gis bi la gëna nekk.', route: '/bibliotheque/1' },
      { icon: 'activity', iconSet: 'feather', title: 'Suivi du cycle et symptômes', titleWo: 'Topp sa cycle', desc: 'Repérer les irrégularités et mieux dialoguer avec un professionnel.', descWo: 'Xam soppeeku yi te wax ko ak dokteur bi.', route: '/bibliotheque/25' },
      { icon: 'users', iconSet: 'feather', title: 'Santé sexuelle et couple', titleWo: 'Wér ci séy', desc: 'Communication, plaisir et prévention dans une vie intime épanouie.', descWo: 'Waxtaan, neex ak jiitu ci sa dund intime.', route: '/bibliotheque/136' },
    ],
    sports: [
      { name: 'Renforcement musculaire', nameWo: 'Dëgg matt', icon: 'activity', iconSet: 'feather', note: 'Énergie et posture au quotidien', noteWo: 'Doole ak position bu baax' },
      { name: 'Marche rapide', nameWo: 'Dem-dem bu gaaw', icon: 'compass', iconSet: 'feather', note: 'Accessible et bon pour le cœur', noteWo: 'Baax na ci xol bi' },
      { name: 'Yoga ou pilates', nameWo: 'Yoga', icon: 'wind', iconSet: 'feather', note: 'Gestion du stress et souplesse', noteWo: 'Xool stress ak sa yaram' },
    ],
    myths: [
      { myth: 'La contraception hormonale rend infertile à long terme.', mythWo: 'Contraception dafa mën xàddi doom ba fàww.', truth: 'La fertilité revient après l\'arrêt, quelle que soit la durée d\'utilisation.', truthWo: 'Man a am doom dellu na su ko bàyyee, li mu yagg.' },
      { myth: 'Sans symptôme, pas besoin de suivi gynécologique.', mythWo: 'Su amul symptôme, waruloo suivi gynécologique.', truth: 'Un dépistage régulier reste utile même sans symptôme apparent.', truthWo: 'Dépistage bu dëgëër am na solo, symptôme walla amul.' },
    ],
    tips: [
      { icon: 'calendar', iconSet: 'feather', title: 'Bilan annuel', titleWo: 'Bilan bu at', desc: 'Une consultation gynécologique par an, même sans symptôme.', descWo: 'Benn consultation gynécologique ci at bi, symptôme walla amul.' },
      { icon: 'shield', iconSet: 'feather', title: 'Dépistage IST', titleWo: 'Dépistage IST', desc: 'À renouveler à chaque nouveau partenaire.', descWo: 'Def ko ci bépp partenaire bu bees.' },
    ],
  },
  fertilite: {
    label: 'Projet bébé',
    labelWo: 'Xalaat u doom',
    sub: 'Comprendre sa fertilité et avancer à son rythme',
    subWo: 'Xam sa fertilité te dox ci sa yoon',
    color: '#4E7C6B',
    activities: [
      { icon: 'sun', iconSet: 'feather', title: 'Comprendre ma fertilité', titleWo: 'Xam sama fertilité', desc: 'Fenêtre fertile, ovulation et facteurs qui comptent vraiment.', descWo: 'Waxtu fertile, ovulation ak li am solo.', route: '/bibliotheque/3' },
      { icon: 'help-circle', iconSet: 'feather', title: 'Quand consulter pour la fertilité', titleWo: 'Kañ nga war a woolu', desc: 'Après combien de temps, quels examens, et ce qui peut aider — sans culpabiliser.', descWo: 'Ginnaaw ñaata waxtu, ban seetu, ak li mën a dimbali — bu ñu ci àtte.', route: '/bibliotheque/9' },
      { icon: 'activity', iconSet: 'feather', title: 'PMA & options médicales', titleWo: 'PMA ak yoon yu médical', desc: 'Insémination, FIV et cadre légal au Sénégal.', descWo: 'Insémination, FIV ak yoon ci Senegaal.', route: '/bibliotheque/130' },
    ],
    sports: [
      { name: 'Marche régulière', nameWo: 'Dox bu dëgëër', icon: 'compass', iconSet: 'feather', note: 'Doux pour le corps et le moral', noteWo: 'Baax na ci yaram ak xol' },
      { name: 'Yoga & respiration', nameWo: 'Yoga ak noyyi', icon: 'wind', iconSet: 'feather', note: 'Aide à gérer le stress lié à l\'attente', noteWo: 'Dimbali ci xarañ stress bi' },
      { name: 'Natation', nameWo: 'Daaw', icon: 'droplets', iconSet: 'feather', note: 'Endurance douce, faible impact', noteWo: 'Yaram bu woyof, du metti' },
    ],
    myths: [
      { myth: 'Si ça ne marche pas au bout de quelques mois, c\'est qu\'il y a un problème.', mythWo: 'Su baaxul ci ay weer, am na problème.', truth: 'Jusqu\'à 12 mois d\'essais réguliers (6 mois après 35 ans) est considéré comme normal avant un bilan.', truthWo: 'Ba 12 weer di jéem (6 weer su weesu 35 at) lu normal la balaa bilan.' },
      { myth: 'L\'infertilité est toujours un problème féminin.', mythWo: 'Infertilité jigéen rekk moo ko yor.', truth: 'Dans environ la moitié des cas, un facteur masculin est en cause : le bilan concerne les deux partenaires.', truthWo: 'Ci genn-wàll ci yaakaar, góor moo ci am wàll : bilan bi ñaar ñoo ko war.' },
    ],
    tips: [
      { icon: 'moon', iconSet: 'feather', title: 'Suivre mon ovulation', titleWo: 'Topp sama ovulation', desc: 'Repérer ta fenêtre fertile aide à cibler les bons moments.', descWo: 'Xam sa waxtu fertile dana la dimbali.', route: '/suivi' },
      { icon: 'heart', iconSet: 'feather', title: 'Prendre soin de son moral', titleWo: 'Topp sa xol', desc: 'Demander du soutien n\'est pas un échec : le vécu émotionnel compte autant que le médical.', descWo: 'Laaj ndimbal du ñàkk : sa xol am na solo ni sa yaram.', route: '/soutien' },
    ],
  },
  pregnant: {
    label: 'Maternité',
    labelWo: 'Yaay',
    sub: 'Grossesse, naissance et post-partum',
    subWo: 'Gàtt, wuute ak ginnaaw doom',
    color: '#8B6E6E',
    activities: [
      { icon: 'heart', iconSet: 'feather', title: 'Suivi prénatal', titleWo: 'Gis-gis ci kanam', desc: 'Consultations régulières et surveillance de la santé maternelle.', descWo: 'Gis-gis yu dëgëër ak control ci wér yaay.', route: '/bibliotheque/127' },
      { icon: 'activity', iconSet: 'feather', title: 'Préparation à la naissance', titleWo: 'Dëggël wuute', desc: 'Techniques de respiration, massage et préparation mentale.', descWo: 'Yëgël émul, pétrissage ak dëggël xol.', route: '/bibliotheque/132' },
      { icon: 'shield', iconSet: 'feather', title: 'Nutrition prénatale', titleWo: 'Lekk bu baax', desc: 'Alimentation équilibrée et suppléments recommandés.', descWo: 'Lekk yu dëgëër ak compléments yu jëm.', route: '/bibliotheque/2' },
    ],
    sports: [
      { name: 'Yoga prénatal', nameWo: 'Yoga ci gàtt', icon: 'activity', iconSet: 'feather', note: 'Adapté aux trimestres', noteWo: 'Dëggël ci kàddu yi' },
      { name: 'Natation', nameWo: 'Daaw', icon: 'droplets', iconSet: 'feather', note: 'Faible impact, très bénéfique', noteWo: 'Dafa baax lool ak yaram' },
      { name: 'Marche douce', nameWo: 'Dem-dem bu xollu', icon: 'compass', iconSet: 'feather', note: 'Circulation et bien-être', noteWo: 'Dëllu demm ak teggin' },
    ],
    myths: [
      { myth: 'Il faut manger pour deux.', mythWo: 'Faar nañu lekk ngir ñaar.', truth: 'La qualité prime sur la quantité — 300 kcal supplémentaires suffisent.', truthWo: 'Baax bi ko gëna ko mbër — 300 kcal ci kanam ak.' },
      { myth: 'Le sport est dangereux pendant la grossesse.', mythWo: 'Spor dafa xam-xam ci gàtt.', truth: 'L\'activité physique modérée est généralement bénéfique.', truthWo: 'Jëf bu dëgëër dafa baax lool.' },
    ],
    tips: [
      { icon: 'book-open', iconSet: 'feather', title: 'Plan de naissance', titleWo: 'Plan wuute', desc: 'Préparez vos souhaits pour l\'accouchement avec votre équipe médicale.', descWo: 'Dëggël sa bëgg ci wuute ak dokteur yi.', route: '/bibliotheque/132' },
      { icon: 'heart', iconSet: 'feather', title: 'Soutien post-partum', titleWo: 'Ndimbal ginnaaw doom', desc: 'Ressources pour le baby-blues et la dépression post-partum.', descWo: 'Ndimbal ci baby-blues ak dépression ginnaaw doom.', route: '/bibliotheque/133' },
    ],
  },
  postpartum: {
    label: 'Post-partum',
    labelWo: 'Ginnaaw wàsin',
    sub: 'Récupérer, s\'apprivoiser et prendre soin de soi',
    subWo: 'Noppalu, jàppoo sa bopp te topp sa yaram',
    color: '#9C6B5B',
    activities: [
      { icon: 'heart', iconSet: 'feather', title: 'Prendre soin de soi après l\'accouchement', titleWo: 'Topp sa bopp ginnaaw wàsin', desc: 'Récupération du corps, saignements, fatigue et signes à surveiller.', descWo: 'Noppalu yaram, deret, tàyyeel ak firnde yi.', route: '/bibliotheque/7' },
      { icon: 'droplet', iconSet: 'feather', title: 'Allaitement', titleWo: 'Nàmpal', desc: 'Bien démarrer, gérer les douleurs et les difficultés fréquentes.', descWo: 'Tàmbali bu baax, xarañ metit ak jafe-jafe yi.', route: '/bibliotheque/23' },
      { icon: 'sun', iconSet: 'feather', title: 'Baby blues & humeur', titleWo: 'Baby blues ak xol', desc: 'Ce qui est normal, ce qui doit alerter, et où trouver du soutien.', descWo: 'Li normal, li war a jaaxal, ak fu nga jële ndimbal.', route: '/bibliotheque/133' },
    ],
    sports: [
      { name: 'Marche douce', nameWo: 'Dox bu woyof', icon: 'compass', iconSet: 'feather', note: 'Reprise progressive, à ton rythme', noteWo: 'Tàmbali ndànk-ndànk, ci sa yoon' },
      { name: 'Rééducation du périnée', nameWo: 'Rééducation périnée', icon: 'activity', iconSet: 'feather', note: 'Essentielle avant tout sport intense', noteWo: 'Am solo balaa spor bu tar' },
      { name: 'Étirements doux', nameWo: 'Étirements yu woyof', icon: 'wind', iconSet: 'feather', note: 'Soulage le dos et les tensions', noteWo: 'Dindi metitu giñ ak tension' },
    ],
    myths: [
      { myth: 'Le baby blues, c\'est juste être fragile.', mythWo: 'Baby blues, néew-doole rekk la.', truth: 'C\'est très fréquent et lié aux changements hormonaux ; s\'il dure ou s\'aggrave, ce n\'est pas de la faiblesse et il faut en parler.', truthWo: 'Dafa bare te bawoo ci hormones ; su yàggee walla gën a metti, du néew-doole, waxal ko.' },
      { myth: 'On peut reprendre le sport intense tout de suite.', mythWo: 'Mën nga tàmbaliwaat spor bu tar léegi.', truth: 'Le corps a besoin de récupérer ; on commence en douceur, après avis médical et rééducation du périnée.', truthWo: 'Yaram bi soxla na noppalu ; tàmbali ndànk, ginnaaw avis médical.' },
    ],
    tips: [
      { icon: 'shield', iconSet: 'feather', title: 'Contraception post-partum', titleWo: 'Contraception ginnaaw wàsin', desc: 'Le retour de couches peut surprendre : parle contraception dès la visite post-natale.', descWo: 'Règles yi mën dellusi bu gaaw : waxal contraception ci visite post-natale.', route: '/bibliotheque/1' },
      { icon: 'phone', iconSet: 'feather', title: 'Où trouver du soutien', titleWo: 'Fu nga jëlee ndimbal', desc: 'Sage-femme, bajenu gox ou proche de confiance : tu n\'as pas à tout porter seule.', descWo: 'Sage-femme, bajenu gox walla ku nga wóolu : doo ko yenu sa bopp.', route: '/soutien' },
    ],
  },
  mature: {
    label: 'Plénitude',
    labelWo: 'Sellal',
    sub: 'Ménopause, sagesse et épanouissement',
    subWo: 'Ménopause, xam-xam ak bàyyeef',
    color: '#5C7C6B',
    activities: [
      { icon: 'activity', iconSet: 'feather', title: 'Gestion des symptômes', titleWo: 'Xaar xewël yi', desc: 'Bouffées de chaleur, troubles du sommeil et solutions naturelles.', descWo: 'Tangal, wacc nataal ak dëggër yi ci kanam.', route: '/bibliotheque/21' },
      { icon: 'heart', iconSet: 'feather', title: 'Santé osseuse', titleWo: 'Wér si buur yi', desc: 'Prévention de l\'ostéoporose par l\'alimentation et l\'exercice.', descWo: 'Jiitu ostéoporose ak lekk ak jëf.', route: '/bibliotheque/137' },
      { icon: 'shield', iconSet: 'feather', title: 'Santé cardiovasculaire', titleWo: 'Wér jant bi', desc: 'Suivi tensionnel, cholestérol et mode de vie sain.', descWo: 'Gis-gis tension, cholestérol ak wer bu baax.', route: '/bibliotheque/138' },
    ],
    sports: [
      { name: 'Pilates', nameWo: 'Pilates', icon: 'activity', iconSet: 'feather', note: 'Force, posture et équilibre', noteWo: 'Dëgg, position ak equilibre' },
      { name: 'Qi Gong', nameWo: 'Qi Gong', icon: 'wind', iconSet: 'feather', note: 'Énergie et sérénité', noteWo: 'Teggin ak jàmm' },
      { name: 'Randonnée', nameWo: 'Dem wàll', icon: 'compass', iconSet: 'feather', note: 'Impact modéré, santé globale', noteWo: 'Dëgëër ak wer bu kanam' },
    ],
    myths: [
      { myth: 'La ménopause marque la fin de la sexualité.', mythWo: 'Ménopause doxu fenn ci yëgëm.', truth: 'La vie sexuelle peut rester épanouissante après la ménopause.', truthWo: 'Yëgëm mën dem bu baax ginnaaw ménopause.' },
      { myth: 'Les hormones sont dangereuses.', mythWo: 'Hormon yi dañu xam-xam.', truth: 'Les traitements hormonaux modernes sont sûrs pour la plupart des femmes.', truthWo: 'Traitement hormon yu dëgg yi dañu baax ngir arti dëkk.' },
    ],
    tips: [
      { icon: 'sun', iconSet: 'feather', title: 'Vitamine D & Calcium', titleWo: 'Vitamine D & Calcium', desc: 'Essentiels pour les os et l\'humeur à cette étape.', descWo: 'Dafa waral ngir buur yi ak xol ci kàddu bi.' },
      { icon: 'moon', iconSet: 'feather', title: 'Hygiène du sommeil', titleWo: 'Wer ci nataal', desc: 'Routine apaisante pour mieux dormir malgré les bouffées de chaleur.', descWo: 'Routine douce ngir nataal ak tangal yi.' },
    ],
  },
};

function SectionIcon({ icon, iconSet, color, size = 16 }: { icon: string; iconSet: 'feather' | 'mci'; color: string; size?: number }) {
  if (iconSet === 'mci') return <MaterialCommunityIcons name={icon as any} size={size} color={color} />;
  return <Feather name={icon as any} size={size} color={color} />;
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------
export default function LifeStageDetailScreen() {
  const router = useRouter();
  const rawParams = useLocalSearchParams();
  const stageParam = typeof rawParams.stage === 'string' ? rawParams.stage : 'young';
  const stage: StageKey = ['young', 'autonomie', 'fertilite', 'pregnant', 'postpartum', 'mature'].includes(stageParam)
    ? (stageParam as StageKey)
    : 'young';

  const { language, oralMode } = useApp();
  const { speak, stop } = useSpeak();
  const wo = language === 'wo';
  const data = STAGE_DATA[stage];

  // Les articles sont catégorisés en 3 fonds seulement (young/pregnant/mature).
  // Les stages plus fins reprennent le fonds parent le plus proche : autonomie
  // → young (contraception, IST, cycle) ; fertilité et post-partum → pregnant
  // (fertilité, grossesse, allaitement, post-partum sont tous taggés 'pregnant').
  const articleStageSource: Article['stage'] =
    stage === 'autonomie' ? 'young' : stage === 'fertilite' || stage === 'postpartum' ? 'pregnant' : (stage as Article['stage']);
  const stageArticles: Article[] = ARTICLES.filter((a) => a.stage === articleStageSource).slice(0, 4);

  const stageSummary = React.useMemo(() => {
    const topActivities = (wo ? data.activities.map((item) => item.titleWo) : data.activities.map((item) => item.title))
      .slice(0, 3)
      .join(', ');
    const topTips = (wo ? data.tips.map((item) => item.titleWo) : data.tips.map((item) => item.title))
      .slice(0, 2)
      .join(', ');

    if (wo) {
      return `${data.labelWo}. ${data.subWo}. Jëfandikoo yi: ${topActivities}. Digalante yi: ${topTips}.`;
    }

    return `${data.label}. ${data.sub}. Activites recommandees: ${topActivities}. Conseils pratiques: ${topTips}.`;
  }, [data, wo]);

  React.useEffect(() => stop, [stop]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Hero */}
        <View style={{ height: 200 }}>
          <LifeStagePoster title="" stage={stage} height={200} />
          <View style={styles.heroOverlay} />
          {/* Back */}
          <Pressable
            onPress={() => router.back()}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Dellu' : 'Retour'}
          >
            <Feather name="chevron-left" size={20} color="white" />
          </Pressable>
          {/* Stage label */}
          <View style={styles.heroLabel}>
            <Text style={styles.heroLabelText}>{wo ? data.labelWo : data.label}</Text>
            <Text style={styles.heroSub}>{wo ? data.subWo : data.sub}</Text>
          </View>
          {/* Oral mode button */}
          {oralMode && (
            <Pressable
              onPress={() => speak(stageSummary)}
              style={styles.oralBtn}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Jàng xayma etapp bii' : 'Lire le resume de cette etape'}
            >
              <Feather name="volume-2" size={16} color="white" />
            </Pressable>
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>

          {/* ── Activities ── */}
          <Section
            title={wo ? 'Jëfandikoo bi' : 'Activités recommandées'}
            icon="activity"
            iconSet="feather"
            color={data.color}
            onSpeakSection={() =>
              speak(
                wo
                  ? `${data.labelWo}. Jefandikoo yi: ${data.activities
                      .map((act) => `${act.titleWo}. ${act.descWo}`)
                      .join(' ')}`
                  : `${data.label}. Activites recommandees: ${data.activities
                      .map((act) => `${act.title}. ${act.desc}`)
                      .join(' ')}`
              )
            }
          >
            {data.activities.map((act, i) => (
              <Pressable
                key={i}
                style={styles.listCard}
                onPress={() => router.push(act.route as never)}
              >
                <View style={[styles.listCardIcon, { backgroundColor: `${data.color}15` }]}>
                  <SectionIcon icon={act.icon} iconSet={act.iconSet} color={data.color} size={18} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.listCardTitle}>{wo ? act.titleWo : act.title}</Text>
                  <Text style={styles.listCardDesc}>{wo ? act.descWo : act.desc}</Text>
                </View>
                <Feather name="chevron-right" size={16} color={`${BASE.cocoa}40`} />
              </Pressable>
            ))}
          </Section>

          {/* ── Sport & Mouvement ── */}
          <Section
            title={wo ? 'Spor yu jëm' : 'Sport & Mouvement'}
            icon="dumbbell"
            iconSet="mci"
            color={data.color}
            onSpeakSection={() =>
              speak(
                wo
                  ? `Spor yu jem: ${data.sports.map((sp) => `${sp.nameWo}. ${sp.noteWo}`).join(' ')}`
                  : `Sport et mouvement: ${data.sports.map((sp) => `${sp.name}. ${sp.note}`).join(' ')}`
              )
            }
          >
            <View style={styles.bulletCard}>
              {data.sports.map((sp, i) => (
                <View key={i} style={styles.bulletRow}>
                  <View style={[styles.bulletDot, { backgroundColor: data.color }]} />
                  <Text style={styles.bulletText}>
                    {wo ? `${sp.nameWo} — ${sp.noteWo}` : `${sp.name} — ${sp.note}`}
                  </Text>
                </View>
              ))}
            </View>
          </Section>

          {/* ── Idées reçues vs réalité ── */}
          <Section
            title={wo ? 'Xeet yu yees' : 'Idées reçues vs réalité'}
            icon="alert-triangle"
            iconSet="feather"
            color={BASE.terracotta}
            onSpeakSection={() =>
              speak(
                wo
                  ? `Xeet yu yees: ${data.myths
                      .map((item) => `Xel mu dul dëgg: ${item.mythWo}. Dëgg mooy: ${item.truthWo}`)
                      .join(' ')}`
                  : `Demystification: ${data.myths
                      .map((item) => `Mythe: ${item.myth}. Verite: ${item.truth}`)
                      .join(' ')}`
              )
            }
          >
            {data.myths.map((m, i) => (
              <View key={i} style={styles.mythCard}>
                <View style={styles.mythHeader}>
                  <View style={[styles.pill, styles.pillMyth]}>
                    <Text style={styles.pillMythText}>{wo ? 'NJAAXUM' : 'MYTHE'}</Text>
                  </View>
                  <Text style={styles.mythText}>{wo ? m.mythWo : m.myth}</Text>
                </View>
                <View style={styles.truthRow}>
                  <View style={[styles.pill, styles.pillTruth]}>
                    <Text style={styles.pillTruthText}>{wo ? 'DËGG' : 'RÉALITÉ'}</Text>
                  </View>
                  <Text style={styles.truthText}>{wo ? m.truthWo : m.truth}</Text>
                </View>
              </View>
            ))}
          </Section>

          {/* ── Le savais-tu ? ── */}
          <Section
            title={wo ? 'Liggéey yu baax' : 'Le savais-tu ?'}
            icon="lightbulb-outline"
            iconSet="mci"
            color={BASE.gold}
            onSpeakSection={() =>
              speak(
                wo
                  ? `Digalante yi: ${data.tips.map((tip) => `${tip.titleWo}. ${tip.descWo}`).join(' ')}`
                  : `Le savais-tu: ${data.tips.map((tip) => `${tip.title}. ${tip.desc}`).join(' ')}`
              )
            }
          >
            <View style={styles.bulletCard}>
              {data.tips.map((tip, i) => (
                <Pressable
                  key={i}
                  disabled={!tip.route}
                  onPress={() => tip.route && router.push(tip.route as never)}
                  style={styles.tipRow}
                >
                  <MaterialCommunityIcons name="lightbulb-outline" size={16} color={BASE.gold} />
                  <Text style={styles.tipRowText}>
                    <Text style={styles.tipRowTitle}>{wo ? tip.titleWo : tip.title}</Text>
                    {'  '}
                    {wo ? tip.descWo : tip.desc}
                  </Text>
                  {tip.route ? (
                    <Feather name="chevron-right" size={15} color={`${BASE.cocoa}55`} />
                  ) : null}
                </Pressable>
              ))}
            </View>
          </Section>

          {/* ── Articles pour toi ── */}
          {stageArticles.length > 0 && (
            <Section
              title={wo ? 'Jàngale yu am' : 'Articles pour toi'}
              icon="book-open"
              iconSet="feather"
              color={BASE.deepGreen}
              onSpeakSection={() =>
                speak(
                  wo
                    ? `Jangale yu am: ${stageArticles.map((article) => article.titleWo).join(', ')}`
                    : `Articles pour toi: ${stageArticles.map((article) => article.title).join(', ')}`
                )
              }
            >
              {stageArticles.map((article) => (
                <Pressable
                  key={article.id}
                  onPress={() => router.push(`/bibliotheque/${article.id}` as any)}
                  style={styles.relatedCard}
                >
                  <View style={styles.relatedIconWrap}>
                    <Feather name="book-open" size={16} color={BASE.deepGreen} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.relatedTitle}>{wo ? article.titleWo : article.title}</Text>
                    <View style={styles.relatedMeta}>
                      <Text style={styles.relatedTime}>{article.readTime}</Text>
                      <Text style={styles.relatedTime}> · {wo ? article.categoryWo : article.category}</Text>
                    </View>
                  </View>
                  <Feather name="chevron-right" size={16} color={`${BASE.cocoa}40`} />
                </Pressable>
              ))}
            </Section>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------
// Generic section wrapper
// ---------------------------------------------------------------------------
function Section({
  title, icon, iconSet, color, children, onSpeakSection,
}: {
  title: string;
  icon: string;
  iconSet: 'feather' | 'mci';
  color: string;
  children: React.ReactNode;
  onSpeakSection?: () => void;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionHeaderMain}>
          <View style={[styles.sectionIconWrap, { backgroundColor: `${color}15` }]}>
            {iconSet === 'mci'
              ? <MaterialCommunityIcons name={icon as any} size={16} color={color} />
              : <Feather name={icon as any} size={16} color={color} />}
          </View>
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
        {onSpeakSection ? (
          <Pressable
            onPress={onSpeakSection}
            style={styles.sectionSpeakBtn}
            accessibilityRole="button"
            accessibilityLabel={`Écouter la section ${title}`}
          >
            <Feather name="volume-2" size={14} color={color} />
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FDFAF5' },
  heroOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(26,60,52,0.45)' },
  backBtn: {
    position: 'absolute', top: 16, left: 20,
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center',
  },
  oralBtn: {
    position: 'absolute', top: 16, right: 20,
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center',
  },
  heroLabel: {
    position: 'absolute', bottom: 20, left: 24, right: 24,
  },
  heroLabelText: { fontSize: 28, fontWeight: '700', color: 'white', fontFamily: Fonts.serif },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },

  content: { padding: 24, gap: 8 },

  section: { marginBottom: 28 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionHeaderMain: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, paddingRight: 10 },
  sectionIconWrap: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: BASE.deepGreen },
  sectionSpeakBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },

  listCard: {
    flexDirection: 'row', gap: 14, marginBottom: 12,
    backgroundColor: 'white', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)',
    shadowColor: '#0F3D2E', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 1,
  },
  listCardIcon: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  listCardTitle: { fontSize: 14, fontWeight: '600', color: BASE.deepGreen, marginBottom: 3 },
  listCardDesc: { fontSize: 12, color: `${BASE.cocoa}70`, lineHeight: 18 },

  bulletCard: {
    backgroundColor: 'white', borderRadius: 16, padding: 16, gap: 12,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)',
    shadowColor: '#0F3D2E', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 1,
  },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  bulletDot: { width: 6, height: 6, borderRadius: 3, marginTop: 7 },
  bulletText: { flex: 1, fontSize: 13, color: BASE.cocoa, lineHeight: 19 },

  mythCard: {
    backgroundColor: 'white', borderRadius: 16, padding: 14, marginBottom: 10, gap: 10,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)',
  },
  mythHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mythText: {
    flex: 1, fontSize: 13, color: BASE.cocoa, fontWeight: '500',
    textDecorationLine: 'line-through', lineHeight: 18,
  },
  truthRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  truthText: { flex: 1, fontSize: 13, color: BASE.deepGreen, lineHeight: 18 },
  pill: {
    borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4,
  },
  pillMyth: { backgroundColor: 'rgba(166,93,64,0.14)' },
  pillMythText: { fontSize: 10, fontWeight: '700', color: BASE.terracotta, letterSpacing: 0.4 },
  pillTruth: { backgroundColor: 'rgba(26,60,52,0.10)' },
  pillTruthText: { fontSize: 10, fontWeight: '700', color: BASE.deepGreen, letterSpacing: 0.4 },

  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  tipRowText: { flex: 1, fontSize: 13, color: BASE.cocoa, lineHeight: 19 },
  tipRowTitle: { fontWeight: '700', color: BASE.deepGreen },

  relatedCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'white', borderRadius: 14, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)',
  },
  relatedIconWrap: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: 'rgba(26,60,52,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  relatedTitle: { fontSize: 13, fontWeight: '700', color: BASE.deepGreen, marginBottom: 4 },
  relatedMeta: { flexDirection: 'row', alignItems: 'center' },
  relatedTime: { fontSize: 10, color: `${BASE.cocoa}60` },
});
