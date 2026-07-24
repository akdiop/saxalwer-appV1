import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Fonts } from '../../constants/theme';
import { useApp, type JournalEntry } from '../../context/appcontext';
import { confirmAction } from '../../utils/confirm';

const COLORS = {
  beige: '#F5F1E6',
  card: '#FFF9F1',
  white: '#FFFFFF',
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  border: '#E8DCCB',
};

const MOODS = [
  { id: 'joyful', icon: 'sun', fr: 'Joyeuse', wo: 'Neex' },
  { id: 'calm', icon: 'moon', fr: 'Calme', wo: 'Dal' },
  { id: 'neutral', icon: 'minus-circle', fr: 'Neutre', wo: 'Normal' },
  { id: 'tired', icon: 'cloud', fr: 'Fatiguée', wo: 'Sonn' },
  { id: 'difficult', icon: 'cloud-rain', fr: 'Difficile', wo: 'Metti' },
] as const;

function formatEntryDate(timestamp: number, wo: boolean) {
  const locale = wo ? 'fr-SN' : 'fr-FR';
  return new Date(timestamp).toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export default function JournalScreen() {
  const router = useRouter();
  const { language, journalEntries, addJournalEntry, updateJournalEntry, deleteJournalEntry, discreteMode } = useApp();
  const wo = language === 'wo';

  const [selectedMood, setSelectedMood] = React.useState<string | null>(null);
  const [text, setText] = React.useState('');
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  const startEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setSelectedMood(entry.mood || null);
    setText(entry.content);
  };

  const resetComposer = () => {
    setEditingId(null);
    setSelectedMood(null);
    setText('');
  };

  const handleSave = () => {
    if (!text.trim()) return;

    if (editingId) {
      updateJournalEntry(editingId, selectedMood || '', text.trim(), [], []);
    } else {
      addJournalEntry(selectedMood || '', text.trim(), [], []);
    }
    resetComposer();
  };

  const handleDelete = async (entry: JournalEntry) => {
    const confirmed = await confirmAction({
      title: wo ? 'Far bind bii ?' : 'Supprimer cette entrée ?',
      message: wo ? 'Duñu ko delusi.' : 'Cette action est définitive.',
      confirmLabel: wo ? 'Far' : 'Supprimer',
      cancelLabel: wo ? 'Bàyyi' : 'Annuler',
      destructive: true,
    });
    if (confirmed) {
      deleteJournalEntry(entry.id);
      if (editingId === entry.id) resetComposer();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Delluwaat' : 'Retour'}
          >
            <Feather name="arrow-left" size={18} color={COLORS.deepGreen} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>{wo ? 'Sama bérab' : 'Mon espace'}</Text>
            <Text style={styles.title}>{wo ? 'Sama journal' : 'Journal intime'}</Text>
            <Text style={styles.subtitle}>
              {wo
                ? 'Wax say xalaat ci kaaraange. Kenn du ko gis — mu ngi denc ci sa appareil rekk.'
                : "Exprime-toi en toute sécurité. Personne d'autre ne le voit — tout reste sur ton appareil."}
            </Text>
          </View>
        </View>

        <View style={[styles.composerCard, discreteMode && styles.blurred]}>
          <Text style={styles.composerLabel}>
            {editingId ? (wo ? 'Soppi bind bi' : "Modifier l'entrée") : (wo ? "Nan nga fees tey ?" : "Comment te sens-tu aujourd'hui ?")}
          </Text>
          <View style={styles.moodRow}>
            {MOODS.map((mood) => {
              const active = selectedMood === mood.id;
              return (
                <Pressable
                  key={mood.id}
                  onPress={() => setSelectedMood(active ? null : mood.id)}
                  style={[styles.moodChip, active && styles.moodChipActive]}
                >
                  <Feather name={mood.icon as never} size={16} color={active ? COLORS.white : COLORS.deepGreen} />
                  <Text style={[styles.moodChipText, active && styles.moodChipTextActive]}>
                    {wo ? mood.wo : mood.fr}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TextInput
            style={styles.textInput}
            value={text}
            onChangeText={setText}
            placeholder={wo ? 'Bind say xalaat fii...' : "Écris ce que tu ressens aujourd'hui..."}
            placeholderTextColor="rgba(74,47,39,0.4)"
            multiline
            textAlignVertical="top"
          />

          <View style={styles.composerActions}>
            {editingId ? (
              <Pressable onPress={resetComposer} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>{wo ? 'Bàyyi' : 'Annuler'}</Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={handleSave}
              disabled={!text.trim()}
              style={[styles.saveButton, !text.trim() && styles.saveButtonDisabled]}
            >
              <Feather name="check" size={16} color={COLORS.white} />
              <Text style={styles.saveButtonText}>
                {editingId ? (wo ? 'Sàkku soppi' : 'Enregistrer les modifications') : (wo ? "Bind tey" : "Écrire aujourd'hui")}
              </Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.sectionLabel}>
          {wo ? `Say bind yu jëkk (${journalEntries.length})` : `Tes entrées précédentes (${journalEntries.length})`}
        </Text>

        {journalEntries.length === 0 ? (
          <View style={styles.emptyCard}>
            <Feather name="edit-3" size={28} color={COLORS.copper} />
            <Text style={styles.emptyText}>
              {wo ? 'Amul benn bind fii léegi. Tàmbalil ci kaw bi.' : "Aucune entrée pour l'instant. Commence ci-dessus."}
            </Text>
          </View>
        ) : (
          journalEntries.map((entry) => {
            const expanded = expandedId === entry.id;
            const moodMeta = MOODS.find((m) => m.id === entry.mood);
            return (
              <View key={entry.id} style={[styles.entryCard, discreteMode && styles.blurred]}>
                <Pressable
                  onPress={() => setExpandedId(expanded ? null : entry.id)}
                  style={styles.entryHeader}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.entryDate}>{formatEntryDate(entry.date, wo)}</Text>
                    <Text style={styles.entryPreview} numberOfLines={expanded ? undefined : 2}>
                      {entry.content}
                    </Text>
                  </View>
                  {moodMeta ? (
                    <View style={styles.entryMoodBadge}>
                      <Feather name={moodMeta.icon as never} size={14} color={COLORS.deepGreen} />
                    </View>
                  ) : null}
                </Pressable>

                {expanded ? (
                  <View style={styles.entryActions}>
                    <Pressable onPress={() => startEdit(entry)} style={styles.entryActionButton}>
                      <Feather name="edit-2" size={13} color={COLORS.deepGreen} />
                      <Text style={styles.entryActionText}>{wo ? 'Soppi' : 'Modifier'}</Text>
                    </Pressable>
                    <Pressable onPress={() => handleDelete(entry)} style={styles.entryActionButton}>
                      <Feather name="trash-2" size={13} color={COLORS.terracotta} />
                      <Text style={[styles.entryActionText, { color: COLORS.terracotta }]}>{wo ? 'Far' : 'Supprimer'}</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.beige },
  content: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 40, gap: 14 },
  header: { flexDirection: 'row', gap: 16, marginBottom: 4 },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerText: { flex: 1, gap: 8 },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.terracotta,
  },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', color: COLORS.deepGreen, fontFamily: Fonts.serif },
  subtitle: { fontSize: 13, lineHeight: 20, color: COLORS.cocoa },
  composerCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 12,
  },
  composerLabel: { fontSize: 14, fontWeight: '700', color: COLORS.deepGreen },
  moodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  moodChipActive: { backgroundColor: COLORS.deepGreen, borderColor: COLORS.deepGreen },
  moodChipText: { fontSize: 12, fontWeight: '600', color: COLORS.deepGreen },
  moodChipTextActive: { color: COLORS.white },
  textInput: {
    minHeight: 110,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    padding: 14,
    fontSize: 14,
    color: COLORS.cocoa,
    lineHeight: 21,
  },
  composerActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  cancelButtonText: { fontSize: 13, fontWeight: '700', color: COLORS.cocoa },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: COLORS.deepGreen,
  },
  saveButtonDisabled: { opacity: 0.5 },
  saveButtonText: { fontSize: 13, fontWeight: '700', color: COLORS.white },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: COLORS.deepGreen, marginTop: 4 },
  emptyCard: {
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
  },
  emptyText: { fontSize: 13, lineHeight: 20, color: COLORS.cocoa, textAlign: 'center' },
  entryCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 8,
  },
  entryHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  entryDate: { fontSize: 11, fontWeight: '700', color: COLORS.copper, textTransform: 'capitalize', marginBottom: 4 },
  entryPreview: { fontSize: 14, lineHeight: 20, color: COLORS.cocoa },
  entryMoodBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(26,60,52,0.08)',
  },
  entryActions: {
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
  },
  entryActionButton: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  entryActionText: { fontSize: 12, fontWeight: '700', color: COLORS.deepGreen },
  pressed: { opacity: 0.85 },
  blurred: { opacity: 0.06 },
});
