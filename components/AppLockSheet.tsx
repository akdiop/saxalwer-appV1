import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';

type Props = {
  open: boolean;
  onClose: () => void;
  wo: boolean;
};

// Feuille de réglage du code d'ouverture (activer, retirer, verrouiller
// maintenant). Sortie du profil pour être ouverte depuis les Paramètres.
export default function AppLockSheet({ open, onClose, wo }: Props) {
  const { appLockEnabled, setAppLockCode, disableAppLock, lockApp } = useApp();
  const [lockCode, setLockCode] = useState('');
  const [lockConfirmCode, setLockConfirmCode] = useState('');
  const [lockError, setLockError] = useState('');
  const [lockBusy, setLockBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setLockCode('');
      setLockConfirmCode('');
      setLockError('');
    }
  }, [open]);

  const close = () => {
    if (lockBusy) {
      return;
    }
    onClose();
  };

  const handleEnableAppLock = async () => {
    const normalizedCode = lockCode.replace(/\D/g, '');
    const normalizedConfirmCode = lockConfirmCode.replace(/\D/g, '');

    if (normalizedCode.length !== 4) {
      setLockError(wo ? 'Tànn benn code bu am 4 chiffre.' : 'Choisis un code à 4 chiffres.');
      return;
    }

    if (normalizedCode !== normalizedConfirmCode) {
      setLockError(wo ? 'Ñaari code yi bokkuñu.' : 'Les deux codes ne correspondent pas.');
      return;
    }

    setLockBusy(true);
    const success = await setAppLockCode(normalizedCode);
    setLockBusy(false);

    if (!success) {
      setLockError(wo ? 'Mënuma activé code bi léegi.' : "Impossible d'activer le code pour le moment.");
      return;
    }

    onClose();
  };

  const handleDisableAppLock = async () => {
    const normalizedCode = lockCode.replace(/\D/g, '');

    if (normalizedCode.length !== 4) {
      setLockError(wo ? 'Bind sa code bu léegi, 4 chiffre.' : 'Entre ton code actuel à 4 chiffres.');
      return;
    }

    setLockBusy(true);
    const success = await disableAppLock(normalizedCode);
    setLockBusy(false);

    if (!success) {
      setLockError(wo ? 'Code bi léegi baaxul.' : 'Le code actuel est incorrect.');
      return;
    }

    onClose();
  };

  const handleLockNow = () => {
    onClose();
    lockApp();
  };

  return (
    <>
      {open ? (
        <View pointerEvents="box-none" style={styles.lockLayer}>
          <Pressable style={styles.lockBackdrop} onPress={close} />
          <View style={styles.lockSheet}>
            <View style={styles.lockHandle} />
            <Text style={styles.lockSheetTitle}>
              {appLockEnabled
                ? (wo ? "Sarru app bi" : "Verrouillage de l'app")
                : (wo ? 'Yokk benn code bu nëbbu' : 'Ajouter un code secret')}
            </Text>
            <Text style={styles.lockSheetSubtitle}>
              {appLockEnabled
                ? (wo
                    ? 'Bindal sa code bu léegi ngir dindi sarr bi, walla sarru app bi léegi.'
                    : "Entre ton code actuel pour retirer le verrou, ou verrouille immédiatement l'application.")
                : (wo
                    ? "Tànnal benn code bu nëbbu, 4 chiffre, ngir aar ubbite app bi ci sa telefon."
                    : "Choisis un code secret à 4 chiffres pour protéger l'ouverture de l'app sur cet appareil.")}
            </Text>

            <View style={styles.lockInputGroup}>
              <Text style={styles.lockInputLabel}>
                {appLockEnabled ? (wo ? 'Code bu léegi' : 'Code actuel') : (wo ? 'Code bu nëbbu' : 'Code secret')}
              </Text>
              <TextInput
                editable={!lockBusy}
                keyboardType="number-pad"
                maxLength={4}
                onChangeText={(value) => {
                  setLockCode(value.replace(/[^0-9]/g, ''));
                  if (lockError) {
                    setLockError('');
                  }
                }}
                placeholder="0000"
                placeholderTextColor="rgba(74,47,39,0.35)"
                secureTextEntry
                style={styles.lockInput}
                textContentType="oneTimeCode"
                value={lockCode}
              />
            </View>

            {!appLockEnabled ? (
              <View style={styles.lockInputGroup}>
                <Text style={styles.lockInputLabel}>{wo ? 'Wóoral code bi' : 'Confirmer le code'}</Text>
                <TextInput
                  editable={!lockBusy}
                  keyboardType="number-pad"
                  maxLength={4}
                  onChangeText={(value) => {
                    setLockConfirmCode(value.replace(/[^0-9]/g, ''));
                    if (lockError) {
                      setLockError('');
                    }
                  }}
                  placeholder="0000"
                  placeholderTextColor="rgba(74,47,39,0.35)"
                  secureTextEntry
                  style={styles.lockInput}
                  textContentType="oneTimeCode"
                  value={lockConfirmCode}
                />
              </View>
            ) : null}

            {lockError ? <Text style={styles.lockErrorText}>{lockError}</Text> : null}

            <View style={styles.lockButtonsRow}>
              <Pressable
                onPress={close}
                style={({ pressed }) => [styles.lockSecondaryButton, pressed && styles.lockSecondaryButtonPressed]}
              >
                <Text style={styles.lockSecondaryButtonText}>{wo ? 'Bàyyi' : 'Annuler'}</Text>
              </Pressable>
              <Pressable
                onPress={() => void (appLockEnabled ? handleDisableAppLock() : handleEnableAppLock())}
                style={({ pressed }) => [
                  styles.lockPrimaryButton,
                  lockBusy && styles.lockPrimaryButtonDisabled,
                  pressed && !lockBusy ? styles.lockPrimaryButtonPressed : null,
                ]}
              >
                <Text style={styles.lockPrimaryButtonText}>
                  {appLockEnabled
                    ? (wo ? 'Dindi code bi' : 'Retirer le code')
                    : (wo ? 'Activé code bi' : 'Activer le code')}
                </Text>
              </Pressable>
            </View>

            {appLockEnabled ? (
              <Pressable
                onPress={handleLockNow}
                style={({ pressed }) => [styles.lockNowButton, pressed && styles.lockNowButtonPressed]}
              >
                <Ionicons name="lock-closed" size={14} color={colors.deepGreen} />
                <Text style={styles.lockNowButtonText}>
                  {wo ? 'Sarru léegi' : 'Verrouiller maintenant'}
                </Text>
              </Pressable>
            ) : null}

            <Text style={styles.lockHintText}>
              {wo ? 'Code bi dafa nëbbu ci sa telefon rekk.' : 'Le code reste stocké sur cet appareil.'}
            </Text>
          </View>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  lockLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 60,
    justifyContent: 'flex-end',
  },
  lockBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(26,60,52,0.18)',
  },
  lockSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#FFF9F2',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#E9DCCB',
    gap: 12,
  },
  lockHandle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D7C9B8',
    marginBottom: 4,
  },
  lockSheetTitle: {
    color: colors.cocoaDark,
    fontSize: 20,
    fontWeight: '800',
  },
  lockSheetSubtitle: {
    color: colors.mutedSage,
    fontSize: 13,
    lineHeight: 20,
  },
  lockInputGroup: {
    gap: 6,
  },
  lockInputLabel: {
    color: colors.cocoaDark,
    fontSize: 13,
    fontWeight: '700',
  },
  lockInput: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.khaki,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    color: colors.cocoa,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 6,
  },
  lockErrorText: {
    color: '#8F3529',
    fontSize: 13,
    fontWeight: '700',
  },
  lockButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  lockSecondaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.khaki,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFDFC',
  },
  lockSecondaryButtonPressed: {
    opacity: 0.86,
  },
  lockSecondaryButtonText: {
    color: colors.cocoaDark,
    fontSize: 14,
    fontWeight: '700',
  },
  lockPrimaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.deepGreen,
  },
  lockPrimaryButtonDisabled: {
    opacity: 0.58,
  },
  lockPrimaryButtonPressed: {
    opacity: 0.9,
  },
  lockPrimaryButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '800',
  },
  lockNowButton: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE8E1',
    backgroundColor: '#E8F0EB',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  lockNowButtonPressed: {
    opacity: 0.88,
  },
  lockNowButtonText: {
    color: colors.cocoa,
    fontSize: 14,
    fontWeight: '800',
  },
  lockHintText: {
    color: colors.mutedSage,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
});
