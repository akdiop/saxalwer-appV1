import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Fonts } from '../constants/theme';

const C = {
  deepGreen: '#1A3C34',
  beige: '#F5F1E6',
  gold: '#D4AF37',
  cocoa: '#4A2F27',
};

const POINTS = [
  {
    icon: 'git-merge-outline' as const,
    fr: 'Des données agrégées et anonymes',
    wo: 'Donnée yu boole te nëbbu',
    descFr: 'Seuls des totaux sont analysés (par exemple : combien de femmes ont préparé une consultation). Jamais tes messages, ton cycle ni tes réponses.',
    descWo: 'Lim yu boole rekk lañuy xool (misaal : ñaata jigéen waajal consultation). Mukk say bataaxal, sa weer walla say tontu.',
  },
  {
    icon: 'hand-left-outline' as const,
    fr: 'Uniquement avec ton accord',
    wo: 'Su nga nangoo rekk',
    descFr: 'Rien n’est partagé par défaut. Tu choisis, et tu peux changer d’avis à tout moment.',
    descWo: 'Dara du séddoo ci njëkk. Yaw yaay tànn, te mën nga soppi sa xalaat saa su la neexee.',
  },
  {
    icon: 'document-text-outline' as const,
    fr: 'Pour améliorer les politiques de SSR',
    wo: 'Ngir gën a defar politig SSR',
    descFr: 'Ces enseignements servent à la recherche et à des recommandations aux décideurs (policy briefs) pour des soins plus accessibles au Sénégal.',
    descWo: 'Li ñu ci jàng dafay dimbali gëstu ak ay digal ci ñiy jiite (policy briefs) ngir faj yu gën a jege ci Senegaal.',
  },
  {
    icon: 'people-circle-outline' as const,
    fr: 'Rendu aux communautés',
    wo: 'Delloo ko gox yi',
    descFr: 'Les résultats sont partagés avec les communautés, et toute étude auprès des utilisatrices passe d’abord par une validation éthique.',
    descWo: 'Njeexital yi dinañu leen séddoo ak gox yi, te gëstu bu nekk ak jigéen yi dafay jëkk jaar ci wóoral éthique.',
  },
];

/** « Notre démarche scientifique » : le laboratoire de données agrégées de SaxalWér. */
export default function ScienceSection({ wo }: { wo: boolean }) {
  const router = useRouter();
  return (
    <View style={styles.card}>
      <View style={styles.badge}>
        <Ionicons name="flask-outline" size={14} color={C.gold} />
        <Text style={styles.badgeText}>{wo ? 'Gëstu' : 'Démarche scientifique'}</Text>
      </View>
      <Text style={styles.title}>
        {wo ? 'Benn laboratoire donnée ngir wér-gu-yaramu jigéen' : 'Un laboratoire de données au service de la santé des femmes'}
      </Text>
      <Text style={styles.lead}>
        {wo
          ? 'SaxalWér bëgg na wone, ak lim, li jigéen yi soxla te li leen di téye ci faj, ngir politig yi gën a méngoo ak seen dund.'
          : 'SaxalWér veut rendre visibles, chiffres à l’appui, les besoins des femmes et ce qui les freine dans l’accès aux soins, pour que les politiques publiques collent à leur réalité.'}
      </Text>
      {POINTS.map((p) => (
        <View key={p.fr} style={styles.point}>
          <Ionicons name={p.icon} size={18} color={C.gold} style={styles.pointIcon} />
          <View style={{ flex: 1 }}>
            <Text style={styles.pointTitle}>{wo ? p.wo : p.fr}</Text>
            <Text style={styles.pointDesc}>{wo ? p.descWo : p.descFr}</Text>
          </View>
        </View>
      ))}
      <Pressable onPress={() => router.push('/mes-choix' as never)} style={styles.button} accessibilityRole="button">
        <Text style={styles.buttonText}>{wo ? 'Tànn ndax dinga bokk' : 'Choisir de contribuer ou non'}</Text>
        <Ionicons name="arrow-forward" size={16} color={C.deepGreen} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: C.deepGreen, borderRadius: 24, padding: 20, gap: 12 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderWidth: 1, borderColor: 'rgba(212,175,55,0.5)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { color: C.gold, fontSize: 12, fontWeight: '700' },
  title: { fontFamily: Fonts.serif, color: C.beige, fontSize: 22, lineHeight: 28, fontWeight: '700' },
  lead: { color: C.beige, opacity: 0.9, fontSize: 14, lineHeight: 21 },
  point: { flexDirection: 'row', gap: 10 },
  pointIcon: { marginTop: 2 },
  pointTitle: { color: C.beige, fontSize: 14, fontWeight: '700' },
  pointDesc: { color: C.beige, opacity: 0.8, fontSize: 13, lineHeight: 19, marginTop: 2 },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.gold, borderRadius: 999, paddingVertical: 12, marginTop: 4 },
  buttonText: { color: C.deepGreen, fontWeight: '700', fontSize: 15 },
});
