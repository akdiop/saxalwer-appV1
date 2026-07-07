import AsyncStorage from '@react-native-async-storage/async-storage';
import React from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import Onboarding from './Onboarding';

const INITIAL_FLOW_KEY = 'saxalwer_initial_flow_completed_v1';

type Step = 'loading' | 'consent' | 'onboarding' | 'ready';

export default function InitialFlowGate({ children }: { children: React.ReactNode }) {
  const { setConsent, completeOnboarding, completeTutorial, setHasSeenWelcome } = useApp();
  const [step, setStep] = React.useState<Step>('loading');

  React.useEffect(() => {
    let active = true;

    AsyncStorage.getItem(INITIAL_FLOW_KEY)
      .then((completed) => {
        if (active) {
          setStep(completed === 'true' ? 'ready' : 'consent');
        }
      })
      .catch(() => {
        if (active) {
          setStep('consent');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const acceptConsent = () => {
    setConsent(true);
    setStep('onboarding');
  };

  const finishOnboarding = async () => {
    setConsent(true);
    completeOnboarding();
    completeTutorial();
    setHasSeenWelcome();
    await AsyncStorage.setItem(INITIAL_FLOW_KEY, 'true');
    setStep('ready');
  };

  if (step === 'loading') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Text style={styles.brand}>SaxalWér</Text>
          <Text style={styles.text}>Préparation de ton espace.</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (step === 'consent') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.title}>Consentement</Text>
          <Text style={styles.text}>
            SaxalWér est un espace d’information et d’orientation. L’application ne remplace pas une consultation médicale. Les informations saisies servent uniquement à personnaliser ton parcours.
          </Text>
          <Pressable onPress={acceptConsent} style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
            <Text style={styles.buttonText}>J’ai compris et je continue</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (step === 'onboarding') {
    return <Onboarding onFinish={finishOnboarding} />;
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
