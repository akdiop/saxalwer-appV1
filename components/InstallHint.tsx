/**
 * Version web sur téléphone : invite à ajouter SaxalWér à l'écran d'accueil.
 * Ouverte depuis l'icône, l'app s'affiche en plein écran, sans les barres du
 * navigateur (voir public/index.html). Masquée une fois installée ou fermée.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';

const DISMISS_KEY = 'saxalwer_install_hint_dismissed';

type MobileOs = 'ios' | 'android' | null;

const detectMobileOs = (): MobileOs => {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') return null;
  const ua = navigator.userAgent || '';
  // iPadOS se présente comme un Mac : on le reconnaît à l'écran tactile.
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return null;
};

const isStandalone = (): boolean => {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  try {
    return nav.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  } catch {
    return false;
  }
};

const readDismissed = (): boolean => {
  try {
    return window.localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
};

export default function InstallHint({ wo }: { wo: boolean }) {
  const [os] = React.useState<MobileOs>(detectMobileOs);
  const [visible, setVisible] = React.useState(() => os !== null && !isStandalone() && !readDismissed());

  if (!visible || !os) return null;

  const dismiss = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Navigation privée : la carte reviendra à la prochaine visite.
    }
    setVisible(false);
  };

  const steps =
    os === 'ios'
      ? wo
        ? 'Ci Safari, bësal « Partager » (kaare bi ak fett bi), door nga bësal « Sur l’écran d’accueil ».'
        : 'Dans Safari, touche « Partager » (le carré avec la flèche), puis « Sur l’écran d’accueil ».'
      : wo
        ? 'Ci Chrome, bësal ⋮ ci kaw, door nga bësal « Ajouter à l’écran d’accueil ».'
        : 'Dans Chrome, touche ⋮ en haut, puis « Ajouter à l’écran d’accueil ».';

  return (
    <View style={styles.card}>
      <View style={styles.icon}>
        <MaterialCommunityIcons name="cellphone-arrow-down" size={22} color={colors.deepGreen} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>
          {wo ? 'Dugal SaxalWér ci sa telefon' : 'Installe SaxalWér sur ton téléphone'}
        </Text>
        <Text style={styles.text}>
          {steps}{' '}
          {wo
            ? 'Dina ubbiku ni ab app, ci ekraan bi yépp.'
            : 'Elle s’ouvrira comme une application, en plein écran.'}
        </Text>
      </View>
      <Pressable
        onPress={dismiss}
        style={styles.close}
        accessibilityRole="button"
        accessibilityLabel={wo ? 'Tëj' : 'Fermer'}
        hitSlop={8}
      >
        <MaterialCommunityIcons name="close" size={18} color={colors.cocoa} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    padding: 18,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.10)',
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(26,60,52,0.08)',
  },
  body: { flex: 1, gap: 6 },
  title: { color: colors.deepGreen, fontSize: 16, fontWeight: '700', lineHeight: 22 },
  text: { color: colors.cocoa, fontSize: 15, lineHeight: 22 },
  close: { padding: 4 },
});
