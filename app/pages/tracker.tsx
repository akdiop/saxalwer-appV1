import { Feather, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SymptomLogger } from '../../components/SymptomLogger';
import type { SymptomEntry } from '../../context/appcontext';
import { useApp } from '../../context/appcontext';
import { usePredictiveNotifications } from '../../hooks/usepredictivenotification';

const BASE = {
  beige: '#F5F1E6',
  surface: '#FFFCF7',
  deepGreen: '#0F3D2E',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  gold: '#D4AF37',
};

const SERIF = Platform.OS === 'ios' ? 'CormorantGaramond-Bold' : 'serif';

type TrackerView = 'cycle' | 'journal' | 'pilule';

const MOODS = [
  { id: 'joyful', label: 'Joyeuse', labelWo: 'Neex', icon: 'sun', color: BASE.gold },
  { id: 'calm', label: 'Calme', labelWo: 'Dal', icon: 'moon', color: BASE.deepGreen },
  { id: 'neutral', label: 'Neutre', labelWo: 'Normal', icon: 'minus-circle', color: BASE.copper },
  { id: 'difficult', label: 'Difficile', labelWo: 'Metti', icon: 'frown', color: BASE.terracotta },
];

const FLOW = [
  { value: 0, fr: 'Aucun', wo: 'Amul' },
  { value: 1, fr: 'Leger', wo: 'Tuuti' },
  { value: 2, fr: 'Moyen', wo: 'Diggante' },
  { value: 3, fr: 'Abondant', wo: 'Bari' },
];

type PhaseId = 'menstruation' | 'folliculaire' | 'ovulation' | 'luteale';

type SeasonCard = {
  id: PhaseId;
  icon: React.ReactNode;
  tint: string;
  titleFr: string;
  titleWo: string;
  days: string;
  descFr: string;
  descWo: string;
};

function buildSeasons(periodLength: number, cycleLength: number): SeasonCard[] {
  const p = Math.max(2, Math.min(periodLength, cycleLength - 10));
  const ovu = Math.max(p + 2, cycleLength - 14);

  return [
    {
      id: 'menstruation',
      icon: <Feather name="droplet" size={20} color={BASE.terracotta} />,
      tint: `${BASE.terracotta}16`,
      titleFr: 'Menstruation',
      titleWo: 'Règles yi',
      days: `Jours 1-${p}`,
      descFr: 'Période de repos. Ton corps se renouvelle. Écoute-le et ralentis.',
      descWo: 'Waxtu noflaay la. Sa yaram dafay yeesu. Dégluel ko te wàññi doole.',
    },
    {
      id: 'folliculaire',
      icon: <Ionicons name="leaf-outline" size={20} color={BASE.deepGreen} />,
      tint: `${BASE.deepGreen}14`,
      titleFr: 'Phase Folliculaire',
      titleWo: 'Phase Folliculaire',
      days: `Jours ${p + 1}-${ovu - 1}`,
      descFr: "L'énergie remonte. C'est le moment idéal pour commencer de nouveaux projets.",
      descWo: 'Doole dafay dellusi. Waxtu bu baax la ngir tàmbali ay projet yu bees.',
    },
    {
      id: 'ovulation',
      icon: <Feather name="sun" size={20} color={BASE.gold} />,
      tint: `${BASE.gold}20`,
      titleFr: 'Ovulation',
      titleWo: 'Ovulation',
      days: `Jours ${ovu}-${ovu + 2}`,
      descFr: "Le pic d'énergie et de confiance. C'est la période la plus fertile du cycle.",
      descWo: 'Waxtu doole ji ëpp. Waxtu la boo gën a mën a ëmb ci cycle bi.',
    },
    {
      id: 'luteale',
      icon: <Feather name="moon" size={20} color={BASE.copper} />,
      tint: `${BASE.copper}16`,
      titleFr: 'Phase Lutéale',
      titleWo: 'Phase Lutéale',
      days: `Jours ${ovu + 3}-${cycleLength}`,
      descFr: 'Le corps ralentit doucement. Prends soin de toi et accorde-toi du calme.',
      descWo: 'Yaram wi dafay wàññiku ndànk. Toppatool sa bopp te jox sa bopp jàmm.',
    },
  ];
}

function phaseForDay(day: number, periodLength: number, cycleLength: number): PhaseId {
  const p = Math.max(2, Math.min(periodLength, cycleLength - 10));
  const ovu = Math.max(p + 2, cycleLength - 14);
  if (day <= p) return 'menstruation';
  if (day < ovu) return 'folliculaire';
  if (day <= ovu + 2) return 'ovulation';
  return 'luteale';
}

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function diffDays(a: Date, b: Date): number {
  return Math.floor((a.getTime() - b.getTime()) / 86400000);
}

function getDaysForMonth(currentDate: Date, mondayFirst = false) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = mondayFirst
    ? (firstDay.getDay() + 6) % 7
    : firstDay.getDay();

  const days: (Date | null)[] = [];

  for (let i = 0; i < startingDayOfWeek; i += 1) {
    days.push(null);
  }

  for (let i = 1; i <= daysInMonth; i += 1) {
    days.push(new Date(year, month, i));
  }

  return days;
}

function formatMonthYear(date: Date) {
  return new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export default function TrackerScreen() {
  const router = useRouter();
  const { cycleData, updateCycleData, language, discreteMode, toggleDiscreteMode } = useApp();
  usePredictiveNotifications();

  const wo = language === 'wo';
  const today = useMemo(() => {
    const next = new Date();
    next.setHours(0, 0, 0, 0);
    return next;
  }, []);

  const [view, setView] = useState<TrackerView>('cycle');
  const [selectedDay] = useState(() => today.getDate());
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedFlow, setSelectedFlow] = useState<number | null>(null);
  const [showSymptomLogger, setShowSymptomLogger] = useState(false);
  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [periodPickerMonth, setPeriodPickerMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [periodSelectedDateKey, setPeriodSelectedDateKey] = useState<string | null>(null);

  const cd = cycleData;
  const cycleLength = cd.cycleLength > 0 ? cd.cycleLength : null;
  const periodLength = cd.periodLength > 0 ? cd.periodLength : null;
  const lastPeriod = cd.lastPeriodDate ? new Date(cd.lastPeriodDate) : null;
  const isConfigured = !!lastPeriod;
  const cycleDay =
    lastPeriod && cycleLength
      ? Math.max(1, (diffDays(today, lastPeriod) % cycleLength + cycleLength) % cycleLength + 1)
      : null;

  const effectivePeriodLength = periodLength ?? 5;
  const effectiveCycleLength = cycleLength ?? 28;

  const seasons = useMemo(
    () => buildSeasons(effectivePeriodLength, effectiveCycleLength),
    [effectivePeriodLength, effectiveCycleLength]
  );
  const currentPhase = cycleDay
    ? phaseForDay(cycleDay, effectivePeriodLength, effectiveCycleLength)
    : null;

  const selectedDateKey = toDateKey(new Date(today.getFullYear(), today.getMonth(), selectedDay));

  const recordedPeriodDates = useMemo(() => new Set(cd.periodDates || []), [cd.periodDates]);

  type DayMark = 'period' | 'predicted' | 'ovulation' | null;
  const markForDate = (day: Date): DayMark => {
    const key = toDateKey(day);
    if (recordedPeriodDates.has(key)) return 'period';
    if (!lastPeriod) return null;

    const offset = diffDays(day, lastPeriod);
    if (offset >= 0 && offset < effectivePeriodLength) return 'period';
    if (!cycleLength) return null;

    const idx = ((offset % cycleLength) + cycleLength) % cycleLength;
    if (offset > 0 && idx < effectivePeriodLength) return 'predicted';
    const ovu = Math.max(effectivePeriodLength + 2, cycleLength - 14);
    if (offset > 0 && idx >= ovu - 1 && idx <= ovu + 1) return 'ovulation';
    return null;
  };

  const calendarDays = useMemo(() => getDaysForMonth(calendarMonth, true), [calendarMonth]);

  const pillStreak = useMemo(() => {
    let streak = 0;
    for (let i = 0; i < 30; i++) {
      const d = new Date(today.getTime() - i * 86400000);
      const key = toDateKey(d);
      if (cd.pillLogs?.[key]?.taken) streak += 1;
      else if (i > 0) break;
    }
    return streak;
  }, [cd.pillLogs, today]);

  const saveJournal = () => {
    setShowSymptomLogger(true);
  };

  const onSymptomSave = (symptoms: SymptomEntry[], notes?: string) => {
    const logs = { ...(cd.dailyLogs || {}) };
    logs[selectedDateKey] = {
      ...logs[selectedDateKey],
      mood: selectedMood || undefined,
      flow: selectedFlow,
      symptoms,
      notes,
    };
    updateCycleData({ dailyLogs: logs });
    setShowSymptomLogger(false);
  };

  const togglePill = (key: string) => {
    const logs = { ...(cd.pillLogs || {}) };
    if (logs[key]) {
      delete logs[key];
    } else {
      logs[key] = { taken: true, time: Date.now() };
    }
    updateCycleData({ pillLogs: logs });
  };

  const weekPills = useMemo(() => {
    const rows: { key: string; label: string; day: number }[] = [];
    const dayNames = wo ? ['Dib', 'Alt', 'Tal', 'Ala', 'Alx', 'Ajj', 'Gaa'] : ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000);
      rows.push({ key: toDateKey(d), day: d.getDate(), label: dayNames[d.getDay()] });
    }
    return rows;
  }, [today, wo]);

  const periodPickerDays = useMemo(() => getDaysForMonth(periodPickerMonth), [periodPickerMonth]);

  const views: TrackerView[] = cd.pillTracking ? ['cycle', 'journal', 'pilule'] : ['cycle', 'journal'];

  const openPeriodModal = () => {
    setPeriodPickerMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setPeriodSelectedDateKey(cd.lastPeriodDate ?? toDateKey(today));
    setShowPeriodModal(true);
  };

  const currentSeason = seasons.find((s) => s.id === currentPhase);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <Pressable style={styles.roundBtn} onPress={() => router.back()}>
            <Feather name="chevron-left" size={20} color={BASE.deepGreen} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{wo ? 'Suivi Cycle' : 'Suivi du Cycle'}</Text>
            <Text style={styles.subtitle}>{wo ? 'Sa boussole bu biir' : 'Ta boussole intérieure'}</Text>
          </View>
          <Pressable style={styles.roundBtn} onPress={openPeriodModal}>
            <Feather name="sliders" size={18} color={BASE.deepGreen} />
          </Pressable>
        </View>

        {!isConfigured ? (
          <Pressable style={styles.configBanner} onPress={openPeriodModal}>
            <View style={styles.configIconWrap}>
              <Feather name="calendar" size={20} color={BASE.copper} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.configTitle}>{wo ? 'Waajal sa cycle' : 'Configure ton cycle'}</Text>
              <Text style={styles.configSubtitle}>
                {wo
                  ? 'Joxe date sa règles yu mujj ngir suivi bu personnalisé'
                  : 'Indique la date de tes dernières règles pour un suivi personnalisé'}
              </Text>
            </View>
            <View style={styles.configBtn}>
              <Text style={styles.configBtnText}>{wo ? 'Tànn' : 'Choisir'}</Text>
            </View>
          </Pressable>
        ) : (
          <View style={[styles.configBanner, discreteMode && styles.blurred]}>
            <View style={styles.configIconWrap}>
              <Feather name="activity" size={20} color={BASE.copper} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.configTitle}>
                {cycleDay
                  ? wo
                    ? `Bésu cycle bi : ${cycleDay}`
                    : `Jour ${cycleDay} de ton cycle`
                  : wo
                    ? 'Cycle bi waajal na'
                    : 'Cycle configuré'}
              </Text>
              <Text style={styles.configSubtitle}>
                {currentSeason
                  ? wo
                    ? currentSeason.titleWo
                    : currentSeason.titleFr
                  : wo
                    ? `Règles yu mujj : ${cd.lastPeriodDate}`
                    : `Dernières règles : ${cd.lastPeriodDate}`}
              </Text>
            </View>
            <Pressable style={styles.configBtn} onPress={openPeriodModal}>
              <Text style={styles.configBtnText}>{wo ? 'Soppi' : 'Modifier'}</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.segment}>
          {views.map((v) => (
            <Pressable
              key={v}
              onPress={() => setView(v)}
              style={[styles.segmentBtn, view === v && styles.segmentBtnActive]}
            >
              <Text style={[styles.segmentText, view === v && styles.segmentTextActive]}>
                {v === 'cycle' ? (wo ? 'Sama Cycle' : 'Mon Cycle') : v === 'journal' ? 'Journal' : 'Pilule'}
              </Text>
            </Pressable>
          ))}
        </View>

        {view === 'cycle' ? (
          <>
            <View style={[styles.calendarCard, discreteMode && styles.blurred]}>
              <View style={styles.calendarHeader}>
                <Text style={styles.calendarTitle}>{formatMonthYear(calendarMonth)}</Text>
                <View style={styles.calendarNav}>
                  <Pressable
                    style={styles.calendarNavBtn}
                    onPress={() => setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}
                  >
                    <Feather name="chevron-left" size={18} color={BASE.deepGreen} />
                  </Pressable>
                  <Pressable
                    style={styles.calendarNavBtn}
                    onPress={() => setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
                  >
                    <Feather name="chevron-right" size={18} color={BASE.deepGreen} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.weekHeaderRow}>
                {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
                  <View key={`${d}-${i}`} style={styles.weekHeaderCell}>
                    <Text style={styles.weekHeaderText}>{d}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.daysGrid}>
                {calendarDays.map((day, index) => {
                  if (!day) {
                    return <View key={`empty-${index}`} style={styles.dayCell} />;
                  }

                  const isToday = toDateKey(day) === toDateKey(today);
                  const mark = markForDate(day);

                  return (
                    <View key={toDateKey(day)} style={styles.dayCell}>
                      <View
                        style={[
                          styles.dayInner,
                          mark === 'period' && styles.dayPeriod,
                          mark === 'predicted' && styles.dayPredicted,
                          isToday && styles.dayToday,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayText,
                            mark === 'period' && styles.dayTextPeriod,
                            isToday && styles.dayTextToday,
                          ]}
                        >
                          {day.getDate()}
                        </Text>
                        {mark === 'ovulation' ? <View style={styles.ovulationDot} /> : null}
                      </View>
                    </View>
                  );
                })}
              </View>

              <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendSwatch, { backgroundColor: BASE.terracotta }]} />
                  <Text style={styles.legendText}>{wo ? 'Règles' : 'Règles'}</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendSwatch, styles.legendSwatchOutline]} />
                  <Text style={styles.legendText}>{wo ? 'Règles yiy ñëw' : 'Règles prévues'}</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendSwatch, { backgroundColor: BASE.gold }]} />
                  <Text style={styles.legendText}>{wo ? 'Ovulation' : 'Ovulation estimée'}</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendSwatch, { backgroundColor: BASE.deepGreen }]} />
                  <Text style={styles.legendText}>{wo ? 'Tey' : "Aujourd'hui"}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.seasonsTitle}>{wo ? 'Saisons sa cycle bi' : 'Les saisons de ton cycle'}</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.seasonsRow}
              style={discreteMode ? styles.blurred : undefined}
            >
              {seasons.map((season) => {
                const isCurrent = season.id === currentPhase;
                return (
                  <View key={season.id} style={[styles.seasonCard, isCurrent && styles.seasonCardCurrent]}>
                    <View style={[styles.seasonIconWrap, { backgroundColor: season.tint }]}>{season.icon}</View>
                    <Text style={styles.seasonName}>{wo ? season.titleWo : season.titleFr}</Text>
                    <Text style={styles.seasonDays}>{season.days}</Text>
                    <Text style={styles.seasonDesc}>{wo ? season.descWo : season.descFr}</Text>
                    {isCurrent ? (
                      <Text style={styles.seasonCurrentLabel}>{wo ? 'Fii nga tollu' : 'Tu es ici'}</Text>
                    ) : null}
                  </View>
                );
              })}
            </ScrollView>
          </>
        ) : null}

        {view === 'journal' ? (
          <View style={[styles.card, discreteMode && styles.blurred]}>
            <Text style={styles.cardTitle}>{wo ? 'Journal bés bi' : 'Journal du jour'}</Text>
            <Text style={styles.dateLabel}>{selectedDateKey}</Text>

            <Text style={styles.sectionTitle}>{wo ? 'Humeur' : 'Humeur'}</Text>
            <View style={styles.moodRow}>
              {MOODS.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => setSelectedMood(m.id)}
                  style={[styles.moodBtn, selectedMood === m.id && { borderColor: m.color, backgroundColor: `${m.color}22` }]}
                >
                  <Feather name={m.icon as never} size={16} color={selectedMood === m.id ? m.color : BASE.cocoa} />
                  <Text style={[styles.moodText, selectedMood === m.id && { color: m.color }]}>{wo ? m.labelWo : m.label}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionTitle}>{wo ? 'Flux' : 'Flux'}</Text>
            <View style={styles.flowRow}>
              {FLOW.map((f) => (
                <Pressable
                  key={f.value}
                  onPress={() => setSelectedFlow(f.value)}
                  style={[styles.flowBtn, selectedFlow === f.value && styles.flowBtnActive]}
                >
                  <Text style={[styles.flowText, selectedFlow === f.value && styles.flowTextActive]}>{wo ? f.wo : f.fr}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable style={styles.primaryBtn} onPress={saveJournal}>
              <Feather name="check" size={16} color="#fff" />
              <Text style={styles.primaryText}>{wo ? 'Continuer vers symptomes' : 'Continuer vers symptômes'}</Text>
            </Pressable>
          </View>
        ) : null}

        {view === 'pilule' ? (
          <View style={[styles.card, discreteMode && styles.blurred]}>
            <Text style={styles.cardTitle}>{wo ? 'Suivi pilule' : 'Suivi pilule'}</Text>
            <Text style={styles.cardLine}>{wo ? 'Serie actuelle' : 'Serie actuelle'}: {pillStreak}</Text>

            <Pressable style={styles.todayPill} onPress={() => togglePill(toDateKey(today))}>
              <Feather name={cd.pillLogs?.[toDateKey(today)]?.taken ? 'check-circle' : 'circle'} size={20} color={BASE.deepGreen} />
              <Text style={styles.todayPillText}>
                {cd.pillLogs?.[toDateKey(today)]?.taken
                  ? (wo ? 'Pilule prise aujourd\'hui' : 'Pilule prise aujourd\'hui')
                  : (wo ? 'Marquer pilule prise' : 'Marquer pilule prise')}
              </Text>
            </Pressable>

            <View style={styles.weekRow}>
              {weekPills.map((d) => {
                const taken = cd.pillLogs?.[d.key]?.taken;
                return (
                  <Pressable key={d.key} style={styles.weekDay} onPress={() => togglePill(d.key)}>
                    <Text style={styles.weekLabel}>{d.label}</Text>
                    <View style={[styles.weekDot, taken && styles.weekDotOn]} />
                    <Text style={styles.weekNum}>{d.day}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <Pressable
        style={styles.eyeFab}
        onPress={toggleDiscreteMode}
        accessibilityRole="button"
        accessibilityLabel={wo ? 'Mode sutura' : 'Mode discret'}
      >
        <Feather name={discreteMode ? 'eye-off' : 'eye'} size={20} color={BASE.deepGreen} />
      </Pressable>

      <Modal visible={showSymptomLogger} transparent animationType="slide" onRequestClose={() => setShowSymptomLogger(false)}>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <SymptomLogger
              date={selectedDateKey}
              onSave={onSymptomSave}
              onCancel={() => setShowSymptomLogger(false)}
              existingSymptoms={cd.dailyLogs?.[selectedDateKey]?.symptoms || []}
              existingNotes={cd.dailyLogs?.[selectedDateKey]?.notes}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={showPeriodModal} transparent animationType="fade" onRequestClose={() => setShowPeriodModal(false)}>
        <View style={styles.modalBg}>
          <View style={styles.periodCard}>
            <Text style={styles.cardTitle}>{wo ? 'Dernières règles' : 'Dernières règles'}</Text>
            <View style={styles.monthPickerHeader}>
              <Pressable
                style={styles.monthNavBtn}
                onPress={() =>
                  setPeriodPickerMonth(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                  )
                }
              >
                <Feather name="chevron-left" size={18} color={BASE.deepGreen} />
              </Pressable>
              <Text style={styles.monthPickerTitle}>{formatMonthYear(periodPickerMonth)}</Text>
              <Pressable
                style={styles.monthNavBtn}
                onPress={() =>
                  setPeriodPickerMonth(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                  )
                }
              >
                <Feather name="chevron-right" size={18} color={BASE.deepGreen} />
              </Pressable>
            </View>
            <View style={styles.periodWeekRow}>
              {(wo ? ['Dim', 'Alt', 'Tal', 'Ala', 'Alx', 'Ajj', 'Gaa'] : ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']).map((day) => (
                <View key={day} style={styles.periodWeekCell}>
                  <Text style={styles.periodWeekText}>{day}</Text>
                </View>
              ))}
            </View>
            <View style={styles.periodDaysWrap}>
              {periodPickerDays.map((day, index) => {
                if (!day) {
                  return <View key={`empty-${index}`} style={styles.periodEmptyCell} />;
                }

                const key = toDateKey(day);
                const isSelected = key === periodSelectedDateKey;

                return (
                  <Pressable
                    key={key}
                    style={[styles.periodDayCell, isSelected && styles.periodDayCellSelected]}
                    onPress={() => setPeriodSelectedDateKey(key)}
                  >
                    <Text style={[styles.periodDayText, isSelected && styles.periodDayTextSelected]}>
                      {day.getDate()}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.dateLabel}>{periodSelectedDateKey ?? selectedDateKey}</Text>
            <Pressable
              style={styles.primaryBtn}
              onPress={() => {
                const nextDateKey = periodSelectedDateKey ?? selectedDateKey;
                updateCycleData({
                  lastPeriodDate: nextDateKey,
                  periodDates: Array.from(new Set([...(cd.periodDates || []), nextDateKey])),
                });
                setShowPeriodModal(false);
              }}
            >
              <Text style={styles.primaryText}>{wo ? 'Enregistrer cette date' : 'Enregistrer cette date'}</Text>
            </Pressable>
            <Pressable style={styles.ghostBtn} onPress={() => setShowPeriodModal(false)}>
              <Text style={styles.ghostText}>{wo ? 'Annuler' : 'Annuler'}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BASE.beige },
  scroll: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 40, gap: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  title: {
    color: BASE.deepGreen,
    fontSize: 28,
    fontWeight: '700',
    fontFamily: SERIF,
  },
  subtitle: { color: `${BASE.cocoa}AA`, fontSize: 14, marginTop: 2 },
  configBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(181,98,42,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.18)',
    borderRadius: 16,
    padding: 14,
    marginTop: 6,
  },
  configIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(181,98,42,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  configTitle: { color: BASE.cocoa, fontSize: 15, fontWeight: '700' },
  configSubtitle: { color: `${BASE.cocoa}99`, fontSize: 12.5, marginTop: 2, lineHeight: 17 },
  configBtn: {
    backgroundColor: BASE.copper,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  configBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  segment: {
    backgroundColor: '#fff',
    borderRadius: 999,
    padding: 4,
    flexDirection: 'row',
    marginTop: 4,
  },
  segmentBtn: { flex: 1, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  segmentBtnActive: { backgroundColor: BASE.deepGreen },
  segmentText: { color: `${BASE.cocoa}88`, fontWeight: '600', fontSize: 14 },
  segmentTextActive: { color: '#fff' },
  calendarCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 18,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  calendarTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: BASE.deepGreen,
    textTransform: 'capitalize',
  },
  calendarNav: { flexDirection: 'row', gap: 8 },
  calendarNavBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BASE.beige,
  },
  weekHeaderRow: { flexDirection: 'row' },
  weekHeaderCell: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  weekHeaderText: { fontSize: 12, color: `${BASE.cocoa}77`, fontWeight: '600' },
  daysGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  dayInner: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayPeriod: { backgroundColor: `${BASE.terracotta}E6` },
  dayPredicted: {
    borderWidth: 1.5,
    borderColor: `${BASE.terracotta}88`,
    borderStyle: 'dashed',
  },
  dayToday: {
    borderWidth: 2,
    borderColor: BASE.deepGreen,
  },
  dayText: { fontSize: 13, color: BASE.cocoa, fontWeight: '500' },
  dayTextPeriod: { color: '#fff', fontWeight: '700' },
  dayTextToday: { color: BASE.deepGreen, fontWeight: '700' },
  ovulationDot: {
    position: 'absolute',
    bottom: 4,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: BASE.gold,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(74,47,39,0.08)',
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendSwatch: { width: 10, height: 10, borderRadius: 5 },
  legendSwatchOutline: {
    borderWidth: 1.5,
    borderColor: `${BASE.terracotta}88`,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  legendText: { fontSize: 11, color: `${BASE.cocoa}99` },
  seasonsTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: BASE.deepGreen,
    fontFamily: SERIF,
    marginTop: 8,
  },
  seasonsRow: { gap: 12, paddingRight: 16, paddingVertical: 2 },
  seasonCard: {
    width: 260,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    gap: 6,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  seasonCardCurrent: {
    borderWidth: 2,
    borderColor: BASE.deepGreen,
  },
  seasonIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  seasonName: { fontSize: 16, fontWeight: '700', color: BASE.deepGreen },
  seasonDays: { fontSize: 12, color: `${BASE.cocoa}77` },
  seasonDesc: { fontSize: 13.5, color: BASE.cocoa, lineHeight: 20, marginTop: 4 },
  seasonCurrentLabel: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: `${BASE.deepGreen}12`,
    color: BASE.deepGreen,
    fontWeight: '700',
    fontSize: 11,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    overflow: 'hidden',
  },
  eyeFab: {
    position: 'absolute',
    right: 14,
    bottom: 90,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: `${BASE.copper}22`,
    gap: 10,
  },
  blurred: { opacity: 0.42 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: BASE.deepGreen },
  cardLine: { fontSize: 14, color: BASE.cocoa },
  dateLabel: { fontSize: 12, color: `${BASE.cocoa}99` },
  sectionTitle: { fontSize: 13, color: BASE.deepGreen, fontWeight: '700', marginTop: 8 },
  moodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moodBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: `${BASE.cocoa}22`,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
  },
  moodText: { color: BASE.cocoa, fontSize: 12, fontWeight: '600' },
  flowRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  flowBtn: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: `${BASE.cocoa}22`,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  flowBtnActive: { backgroundColor: `${BASE.terracotta}22`, borderColor: BASE.terracotta },
  flowText: { color: BASE.cocoa, fontSize: 12, fontWeight: '600' },
  flowTextActive: { color: BASE.terracotta },
  primaryBtn: {
    marginTop: 8,
    backgroundColor: BASE.deepGreen,
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  primaryText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  todayPill: {
    borderRadius: 12,
    backgroundColor: `${BASE.deepGreen}10`,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  todayPillText: { color: BASE.deepGreen, fontWeight: '700', fontSize: 13 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6, marginTop: 8 },
  weekDay: { alignItems: 'center', gap: 6, flex: 1, backgroundColor: `${BASE.cocoa}06`, borderRadius: 10, paddingVertical: 8 },
  weekLabel: { fontSize: 11, color: `${BASE.cocoa}88`, fontWeight: '600' },
  weekDot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: `${BASE.cocoa}33` },
  weekDotOn: { backgroundColor: BASE.deepGreen, borderColor: BASE.deepGreen },
  weekNum: { fontSize: 12, color: BASE.cocoa },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: { width: '100%', maxHeight: '90%' },
  periodCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  monthPickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthNavBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${BASE.cocoa}08`,
  },
  monthPickerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: BASE.deepGreen,
    textTransform: 'capitalize',
  },
  periodWeekRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  periodWeekCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  periodWeekText: {
    fontSize: 11,
    color: `${BASE.cocoa}88`,
    fontWeight: '600',
  },
  periodDaysWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  periodEmptyCell: {
    width: '13.2%',
    aspectRatio: 1,
  },
  periodDayCell: {
    width: '13.2%',
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${BASE.cocoa}06`,
  },
  periodDayCellSelected: {
    backgroundColor: BASE.deepGreen,
  },
  periodDayText: {
    color: BASE.cocoa,
    fontSize: 13,
    fontWeight: '600',
  },
  periodDayTextSelected: {
    color: '#fff',
  },
  ghostBtn: {
    marginTop: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: `${BASE.cocoa}22`,
    paddingVertical: 10,
    alignItems: 'center',
  },
  ghostText: { color: BASE.cocoa, fontWeight: '600' },
});
