import { Feather } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useApp } from '../context/appcontext';

const COLORS = {
  beige: '#F5F1E6',
  deepGreen: '#1A3C34',
  cocoa: '#4A2F27',
  terracotta: '#A65D40',
  border: '#E8DCCB',
  white: '#FFFFFF',
};

export default function AppLockGate({ children }: { children: React.ReactNode }) {
  const {
    appLockEnabled,
    appLockReady,
    isAppLocked,
    unlockApp,
    appLockRetryAt,
    unlockAppWithBiometrics,
    biometricUnlockEnabled,
    language,
  } = useApp();
  const wo = language === 'wo';

  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [biometricAvailable, setBiometricAvailable] = React.useState(false);

  const locked = appLockEnabled && isAppLocked;

  // Après 5 codes faux, attente imposée (utils/lockCode.ts) : compte à rebours.
  const [now, setNow] = React.useState(() => Date.now());
  const throttled = appLockRetryAt !== null && appLockRetryAt > now;
  React.useEffect(() => {
    if (!locked || appLockRetryAt === null || appLockRetryAt <= Date.now()) return;
    setNow(Date.now());
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      // Attente terminée : on arrête le compte à rebours.
      if (current >= appLockRetryAt) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [locked, appLockRetryAt]);
  const waitSeconds = throttled ? Math.ceil((appLockRetryAt - now) / 1000) : 0;

  React.useEffect(() => {
    if (!locked || !biometricUnlockEnabled) {
      setBiometricAvailable(false);
      return;
    }

    let active = true;
    (async () => {
      try {
        const [hasHardware, isEnrolled] = await Promise.all([
          LocalAuthentication.hasHardwareAsync(),
          LocalAuthentication.isEnrolledAsync(),
        ]);
        if (active) {
          setBiometricAvailable(hasHardware && isEnrolled);
        }
      } catch {
        if (active) setBiometricAvailable(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [locked, biometricUnlockEnabled]);

  const attemptBiometric = React.useCallback(async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: wo ? 'Wone sa bopp ngir ubbi SaxalWér' : "Confirme ton identité pour ouvrir SaxalWér",
        cancelLabel: wo ? 'Bàyyi' : 'Annuler',
        disableDeviceFallback: false,
      });
      if (result.success) {
        unlockAppWithBiometrics();
      }
    } catch {
      // L'utilisatrice peut toujours se rabattre sur son code.
    }
  }, [unlockAppWithBiometrics, wo]);

  // Propose Face ID / empreinte automatiquement à l'ouverture, sans attendre un tap.
  React.useEffect(() => {
    if (locked && biometricAvailable) {
      void attemptBiometric();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked, biometricAvailable]);

  if (!appLockReady) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <ActivityIndicator color={COLORS.deepGreen} />
        </View>
      </SafeAreaView>
    );
  }

  if (!locked) {
    return <>{children}</>;
  }

  const handleVerify = async () => {
    if (code.trim().length !== 4 || busy || throttled) return;
    setBusy(true);
    const success = await unlockApp(code.trim());
    setBusy(false);

    if (success) {
      setCode('');
      setError('');
    } else {
      setCode('');
      setError(wo ? 'Code bi baaxul.' : 'Code incorrect.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.centered}>
        <View style={styles.iconWrap}>
          <Feather name="lock" size={26} color={COLORS.deepGreen} />
        </View>
        <Text style={styles.title}>{wo ? 'SaxalWér nëbbu na' : 'SaxalWér est verrouillé'}</Text>
        <Text style={styles.subtitle}>
          {wo ? 'Dugal sa code bu 4 chiffres ngir ubbi.' : 'Entre ton code à 4 chiffres pour continuer.'}
        </Text>

        <TextInput
          autoFocus
          keyboardType="number-pad"
          maxLength={4}
          onChangeText={(value) => {
            setCode(value.replace(/[^0-9]/g, ''));
            if (error) setError('');
          }}
          onSubmitEditing={() => void handleVerify()}
          placeholder="0000"
          placeholderTextColor="rgba(74,47,39,0.35)"
          secureTextEntry
          selectTextOnFocus
          style={styles.input}
          textContentType="oneTimeCode"
          value={code}
        />

        {throttled ? (
          <Text style={styles.error}>
            {wo
              ? `Jéem yi bari nañu. Jéemaatal ci ${waitSeconds} s.`
              : `Trop d'essais. Réessaie dans ${waitSeconds} s.`}
          </Text>
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : null}

        <Pressable
          onPress={() => void handleVerify()}
          disabled={code.trim().length !== 4 || busy || throttled}
          style={[styles.unlockButton, (code.trim().length !== 4 || busy || throttled) && styles.unlockButtonDisabled]}
        >
          <Text style={styles.unlockButtonText}>{busy ? '...' : wo ? 'Ubbi' : 'Déverrouiller'}</Text>
        </Pressable>

        {biometricAvailable ? (
          <Pressable onPress={() => void attemptBiometric()} style={styles.biometricButton}>
            <Feather name={Platform.OS === 'ios' ? 'smile' : 'fingerprint' as never} size={16} color={COLORS.deepGreen} />
            <Text style={styles.biometricButtonText}>
              {wo ? 'Jëfandikoo Face ID / empreinte' : 'Utiliser Face ID / empreinte'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.beige },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 8 },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(26,60,52,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.cocoa, textAlign: 'center' },
  subtitle: { fontSize: 13, color: 'rgba(74,47,39,0.72)', textAlign: 'center', marginBottom: 18 },
  input: {
    width: 160,
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    fontSize: 20,
    letterSpacing: 8,
    textAlign: 'center',
    color: COLORS.cocoa,
    fontWeight: '700',
  },
  error: { marginTop: 10, color: '#8F3529', fontSize: 13, fontWeight: '600' },
  unlockButton: {
    marginTop: 18,
    minWidth: 200,
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.deepGreen,
  },
  unlockButtonDisabled: { opacity: 0.5 },
  unlockButtonText: { color: COLORS.white, fontSize: 15, fontWeight: '800' },
  biometricButton: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  biometricButtonText: { color: COLORS.deepGreen, fontSize: 13, fontWeight: '700' },
});
