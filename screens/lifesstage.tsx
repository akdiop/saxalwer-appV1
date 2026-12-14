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
import { useApp } from '../context/appcontext';
import { ARTICLES, type Article } from '../data/articles';
import { useSpeak } from '../hooks/usespeak';
import BackButton from '../components/BackButton';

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
    labelWo: 'Feeñal',
    sub: 'Corps, émotions et premières explorations',
    subWo: 'Yaram, yëg-yëg ak xool yu jëkk',
    color: '#C17F3B',
    activities: [
      { icon: 'heart', iconSet: 'feather', title: 'Écoute de soi', titleWo: 'Déglu sa bopp', desc: 'Apprends à reconnaître les émotions et les signaux de ton corps.', descWo: 'Jàngal ni ngay xàmmee say yëg-yëg ak màndargay sa yaram.', route: '/bibliotheque/135' },
      { icon: 'book-open', iconSet: 'feather', title: 'Éducation sexuelle', titleWo: 'Jàngu ci mbiri séy', desc: 'Comprendre la physiologie, le consentement et les relations saines.', descWo: 'Xam ni yaram di doxe, nangu (consentement) ak jokkoo yu wér.', route: '/bibliotheque/103' },
      { icon: 'shield', iconSet: 'feather', title: 'Prévention IST', titleWo: 'Moytu IST', desc: 'Méthodes de protection et dépistage régulier.', descWo: 'Doxalini aaru ak seetu (dépistage) bu sax.', route: '/bibliotheque/4' },
    ],
    sports: [
      { name: 'Yoga', nameWo: 'Yoga', icon: 'activity', iconSet: 'feather', note: 'Flexibilité et conscience corporelle', noteWo: 'Lewet ak xam sa yaram' },
      { name: 'Danse', nameWo: 'Fecc', icon: 'music', iconSet: 'feather', note: 'Expression et connexion', noteWo: 'Feeñal sa xol te jokkoo' },
      { name: 'Course à pied', nameWo: 'Daw', icon: 'activity', iconSet: 'feather', note: 'Endurance et libération d\'endorphines', noteWo: 'Muñ ak yaram bu yolom' },
    ],
    myths: [
      { myth: 'Le premier rapport est toujours douloureux.', mythWo: 'Séy bu jëkk dafay metti saa su nekk.', truth: 'Avec le bon partenaire et de la préparation, ce n\'est pas nécessairement le cas.', truthWo: 'Ak àndandoo bu baax ak waajal, du lu war.' },
      { myth: 'L\'hymen prouve la virginité.', mythWo: 'Hymen dafay wone ne jigéen ji kenn laalagu ko.', truth: 'L\'hymen peut varier naturellement et n\'est pas un indicateur fiable.', truthWo: 'Hymen mën na wuute ci jigéen ñi ci lu ñaaw ñaawul, te du màndarga lu wóor.' },
    ],
    tips: [
      { icon: 'moon', iconSet: 'feather', title: 'Suivi du cycle', titleWo: 'Toppatoo weer wi', desc: 'Apprenez à connaître les phases de votre cycle menstruel.', descWo: 'Jàngal ni ngay xame xaaj yi ci sa weer (cycle menstruel).' },
      { icon: 'heart', iconSet: 'feather', title: 'Consentement', titleWo: 'Nangu (consentement)', desc: 'Comprendre et communiquer ses limites et désirs.', descWo: 'Xam te wax li nga nangu, li nga nanguwul ak li nga bëgg.' },
    ],
  },
  autonomie: {
    label: 'Autonomie',
    labelWo: 'Yor sa bopp',
    sub: 'Choix éclairés, équilibre et vie active',
    subWo: 'Tànn yu leer, dëgërlaay ak dund gu am doole',
    color: '#B5622A',
    activities: [
      { icon: 'shield', iconSet: 'feather', title: 'Choisir sa contraception', titleWo: 'Tànn sa doxalinu fagaru ëmb', desc: 'Comparer les méthodes et trouver celle qui convient à ta vie.', descWo: 'Méngale doxalin yi te gis bi dëppoo ak sa dund.', route: '/bibliotheque/1' },
      { icon: 'activity', iconSet: 'feather', title: 'Suivi du cycle et symptômes', titleWo: 'Toppatoo weer wi ak màndarga yi', desc: 'Repérer les irrégularités et mieux dialoguer avec un professionnel.', descWo: 'Xàmmee weer wu dul jaar ni mu ware te gën a waxtaan ak fajkat.', route: '/bibliotheque/25' },
      { icon: 'users', iconSet: 'feather', title: 'Santé sexuelle et couple', titleWo: 'Wér-gu-yaramu séy ak jëkkër', desc: 'Communication, plaisir et prévention dans une vie intime épanouie.', descWo: 'Waxtaan, bànneex ak moytu ngir séy gu wér.', route: '/bibliotheque/136' },
    ],
    sports: [
      { name: 'Renforcement musculaire', nameWo: 'Dëgëral siddit yi', icon: 'activity', iconSet: 'feather', note: 'Énergie et posture au quotidien', noteWo: 'Doole ak taxawaay bu baax bés bu nekk' },
      { name: 'Marche rapide', nameWo: 'Dox bu gaaw', icon: 'compass', iconSet: 'feather', note: 'Accessible et bon pour le cœur', noteWo: 'Yomb na te baax na ci xol' },
      { name: 'Yoga ou pilates', nameWo: 'Yoga walla pilates', icon: 'wind', iconSet: 'feather', note: 'Gestion du stress et souplesse', noteWo: 'Wàññi stress te lewetal yaram' },
    ],
    myths: [
      { myth: 'La contraception hormonale rend infertile à long terme.', mythWo: 'Fagaru ëmb bu hormones dafay tere jur ba fàww.', truth: 'La fertilité revient après l\'arrêt, quelle que soit la durée d\'utilisation.', truthWo: 'Mën a am doom dafay dellusi su ñu ko noppee, lu mu yàgg-yàgg.' },
      { myth: 'Sans symptôme, pas besoin de suivi gynécologique.', mythWo: 'Su amul màndarga, soxlaa ngoo seetu jigéen (gynécologique).', truth: 'Un dépistage régulier reste utile même sans symptôme apparent.', truthWo: 'Seetu (dépistage) bu sax am na njariñ, doonte amul màndarga.' },
    ],
    tips: [
      { icon: 'calendar', iconSet: 'feather', title: 'Bilan annuel', titleWo: 'Bilaŋ at mu nekk', desc: 'Une consultation gynécologique par an, même sans symptôme.', descWo: 'Benn seetu jigéen (gynécologique) at mu nekk, doonte amul màndarga.' },
      { icon: 'shield', iconSet: 'feather', title: 'Dépistage IST', titleWo: 'Dépistage IST', desc: 'À renouveler à chaque nouveau partenaire.', descWo: 'Defaat ko saa yu am àndandoo bu bees.' },
    ],
  },
  fertilite: {
    label: 'Projet bébé',
    labelWo: 'Bëgg a am doom',
    sub: 'Comprendre sa fertilité et avancer à son rythme',
    subWo: 'Xam sa mën a am doom te dox ci sa ndànk',
    color: '#4E7C6B',
    activities: [
      { icon: 'sun', iconSet: 'feather', title: 'Comprendre ma fertilité', titleWo: 'Xam sama mën a am doom (fertilité)', desc: 'Fenêtre fertile, ovulation et facteurs qui comptent vraiment.', descWo: 'Jamonoy jur (fenêtre fertile), ovulation ak li am solo dëgg-dëgg.', route: '/bibliotheque/3' },
      { icon: 'help-circle', iconSet: 'feather', title: 'Quand consulter pour la fertilité', titleWo: 'Kañ lay seetal doktoor ngir am doom', desc: 'Après combien de temps, quels examens, et ce qui peut aider — sans culpabiliser.', descWo: 'Ginnaaw ñaata jamono, ban seetu, ak li mën a dimbali — te bañ a yedd sa bopp.', route: '/bibliotheque/9' },
      { icon: 'activity', iconSet: 'feather', title: 'PMA & options médicales', titleWo: 'PMA ak pexe yu fajkat yi', desc: 'Insémination, FIV et cadre légal au Sénégal.', descWo: 'Insémination, FIV ak yoon wi ci Senegaal.', route: '/bibliotheque/130' },
    ],
    sports: [
      { name: 'Marche régulière', nameWo: 'Dox bu sax', icon: 'compass', iconSet: 'feather', note: 'Doux pour le corps et le moral', noteWo: 'Lewet na ci yaram ak ci xel' },
      { name: 'Yoga & respiration', nameWo: 'Yoga ak noyyi', icon: 'wind', iconSet: 'feather', note: 'Aide à gérer le stress lié à l\'attente', noteWo: 'Dafay dimbali ci stress bu xaar bi' },
      { name: 'Natation', nameWo: 'Féey', icon: 'droplets', iconSet: 'feather', note: 'Endurance douce, faible impact', noteWo: 'Muñ bu lewet, du sonnal yaram' },
    ],
    myths: [
      { myth: 'Si ça ne marche pas au bout de quelques mois, c\'est qu\'il y a un problème.', mythWo: 'Bu amul dara ginnaaw ay weer, am na lu baaxul.', truth: 'Jusqu\'à 12 mois d\'essais réguliers (6 mois après 35 ans) est considéré comme normal avant un bilan.', truthWo: 'Ba 12 weer di jéem bu sax (6 weer su weesoo 35 at) lu ni mu ware la balaa bilaŋ.' },
      { myth: 'L\'infertilité est toujours un problème féminin.', mythWo: 'Ëmb bu yeex (infertilité) jigéen rekk la mbir.', truth: 'Dans environ la moitié des cas, un facteur masculin est en cause : le bilan concerne les deux partenaires.', truthWo: 'Lu tollu ci genn-wàll, góor gi moo ciy am wàll : bilaŋ bi ñoom ñaar la jëm.' },
    ],
    tips: [
      { icon: 'moon', iconSet: 'feather', title: 'Suivre mon ovulation', titleWo: 'Toppatoo sama ovulation', desc: 'Repérer ta fenêtre fertile aide à cibler les bons moments.', descWo: 'Xam sa jamonoy jur dafay dimbali ngir tànn jamono yu baax.', route: '/suivi' },
      { icon: 'heart', iconSet: 'feather', title: 'Prendre soin de son moral', titleWo: 'Toppatoo sa xel', desc: 'Demander du soutien n\'est pas un échec : le vécu émotionnel compte autant que le médical.', descWo: 'Laaj ndimbal du yàqu : li ngay yëg ci xol am na solo ni li doktoor di xool.', route: '/soutien' },
    ],
  },
  pregnant: {
    label: 'Maternité',
    labelWo: 'Doon yaay',
    sub: 'Grossesse, naissance et post-partum',
    subWo: 'Ëmb, juddu ak ginnaaw wasin',
    color: '#8B6E6E',
    activities: [
      { icon: 'heart', iconSet: 'feather', title: 'Suivi prénatal', titleWo: 'Toppatoo ëmb (CPN)', desc: 'Consultations régulières et surveillance de la santé maternelle.', descWo: 'Seetu yu sax ak toppatoo wér-gu-yaramu yaay ji.', route: '/bibliotheque/127' },
      { icon: 'activity', iconSet: 'feather', title: 'Préparation à la naissance', titleWo: 'Waajal wasin wi', desc: 'Techniques de respiration, massage et préparation mentale.', descWo: 'Noyyi, laxas (massage) ak waajal xel.', route: '/bibliotheque/132' },
      { icon: 'shield', iconSet: 'feather', title: 'Nutrition prénatale', titleWo: 'Lekk ci jamonoy ëmb', desc: 'Alimentation équilibrée et suppléments recommandés.', descWo: 'Lekk bu matale ak ndimbal yu ñu digal (compléments).', route: '/bibliotheque/2' },
    ],
    sports: [
      { name: 'Yoga prénatal', nameWo: 'Yoga ci jamonoy ëmb', icon: 'activity', iconSet: 'feather', note: 'Adapté aux trimestres', noteWo: 'Dëppoo ak ñetti weer yu nekk' },
      { name: 'Natation', nameWo: 'Féey', icon: 'droplets', iconSet: 'feather', note: 'Faible impact, très bénéfique', noteWo: 'Du sonnal yaram, am na njariñ lool' },
      { name: 'Marche douce', nameWo: 'Dox bu lewet', icon: 'compass', iconSet: 'feather', note: 'Circulation et bien-être', noteWo: 'Deret di wër bu baax ak yaram bu dal' },
    ],
    myths: [
      { myth: 'Il faut manger pour deux.', mythWo: 'War nga lekk ngir ñaar.', truth: 'La qualité prime sur la quantité — 300 kcal supplémentaires suffisent.', truthWo: 'Lu baax moo gën lu bare — 300 kcal yu yokku doy na.' },
      { myth: 'Le sport est dangereux pendant la grossesse.', mythWo: 'Def sport ci jamonoy ëmb dafay tooñ.', truth: 'L\'activité physique modérée est généralement bénéfique.', truthWo: 'Yëngu-yëngu yaram bu yamoo lu ëpp baax na.' },
    ],
    tips: [
      { icon: 'book-open', iconSet: 'feather', title: 'Plan de naissance', titleWo: 'Pexem wasin', desc: 'Préparez vos souhaits pour l\'accouchement avec votre équipe médicale.', descWo: 'Waajal li nga bëgg ci wasin wi ak say fajkat.', route: '/bibliotheque/132' },
      { icon: 'heart', iconSet: 'feather', title: 'Soutien post-partum', titleWo: 'Ndimbal ginnaaw wasin', desc: 'Ressources pour le baby-blues et la dépression post-partum.', descWo: 'Gindikaay ngir baby-blues ak tiis bu xóot ginnaaw wasin (dépression post-partum).', route: '/bibliotheque/133' },
    ],
  },
  postpartum: {
    label: 'Post-partum',
    labelWo: 'Ginnaaw wasin',
    sub: 'Récupérer, s\'apprivoiser et prendre soin de soi',
    subWo: 'Wér, xamaat sa bopp te toppatoo sa bopp',
    color: '#9C6B5B',
    activities: [
      { icon: 'heart', iconSet: 'feather', title: 'Prendre soin de soi après l\'accouchement', titleWo: 'Toppatoo sa bopp ginnaaw wasin', desc: 'Récupération du corps, saignements, fatigue et signes à surveiller.', descWo: 'Yaram biy wér, deret, sonn ak màndarga yi ngay xool.', route: '/bibliotheque/7' },
      { icon: 'droplet', iconSet: 'feather', title: 'Allaitement', titleWo: 'Nàmpal', desc: 'Bien démarrer, gérer les douleurs et les difficultés fréquentes.', descWo: 'Tàmbali bu baax, wàññi metit yi ak jafe-jafe yi ñuy faral di am.', route: '/bibliotheque/23' },
      { icon: 'sun', iconSet: 'feather', title: 'Baby blues & humeur', titleWo: 'Baby blues ak nekkin', desc: 'Ce qui est normal, ce qui doit alerter, et où trouver du soutien.', descWo: 'Li ni mu ware, li war a tax nga gaaw, ak fu ngay gis ndimbal.', route: '/bibliotheque/133' },
    ],
    sports: [
      { name: 'Marche douce', nameWo: 'Dox bu lewet', icon: 'compass', iconSet: 'feather', note: 'Reprise progressive, à ton rythme', noteWo: 'Delloo ndànk-ndànk, ci sa ndànk' },
      { name: 'Rééducation du périnée', nameWo: 'Tàggatu périnée (rééducation)', icon: 'activity', iconSet: 'feather', note: 'Essentielle avant tout sport intense', noteWo: 'Am na solo lool balaa sport bu metti' },
      { name: 'Étirements doux', nameWo: 'Yaatal siddit yi ndànk', icon: 'wind', iconSet: 'feather', note: 'Soulage le dos et les tensions', noteWo: 'Dafay wàññi metitu ginnaaw ak siddit yu tàng' },
    ],
    myths: [
      { myth: 'Le baby blues, c\'est juste être fragile.', mythWo: 'Baby blues, néew doole rekk la.', truth: 'C\'est très fréquent et lié aux changements hormonaux ; s\'il dure ou s\'aggrave, ce n\'est pas de la faiblesse et il faut en parler.', truthWo: 'Bare na lool te hormones yu soppeeku ñoo ko waral ; bu yàggee walla gën a metti, du néew doole, war nga ci wax.' },
      { myth: 'On peut reprendre le sport intense tout de suite.', mythWo: 'Mën nga delloo sport bu metti ci saa si.', truth: 'Le corps a besoin de récupérer ; on commence en douceur, après avis médical et rééducation du périnée.', truthWo: 'Yaram bi soxla na wér ; tàmbali ndànk, ginnaaw digalu doktoor ak tàggatu périnée.' },
    ],
    tips: [
      { icon: 'shield', iconSet: 'feather', title: 'Contraception post-partum', titleWo: 'Fagaru ëmb ginnaaw wasin', desc: 'Le retour de couches peut surprendre : parle contraception dès la visite post-natale.', descWo: 'Weer wi mën na dellusi bu gaaw : waxtaanal ci fagaru ëmb ci seetu ginnaaw wasin.', route: '/bibliotheque/1' },
      { icon: 'phone', iconSet: 'feather', title: 'Où trouver du soutien', titleWo: 'Fu ngay gis ndimbal', desc: 'Sage-femme, bajenu gox ou proche de confiance : tu n\'as pas à tout porter seule.', descWo: 'Fajkat bu jigéen (sage-femme), bajenu gox walla nit ku nga wóolu : war ngoo yenu lépp sa bopp.', route: '/soutien' },
    ],
  },
  mature: {
    label: 'Plénitude',
    labelWo: 'Mat',
    sub: 'Ménopause, sagesse et épanouissement',
    subWo: 'Ménopause, xam-xam ak bég',
    color: '#5C7C6B',
    activities: [
      { icon: 'activity', iconSet: 'feather', title: 'Gestion des symptômes', titleWo: 'Toppatoo màndarga yi', desc: 'Bouffées de chaleur, troubles du sommeil et solutions naturelles.', descWo: 'Tàngaay yu gaaw, jafe-jafe ci nelaw ak pexe yu cosaan.', route: '/bibliotheque/21' },
      { icon: 'heart', iconSet: 'feather', title: 'Santé osseuse', titleWo: 'Wér-gu-yaramu yax yi', desc: 'Prévention de l\'ostéoporose par l\'alimentation et l\'exercice.', descWo: 'Moytu ostéoporose (yax yuy néew) ak lekk bu baax ak yëngu-yëngu yaram.', route: '/bibliotheque/137' },
      { icon: 'shield', iconSet: 'feather', title: 'Santé cardiovasculaire', titleWo: 'Wér-gu-yaramu xol ak siddit yi', desc: 'Suivi tensionnel, cholestérol et mode de vie sain.', descWo: 'Toppatoo tansiyoŋ, cholestérol ak dundin bu wér.', route: '/bibliotheque/138' },
    ],
    sports: [
      { name: 'Pilates', nameWo: 'Pilates', icon: 'activity', iconSet: 'feather', note: 'Force, posture et équilibre', noteWo: 'Doole, taxawaay ak dëgërlaay' },
      { name: 'Qi Gong', nameWo: 'Qi Gong', icon: 'wind', iconSet: 'feather', note: 'Énergie et sérénité', noteWo: 'Doole ak jàmm' },
      { name: 'Randonnée', nameWo: 'Doxantu ci àll', icon: 'compass', iconSet: 'feather', note: 'Impact modéré, santé globale', noteWo: 'Du sonnal yaram lool, baax na ci wér-gu-yaram yépp' },
    ],
    myths: [
      { myth: 'La ménopause marque la fin de la sexualité.', mythWo: 'Ménopause dafay jeexal séy.', truth: 'La vie sexuelle peut rester épanouissante après la ménopause.', truthWo: 'Séy mën na wéy di neex ginnaaw ménopause.' },
      { myth: 'Les hormones sont dangereuses.', mythWo: 'Hormones yi dañuy tooñ.', truth: 'Les traitements hormonaux modernes sont sûrs pour la plupart des femmes.', truthWo: 'Fajug hormones yu jamono jii amul lor ci lu ëpp ci jigéen ñi.' },
    ],
    tips: [
      { icon: 'sun', iconSet: 'feather', title: 'Vitamine D & Calcium', titleWo: 'Vitamine D & Calcium', desc: 'Essentiels pour les os et l\'humeur à cette étape.', descWo: 'Am nañu solo lool ngir yax yi ak nekkin ci jamono jii.' },
      { icon: 'moon', iconSet: 'feather', title: 'Hygiène du sommeil', titleWo: 'Nelaw bu wér', desc: 'Routine apaisante pour mieux dormir malgré les bouffées de chaleur.', descWo: 'Aada yu dalal ngir gën a nelaw doonte tàngaay yu gaaw yi.' },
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
          <BackButton variant="onDark" />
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
              accessibilityLabel={wo ? 'Jàng gàttal bu tappaat bii' : 'Lire le resume de cette etape'}
            >
              <Feather name="volume-2" size={16} color="white" />
            </Pressable>
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>

          {/* ── Activities ── */}
          <Section
            title={wo ? 'Jëf yi ñu digal' : 'Activités recommandées'}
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
            title={wo ? 'Sport ak yëngu-yëngu' : 'Sport & Mouvement'}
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
            title={wo ? 'Waxi nit ak dëgg' : 'Idées reçues vs réalité'}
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
                    <Text style={styles.pillMythText}>{wo ? 'WAXI NIT' : 'MYTHE'}</Text>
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
            title={wo ? 'Ndax xam nga ?' : 'Le savais-tu ?'}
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
              title={wo ? 'Bind yu jëm ci yaw' : 'Articles pour toi'}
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
  heroLabelText: { fontSize: 24, fontWeight: '700', color: 'white' },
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
  sectionTitle: { fontSize: 16, fontWeight: '700', color: BASE.deepGreen },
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
