import { useRouter, useSegments } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import SafeAreaView from './SafeAreaView';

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
  const { isLoaded, hasConsented, hasSeenWelcome, isOnboarded, setConsent, setHasSeenWelcome, language } = useApp();
  const router = useRouter();
  const segments = useSegments();
  const isOnOnboardingRoute = segments[0] === 'onboarding';
  // Après consentement, les pages légales restent accessibles pendant
  // l'onboarding. Avant, seul WelcomeScreen s'affiche, même par deep link
  // (les liens légaux ouvrent alors le site public).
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

  // Onboarding au premier lancement, après consentement et bienvenue.
  // « Refaire l'onboarding » (MonEspace.tsx) ne passe pas par cet effet.
  React.useEffect(() => {
    if (
      isLoaded &&
      hasConsented &&
      hasSeenWelcome &&
      !isOnboarded &&
      !isOnOnboardingRoute &&
      !isOnLegalRoute &&
      segments[0] !== 'acces-equipe'
    ) {
      router.replace('/onboarding/age');
    }
  }, [isLoaded, hasConsented, hasSeenWelcome, isOnboarded, isOnOnboardingRoute, isOnLegalRoute, segments, router]);

  // L'écran équipe (mode test) ne collecte aucune donnée de santé : il doit
  // rester joignable par son adresse, même avant accueil et onboarding.
  const isOnTeamRoute = segments[0] === 'acces-equipe';

  if (isOnTeamRoute) {
    return <>{children}</>;
  }

  if (!isLoaded || consentRecord === undefined) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Text style={styles.brand}>SaxalWér</Text>
          <Text style={styles.text}>{language === 'wo' ? 'Ñu ngi waajal sa bérab.' : 'Préparation de ton espace.'}</Text>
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
  brand: { color: colors.deepGreen, fontSize: 24, fontWeight: '700' },
  text: { color: colors.cocoa, fontSize: 15, lineHeight: 23 },
});
