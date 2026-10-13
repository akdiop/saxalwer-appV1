import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Image,
    Linking,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { Fonts, Palette } from '../constants/theme';
import type { ConsentScope } from '../utils/consentRecord';
import { useApp } from '../context/appcontext';
import { LEGAL_DOCUMENTS } from '../data/legalContent';

// Avant le consentement, ces liens doivent ouvrir les pages légales du site
// public plutôt que les écrans internes de l'app : tant que hasConsented est
// faux, l'app ne doit rien afficher d'autre que l'écran de bienvenue.
const CGU_URL = LEGAL_DOCUMENTS.find((doc) => doc.slug === 'cgu')?.canonicalUrl ?? 'https://www.saxalwer.com/conditions-utilisation';
const CONFIDENTIALITE_URL =
  LEGAL_DOCUMENTS.find((doc) => doc.slug === 'confidentialite')?.canonicalUrl ?? 'https://www.saxalwer.com/confidentialite';

const COLORS = {
  deepGreen: Palette.deepGreen,
  sandBeige: Palette.beige,
  terracotta: Palette.terracotta,
  cacaoBrown: Palette.cocoa,
};

const VALUE_CARDS = [
  {
    icon: 'shield-lock-outline',
    color: COLORS.deepGreen,
    fr: 'Confidentialité absolue',
    wo: 'Sutura bu tàngoor',
  },
  {
    icon: 'heart-outline',
    color: COLORS.terracotta,
    fr: 'Accompagnement bienveillant',
    wo: 'Wóolu bu xel-u sellël',
  },
  {
    icon: 'star-four-points-outline',
    color: COLORS.cacaoBrown,
    fr: 'Informations fiables',
    wo: 'Xam-xam yu mat',
  },
];

function useEntrance(delay: number) {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(value, {
      toValue: 1,
      duration: 700,
      delay,
      useNativeDriver: true,
    }).start();
  }, [value, delay]);
  return {
    opacity: value,
    transform: [
      {
        translateY: value.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }),
      },
    ],
  };
}

type WelcomeScreenProps = {
  /** Appelé quand la personne a coché les deux accords et appuyé sur le CTA. */
  onEnter: (scopes: ConsentScope[]) => void;
};

export default function WelcomeScreen({ onEnter }: WelcomeScreenProps) {
  const { language, setLanguage } = useApp();
  const [selectedLang, setSelectedLang] = useState<'fr' | 'wo'>(language);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [healthAccepted, setHealthAccepted] = useState(false);
  const hasConsented = termsAccepted && healthAccepted;

  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const langAnim = useEntrance(0);
  const logoAnim = useEntrance(150);
  const titleAnim = useEntrance(300);
  const privacyAnim = useEntrance(400);
  const disclaimerAnim = useEntrance(500);
  const valuesAnim = useEntrance(600);
  const buttonAnim = useEntrance(700);
  const footerAnim = useEntrance(900);

  const handleLanguageSelect = (lang: 'fr' | 'wo') => {
    setSelectedLang(lang);
    setLanguage(lang);
  };

  const handleStart = () => {
    if (!hasConsented) return;
    onEnter(['terms', 'health_data']);
  };

  const wo = selectedLang === 'wo';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.topSection, langAnim]}>
          <Text style={styles.languagePrompt}>
            Choisis la langue dans laquelle tu es la plus à l&apos;aise.
          </Text>

          <View style={styles.languageRow}>
            <Pressable
              style={({ pressed }) => [
                styles.languageButton,
                selectedLang === 'fr' && styles.languageButtonActive,
                pressed && styles.pressed,
              ]}
              onPress={() => handleLanguageSelect('fr')}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.languageButtonText,
                  selectedLang === 'fr' && styles.languageButtonTextActive,
                ]}
              >
                FRANÇAIS
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.languageButton,
                selectedLang === 'wo' && styles.languageButtonActive,
                pressed && styles.pressed,
              ]}
              onPress={() => handleLanguageSelect('wo')}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.languageButtonText,
                  selectedLang === 'wo' && styles.languageButtonTextActive,
                ]}
              >
                WOLOF
              </Text>
            </Pressable>
          </View>
        </Animated.View>

        <Animated.View style={[styles.logoWrap, logoAnim]}>
          <Animated.View
            style={[
              styles.logoOuterRing,
              {
                opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.5] }),
                transform: [
                  { scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] }) },
                ],
              },
            ]}
          />
          <View style={styles.logoInnerCircle} />
          <Image
            source={require('../assets/brand/SAXALWER_Logo_fond-transparent.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View style={[styles.heroTextBlock, titleAnim]}>
          <Text style={styles.title}>SAXALWÉR</Text>
          <Text style={styles.subtitle}>
            {wo
              ? 'Sa bërëbu kàràngë ak sutura ngir wéru yaram'
              : 'Ton espace sécurisé de santé reproductive'}
          </Text>
        </Animated.View>

        <Animated.View style={[styles.privacyCard, privacyAnim]}>
          <View style={styles.privacyHeaderRow}>
            <View style={styles.privacyIconWrap}>
              <Feather name="lock" size={18} color={COLORS.deepGreen} />
            </View>
            <View style={styles.privacyTextWrap}>
              <Text style={styles.cardTitle}>
                {wo ? 'Sutura ak ngirte sa xët-xët' : 'Confidentialité et protection des données'}
              </Text>
              <Text style={styles.cardText}>
                {wo
                  ? "Sa xët-xët yuy jëfandikoo rekk ngir personnaliser contenus bi. Ñu xamul ko wala joxante bu amul sa diggante."
                  : "Tes informations sont utilisées uniquement pour personnaliser les contenus de l'application. Elles ne sont jamais partagées sans ton consentement."}
              </Text>
              <Text style={styles.legalInlineText}>
                {wo ? 'Ci nga gëm, nga nangu sunuy ' : 'En continuant, tu acceptes nos '}
                <Text style={styles.legalInlineLink} onPress={() => Linking.openURL(CGU_URL)}>
                  {wo ? "yoon yu jëfandikoo" : "conditions d'utilisation"}
                </Text>
                {wo ? ' ak sunu ' : ' et notre '}
                <Text
                  style={styles.legalInlineLink}
                  onPress={() => Linking.openURL(CONFIDENTIALITE_URL)}
                >
                  {wo ? 'politig sutura' : 'politique de confidentialité'}
                </Text>
                .
              </Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.checkboxRow,
              termsAccepted && styles.checkboxRowActive,
              pressed && styles.pressed,
            ]}
            onPress={() => setTermsAccepted((current) => !current)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: termsAccepted }}
          >
            <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
              {termsAccepted ? <Feather name="check" size={14} color="#FFFFFF" /> : null}
            </View>
            <Text style={styles.checkboxText}>
              {wo
                ? "Nangu naa yoon yu jëfandikoo ak politig sutura bi"
                : "J'accepte les conditions d'utilisation et la politique de confidentialité"}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.checkboxRow,
              healthAccepted && styles.checkboxRowActive,
              pressed && styles.pressed,
            ]}
            onPress={() => setHealthAccepted((current) => !current)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: healthAccepted }}
          >
            <View style={[styles.checkbox, healthAccepted && styles.checkboxChecked]}>
              {healthAccepted ? <Feather name="check" size={14} color="#FFFFFF" /> : null}
            </View>
            <Text style={styles.checkboxText}>
              {wo
                ? 'Nangu naa SaxalWér denc ci sama telefon xibaar yi ma bind ci sama wér-gu-yaram (weer, metit, journal, biir) ngir topp leen. Mën naa leen far bés bu ne.'
                : "J'accepte que SaxalWér enregistre sur mon téléphone les informations de santé que je saisis (cycle, symptômes, journal, grossesse) pour mon suivi. Je peux les effacer à tout moment."}
            </Text>
          </Pressable>
        </Animated.View>

        <Animated.View style={[styles.disclaimerCard, disclaimerAnim]}>
          <Feather name="alert-circle" size={20} color={COLORS.terracotta} style={styles.disclaimerIcon} />
          <Text style={styles.disclaimerText}>
            {wo
              ? 'Ci aplikasiyon bi, am nga xam-xam yi mujj ci wér-gi-yaram. Waaye dañuy wara déllu si konsultasiyon médical.'
              : 'Cette application fournit des informations générales sur la santé intime. Elle ne remplace pas une consultation médicale.'}
          </Text>
        </Animated.View>

        <Animated.View style={[styles.valuesSection, valuesAnim]}>
          {VALUE_CARDS.map((item) => (
            <View key={item.fr} style={styles.valueCard}>
              <View style={[styles.valueIconWrap, { backgroundColor: `${item.color}1F` }]}>
                <MaterialCommunityIcons name={item.icon as any} size={20} color={item.color} />
              </View>
              <Text style={styles.valueTitle}>{wo ? item.wo : item.fr}</Text>
            </View>
          ))}
        </Animated.View>

        <Animated.View style={buttonAnim}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              !hasConsented && styles.primaryButtonDisabled,
              pressed && hasConsented && styles.pressed,
            ]}
            onPress={handleStart}
            disabled={!hasConsented}
            accessibilityRole="button"
          >
            <Text style={[styles.primaryButtonText, !hasConsented && styles.primaryButtonTextDisabled]}>
              {wo ? "Dugg ci bërëb SAXALWÉR" : "Entrer dans l'espace SAXALWÉR"}
            </Text>
            <Feather
              name="chevron-right"
              size={20}
              color={hasConsented ? '#FFF9F1' : `${COLORS.cacaoBrown}80`}
            />
          </Pressable>
        </Animated.View>

        <Animated.View style={footerAnim}>
          <Text style={styles.footerText}>
            {wo
              ? 'Yam nga am sa boppu ci kàràngë ak njàmbaar.'
              : "Tu mérites un espace qui t'honore et te protège."}
          </Text>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.sandBeige,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 40,
    gap: 22,
  },
  topSection: {
    gap: 14,
  },
  languagePrompt: {
    fontSize: 13,
    lineHeight: 20,
    color: `${COLORS.cacaoBrown}E6`,
    textAlign: 'center',
  },
  languageRow: {
    flexDirection: 'row',
    gap: 12,
  },
  languageButton: {
    flex: 1,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: COLORS.deepGreen,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  languageButtonActive: {
    backgroundColor: `${COLORS.deepGreen}14`,
  },
  languageButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.cacaoBrown,
    letterSpacing: 1,
  },
  languageButtonTextActive: {
    color: COLORS.deepGreen,
  },
  logoWrap: {
    width: 220,
    height: 220,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoOuterRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 110,
    borderWidth: 2,
    borderColor: `${COLORS.terracotta}66`,
  },
  logoInnerCircle: {
    position: 'absolute',
    width: '90%',
    height: '90%',
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: `${COLORS.deepGreen}4D`,
    backgroundColor: '#FFFFFF',
    shadowColor: COLORS.deepGreen,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 4,
  },
  logo: {
    width: 140,
    height: 140,
  },
  heroTextBlock: {
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    fontFamily: Fonts.serif,
    color: COLORS.deepGreen,
    letterSpacing: 3,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.cacaoBrown,
    opacity: 0.85,
    textAlign: 'center',
    maxWidth: 290,
  },
  privacyCard: {
    backgroundColor: `${COLORS.sandBeige}CC`,
    borderRadius: 24,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: `${COLORS.deepGreen}26`,
    shadowColor: COLORS.deepGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 2,
  },
  privacyHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  privacyIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: `${COLORS.deepGreen}26`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  privacyTextWrap: {
    flex: 1,
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.deepGreen,
    lineHeight: 21,
  },
  cardText: {
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.cacaoBrown,
    opacity: 0.85,
  },
  legalInlineText: {
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.cacaoBrown,
    opacity: 0.75,
  },
  legalInlineLink: {
    color: COLORS.deepGreen,
    fontWeight: '700',
    textDecorationLine: 'underline',
    opacity: 1,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: 'transparent',
  },
  checkboxRowActive: {
    backgroundColor: `${COLORS.deepGreen}14`,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: `${COLORS.cacaoBrown}66`,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxChecked: {
    borderColor: COLORS.deepGreen,
    backgroundColor: COLORS.deepGreen,
  },
  checkboxText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    color: COLORS.deepGreen,
  },
  disclaimerCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: `${COLORS.terracotta}14`,
    borderWidth: 1,
    borderColor: `${COLORS.terracotta}33`,
  },
  disclaimerIcon: {
    marginTop: 1,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.cacaoBrown,
    opacity: 0.85,
    fontStyle: 'italic',
  },
  valuesSection: {
    gap: 12,
  },
  valueCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: '#E9DFCF',
  },
  valueIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.deepGreen,
  },
  primaryButton: {
    marginTop: 4,
    borderRadius: 24,
    backgroundColor: COLORS.deepGreen,
    paddingVertical: 18,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: COLORS.deepGreen,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 5,
  },
  primaryButtonDisabled: {
    backgroundColor: `${COLORS.cacaoBrown}30`,
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryButtonText: {
    color: '#FFF9F1',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.6,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  primaryButtonTextDisabled: {
    color: `${COLORS.cacaoBrown}99`,
  },
  footerText: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.cacaoBrown,
    opacity: 0.55,
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 10,
    paddingHorizontal: 20,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
