import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { newInstanceId, trackEvent } from '../lib/datalab';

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
    wo: 'Ci ban tranche d\'âge nga nekk ?',
    options: [
      { id: '15-19', fr: '15-19', wo: '15-19' },
      { id: '20-29', fr: '20-29', wo: '20-29' },
      { id: '30-39', fr: '30-39', wo: '30-39' },
      { id: '40-49', fr: '40-49', wo: '40-49' },
      { id: '50+', fr: '50+', wo: '50+' },
    ],
  },
  {
    id: 'primary-concern',
    section: 'sante',
    fr: 'Quel est ton besoin principal du moment ?',
    wo: 'Lan mooy sa soxla bu njëkk léegi ?',
    options: [
      { id: 'cycle', fr: 'Cycle', wo: 'Cycle' },
      { id: 'fertility', fr: 'Fertilité', wo: 'Fertilité' },
      { id: 'pregnancy', fr: 'Grossesse', wo: 'Gàtt' },
      { id: 'prevention', fr: 'Prévention', wo: 'Jiitu' },
      { id: 'menopause', fr: 'Pré ou post-ménopause', wo: 'Pré walla post-ménopause' },
    ],
  },
  {
    id: 'content-format',
    section: 'habitudes',
    fr: 'Quel format préfères-tu ?',
    wo: 'Ban format nga gëna bëgg ?',
    options: [
      { id: 'short', fr: 'Court', wo: 'Gàtt' },
      { id: 'detailed', fr: 'Détaillé', wo: 'Yàgg' },
      { id: 'audio', fr: 'Audio', wo: 'Audio' },
      { id: 'mixed', fr: 'Mixte', wo: 'Mixte' },
    ],
  },
  {
    id: 'support-style',
    section: 'relationnel',
    fr: 'Comment veux-tu être accompagnée ?',
    wo: 'Naka nga bëgg ñu la topp ?',
    options: [
      { id: 'private', fr: 'Très discret', wo: 'Suufe lool' },
      { id: 'normal', fr: 'Standard', wo: 'Standard' },
      { id: 'community', fr: 'Communauté', wo: 'Kominite' },
      { id: 'expert', fr: 'Orientation experte', wo: 'Ndigël xam-xam' },
    ],
  },
  {
    id: 'goal',
    section: 'priorites',
    fr: 'Objectif à 30 jours ?',
    wo: 'Jubluwaay 30 fan ?',
    options: [
      { id: 'learn', fr: 'M\'informer', wo: 'Jàng' },
      { id: 'track', fr: 'Suivre mon cycle', wo: 'Xool cycle' },
      { id: 'consult', fr: 'Trouver un centre', wo: 'Gis centre' },
      { id: 'prevent', fr: 'Mieux prévenir', wo: 'Jiitu baax' },
    ],
  },
];

const SECTION_LABELS: Record<SectionId, { fr: string; wo: string }> = {
  profil: { fr: 'Profil', wo: 'Profil' },
  sante: { fr: 'Santé', wo: 'Wér' },
  habitudes: { fr: 'Habitudes', wo: 'Jëf yi' },
  relationnel: { fr: 'Relationnel', wo: 'Jokkoo' },
  priorites: { fr: 'Priorités', wo: 'Jubluwaay' },
};

// L'onboarding sert de pré-réglage : les réponses déjà connues (âge,
// situation de vie, préférences) sont pré-remplies et restent modifiables.
const AGE_TO_BAND: Record<string, string> = {
  '15-17': '15-19',
  '18-24': '20-29',
  '25-34': '30-39',
  '35-49': '40-49',
  '50+': '50+',
};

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
    if (selectedAge && AGE_TO_BAND[selectedAge]) {
      prefill['age-band'] = AGE_TO_BAND[selectedAge];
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
      router.back();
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
              {wo ? 'Jërejef, xam nanu bu baax sa profil' : 'Merci, on a bien compris ton profil'}
            </Text>
            <Text style={styles.resultLead}>
              {wo
                ? 'Lii lanu jël ngir jubluji sa waxtu :'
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
            <Text style={styles.nextText}>{wo ? 'Xool sama espace' : 'Découvrir mon espace'}</Text>
            <Feather name="arrow-right" size={16} color="white" />
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable
            onPress={back}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Dellu' : 'Retour'}
          >
            <Feather name="chevron-left" size={20} color={COLORS.deepGreen} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{wo ? 'Jubluwaay' : 'Orientation'}</Text>
            <Text style={styles.subtitle}>{wo ? `${completion}% jeex` : `${completion}% complété`}</Text>
          </View>
        </View>

        <View style={styles.progressWrap}>
          <View style={[styles.progressInner, { width: `${completion}%` }]} />
        </View>

        {hasPrefill ? (
          <View style={styles.prefillBanner}>
            <Feather name="check-circle" size={15} color={COLORS.deepGreen} />
            <Text style={styles.prefillText}>
              {wo
                ? 'Sunu onboarding bi taxawal na ay tontu — soppil leen su soxlaa.'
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

        <View style={styles.card}>
          <Text style={styles.question}>{wo ? current.wo : current.fr}</Text>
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
  content: { padding: 22, paddingBottom: 110 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.deepGreen, fontFamily: Fonts.serif },
  subtitle: { fontSize: 12, color: 'rgba(74,47,39,0.72)', marginTop: 2 },
  progressWrap: {
    height: 8,
    borderRadius: 99,
    backgroundColor: '#E4ECE8',
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressInner: { height: '100%', backgroundColor: COLORS.deepGreen },
  prefillBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8F0EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  prefillText: { flex: 1, fontSize: 12, color: COLORS.deepGreen, lineHeight: 17 },
  sectionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 14 },
  sectionBadge: {
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#EEF3F0',
  },
  sectionBadgeActive: { backgroundColor: '#F4E2D6' },
  sectionBadgeDone: { borderWidth: 1, borderColor: 'rgba(26,60,52,0.35)' },
  sectionBadgeText: { fontSize: 11, color: 'rgba(26,60,52,0.75)' },
  sectionBadgeTextActive: { color: COLORS.copper, fontWeight: '700' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    padding: 16,
    marginBottom: 14,
  },
  question: { fontSize: 18, fontWeight: '700', color: COLORS.deepGreen, marginBottom: 12, lineHeight: 25 },
  options: { gap: 9 },
  option: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.12)',
    backgroundColor: '#F4F7F5',
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionActive: {
    borderColor: 'rgba(181,98,42,0.55)',
    backgroundColor: '#F8E8DE',
  },
  optionText: { fontSize: 14, color: COLORS.deepGreen, fontWeight: '600' },
  optionTextActive: { color: COLORS.copper },
  nextBtn: {
    borderRadius: 12,
    backgroundColor: COLORS.deepGreen,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  nextBtnDisabled: { opacity: 0.45 },
  nextText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    gap: 10,
  },
  resultIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(26,60,52,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.deepGreen,
    fontFamily: Fonts.serif,
    textAlign: 'center',
  },
  resultLead: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.cocoa,
    textAlign: 'center',
  },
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
  resultRowText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.cocoa,
  },
  resultRowLabel: {
    fontWeight: '700',
    color: COLORS.deepGreen,
  },
});
