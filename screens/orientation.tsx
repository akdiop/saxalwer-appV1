import { Feather } from '@expo/vector-icons';
import { useLeaveScreen } from '../components/BackButton';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/appcontext';
import { newInstanceId, trackEvent } from '../lib/datalab';
import ScreenHeader from '../components/ScreenHeader';
import { SW, SwHero } from '../components/ui/SamaWer';

type SectionId = 'profil' | 'sante' | 'habitudes' | 'relationnel' | 'priorites';

type Question = {
  id: string;
  section: SectionId;
  fr: string;
  wo: string;
  options: { id: string; fr: string; wo: string }[];
};

const COLORS = {
  bg: '#FDFAF5',
  deepGreen: '#1A3C34',
  copper: '#B5622A',
  cocoa: '#4A2F27',
};

const SECTION_ORDER: SectionId[] = ['profil', 'sante', 'habitudes', 'relationnel', 'priorites'];

const QUESTIONS: Question[] = [
  {
    id: 'age-band',
    section: 'profil',
    fr: 'Dans quelle tranche d\'âge te situes-tu ?',
    wo: 'Ci ban at nga bokk ?',
    options: [
      // Mêmes tranches que l'onboarding (référence).
      { id: '15-17', fr: '15 à 17 ans', wo: '15 ba 17 at' },
      { id: '18-24', fr: '18 à 24 ans', wo: '18 ba 24 at' },
      { id: '25-34', fr: '25 à 34 ans', wo: '25 ba 34 at' },
      { id: '35-49', fr: '35 à 49 ans', wo: '35 ba 49 at' },
      { id: '50+', fr: '50 ans et plus', wo: '50 at ak lu ko ëpp' },
    ],
  },
  {
    id: 'primary-concern',
    section: 'sante',
    fr: 'Quel est ton besoin principal du moment ?',
    wo: 'Lan mooy sa soxla bu mag léegi ?',
    options: [
      { id: 'cycle', fr: 'Cycle', wo: 'Cycle' },
      { id: 'fertility', fr: 'Fertilité', wo: 'Fertilité' },
      { id: 'pregnancy', fr: 'Grossesse', wo: 'Ëmb' },
      { id: 'prevention', fr: 'Prévention', wo: 'Moytu' },
      { id: 'menopause', fr: 'Pré ou post-ménopause', wo: 'Balaa walla ginnaaw ménopause' },
    ],
  },
  {
    id: 'content-format',
    section: 'habitudes',
    fr: 'Quel format préfères-tu ?',
    wo: 'Ban anam nga gën a bëgg ?',
    options: [
      { id: 'short', fr: 'Court', wo: 'Gàtt' },
      { id: 'detailed', fr: 'Détaillé', wo: 'Lu yaatu' },
      { id: 'audio', fr: 'Audio', wo: 'Audio' },
      { id: 'mixed', fr: 'Mixte', wo: 'Mixte' },
    ],
  },
  {
    id: 'support-style',
    section: 'relationnel',
    fr: 'Comment veux-tu être accompagnée ?',
    wo: 'Naka nga bëgg ñu ànde ak yaw ?',
    options: [
      { id: 'private', fr: 'Très discret', wo: 'Nëbbu lool' },
      { id: 'normal', fr: 'Standard', wo: 'Standard' },
      { id: 'community', fr: 'Communauté', wo: 'Mbootaay' },
      { id: 'expert', fr: 'Orientation experte', wo: 'Gindi gu boroom xam-xam' },
    ],
  },
  {
    id: 'goal',
    section: 'priorites',
    fr: 'Objectif à 30 jours ?',
    wo: 'Jubluwaay ci 30 fan ?',
    options: [
      { id: 'learn', fr: 'M\'informer', wo: 'Jàng' },
      { id: 'track', fr: 'Suivre mon cycle', wo: 'Toppatoo sama weer' },
      { id: 'consult', fr: 'Trouver un centre', wo: 'Wut ab bérébu faju' },
      { id: 'prevent', fr: 'Mieux prévenir', wo: 'Gën a moytu' },
    ],
  },
];

const SECTION_LABELS: Record<SectionId, { fr: string; wo: string }> = {
  profil: { fr: 'Profil', wo: 'Profil' },
  sante: { fr: 'Santé', wo: 'Wér-gu-yaram' },
  habitudes: { fr: 'Habitudes', wo: 'Aada yi' },
  relationnel: { fr: 'Relationnel', wo: 'Jokkoo' },
  priorites: { fr: 'Priorités', wo: 'Li jiitu' },
};

// L'onboarding sert de pré-réglage : les réponses déjà connues (âge,
// situation de vie, préférences) sont pré-remplies et restent modifiables.
const AGE_BANDS = new Set(['15-17', '18-24', '25-34', '35-49', '50+']);

const SITUATION_TO_CONCERN: Record<string, string> = {
  cycles: 'cycle',
  trying: 'fertility',
  pregnant: 'pregnancy',
  postpartum: 'pregnancy',
  contraception: 'prevention',
  menopause: 'menopause',
};

export default function OrientationPage() {
  const router = useRouter();
  const leaveScreen = useLeaveScreen();
  // Mesure d'usage : ni réponses, ni niveau, ni parcours précis transmis.
  const orientationInstanceId = React.useRef(newInstanceId()).current;
  React.useEffect(() => {
    trackEvent('orientation_started', {}, { instanceId: orientationInstanceId });
  }, [orientationInstanceId]);
  const {
    completeOnboarding,
    language,
    saveOrientation,
    setLifeSituation,
    selectedAge,
    lifeSituation,
    personalization,
    isOnboarded,
  } = useApp();
  const wo = language === 'wo';

  const prefilledAnswers = React.useMemo(() => {
    const prefill: Record<string, string> = {};
    if (selectedAge && AGE_BANDS.has(selectedAge)) {
      prefill['age-band'] = selectedAge;
    }
    if (lifeSituation && SITUATION_TO_CONCERN[lifeSituation]) {
      prefill['primary-concern'] = SITUATION_TO_CONCERN[lifeSituation];
    }
    if (personalization.audioPreference) {
      prefill['content-format'] = 'audio';
    }
    if (personalization.privacyLevel === 'very-high' || personalization.privacyLevel === 'high') {
      prefill['support-style'] = 'private';
    }
    return prefill;
  }, [lifeSituation, personalization.audioPreference, personalization.privacyLevel, selectedAge]);

  const hasPrefill = isOnboarded && Object.keys(prefilledAnswers).length > 0;

  const [currentIndex, setCurrentIndex] = React.useState(0);
  // Question suivante : on repart du haut de la page.
  const scrollRef = React.useRef<ScrollView>(null);
  React.useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [currentIndex]);
  const [answers, setAnswers] = React.useState<Record<string, string>>(() =>
    isOnboarded ? { ...prefilledAnswers } : {}
  );
  const [showResult, setShowResult] = React.useState(false);

  const current = QUESTIONS[currentIndex];
  const isLast = currentIndex === QUESTIONS.length - 1;
  const currentValue = answers[current.id];

  const sectionProgress = React.useMemo(() => {
    const bySection: Record<SectionId, { total: number; done: number }> = {
      profil: { total: 0, done: 0 },
      sante: { total: 0, done: 0 },
      habitudes: { total: 0, done: 0 },
      relationnel: { total: 0, done: 0 },
      priorites: { total: 0, done: 0 },
    };

    QUESTIONS.forEach((q) => {
      bySection[q.section].total += 1;
      if (answers[q.id]) bySection[q.section].done += 1;
    });

    return bySection;
  }, [answers]);

  function choose(optionId: string) {
    setAnswers((prev) => ({ ...prev, [current.id]: optionId }));
  }

  function next() {
    if (!currentValue) return;
    if (isLast) {
      const primaryConcern = answers['primary-concern'];
      if (primaryConcern === 'cycle') setLifeSituation('cycles');
      if (primaryConcern === 'fertility') setLifeSituation('trying');
      if (primaryConcern === 'pregnancy') setLifeSituation('pregnant');
      if (primaryConcern === 'prevention') setLifeSituation('contraception');
      if (primaryConcern === 'menopause') setLifeSituation('menopause');

      saveOrientation({
        answers,
        currentStep: QUESTIONS.length,
        completedAt: Date.now(),
        level: 'recommended',
      });
      completeOnboarding();
      trackEvent('orientation_completed', { completed: true }, { instanceId: orientationInstanceId });
      // Avant : on repartait direct sur /about, une page de présentation
      // générique de l'app sans aucun lien avec les réponses de
      // l'utilisatrice. On affiche maintenant un aperçu de ce qu'on a
      // compris de sa situation avant de la laisser continuer.
      setShowResult(true);
      return;
    }
    setCurrentIndex((v) => v + 1);
  }

  function back() {
    if (currentIndex === 0) {
      leaveScreen();
      return;
    }
    setCurrentIndex((v) => v - 1);
  }

  const completion = Math.round(((currentIndex + 1) / QUESTIONS.length) * 100);

  if (showResult) {
    return (
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.resultCard}>
            <View style={styles.resultIconWrap}>
              <Feather name="check-circle" size={22} color={COLORS.deepGreen} />
            </View>
            <Text style={styles.resultTitle}>
              {wo ? 'Jërëjëf, dégg nañu bu baax sa profil' : 'Merci, on a bien compris ton profil'}
            </Text>
            <Text style={styles.resultLead}>
              {wo
                ? 'Lii lañu denc ngir méngale say digal :'
                : "Voici ce qu'on retient pour adapter tes suggestions :"}
            </Text>
            <View style={styles.resultList}>
              {QUESTIONS.map((question) => {
                const chosen = question.options.find((opt) => opt.id === answers[question.id]);
                if (!chosen) return null;
                return (
                  <View key={question.id} style={styles.resultRow}>
                    <Feather name="check" size={14} color={COLORS.copper} />
                    <Text style={styles.resultRowText}>
                      <Text style={styles.resultRowLabel}>{wo ? question.wo : question.fr} </Text>
                      {wo ? chosen.wo : chosen.fr}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          <Pressable style={styles.nextBtn} onPress={() => router.replace('/' as never)}>
            <Text style={styles.nextText}>{wo ? 'Xool sama bérab' : 'Découvrir mon espace'}</Text>
            <Feather name="arrow-right" size={16} color="white" />
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          onBack={back}
          title={wo ? 'Jubluwaay' : 'Orientation'}
          subtitle={wo ? `${completion}% def nañu ko` : `${completion}% complété`}
        />

        <View style={styles.progressWrap}>
          <View style={[styles.progressInner, { width: `${completion}%` }]} />
        </View>

        {hasPrefill ? (
          <View style={styles.prefillBanner}>
            <Feather name="check-circle" size={15} color={COLORS.deepGreen} />
            <Text style={styles.prefillText}>
              {wo
                ? 'Yenn tontu yi feesal nañu leen ak sa profil — soppi leen bu soxlaa.'
                : 'Certaines réponses sont pré-remplies depuis ton profil — modifie-les si besoin.'}
            </Text>
          </View>
        ) : null}

        <View style={styles.sectionsRow}>
          {SECTION_ORDER.map((section) => {
            const stats = sectionProgress[section];
            const active = section === current.section;
            const done = stats.done === stats.total && stats.total > 0;
            return (
              <View key={section} style={[styles.sectionBadge, active && styles.sectionBadgeActive, done && styles.sectionBadgeDone]}>
                <Text style={[styles.sectionBadgeText, active && styles.sectionBadgeTextActive]}>
                  {wo ? SECTION_LABELS[section].wo : SECTION_LABELS[section].fr}
                </Text>
              </View>
            );
          })}
        </View>

        <SwHero
          style={styles.questionHero}
          label={wo ? `Laaj ${currentIndex + 1}` : `Question ${currentIndex + 1}`}
          title={wo ? current.wo : current.fr}
          titleSize={21}
        />
        <View style={styles.card}>
          <View style={styles.options}>
            {current.options.map((opt) => {
              const active = currentValue === opt.id;
              return (
                <Pressable key={opt.id} style={[styles.option, active && styles.optionActive]} onPress={() => choose(opt.id)}>
                  <Text style={[styles.optionText, active && styles.optionTextActive]}>{wo ? opt.wo : opt.fr}</Text>
                  {active ? <Feather name="check-circle" size={18} color={COLORS.copper} /> : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable style={[styles.nextBtn, !currentValue && styles.nextBtnDisabled]} onPress={next}>
          <Text style={styles.nextText}>{isLast ? (wo ? 'Jeexal' : 'Terminer') : (wo ? 'Kontine' : 'Continuer')}</Text>
          <Feather name={isLast ? 'check' : 'chevron-right'} size={16} color="white" />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 20, paddingBottom: 110 },
  progressWrap: { height: 8, borderRadius: 4, backgroundColor: SW.track, overflow: 'hidden', marginTop: 14, marginBottom: 14 },
  progressInner: { height: '100%', backgroundColor: SW.copper },
  prefillBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: SW.white, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 14 },
  prefillText: { flex: 1, fontSize: 15, color: SW.cocoa, lineHeight: 21 },
  sectionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 },
  sectionBadge: { borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: SW.chipBg },
  sectionBadgeActive: { backgroundColor: SW.green },
  sectionBadgeDone: { borderWidth: 1, borderColor: 'rgba(74,47,39,0.35)' },
  sectionBadgeText: { fontSize: 14, color: SW.cocoa, fontWeight: '600' },
  sectionBadgeTextActive: { color: SW.white, fontWeight: '700' },
  card: { backgroundColor: SW.white, borderRadius: 24, overflow: 'hidden', marginBottom: 16 },
  questionHero: { marginBottom: 12 },
  options: {},
  option: { borderBottomWidth: 1, borderBottomColor: '#F0E8DA', paddingHorizontal: 18, paddingVertical: 16, minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  optionActive: { backgroundColor: SW.iconWarmBg },
  optionText: { fontSize: 16, color: SW.title, fontWeight: '600' },
  optionTextActive: { color: SW.copper, fontWeight: '700' },
  nextBtn: { borderRadius: 18, backgroundColor: SW.green, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 },
  nextBtnDisabled: { opacity: 0.45 },
  nextText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  resultCard: { backgroundColor: SW.heroBg, borderRadius: 28, borderWidth: 1, borderColor: SW.heroBorder, padding: 22, marginBottom: 16, alignItems: 'center', gap: 10 },
  resultIconWrap: { width: 44, height: 44, borderRadius: 22, backgroundColor: SW.white, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  resultTitle: { fontSize: 21, lineHeight: 25, fontWeight: '800', color: SW.heroTitle, textAlign: 'center' },
  resultLead: { fontSize: 15, lineHeight: 22, color: SW.heroText, textAlign: 'center' },
  resultList: {
    alignSelf: 'stretch',
    marginTop: 6,
    gap: 10,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  resultRowText: { flex: 1, fontSize: 15, lineHeight: 21, color: SW.heroText },
  resultRowLabel: { fontWeight: '700', color: SW.heroTitle },
});
