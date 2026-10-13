import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { useSeeds } from '../context/SeedsContext';

/**
 * Raccourci vers le programme Graines (Jiwu) sur l'accueil : solde, niveau
 * et progression vers le niveau suivant. Rien d'intime n'y figure, la carte
 * reste donc visible en mode discret.
 */
export default function SeedsHomeCard({ wo }: { wo: boolean }) {
  const router = useRouter();
  const seeds = useSeeds();
  if (!seeds.ready) return null;

  const { current, next, toNext, progress } = seeds.level;
  const unit = wo ? 'jiwu' : seeds.balance > 1 ? 'graines' : 'graine';
  const levelName = wo ? current.wo : current.fr;
  const nextLine = next
    ? wo
      ? `${toNext} jiwu ba ${next.wo}`
      : `Encore ${toNext} graines pour devenir ${next.fr}`
    : wo
      ? 'Yaa ngi ci xaaj bu mujj bi'
      : 'Tu as atteint le plus haut niveau';

  return (
    <Pressable
      onPress={() => router.push('/graines' as never)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={
        wo
          ? `Sama jiwu : ${seeds.balance} jiwu, xaaj ${levelName}. Ubbi`
          : `Mes graines : ${seeds.balance} ${unit}, niveau ${levelName}. Ouvrir`
      }
    >
      <View style={styles.icon}>
        <MaterialCommunityIcons name="sprout" size={22} color={colors.beige} />
      </View>
      <View style={styles.body}>
        <Text style={styles.eyebrow}>{wo ? 'Sama jiwu' : 'Mes graines'}</Text>
        <Text style={styles.balance}>
          {seeds.balance} {unit} · {levelName}
        </Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
        <Text style={styles.hint}>{nextLine}</Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={22} color={colors.deepGreen} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.12)',
  },
  pressed: { opacity: 0.85 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 4 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', color: colors.copper },
  balance: { fontSize: 16, fontWeight: '700', color: colors.deepGreen },
  track: { height: 6, borderRadius: 3, backgroundColor: 'rgba(26,60,52,0.1)', overflow: 'hidden', marginTop: 2 },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.deepGreen },
  hint: { fontSize: 12, color: colors.cocoaLight },
});
