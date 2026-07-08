import { useRouter, useSegments } from 'expo-router';
import React from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import Onboarding from './Onboarding';

export default function InitialFlowGate({ children }: { children: React.ReactNode }) {
  const { isLoaded, hasConsented, hasSeenWelcome, isOnboarded, setConsent, setHasSeenWelcome } = useApp();
  const router = useRouter();
  const segments = useSegments();
  const isOnOnboardingRoute = segments[0] === 'onboarding';

  const acceptConsent = () => setConsent(true);

  const finishWelcome = () => {
    setHasSeenWelcome();
    router.replace('/onboarding/age');
  };

  // Le profilage minimal (âge, objectifs...) doit se faire au premier
  // lancement, une fois le consentement + l'écran de bienvenue passés.
  // "Refaire l'onboarding" depuis le profil (app/profil.tsx) navigue
  // directement vers /onboarding/age sans repasser par ici, et isOnboarded
  // reste vrai pendant ce parcours donc cet effet ne s'y déclenche pas.
  React.useEffect(() => {
    if (isLoaded && hasConsented && hasSeenWelcome && !isOnboarded && !isOnOnboardingRoute) {
      router.replace('/onboarding/age');
    }
  }, [isLoaded, hasConsented, hasSeenWelcome, isOnboarded, isOnOnboardingRoute, router]);

  if (!isLoaded) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Text style={styles.brand}>SaxalWér</Text>
          <Text style={styles.text}>Préparation de ton espace.</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!hasConsented) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.title}>Consentement</Text>
          <Text style={styles.text}>
            SaxalWér est un espace d’information et d’orientation. L’application ne remplace pas une consultation médicale. Les informations saisies servent uniquement à personnaliser ton parcours.
          </Text>
          <Text style={styles.legalLinks}>
            En continuant, tu acceptes nos{' '}
            <Text style={styles.legalLink} onPress={() => router.push('/cgu' as never)}>
              conditions d’utilisation
            </Text>{' '}
            et notre{' '}
            <Text style={styles.legalLink} onPress={() => router.push('/confidentialite' as never)}>
              politique de confidentialité
            </Text>
            .
          </Text>
          <Pressable onPress={acceptConsent} style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
            <Text style={styles.buttonText}>J’ai compris et je continue</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!hasSeenWelcome) {
    return <Onboarding onFinish={finishWelcome} />;
  }

  if (!isOnboarded && !isOnOnboardingRoute) {
    // Le useEffect ci-dessus redirige vers /onboarding/age ; on évite un
    // flash de contenu non personnalisé pendant la navigation.
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Text style={styles.brand}>SaxalWér</Text>
        </View>
      </SafeAreaView>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.beige },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  container: { flex: 1, justifyContent: 'center', padding: 24, gap: 18 },
  brand: { color: colors.deepGreen, fontSize: 28, fontWeight: '700' },
  title: { color: colors.deepGreen, fontSize: 28, fontWeight: '700' },
  text: { color: colors.cocoa, fontSize: 15, lineHeight: 23 },
  legalLinks: { color: colors.cocoa, fontSize: 13, lineHeight: 20, opacity: 0.8 },
  legalLink: { color: colors.deepGreen, fontWeight: '700', textDecorationLine: 'underline' },
  button: {
    backgroundColor: colors.deepGreen,
    borderRadius: 999,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  buttonPressed: { transform: [{ scale: 0.98 }] },
  buttonText: { color: colors.beige, fontSize: 15, fontWeight: '700' },
});
