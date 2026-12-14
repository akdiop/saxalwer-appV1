import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import PinPad from './PinPad';
import { notify } from '../utils/confirm';

type Props = {
  open: boolean;
  onClose: () => void;
  wo: boolean;
};

// Feuille de réglage du code d'ouverture (activer, retirer, verrouiller
// maintenant). Sortie du profil pour être ouverte depuis les Paramètres.
export default function AppLockSheet({ open, onClose, wo }: Props) {
  const { appLockEnabled, setAppLockCode, disableAppLock, lockApp } = useApp();
  // Saisie au pavé SaxalWér (pas le clavier du téléphone) :
  // activer = choisir puis confirmer ; retirer = code actuel.
  const [step, setStep] = useState<'new' | 'confirm' | 'current'>('new');
  const [code, setCode] = useState('');
  const [firstCode, setFirstCode] = useState('');
  const [lockError, setLockError] = useState('');
  const [lockBusy, setLockBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setStep(appLockEnabled ? 'current' : 'new');
      setCode('');
      setFirstCode('');
      setLockError('');
    }
  }, [open, appLockEnabled]);

  const close = () => {
    if (lockBusy) {
      return;
    }
    onClose();
  };

  const handleComplete = async (value: string) => {
    if (step === 'new') {
      setFirstCode(value);
      setCode('');
      setStep('confirm');
      return;
    }
    if (step === 'confirm') {
      if (value !== firstCode) {
        setLockError(wo ? 'Ñaari code yi dëppoowuñu. Tàmbaliwaat.' : 'Les deux codes ne correspondent pas. Recommence.');
        setCode('');
        setFirstCode('');
        setStep('new');
        return;
      }
      setLockBusy(true);
      const success = await setAppLockCode(value);
      setLockBusy(false);
      if (!success) {
        setLockError(wo ? 'Mënunu ubbi code bi léegi.' : "Impossible d'activer le code pour le moment.");
        setCode('');
        return;
      }
      onClose();
      notify(
        wo ? 'Code bi denc nañu ko' : 'Code enregistré',
        wo
          ? 'Sa code ubbi na. Dinañu la ko laaj saa su nga ubbee SaxalWér.'
          : 'Ton code est actif. Il te sera demandé à chaque ouverture de SaxalWér.'
      );
      return;
    }
    setLockBusy(true);
    const success = await disableAppLock(value);
    setLockBusy(false);
    if (!success) {
      setLockError(wo ? 'Code bi nga am léegi jubul.' : 'Le code actuel est incorrect.');
      setCode('');
      return;
    }
    onClose();
    notify(wo ? 'Code bi tëj nañu ko' : 'Code désactivé', wo ? 'SaxalWér dina ubbiku te du laaj code.' : 'SaxalWér s’ouvrira sans code.');
  };

  const handleLockNow = () => {
    onClose();
    lockApp();
  };

  const title =
    step === 'current'
      ? (wo ? "Tëj app bi" : "Verrouillage de l'app")
      : step === 'confirm'
        ? (wo ? 'Wóoral sa code' : 'Confirme ton code')
        : (wo ? 'Yokk ab code bu nëbbu' : 'Ajouter un code secret');
  const subtitle =
    step === 'current'
      ? (wo ? 'Bindal sa code bu léegi ngir dindi caabi bi.' : 'Entre ton code actuel pour retirer le verrou.')
      : step === 'confirm'
        ? (wo ? 'Bindaatal 4 siifar yooyu.' : 'Tape les mêmes 4 chiffres une seconde fois.')
        : (wo
            ? 'Tànnal 4 siifar ngir aar ubbiku app bi ci telefon bii.'
            : "Choisis 4 chiffres pour protéger l'ouverture de l'app sur cet appareil.");

  return (
    <>
      {open ? (
        <View pointerEvents="box-none" style={styles.lockLayer}>
          <Pressable style={styles.lockBackdrop} onPress={close} />
          <View style={styles.lockSheet}>
            <View style={styles.lockHandle} />
            <Text style={styles.lockSheetTitle}>{title}</Text>
            <Text style={styles.lockSheetSubtitle}>{subtitle}</Text>

            {lockError ? <Text style={styles.lockErrorText}>{lockError}</Text> : null}

            <PinPad
              value={code}
              onChange={(value) => {
                setCode(value);
                if (lockError && value) setLockError('');
              }}
              onComplete={(value) => void handleComplete(value)}
              disabled={lockBusy}
              wo={wo}
            />

            <View style={styles.lockButtonsRow}>
              <Pressable
                onPress={close}
                style={({ pressed }) => [styles.lockSecondaryButton, pressed && styles.lockSecondaryButtonPressed]}
                accessibilityRole="button"
              >
                <Text style={styles.lockSecondaryButtonText}>{wo ? 'Neenal' : 'Annuler'}</Text>
              </Pressable>
              {appLockEnabled ? (
                <Pressable
                  onPress={handleLockNow}
                  style={({ pressed }) => [styles.lockNowButton, pressed && styles.lockNowButtonPressed]}
                  accessibilityRole="button"
                >
                  <Ionicons name="lock-closed" size={14} color={colors.deepGreen} />
                  <Text style={styles.lockNowButtonText}>{wo ? 'Tëj ko léegi' : 'Verrouiller maintenant'}</Text>
                </Pressable>
              ) : null}
            </View>

            <Text style={styles.lockHintText}>
              {wo ? 'Code bi ci telefon bii rekk lay des.' : 'Le code reste stocké sur cet appareil.'}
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
    fontSize: 18,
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
    fontSize: 16,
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
    flex: 1,
    height: 48,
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
