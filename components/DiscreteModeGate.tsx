import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import AppLockSheet from './AppLockSheet';
import PinPad from './PinPad';
import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';

/**
 * Mode discret protégé par le code d'ouverture :
 * - à l'activation, sans code : on propose d'en créer un (toi seule pourras
 *   lever le mode discret) ;
 * - à la désactivation, avec un code : il est demandé (pavé SaxalWér).
 */
export default function DiscreteModeGate() {
  const { discreteGate, closeDiscreteGate, setDiscreteModeDirect, verifyAppLockCode, language } = useApp();
  const wo = language === 'wo';
  const [creatingCode, setCreatingCode] = React.useState(false);
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    setCode('');
    setError(false);
  }, [discreteGate]);

  const verify = async (value: string) => {
    if (await verifyAppLockCode(value)) {
      setDiscreteModeDirect(false);
      closeDiscreteGate();
    } else {
      setCode('');
      setError(true);
    }
  };

  if (creatingCode) {
    return (
      <AppLockSheet
        open
        wo={wo}
        onClose={() => {
          setCreatingCode(false);
          closeDiscreteGate();
        }}
      />
    );
  }

  if (!discreteGate) return null;

  return (
    <View style={styles.layer}>
      <Pressable style={styles.backdrop} onPress={closeDiscreteGate} accessibilityLabel={wo ? 'Tëj' : 'Fermer'} />
      <View style={styles.card}>
        <View style={styles.icon}>
          <Feather name={discreteGate === 'verify' ? 'lock' : 'shield'} size={22} color={colors.deepGreen} />
        </View>
        {discreteGate === 'offer-code' ? (
          <>
            <Text style={styles.title}>{wo ? 'Mode nëbbu dafa dox' : 'Mode discret activé'}</Text>
            <Text style={styles.text}>
              {wo
                ? 'Def ab code ngir yaw rekk mën a dindi mode nëbbu bi. Moo di code bi ngay ubbee app bi itam.'
                : 'Mets un code pour que toi seule puisses désactiver le mode discret. Ce sera aussi le code pour ouvrir l’app.'}
            </Text>
            <Pressable
              onPress={() => setCreatingCode(true)}
              style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.primaryText}>{wo ? 'Def sama code' : 'Créer mon code'}</Text>
            </Pressable>
            <Pressable onPress={closeDiscreteGate} style={styles.secondary} accessibilityRole="button">
              <Text style={styles.secondaryText}>{wo ? 'Ci kanam' : 'Plus tard'}</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.title}>{wo ? 'Dindi mode nëbbu bi' : 'Désactiver le mode discret'}</Text>
            <Text style={styles.text}>{wo ? 'Bindal sa code.' : 'Entre ton code.'}</Text>
            {error ? <Text style={styles.error}>{wo ? 'Code bi baaxul.' : 'Code incorrect.'}</Text> : null}
            <PinPad
              value={code}
              onChange={(value) => {
                setCode(value);
                if (error && value) setError(false);
              }}
              onComplete={(value) => void verify(value)}
              wo={wo}
            />
            <Pressable onPress={closeDiscreteGate} style={styles.secondary} accessibilityRole="button">
              <Text style={styles.secondaryText}>{wo ? 'Bàyyi' : 'Annuler'}</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFillObject, zIndex: 95, alignItems: 'center', justifyContent: 'center', padding: 18 },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(26,60,52,0.35)' },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
    padding: 22,
    backgroundColor: '#FFFDF9',
    alignItems: 'center',
    gap: 12,
  },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(26,60,52,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 19, fontWeight: '700', color: colors.deepGreen, textAlign: 'center' },
  text: { fontSize: 15, lineHeight: 22, color: colors.cocoa, textAlign: 'center' },
  error: { fontSize: 14, fontWeight: '700', color: '#9C2F1F' },
  primary: {
    alignSelf: 'stretch',
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: colors.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryText: { fontSize: 16, fontWeight: '700', color: colors.beige },
  secondary: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  secondaryText: { fontSize: 15, fontWeight: '700', color: colors.copper },
  pressed: { opacity: 0.85 },
});
