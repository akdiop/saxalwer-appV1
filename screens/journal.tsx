import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import { Fonts } from '../constants/theme';
import { useApp, type JournalEntry } from '../context/appcontext';
import VoiceNotes from '../components/VoiceNotes';
import { confirmAction } from '../utils/confirm';
import { secureStorage } from '../utils/secureStorage';
import { useVoiceDraft } from '../hooks/useVoiceDraft';
import { deleteVoiceNote } from '../utils/voiceNotes';

export const JOURNAL_PROTECTED_KEY = 'saxalwer_journal_protected';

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

/**
 * Carnet intime : en plus du verrou de l'application, il peut redemander le
 * code à chaque ouverture (réglage chiffré sur l'appareil).
 */
export default function JournalScreen() {
  const router = useRouter();
  const { language, appLockEnabled, verifyAppLockCode } = useApp();
  const wo = language === 'wo';
  const [isProtected, setIsProtected] = React.useState<boolean | null>(null);
  const [unlocked, setUnlocked] = React.useState(false);
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    secureStorage
      .getItem(JOURNAL_PROTECTED_KEY)
      .catch(() => null)
      .then((value) => setIsProtected(value === '1'));
  }, []);

  const setProtection = (value: boolean) => {
    setIsProtected(value);
    setUnlocked(true);
    secureStorage.setItem(JOURNAL_PROTECTED_KEY, value ? '1' : '0').catch(() => undefined);
  };

  const handleUnlock = async () => {
    const ok = await verifyAppLockCode(code);
    setCode('');
    setError(!ok);
    if (ok) setUnlocked(true);
  };

  if (isProtected === null) return <SafeAreaView style={styles.safeArea} />;

  if (isProtected && appLockEnabled && !unlocked) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.lockWrap}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Delluwaat' : 'Retour'}
          >
            <Feather name="arrow-left" size={18} color={COLORS.deepGreen} />
          </Pressable>
          <Feather name="lock" size={32} color={COLORS.deepGreen} />
          <Text style={styles.title}>{wo ? 'Sama journal' : 'Journal intime'}</Text>
          <Text style={styles.subtitle}>{wo ? 'Bindal sa code ngir ubbi ko.' : 'Entre ton code pour l’ouvrir.'}</Text>
          <TextInput
            value={code}
            onChangeText={(v) => {
              setError(false);
              setCode(v.replace(/\D/g, '').slice(0, 8));
            }}
            onSubmitEditing={handleUnlock}
            secureTextEntry
            keyboardType="number-pad"
            style={styles.codeInput}
            accessibilityLabel={wo ? 'Code' : 'Code'}
            autoFocus
          />
          {error ? <Text style={styles.lockError}>{wo ? 'Code bi baaxul.' : 'Code incorrect.'}</Text> : null}
          <Pressable
            onPress={handleUnlock}
            disabled={code.length < 4}
            style={[styles.unlockButton, code.length < 4 && styles.unlockButtonDisabled]}
            accessibilityRole="button"
          >
            <Text style={styles.unlockText}>{wo ? 'Ubbi' : 'Ouvrir'}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <JournalContent
      protection={
        <View style={styles.protectRow}>
          <Feather name="lock" size={16} color={COLORS.deepGreen} />
          <View style={{ flex: 1 }}>
            <Text style={styles.protectTitle}>{wo ? 'Aar sama journal ak sama code' : 'Protéger mon carnet par mon code'}</Text>
            {!appLockEnabled ? (
              <Text style={styles.protectHint}>
                {wo
                  ? 'Defaral benn code ci SamaWér › Mon parcours › Paramètres yu xóot.'
                  : 'Crée d’abord un code dans SamaWér › Mon parcours › Paramètres avancés.'}
              </Text>
            ) : null}
          </View>
          <Switch
            value={Boolean(isProtected) && appLockEnabled}
            onValueChange={setProtection}
            disabled={!appLockEnabled}
            trackColor={{ false: '#D7CBB9', true: '#A7C2B6' }}
            thumbColor={isProtected && appLockEnabled ? COLORS.deepGreen : COLORS.white}
          />
        </View>
      }
    />
  );
}

function JournalContent({ protection }: { protection: React.ReactNode }) {
  const router = useRouter();
  const { language, journalEntries, addJournalEntry, updateJournalEntry, deleteJournalEntry, discreteMode } = useApp();
  const wo = language === 'wo';

  const [selectedMood, setSelectedMood] = React.useState<string | null>(null);
  const [text, setText] = React.useState('');
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const voiceDraft = useVoiceDraft();
  const voiceNotes = voiceDraft.names;
  const canSave = Boolean(text.trim()) || voiceNotes.length > 0;

  const startEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setSelectedMood(entry.mood || null);
    setText(entry.content);
    voiceDraft.start(entry.voiceNotes ?? []);
  };

  const resetComposer = () => {
    setEditingId(null);
    setSelectedMood(null);
    setText('');
  };

  // Annuler une modification : les notes ajoutées entre-temps sont supprimées,
  // celles qui étaient déjà enregistrées sont gardées.
  const cancelEdit = () => {
    voiceDraft.abandon();
    resetComposer();
  };

  const handleSave = () => {
    if (!canSave) return;

    if (editingId) {
      updateJournalEntry(editingId, selectedMood || '', text.trim(), [], [], voiceNotes);
    } else {
      addJournalEntry(selectedMood || '', text.trim(), [], [], voiceNotes);
    }
    voiceDraft.commit();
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
      if (editingId === entry.id) {
        voiceDraft.abandon();
        resetComposer();
      }
      entry.voiceNotes?.forEach(deleteVoiceNote);
      deleteJournalEntry(entry.id);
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

        {protection}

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

          <VoiceNotes
            wo={wo}
            names={voiceNotes}
            onChange={voiceDraft.onChange}
            deferDelete
            onTranscribed={(t) => setText((prev) => (prev.trim() ? `${prev.trim()}\n${t}` : t))}
          />

          <View style={styles.composerActions}>
            {editingId ? (
              <Pressable onPress={cancelEdit} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>{wo ? 'Bàyyi' : 'Annuler'}</Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={handleSave}
              disabled={!canSave}
              style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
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
                    {entry.content ? (
                      <Text style={styles.entryPreview} numberOfLines={expanded ? undefined : 2}>
                        {entry.content}
                      </Text>
                    ) : null}
                    {entry.voiceNotes?.length && !expanded ? (
                      <View style={styles.entryVoiceRow}>
                        <Feather name="mic" size={13} color={COLORS.copper} />
                        <Text style={styles.entryVoiceHint}>
                          {wo ? `${entry.voiceNotes.length} baat` : `${entry.voiceNotes.length} note${entry.voiceNotes.length > 1 ? 's' : ''} vocale${entry.voiceNotes.length > 1 ? 's' : ''}`}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  {moodMeta ? (
                    <View style={styles.entryMoodBadge}>
                      <Feather name={moodMeta.icon as never} size={14} color={COLORS.deepGreen} />
                    </View>
                  ) : null}
                </Pressable>

                {expanded && entry.voiceNotes?.length && !discreteMode ? (
                  <VoiceNotes
                    wo={wo}
                    names={entry.voiceNotes}
                    max={entry.voiceNotes.length}
                    onChange={(names) => updateJournalEntry(entry.id, entry.mood, entry.content, entry.tags, entry.photos, names)}
                  />
                ) : null}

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
  lockWrap: { flex: 1, padding: 24, gap: 14, alignItems: 'center', justifyContent: 'center' },
  codeInput: {
    width: 180,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingVertical: 12,
    fontSize: 22,
    letterSpacing: 8,
    textAlign: 'center',
    color: COLORS.cocoa,
    backgroundColor: COLORS.white,
  },
  lockError: { fontSize: 13, color: COLORS.terracotta },
  entryVoiceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  entryVoiceHint: { fontSize: 13, color: COLORS.copper, fontWeight: '600' },
  unlockButton: { backgroundColor: COLORS.deepGreen, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 40 },
  unlockButtonDisabled: { opacity: 0.45 },
  unlockText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  protectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  protectTitle: { fontSize: 14, fontWeight: '700', color: COLORS.cocoa },
  protectHint: { fontSize: 12, lineHeight: 17, color: COLORS.cocoa, opacity: 0.75, marginTop: 2 },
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
