import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import BackButton from '../components/BackButton';
import SafeAreaView from '../components/SafeAreaView';
import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { useSoftWords } from '../hooks/useSoftWords';
import { PARCOURS_CATALOG, recommendedParcours } from '../data/parcoursCatalog';

export default function MesParcoursScreen() {
  const router = useRouter();
  const { language, lifeSituation, selectedAge, userProfile, selectedNeeds } = useApp();
  const wo = language === 'wo';
  const soft = useSoftWords();
  const recommended = recommendedParcours({
    lifeSituation: lifeSituation,
    selectedAge,
    pregnancyStatus: userProfile.pregnancyStatus,
    needs: selectedNeeds,
    healthConditions: userProfile.healthConditions,
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton />
        <Text style={styles.title}>{wo ? 'Sama yoon yi' : 'Mes parcours'}</Text>
        <Text style={styles.subtitle}>
          {wo
            ? 'Benn yoon ci benn jamono ci dund gi : li nga wara xam, ay digal ak kañ nga wara dem seetlu.'
            : 'Un parcours pour chaque étape de la vie : l’essentiel, des conseils et quand consulter.'}
        </Text>

        {PARCOURS_CATALOG.map((entry) => {
          const isRecommended = recommended?.id === entry.id;
          return (
            <Pressable
              key={entry.id}
              onPress={() => router.push(entry.route as never)}
              style={({ pressed }) => [styles.card, isRecommended && styles.cardRecommended, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <View style={styles.icon}>
                <MaterialCommunityIcons name={entry.icon as never} size={22} color={colors.deepGreen} />
              </View>
              <View style={{ flex: 1 }}>
                {isRecommended ? (
                  <Text style={styles.badge}>{wo ? 'Ngir yaw' : 'Pour toi'}</Text>
                ) : null}
                <Text style={styles.cardTitle}>{wo ? entry.wo : soft(entry.fr)}</Text>
                <Text style={styles.cardDesc}>{wo ? entry.descWo : soft(entry.descFr)}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={22} color={colors.copper} />
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.beige },
  content: { padding: 20, paddingBottom: 120, gap: 12 },
  title: { fontSize: 32, fontWeight: '700', color: colors.deepGreen },
  subtitle: { fontSize: 17, lineHeight: 25, color: colors.mutedText, marginBottom: 6 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E6DBCA',
    backgroundColor: colors.white,
  },
  cardRecommended: { borderColor: colors.copper, borderWidth: 1.5, backgroundColor: '#FBEEE4' },
  pressed: { opacity: 0.88 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0EAD9',
  },
  badge: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.copper,
    marginBottom: 2,
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: colors.deepGreen },
  cardDesc: { fontSize: 14, lineHeight: 20, color: colors.mutedText, marginTop: 2 },
});
