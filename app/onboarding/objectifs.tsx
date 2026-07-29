import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Dimensions,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import BackButton from '../../components/onboarding/BackButton';
import GoalCard from '../../components/onboarding/GoalCard';
import StepIndicator from '../../components/onboarding/StepIndicator';
import { useApp } from '../../context/appcontext';
import { useOnboarding } from '../../context/OnboardingContext';

type GoalOption = {
  key: string;
  label: string;
  labelWo: string;
  tagline: string;
  taglineWo: string;
  detail?: string;
  detailWo?: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  tint: 'sage' | 'sand' | 'rose';
  /** Masqué par défaut pour ces tranches d'âge (reste accessible via "Voir toutes les options"). */
  hiddenForAges?: string[];
};

const COLORS = {
  bg: '#F7F0E4',
  deepGreen: '#1A3C34',
  cocoa: '#5D4337',
  sage: '#A7B8AC',
  sand: '#D27B45',
  muted: 'rgba(93,67,55,0.72)',
  subtle: 'rgba(93,67,55,0.46)',
};

const GOAL_OPTIONS: GoalOption[] = [
  {
    key: 'Cycle & Règles',
    label: 'Cycle & Règles',
    labelWo: 'Weer & Fajar',
    tagline: 'Comprendre et apprivoiser mon rythme',
    taglineWo: 'Xam te jappoo sama aw yoon',
    icon: 'clock',
    tint: 'sage',
  },
  {
    key: 'Contraception',
    label: 'Contraception',
    labelWo: 'Contraception',
    tagline: 'Choisir et gérer ma contraception',
    taglineWo: 'Tànn te yor sama contraception',
    detail: 'Méthodes · Effets · Contraception d’urgence',
    detailWo: 'Méthodes · Effets · Contraception d’urgence',
    icon: 'check-circle',
    tint: 'sage',
  },
  {
    key: 'Grossesse & Fertilité',
    label: 'Grossesse & Fertilité',
    labelWo: 'Gatt & Am doom',
    tagline: 'Mon chemin vers la maternité',
    taglineWo: 'Sama yoon jëm ci yaayoo',
    detail: 'Fertilité · Conception · Accompagnement prénatal',
    detailWo: 'Am doom · Xale · Ndimbal balaa juddu',
    icon: 'heart',
    tint: 'sand',
  },
  {
    key: 'Ménopause & Transitions',
    label: 'Ménopause & Transitions',
    labelWo: 'Ménopause & Coppite',
    tagline: 'Traverser cette étape avec sérénité',
    taglineWo: 'Jaar ci etap bii ak jàmm',
    icon: 'sunrise',
    tint: 'rose',
    // La ménopause précoce existe, mais reste rare avant 50 ans : ne pas la
    // proposer par défaut à 35-49 ans (reste accessible via « Voir toutes
    // les options » pour qui veut l'auto-identifier).
    hiddenForAges: ['15-17', '18-24', '25-34', '35-49'],
  },
  {
    key: 'Bien-être général',
    label: 'Bien-être général',
    labelWo: 'Wér-gu-yaram bu mat',
    tagline: 'Prendre soin de moi au quotidien',
    taglineWo: 'Topp sama bopp bés-bu-nekk',
    icon: 'shield',
    tint: 'rose',
  },
];

export default function ObjectifsScreen() {
  const router = useRouter();
  const {
    age,
    primaryGoal,
    setPrimaryGoal,
    secondaryGoal,
    setSecondaryGoal,
    navigationDirection,
    setNavigationDirection,
  } = useOnboarding();
  const { language } = useApp();
  const wo = language === 'wo';
  const screenWidth = Dimensions.get('window').width;
  const translateX = useRef(new Animated.Value(0)).current;
  const [showAllGoals, setShowAllGoals] = React.useState(false);

  React.useEffect(() => {
    if (age === '50+' && !primaryGoal) {
      setPrimaryGoal('Ménopause & Transitions');
    }
  }, [age, primaryGoal, setPrimaryGoal]);

  const visibleGoals = React.useMemo(
    () =>
      showAllGoals
        ? GOAL_OPTIONS
        : GOAL_OPTIONS.filter((item) => !age || !item.hiddenForAges?.includes(age)),
    [age, showAllGoals]
  );

  const hasHiddenGoals = visibleGoals.length < GOAL_OPTIONS.length;

  useEffect(() => {
    const fromValue = navigationDirection === 'back' ? -screenWidth : screenWidth;
    translateX.setValue(fromValue);
    Animated.timing(translateX, {
      toValue: 0,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [navigationDirection, screenWidth, translateX]);

  const handleBack = () => {
    setNavigationDirection('back');
    Animated.timing(translateX, {
      toValue: screenWidth,
      duration: 400,
      useNativeDriver: true,
    }).start(() => {
      router.back();
    });
  };

  const handleSelectPrimary = (key: string) => {
    setPrimaryGoal(key);
    // Un même objectif ne peut pas être à la fois principal et secondaire.
    if (secondaryGoal === key) {
      setSecondaryGoal(null);
    }
  };

  const secondaryOptions = React.useMemo(
    () => visibleGoals.filter((item) => item.key !== primaryGoal),
    [visibleGoals, primaryGoal]
  );

  const handleNext = () => {
    setNavigationDirection('forward');
    Animated.timing(translateX, {
      toValue: -screenWidth,
      duration: 400,
      useNativeDriver: true,
    }).start(() => {
      router.push('/onboarding/personnalisation');
    });
  };

  const isDisabled = !primaryGoal;
  const title =
    age === '50+'
      ? wo
        ? 'Loo bëgg mooy sa jubluwaay bu njëkk ci etap bu coppite bii ?'
        : 'Quel est ton objectif principal pour cette étape de transition ?'
      : wo
        ? 'Loo bëgg mooy sa jubluwaay bu njëkk ?'
        : 'Quel est ton objectif principal ?';
  const subtitle =
    age === '50+'
      ? wo
        ? 'Yoon ménopause ak jëkk/ginnaaw ménopause dañu la ko wone ba léegi, waaye mën nga tànn bu sa bopp la nga soxla.'
        : 'Le parcours ménopause et pré/post-ménopause est déjà mis en avant pour toi, mais tu peux choisir librement ce dont tu as besoin.'
      : wo
        ? 'Mën nga itam yokk beneen jubluwaay ci sa jubluwaay bu njëkk.'
        : 'Tu peux aussi ajouter un deuxième objectif à ton objectif principal.';

  return (
    <SafeAreaView style={styles.safeArea}>
      <Animated.View style={[styles.screen, { transform: [{ translateX }] }]}>
        <View style={styles.headerRow}>
          <BackButton onPress={handleBack} />
          <View style={styles.progressWrap}>
            <StepIndicator activeStep={3} totalSteps={3} />
            <Text style={styles.progressLabel}>{wo ? 'ETAP 3 / 3' : 'ÉTAPE 3 / 3'}</Text>
          </View>
          <View style={styles.sideSpace} />
        </View>

        <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.heroArt} pointerEvents="none">
            <View style={styles.arcOne} />
            <View style={styles.arcTwo} />
            <View style={styles.arcThree} />
          </View>

          <View style={styles.contentBlock}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>

            <View style={styles.list}>
              {visibleGoals.map((item) => (
                <GoalCard
                  key={item.key}
                  label={(wo && item.labelWo) || item.label}
                  tagline={(wo && item.taglineWo) || item.tagline}
                  detail={(wo && item.detailWo) || item.detail}
                  icon={item.icon}
                  tint={item.tint}
                  selected={primaryGoal === item.key}
                  onPress={() => handleSelectPrimary(item.key)}
                />
              ))}
            </View>

            {hasHiddenGoals ? (
              <Pressable onPress={() => setShowAllGoals(true)} style={styles.showAllLink}>
                <Text style={styles.showAllLinkText}>
                  {wo ? 'Sa xew-xew bu wuute la ? Xool tànneef yépp' : 'Ta situation est différente ? Voir toutes les options'}
                </Text>
              </Pressable>
            ) : null}

            {primaryGoal ? (
              <View style={styles.secondarySection}>
                <Text style={styles.secondaryLabel}>
                  {wo ? 'Beneen jubluwaay (bu la neex)' : 'Objectif secondaire (facultatif)'}
                </Text>
                <View style={styles.secondaryChipsWrap}>
                  {secondaryOptions.map((item) => {
                    const isSelected = secondaryGoal === item.key;
                    return (
                      <Pressable
                        key={item.key}
                        onPress={() => setSecondaryGoal(isSelected ? null : item.key)}
                        style={[styles.secondaryChip, isSelected && styles.secondaryChipActive]}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                      >
                        {isSelected ? (
                          <Feather name="check" size={13} color="#FFFFFF" style={styles.secondaryChipIcon} />
                        ) : null}
                        <Text
                          style={[styles.secondaryChipText, isSelected && styles.secondaryChipTextActive]}
                        >
                          {(wo && item.labelWo) || item.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            onPress={handleNext}
            disabled={isDisabled}
            style={[styles.primaryButton, isDisabled && styles.primaryButtonDisabled]}
          >
            <View style={styles.primaryButtonInner}>
              <Text style={[styles.primaryButtonText, isDisabled && styles.primaryButtonTextDisabled]}>
                {wo ? 'Xool sama bérab' : 'Découvrir mon espace'}
              </Text>
              <Feather
                name="arrow-right"
                size={22}
                color={isDisabled ? 'rgba(255,249,239,0.92)' : '#FFF9EF'}
              />
            </View>
          </Pressable>
          <Text style={styles.footerHint}>
            {wo ? 'MËN NGA KO SOPPI CI SAMA BÉRAB' : 'TU POURRAS MODIFIER CELA DANS MON ESPACE'}
          </Text>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  headerRow: {
    height: 74,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideSpace: {
    width: 40,
    height: 40,
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 24,
  },
  contentBlock: {
    gap: 18,
  },
  progressWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressLabel: {
    color: 'rgba(93,67,55,0.48)',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  heroArt: {
    position: 'absolute',
    top: -8,
    right: -48,
    width: 280,
    height: 240,
    opacity: 0.4,
  },
  arcOne: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1,
    borderColor: 'rgba(167,184,172,0.12)',
  },
  arcTwo: {
    position: 'absolute',
    right: 36,
    top: 34,
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
    borderColor: 'rgba(167,184,172,0.10)',
  },
  arcThree: {
    position: 'absolute',
    right: 64,
    top: 62,
    width: 102,
    height: 102,
    borderRadius: 51,
    borderWidth: 1,
    borderColor: 'rgba(167,184,172,0.08)',
  },
  title: {
    color: COLORS.deepGreen,
    fontSize: 36,
    fontWeight: '700',
    lineHeight: 46,
    letterSpacing: -0.8,
    fontFamily: Platform.OS === 'ios' ? 'CormorantGaramond-Bold' : 'serif',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 15,
    lineHeight: 24,
  },
  list: {
    gap: 14,
  },
  showAllLink: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  showAllLinkText: {
    color: COLORS.cocoa,
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  secondarySection: {
    marginTop: 2,
    gap: 10,
  },
  secondaryLabel: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  secondaryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(93,67,55,0.16)',
    backgroundColor: '#FFFFFF',
  },
  secondaryChipActive: {
    borderColor: COLORS.sand,
    backgroundColor: COLORS.sand,
  },
  secondaryChipIcon: {
    marginRight: 6,
  },
  secondaryChipText: {
    color: COLORS.cocoa,
    fontSize: 13,
    fontWeight: '600',
  },
  secondaryChipTextActive: {
    color: '#FFFFFF',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 18,
    paddingTop: 12,
    backgroundColor: COLORS.bg,
  },
  primaryButton: {
    height: 78,
    borderRadius: 24,
    backgroundColor: COLORS.deepGreen,
    borderWidth: 1,
    borderColor: 'rgba(93,67,55,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#C9B9A2',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 6,
  },
  primaryButtonDisabled: {
    backgroundColor: '#7C9388',
    borderColor: 'rgba(93,67,55,0.14)',
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  primaryButtonText: {
    color: '#FFF9EF',
    fontSize: 18,
    fontWeight: '700',
  },
  primaryButtonTextDisabled: {
    color: '#FFF9EF',
  },
  footerHint: {
    marginTop: 18,
    textAlign: 'center',
    color: COLORS.subtle,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
});
