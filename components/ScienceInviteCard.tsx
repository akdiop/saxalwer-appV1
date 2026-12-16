import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { getConsentState } from '../lib/datalab';
import { isPolicyConsentActive, loadPolicyConsent } from '../utils/policyConsent';

export const SCIENCE_INVITE_CARD_ID = 'science_invite_v1';

/**
 * Invitation, une seule fois, à découvrir la démarche scientifique et à
 * choisir (ou non) de contribuer. Masquée dès qu'elle est fermée, ou si
 * l'utilisatrice contribue déjà.
 */
export default function ScienceInviteCard({ wo }: { wo: boolean }) {
  const router = useRouter();
  const { dismissedSuggestionCards, dismissSuggestionCard } = useApp();
  const [alreadyContributes, setAlreadyContributes] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    let active = true;
    Promise.all([getConsentState(), loadPolicyConsent()])
      .then(([consent, policy]) => {
        if (active) setAlreadyContributes(isPolicyConsentActive(policy, consent.analytics));
      })
      .catch(() => active && setAlreadyContributes(false));
    return () => {
      active = false;
    };
  }, []);

  if (alreadyContributes !== false || dismissedSuggestionCards.includes(SCIENCE_INVITE_CARD_ID)) return null;

  return (
    <View style={styles.card}>
      <MaterialCommunityIcons name="flask-outline" size={22} color={colors.deepGreen} />
      <View style={styles.body}>
        <Text style={styles.title}>{wo ? 'Jàppale ci yokk wér-gu-yaramu jigéen ñi, soo ko bëggee' : 'Faire avancer la santé des femmes, si tu le veux'}</Text>
        <Text style={styles.text}>
          {wo
            ? 'Ak ay lim yu ñu boole te tur yi nëbbu, SaxalWér mën na dimbali ngir gën a baaxal politigu wér-gu-yaram. Yaw yaay tànn.'
            : 'Avec des statistiques agrégées et anonymes, SaxalWér peut aider à améliorer les politiques de santé. C’est toi qui choisis.'}
        </Text>
        <View style={styles.actions}>
          <Pressable onPress={() => router.push('/about' as never)} accessibilityRole="button">
            <Text style={styles.link}>{wo ? 'Gën a xam' : 'En savoir plus'}</Text>
          </Pressable>
          <Pressable onPress={() => router.push('/mes-choix' as never)} accessibilityRole="button">
            <Text style={styles.link}>{wo ? 'Tànn' : 'Faire mon choix'}</Text>
          </Pressable>
        </View>
      </View>
      <Pressable
        onPress={() => dismissSuggestionCard(SCIENCE_INVITE_CARD_ID)}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel={wo ? 'Tëj' : 'Fermer'}
      >
        <Feather name="x" size={18} color={colors.mutedText} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', backgroundColor: '#FFF9F1', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  body: { flex: 1, gap: 4 },
  title: { fontSize: 15, fontWeight: '700', color: colors.deepGreen },
  text: { fontSize: 13, lineHeight: 19, color: colors.cocoa },
  actions: { flexDirection: 'row', gap: 18, marginTop: 4 },
  link: { fontSize: 13, fontWeight: '700', color: colors.copper },
});
