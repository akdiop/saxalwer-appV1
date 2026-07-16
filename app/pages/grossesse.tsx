import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Fonts } from '../../constants/theme';
import { useApp } from '../../context/appcontext';

const BASE = {
  beige: '#F5F1E6',
  deepGreen: '#0F3D2E',
  terracotta: '#C26A3D',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  gold: '#D4AF37',
  card: '#FFFFFF',
} as const;

type Trimester = {
  id: string;
  range: [number, number];
  label: string;
  labelWo: string;
  desc: string;
  descWo: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
};

const TRIMESTERS: Trimester[] = [
  {
    id: 't1',
    range: [1, 13],
    label: '1er trimestre',
    labelWo: 'Njëkk trimestre',
    desc: 'Fatigue, nausées possibles, premiers rendez-vous prénataux à prévoir.',
    descWo: 'Nuul, xel du dal, waajal njëkk rendez-vous yi.',
    icon: 'seed-outline',
  },
  {
    id: 't2',
    range: [14, 27],
    label: '2e trimestre',
    labelWo: 'Ñaareelu trimestre',
    desc: 'L’énergie revient souvent, le ventre s’arrondit, premiers mouvements du bébé.',
    descWo: 'Doole dafay dellusi, biir bi dafay yokku, doom bi dafay yëngu.',
    icon: 'flower-outline',
  },
  {
    id: 't3',
    range: [28, 42],
    label: '3e trimestre',
    labelWo: 'Ñetteelu trimestre',
    desc: 'Derniers préparatifs : plan de naissance, sac de maternité, consultations rapprochées.',
    descWo: 'Waajal bu mujj : plan njuddu, sac gi, wottu bu jege.',
    icon: 'baby-face-outline',
  },
];

function parseDueDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function computeWeekFromDueDate(dueDate: Date, today: Date): number {
  const totalDays = 280; // 40 semaines de grossesse (date de terme - 280 jours = début estimé)
  const daysUntilDue = Math.floor((dueDate.getTime() - today.getTime()) / 86400000);
  const daysElapsed = totalDays - daysUntilDue;
  const week = Math.floor(daysElapsed / 7) + 1;
  return Math.min(Math.max(week, 1), 42);
}

export default function GrossesseScreen() {
  const router = useRouter();
  const { userProfile, language, discreteMode } = useApp();
  const wo = language === 'wo';

  const today = useMemo(() => {
    const next = new Date();
    next.setHours(0, 0, 0, 0);
    return next;
  }, []);

  const status = userProfile.pregnancyStatus;
  const isPregnant = status === 'pregnant';
  const isPostpartum = status === 'postpartum';

  const dueDate = useMemo(() => parseDueDate(userProfile.pregnancyDueDate), [userProfile.pregnancyDueDate]);
  const manualWeeks = useMemo(() => {
    const match = userProfile.pregnancyWeeks?.match(/\d+/);
    return match ? parseInt(match[0], 10) : null;
  }, [userProfile.pregnancyWeeks]);

  const currentWeek = useMemo(() => {
    if (isPregnant && dueDate) return computeWeekFromDueDate(dueDate, today);
    if (isPregnant || isPostpartum) return manualWeeks;
    return null;
  }, [isPregnant, isPostpartum, dueDate, today, manualWeeks]);

  const daysUntilDue =
    isPregnant && dueDate ? Math.max(0, Math.floor((dueDate.getTime() - today.getTime()) / 86400000)) : null;

  const currentTrimester =
    isPregnant && currentWeek
      ? TRIMESTERS.find((t) => currentWeek >= t.range[0] && currentWeek <= t.range[1]) ?? TRIMESTERS[2]
      : null;

  const hasProfileData = isPregnant || isPostpartum;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <Pressable
            style={styles.back}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Dellu' : 'Retour'}
          >
            <Feather name="chevron-left" size={20} color={BASE.deepGreen} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{wo ? 'Wottu gatt gi' : 'Suivi de grossesse'}</Text>
            <Text style={styles.subtitle}>
              {wo ? 'Semaine ci semaine, ci sa waxtu' : 'Semaine après semaine, à ton rythme'}
            </Text>
          </View>
        </View>

        {!hasProfileData ? (
          <View style={[styles.promptCard, discreteMode && styles.blurred]}>
            <View style={styles.promptIconWrap}>
              <Feather name="calendar" size={20} color={BASE.copper} />
            </View>
            <View style={styles.promptTextWrap}>
              <Text style={styles.promptTitle}>
                {wo ? 'Bindal sa statut grossesse' : 'Renseigne ton statut de grossesse'}
              </Text>
              <Text style={styles.promptDesc}>
                {wo
                  ? 'Ngir am wottu bu jëm ci yow, bindal sa statut ak sa bés ci profil bi.'
                  : 'Pour un suivi vraiment adapté à toi, indique ton statut et tes dates dans ton profil.'}
              </Text>
            </View>
            <Pressable style={styles.promptButton} onPress={() => router.push('/edit-profile' as never)}>
              <Text style={styles.promptButtonText}>{wo ? 'Bindal' : 'Renseigner'}</Text>
            </Pressable>
          </View>
        ) : isPregnant ? (
          <View style={[styles.heroCard, discreteMode && styles.blurred]}>
            <View style={styles.heroIconWrap}>
              <MaterialCommunityIcons name="baby-face-outline" size={22} color={BASE.copper} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>
                {currentWeek
                  ? wo
                    ? `Semaine ${currentWeek}`
                    : `Semaine ${currentWeek} de grossesse`
                  : wo
                    ? 'Sama gatt'
                    : 'Ma grossesse'}
              </Text>
              <Text style={styles.heroSubtitle}>
                {currentTrimester ? (wo ? currentTrimester.labelWo : currentTrimester.label) : ''}
                {daysUntilDue !== null
                  ? wo
                    ? ` · ${daysUntilDue} fan la bés bu muñ`
                    : ` · ${daysUntilDue} jours avant le terme`
                  : ''}
              </Text>
            </View>
            <Pressable
              style={styles.heroEditBtn}
              onPress={() => router.push('/edit-profile' as never)}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Soppi' : 'Modifier'}
            >
              <Feather name="edit-2" size={14} color={BASE.deepGreen} />
            </Pressable>
          </View>
        ) : (
          <View style={[styles.heroCard, discreteMode && styles.blurred]}>
            <View style={styles.heroIconWrap}>
              <MaterialCommunityIcons name="hand-heart-outline" size={22} color={BASE.copper} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>
                {currentWeek
                  ? wo
                    ? `Semaine ${currentWeek} ginnaaw wasin`
                    : `Semaine ${currentWeek} post-partum`
                  : wo
                    ? 'Ginnaaw wasin'
                    : 'Post-partum'}
              </Text>
              <Text style={styles.heroSubtitle}>
                {wo ? 'Sa yaram dafay yeesal boppam, ndank ndank' : 'Ton corps se remet, doucement, à son rythme'}
              </Text>
            </View>
            <Pressable
              style={styles.heroEditBtn}
              onPress={() => router.push('/edit-profile' as never)}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Soppi' : 'Modifier'}
            >
              <Feather name="edit-2" size={14} color={BASE.deepGreen} />
            </Pressable>
          </View>
        )}

        {isPregnant ? (
          <View style={{ gap: 10 }}>
            <Text style={styles.sectionHeading}>{wo ? 'Yoon yi ci gatt gi' : 'Les trimestres de ta grossesse'}</Text>
            {TRIMESTERS.map((trimester) => {
              const isCurrent = currentTrimester?.id === trimester.id;
              return (
                <View
                  key={trimester.id}
                  style={[styles.trimesterCard, isCurrent && styles.trimesterCardActive]}
                >
                  <View style={[styles.trimesterIconWrap, isCurrent && styles.trimesterIconWrapActive]}>
                    <MaterialCommunityIcons
                      name={trimester.icon}
                      size={18}
                      color={isCurrent ? '#FFFFFF' : BASE.deepGreen}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.trimesterTitle}>
                      {wo ? trimester.labelWo : trimester.label}
                      {isCurrent ? (wo ? ' · Tey' : ' · En cours') : ''}
                    </Text>
                    <Text style={styles.trimesterDesc}>{wo ? trimester.descWo : trimester.desc}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : null}

        <View style={{ gap: 10 }}>
          <Text style={styles.sectionHeading}>{wo ? 'Wàll yi ci kanam' : 'Prochaines étapes'}</Text>
          <View style={styles.actionsRow}>
            <Pressable style={styles.actionCard} onPress={() => router.push('/calendrier' as never)}>
              <Feather name="calendar" size={18} color={BASE.copper} />
              <Text style={styles.actionCardText}>
                {wo ? 'Rendez-vous yi' : 'Rendez-vous à prévoir'}
              </Text>
            </Pressable>
            <Pressable
              style={styles.actionCard}
              onPress={() => router.push('/bibliotheque?tag=Grossesse' as never)}
            >
              <Feather name="book-open" size={18} color={BASE.copper} />
              <Text style={styles.actionCardText}>{wo ? 'Jàngale yi' : 'Articles grossesse'}</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.disclaimer}>
          {wo
            ? 'Xibaar jàng rekk. Waxul ne dafa wuutu benn wottu médical.'
            : 'Information à visée éducative. Ne remplace pas un suivi médical.'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BASE.beige },
  scroll: { padding: 22, paddingBottom: 110, gap: 18 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  title: { fontSize: 24, fontWeight: '700', color: BASE.deepGreen, fontFamily: Fonts.serif },
  subtitle: { fontSize: 12, color: 'rgba(74,47,39,0.6)', marginTop: 2 },
  blurred: { opacity: 0.15 },
  promptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 20,
    padding: 16,
    backgroundColor: BASE.card,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  promptIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(181,98,42,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptTextWrap: { flex: 1 },
  promptTitle: { fontSize: 14, fontWeight: '700', color: BASE.deepGreen, marginBottom: 4 },
  promptDesc: { fontSize: 12, color: 'rgba(74,47,39,0.7)', lineHeight: 17 },
  promptButton: {
    borderRadius: 10,
    backgroundColor: BASE.deepGreen,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  promptButtonText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 20,
    padding: 16,
    backgroundColor: BASE.card,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  heroIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(181,98,42,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 17, fontWeight: '700', color: BASE.deepGreen, marginBottom: 3 },
  heroSubtitle: { fontSize: 12, color: 'rgba(74,47,39,0.65)' },
  heroEditBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15,61,46,0.08)',
  },
  sectionHeading: { fontSize: 16, fontWeight: '700', color: BASE.deepGreen },
  trimesterCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: 18,
    padding: 14,
    backgroundColor: BASE.card,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    marginBottom: 10,
  },
  trimesterCardActive: {
    borderColor: BASE.copper,
    borderWidth: 1.5,
  },
  trimesterIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(15,61,46,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trimesterIconWrapActive: {
    backgroundColor: BASE.copper,
  },
  trimesterTitle: { fontSize: 14, fontWeight: '700', color: BASE.deepGreen, marginBottom: 4 },
  trimesterDesc: { fontSize: 12, color: 'rgba(74,47,39,0.7)', lineHeight: 17 },
  actionsRow: { flexDirection: 'row', gap: 10 },
  actionCard: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    borderRadius: 16,
    padding: 14,
    backgroundColor: BASE.card,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  actionCardText: { fontSize: 12, fontWeight: '700', color: BASE.deepGreen, textAlign: 'center' },
  disclaimer: {
    fontSize: 11,
    fontStyle: 'italic',
    color: 'rgba(74,47,39,0.55)',
    textAlign: 'center',
  },
});
