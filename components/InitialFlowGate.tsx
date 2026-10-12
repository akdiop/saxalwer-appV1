import { useRouter, useSegments } from 'expo-router';
import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { LEGAL_ROUTES } from '../data/legalContent';
import {
  isConsentCurrent,
  loadConsentRecord,
  saveConsentRecord,
  type ConsentRecord,
  type ConsentScope,
} from '../utils/consentRecord';
import WelcomeScreen from './WelcomeScreen';

export default function InitialFlowGate({ children }: { children: React.ReactNode }) {
  const { isLoaded, hasConsented, hasSeenWelcome, isOnboarded, setConsent, setHasSeenWelcome } = useApp();
  const router = useRouter();
  const segments = useSegments();
  const isOnOnboardingRoute = segments[0] === 'onboarding';
  // Les pages légales restent accessibles depuis l'onboarding (une fois le
  // consentement donné) sans être renvoyées vers /onboarding/age. Avant le
  // consentement en revanche, ces liens pointent vers le site public
  // (WelcomeScreen ouvre canonicalUrl via Linking) : tant que hasConsented
  // est faux, ce garde doit continuer à n'afficher que WelcomeScreen, y
  // compris pour un accès direct/deep-link à /cgu ou /confidentialite.
  const isOnLegalRoute = LEGAL_ROUTES.includes(`/${segments.join('/')}` as (typeof LEGAL_ROUTES)[number]);

  // Trace datée et versionnée des accords. undefined : lecture en cours.
  const [consentRecord, setConsentRecord] = React.useState<ConsentRecord | null | undefined>(undefined);
  React.useEffect(() => {
    let active = true;
    loadConsentRecord().then((record) => {
      if (active) setConsentRecord(record);
    });
    return () => {
      active = false;
    };
  }, []);

  const enterApp = async (scopes: ConsentScope[]) => {
    setConsentRecord(await saveConsentRecord(scopes));
    setConsent(true);
    setHasSeenWelcome();
    // Une utilisatrice déjà installée qui confirme une nouvelle version de la
    // notice reste où elle était ; seul le premier lancement passe par l'accueil.
    if (!isOnboarded) {
      router.replace('/onboarding/age');
    }
  };

  // Le profilage minimal (âge, objectifs...) doit se faire au premier
  // lancement, une fois le consentement + l'écran de bienvenue passés.
  // "Refaire l'onboarding" depuis SamaWér (components/MonEspace.tsx) navigue
  // directement vers /onboarding/age sans repasser par ici, et isOnboarded
  // reste vrai pendant ce parcours donc cet effet ne s'y déclenche pas.
  React.useEffect(() => {
    if (isLoaded && hasConsented && hasSeenWelcome && !isOnboarded && !isOnOnboardingRoute && !isOnLegalRoute) {
      router.replace('/onboarding/age');
    }
  }, [isLoaded, hasConsented, hasSeenWelcome, isOnboarded, isOnOnboardingRoute, isOnLegalRoute, router]);

  if (!isLoaded || consentRecord === undefined) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Text style={styles.brand}>SaxalWér</Text>
          <Text style={styles.text}>Préparation de ton espace.</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!hasConsented || !hasSeenWelcome || !isConsentCurrent(consentRecord)) {
    return <WelcomeScreen onEnter={enterApp} />;
  }

  if (!isOnboarded && !isOnOnboardingRoute && !isOnLegalRoute) {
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
  brand: { color: colors.deepGreen, fontSize: 28, fontWeight: '700' },
  text: { color: colors.cocoa, fontSize: 15, lineHeight: 23 },
});
