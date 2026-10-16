import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { consumeMenuOrigin, smartBackTarget } from '../utils/navHistory';

type Props = {
  /** Par défaut : retour à l'écran précédent. */
  onPress?: () => void;
  /** Sur un en-tête foncé (Assistant…), cercle clair translucide. */
  variant?: 'default' | 'onDark';
  style?: StyleProp<ViewStyle>;
};

/**
 * Retour par défaut : écran ouvert depuis le menu → le menu ; écran d'un
 * onglet → page précédente du même onglet, sinon l'accueil ; sinon l'écran
 * précédent. À utiliser aussi par les retours personnalisés (étapes d'un
 * questionnaire…) quand ils quittent l'écran.
 */
export function useLeaveScreen() {
  const router = useRouter();
  const pathname = usePathname();
  return () => {
    if (consumeMenuOrigin(pathname)) {
      router.replace('/?menu=1' as never);
      return;
    }
    const target = smartBackTarget(pathname);
    if (target) router.replace(target as never);
    else if (router.canGoBack()) router.back();
    else router.replace('/' as never);
  };
}

// Bouton retour unique de l'application : rond vert foncé, flèche blanche
// (modèle : Espace de discussion).
export default function BackButton({ onPress, variant = 'default', style }: Props) {
  const { language } = useApp();
  const label = language === 'wo' ? 'Dellu' : 'Retour';

  const leaveScreen = useLeaveScreen();
  const handlePress = () => {
    if (onPress) onPress();
    else leaveScreen();
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        variant === 'onDark' && styles.onDark,
        pressed && styles.pressed,
        style,
      ]}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
    >
      <Ionicons name="chevron-back" size={22} color={colors.beige} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.deepGreen,
  },
  onDark: {
    backgroundColor: 'rgba(245,241,230,0.16)',
  },
  pressed: {
    opacity: 0.8,
  },
});
