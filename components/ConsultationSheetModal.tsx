import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '../constants/colors';
import { useConsultationJournal } from '../hooks/useConsultationJournal';
import { todayIso } from '../utils/consultationJournal';
import { composeAnswers, pick, type SheetData, type SheetLanguage } from '../utils/consultationSheet';
import FollowUpReminder from './FollowUpReminder';

interface Props {
  visible: boolean;
  onClose: () => void;
  sheet: SheetData;
  lang: SheetLanguage;
  wo: boolean;
}

/**
 * Mode « à montrer » : la fiche en grand, à tendre au soignant. Pendant le
 * rendez-vous, l'utilisatrice coche les questions posées et note les
 * réponses ; à la fin, tout part dans son journal « Ma consultation »
 * (stockage chiffré, rien n'est envoyé).
 */
export default function ConsultationSheetModal({ visible, onClose, sheet, lang, wo }: Props) {
  const journal = useConsultationJournal();
  const [asked, setAsked] = React.useState<string[]>([]);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    if (visible) {
      setAsked([]);
      setAnswers({});
      setSaved(false);
    }
  }, [visible]);

  const toggle = (q: string) => setAsked((prev) => (prev.includes(q) ? prev.filter((x) => x !== q) : [...prev, q]));

  const canSave = asked.length > 0 || Object.values(answers).some((a) => a.trim());

  const handleSave = () => {
    if (!canSave) return;
    journal.saveNote({
      date: todayIso(),
      whatWasSaid: composeAnswers(sheet.questions, answers),
      questionsAsked: asked,
    });
    setSaved(true);
  };

  const t = (fr: string, w: string) => pick({ fr, wo: w }, lang);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="fullScreen">
      <View style={styles.screen}>
        <View style={styles.topBar}>
          <Text style={styles.brand}>SaxalWér</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={wo ? 'Tëj' : 'Fermer'} hitSlop={12}>
            <MaterialCommunityIcons name="close" size={26} color={colors.deepGreen} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>{t('Fiche de consultation', 'Kayitu seetu doktoor')}</Text>
          <Text style={styles.meta}>
            {sheet.topic} · {sheet.date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
          </Text>

          <Text style={styles.section}>{t('Mes questions', 'Samay laaj')}</Text>
          {sheet.questions.length === 0 ? (
            <Text style={styles.empty}>{t('Aucune question notée', 'Bindaguma benn laaj')}</Text>
          ) : (
            sheet.questions.map((q) => {
              const on = asked.includes(q);
              return (
                <View key={q} style={styles.questionBlock}>
                  <Pressable
                    onPress={() => toggle(q)}
                    style={styles.questionRow}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: on }}
                  >
                    <MaterialCommunityIcons
                      name={on ? 'checkbox-marked' : 'checkbox-blank-outline'}
                      size={26}
                      color={on ? colors.deepGreen : colors.mutedText}
                    />
                    <Text style={[styles.question, on && styles.questionDone]}>{q}</Text>
                  </Pressable>
                  {on ? (
                    <TextInput
                      value={answers[q] || ''}
                      onChangeText={(v) => setAnswers((prev) => ({ ...prev, [q]: v }))}
                      placeholder={wo ? 'Tontu fajkat bi (du lu war)' : 'Réponse du soignant (facultatif)'}
                      placeholderTextColor={colors.mutedText}
                      multiline
                      style={styles.answer}
                      accessibilityLabel={wo ? 'Tontu bi' : 'Réponse du soignant'}
                    />
                  ) : null}
                </View>
              );
            })
          )}

          {sheet.watchPoints.length > 0 ? (
            <>
              <Text style={styles.section}>{t('Points à surveiller (d’après mon suivi)', 'Li war a tax ñu teey (ci sama topp)')}</Text>
              {sheet.watchPoints.map((p) => (
                <View key={p.id} style={styles.pointRow}>
                  <Text style={styles.bullet}>•</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.point}>{lang === 'fr' ? p.fr : p.wo}</Text>
                    {lang === 'wo-fr' && p.wo !== p.fr ? <Text style={styles.pointFr}>{p.fr}</Text> : null}
                  </View>
                </View>
              ))}
            </>
          ) : null}

          <Text style={styles.disclaimer}>
            {t('Aide-mémoire personnel, pas un diagnostic.', 'Fàttalikaay bu sa bopp, du xamal jàngoro.')}
          </Text>

          <View style={styles.afterBox}>
            <Text style={styles.afterTitle}>{wo ? 'Ginnaaw seetu bi' : 'Après la consultation'}</Text>
            {saved ? (
              <>
                <Text style={styles.success}>
                  {wo
                    ? 'Denc nañu ko ci « Sama consultation », ci sa telefon rekk.'
                    : 'Enregistré dans « Ma consultation », seulement sur ton téléphone.'}
                </Text>
                <FollowUpReminder wo={wo} />
              </>
            ) : (
              <>
                <Text style={styles.hint}>
                  {wo
                    ? 'Jàppal laaj yi nga laaj te bind tontu yi. Ci sa telefon lay des, te ñu kàngal ko.'
                    : 'Coche les questions posées et note les réponses. Ça reste chiffré sur ton téléphone.'}
                </Text>
                <Pressable
                  onPress={handleSave}
                  disabled={!canSave}
                  style={[styles.primary, !canSave && styles.disabled]}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryText}>{wo ? 'Denc ci sama journal' : 'Garder dans mon journal'}</Text>
                </Pressable>
              </>
            )}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 8,
  },
  brand: { fontSize: 13, fontWeight: '700', letterSpacing: 1, color: colors.copper, textTransform: 'uppercase' },
  content: { padding: 20, paddingBottom: 60, gap: 10, maxWidth: 760, width: '100%', alignSelf: 'center' },
  title: { fontSize: 26, fontWeight: '800', color: colors.deepGreen },
  meta: { fontSize: 15, color: colors.mutedText, marginBottom: 6 },
  section: { fontSize: 18, fontWeight: '700', color: colors.copper, marginTop: 14 },
  empty: { fontSize: 15, fontStyle: 'italic', color: colors.mutedText },
  questionBlock: { gap: 6 },
  questionRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 4 },
  question: { flex: 1, fontSize: 19, lineHeight: 26, color: colors.cocoa },
  questionDone: { color: colors.deepGreen },
  answer: {
    marginLeft: 36,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.2)',
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    minHeight: 44,
    color: colors.cocoa,
  },
  pointRow: { flexDirection: 'row', gap: 8 },
  bullet: { fontSize: 18, color: colors.copper },
  point: { fontSize: 17, lineHeight: 24, color: colors.cocoa },
  pointFr: { fontSize: 14, lineHeight: 20, color: colors.mutedText, fontStyle: 'italic' },
  disclaimer: { fontSize: 13, fontStyle: 'italic', color: colors.mutedText, marginTop: 16 },
  afterBox: { marginTop: 20, padding: 16, borderRadius: 12, backgroundColor: colors.linen, gap: 10 },
  afterTitle: { fontSize: 16, fontWeight: '700', color: colors.cocoa },
  hint: { fontSize: 13, color: colors.mutedText, lineHeight: 18 },
  primary: { backgroundColor: colors.deepGreen, borderRadius: 8, paddingVertical: 12, alignItems: 'center' },
  primaryText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  disabled: { opacity: 0.5 },
  success: { fontSize: 13, color: colors.deepGreen, fontWeight: '600' },
});
