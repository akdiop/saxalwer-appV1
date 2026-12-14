import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Platform, Pressable, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { colors } from '../constants/colors';
import { useActionTracking } from '../context/ActionTrackingContext';
import { useApp } from '../context/appcontext';
import {
  DIALOGUE_TIPS,
  LAW_REFERENCE,
  LAW_SOURCE_URL,
  LEGAL_DISCLAIMER,
  REPRODUCTIVE_RIGHTS,
} from '../data/consultationSheet';
import { useConsultationJournal } from '../hooks/useConsultationJournal';
import { confirmAction, notify } from '../utils/confirm';
import { printOrShareHtml } from '../utils/consultationFicheExport';
import {
  buildSheetHtml,
  buildSheetText,
  buildWatchPoints,
  detectPartnerTopic,
  suggestQuestions,
  whatsappUrl,
  type SheetData,
  type SheetLanguage,
} from '../utils/consultationSheet';
import { speak as speakFluent, stopSpeech } from '../utils/speech';
import ConsultationSheetModal from './ConsultationSheetModal';

interface ConsultationPrepProps {
  articleTitle: string;
  articleId?: number;
  /** Catégorie de l'article (data/articles.ts), pour les questions suggérées. */
  articleCategory?: string;
  wo?: boolean;
}

const LANGS: { id: SheetLanguage; fr: string; wo: string }[] = [
  { id: 'fr', fr: 'Français', wo: 'Faraas' },
  { id: 'wo-fr', fr: 'Wolof + français', wo: 'Wolof + faraas' },
  { id: 'wo', fr: 'Wolof', wo: 'Wolof' },
];

/**
 * « Préparer ma consultation » : une fiche remplie automatiquement à partir
 * des questions, des articles lus, du suivi de cycle et des symptômes
 * déclarés, à montrer au soignant, imprimer ou partager. Tout est calculé
 * sur le téléphone ; rien n'est envoyé sans geste explicite.
 */
export default function ConsultationPrep({ articleTitle, articleCategory, wo = false }: ConsultationPrepProps) {
  const router = useRouter();
  const { actions, orientations, declaredSymptoms, getQuestionsByTopic, addQuestion } = useActionTracking();
  const { cycleData, pregnancyData, discreteMode } = useApp();
  const { journal } = useConsultationJournal();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lang, setLang] = useState<SheetLanguage>(wo ? 'wo-fr' : 'fr');
  const [showSheet, setShowSheet] = useState(false);
  const [showRights, setShowRights] = useState(false);

  useEffect(() => () => stopSpeech(), []);

  const topicQuestions = getQuestionsByTopic(articleTitle);
  const questionTexts = topicQuestions.map((q) => q.question);

  const partnerTopic = useMemo(
    () =>
      detectPartnerTopic(questionTexts, articleCategory) ||
      journal.reflections.some((r) => r.barriers.includes('partner')),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [questionTexts.join('|'), articleCategory, journal.reflections]
  );

  const suggestions = useMemo(
    () => suggestQuestions(articleCategory, questionTexts, { partnerTopic }).slice(0, 4),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [articleCategory, questionTexts.join('|'), partnerTopic]
  );

  const watchPoints = useMemo(
    () =>
      buildWatchPoints({
        cycle: cycleData,
        pregnant: Boolean(pregnancyData?.dueDate),
        declaredSymptoms,
        orientations,
      }),
    [cycleData, pregnancyData?.dueDate, declaredSymptoms, orientations]
  );

  const articlesRead = useMemo(
    () => [...new Set(actions.filter((a) => a.type === 'read_article').map((a) => a.subject))].slice(0, 5),
    [actions]
  );

  const sheet: SheetData = {
    topic: articleTitle,
    date: new Date(),
    questions: questionTexts,
    // Mode discret : rien de son suivi ne sort sur la fiche.
    watchPoints: discreteMode ? [] : watchPoints,
    articlesRead,
    includeRights: partnerTopic,
  };

  const handleListen = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    stopSpeech();
    setIsSpeaking(true);
    const parts = [
      wo ? `Waajal seetu doktoor, mbir mi : ${articleTitle}.` : `Préparation de consultation, sujet : ${articleTitle}.`,
      ...(questionTexts.length
        ? [wo ? 'Samay laaj :' : 'Mes questions :', ...questionTexts.map((q, i) => `${i + 1}. ${q}.`)]
        : [wo ? 'Amagul benn laaj bu ñu denc.' : "Aucune question enregistrée pour l'instant."]),
      ...(sheet.watchPoints.length
        ? [wo ? 'Li war a tax ñu teey :' : 'Points à surveiller :', ...sheet.watchPoints.map((p) => `${wo ? p.wo : p.fr}.`)]
        : []),
      wo ? 'Kayit bii, ngir fàttali sa bopp la, du diagnostic.' : 'Ce document est un aide-mémoire personnel, pas un diagnostic.',
    ];
    speakFluent(parts.join(' '), {
      wo,
      rate: 0.88,
      onDone: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleReformulate = () => {
    const questionsText = questionTexts.length
      ? questionTexts.map((q, i) => `${i + 1}. ${q}`).join(' ')
      : wo
        ? '(amagul laaj yu ñu bind)'
        : '(pas encore de questions notées)';
    const draft = wo
      ? `Mën nga ma dimbali ma bind ci anam gu yomb samay laaj ngir sama seetu ci « ${articleTitle} » ? Lii mooy li ma bind : ${questionsText}`
      : `Peux-tu m'aider à reformuler simplement mes questions pour ma consultation sur « ${articleTitle} » ? Voici mes notes : ${questionsText}`;
    router.push(`/chat?draft=${encodeURIComponent(draft.slice(0, 1000))}` as never);
  };

  // Partager sort la fiche du téléphone : on prévient avant, une fois.
  const confirmShare = () =>
    confirmAction({
      title: wo ? 'Séddoo fiche bi ?' : 'Partager la fiche ?',
      message: wo
        ? 'Fiche bi am na ay xibaar ci sa wér-gu-yaram. Yónne ko rekk ci ku nga wóolu, walla ci sa bopp.'
        : 'La fiche contient des informations sur ta santé. Envoie-la seulement à une personne de confiance, ou à toi-même.',
      confirmLabel: wo ? 'Séddoo' : 'Partager',
      cancelLabel: wo ? 'Neenal' : 'Annuler',
    });

  const handleWhatsApp = async () => {
    if (!(await confirmShare())) return;
    const text = buildSheetText(sheet, lang);
    const native = Platform.OS !== 'web';
    const url = whatsappUrl(text, native);
    try {
      if (native && !(await Linking.canOpenURL(url))) {
        await Share.share({ message: text });
        return;
      }
      await Linking.openURL(url);
    } catch {
      notify(wo ? 'Njuumte' : 'Erreur', wo ? 'Mënunu ko yónne' : "Impossible d'ouvrir WhatsApp");
    }
  };

  const handleShare = async () => {
    if (!(await confirmShare())) return;
    try {
      await Share.share({ message: buildSheetText(sheet, lang), title: 'SaxalWér' });
    } catch {
      notify(wo ? 'Njuumte' : 'Erreur', wo ? 'Mënunu ko séddoo' : 'Impossible de partager');
    }
  };

  const handlePrint = async () => {
    try {
      await printOrShareHtml(buildSheetHtml(sheet, lang), wo ? 'Kayitu seetu doktoor' : 'Fiche de consultation');
    } catch {
      notify(wo ? 'Njuumte' : 'Erreur', wo ? 'Mënunu ko móol' : "Impossible d'imprimer");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="file-document-outline" size={24} color={colors.deepGreen} />
        <Text style={styles.title}>{wo ? 'Waajal sama seetu doktoor' : 'Préparer ma consultation'}</Text>
      </View>
      <Text style={styles.lead}>
        {wo
          ? 'Fiche bi dafay feesu boppam ak say laaj, sa topp weer ak say màndarga. Ci sa telefon rekk lay des.'
          : 'La fiche se remplit toute seule avec tes questions, ton suivi de cycle et tes symptômes. Elle reste sur ton téléphone.'}
      </Text>

      {/* Questions */}
      <View style={styles.block}>
        <Text style={styles.blockTitle}>
          {wo ? `Samay laaj (${questionTexts.length})` : `Mes questions (${questionTexts.length})`}
        </Text>
        {questionTexts.length === 0 ? (
          <Text style={styles.muted}>{wo ? 'Tànnal ci laaj yi ci suuf, walla bindal sa yos.' : 'Choisis parmi les idées ci-dessous, ou écris les tiennes.'}</Text>
        ) : (
          questionTexts.map((q) => (
            <View key={q} style={styles.itemRow}>
              <MaterialCommunityIcons name="checkbox-blank-outline" size={16} color={colors.mutedText} />
              <Text style={styles.itemText}>{q}</Text>
            </View>
          ))
        )}
        {suggestions.length > 0 ? (
          <View style={styles.suggestBox}>
            <Text style={styles.suggestTitle}>{wo ? 'Laaj yu am solo ci mbir mii' : 'Questions utiles sur ce sujet'}</Text>
            {suggestions.map((s) => {
              const text = wo ? s.wo : s.fr;
              return (
                <Pressable
                  key={s.fr}
                  onPress={() => addQuestion(text, articleTitle)}
                  style={styles.suggestRow}
                  accessibilityRole="button"
                  accessibilityLabel={wo ? `Yokk : ${text}` : `Ajouter : ${text}`}
                >
                  <MaterialCommunityIcons name="plus-circle-outline" size={18} color={colors.copper} />
                  <Text style={styles.suggestText}>{text}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>

      {/* Points à surveiller */}
      <View style={styles.block}>
        <Text style={styles.blockTitle}>{wo ? 'Li war a tax ñu teey' : 'Points à surveiller'}</Text>
        {discreteMode ? (
          <Text style={styles.muted}>{wo ? 'Nëbbu nañu ko ci mode discret.' : 'Masqué en mode discret.'}</Text>
        ) : watchPoints.length === 0 ? (
          <Text style={styles.muted}>
            {wo
              ? 'Dara feeñul ci sa topp. Bu nga bindee sa weer ak say màndarga, dinañu leen fi yokk.'
              : 'Rien de particulier dans ton suivi. En notant tes règles et tes symptômes, les points utiles apparaîtront ici.'}
          </Text>
        ) : (
          watchPoints.slice(0, 5).map((p) => (
            <View key={p.id} style={styles.itemRow}>
              <MaterialCommunityIcons name="alert-circle-outline" size={16} color={colors.terracotta} />
              <Text style={styles.itemText}>{wo ? p.wo : p.fr}</Text>
            </View>
          ))
        )}
        {!discreteMode ? (
          <Pressable onPress={() => router.push('/suivi' as never)} style={styles.link} accessibilityRole="button">
            <Text style={styles.linkText}>{wo ? 'Bind sama weer ak samay màndarga' : 'Noter mes règles et mes symptômes'}</Text>
            <Feather name="arrow-right" size={14} color={colors.copper} />
          </Pressable>
        ) : null}
      </View>

      {/* En parler à deux */}
      {partnerTopic ? (
        <View style={styles.dialogueCard}>
          <View style={styles.header}>
            <MaterialCommunityIcons name="account-heart-outline" size={20} color={colors.deepGreen} />
            <Text style={styles.blockTitle}>{wo ? 'Waxtaan ci ak sa jëkkër' : 'En parler à deux'}</Text>
          </View>
          {DIALOGUE_TIPS.map((tip) => (
            <View key={tip.fr} style={styles.itemRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.itemText}>{wo ? tip.wo : tip.fr}</Text>
            </View>
          ))}
          <Pressable
            onPress={() => setShowRights((v) => !v)}
            style={styles.link}
            accessibilityRole="button"
            accessibilityState={{ expanded: showRights }}
          >
            <Text style={styles.linkText}>{wo ? 'Samay sañ-sañ ci yoon wi' : 'Mes droits selon la loi'}</Text>
            <Feather name={showRights ? 'chevron-up' : 'chevron-down'} size={14} color={colors.copper} />
          </Pressable>
          {showRights ? (
            <View style={styles.rightsBox}>
              <Text style={styles.lawTitle}>{wo ? LAW_REFERENCE.wo : LAW_REFERENCE.fr}</Text>
              {REPRODUCTIVE_RIGHTS.map((r) => (
                <Text key={r.article} style={styles.itemText}>
                  <Text style={styles.article}>{r.article}. </Text>
                  {wo ? r.wo : r.fr}
                </Text>
              ))}
              <Text style={styles.muted}>{wo ? LEGAL_DISCLAIMER.wo : LEGAL_DISCLAIMER.fr}</Text>
              <Pressable onPress={() => Linking.openURL(LAW_SOURCE_URL)} accessibilityRole="link">
                <Text style={styles.linkText}>{wo ? 'Jàng yoon wi' : 'Lire le texte de loi'}</Text>
              </Pressable>
            </View>
          ) : null}
          <Pressable onPress={() => router.push('/soutien' as never)} style={styles.link} accessibilityRole="button">
            <Text style={styles.linkText}>
              {wo ? 'Bu nga ragalee walla ñu tiital la : ndimbal ak déglu' : 'Si tu as peur ou subis des menaces : soutien et écoute'}
            </Text>
            <Feather name="arrow-right" size={14} color={colors.copper} />
          </Pressable>
        </View>
      ) : null}

      {/* Langue de la fiche */}
      <View style={styles.block}>
        <Text style={styles.blockTitle}>{wo ? 'Làkk wu fiche bi' : 'Langue de la fiche'}</Text>
        <View style={styles.chips}>
          {LANGS.map((l) => (
            <Pressable
              key={l.id}
              onPress={() => setLang(l.id)}
              style={[styles.chip, lang === l.id && styles.chipOn]}
              accessibilityRole="radio"
              accessibilityState={{ selected: lang === l.id }}
            >
              <Text style={[styles.chipText, lang === l.id && styles.chipTextOn]}>{wo ? l.wo : l.fr}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <TouchableOpacity style={styles.button} onPress={() => setShowSheet(true)} accessibilityRole="button">
        <MaterialCommunityIcons name="cellphone-text" size={20} color={colors.white} />
        <Text style={styles.buttonText}>{wo ? 'Wone fiche bi doktoor bi' : 'Montrer la fiche au soignant'}</Text>
      </TouchableOpacity>

      <View style={styles.secondaryRow}>
        <SecondaryButton icon="whatsapp" label="WhatsApp" onPress={handleWhatsApp} />
        <SecondaryButton icon="printer-outline" label={wo ? 'Móol / PDF' : 'Imprimer / PDF'} onPress={handlePrint} />
        <SecondaryButton icon="share-variant" label={wo ? 'Séddoo' : 'Partager'} onPress={handleShare} />
      </View>
      <View style={styles.secondaryRow}>
        <SecondaryButton
          icon={isSpeaking ? 'stop-circle-outline' : 'volume-high'}
          label={isSpeaking ? (wo ? 'Taxawal' : 'Arrêter') : wo ? 'Déglu fiche bi' : 'Écouter la fiche'}
          onPress={handleListen}
        />
        <SecondaryButton
          icon="message-reply-text-outline"
          label={wo ? 'Defaraat ko ak assistant bi' : "Reformuler avec l'assistante"}
          onPress={handleReformulate}
        />
      </View>

      <View style={styles.journeyRow}>
        <TouchableOpacity onPress={() => router.push('/ma-consultation?onglet=pas-prete' as never)} accessibilityRole="button">
          <Text style={styles.journeyLink}>{wo ? 'Pareegul ?' : 'Pas encore prête ?'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/ma-consultation?onglet=apres' as never)} accessibilityRole="button">
          <Text style={styles.journeyLink}>
            {wo ? 'Seetu nga ba noppi ? Bindal li ñu la wax' : 'Déjà consulté ? Noter ce qui a été dit'}
          </Text>
        </TouchableOpacity>
      </View>

      <ConsultationSheetModal visible={showSheet} onClose={() => setShowSheet(false)} sheet={sheet} lang={lang} wo={wo} />
    </View>
  );
}

function SecondaryButton({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.secondaryButton} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      <MaterialCommunityIcons name={icon as never} size={18} color={colors.deepGreen} />
      <Text style={styles.secondaryButtonText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.linen, borderRadius: 12, padding: 16, marginVertical: 12, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '700', color: colors.cocoa },
  lead: { fontSize: 13, color: colors.mutedText, lineHeight: 18 },
  block: { backgroundColor: colors.white, borderRadius: 10, padding: 12, gap: 8 },
  blockTitle: { fontSize: 13, fontWeight: '700', color: colors.cocoa },
  muted: { fontSize: 12, color: colors.mutedText, lineHeight: 17 },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  itemText: { flex: 1, fontSize: 13, color: colors.cocoa, lineHeight: 19 },
  bullet: { fontSize: 13, color: colors.copper, lineHeight: 19 },
  suggestBox: { borderTopWidth: 1, borderTopColor: 'rgba(26,60,52,0.08)', paddingTop: 8, gap: 6 },
  suggestTitle: { fontSize: 12, fontWeight: '600', color: colors.mutedText },
  suggestRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingVertical: 3 },
  suggestText: { flex: 1, fontSize: 13, color: colors.deepGreen, lineHeight: 19 },
  dialogueCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 12,
    gap: 8,
    borderLeftWidth: 4,
    borderLeftColor: colors.deepGreen,
  },
  rightsBox: { gap: 6, paddingLeft: 4 },
  lawTitle: { fontSize: 12, fontStyle: 'italic', color: colors.mutedText },
  article: { fontWeight: '700', color: colors.deepGreen },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkText: { color: colors.copper, fontWeight: '600', fontSize: 13 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.25)',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  chipOn: { backgroundColor: colors.deepGreen, borderColor: colors.deepGreen },
  chipText: { fontSize: 12, color: colors.deepGreen, fontWeight: '600' },
  chipTextOn: { color: colors.white },
  button: {
    backgroundColor: colors.copper,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  secondaryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.18)',
    backgroundColor: colors.white,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexGrow: 1,
  },
  secondaryButtonText: { color: colors.deepGreen, fontWeight: '600', fontSize: 13 },
  journeyRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  journeyLink: { color: colors.copper, fontWeight: '600', fontSize: 13, textDecorationLine: 'underline' },
});
