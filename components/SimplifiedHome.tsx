import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { recommendedParcours } from '../data/parcoursCatalog';

type Tile = {
  key: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  fr: string;
  wo: string;
  route: string;
  highlight?: boolean;
};

type Props = {
  greetingPrefix: string;
  greetingName: string;
  /** Situation de vie après garde-fou d'âge (voir home-main). */
  lifeSituation: string | null;
  /** Suggestion « code d'ouverture » de l'accueil, la seule gardée ici. */
  showLockHint: boolean;
  onDismissLockHint: () => void;
};

// Accueil du mode simplifié : un micro, 6 grandes tuiles et l'urgence.
// Pas de sections secondaires (suggestions, témoignages, parcours…).
export default function SimplifiedHome({
  greetingPrefix,
  greetingName,
  lifeSituation,
  showLockHint,
  onDismissLockHint,
}: Props) {
  const router = useRouter();
  const { language, selectedAge, userProfile, oralMode, toggleOralMode, discreteMode, toggleDiscreteMode, selectedNeeds } = useApp();
  const wo = language === 'wo';
  const pregnant = lifeSituation === 'pregnant' || userProfile.pregnancyStatus === 'pregnant';
  const parcours = recommendedParcours({
    lifeSituation: lifeSituation,
    selectedAge,
    pregnancyStatus: userProfile.pregnancyStatus,
    needs: selectedNeeds,
    healthConditions: userProfile.healthConditions,
  });

  const tiles: Tile[] = [
    pregnant
      ? discreteMode
        ? { key: 'cycle', icon: 'calendar-heart', fr: 'Mon suivi', wo: 'Sama topp', route: '/grossesse' }
        : { key: 'cycle', icon: 'baby-face-outline', fr: 'Ma grossesse', wo: 'Sama ëmb', route: '/grossesse' }
      : { key: 'cycle', icon: 'moon-waning-crescent', fr: 'Mon cycle', wo: 'Sama weer', route: '/suivi' },
    { key: 'chat', icon: 'message-text-outline', fr: 'Poser une question', wo: 'Laaj ab laaj', route: '/chat' },
    { key: 'audio', icon: 'headphones', fr: 'Écouter', wo: 'Déglu', route: '/audio' },
    { key: 'carte', icon: 'map-marker-outline', fr: 'Centre de santé', wo: 'Bérébu faju', route: '/carte' },
    { key: 'consultation', icon: 'clipboard-text-outline', fr: 'Préparer ma consultation', wo: 'Waajal sama consultation', route: '/ma-consultation' },
    {
      key: 'parcours',
      icon: 'map-outline',
      fr: 'Mon parcours',
      wo: 'Sama yoon',
      // Le parcours qui lui correspond directement, sinon la liste.
      route: parcours?.route ?? '/mes-parcours',
      highlight: true,
    },
  ];

  return (
    <View style={styles.wrap}>
      <View>
        <Text style={styles.greeting}>
          {greetingName ? `${greetingPrefix} ${greetingName}` : greetingPrefix.replace(/[,\s]+$/, '')}
        </Text>
        <Text style={styles.question}>{wo ? 'Lan nga bëgg def tey ?' : 'Que veux-tu faire aujourd’hui ?'}</Text>
      </View>

      <Pressable
        onPress={() => router.push('/chat?appel=1' as never)}
        style={({ pressed }) => [styles.voice, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <View style={styles.voiceIcon}>
          <MaterialCommunityIcons name="microphone" size={28} color={colors.white} />
        </View>
        <Text style={styles.voiceText}>{wo ? 'Waxal, maa ngi lay déglu' : 'Parle, je t’écoute'}</Text>
      </Pressable>

      {showLockHint ? (
        <View style={styles.hint}>
          <MaterialCommunityIcons name="lock-outline" size={22} color={colors.copper} />
          <Pressable onPress={() => router.push('/parametres?code=1' as never)} style={{ flex: 1 }} accessibilityRole="button">
            <Text style={styles.hintText}>
              {wo ? 'Defal ab code ngir ubbi sa app ?' : 'Mettre un code pour ouvrir ton application ?'}
            </Text>
          </Pressable>
          <Pressable onPress={onDismissLockHint} accessibilityRole="button" accessibilityLabel={wo ? 'Tëj' : 'Fermer'} style={styles.hintClose}>
            <MaterialCommunityIcons name="close" size={20} color={colors.mutedText} />
          </Pressable>
        </View>
      ) : null}

      <View style={styles.discreteRow}>
        <MaterialCommunityIcons name={discreteMode ? 'eye-off-outline' : 'eye-outline'} size={24} color={colors.deepGreen} />
        <Text style={styles.discreteText}>{wo ? 'Mode nëbbu' : 'Mode discret'}</Text>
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
            onPress={() => router.push(tile.route as never)}
            style={({ pressed }) => [styles.tile, tile.highlight && styles.tileHighlight, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <View style={[styles.tileIcon, tile.highlight && styles.tileIconHighlight]}>
              <MaterialCommunityIcons name={tile.icon} size={28} color={colors.deepGreen} />
            </View>
            <Text style={styles.tileLabel}>{wo ? tile.wo : tile.fr}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        onPress={() => router.push('/urgence' as never)}
        style={({ pressed }) => [styles.emergency, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <MaterialCommunityIcons name="phone-alert" size={26} color={colors.white} />
        <Text style={styles.emergencyText}>{wo ? 'Lu jamp (urgence)' : 'Urgence'}</Text>
      </Pressable>

      {oralMode ? (
        <View style={styles.audioBar}>
          <MaterialCommunityIcons name="volume-high" size={20} color={colors.deepGreen} />
          <Text style={styles.audioText}>{wo ? 'Jàng ci kàddu ubbi na' : 'Lecture à voix haute activée'}</Text>
          <Pressable onPress={toggleOralMode} accessibilityRole="button" style={styles.audioBtn}>
            <Text style={styles.audioBtnText}>{wo ? 'Taxawal' : 'Couper'}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 18 },
  greeting: { fontSize: 28, fontWeight: '700', color: colors.deepGreen },
  question: { fontSize: 16, color: colors.mutedText, marginTop: 4 },
  voice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: '#E6DBCA',
    backgroundColor: colors.white,
  },
  voiceIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceText: { flex: 1, fontSize: 17, fontWeight: '700', color: colors.deepGreen },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E6DBCA',
    backgroundColor: colors.white,
  },
  hintText: { fontSize: 16, fontWeight: '600', color: colors.deepGreen },
  hintClose: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  discreteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingHorizontal: 18,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E6DBCA',
    backgroundColor: colors.white,
  },
  discreteText: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.deepGreen },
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
  emergency: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    minHeight: 76,
    borderRadius: 24,
    backgroundColor: '#9C2F1F',
  },
  emergencyText: { fontSize: 18, fontWeight: '700', color: colors.white },
  audioBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E6DBCA',
    backgroundColor: colors.white,
  },
  audioText: { flex: 1, fontSize: 15, color: colors.cocoa },
  audioBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  audioBtnText: { fontSize: 15, fontWeight: '700', color: colors.copper },
  pressed: { opacity: 0.88 },
});
