import { Feather } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const C = {
  deepGreen: '#0F3D2E',
  copper: '#C26A3D',
  cacao: '#4A2F27',
  beige: '#F5F1E6',
  warmWhite: '#FDFAF5',
  sand: '#E8DCC8',
};

function formatDuration(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface KickCounterProps {
  wo: boolean;
  onSave: (session: { count: number; durationSec: number }) => void;
  onClose: () => void;
}

// Repère standard (non diagnostique) : environ 10 mouvements en 2 heures.
// En-dessous, sans que ce soit forcément grave, un avis médical est
// recommandé plutôt que d'attendre — d'où le rappel affiché en cas de
// séance longue avec peu de mouvements comptés.
const REFERENCE_COUNT = 10;
const REFERENCE_WINDOW_SEC = 2 * 60 * 60;

export function KickCounter({ wo, onSave, onClose }: KickCounterProps) {
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState(0);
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
    setCount(0);
    setRunning(true);
  };

  const stop = () => {
    setRunning(false);
    if (count > 0 || elapsedSec > 0) {
      onSave({ count, durationSec: elapsedSec });
    }
  };

  const showLowCountHint = !running && count > 0 && count < REFERENCE_COUNT && elapsedSec >= REFERENCE_WINDOW_SEC;

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>{wo ? 'Waññ yëngu-yëngu yi' : 'Compter les mouvements'}</Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={wo ? 'Tëj' : 'Fermer'}>
          <Feather name="x" size={20} color={C.cacao} />
        </Pressable>
      </View>

      <Text style={styles.hint}>
        {wo
          ? `Bësal saa su nga yëgee doom ji yëngu. ${REFERENCE_COUNT} yëngu-yëngu ci 2 waxtu, ab natt la bu ñuy faral di jëfandikoo : su yées loolu, gën na nga ko wax sa sage-femme walla sa doktoor.`
          : `Touche à chaque mouvement que tu sens. ${REFERENCE_COUNT} mouvements en 2 heures est un repère courant — en-dessous, mieux vaut en parler à ton soignant.`}
      </Text>

      <View style={styles.timerRow}>
        <Text style={styles.timerText}>{formatDuration(elapsedSec)}</Text>
        <Text style={styles.countText}>
          {count} {wo ? 'yëngu-yëngu' : count > 1 ? 'mouvements' : 'mouvement'}
        </Text>
      </View>

      {running ? (
        <Pressable
          style={styles.tapBtn}
          onPress={() => setCount((c) => c + 1)}
          accessibilityRole="button"
          accessibilityLabel={wo ? 'Yokk ab yëngu-yëngu' : 'Ajouter un mouvement'}
        >
          <Feather name="plus" size={28} color="#fff" />
          <Text style={styles.tapBtnText}>{wo ? 'Yëngu-yëngu' : 'Mouvement'}</Text>
        </Pressable>
      ) : null}

      {showLowCountHint ? (
        <View style={styles.warningBox}>
          <Feather name="alert-triangle" size={16} color={C.copper} />
          <Text style={styles.warningText}>
            {wo
              ? 'Yëngu-yëngu yi néew nañu ci diir bii. Du tekki ne dafa metti, waaye jokkool ak sa sage-femme walla sa doktoor ngir wax ko.'
              : "Peu de mouvements sur cette durée. Sans que ce soit forcément grave, contacte ta sage-femme ou ton médecin pour en parler."}
          </Text>
        </View>
      ) : null}

      <Pressable
        style={[styles.primaryBtn, running && styles.stopBtn]}
        onPress={running ? stop : start}
        accessibilityRole="button"
      >
        <Feather name={running ? 'square' : 'play'} size={16} color="#fff" />
        <Text style={styles.primaryBtnText}>
          {running ? (wo ? 'Jeexal' : 'Terminer') : wo ? 'Tàmbali' : 'Démarrer'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: C.warmWhite, borderRadius: 22, padding: 20, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 16, fontWeight: '700', color: C.deepGreen },
  hint: { fontSize: 13, lineHeight: 19, color: `${C.cacao}CC` },
  timerRow: { alignItems: 'center', gap: 4, paddingVertical: 8 },
  timerText: { fontSize: 34, fontWeight: '700', color: C.deepGreen, fontVariant: ['tabular-nums'] },
  countText: { fontSize: 14, fontWeight: '600', color: C.copper },
  tapBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: C.deepGreen,
    borderRadius: 20,
    paddingVertical: 26,
  },
  tapBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  warningBox: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    backgroundColor: `${C.copper}18`,
    borderRadius: 14,
    padding: 12,
  },
  warningText: { flex: 1, fontSize: 12.5, lineHeight: 18, color: C.cacao },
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
});
