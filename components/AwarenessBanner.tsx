import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { activeCampaign } from '../data/awarenessCampaigns';

const dismissKey = (id: string, year: number) => `saxalwer_campaign_dismissed_${id}_${year}`;

/**
 * Bannière de campagne (Octobre rose…) sur l'accueil, pendant le mois de la
 * campagne. L'utilisatrice peut la fermer : elle ne revient pas avant
 * l'édition de l'année suivante.
 */
export default function AwarenessBanner({ wo }: { wo: boolean }) {
  const router = useRouter();
  const campaign = activeCampaign();
  const year = new Date().getFullYear();
  const [dismissed, setDismissed] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    if (!campaign) return;
    let active = true;
    AsyncStorage.getItem(dismissKey(campaign.id, year))
      .then((value) => active && setDismissed(value === '1'))
      .catch(() => active && setDismissed(false));
    return () => {
      active = false;
    };
  }, [campaign, year]);

  if (!campaign || dismissed !== false) return null;
  const { theme } = campaign;
  const t = (v: { fr: string; wo: string }) => (wo ? v.wo : v.fr);

  const dismiss = () => {
    setDismissed(true);
    AsyncStorage.setItem(dismissKey(campaign.id, year), '1').catch(() => {});
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.background, borderColor: `${theme.accent}33` }]}>
      <View style={styles.header}>
        <View style={[styles.icon, { backgroundColor: theme.accent }]}>
          <MaterialCommunityIcons name={campaign.icon} size={20} color="#FFFFFF" />
        </View>
        <Text style={[styles.title, { color: theme.text }]}>{t(campaign.title)}</Text>
        <Pressable
          onPress={dismiss}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={wo ? 'Tëj' : 'Fermer la bannière'}
        >
          <MaterialCommunityIcons name="close" size={18} color={theme.text} />
        </Pressable>
      </View>
      <Text style={[styles.text, { color: theme.text }]}>{t(campaign.text)}</Text>
      <View style={styles.actions}>
        <Pressable
          onPress={() => router.push(campaign.cta.route as never)}
          style={[styles.primary, { backgroundColor: theme.accent }]}
          accessibilityRole="button"
        >
          <Text style={styles.primaryText}>{t(campaign.cta)}</Text>
        </Pressable>
        {campaign.secondary ? (
          <Pressable onPress={() => router.push(campaign.secondary!.route as never)} accessibilityRole="link">
            <Text style={[styles.secondaryText, { color: theme.accent }]}>{t(campaign.secondary)} →</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, borderWidth: 1, padding: 16, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 17, fontWeight: '700' },
  text: { fontSize: 14, lineHeight: 20 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 14 },
  primary: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  primaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  secondaryText: { fontWeight: '600', fontSize: 13 },
});
