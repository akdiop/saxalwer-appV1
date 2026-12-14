import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';


import { SW } from './ui/SamaWer';

const POINTS = [
  {
    icon: 'git-merge-outline' as const,
    fr: 'Des données agrégées et anonymes',
    wo: 'Lim yu ñu boole te tur yi nëbbu',
    descFr: 'Seuls des totaux sont analysés (par exemple : combien de femmes ont préparé une consultation). Jamais tes messages, ton cycle ni tes réponses.',
    descWo: 'Lim yu ñu boole rekk lañuy seet (misaal : ñaata jigéen waajal nañu ab consultation). Mukk duñu xool say bataaxal, sa weer walla say tontu.',
  },
  {
    icon: 'hand-left-outline' as const,
    fr: 'Uniquement avec ton accord',
    wo: 'Su nga ko nanguwee rekk',
    descFr: 'Rien n’est partagé par défaut. Tu choisis, et tu peux changer d’avis à tout moment.',
    descWo: 'Dara du séddoo ci njëkk. Yaw yaay tànn, te mën nga soppi sa xalaat saa su la neexee.',
  },
  {
    icon: 'document-text-outline' as const,
    fr: 'Pour améliorer les politiques de SSR',
    wo: 'Ngir gën a baaxal politigu wér-gu-yaram ci wàllu séy ak jur (SSR)',
    descFr: 'Ces enseignements servent à la recherche et à des recommandations aux décideurs (policy briefs) pour des soins plus accessibles au Sénégal.',
    descWo: 'Li ñu ci jàng day jariñ gëstu gi ak digal yi ñuy jox njiit yi (policy briefs), ngir faju yi gën a yomb a jot ci Senegaal.',
  },
  {
    icon: 'people-circle-outline' as const,
    fr: 'Rendu aux communautés',
    wo: 'Delloo ko gox yi',
    descFr: 'Les résultats sont partagés avec les communautés, et toute étude auprès des utilisatrices passe d’abord par une validation éthique.',
    descWo: 'Njeexital yi dinañu leen séddoo ak gox yi, te bépp gëstu ak jëfandikukat yi, dafay jëkk a jaar ci comité éthique.',
  },
];

/** « Notre démarche scientifique » : le laboratoire de données agrégées de SaxalWér. */
export default function ScienceSection({ wo }: { wo: boolean }) {
  const router = useRouter();
  return (
    <View style={styles.card}>
      <Text style={styles.badgeText}>{wo ? 'Gëstu' : 'Démarche scientifique'}</Text>
      <Text style={styles.title}>
        {wo ? 'Ab laboratoire lim ngir wér-gu-yaramu jigéen ñi' : 'Un laboratoire de données au service de la santé des femmes'}
      </Text>
      <Text style={styles.lead}>
        {wo
          ? 'SaxalWér bëgg na feeñal, ak ay lim, aajoy jigéen ñi ak li leen tere jot ci faju, ngir politigu nguur gi dëppoo ak seen dund.'
          : 'SaxalWér veut rendre visibles, chiffres à l’appui, les besoins des femmes et ce qui les freine dans l’accès aux soins, pour que les politiques publiques collent à leur réalité.'}
      </Text>
      {POINTS.map((p) => (
        <View key={p.fr} style={styles.point}>
          <View style={styles.pointIcon}>
            <Ionicons name={p.icon} size={20} color={SW.copper} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.pointTitle}>{wo ? p.wo : p.fr}</Text>
            <Text style={styles.pointDesc}>{wo ? p.descWo : p.descFr}</Text>
          </View>
        </View>
      ))}
      <Pressable onPress={() => router.push('/mes-choix' as never)} style={styles.button} accessibilityRole="button">
        <Text style={styles.buttonText}>{wo ? 'Tànn ndax dinga bokk walla déet' : 'Choisir de contribuer ou non'}</Text>
        <Ionicons name="arrow-forward" size={16} color={SW.green} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  // Encadré terracotta doux de SamaWér, points en cartes blanches.
  card: { backgroundColor: SW.heroBg, borderWidth: 1, borderColor: SW.heroBorder, borderRadius: 28, padding: 22, gap: 12 },
  badgeText: { color: SW.heroText, fontSize: 15 },
  title: { color: SW.heroTitle, fontSize: 21, lineHeight: 25, fontWeight: '800' },
  lead: { color: SW.heroText, fontSize: 15, lineHeight: 22 },
  point: { flexDirection: 'row', gap: 14, alignItems: 'center', backgroundColor: SW.white, borderRadius: 24, padding: 16 },
  pointIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: SW.iconWarmBg },
  pointTitle: { color: SW.title, fontSize: 16, lineHeight: 21, fontWeight: '700' },
  pointDesc: { color: SW.intro, fontSize: 15, lineHeight: 21, marginTop: 2 },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: SW.heroButtonBg, borderRadius: 16, paddingVertical: 14, marginTop: 4 },
  buttonText: { color: SW.green, fontWeight: '700', fontSize: 15 },
});
