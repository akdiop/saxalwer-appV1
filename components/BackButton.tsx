import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { consumeMenuOrigin, previousPath } from '../utils/navHistory';

type Props = {
  /** Par défaut : retour à l'écran précédent. */
  onPress?: () => void;
  /** Sans écran d'avant : où aller (l'accueil par défaut). */
  fallback?: string;
  /** Sur un en-tête foncé (Assistant…), cercle clair translucide. */
  variant?: 'default' | 'onDark';
  style?: StyleProp<ViewStyle>;
};

/**
 * Retour par défaut : écran ouvert depuis le menu → le menu ; sinon l'écran
 * d'avant (à la même hauteur de page, voir utils/scrollMemory.ts) ; s'il n'y
 * en a pas, l'endroit habituel (`fallback`, l'accueil par défaut). À utiliser
 * aussi par les retours personnalisés (étapes d'un questionnaire…) quand ils
 * quittent l'écran.
 */
export function useLeaveScreen(fallback = '/') {
  const router = useRouter();
  const pathname = usePathname();
  return () => {
    if (consumeMenuOrigin(pathname)) {
      router.replace('/?menu=1' as never);
      return;
    }
    router.replace((previousPath() ?? fallback) as never);
  };
}

// Bouton retour unique de l'application : rond vert foncé, flèche blanche
// (modèle : Espace de discussion).
export default function BackButton({ onPress, fallback, variant = 'default', style }: Props) {
  const { language } = useApp();
  const label = language === 'wo' ? 'Dellu' : 'Retour';

  const leaveScreen = useLeaveScreen(fallback);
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
