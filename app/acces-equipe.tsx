import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import BackButton from '../components/BackButton';
import SafeAreaView from '../components/SafeAreaView';
import { isTestModeOn, signInTestAccount, signOutTestAccount } from '../utils/testMode';

/**
 * Accès réservé à l'équipe : mode test (utils/testMode.ts).
 * Écran volontairement NON référencé (aucun lien, aucun menu) ; un compte
 * qui n'est pas inscrit comme compte de test reçoit le même message qu'un
 * mot de passe faux et repart en anonyme. Textes en français seulement.
 */
const C = {
  beige: '#F5F1E6',
  deepGreen: '#1A3C34',
  cocoa: '#4A2F27',
  terracotta: '#A65D40',
  white: '#FFFFFF',
};

export default function TeamAccessScreen() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [active, setActive] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    isTestModeOn()
      .then((on) => {
        if (mounted) setActive(on);
      })
      .finally(() => {
        if (mounted) setChecking(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const signIn = async () => {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    const result = await signInTestAccount(email, password);
    setPassword('');
    setBusy(false);
    if (result === 'ok') {
      setActive(true);
      return;
    }
    setMessage(
      result === 'unavailable'
        ? 'Connexion impossible pour le moment. Vérifie le réseau et réessaie.'
        : 'Identifiants incorrects.'
    );
  };

  const signOut = async () => {
    if (busy) return;
    setBusy(true);
    await signOutTestAccount();
    setBusy(false);
    setActive(false);
    setEmail('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <BackButton onPress={() => router.replace('/' as never)} />
          <Text style={styles.title} accessibilityRole="header">
            Accès équipe
          </Text>

          {checking ? (
            <ActivityIndicator color={C.deepGreen} />
          ) : active ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Mode test actif</Text>
              <Text style={styles.cardText}>
                Ce que tu fais sur cet appareil est rattaché à ton compte de test : il n’entre pas dans les
                chiffres d’utilisation, et ni le compteur d’usage ni les statistiques Vercel ne reçoivent
                rien. Un badge « Mode test » s’affiche en haut de l’écran.
              </Text>
              <Pressable
                onPress={() => router.replace('/' as never)}
                style={styles.button}
                accessibilityRole="button"
              >
                <Text style={styles.buttonText}>Entrer dans l’app</Text>
              </Pressable>
              <Pressable
                onPress={signOut}
                disabled={busy}
                style={[styles.button, styles.buttonSecondary]}
                accessibilityRole="button"
              >
                <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Quitter le mode test</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.card}>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="E-mail"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="username"
                autoComplete="email"
                style={styles.input}
                accessibilityLabel="E-mail"
              />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Mot de passe"
                secureTextEntry
                textContentType="password"
                autoComplete="password"
                style={styles.input}
                accessibilityLabel="Mot de passe"
                onSubmitEditing={signIn}
              />
              {message ? (
                <Text style={styles.error} accessibilityLiveRegion="polite">
                  {message}
                </Text>
              ) : null}
              <Pressable onPress={signIn} disabled={busy} style={styles.button} accessibilityRole="button">
                {busy ? <ActivityIndicator color={C.white} /> : <Text style={styles.buttonText}>Se connecter</Text>}
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.beige },
  flex: { flex: 1 },
  content: { padding: 16, gap: 16 },
  title: { fontSize: 22, fontWeight: '700', color: C.cocoa },
  card: { backgroundColor: C.white, borderRadius: 14, padding: 16, gap: 12 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: C.deepGreen },
  cardText: { fontSize: 15, lineHeight: 21, color: C.cocoa },
  input: {
    borderWidth: 1,
    borderColor: '#D9CFBE',
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 48,
    fontSize: 16,
    color: C.cocoa,
  },
  error: { color: C.terracotta, fontSize: 14 },
  button: {
    backgroundColor: C.deepGreen,
    borderRadius: 10,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSecondary: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: C.deepGreen },
  buttonText: { color: C.white, fontSize: 16, fontWeight: '700' },
  buttonTextSecondary: { color: C.deepGreen },
});
