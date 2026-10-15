import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';

type Props = {
  /** Par défaut : retour à l'écran précédent. */
  onPress?: () => void;
  /** Sur un en-tête foncé (Assistant…), cercle clair translucide. */
  variant?: 'default' | 'onDark';
  style?: StyleProp<ViewStyle>;
};

// Bouton retour unique de l'application : rond vert foncé, flèche blanche
// (modèle : Espace de discussion).
export default function BackButton({ onPress, variant = 'default', style }: Props) {
  const router = useRouter();
  const { language } = useApp();
  const label = language === 'wo' ? 'Dellu' : 'Retour';

  const handlePress = () => {
    if (onPress) {
      onPress();
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace('/' as never);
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
    width: 40,
    height: 40,
    borderRadius: 20,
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
