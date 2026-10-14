import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Dimensions,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import SafeAreaView from '../../components/SafeAreaView';

import BackButton from '../../components/onboarding/BackButton';
import NeedCard from '../../components/onboarding/NeedCard';
import StepIndicator from '../../components/onboarding/StepIndicator';
import { useApp } from '../../context/appcontext';
import { useOnboarding } from '../../context/OnboardingContext';
import type { PersonalizationContext } from '../../context/appcontext';
import { deriveGoalsFromNeeds } from '../../utils/onboardingGoals';

type NeedOption = {
  label: string;
  labelWo: string;
  subtitle: string;
  subtitleWo: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  tint: 'sage' | 'sand';
  minAge?: string;
  age50Label?: string;
  age50LabelWo?: string;
  age50Subtitle?: string;
  age50SubtitleWo?: string;
};

const COLORS = {
  bg: '#F7F0E4',
  deepGreen: '#1A3C34',
  terracotta: '#D39B83',
  cocoa: '#5D4337',
  sage: '#A7B8AC',
  mist: '#EDF4F1',
  sand: '#FAF0E8',
  muted: 'rgba(93,67,55,0.72)',
};

const NEED_OPTIONS: NeedOption[] = [
  {
    label: 'Cycle & Règles',
    labelWo: 'Weer & Fajar',
    subtitle: 'Suivi, irrégularités, douleurs',
    subtitleWo: 'Wottu, wóoraatul, metit',
    icon: 'clock',
    tint: 'sage' as const,
  },
  {
    label: 'Douleurs & Symptômes',
    labelWo: 'Metit & Xàmmiukaay',
    subtitle: 'Corps, inconfort, signaux',
    subtitleWo: 'Yaram, jur att, xàmmiukaay',
    icon: 'activity',
    tint: 'sand' as const,
  },
  {
    label: 'Contraception',
    labelWo: 'Contraception',
    subtitle: 'Méthodes, conseils, choix',
    subtitleWo: 'Fexe, digal, tànneef',
    icon: 'shield',
    tint: 'sage' as const,
  },
  {
    label: 'Prévention IST',
    labelWo: 'Aar ci IST',
    subtitle: 'Protection, dépistage',
    subtitleWo: 'Aar, seetlu',
    icon: 'eye',
    tint: 'sand' as const,
  },
  {
    label: 'Fertilité',
    labelWo: 'Am doom',
    subtitle: "Désir d'enfant, ovulation",
    subtitleWo: 'Bëgg am doom, ovulation',
    icon: 'sun',
    tint: 'sand' as const,
  },
  {
    label: 'Suivi de grossesse',
    labelWo: 'Wottu gatt',
    subtitle: 'Rendez-vous, préparation, symptômes',
    subtitleWo: 'Rendez-vous, waajal, xàmmiukaay',
    icon: 'heart',
    tint: 'sage' as const,
  },
  {
    label: 'Ménopause',
    labelWo: 'Ménopause',
    subtitle: 'Bouffées de chaleur, sommeil, changements du corps',
    subtitleWo: 'Tàngoor, nelaw, coppite yaram',
    icon: 'sunrise',
    tint: 'sand' as const,
    minAge: '50+',
    age50Label: 'Infos ménopause 50+',
    age50LabelWo: 'Xibaar ménopause 50+',
    age50Subtitle: 'Pré, péri ou post-ménopause, symptômes et repères utiles',
    age50SubtitleWo: 'Jëkk, ci diggante walla ginnaaw ménopause, xàmmiukaay ak njariñ',
  },
  {
    label: 'Protection & Urgence',
    labelWo: 'Aar & Jamp',
    subtitle: 'Aide, ressources, sécurité',
    subtitleWo: 'Ndimbal, xibaar, kaaraange',
    icon: 'map-pin',
    tint: 'sage' as const,
  },
];

export default function BesoinsScreen() {
  const router = useRouter();
  const { age, needs, toggleNeed, navigationDirection, setNavigationDirection } = useOnboarding();
  const {
    language,
    personalization,
    setAge,
    setNeeds,
    setGoals,
    setLifeSituation,
    setPersonalization,
    updateUserProfile,
    completeOnboarding,
  } = useApp();
  const wo = language === 'wo';
  const screenWidth = Dimensions.get('window').width;
  const translateX = useRef(new Animated.Value(0)).current;

  const visibleNeeds = React.useMemo(
    () => NEED_OPTIONS.filter((item) => !item.minAge || item.minAge === age),
    [age]
  );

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

  // Dernière étape : l'objectif se déduit des besoins (le premier choisi est
  // l'objectif principal). Le reste du questionnaire est proposé ensuite par
  // une tuile sur l'accueil (« Personnalise ton espace »).
  const handleNext = () => {
    const derived = deriveGoalsFromNeeds(needs);
    if (age) {
      setAge(age);
      setPersonalization({ ...personalization, ageRange: age as PersonalizationContext['ageRange'] });
    }
    setNeeds(needs);
    setGoals(derived.goalIds);
    setLifeSituation(derived.lifeSituation);
    if (derived.pregnancyStatus) {
      updateUserProfile({ pregnancyStatus: derived.pregnancyStatus });
    }
    setNavigationDirection('forward');
    Animated.timing(translateX, {
      toValue: -screenWidth,
      duration: 400,
      useNativeDriver: true,
    }).start(() => {
      completeOnboarding();
      router.replace('/');
    });
  };

  const isDisabled = needs.length === 0;
  const buttonLabel = isDisabled
    ? (wo ? 'Tànnal ci suuf benn soxla' : 'Choisis au moins un besoin')
    : wo
      ? 'Xool sama bérab'
      : 'Découvrir mon espace';

  return (
    <SafeAreaView style={styles.safeArea}>
      <Animated.View style={[styles.screen, { transform: [{ translateX }] }]}>
        <View style={styles.headerRow}>
          <BackButton onPress={handleBack} />
          <View style={styles.progressWrap}>
            <StepIndicator activeStep={2} totalSteps={2} />
            <Text style={styles.progressLabel}>{wo ? 'ETAP 2 / 2' : 'ÉTAPE 2 / 2'}</Text>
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
            <Text style={styles.title}>
              {wo ? `Loo soxla léegi ${'\n'}tey ?` : `Quel est ton besoin${'\n'}aujourd'hui ?`}
            </Text>
            <Text style={styles.subtitle}>
              {wo
                ? 'Tànnal soxla yépp yu la jëm. Bu jëkk bi mooy sa jubluwaay bu njëkk.'
                : 'Sélectionne tous les besoins qui te concernent. Le premier deviendra ton objectif principal.'}
            </Text>

            <View style={styles.grid}>
              {visibleNeeds.map((item) => {
                // Le label français reste la valeur stockée/comparée ailleurs
                // (goalMap, providers-module) ; seul l'affichage est traduit.
                const resolvedLabel = age === '50+' && item.age50Label ? item.age50Label : item.label;
                const resolvedDisplayLabel =
                  age === '50+' && item.age50Label
                    ? (wo && item.age50LabelWo) || item.age50Label
                    : (wo && item.labelWo) || item.label;
                const resolvedSubtitle =
                  age === '50+' && item.age50Subtitle
                    ? (wo && item.age50SubtitleWo) || item.age50Subtitle
                    : (wo && item.subtitleWo) || item.subtitle;
                const needIndex = needs.indexOf(resolvedLabel);
                const badge = needIndex === 0 ? 'principal' : needIndex === 1 ? 'secondaire' : undefined;

                return (
                  <View key={resolvedLabel} style={styles.gridItem}>
                    <NeedCard
                      label={resolvedDisplayLabel}
                      subtitle={resolvedSubtitle}
                      icon={item.icon}
                      tint={item.tint}
                      selected={needIndex >= 0}
                      badge={badge}
                      onPress={() => toggleNeed(resolvedLabel)}
                      language={language}
                    />
                  </View>
                );
              })}
            </View>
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
                {buttonLabel}
              </Text>
              {isDisabled ? null : (
                <Feather name="arrow-right" size={20} color="#FFF9EF" />
              )}
            </View>
          </Pressable>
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
    gap: 20,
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
    top: 0,
    right: -40,
    width: 220,
    height: 240,
    opacity: 0.45,
  },
  arcOne: {
    position: 'absolute',
    right: -30,
    top: 8,
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: 'rgba(167,184,172,0.16)',
  },
  arcTwo: {
    position: 'absolute',
    right: 0,
    top: 36,
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 1,
    borderColor: 'rgba(167,184,172,0.12)',
  },
  arcThree: {
    position: 'absolute',
    right: 34,
    top: 64,
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 1,
    borderColor: 'rgba(167,184,172,0.10)',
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
    maxWidth: 720,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  gridItem: {
    width: '47%',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 18,
    paddingTop: 12,
    backgroundColor: COLORS.bg,
  },
  primaryButton: {
    height: 76,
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
    backgroundColor: COLORS.sage,
    borderColor: 'rgba(93,67,55,0.14)',
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  primaryButtonText: {
    color: '#FFF9EF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  primaryButtonTextDisabled: {
    color: '#FFF9EF',
  },
});
