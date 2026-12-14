import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { SOFT_CHOICES } from '../utils/softWords';

type Props = { open: boolean; onClose: () => void; wo: boolean };

// Choix de l'expression « mots doux » (règles, autres mots crus), avec un
// exemple pour chaque option.
export default function SoftWordsSheet({ open, onClose, wo }: Props) {
  const { softWords, setSoftWords } = useApp();
  if (!open) return null;

  return (
    <View pointerEvents="box-none" style={styles.layer}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={wo ? 'Tëj' : 'Fermer'} />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.title}>{wo ? 'Baat yu lewet' : 'Mots doux'}</Text>
        <Text style={styles.subtitle}>
          {wo
            ? 'Ci faranse, app bi day jëfandikoo baat bi nga tànn ngir « règles », ak baat yu gën a lewet ngir mbir yu nëbbu. Yégle yu jamp yi dañuy jëfandikoo baat yu dëggu yi. (Ci wolof, du soppiku ba léegi.)'
            : 'L’app emploie l’expression de ton choix à la place de « règles », et des mots plus doux pour l’intime. Les alertes gardent les vrais mots.'}
        </Text>
        <ScrollView style={{ maxHeight: 420 }} contentContainerStyle={{ gap: 8 }}>
          {SOFT_CHOICES.map((choice) => {
            const active = softWords === choice.id;
            return (
              <Pressable
                key={choice.id}
                onPress={() => {
                  setSoftWords(choice.id);
                  onClose();
                }}
                style={[styles.option, active && styles.optionActive]}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.optionTitle}>{choice.fr}</Text>
                  <Text style={styles.optionExample}>« {choice.example} »</Text>
                </View>
                {active ? <Ionicons name="checkmark-circle" size={22} color={colors.deepGreen} /> : null}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFillObject, zIndex: 60, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(26,60,52,0.18)' },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#FFF9F2',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 10,
  },
  handle: { alignSelf: 'center', width: 42, height: 4, borderRadius: 2, backgroundColor: '#E2D5C3' },
  title: { fontSize: 18, fontWeight: '700', color: colors.deepGreen },
  subtitle: { fontSize: 14, lineHeight: 21, color: colors.cocoa },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E9DCCB',
    backgroundColor: '#FFFFFF',
  },
  optionActive: { borderColor: colors.deepGreen, backgroundColor: '#EEF4F0' },
  optionTitle: { fontSize: 16, fontWeight: '700', color: colors.deepGreen },
  optionExample: { fontSize: 13, color: colors.mutedText, marginTop: 3 },
});
