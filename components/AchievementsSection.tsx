import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { Fonts } from '../constants/theme';
import { useActionTracking } from '../context/ActionTrackingContext';
import { useApp } from '../context/appcontext';
import { useSeeds } from '../context/SeedsContext';
import { useConsultationJournal } from '../hooks/useConsultationJournal';
import { useSecureCollection } from '../hooks/useSecureCollection';
import { computeAchievements, countRewarded } from '../utils/achievements';
import { HEALTH_GOALS_KEY, parseGoals, weeksReached, type HealthGoal } from '../utils/healthGoals';
import { TRUSTED_CONTACTS_KEY, parseContacts, type TrustedContact } from '../utils/trustedContacts';

/** Mes réussites santé : jalons calculés à partir de ce qui a déjà été fait. */
export default function AchievementsSection() {
  const { language, journalEntries, mythsAnswered, glossaryGameAnswered, scenariosAnswered, symptomReflexAnswered } = useApp();
  const wo = language === 'wo';
  const { rewarded } = useSeeds();
  const { savedQuestions } = useActionTracking();
  const { journal } = useConsultationJournal();
  const { items: goals } = useSecureCollection<HealthGoal>(HEALTH_GOALS_KEY, parseGoals);
  const { items: contacts } = useSecureCollection<TrustedContact>(TRUSTED_CONTACTS_KEY, parseContacts);

  const achievements = computeAchievements({
    articlesRead: countRewarded(rewarded, 'article_read'),
    quizAnswers: mythsAnswered.length + glossaryGameAnswered.length + scenariosAnswered.length + symptomReflexAnswered.length,
    glossaryTerms: countRewarded(rewarded, 'glossary_term'),
    questionsSaved: savedQuestions.length,
    consultationNotes: journal.notes.length,
    barriersNamed: journal.reflections.length,
    goalWeeksReached: goals.reduce((sum, g) => sum + weeksReached(g), 0),
    trustedContacts: contacts.length,
    journalEntries: journalEntries.length,
  });
  const unlocked = achievements.filter((a) => a.unlocked).length;

  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>{wo ? 'Say ndam' : 'Mes réussites'}</Text>
      <Text style={styles.sub}>
        {wo ? `${unlocked} ci ${achievements.length} — jëmm bu nekk am na solo.` : `${unlocked} sur ${achievements.length} — chaque pas compte.`}
      </Text>
      <View style={styles.grid}>
        {achievements.map((a) => (
          <View key={a.id} style={[styles.badge, !a.unlocked && styles.badgeLocked]} accessible accessibilityLabel={`${wo ? a.wo : a.fr} ${a.current}/${a.goal}`}>
            <View style={[styles.icon, a.unlocked && styles.iconOn]}>
              <MaterialCommunityIcons name={a.icon as never} size={18} color={a.unlocked ? colors.deepGreen : colors.mutedText} />
            </View>
            <Text style={styles.badgeText} numberOfLines={3}>
              {wo ? a.wo : a.fr}
            </Text>
            {!a.unlocked && a.goal > 1 ? <Text style={styles.progress}>{`${a.current}/${a.goal}`}</Text> : null}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  sectionTitle: { fontFamily: Fonts.serif, fontSize: 22, fontWeight: '700', color: colors.deepGreen, marginTop: 8 },
  sub: { fontSize: 13, color: colors.mutedText },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: { width: '31%', flexGrow: 1, minWidth: 96, backgroundColor: colors.white, borderRadius: 16, padding: 10, gap: 6, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  badgeLocked: { opacity: 0.55, borderStyle: 'dashed' },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(26,60,52,0.06)' },
  iconOn: { backgroundColor: 'rgba(212,175,55,0.25)' },
  badgeText: { fontSize: 12, fontWeight: '600', color: colors.cocoa, textAlign: 'center' },
  progress: { fontSize: 11, color: colors.mutedText },
});
