/**
 * Objectif principal, modifiable depuis SamaWér › Mon parcours (liste
 * déroulante). L'onboarding le déduit des besoins ; ici on le choisit.
 */
import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { useApp, type GoalId, type LifeSituation } from '../context/appcontext';

const GOALS: { id: GoalId; fr: string; wo: string }[] = [
  { id: 'cycle', fr: 'Cycle & Règles', wo: 'Weer wi (cycle & règles)' },
  { id: 'contraception', fr: 'Contraception', wo: 'Contraception' },
  { id: 'grossesse', fr: 'Grossesse & Fertilité', wo: 'Ëmb & man a am doom' },
  { id: 'menopause', fr: 'Ménopause & Transitions', wo: 'Ménopause & coppite' },
  { id: 'bienetre', fr: 'Bien-être général', wo: 'Jàmm ci yaram' },
];

const PREGNANCY_SITUATIONS: LifeSituation[] = ['pregnant', 'postpartum', 'trying'];

const situationFor = (goal: GoalId, current: LifeSituation | null): LifeSituation => {
  switch (goal) {
    case 'cycle':
      return 'cycles';
    case 'contraception':
      return 'contraception';
    case 'grossesse':
      // Garde « enceinte » ou « post-partum » si c'est déjà sa situation.
      return current && PREGNANCY_SITUATIONS.includes(current) ? current : 'trying';
    case 'menopause':
      return 'menopause';
    default:
      return 'general';
  }
};

export default function GoalPicker({ wo }: { wo: boolean }) {
  const { selectedGoals, setGoals, lifeSituation, setLifeSituation } = useApp();
  const [open, setOpen] = React.useState(false);
  const current = GOALS.find((goal) => goal.id === selectedGoals[0]);

  const choose = (id: GoalId) => {
    setGoals([id, ...selectedGoals.filter((goal) => goal !== id)].slice(0, 2));
    setLifeSituation(situationFor(id, lifeSituation));
    setOpen(false);
  };

  return (
    <View>
      <Pressable
        onPress={() => setOpen((value) => !value)}
        style={styles.row}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>{wo ? 'Sama jubluwaay bu njëkk' : 'Mon objectif principal'}</Text>
          <Text style={styles.value}>
            {current ? (wo ? current.wo : current.fr) : wo ? 'Tànnal' : 'À choisir'}
          </Text>
        </View>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={20} color={colors.deepGreen} />
      </Pressable>
      {open ? (
        <View style={styles.list}>
          {GOALS.map((goal) => {
            const selected = goal.id === current?.id;
            return (
              <Pressable
                key={goal.id}
                onPress={() => choose(goal.id)}
                style={[styles.option, selected && styles.optionSelected]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
              >
                <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                  {wo ? goal.wo : goal.fr}
                </Text>
                {selected ? <Feather name="check" size={18} color={colors.deepGreen} /> : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  label: { color: colors.cocoa, fontSize: 14, lineHeight: 20 },
  value: { color: colors.deepGreen, fontSize: 16, fontWeight: '700', lineHeight: 23 },
  list: { gap: 6, paddingBottom: 8 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(26,60,52,0.04)',
  },
  optionSelected: { backgroundColor: 'rgba(26,60,52,0.10)' },
  optionText: { color: colors.cocoa, fontSize: 16 },
  optionTextSelected: { color: colors.deepGreen, fontWeight: '700' },
});
