import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { scheduleConsultationFollowUp } from '../utils/pushNotifications';

const CHOICES = [
  { days: 7, fr: 'Dans 1 semaine', wo: 'Ci benn ayubés' },
  { days: 14, fr: 'Dans 2 semaines', wo: 'Ci ñaari ayubés' },
  { days: 30, fr: 'Dans 1 mois', wo: 'Ci benn weer' },
] as const;

type Status = { kind: 'idle' } | { kind: 'set'; date: Date } | { kind: 'failed' };

/**
 * Rappel de suivi après une consultation. La notification reste neutre
 * (« Tu as un rappel dans SaxalWér ») pour ne rien révéler sur l'écran
 * verrouillé.
 */
export default function FollowUpReminder({ wo }: { wo: boolean }) {
  const [status, setStatus] = React.useState<Status>({ kind: 'idle' });
  const isWeb = Platform.OS === 'web';

  const choose = async (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(9, 0, 0, 0);
    const ok = await scheduleConsultationFollowUp(date, wo);
    setStatus(ok ? { kind: 'set', date } : { kind: 'failed' });
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="bell-ring-outline" size={18} color={colors.deepGreen} />
        <Text style={styles.title}>{wo ? 'Fàttali ma topp gi' : 'Me rappeler le suivi'}</Text>
      </View>
      <Text style={styles.hint}>
        {wo
          ? 'Ngir dellu seeti njeexital yi, jël garab yi ba mu jeex, walla dem ci ndaje mi ci topp. Fàttali bi du wone dara ci sa seetu.'
          : 'Pour revenir chercher des résultats, finir un traitement ou aller au prochain rendez-vous. Le rappel ne dit rien de ta consultation.'}
      </Text>
      {isWeb ? (
        <Text style={styles.hint}>
          {wo
            ? 'Fàttali yi ci app bi ñu sampal ci telefon bi rekk lañuy dox.'
            : 'Les rappels fonctionnent dans l’application installée sur le téléphone.'}
        </Text>
      ) : (
        <View style={styles.chips}>
          {CHOICES.map((c) => (
            <Pressable key={c.days} onPress={() => choose(c.days)} style={styles.chip} accessibilityRole="button">
              <Text style={styles.chipText}>{wo ? c.wo : c.fr}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {status.kind === 'set' ? (
        <Text style={styles.success}>
          {wo ? 'Baax na, dinañu la fàttali ci ' : 'C’est noté, rappel le '}
          {status.date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
          {wo ? ' ci 9i suba.' : ' à 9 h.'}
        </Text>
      ) : status.kind === 'failed' ? (
        <Text style={styles.hint}>
          {wo
            ? 'Mënunu ko def. Seetal ndax nangu nga fàttali yi ci sa telefon.'
            : 'Impossible de programmer le rappel. Vérifie que les notifications sont autorisées.'}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: 12, padding: 14, gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 14, fontWeight: '700', color: colors.cocoa },
  hint: { fontSize: 12, color: colors.mutedText, lineHeight: 17 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.25)',
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  chipText: { fontSize: 13, color: colors.deepGreen, fontWeight: '600' },
  success: { fontSize: 13, color: colors.deepGreen, fontWeight: '600' },
});
