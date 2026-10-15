import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useApp } from '../context/appcontext';

export default function BackButton() {
  const router = useRouter();
  const { language } = useApp();
  const label = language === 'wo' ? 'Dellu' : 'Précédent';

  return (
    <Pressable
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={styles.arrow}>{'<'}</Text>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 4,
    gap: 4,
  },
  arrow: {
    fontSize: 28,
    lineHeight: 30,
    color: '#4A2F27',
    fontWeight: '300',
  },
  label: {
    fontSize: 15,
    color: '#4A2F27',
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  pressed: {
    opacity: 0.5,
  },
});
