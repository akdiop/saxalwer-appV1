import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { usePathname, useSegments } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import BackButton from './BackButton';
import SafeAreaView from './SafeAreaView';
import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { isDiscreetGuarded } from '../utils/discreetRoutes';

// Voile du mode discret sur les écrans sensibles (liste : utils/discreetRoutes).

export default function DiscreteScreenGuard() {
  const segments = useSegments() as string[];
  const pathname = usePathname();
  const { isLoaded, discreteMode, language } = useApp();
  const [revealedPath, setRevealedPath] = React.useState<string | null>(null);
  const wo = language === 'wo';

  if (!isLoaded || !discreteMode || !isDiscreetGuarded(segments) || revealedPath === pathname) {
    return null;
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="auto">
      <BlurView intensity={90} tint="light" style={StyleSheet.absoluteFill} />
      <View style={styles.scrim} />
      <SafeAreaView style={styles.safe}>
        <View style={styles.top}>
          <BackButton />
        </View>
        <View style={styles.center}>
          <View style={styles.icon}>
            <Feather name="eye-off" size={22} color={colors.deepGreen} />
          </View>
          <Text style={styles.title}>{wo ? 'Mode nëbbu dafa dox' : 'Mode discret actif'}</Text>
          <Text style={styles.text}>
            {wo ? 'Li ci xët wii, nëbb nañu ko.' : 'Le contenu de cet écran est masqué.'}
          </Text>
          <Pressable
            onPress={() => setRevealedPath(pathname)}
            style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>{wo ? 'Wone' : 'Afficher'}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(245,241,230,0.94)' },
  safe: { flex: 1 },
  top: { paddingHorizontal: 18, paddingTop: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 10 },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(26,60,52,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 16, fontWeight: '700', color: colors.deepGreen },
  text: { fontSize: 15, color: colors.cocoa, textAlign: 'center' },
  button: {
    marginTop: 6,
    minHeight: 44,
    paddingHorizontal: 22,
    borderRadius: 22,
    backgroundColor: colors.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 15, fontWeight: '700', color: colors.beige },
});
