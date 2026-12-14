import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { speak as speakFluent, stopSpeech } from '../utils/speech';
import { useEffect, useRef } from 'react';
import {
    Animated,
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';
import BecomePartner from '../components/BecomePartner';
import ScienceSection from '../components/ScienceSection';
import { useApp } from '../context/appcontext';
import ScreenHeader from '../components/ScreenHeader';
import { SW } from '../components/ui/SamaWer';

const BASE = {
  beige: '#F5F1E6',
  beige2: '#EDE5D0',
  deepGreen: '#1A3C34',
  green2: '#2D4B42',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  gold: '#D4AF37',
};

type MethodStep = {
  icon: keyof typeof Ionicons.glyphMap;
  titleFr: string;
  titleWo: string;
  descFr: string;
  descWo: string;
  color: string;
};

const METHODOLOGY_STEPS: MethodStep[] = [
  {
    icon: 'ear-outline',
    titleFr: 'Écoute communautaire',
    titleWo: 'Déglu gox yi',
    descFr:
      'Des cercles de parole avec des femmes de différentes générations, dans des quartiers de Dakar, Saint-Louis, Thiès et en zones rurales. Nous avons écouté leurs réalités, leurs silences, leurs besoins non-dits.',
    descWo:
      'Ay mbooloo yuy waxtaan ak jigéen ñu bokkul jamono, ci ay gox ci Ndakaaru, Ndar, Cees ak ci àll bi. Nu déglu seen dund, li ñuy nëbb, ak aajo yi ñu dul wax.',
    color: BASE.copper,
  },
  {
    icon: 'people-outline',
    titleFr: 'Co-création participative',
    titleWo: 'Defar ànd',
    descFr:
      'Chaque fonctionnalité a été imaginée, testée et validée avec les utilisatrices. Les sages-femmes, les bajenu gox (marraines de quartier), et les associations locales ont guidé nos choix.',
    descWo:
      'Bépp jumtukaay, nu xalaat ko, test ko te wóoral ko ànd ak jëfandikukat yi. Sage-femme yi, Bajenu Gox yi (ndeyi-dëkk) ak mbootaay yu gox yi ñoo jubbal sunuy tànnéef.',
    color: BASE.deepGreen,
  },
  {
    icon: 'earth-outline',
    titleFr: 'Ancrage culturel profond',
    titleWo: 'Taxaw ci cosaan',
    descFr:
      'Les métaphores naturelles (lune, baobab, saisons) remplacent le vocabulaire clinique froid. Le wolof côtoie le français. Les illustrations s\'inspirent de l\'art visuel sénégalais.',
    descWo:
      'Misaal yu jóge ci àdduna (weer, guy, jamono yi) ñoo wuutu baat yu sedd yu doktoor yi. Wolof ak faranse dañoo ànd. Nataal yi, ci nataalu Senegaal lañu leen jële.',
    color: BASE.terracotta,
  },
  {
    icon: 'shield-checkmark-outline',
    titleFr: 'Respect des tabous & sécurité',
    titleWo: 'Sàmm tabu yi & kaaraange',
    descFr:
      'Le mode discret protège votre intimité. Aucun jugement, aucune donnée partagée. Nous savons que parler de santé reproductive est un acte de courage dans beaucoup de nos communautés.',
    descWo:
      'Mode nëbbu bi day aar sa dund gu nëbbu. Kenn du la àtte, duñu séddoo benn xibaar. Xam nanu ne wax ci wér-gu-yaram ci wàllu jur, ci gox yu bari, fit la laaj.',
    color: BASE.green2,
  },
  {
    icon: 'bulb-outline',
    titleFr: 'Savoir validé & accessible',
    titleWo: 'Xam-xam bu ñu wóoral te yomb',
    descFr:
      'Tout le contenu est révisé par des professionnels de santé sénégalais et adapté au contexte local : plantes médicinales reconnues, structures de soins proches, droits des femmes.',
    descWo:
      'Liggéeykati wér-gu-yaram yu Senegaal ñoo jàngaat xibaar yépp, te ñu dëppoole leen ak dundu fii : garab yu ñu xam, bérébi faju yu jege, sañ-sañi jigéen.',
    color: BASE.gold,
  },
];

type Principle = {
  titleFr: string;
  titleWo: string;
  descFr: string;
  descWo: string;
};

const PRINCIPLES: Principle[] = [
  {
    titleFr: 'Rien sur nous sans nous',
    titleWo: 'Dara ci nun, bu nu ci nekkul, du baax',
    descFr:
      'Chaque décision de design est discutée et validée avec les communautés concernées.',
    descWo: 'Bépp tànnéef ci tabax app bi, nu waxtaane ko te wóoral ko ak gox yi ko soxla.',
  },
  {
    titleFr: 'Le silence n\'est pas un consentement',
    titleWo: 'Noppi du nangu',
    descFr:
      'Nous créons des espaces sûrs pour que les questions non posées trouvent enfin des réponses.',
    descWo: 'Nu ngi sos ay bérab yu kaaraange am, ngir laaj yi ñu laajul mujj gis tontu.',
  },
  {
    titleFr: 'La santé est un droit, pas un privilège',
    titleWo: 'Wér-gu-yaram sañ-sañ la, du cër',
    descFr: 'Information gratuite, accessible, dans votre langue, à votre rythme.',
    descWo: 'Xibaar bu ñu dul fay, bu yomb a jot, ci sa làkk, ci sa ndànk.',
  },
  {
    titleFr: 'Chaque parcours est unique',
    titleWo: 'Bépp yoon dafa wuute',
    descFr:
      'Pas de jugement, pas de norme unique. Votre réalité, vos choix, votre rythme.',
    descWo: 'Kenn du la àtte, amul benn yoon rekk. Sa dund, say tànnéef, sa ndànk.',
  },
];

type Partner = {
  nameFr: string;
  nameWo: string;
  roleFr: string;
  roleWo: string;
};

const PARTNERS: Partner[] = [
  {
    nameFr: 'Bajenu Gox',
    nameWo: 'Bajenu Gox',
    roleFr: 'Marraines de quartier — relais communautaires',
    roleWo: 'Ndeyi-dëkk (Bajenu Gox) : ñoo jokkale gox yi',
  },
  {
    nameFr: 'Sages-femmes communautaires',
    nameWo: 'Sage-femme yu gox yi',
    roleFr: 'Validation médicale & formation',
    roleWo: 'Wóoral ci wàllu paj & tàggat',
  },
  {
    nameFr: 'Associations de femmes',
    nameWo: 'Mbootaayi jigéen',
    roleFr: 'Groupes de parole & retours terrain',
    roleWo: 'Mbooloo yuy waxtaan & li ñu seetlu ci suuf si',
  },
  {
    nameFr: 'Jeunes ambassadrices',
    nameWo: 'Janq yu jiite',
    roleFr: 'Voix des adolescentes & jeunes femmes',
    roleWo: 'Baatu janq yi ak jigéen ñu ndaw yi',
  },
];

const PARTNER_COLORS = [BASE.copper, BASE.deepGreen, BASE.terracotta, BASE.gold];

export default function AboutScreen() {
  const router = useRouter();
  const { language, setLanguage, oralMode, toggleOralMode } = useApp();
  const { width } = useWindowDimensions();
  const wo = language === 'wo';
  const isCompact = width < 820;
  const isWide = width >= 1180;

  const pageOpacity = useRef(new Animated.Value(0)).current;
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroTranslate = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(pageOpacity, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(120),
        Animated.parallel([
          Animated.timing(heroOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(heroTranslate, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();
  }, [heroOpacity, heroTranslate, pageOpacity]);

  const handleSpeak = () => {
    const text = wo
      ? 'Ci sunu mbir. Ni nu defaree app bi ànd ak gox yi. Gox yi ñoo ko defar, ngir gox yi.'
      : "À propos. Notre méthodologie de co-conception. Par les communautés, pour les communautés.";

    stopSpeech();
    speakFluent(text, {
      wo,
      rate: 0.9,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Animated.View style={[styles.screen, { opacity: pageOpacity }]}> 
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={[styles.pageInner, isWide && styles.pageInnerWide]}>
            <View style={[styles.header, isCompact && styles.headerCompact]}>
              <ScreenHeader
                style={{ flex: 1 }}
                title={wo ? 'Ci sunu mbir' : 'À propos'}
                subtitle={wo ? 'Ni nu defaree app bi ànd ak gox yi' : 'Notre méthodologie de co-conception'}
              />

              <View style={[styles.headerActionsRow, isCompact && styles.headerActionsRowCompact]}>
                <Pressable
                  onPress={() => router.replace('/' as never)}
                  style={styles.headerPrimaryChip}
                  accessibilityRole="button"
                  accessibilityLabel={wo ? 'Xool sama bérab' : 'Découvrir mon espace'}
                >
                  <Ionicons name="home-outline" size={14} color="#FFFFFF" />
                  <Text style={styles.headerPrimaryChipText}>
                    {wo ? 'Sama bérab' : 'Mon espace'}
                  </Text>
                </Pressable>

                <Pressable onPress={() => setLanguage(wo ? 'fr' : 'wo')} style={styles.headerChip}>
                  <Text style={styles.headerChipText}>{wo ? 'Français' : 'Wolof'}</Text>
                </Pressable>

                <Pressable
                  onPress={toggleOralMode}
                  style={styles.headerIconButton}
                  accessibilityRole="button"
                  accessibilityLabel={
                    oralMode
                      ? (wo ? 'Fey jàng ci kàddu' : 'Désactiver le mode oral')
                      : (wo ? 'Ubbi jàng ci kàddu' : 'Activer le mode oral')
                  }
                >
                  <Ionicons
                    name={oralMode ? 'volume-high-outline' : 'volume-mute-outline'}
                    size={16}
                    color={BASE.deepGreen}
                  />
                </Pressable>

                <Pressable
                  onPress={handleSpeak}
                  style={styles.headerIconButton}
                  accessibilityRole="button"
                  accessibilityLabel={wo ? 'Déglu xët wi' : 'Écouter cette page'}
                >
                  <Ionicons name="play-outline" size={16} color={BASE.deepGreen} />
                </Pressable>
              </View>
            </View>

            <View style={styles.sectionWrap}>
              <Animated.View
                style={[
                  styles.heroCard,
                  isWide && styles.heroCardWide,
                  { opacity: heroOpacity, transform: [{ translateY: heroTranslate }] },
                ]}
              >
                <Text style={styles.heroBadgeText}>{wo ? 'Defar ànd' : 'Co-conception'}</Text>

                <Text style={[styles.heroTitle, isCompact && styles.heroTitleCompact]}>
                  {wo
                    ? 'Gox yi ñoo ko defar, ngir gox yi'
                    : 'Par les communautés, pour les communautés'}
                </Text>

                <Text style={[styles.heroDescription, isCompact && styles.heroDescriptionCompact]}>
                  {wo
                    ? 'SaxalWér du app bu ñu defar ci kaw te bañ a laaj. Juddu na ci déglu, ci dund gu dëggu, ak ci fitu jigéen ñi nangu dagg noppi bi.'
                    : 'SaxalWér n\'est pas une application conçue en surplomb. Elle est née de l\'écoute, des réalités du terrain, et du courage de celles qui ont accepté de briser le silence.'}
                </Text>
              </Animated.View>
            </View>

            <View style={styles.sectionWrap}>
              <ScienceSection wo={wo} />
            </View>

            <View style={styles.sectionWrap}>
              <Text style={[styles.sectionTitle, isCompact && styles.sectionTitleCompact]}>
                {wo ? 'Sunu anam' : 'Notre démarche'}
              </Text>
              <Text style={styles.sectionLead}>
                {wo
                  ? '5 kenu ci ni nuy defare app bi ànd ak gox yi'
                  : '5 piliers de notre méthodologie de co-conception communautaire'}
              </Text>

              <View style={styles.columnGap14}>
                {METHODOLOGY_STEPS.map((step, i) => (
                  <View
                    key={step.titleFr}
                    style={[styles.methodCard, isCompact && styles.methodCardCompact, { borderColor: `${step.color}18` }]}
                  >
                    <Text style={[styles.methodWatermark, { color: `${step.color}12` }]}>
                      {String(i + 1).padStart(2, '0')}
                    </Text>

                    <View style={styles.methodRow}>
                      <View style={styles.methodIconColumn}>
                        <View style={[styles.methodIconWrap, { backgroundColor: `${step.color}12` }]}>
                          <Ionicons name={step.icon} size={20} color={step.color} />
                        </View>

                        {i < METHODOLOGY_STEPS.length - 1 && (
                          <View style={[styles.connector, { backgroundColor: `${step.color}16` }]} />
                        )}
                      </View>

                      <View style={[styles.methodTextWrap, isCompact && styles.methodTextWrapCompact]}>
                        <Text style={styles.methodTitle}>{wo ? step.titleWo : step.titleFr}</Text>
                        <Text style={styles.methodDescription}>{wo ? step.descWo : step.descFr}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.sectionWrap}>
              <Text style={[styles.sectionTitle, isCompact && styles.sectionTitleCompact]}>
                {wo ? 'Sunuy jëmm yu njëkk' : 'Nos principes fondateurs'}
              </Text>

              <View style={styles.principlesCard}>
                {PRINCIPLES.map((p, i) => (
                  <View
                    key={p.titleFr}
                    style={[styles.principleItem, i < PRINCIPLES.length - 1 && styles.principleItemBorder]}
                  >
                    <View style={styles.principleRow}>
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={BASE.copper}
                        style={styles.principleIcon}
                      />
                      <View style={styles.principleTextWrap}>
                        <Text style={styles.principleTitle}>« {wo ? p.titleWo : p.titleFr} »</Text>
                        <Text style={styles.principleDescription}>{wo ? p.descWo : p.descFr}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.sectionWrap}>
              <Text style={[styles.sectionTitle, isCompact && styles.sectionTitleCompact]}>
                {wo ? 'Sunuy àndandoo ci gox yi' : 'Nos partenaires communautaires'}
              </Text>

              <View style={[styles.partnerGrid, isCompact && styles.partnerGridCompact]}>
                {PARTNERS.map((partner, i) => (
                  <View key={partner.nameFr} style={[styles.partnerCard, isCompact && styles.partnerCardCompact]}>
                    <View
                      style={[
                        styles.partnerIconWrap,
                        { backgroundColor: `${PARTNER_COLORS[i]}14` },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name="handshake-outline"
                        size={16}
                        color={PARTNER_COLORS[i]}
                      />
                    </View>

                    <Text style={styles.partnerName}>{wo ? partner.nameWo : partner.nameFr}</Text>
                    <Text style={styles.partnerRole}>{wo ? partner.roleWo : partner.roleFr}</Text>
                  </View>
                ))}
              </View>

              <BecomePartner wo={wo} />
            </View>

            <View style={styles.sectionWrapLast}>
              <View style={styles.ctaCard}>
                <Ionicons name="heart" size={24} color={BASE.terracotta} style={styles.ctaIcon} />

                <Text style={styles.ctaTitle}>{wo ? 'Sa baat am na solo' : 'Ta voix compte'}</Text>

                <Text style={styles.ctaDescription}>
                  {wo
                    ? 'SaxalWér day màgg ak li ngay wax. Bëgg nga bokk ci ndaje bu ci topp ngir defar ànd ? Wax nu li nga jaar !'
                    : 'SaxalWér grandit avec tes retours. Envie de participer à notre prochaine session de co-conception ? Partage-nous ton expérience !'}
                </Text>

                <Pressable onPress={() => router.push('/feedback' as never)} style={styles.ctaButton}>
                  <Text style={styles.ctaButtonText}>{wo ? 'Wax sama xalaat' : 'Partager mon retour'}</Text>
                </Pressable>

                <Pressable
                  onPress={() => Linking.openURL('mailto:contact@saxalwer.com')}
                  style={styles.secondaryCtaButton}
                  accessibilityRole="link"
                >
                  <Ionicons name="mail-outline" size={16} color={BASE.deepGreen} />
                  <Text style={styles.secondaryCtaButtonText}>
                    {wo ? 'Bindal nu : contact@saxalwer.com' : 'Nous écrire : contact@saxalwer.com'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BASE.beige,
  },
  screen: {
    flex: 1,
    backgroundColor: BASE.beige,
  },
  scrollContent: {
    paddingBottom: 120,
    paddingTop: 8,
  },
  pageInner: {
    width: '100%',
    maxWidth: 1440,
    alignSelf: 'center',
  },
  pageInnerWide: {
    maxWidth: 1560,
  },
  header: { paddingHorizontal: 20, paddingTop: 8, flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  headerCompact: {
    flexWrap: 'wrap',
  },
  headerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 4,
  },
  headerActionsRowCompact: {
    width: '100%',
    justifyContent: 'flex-end',
    paddingTop: 0,
  },
  headerChip: {
    minWidth: 46,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  headerPrimaryChip: {
    height: 40,
    borderRadius: 20,
    backgroundColor: BASE.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 14,
  },
  headerPrimaryChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: BASE.deepGreen,
  },
  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionWrap: { paddingHorizontal: 20, marginTop: 30 },
  sectionWrapLast: { paddingHorizontal: 20, marginTop: 30, marginBottom: 24 },
  heroCard: { borderRadius: 28, padding: 22, backgroundColor: SW.heroBg, borderWidth: 1, borderColor: SW.heroBorder, gap: 10 },
  heroCardWide: { padding: 32 },
  heroBadgeText: { fontSize: 15, color: SW.heroText },
  heroTitle: { maxWidth: 760, fontSize: 24, lineHeight: 28, color: SW.heroTitle, fontWeight: '800' },
  heroTitleCompact: { fontSize: 21, lineHeight: 25 },
  heroDescription: { maxWidth: 980, fontSize: 16, lineHeight: 24, color: SW.heroText },
  heroDescriptionCompact: { fontSize: 15, lineHeight: 22 },
  sectionTitle: { fontSize: 22, lineHeight: 26, color: SW.title, fontWeight: '700', marginBottom: 8 },
  sectionTitleCompact: { fontSize: 21, lineHeight: 25 },
  sectionLead: { fontSize: 16, lineHeight: 24, color: SW.intro, marginBottom: 16 },
  columnGap14: { gap: 12 },
  methodCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 18, overflow: 'hidden' },
  methodCardCompact: { padding: 18 },
  methodWatermark: {
    position: 'absolute',
    top: 18,
    right: 18,
    fontSize: 46,
    lineHeight: 50,
    fontWeight: '800',
  },
  methodRow: {
    flexDirection: 'row',
    gap: 16,
  },
  methodIconColumn: {
    alignItems: 'center',
  },
  methodIconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  connector: {
    width: 2,
    flex: 1,
    minHeight: 22,
    marginTop: 10,
    borderRadius: 1,
  },
  methodTextWrap: {
    flex: 1,
    paddingTop: 4,
    paddingRight: 34,
  },
  methodTextWrapCompact: {
    paddingRight: 18,
  },
  methodTitle: { fontSize: 16, lineHeight: 20, fontWeight: '700', color: SW.title, marginBottom: 4 },
  methodDescription: { fontSize: 15, lineHeight: 22, color: SW.intro },
  principlesCard: { borderRadius: 24, backgroundColor: '#FFFFFF', overflow: 'hidden' },
  principleItem: {
    paddingHorizontal: 22,
    paddingVertical: 18,
  },
  principleItemBorder: { borderBottomWidth: 1, borderBottomColor: '#F0E8DA' },
  principleRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  principleIcon: {
    marginTop: 2,
  },
  principleTextWrap: {
    flex: 1,
  },
  principleTitle: { fontSize: 16, lineHeight: 22, fontWeight: '700', color: SW.title, marginBottom: 4 },
  principleDescription: { fontSize: 15, lineHeight: 22, color: SW.intro },
  partnerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
  },
  partnerGridCompact: {
    marginHorizontal: 0,
  },
  partnerCard: {
    width: '50%',
    paddingHorizontal: 5,
    paddingBottom: 12,
  },
  partnerCardCompact: {
    width: '100%',
    paddingHorizontal: 0,
  },
  partnerIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  partnerName: { fontSize: 16, lineHeight: 21, fontWeight: '700', color: SW.title, marginBottom: 4 },
  partnerRole: { fontSize: 14, lineHeight: 20, color: SW.intro },
  ctaCard: { borderRadius: 28, borderWidth: 1, borderColor: SW.heroBorder, padding: 22, alignItems: 'flex-start', backgroundColor: SW.heroBg },
  ctaIcon: {
    marginBottom: 10,
  },
  ctaTitle: { fontSize: 21, lineHeight: 25, fontWeight: '800', color: SW.heroTitle, marginBottom: 8 },
  ctaDescription: { fontSize: 15, lineHeight: 22, color: SW.heroText, marginBottom: 16 },
  ctaButton: { backgroundColor: SW.heroButtonBg, borderRadius: 16, paddingHorizontal: 18, paddingVertical: 12 },
  ctaButtonText: { color: SW.green, fontSize: 15, fontWeight: '700' },
  secondaryCtaButton: { marginTop: 10, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', gap: 8 },
  secondaryCtaButtonText: {
    color: BASE.deepGreen,
    fontSize: 14,
    fontWeight: '700',
  },
});
