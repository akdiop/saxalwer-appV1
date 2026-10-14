import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import BackButton from '../components/BackButton';
import { colors } from '../constants/colors';
import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { useSecureCollection } from '../hooks/useSecureCollection';
import { confirmAction } from '../utils/confirm';
import {
  HEALTH_GOALS_KEY,
  MAX_ACTIVE_GOALS,
  activeGoals,
  buildGoal,
  goalSuggestions,
  isoDay,
  parseGoals,
  toggleCheckin,
  weekProgress,
  weekStreak,
  type GoalRhythm,
  type HealthGoal,
} from '../utils/healthGoals';
import { scheduleGoalReminders } from '../utils/pushNotifications';

export default function ObjectifsScreen() {
  const { language, lifeSituation } = useApp();
  const wo = language === 'wo';
  const { items: goals, ready, update } = useSecureCollection<HealthGoal>(HEALTH_GOALS_KEY, parseGoals);
  const active = activeGoals(goals);
  const [title, setTitle] = React.useState('');
  const [rhythm, setRhythm] = React.useState<GoalRhythm>('weekly');
  const [target, setTarget] = React.useState(3);
  const today = isoDay();
  const full = active.length >= MAX_ACTIVE_GOALS;

  React.useEffect(() => {
    if (ready) void scheduleGoalReminders(goals, wo);
  }, [ready, goals, wo]);

  const addGoal = (input: { title: string; rhythm: GoalRhythm; target: number }) => {
    const goal = buildGoal(input);
    if (!goal || full) return;
    update((list) => [goal, ...list]);
    setTitle('');
  };

  const archive = async (goal: HealthGoal) => {
    const confirmed = await confirmAction({
      title: wo ? 'Jeexal jubluwaay bii ?' : 'Terminer cet objectif ?',
      message: wo ? 'Sa njaxas dina des ci say ndam.' : 'Tes progrès restent comptés dans tes réussites.',
      confirmLabel: wo ? 'Jeexal' : 'Terminer',
      cancelLabel: wo ? 'Bàyyi' : 'Annuler',
    });
    if (confirmed) update((list) => list.map((g) => (g.id === goal.id ? { ...g, archivedAt: Date.now() } : g)));
  };

  const suggestions = goalSuggestions(lifeSituation).filter((s) => !active.some((g) => g.title === s.fr || g.title === s.wo));

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <BackButton />
        <Text style={styles.title}>{wo ? 'Sama jubluwaay wér-gu-yaram' : 'Mes objectifs santé'}</Text>
        <Text style={styles.subtitle}>
          {wo
            ? 'Ay jubluwaay yu ndaw te yomb. Bësal « Def naa ko » bés bu nga ko defee.'
            : 'Des buts simples et atteignables. Appuie sur « Fait » les jours où tu l’as fait.'}
        </Text>

        {active.map((g) => {
          const progress = weekProgress(g);
          const streak = weekStreak(g);
          const doneToday = g.checkins.includes(today);
          return (
            <View key={g.id} style={styles.card}>
              <View style={styles.cardHead}>
                <Text style={styles.goalTitle}>{g.title}</Text>
                <Pressable onPress={() => archive(g)} hitSlop={8} accessibilityRole="button" accessibilityLabel={wo ? 'Jeexal' : 'Terminer'}>
                  <Feather name="archive" size={16} color={colors.mutedText} />
                </Pressable>
              </View>
              <Text style={styles.meta}>
                {wo
                  ? `Ayu-bés bii : ${progress.done}/${progress.target}${streak > 1 ? ` · ${streak} ayu-bés yu toppante` : ''}`
                  : `Cette semaine : ${progress.done}/${progress.target}${streak > 1 ? ` · ${streak} semaines d’affilée` : ''}`}
              </Text>
              <View style={styles.bar}>
                <View style={[styles.barFill, { width: `${Math.min(100, Math.round((progress.done / progress.target) * 100))}%` }]} />
              </View>
              <View style={styles.row}>
                <Pressable
                  onPress={() => update((list) => list.map((x) => (x.id === g.id ? toggleCheckin(x, today) : x)))}
                  style={[styles.checkButton, doneToday && styles.checkButtonOn]}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: doneToday }}
                >
                  <Feather name={doneToday ? 'check-circle' : 'circle'} size={16} color={doneToday ? colors.white : colors.deepGreen} />
                  <Text style={[styles.checkText, doneToday && styles.checkTextOn]}>
                    {doneToday ? (wo ? 'Def naa ko tey' : 'Fait aujourd’hui') : wo ? 'Def naa ko' : 'Fait'}
                  </Text>
                </Pressable>
                <View style={styles.reminder}>
                  <Text style={styles.reminderText}>{wo ? 'Fàttali' : 'Rappel'}</Text>
                  <Switch
                    value={g.reminder}
                    onValueChange={(value) => {
                      update((list) => list.map((x) => (x.id === g.id ? { ...x, reminder: value } : x)));
                    }}
                    trackColor={{ false: '#D7CBB9', true: '#A7C2B6' }}
                    thumbColor={g.reminder ? colors.deepGreen : colors.white}
                  />
                </View>
              </View>
              {progress.reached ? (
                <Text style={styles.success}>{wo ? 'Jubluwaay bi am na ci ayu-bés bii. Bravo !' : 'Objectif atteint cette semaine. Bravo !'}</Text>
              ) : null}
            </View>
          );
        })}

        {!full ? (
          <>
            {suggestions.length > 0 ? (
              <>
                <Text style={styles.sectionTitle}>{wo ? 'Ay xalaat' : 'Idées pour toi'}</Text>
                <View style={styles.chips}>
                  {suggestions.slice(0, 5).map((s) => (
                    <Pressable
                      key={s.fr}
                      onPress={() => addGoal({ title: wo ? s.wo : s.fr, rhythm: s.rhythm, target: s.target })}
                      style={styles.chip}
                      accessibilityRole="button"
                    >
                      <Feather name="plus" size={13} color={colors.deepGreen} />
                      <Text style={styles.chipText}>{wo ? s.wo : s.fr}</Text>
                    </Pressable>
                  ))}
                </View>
              </>
            ) : null}

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>{wo ? 'Sama jubluwaay' : 'Mon propre objectif'}</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder={wo ? 'Misaal : lekk ay doom-garab bés bu nekk' : 'Ex. : manger un fruit chaque jour'}
                placeholderTextColor={colors.mutedText}
                style={styles.input}
              />
              <View style={styles.chips}>
                {(
                  [
                    ['daily', 'Presque chaque jour', 'Lu ëpp ci bés yi', 5],
                    ['weekly', 'Quelques fois par semaine', 'Ay yoon ci ayu-bés', 3],
                  ] as const
                ).map(([id, fr, w, t]) => (
                  <Pressable
                    key={id}
                    onPress={() => {
                      setRhythm(id);
                      setTarget(t);
                    }}
                    style={[styles.chip, rhythm === id && styles.chipOn]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: rhythm === id }}
                  >
                    <Text style={[styles.chipText, rhythm === id && styles.chipTextOn]}>{wo ? w : fr}</Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.row}>
                <Text style={styles.meta}>{wo ? 'Yoon ci ayu-bés :' : 'Fois par semaine :'}</Text>
                <View style={styles.stepper}>
                  <Pressable onPress={() => setTarget((t) => Math.max(1, t - 1))} style={styles.stepBtn} accessibilityRole="button" accessibilityLabel="-">
                    <Feather name="minus" size={14} color={colors.deepGreen} />
                  </Pressable>
                  <Text style={styles.stepValue}>{target}</Text>
                  <Pressable onPress={() => setTarget((t) => Math.min(7, t + 1))} style={styles.stepBtn} accessibilityRole="button" accessibilityLabel="+">
                    <Feather name="plus" size={14} color={colors.deepGreen} />
                  </Pressable>
                </View>
              </View>
              <Pressable
                onPress={() => addGoal({ title, rhythm, target })}
                disabled={!title.trim()}
                style={[styles.primaryButton, !title.trim() && styles.buttonDisabled]}
                accessibilityRole="button"
              >
                <Text style={styles.primaryButtonText}>{wo ? 'Yokk jubluwaay bi' : 'Ajouter cet objectif'}</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <Text style={styles.note}>
            {wo
              ? `Am nga ${MAX_ACTIVE_GOALS} jubluwaay. Jeexal benn ngir yokk beneen.`
              : `Tu as ${MAX_ACTIVE_GOALS} objectifs en cours. Termines-en un pour en ajouter un autre.`}
          </Text>
        )}

        <View style={styles.helpCard}>
          <MaterialCommunityIcons name="bell-outline" size={18} color={colors.deepGreen} />
          <Text style={styles.helpText}>
            {wo
              ? 'Fàttali bi dafay ñëw ci 19 waxtu, te dafay wax rekk « Benn simili ngir sa bopp tey ? ». Kenn du gis sa jubluwaay.'
              : 'Le rappel arrive à 19 h et dit seulement « Un petit moment pour toi aujourd’hui ? ». Ton objectif n’apparaît jamais sur l’écran verrouillé.'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.beige },
  content: { padding: 20, paddingBottom: 120, gap: 14 },
  title: { fontFamily: Fonts.serif, fontSize: 30, fontWeight: '700', color: colors.deepGreen },
  subtitle: { fontSize: 15, lineHeight: 22, color: colors.mutedText },
  sectionTitle: { fontFamily: Fonts.serif, fontSize: 20, fontWeight: '700', color: colors.deepGreen },
  card: { backgroundColor: colors.white, borderRadius: 20, padding: 16, gap: 10, borderWidth: 1, borderColor: colors.border },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  goalTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.cocoa },
  meta: { fontSize: 13, color: colors.mutedText },
  bar: { height: 8, borderRadius: 999, backgroundColor: 'rgba(26,60,52,0.1)', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 999, backgroundColor: colors.gold },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  checkButton: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9, borderWidth: 1, borderColor: colors.deepGreen },
  checkButtonOn: { backgroundColor: colors.deepGreen },
  checkText: { fontSize: 14, fontWeight: '700', color: colors.deepGreen },
  checkTextOn: { color: colors.white },
  reminder: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  reminderText: { fontSize: 13, color: colors.mutedText },
  success: { fontSize: 13, color: colors.deepGreen, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.border, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: colors.white },
  chipOn: { backgroundColor: colors.deepGreen, borderColor: colors.deepGreen },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.deepGreen },
  chipTextOn: { color: colors.white },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: colors.cocoa, backgroundColor: colors.linen },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontSize: 16, fontWeight: '700', color: colors.cocoa, minWidth: 16, textAlign: 'center' },
  primaryButton: { backgroundColor: colors.terracotta, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  buttonDisabled: { opacity: 0.45 },
  primaryButtonText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  note: { fontSize: 13, lineHeight: 19, color: colors.mutedText },
  helpCard: { flexDirection: 'row', gap: 10, backgroundColor: 'rgba(26,60,52,0.06)', borderRadius: 16, padding: 14, alignItems: 'flex-start' },
  helpText: { flex: 1, fontSize: 13, lineHeight: 19, color: colors.cocoa },
});
