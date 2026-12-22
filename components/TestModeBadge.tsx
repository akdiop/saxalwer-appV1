import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { getTestModeActive, loadTestMode, subscribeTestMode } from '../utils/testMode';

/**
 * Petit badge « Mode test », visible seulement quand le compte de l'équipe
 * est connecté (utils/testMode.ts). Il ne capte pas les touches et ne dit
 * rien de la santé de la personne : il rappelle seulement que rien n'est
 * compté dans les statistiques.
 */
export default function TestModeBadge() {
  const active = React.useSyncExternalStore(subscribeTestMode, getTestModeActive, getTestModeActive);
  React.useEffect(() => loadTestMode(), []);
  if (!active) return null;
  return (
    <View pointerEvents="none" style={styles.wrap} accessibilityLabel="Mode test actif">
      <Text style={styles.text}>Mode test</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 4,
    alignSelf: 'center',
    backgroundColor: 'rgba(26, 60, 52, 0.85)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    zIndex: 1000,
  },
  text: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
});
