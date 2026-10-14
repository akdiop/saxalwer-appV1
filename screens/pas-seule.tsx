import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import BackButton from '../components/BackButton';
import { colors } from '../constants/colors';
import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { NOT_ALONE_TOPICS } from '../data/notAlone';

export default function PasSeuleScreen() {
  const router = useRouter();
  const { language } = useApp();
  const wo = language === 'wo';
  const [open, setOpen] = React.useState<string | null>(null);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton />
        <Text style={styles.title}>{wo ? 'Ndax maa ko am rekk ?' : 'Suis-je seule ?'}</Text>
        <Text style={styles.subtitle}>
          {wo
            ? 'Am na lu bare lu jigéen ñi di dund te duñu ko wax. Tànnal li la soxal.'
            : 'Beaucoup de choses vécues par les femmes restent tues. Choisis ce qui te concerne.'}
        </Text>

        {NOT_ALONE_TOPICS.map((t) => {
          const expanded = open === t.id;
          return (
            <View key={t.id} style={styles.card}>
              <Pressable
                onPress={() => setOpen(expanded ? null : t.id)}
                style={styles.head}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
              >
                <View style={styles.icon}>
                  <MaterialCommunityIcons name={t.icon as never} size={18} color={colors.deepGreen} />
                </View>
                <Text style={styles.topic}>{wo ? t.wo : t.fr}</Text>
                <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.mutedText} />
              </Pressable>
              {expanded ? (
                <View style={styles.body}>
                  <Text style={styles.message}>{wo ? t.messageWo : t.messageFr}</Text>
                  <Pressable
                    onPress={() => router.push(`/bibliotheque?tag=${encodeURIComponent(t.tag)}` as never)}
                    style={styles.link}
                    accessibilityRole="button"
                  >
                    <Text style={styles.linkText}>{wo ? 'Jàng ci lii' : 'Lire à ce sujet'}</Text>
                    <Feather name="arrow-right" size={14} color={colors.copper} />
                  </Pressable>
                </View>
              ) : null}
            </View>
          );
        })}

        <View style={styles.helpCard}>
          <Text style={styles.helpText}>
            {wo
              ? 'Bëgg nga waxtaan ak yeneen jigéen, ci sutura ? Espace discussion bi, walla benn Bajenu Gox, mën nañu la déglu.'
              : "Envie d'échanger avec d'autres femmes, en restant anonyme ? L'espace discussion ou une Bajenu Gox peuvent t'écouter."}
          </Text>
          <View style={styles.row}>
            <Pressable onPress={() => router.push('/communaute' as never)} style={styles.link} accessibilityRole="button">
              <Text style={styles.linkText}>{wo ? 'Espace discussion' : 'Espace discussion'}</Text>
              <Feather name="arrow-right" size={14} color={colors.copper} />
            </Pressable>
            <Pressable onPress={() => router.push('/bajenu-gox' as never)} style={styles.link} accessibilityRole="button">
              <Text style={styles.linkText}>Bajenu Gox</Text>
              <Feather name="arrow-right" size={14} color={colors.copper} />
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.beige },
  content: { padding: 20, paddingBottom: 120, gap: 12 },
  title: { fontFamily: Fonts.serif, fontSize: 30, fontWeight: '700', color: colors.deepGreen },
  subtitle: { fontSize: 15, lineHeight: 22, color: colors.mutedText },
  card: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(26,60,52,0.08)' },
  topic: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.cocoa },
  body: { paddingHorizontal: 14, paddingBottom: 14, gap: 10 },
  message: { fontSize: 15, lineHeight: 22, color: colors.cocoa },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  linkText: { fontSize: 13, fontWeight: '600', color: colors.copper },
  helpCard: { backgroundColor: 'rgba(26,60,52,0.06)', borderRadius: 16, padding: 14, gap: 10 },
  helpText: { fontSize: 14, lineHeight: 20, color: colors.cocoa },
  row: { flexDirection: 'row', gap: 16, flexWrap: 'wrap' },
});
