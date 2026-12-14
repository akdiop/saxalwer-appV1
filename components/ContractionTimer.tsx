import { Feather } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { ContractionEntry } from '../context/appcontext';

const C = {
  deepGreen: '#0F3D2E',
  copper: '#C26A3D',
  cacao: '#4A2F27',
  warmWhite: '#FDFAF5',
};

function formatDuration(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatClock(epochMs: number): string {
  const d = new Date(epochMs);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

interface ContractionTimerProps {
  wo: boolean;
  recent: ContractionEntry[];
  onAdd: (entry: ContractionEntry) => void;
  onClose: () => void;
}

// Repère "5-1-1" couramment cité (non diagnostique) : contractions toutes
// les 5 minutes, durant environ 1 minute chacune, depuis au moins 1 heure —
// signal habituel pour se rapprocher de la maternité.
const REGULAR_INTERVAL_SEC = 5 * 60;
const REGULAR_MIN_DURATION_SEC = 40;

export function ContractionTimer({ wo, recent, onAdd, onClose }: ContractionTimerProps) {
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const startedAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return undefined;
    const interval = setInterval(() => {
      if (startedAtRef.current) {
        setElapsedSec(Math.floor((Date.now() - startedAtRef.current) / 1000));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  const start = () => {
    startedAtRef.current = Date.now();
    setElapsedSec(0);
    setRunning(true);
  };

  const stop = () => {
    if (!startedAtRef.current) return;
    const durationSec = Math.floor((Date.now() - startedAtRef.current) / 1000);
    onAdd({ id: `${startedAtRef.current}`, startedAt: startedAtRef.current, durationSec });
    setRunning(false);
  };

  const sorted = [...recent].sort((a, b) => b.startedAt - a.startedAt).slice(0, 8);

  const looksRegular = (() => {
    if (sorted.length < 3) return false;
    const [latest, prev] = sorted;
    const intervalSec = (latest.startedAt - prev.startedAt) / 1000;
    return (
      intervalSec > 0 &&
      intervalSec <= REGULAR_INTERVAL_SEC + 60 &&
      latest.durationSec >= REGULAR_MIN_DURATION_SEC &&
      prev.durationSec >= REGULAR_MIN_DURATION_SEC
    );
  })();

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>{wo ? 'Natt contraction yi' : 'Minuteur de contractions'}</Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={wo ? 'Tëj' : 'Fermer'}>
          <Feather name="x" size={20} color={C.cacao} />
        </Pressable>
      </View>

      <Text style={styles.hint}>
        {wo
          ? 'Bësal bu contraction bi tàmbalee, te bësal bu mu jeexee. Diir bi ak diggante bi ci seen diggante, ci seen bopp lañuy xayma.'
          : "Démarre au début de chaque contraction, arrête à la fin. L'écart et la durée entre chaque se calculent tout seuls."}
      </Text>

      <View style={styles.timerRow}>
        <Text style={styles.timerText}>{formatDuration(elapsedSec)}</Text>
      </View>

      <Pressable
        style={[styles.primaryBtn, running && styles.stopBtn]}
        onPress={running ? stop : start}
        accessibilityRole="button"
      >
        <Feather name={running ? 'square' : 'play'} size={16} color="#fff" />
        <Text style={styles.primaryBtnText}>
          {running ? (wo ? 'Contraction bi jeex na' : 'Contraction terminée') : wo ? 'Contraction mu ngi dox' : 'Contraction en cours'}
        </Text>
      </Pressable>

      {looksRegular ? (
        <View style={styles.warningBox}>
          <Feather name="alert-triangle" size={16} color={C.copper} />
          <Text style={styles.warningText}>
            {wo
              ? 'Say contraction dañuy gën a jege te am na ci diir. Ci lu bari, loolu dafay tekki ne jot na nga jëm maternité bi.'
              : "Tes contractions se rapprochent et durent depuis un moment. C'est souvent le signe qu'il est temps de te rapprocher de la maternité."}
          </Text>
        </View>
      ) : null}

      {sorted.length > 0 ? (
        <View style={styles.historyWrap}>
          <Text style={styles.historyTitle}>{wo ? 'Yi mujj' : 'Historique récent'}</Text>
          <ScrollView style={{ maxHeight: 200 }}>
            {sorted.map((entry, idx) => {
              const next = sorted[idx + 1];
              const intervalSec = next ? Math.round((entry.startedAt - next.startedAt) / 1000) : null;
              return (
                <View key={entry.id} style={styles.historyRow}>
                  <Text style={styles.historyTime}>{formatClock(entry.startedAt)}</Text>
                  <Text style={styles.historyDetail}>
                    {wo ? 'Diir' : 'Durée'} {formatDuration(entry.durationSec)}
                    {intervalSec !== null ? ` · ${wo ? 'diggante' : 'écart'} ${formatDuration(intervalSec)}` : ''}
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: C.warmWhite, borderRadius: 22, padding: 20, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 16, fontWeight: '700', color: C.deepGreen },
  hint: { fontSize: 13, lineHeight: 19, color: `${C.cacao}CC` },
  timerRow: { alignItems: 'center', paddingVertical: 4 },
  timerText: { fontSize: 34, fontWeight: '700', color: C.deepGreen, fontVariant: ['tabular-nums'] },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: C.copper,
    borderRadius: 16,
    paddingVertical: 14,
  },
  stopBtn: { backgroundColor: '#B23A2E' },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  warningBox: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    backgroundColor: `${C.copper}18`,
    borderRadius: 14,
    padding: 12,
  },
  warningText: { flex: 1, fontSize: 12.5, lineHeight: 18, color: C.cacao },
  historyWrap: { gap: 6 },
  historyTitle: { fontSize: 12, fontWeight: '700', color: C.cacao, textTransform: 'uppercase', letterSpacing: 0.5 },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(74,47,39,0.08)',
  },
  historyTime: { fontSize: 13, fontWeight: '700', color: C.deepGreen },
  historyDetail: { fontSize: 12.5, color: `${C.cacao}CC` },
});
