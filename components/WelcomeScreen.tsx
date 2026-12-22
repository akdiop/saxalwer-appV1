import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Image,
    Linking,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import SafeAreaView from './SafeAreaView';

import { Palette } from '../constants/theme';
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
    fr: 'Confidentiel',
    wo: 'Sutura',
  },
  {
    icon: 'heart-outline',
    color: COLORS.terracotta,
    fr: 'Bienveillant',
    wo: 'Yërmande',
  },
  {
    icon: 'star-four-points-outline',
    color: COLORS.cacaoBrown,
    fr: 'Fiable',
    wo: 'Wóor',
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
  const router = useRouter();
  const [selectedLang, setSelectedLang] = useState<'fr' | 'wo'>(language);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [healthAccepted, setHealthAccepted] = useState(false);
  const hasConsented = termsAccepted && healthAccepted;

  // Version web : la zone sous l'heure prend le beige de cet écran, plus
  // foncé que celui du reste de l'app (sinon une bande claire apparaît).
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    // Barre d'état : iOS la peint avec theme-color, puis le fond de la page.
    const html = document.documentElement;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const previous = { background: html.style.backgroundColor, theme: meta?.content };
    html.style.backgroundColor = COLORS.sandBeige;
    document.body.style.backgroundColor = COLORS.sandBeige;
    if (meta) meta.content = COLORS.sandBeige;
    return () => {
      html.style.backgroundColor = previous.background;
      document.body.style.backgroundColor = '';
      if (meta && previous.theme) meta.content = previous.theme;
    };
  }, []);

  const heroAnim = useEntrance(0);
  const consentAnim = useEntrance(200);
  const buttonAnim = useEntrance(350);

  const handleLanguageSelect = (lang: 'fr' | 'wo') => {
    setSelectedLang(lang);
    setLanguage(lang);
  };

  const handleStart = () => {
    if (!hasConsented) return;
    onEnter(['terms', 'health_data']);
  };

  const wo = selectedLang === 'wo';

  // Tout tient sur un écran de téléphone : langue, logo et valeurs en
  // bulles, puis les deux accords ; le bouton reste visible en bas.
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.hero, heroAnim]}>
          <View style={styles.languageRow} accessibilityRole="radiogroup">
            {(['fr', 'wo'] as const).map((lang) => (
              <Pressable
                key={lang}
                style={({ pressed }) => [
                  styles.languageButton,
                  selectedLang === lang && styles.languageButtonActive,
                  pressed && styles.pressed,
                ]}
                onPress={() => handleLanguageSelect(lang)}
                accessibilityRole="radio"
                accessibilityState={{ selected: selectedLang === lang }}
              >
                <Text style={[styles.languageButtonText, selectedLang === lang && styles.languageButtonTextActive]}>
                  {lang === 'fr' ? 'Français' : 'Wolof'}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Logo sans cadre, posé sur le beige, au-dessus du nom. */}
          <View style={styles.brandBlock}>
            {/* Appui long de 3 s sur le logo : accès équipe (mode test), sans
                aucun texte ni annonce au lecteur d'écran. */}
            <Pressable
              onLongPress={() => router.push('/acces-equipe' as never)}
              delayLongPress={3000}
              accessible={false}
              testID="welcome-logo"
            >
              <Image
                source={require('../assets/brand/SAXALWER_Logo_fond-transparent.png')}
                style={styles.logo}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
            </Pressable>
            <Text style={styles.title}>SAXALWÉR</Text>
            <Text style={styles.subtitle}>
              {wo
                ? 'Sa bérab bu kaaraange am ngir sa wér-gu-yaram ci wàllu jur'
                : 'Ton espace sécurisé de santé reproductive'}
            </Text>
          </View>

          <View style={styles.valuesRow}>
            {VALUE_CARDS.map((item) => (
              <View key={item.fr} style={[styles.valueBubble, { backgroundColor: `${item.color}14`, borderColor: `${item.color}33` }]}>
                <MaterialCommunityIcons name={item.icon as never} size={16} color={item.color} />
                <Text style={[styles.valueText, { color: item.color }]}>{wo ? item.wo : item.fr}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        <Animated.View style={[styles.consentCard, consentAnim]}>
          <Text style={styles.cardText}>
            {wo
              ? "Say xibaar, ngir dëppoole app bi ak yaw rekk lañu leen di jëfandikoo, te duñu leen séddoo mukk te nanguloo. "
              : "Tes informations servent uniquement à personnaliser l'application et ne sont jamais partagées sans ton accord. "}
            <Text style={styles.legalInlineLink} onPress={() => Linking.openURL(CGU_URL)}>
              {wo ? 'Sàrti jëfandikoo' : "Conditions d'utilisation"}
            </Text>
            {' · '}
            <Text style={styles.legalInlineLink} onPress={() => Linking.openURL(CONFIDENTIALITE_URL)}>
              {wo ? 'Sutura' : 'Confidentialité'}
            </Text>
          </Text>

          <Pressable
            style={({ pressed }) => [styles.checkboxRow, termsAccepted && styles.checkboxRowActive, pressed && styles.pressed]}
            onPress={() => setTermsAccepted((current) => !current)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: termsAccepted }}
          >
            <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
              {termsAccepted ? <Feather name="check" size={14} color="#FFFFFF" /> : null}
            </View>
            <Text style={styles.checkboxText}>
              {wo
                ? 'Nangu naa sàrti jëfandikoo yi ak sàrti sutura yi'
                : "J'accepte les conditions d'utilisation et la politique de confidentialité"}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.checkboxRow, healthAccepted && styles.checkboxRowActive, pressed && styles.pressed]}
            onPress={() => setHealthAccepted((current) => !current)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: healthAccepted }}
          >
            <View style={[styles.checkbox, healthAccepted && styles.checkboxChecked]}>
              {healthAccepted ? <Feather name="check" size={14} color="#FFFFFF" /> : null}
            </View>
            <Text style={styles.checkboxText}>
              {wo
                ? 'Nangu naa SaxalWér denc ci sama telefon xibaar yi ma bind ci sama wér-gu-yaram (weer, màndarga, journal, ëmb) ngir ma topp leen. Mën naa leen far saa su ma neexee.'
                : "J'accepte que SaxalWér enregistre sur mon téléphone les informations de santé que je saisis (cycle, symptômes, journal, grossesse) pour mon suivi. Je peux les effacer à tout moment."}
            </Text>
          </Pressable>

          <View style={styles.disclaimerRow}>
            <Feather name="info" size={14} color={COLORS.terracotta} style={styles.disclaimerIcon} />
            <Text style={styles.disclaimerText}>
              {wo
                ? 'Ay xibaar yu daanaka, yu dul wuutu consultation.'
                : 'Des informations générales, qui ne remplacent pas une consultation médicale.'}
            </Text>
          </View>
        </Animated.View>
      </ScrollView>

      <Animated.View style={[styles.footer, buttonAnim]}>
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
            {wo ? 'Dugg ci SaxalWér' : 'Entrer dans SaxalWér'}
          </Text>
          <Feather name="chevron-right" size={20} color={hasConsented ? '#FFF9F1' : `${COLORS.cacaoBrown}80`} />
        </Pressable>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.sandBeige },
  // Contenu centré verticalement : pas de grand vide au-dessus du bouton.
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8, gap: 12 },
  hero: { gap: 10 },
  languageRow: {
    flexDirection: 'row',
    alignSelf: 'center',
    padding: 4,
    borderRadius: 999,
    backgroundColor: `${COLORS.deepGreen}10`,
  },
  languageButton: { paddingVertical: 6, paddingHorizontal: 20, borderRadius: 999 },
  languageButtonActive: { backgroundColor: COLORS.deepGreen },
  languageButtonText: { fontSize: 15, fontWeight: '700', color: COLORS.deepGreen },
  languageButtonTextActive: { color: '#FFF9F1' },
  brandBlock: { alignItems: 'center', gap: 4 },
  logo: { width: 72, height: 72 },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.deepGreen,
    letterSpacing: 3,
    textAlign: 'center',
  },
  subtitle: { fontSize: 15, lineHeight: 21, color: COLORS.cacaoBrown, textAlign: 'center', maxWidth: 340 },
  valuesRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  valueBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  valueText: { fontSize: 13, fontWeight: '700' },
  consentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: `${COLORS.deepGreen}1A`,
  },
  cardText: { fontSize: 14, lineHeight: 20, color: COLORS.cacaoBrown },
  legalInlineLink: { color: COLORS.deepGreen, fontWeight: '700', textDecorationLine: 'underline' },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 14 },
  checkboxRowActive: { backgroundColor: `${COLORS.deepGreen}12` },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: `${COLORS.cacaoBrown}66`,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxChecked: { borderColor: COLORS.deepGreen, backgroundColor: COLORS.deepGreen },
  checkboxText: { flex: 1, fontSize: 14, fontWeight: '600', lineHeight: 20, color: COLORS.deepGreen },
  disclaimerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 4, paddingTop: 2 },
  disclaimerIcon: { marginTop: 3 },
  disclaimerText: { flex: 1, fontSize: 13, lineHeight: 19, color: COLORS.cacaoBrown, opacity: 0.85 },
  footer: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 12 },
  primaryButton: {
    borderRadius: 24,
    backgroundColor: COLORS.deepGreen,
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  primaryButtonDisabled: { backgroundColor: `${COLORS.cacaoBrown}30` },
  primaryButtonText: { color: '#FFF9F1', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  primaryButtonTextDisabled: { color: `${COLORS.cacaoBrown}99` },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
