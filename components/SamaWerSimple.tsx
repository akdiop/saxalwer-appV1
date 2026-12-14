import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { ARTICLES } from '../data/articles';
import { speak } from '../utils/speech';

type Tile = {
  key: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  fr: string;
  wo: string;
  onPress: () => void;
  highlight?: boolean;
};

// SamaWér en mode simplifié : pas d'onglets ni de listes, 6 grandes tuiles,
// « Cacher mon contenu » (mode discret global) et un lien profil.
// Le reste (historique, objectifs, réseau de confiance…) reste en Complet.
export default function SamaWerSimple() {
  const router = useRouter();
  const { language, favorites, discreteMode, toggleDiscreteMode, oralMode } = useApp();
  const wo = language === 'wo';
  const [showFavorites, setShowFavorites] = React.useState(false);

  const favoriteArticles = favorites
    .map((id) => ARTICLES.find((article) => article.id === id))
    .filter((article): article is (typeof ARTICLES)[number] => Boolean(article));

  const tiles: Tile[] = [
    { key: 'journal', icon: 'pencil-outline', fr: 'Écrire mon journal', wo: 'Bind sama journal', onPress: () => router.push('/journal' as never), highlight: true },
    { key: 'calm', icon: 'headphones', fr: 'Me calmer', wo: 'Dalal sama xel', onPress: () => router.push('/audio' as never) },
    { key: 'favorites', icon: 'heart-outline', fr: 'Mes favoris', wo: 'Li ma denc', onPress: () => setShowFavorites((v) => !v) },
    { key: 'consultation', icon: 'clipboard-text-outline', fr: 'Ma consultation', wo: 'Sama consultation', onPress: () => router.push('/ma-consultation' as never) },
    { key: 'graines', icon: 'sprout-outline', fr: 'Mes graines', wo: 'Samay doomi jiwu (graines)', onPress: () => router.push('/graines' as never) },
    { key: 'pas-seule', icon: 'account-group-outline', fr: 'Je ne suis pas seule', wo: 'Man kese nekkuma ci', onPress: () => router.push('/pas-seule' as never) },
  ];

  return (
    <View style={styles.wrap}>
      <Text style={styles.question}>
        {wo ? 'Lan nga bëgg def ?' : 'Que veux-tu faire ?'}
      </Text>

      <View style={styles.discreteRow}>
        <Text style={styles.discreteText}>{wo ? 'Nëbb li ci biir' : 'Cacher mon contenu'}</Text>
        <Switch
          value={discreteMode}
          onValueChange={toggleDiscreteMode}
          thumbColor="#FFFFFF"
          trackColor={{ false: 'rgba(74,47,39,0.2)', true: colors.deepGreen }}
          accessibilityLabel={wo ? 'Mode nëbbu' : 'Mode discret'}
        />
      </View>

      <View style={styles.grid}>
        {tiles.map((tile) => (
          <Pressable
            key={tile.key}
            onPress={() => {
              tile.onPress();
              if (oralMode) speak(wo ? tile.wo : tile.fr, { wo });
            }}
            style={({ pressed }) => [styles.tile, tile.highlight && styles.tileHighlight, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityState={tile.key === 'favorites' ? { expanded: showFavorites } : undefined}
          >
            <View style={[styles.tileIcon, tile.highlight && styles.tileIconHighlight]}>
              <MaterialCommunityIcons name={tile.icon} size={28} color={colors.deepGreen} />
            </View>
            <Text style={styles.tileLabel}>{wo ? tile.wo : tile.fr}</Text>
          </Pressable>
        ))}
      </View>

      {showFavorites ? (
        <View style={styles.favorites}>
          {favoriteArticles.length === 0 ? (
            <Text style={styles.favoritesEmpty}>
              {wo
                ? 'Dara amul fii léegi. Bësal xol bi ci ab article ngir denc ko fii.'
                : 'Rien pour l’instant. Touche le cœur d’un article pour le garder ici.'}
            </Text>
          ) : (
            favoriteArticles.map((article) => (
              <Pressable
                key={article.id}
                onPress={() => router.push(`/bibliotheque/${article.id}` as never)}
                style={({ pressed }) => [styles.favoriteRow, pressed && styles.pressed]}
                accessibilityRole="button"
              >
                <Text style={styles.favoriteText} numberOfLines={2}>
                  {discreteMode ? (wo ? 'Article bi denc nañu ko' : 'Article gardé') : article.title}
                </Text>
                <MaterialCommunityIcons name="chevron-right" size={24} color={colors.deepGreen} />
              </Pressable>
            ))
          )}
        </View>
      ) : null}

      <Pressable
        onPress={() => router.push('/edit-profile' as never)}
        style={({ pressed }) => [styles.profileRow, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.profileText}>{wo ? 'Soppi sama profil' : 'Modifier mon profil'}</Text>
        <MaterialCommunityIcons name="chevron-right" size={26} color={colors.deepGreen} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 16, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 40 },
  question: { fontSize: 16, color: colors.mutedText },
  discreteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 64,
    paddingHorizontal: 18,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E6DBCA',
    backgroundColor: colors.white,
  },
  discreteText: { fontSize: 16, fontWeight: '700', color: colors.deepGreen },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: {
    width: '48%',
    flexGrow: 1,
    minHeight: 138,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#E6DBCA',
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 12,
  },
  tileHighlight: { borderColor: colors.copper, backgroundColor: '#FBEEE4' },
  tileIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F0EAD9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileIconHighlight: { backgroundColor: colors.white },
  tileLabel: { fontSize: 16, fontWeight: '700', color: colors.deepGreen, textAlign: 'center' },
  favorites: { gap: 8 },
  favoritesEmpty: { fontSize: 16, lineHeight: 23, color: colors.cocoa },
  favoriteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: colors.white,
  },
  favoriteText: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.deepGreen },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 64,
    paddingHorizontal: 18,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E6DBCA',
    backgroundColor: colors.white,
  },
  profileText: { fontSize: 16, fontWeight: '700', color: colors.deepGreen },
  pressed: { opacity: 0.88 },
});
