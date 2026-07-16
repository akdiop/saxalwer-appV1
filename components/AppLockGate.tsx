import { Feather } from '@expo/vector-icons';
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/appcontext';
import { SaxalwerLogo } from './SaxalwerLogo';

const COLORS = {
  beige: '#F5F1E6',
  deepGreen: '#1A3C34',
  cocoa: '#4A2F27',
  terracotta: '#A65D40',
  white: '#FFFFFF',
  border: 'rgba(74,47,39,0.14)',
};

/**
 * Bloque tout accès à l'app tant que le code de verrouillage configuré dans
 * le profil n'a pas été saisi. Rendu au-dessus de tout dans rootlayout.tsx ;
 * `appLockReady` évite un flash de contenu déverrouillé pendant la lecture
 * du code persisté au démarrage.
 */
export default function AppLockGate() {
  const { appLockReady, appLockEnabled, isAppLocked, unlockApp, language } = useApp();
  const wo = language === 'wo';

  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState('');
  const [checking, setChecking] = React.useState(false);

  if (!appLockReady || !appLockEnabled || !isAppLocked) {
    return null;
  }

  const handleUnlock = async () => {
    if (code.trim().length !== 4 || checking) return;
    setChecking(true);
    const success = await unlockApp(code);
    setChecking(false);

    if (!success) {
      setCode('');
      setError(wo ? 'Code bi baaxul.' : 'Code incorrect.');
      return;
    }

    setCode('');
    setError('');
  };

  return (
    <View style={styles.overlay}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <View style={styles.content}>
            <View style={styles.logoWrap}>
              <SaxalwerLogo size={48} />
            </View>

            <View style={styles.iconWrap}>
              <Feather name="lock" size={22} color={COLORS.deepGreen} />
            </View>

            <Text style={styles.title}>{wo ? 'App bi sarru na' : "L'application est verrouillée"}</Text>
            <Text style={styles.subtitle}>
              {wo
                ? 'Bindal sa code bu nëbbu ngir ubbi.'
                : 'Entre ton code secret pour continuer.'}
            </Text>

            <TextInput
              autoFocus
              keyboardType="number-pad"
              maxLength={4}
              onChangeText={(value) => {
                setCode(value.replace(/[^0-9]/g, ''));
                if (error) setError('');
              }}
              onSubmitEditing={() => void handleUnlock()}
              placeholder="0000"
              placeholderTextColor="rgba(74,47,39,0.35)"
              secureTextEntry
              selectTextOnFocus
              style={styles.input}
              textContentType="oneTimeCode"
              value={code}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable
              onPress={() => void handleUnlock()}
              disabled={code.trim().length !== 4 || checking}
              style={({ pressed }) => [
                styles.unlockButton,
                (code.trim().length !== 4 || checking) && styles.unlockButtonDisabled,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Ubbi' : 'Déverrouiller'}
            >
              <Text style={styles.unlockButtonText}>{wo ? 'Ubbi' : 'Déverrouiller'}</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    backgroundColor: COLORS.beige,
  },
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  logoWrap: {
    marginBottom: 18,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#E8F0EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    color: COLORS.cocoa,
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    color: COLORS.cocoa,
    opacity: 0.72,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 22,
  },
  input: {
    width: '100%',
    maxWidth: 260,
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D7C9B8',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    fontSize: 20,
    letterSpacing: 8,
    textAlign: 'center',
    color: COLORS.cocoa,
    fontWeight: '700',
  },
  error: {
    marginTop: 10,
    color: '#8F3529',
    fontSize: 13,
    fontWeight: '600',
  },
  unlockButton: {
    marginTop: 20,
    width: '100%',
    maxWidth: 260,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.deepGreen,
  },
  unlockButtonDisabled: {
    backgroundColor: 'rgba(26,60,52,0.36)',
  },
  unlockButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.85,
  },
});
