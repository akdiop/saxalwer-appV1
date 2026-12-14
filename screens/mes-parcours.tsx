import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import ScreenHeader from '../components/ScreenHeader';
import SafeAreaView from '../components/SafeAreaView';
import { SW, SwCard, SwHero, SwIntro, SwSectionTitle } from '../components/ui/SamaWer';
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

  const others = PARCOURS_CATALOG.filter((entry) => entry.id !== recommended?.id);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader
          title={wo ? 'Samay yoon (parcours)' : 'Mes parcours'}
          subtitle={wo ? 'Ab yoon ngir tappaat bu nekk' : 'Un chemin pour chaque étape'}
        />
        <SwIntro>
          {wo
            ? 'Li gën a am solo, ay digal, ak kañ lay seetal doktoor. Mën nga dox ndànk-ndànk.'
            : 'L’essentiel, des conseils, et quand consulter. Tu peux avancer à petits pas.'}
        </SwIntro>

        {recommended ? (
          <Pressable onPress={() => router.push(recommended.route as never)} accessibilityRole="button">
            <SwHero
              label={wo ? 'Ngir yaw' : 'Pour toi'}
              title={wo ? recommended.wo : soft(recommended.fr)}
              text={wo ? recommended.descWo : soft(recommended.descFr)}
              titleSize={24}
            >
              <Text style={styles.heroLink}>{wo ? 'Ubbi ›' : 'Ouvrir ›'}</Text>
            </SwHero>
          </Pressable>
        ) : null}

        <SwSectionTitle>{wo ? 'Yoon yi yépp' : recommended ? 'Les autres parcours' : 'Tous les parcours'}</SwSectionTitle>
        {others.map((entry, index) => (
          <SwCard
            key={entry.id}
            icon={entry.icon as never}
            warm={index % 2 === 1}
            title={wo ? entry.wo : soft(entry.fr)}
            text={wo ? entry.descWo : soft(entry.descFr)}
            onPress={() => router.push(entry.route as never)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: SW.bg },
  content: { padding: 20, paddingBottom: 120, gap: 14 },
  heroLink: { fontSize: 15, fontWeight: '700', color: SW.heroTitle, marginTop: 2 },
});
