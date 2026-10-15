import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useSegments } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '../context/appcontext';
import { BOTTOM_NAV_HEIGHT, shouldHideBottomNav } from './BottomNav';
import { useWebKeyboardOpen } from '../utils/webViewport';

const COLORS = {
  deepGreen: '#1A3C34',
  cocoa: '#4A2F27',
  beige: '#F5F1E6',
  terracotta: '#A65D40',
};

export default function QuickHideOverlay() {
  const segments = useSegments();
  const insets = useSafeAreaInsets();
  const keyboardOpen = useWebKeyboardOpen();
  const {
    isLoaded,
    quickHideActive,
    setQuickHideActive,
    quickHideRequireCode,
    appLockEnabled,
    verifyAppLockCode,
    language,
  } = useApp();

  const [showCodePrompt, setShowCodePrompt] = React.useState(false);
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState('');

  if (!isLoaded || shouldHideBottomNav(segments as string[])) {
    return null;
  }

  const wo = language === 'wo';
  const needsCode = quickHideRequireCode && appLockEnabled;

  const resetPrompt = () => {
    setShowCodePrompt(false);
    setCode('');
    setError('');
  };

  const handlePressReveal = () => {
    if (needsCode) {
      setShowCodePrompt(true);
      return;
    }
    setQuickHideActive(false);
  };

  const handleVerify = async () => {
    if (code.trim().length !== 4) return;
    if (await verifyAppLockCode(code.trim())) {
      setQuickHideActive(false);
      resetPrompt();
    } else {
      setCode('');
      setError(wo ? 'Code bi baaxul.' : 'Code incorrect.');
    }
  };

  return (
    <View style={styles.root} pointerEvents="box-none">
      {quickHideActive ? (
        <View style={styles.overlayFill} pointerEvents="auto">
          <BlurView
            intensity={92}
            tint="light"
            blurMethod="dimezisBlurViewSdk31Plus"
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.scrim} />

          {showCodePrompt ? (
            <View style={styles.promptCard}>
              <View style={styles.promptIconWrap}>
                <Feather name="lock" size={20} color={COLORS.deepGreen} />
              </View>
              <Text style={styles.promptTitle}>
                {wo ? 'Dugal sa code ngir wone' : 'Entre ton code pour révéler'}
              </Text>
              <TextInput
                autoFocus
                keyboardType="number-pad"
                maxLength={4}
                onChangeText={(value) => {
                  setCode(value.replace(/[^0-9]/g, ''));
                  if (error) setError('');
                }}
                onSubmitEditing={handleVerify}
                placeholder="0000"
                placeholderTextColor="rgba(74,47,39,0.35)"
                secureTextEntry
                selectTextOnFocus
                style={styles.promptInput}
                textContentType="oneTimeCode"
                value={code}
              />
              {error ? <Text style={styles.promptError}>{error}</Text> : null}
              <View style={styles.promptActions}>
                <Pressable
                  onPress={resetPrompt}
                  style={({ pressed }) => [styles.promptCancel, pressed && styles.pressed]}
                  accessibilityRole="button"
                >
                  <Text style={styles.promptCancelText}>{wo ? 'Bàyyi' : 'Annuler'}</Text>
                </Pressable>
                <Pressable
                  onPress={handleVerify}
                  disabled={code.trim().length !== 4}
                  style={({ pressed }) => [
                    styles.promptSubmit,
                    code.trim().length !== 4 && styles.promptSubmitDisabled,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                >
                  <Text style={styles.promptSubmitText}>{wo ? 'Wone' : 'Révéler'}</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.hintCard}>
              <Feather name="eye-off" size={16} color={COLORS.cocoa} />
              <Text style={styles.hintText}>
                {wo
                  ? 'Mode discret bu gaaw wéy na. Bësal ci pòs bi ngir wone.'
                  : "Contenu masqué. Appuie sur l'œil pour révéler."}
              </Text>
            </View>
          )}
        </View>
      ) : null}

      {/* Clavier ouvert : le bouton recouvrait la zone de saisie ; il revient dès la fermeture. */}
      {keyboardOpen && !quickHideActive ? null : (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          quickHideActive
            ? wo
              ? 'Wone contenu bi'
              : 'Révéler le contenu'
            : wo
              ? 'Nëbb ci saa si'
              : 'Masquer instantanément'
        }
        onPress={quickHideActive ? handlePressReveal : () => setQuickHideActive(true)}
        style={({ pressed }) => [
          styles.fab,
          // Sur l'Assistant, le bouton remonte au-dessus de la zone de saisie
          // pour ne pas cacher le bouton Envoyer.
          { bottom: BOTTOM_NAV_HEIGHT + insets.bottom + (segments[0] === 'chat' ? 96 : 16) },
          pressed && styles.fabPressed,
        ]}
      >
        <Feather name={quickHideActive ? 'eye-off' : 'eye'} size={22} color="#FFFFFF" />
      </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 90,
  },
  overlayFill: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(245,241,230,0.35)',
  },
  hintCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,253,249,0.92)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(74,47,39,0.1)',
  },
  hintText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.cocoa,
  },
  promptCard: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 20,
    backgroundColor: '#FFFDF9',
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.14)',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 12,
  },
  promptIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8F0EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  promptTitle: {
    color: COLORS.cocoa,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 16,
  },
  promptInput: {
    width: '100%',
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D7C9B8',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    fontSize: 18,
    letterSpacing: 6,
    textAlign: 'center',
    color: COLORS.cocoa,
    fontWeight: '700',
  },
  promptError: {
    marginTop: 10,
    color: '#8F3529',
    fontSize: 13,
    fontWeight: '600',
  },
  promptActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
    width: '100%',
  },
  promptCancel: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(74,47,39,0.2)',
  },
  promptCancelText: {
    color: COLORS.cocoa,
    fontSize: 14,
    fontWeight: '700',
  },
  promptSubmit: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.deepGreen,
  },
  promptSubmitDisabled: {
    backgroundColor: 'rgba(26,60,52,0.36)',
  },
  promptSubmitText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.85,
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 8,
  },
  fabPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.96 }],
  },
});
