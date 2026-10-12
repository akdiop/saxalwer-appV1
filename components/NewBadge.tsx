import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';

/** Petite vignette « Nouveau » pour les contenus récemment ajoutés (utils/newContent.ts). */
export default function NewBadge({ wo }: { wo: boolean }) {
  return (
    <View style={styles.badge} accessibilityLabel={wo ? 'Bees' : 'Nouveau'}>
      <Text style={styles.text}>{wo ? 'Bees' : 'Nouveau'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: colors.terracotta,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
    color: colors.white,
    textTransform: 'uppercase',
  },
});
