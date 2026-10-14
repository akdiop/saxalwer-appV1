import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import BackButton from '../components/BackButton';
import { colors } from '../constants/colors';
import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { FIRST_PERIOD_SECTIONS } from '../data/firstPeriod';

export default function PremieresReglesScreen() {
  const router = useRouter();
  const { language } = useApp();
  const wo = language === 'wo';
  const [open, setOpen] = React.useState<string | null>(FIRST_PERIOD_SECTIONS[0].id);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton />
        <Text style={styles.title}>{wo ? 'Sama règles yu jëkk' : 'Mes premières règles'}</Text>
        <Text style={styles.subtitle}>
          {wo
            ? 'Li nga wara xam, ci lu leer te amul gàcce. Bësal benn tema ngir ubbi ko.'
            : "Tout ce qu'il faut savoir, simplement et sans gêne. Touche un thème pour l'ouvrir."}
        </Text>

        {FIRST_PERIOD_SECTIONS.map((section) => {
          const expanded = open === section.id;
          return (
            <View key={section.id} style={[styles.card, section.alert && styles.cardAlert]}>
              <Pressable
                onPress={() => setOpen(expanded ? null : section.id)}
                style={styles.head}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
              >
                <View style={[styles.icon, section.alert && styles.iconAlert]}>
                  <MaterialCommunityIcons
                    name={section.icon as never}
                    size={22}
                    color={section.alert ? colors.terracotta : colors.deepGreen}
                  />
                </View>
                <Text style={styles.topic}>{wo ? section.wo : section.fr}</Text>
                <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={colors.mutedText} />
              </Pressable>
              {expanded ? (
                <View style={styles.body}>
                  {(wo ? section.pointsWo : section.pointsFr).map((point) => (
                    <View key={point} style={styles.point}>
                      <View style={[styles.bullet, section.alert && styles.bulletAlert]} />
                      <Text style={styles.pointText}>{point}</Text>
                    </View>
                  ))}
                  {section.id === 'rhythm' ? (
                    <Pressable onPress={() => router.push('/calendrier' as never)} style={styles.link} accessibilityRole="button">
                      <Text style={styles.linkText}>{wo ? 'Bind ci sama kalendriye' : 'Noter dans mon calendrier'}</Text>
                      <Feather name="arrow-right" size={16} color={colors.copper} />
                    </Pressable>
                  ) : null}
                  {section.id === 'consult' ? (
                    <Pressable onPress={() => router.push('/carte' as never)} style={styles.link} accessibilityRole="button">
                      <Text style={styles.linkText}>{wo ? 'Wut bérab faj' : 'Trouver un lieu de santé'}</Text>
                      <Feather name="arrow-right" size={16} color={colors.copper} />
                    </Pressable>
                  ) : null}
                  {section.id === 'talk' ? (
                    <Pressable onPress={() => router.push('/chat' as never)} style={styles.link} accessibilityRole="button">
                      <Text style={styles.linkText}>{wo ? 'Laaj assistant bi' : "Poser une question à l'assistant"}</Text>
                      <Feather name="arrow-right" size={16} color={colors.copper} />
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })}

        <Text style={styles.note}>
          {wo
            ? 'Xibaar yii du diagnostic. Su la dara jaaxle, waxal ak benn liggéeykat ci wér-gu-yaram.'
            : "Ces informations ne remplacent pas l'avis d'une professionnelle de santé. Si quelque chose t'inquiète, parles-en."}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.beige },
  content: { padding: 20, paddingBottom: 120, gap: 14 },
  title: { fontFamily: Fonts.serif, fontSize: 32, fontWeight: '700', color: colors.deepGreen },
  subtitle: { fontSize: 17, lineHeight: 25, color: colors.mutedText, marginBottom: 4 },
  card: { backgroundColor: colors.white, borderRadius: 22, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  cardAlert: { borderColor: 'rgba(166,93,64,0.35)', backgroundColor: '#FFF8F3' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18 },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(26,60,52,0.08)' },
  iconAlert: { backgroundColor: 'rgba(166,93,64,0.12)' },
  topic: { flex: 1, fontSize: 18, fontWeight: '700', color: colors.cocoa },
  body: { paddingHorizontal: 18, paddingBottom: 18, gap: 12 },
  point: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  bullet: { width: 8, height: 8, borderRadius: 4, marginTop: 9, backgroundColor: colors.deepGreen },
  bulletAlert: { backgroundColor: colors.terracotta },
  pointText: { flex: 1, fontSize: 17, lineHeight: 26, color: colors.cocoa },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 4 },
  linkText: { fontSize: 16, fontWeight: '700', color: colors.copper },
  note: { fontSize: 14, lineHeight: 21, color: colors.mutedText, textAlign: 'center', marginTop: 6 },
});
