import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { colors } from '../constants/colors';
import { useActionTracking } from '../context/ActionTrackingContext';
import { notify } from '../utils/confirm';
import { speak as speakFluent, stopSpeech } from '../utils/speech';

interface ConsultationPrepProps {
  articleTitle: string;
  articleId?: number;
  wo?: boolean;
}

export default function ConsultationPrep({
  articleTitle,
  wo = false,
}: ConsultationPrepProps) {
  const router = useRouter();
  const { actions, orientations, getQuestionsByTopic } =
    useActionTracking();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(
    () => () => {
      stopSpeech();
    },
    []
  );

  // Gather all relevant data
  const topicQuestions = getQuestionsByTopic(articleTitle);
  const recentActions = actions.slice(0, 5);
  const pendingOrientations = orientations.filter(o => !o.completed);

  // Version parlée de la fiche : les questions et points à surveiller,
  // pour les utilisatrices qui préfèrent écouter que lire.
  const buildSpokenSheet = () => {
    const parts: string[] = wo
      ? [`Waajal consultation, mbir mi : ${articleTitle}.`]
      : [`Préparation de consultation, sujet : ${articleTitle}.`];
    if (topicQuestions.length > 0) {
      parts.push(wo ? 'Samay laaj ngir liggéeykatu wér-gu-yaram bi :' : 'Mes questions pour le professionnel :');
      topicQuestions.forEach((q, i) =>
        parts.push(wo ? `Laaj ${i + 1}. ${q.question}.` : `Question ${i + 1}. ${q.question}.`)
      );
    } else {
      parts.push(wo ? "Amagul benn laaj bu ñu denc." : "Aucune question enregistrée pour l'instant.");
    }
    if (pendingOrientations.length > 0) {
      parts.push(wo ? 'Li war a tax ma teey :' : 'Points à surveiller :');
      pendingOrientations.forEach((o) => parts.push(`${o.recommendation}.`));
    }
    parts.push(
      wo
        ? "Kayit bii, ngir fàttali sa bopp la, du diagnostic."
        : "Ce document est un aide-mémoire personnel, pas un diagnostic."
    );
    return parts.join(' ');
  };

  const handleListen = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    stopSpeech();
    setIsSpeaking(true);
    speakFluent(buildSpokenSheet(), {
      wo,
      rate: 0.88,
      onDone: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  // L'assistante aide à reformuler la version écrite : on ouvre le chat
  // avec un brouillon que l'utilisatrice relit avant d'envoyer.
  const handleReformulate = () => {
    const questionsText = topicQuestions.length > 0
      ? topicQuestions.map((q, i) => `${i + 1}. ${q.question}`).join(' ')
      : wo ? '(amagul laaj yu ñu bind)' : '(pas encore de questions notées)';
    const draft = wo
      ? `Mën nga ma dimbali ma bind ci anam gu yomb samay laaj ngir sama consultation ci « ${articleTitle} » ? ` +
        `Lii mooy li ma bind : ${questionsText}`
      : `Peux-tu m'aider à reformuler simplement mes questions pour ma consultation sur « ${articleTitle} » ? ` +
        `Voici mes notes : ${questionsText}`;
    router.push(`/chat?draft=${encodeURIComponent(draft.slice(0, 1000))}` as never);
  };

  const generateSheet = async () => {
    setIsGenerating(true);
    try {
      const timestamp = new Date().toLocaleDateString('fr-FR');

      const sheetContent = wo
        ? `FICHE BI WAAJAL XAYMA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Mbir mi: ${articleTitle}
Bes: ${timestamp}

XIBAAR YI GIS
${recentActions.length > 0
  ? recentActions.map((a, i) => `${i + 1}. ${a.subject} (${new Date(a.timestamp).toLocaleDateString()})`).join('\n')
  : 'Amul'}

SAMA LAAJ YI NGIR DOKTOOR BI
${topicQuestions.length > 0
  ? topicQuestions.map((q, i) => `${i + 1}. ${q.question}`).join('\n')
  : 'Laaj bu bindaguleen'}

LU WAR A XOOL
${pendingOrientations.length > 0
  ? pendingOrientations.map((o, i) => `${i + 1}. ${o.recommendation} (Xel: ${o.urgencyLevel})`).join('\n')
  : 'Amul lu war a xool'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Xibaar bii mooy sa ndëkkite bopp, du wonn ab diagnostic.
Njëkk ci SaxalWér - Sa yaram, sa gëstu, sa jàmm.`
        : `FICHE DE CONSULTATION PRÉPARÉE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Sujet: ${articleTitle}
Date: ${timestamp}

INFORMATIONS CONSULTÉES
${recentActions.length > 0
  ? recentActions.map((a, i) => `${i + 1}. ${a.subject} (${new Date(a.timestamp).toLocaleDateString()})`).join('\n')
  : 'Aucune'}

MES QUESTIONS POUR LE PROFESSIONNEL
${topicQuestions.length > 0
  ? topicQuestions.map((q, i) => `${i + 1}. ${q.question}`).join('\n')
  : 'Aucune question enregistrée'}

POINTS À SURVEILLER
${pendingOrientations.length > 0
  ? pendingOrientations.map((o, i) => `${i + 1}. ${o.recommendation} (Niveau: ${o.urgencyLevel})`).join('\n')
  : 'Aucun point particulier'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Ce document est un aide-mémoire personnel, pas un diagnostic.
Généré par SaxalWér - Ton corps, ton rythme, ta paix.`;

      // Share or copy
      await Share.share({
        message: sheetContent,
        title: wo ? 'Fiche consultation SaxalWér' : 'Fiche de consultation SaxalWér',
      });

      notify(wo ? 'Baax na' : 'Succès', wo ? 'Fiche bi waajal nañu ko te séddoo nañu ko' : 'Fiche préparée et partagée');
    } catch (error) {
      if ((error as any).code !== 'E_SHARE_CANCELLED') {
        notify(wo ? 'Njuumte' : 'Erreur', wo ? 'Mënunu ko séddoo' : 'Impossible de partager');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <MaterialCommunityIcons
          name="file-document-outline"
          size={24}
          color={colors.deepGreen}
        />
        <Text style={styles.title}>{wo ? 'Waajal sama consultation' : 'Préparer ma consultation'}</Text>
      </View>

      <ScrollView style={styles.preview} scrollEnabled={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{wo ? 'Article yi nga jàng' : 'Articles consultés'}</Text>
          <Text style={styles.sectionContent}>
            {recentActions.length > 0
              ? (wo ? `${recentActions.length} article yu nga xool` : `${recentActions.length} article(s) exploré(s)`)
              : (wo ? 'Xoolagulo benn article' : 'Aucun article exploré')}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{wo ? 'Samay laaj' : 'Mes questions'}</Text>
          <Text style={styles.sectionContent}>
            {topicQuestions.length > 0
              ? (wo ? `${topicQuestions.length} laaj yu ñu denc` : `${topicQuestions.length} question(s) enregistrée(s)`)
              : (wo ? 'Amul benn laaj' : 'Aucune question')}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{wo ? 'Li war a tax nga teey' : 'Points à surveiller'}</Text>
          <Text style={styles.sectionContent}>
            {pendingOrientations.length > 0
              ? (wo ? `${pendingOrientations.length} mbir yu war a wax` : `${pendingOrientations.length} point(s) à aborder`)
              : (wo ? 'Amul benn mbir bu am solo' : 'Aucun point spécifique')}
          </Text>
        </View>
      </ScrollView>

      <TouchableOpacity
        style={[styles.button, isGenerating && styles.buttonDisabled]}
        onPress={generateSheet}
        disabled={isGenerating}
        accessibilityRole="button"
        accessibilityLabel={wo ? 'Séddoo fiche bi' : 'Partager la fiche'}
      >
        <MaterialCommunityIcons
          name={isGenerating ? 'loading' : 'share-variant'}
          size={20}
          color={colors.white}
        />
        <Text style={styles.buttonText}>
          {isGenerating ? (wo ? 'Mu ngi koy sos...' : 'Génération...') : (wo ? 'Séddoo fiche bi' : 'Partager la fiche')}
        </Text>
      </TouchableOpacity>

      <View style={styles.secondaryRow}>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleListen}
          accessibilityRole="button"
          accessibilityLabel={isSpeaking ? (wo ? 'Taxawal' : 'Arrêter') : (wo ? 'Déglu fiche bi' : 'Écouter la fiche')}
        >
          <MaterialCommunityIcons
            name={isSpeaking ? 'stop-circle-outline' : 'volume-high'}
            size={18}
            color={colors.deepGreen}
          />
          <Text style={styles.secondaryButtonText}>
            {isSpeaking ? (wo ? 'Taxawal' : 'Arrêter') : (wo ? 'Déglu fiche bi' : 'Écouter la fiche')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleReformulate}
          accessibilityRole="button"
          accessibilityLabel={wo ? 'Defaraat ko ak assistant bi' : "Reformuler avec l'assistante"}
        >
          <MaterialCommunityIcons name="message-reply-text-outline" size={18} color={colors.deepGreen} />
          <Text style={styles.secondaryButtonText}>
            {wo ? 'Defaraat ko ak assistant bi' : "Reformuler avec l'assistante"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.journeyRow}>
        <TouchableOpacity
          onPress={() => router.push('/ma-consultation?onglet=pas-prete' as never)}
          accessibilityRole="button"
        >
          <Text style={styles.journeyLink}>{wo ? 'Pareegulo ?' : 'Pas encore prête ?'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push('/ma-consultation?onglet=apres' as never)}
          accessibilityRole="button"
        >
          <Text style={styles.journeyLink}>{wo ? 'Seetsi nga ba noppi ? Bindal li ñu la wax' : 'Déjà consulté ? Noter ce qui a été dit'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.linen,
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.cocoa,
  },
  preview: {
    maxHeight: 150,
  },
  section: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.cocoa,
    marginBottom: 4,
  },
  sectionContent: {
    fontSize: 12,
    color: colors.mutedText,
  },
  button: {
    backgroundColor: colors.copper,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  secondaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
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
  secondaryButtonText: {
    color: colors.deepGreen,
    fontWeight: '600',
    fontSize: 13,
  },
  journeyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  journeyLink: {
    color: colors.copper,
    fontWeight: '600',
    fontSize: 13,
    textDecorationLine: 'underline',
  },
});
