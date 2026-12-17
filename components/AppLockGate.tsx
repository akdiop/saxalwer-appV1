import { Feather } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import SafeAreaView from './SafeAreaView';

import { useActionTracking } from '../context/ActionTrackingContext';
import { useApp } from '../context/appcontext';
import PinPad from './PinPad';
import { SwButton } from './ui/SamaWer';

const COLORS = {
  beige: '#F5F1E6',
  deepGreen: '#1A3C34',
  cocoa: '#4A2F27',
  terracotta: '#A65D40',
  border: '#E8DCCB',
  white: '#FFFFFF',
  danger: '#8F3529',
};

// Trousseau toujours illisible après ce nombre de « Réessayer » : sortie de
// secours (effacement complet, double confirmation).
export const WIPE_OFFER_AFTER_FAILURES = 3;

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
    appLockUnreadable,
    retryAppLockLoad,
    resetAppState,
  } = useApp();
  const { clearHistory } = useActionTracking();
  const wo = language === 'wo';

  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [biometricAvailable, setBiometricAvailable] = React.useState(false);
  const [retrying, setRetrying] = React.useState(false);
  const [failedRetries, setFailedRetries] = React.useState(0);
  // Sortie de secours : 'idle' → 1re confirmation → 2de confirmation.
  const [wipeStep, setWipeStep] = React.useState<'idle' | 'confirm' | 'final'>('idle');
  const [wiping, setWiping] = React.useState(false);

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
    // Code illisible : on ne sait pas si un code existe, pas de raccourci.
    if (!locked || !biometricUnlockEnabled || appLockUnreadable) {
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
  }, [locked, biometricUnlockEnabled, appLockUnreadable]);

  const attemptBiometric = React.useCallback(async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: wo ? 'Wóoral ki nga doon ngir ubbi SaxalWér' : "Confirme ton identité pour ouvrir SaxalWér",
        cancelLabel: wo ? 'Neenal' : 'Annuler',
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

  // Lecture du code en échec (trousseau indisponible…) alors qu'un code
  // existe (ou qu'on ne sait pas) : l'app reste verrouillée, avec un nouvel
  // essai possible. Après plusieurs échecs, sortie de secours : tout effacer
  // et recommencer, après une double confirmation explicite.
  if (appLockUnreadable) {
    const handleRetry = async () => {
      if (retrying || wiping) return;
      setRetrying(true);
      setError('');
      const ok = await retryAppLockLoad();
      setRetrying(false);
      if (!ok) {
        setFailedRetries((count) => count + 1);
        // Wolof à valider.
        setError(wo ? 'Mënul a jàng ba léegi. Jéemaatal ci kanam.' : 'Toujours illisible. Réessaie dans un instant.');
      }
    };

    const handleWipe = async () => {
      if (wiping) return;
      setWiping(true);
      setError('');
      try {
        clearHistory();
        const complete = await resetAppState();
        if (!complete) {
          // Trousseau encore indisponible : des données protégées restent.
          // L'app reste verrouillée sur cet écran, avec un nouvel essai.
          throw new Error('Secure storage erase incomplete');
        }
        setWipeStep('idle');
        setFailedRetries(0);
      } catch (wipeError) {
        console.error('Failed to erase data from lock screen', wipeError);
        setError(
          wo
            ? // Wolof à valider.
              'Mënuma far lépp léegi. Jéemaatal.'
            : "L'effacement n'a pas abouti. Réessaie."
        );
      } finally {
        setWiping(false);
      }
    };

    const wipeOffered = failedRetries >= WIPE_OFFER_AFTER_FAILURES;

    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <View style={styles.iconWrap}>
            <Feather name="lock" size={26} color={COLORS.deepGreen} />
          </View>
          <Text style={styles.title}>{wo ? 'SaxalWér nëbbu na' : 'SaxalWér est verrouillé'}</Text>
          {wipeStep === 'idle' ? (
            <>
              <Text style={styles.subtitle}>
                {wo
                  ? // Wolof à valider.
                    'Mënuma jàng sa code léegi. Say xibaar ñu ngi ci sa telefon. Jéemaatal.'
                  : "Impossible de lire ton code pour le moment. Tes données restent sur ton téléphone. Réessaie."}
              </Text>
              <SwButton
                label={wo ? 'Jéemaat' : 'Réessayer'}
                onPress={() => void handleRetry()}
                style={styles.retryButton}
              />
              {wipeOffered ? (
                <Pressable
                  onPress={() => setWipeStep('confirm')}
                  disabled={retrying}
                  style={styles.linkButton}
                  accessibilityRole="button"
                  accessibilityLabel={
                    wo
                      ? // Wolof à valider.
                        'Far samay xibaar te tàmbaliwaat'
                      : 'Effacer mes données et recommencer'
                  }
                  accessibilityHint={
                    wo
                      ? // Wolof à valider.
                        'Dina la laaj nga wóor ko ñaari yoon'
                      : 'Une double confirmation te sera demandée'
                  }
                >
                  <Text style={styles.linkButtonText}>
                    {wo
                      ? // Wolof à valider.
                        'Far samay xibaar te tàmbaliwaat'
                      : 'Effacer mes données et recommencer'}
                  </Text>
                </Pressable>
              ) : null}
            </>
          ) : (
            <>
              <Text style={styles.subtitle} accessibilityLiveRegion="polite">
                {wipeStep === 'confirm'
                  ? wo
                    ? // Wolof à valider.
                      'Loolu dina far say xibaar yépp ci telefon bii (profil, toppatoo, téere-bés, ndajeem, waxtaan) ak sa code. Duñu ko mën a delloo.'
                    : 'Cela effacera toutes tes données sur ce téléphone (profil, suivis, journal, rendez-vous, conversations) ainsi que ton code. Elles ne pourront pas être récupérées.'
                  : wo
                    ? // Wolof à valider.
                      'Ndax wóor na la ? Lépp dina far ba fàww.'
                    : 'Es-tu vraiment sûre ? Tout sera effacé définitivement.'}
              </Text>
              <Pressable
                onPress={() => (wipeStep === 'confirm' ? setWipeStep('final') : void handleWipe())}
                disabled={wiping}
                style={styles.dangerButton}
                accessibilityRole="button"
                accessibilityState={{ disabled: wiping, busy: wiping }}
                accessibilityLabel={
                  wipeStep === 'confirm'
                    ? wo
                      ? // Wolof à valider.
                        'Waaw, far samay xibaar'
                      : 'Oui, effacer mes données'
                    : wo
                      ? // Wolof à valider.
                        'Far lépp ba fàww'
                      : 'Effacer définitivement'
                }
              >
                <Text style={styles.dangerButtonText}>
                  {wipeStep === 'confirm'
                    ? wo
                      ? 'Waaw, far samay xibaar'
                      : 'Oui, effacer mes données'
                    : wo
                      ? 'Far lépp ba fàww'
                      : 'Effacer définitivement'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setWipeStep('idle')}
                disabled={wiping}
                style={styles.linkButton}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Neenal' : 'Annuler'}
              >
                <Text style={styles.linkButtonText}>{wo ? 'Neenal' : 'Annuler'}</Text>
              </Pressable>
            </>
          )}
          <View style={styles.messageSlot}>
            {retrying || wiping ? (
              <ActivityIndicator color={COLORS.deepGreen} />
            ) : error ? (
              <Text style={styles.error} accessibilityLiveRegion="polite">
                {error}
              </Text>
            ) : null}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const handleVerify = async (value: string) => {
    if (value.length !== 4 || busy || throttled) return;
    setBusy(true);
    const success = await unlockApp(value);
    setBusy(false);

    if (success) {
      setCode('');
      setError('');
    } else {
      setCode('');
      setError(wo ? 'Code bi jubul.' : 'Code incorrect.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.centered}>
        <View style={styles.iconWrap}>
          <Feather name="lock" size={26} color={COLORS.deepGreen} />
        </View>
        <Text style={styles.title}>{wo ? 'SaxalWér dañu ko tëj' : 'SaxalWér est verrouillé'}</Text>
        <Text style={styles.subtitle}>
          {wo ? 'Bindal sa code bu 4 siifar ngir wéy.' : 'Entre ton code à 4 chiffres pour continuer.'}
        </Text>

        <PinPad
          value={code}
          onChange={(value) => {
            setCode(value);
            if (error) setError('');
          }}
          onComplete={(value) => void handleVerify(value)}
          disabled={busy || throttled}
          leftKey={
            biometricAvailable
              ? {
                  icon: Platform.OS === 'ios' ? 'smile' : 'unlock',
                  label: wo ? 'Jëfandikoo Face ID / sa baaraam' : 'Utiliser Face ID / empreinte',
                  onPress: () => void attemptBiometric(),
                }
              : undefined
          }
          wo={wo}
        />

        <View style={styles.messageSlot}>
          {throttled ? (
            <Text style={styles.error}>
              {wo
                ? `Jéem yi bari nañu. Jéemaatal ci ${waitSeconds} s.`
                : `Trop d'essais. Réessaie dans ${waitSeconds} s.`}
            </Text>
          ) : error ? (
            <Text style={styles.error}>{error}</Text>
          ) : busy ? (
            <ActivityIndicator color={COLORS.deepGreen} />
          ) : null}
        </View>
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
  title: { fontSize: 21, fontWeight: '800', color: COLORS.cocoa, textAlign: 'center' },
  subtitle: { fontSize: 16, lineHeight: 23, color: 'rgba(74,47,39,0.8)', textAlign: 'center', marginBottom: 28 },
  messageSlot: { minHeight: 28, marginTop: 12, alignItems: 'center', justifyContent: 'center' },
  retryButton: { alignSelf: 'center' },
  linkButton: { minHeight: 44, marginTop: 12, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  linkButtonText: { color: COLORS.cocoa, fontSize: 15, fontWeight: '600', textDecorationLine: 'underline', textAlign: 'center' },
  dangerButton: {
    minHeight: 48,
    paddingHorizontal: 22,
    borderRadius: 999,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerButtonText: { color: COLORS.white, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  error: { color: '#8F3529', fontSize: 15, fontWeight: '600', textAlign: 'center' },
});
