import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import BackButton from '../components/BackButton';
import { colors } from '../constants/colors';
import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { useSeeds } from '../context/SeedsContext';
import { ARTICLES } from '../data/articles';
import { FICHE_HIGHLIGHTS } from '../data/ficheHighlights';
import { countRewarded } from '../utils/achievements';

/** Dossier d'apprentissage : ce que l'utilisatrice a lu, joué et retenu, à son rythme. */
export default function ApprentissageScreen() {
  const router = useRouter();
  const { language, fichesRead, mythsAnswered, glossaryGameAnswered, scenariosAnswered, symptomReflexAnswered, discreteMode } = useApp();
  const wo = language === 'wo';
  const { rewarded } = useSeeds();

  const readIds = rewarded
    .filter((k) => k.startsWith('article_read:'))
    .map((k) => Number(k.slice('article_read:'.length)))
    .reverse();
  const readArticles = readIds.map((id) => ARTICLES.find((a) => a.id === id)).filter((a): a is (typeof ARTICLES)[number] => Boolean(a));
  const categories = [...new Set(readArticles.map((a) => (wo ? a.categoryWo : a.category)))];
  const unreadInCategories = ARTICLES.filter(
    (a) => !readIds.includes(a.id) && readArticles.some((r) => r.category === a.category)
  ).slice(0, 3);

  const stats = [
    { icon: 'book-open-variant', value: readArticles.length, fr: 'articles lus', wo: 'article yu nga jàng' },
    { icon: 'cards-outline', value: fichesRead.length, fr: `fiches sur ${FICHE_HIGHLIGHTS.length}`, wo: `fiches ci ${FICHE_HIGHLIGHTS.length}` },
    { icon: 'help-circle-outline', value: mythsAnswered.length + scenariosAnswered.length + symptomReflexAnswered.length, fr: 'quiz réussis', wo: 'quiz yu nga tontu' },
    { icon: 'alphabetical-variant', value: glossaryGameAnswered.length + countRewarded(rewarded, 'glossary_term'), fr: 'mots appris', wo: 'baat yu nga jàng' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton />
        <Text style={styles.title}>{wo ? 'Sama njàng' : 'Mon apprentissage'}</Text>
        <Text style={styles.subtitle}>
          {wo
            ? 'Li nga jàng, li nga xam : dafay des fii, ci sa téléphone, ngir nga mën a dellu ci saa su la neexee.'
            : 'Ce que tu as lu et appris reste ici, sur ton téléphone, pour y revenir quand tu veux.'}
        </Text>

        <View style={styles.statsGrid}>
          {stats.map((s) => (
            <View key={s.fr} style={styles.stat}>
              <MaterialCommunityIcons name={s.icon as never} size={18} color={colors.deepGreen} />
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{wo ? s.wo : s.fr}</Text>
            </View>
          ))}
        </View>

        {categories.length > 0 && !discreteMode ? (
          <Text style={styles.hint}>
            {wo ? 'Yi nga gën a jàng : ' : 'Les thèmes que tu as explorés : '}
            {categories.slice(0, 5).join(', ')}.
          </Text>
        ) : null}

        {unreadInCategories.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>{wo ? 'Ngir jàng ba yàgg' : 'Pour continuer'}</Text>
            {unreadInCategories.map((a) => (
              <Pressable key={a.id} style={styles.row} onPress={() => router.push(`/bibliotheque/${a.id}` as never)} accessibilityRole="button">
                <Text style={styles.rowTitle}>{wo ? a.titleWo : a.title}</Text>
                <Feather name="chevron-right" size={18} color={colors.mutedText} />
              </Pressable>
            ))}
          </>
        ) : null}

        <Text style={styles.sectionTitle}>{wo ? 'Li nga jàng' : 'Déjà lus'}</Text>
        {readArticles.length === 0 ? (
          <Text style={styles.hint}>
            {wo ? 'Jàngal ab article ba mu jeex : dina feeñ fii.' : 'Lis un article jusqu’au bout : il apparaîtra ici.'}
          </Text>
        ) : discreteMode ? (
          <Text style={styles.hint}>{wo ? 'Mode nëbbu : tur yi nëbbu nañu.' : 'Mode discret : les titres sont masqués.'}</Text>
        ) : (
          readArticles.slice(0, 30).map((a) => (
            <Pressable key={a.id} style={styles.row} onPress={() => router.push(`/bibliotheque/${a.id}` as never)} accessibilityRole="button">
              <Feather name="check" size={16} color={colors.deepGreen} />
              <Text style={styles.rowTitle}>{wo ? a.titleWo : a.title}</Text>
              <Feather name="chevron-right" size={18} color={colors.mutedText} />
            </Pressable>
          ))
        )}

        <View style={styles.links}>
          {[
            { route: '/mes-fiches', icon: 'file-document-outline', fr: 'Mes fiches synthétiques', wo: 'Sama fiches yu woyof' },
            { route: '/jeux', icon: 'gamepad-variant-outline', fr: 'Jeux et quiz', wo: 'Fo ak quiz' },
            { route: '/glossaire', icon: 'alphabetical-variant', fr: 'Glossaire', wo: 'Glossaire' },
          ].map((l) => (
            <Pressable key={l.route} style={styles.linkCard} onPress={() => router.push(l.route as never)} accessibilityRole="button">
              <MaterialCommunityIcons name={l.icon as never} size={18} color={colors.copper} />
              <Text style={styles.linkText}>{wo ? l.wo : l.fr}</Text>
            </Pressable>
          ))}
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
  sectionTitle: { fontFamily: Fonts.serif, fontSize: 20, fontWeight: '700', color: colors.deepGreen, marginTop: 6 },
  hint: { fontSize: 13, lineHeight: 19, color: colors.mutedText },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stat: { flexGrow: 1, width: '46%', backgroundColor: colors.white, borderRadius: 16, padding: 12, gap: 2, borderWidth: 1, borderColor: colors.border },
  statValue: { fontFamily: Fonts.serif, fontSize: 26, fontWeight: '700', color: colors.deepGreen },
  statLabel: { fontSize: 12, color: colors.mutedText },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.white, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: colors.border },
  rowTitle: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.cocoa },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  linkCard: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.white, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: colors.border },
  linkText: { fontSize: 13, fontWeight: '600', color: colors.copper },
});
