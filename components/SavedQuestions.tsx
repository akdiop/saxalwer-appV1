import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import React, { useEffect, useRef, useState } from 'react';
import {
    FlatList,
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { colors } from '../constants/colors';
import { useActionTracking, type SavedQuestion } from '../context/ActionTrackingContext';
import { useApp } from '../context/appcontext';
import { useMinorProfile } from '../hooks/useMinorProfile';
import { MINOR_TRANSCRIPTION_NOTICE } from '../utils/remoteAiPolicy';
import { confirmAction, notify } from '../utils/confirm';
import { transcribeAudio } from '../utils/transcribeAudio';

interface SavedQuestionsProps {
  topicId?: number;
  topicTitle?: string;
}

export default function SavedQuestions({
  topicId,
  topicTitle = 'Ma consultation',
}: SavedQuestionsProps) {
  const { savedQuestions, addQuestion, removeQuestion, getQuestionsByTopic } =
    useActionTracking();
  const { language } = useApp();
  const wo = language === 'wo';
  // Mineure : pas de transcription distante (utils/remoteAiPolicy.ts).
  const minorProfile = useMinorProfile();
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  // Dictée vocale : pour les utilisatrices qui préfèrent (ou ne peuvent que)
  // parler, la question est enregistrée puis transcrite en texte modifiable.
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const recordingRef = useRef<Audio.Recording | null>(null);

  useEffect(
    () => () => {
      recordingRef.current?.stopAndUnloadAsync().catch(() => {});
    },
    []
  );

  const toggleDictation = async () => {
    if (minorProfile) {
      await recordingRef.current?.stopAndUnloadAsync().catch(() => undefined);
      recordingRef.current = null;
      setIsRecording(false);
      notify(wo ? 'Kàddu' : 'Audio', wo ? MINOR_TRANSCRIPTION_NOTICE.wo : MINOR_TRANSCRIPTION_NOTICE.fr);
      return;
    }
    if (isRecording) {
      const active = recordingRef.current;
      recordingRef.current = null;
      setIsRecording(false);
      if (!active) return;
      try {
        await active.stopAndUnloadAsync();
        const uri = active.getURI();
        if (uri) {
          setIsTranscribing(true);
          const transcription = await transcribeAudio(uri, language === 'wo' ? 'wo' : 'fr');
          setIsTranscribing(false);
          if (transcription) {
            setNewQuestion((prev) => (prev.trim() ? `${prev.trim()} ${transcription}` : transcription));
          } else {
            notify(
              wo ? 'Mënunu ko bind' : 'Transcription impossible',
              wo
                ? "Mënuma bind li nga wax (réseau bi ?). Mën nga jéemaat walla bind sa laaj."
                : "Je n'ai pas pu transcrire l'audio (réseau ?). Tu peux réessayer ou écrire ta question."
            );
          }
        }
      } catch {
        setIsTranscribing(false);
        notify(wo ? 'Kàddu' : 'Audio', wo ? 'Am na jafe-jafe ci dencal kàddu gi.' : "Problème avec l'enregistrement.");
      }
      return;
    }

    try {
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        notify(
          wo ? 'Micro' : 'Micro',
          wo ? "Soxla nañu micro bi ngir nga wax sa laaj." : "L'accès au micro est nécessaire pour dicter ta question."
        );
        return;
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await recording.startAsync();
      recordingRef.current = recording;
      setIsRecording(true);
    } catch {
      notify(wo ? 'Kàddu' : 'Audio', wo ? "Mënunu tàmbali dencal kàddu gi ci telefon bii." : "Impossible de démarrer l'enregistrement sur cet appareil.");
    }
  };

  const topicQuestions = topicTitle
    ? getQuestionsByTopic(topicTitle)
    : savedQuestions;

  const handleAddQuestion = async () => {
    if (!newQuestion.trim()) {
      notify(
        wo ? 'Laaj bu amul' : 'Question vide',
        wo ? 'Bindal ab laaj' : 'Veuillez entrer une question'
      );
      return;
    }

    await addQuestion(newQuestion.trim(), topicTitle, topicId);
    setNewQuestion('');
    setIsAddingQuestion(false);
    notify(wo ? 'Baax na' : 'Succès', wo ? 'Laaj bi denc nañu ko' : 'Question enregistrée');
  };

  const handleDeleteQuestion = async (id: string) => {
    const confirmed = await confirmAction({
      title: wo ? 'Far' : 'Supprimer',
      message: wo ? 'Ndax wóor na la ?' : 'Êtes-vous sûr ?',
      confirmLabel: wo ? 'Far' : 'Supprimer',
      destructive: true,
    });

    if (confirmed) {
      removeQuestion(id);
    }
  };

  const renderQuestion = ({ item }: { item: SavedQuestion }) => (
    <View style={styles.questionCard}>
      <View style={styles.questionContent}>
        <MaterialCommunityIcons
          name="help-circle-outline"
          size={18}
          color={colors.deepGreen}
        />
        <Text style={styles.questionText} numberOfLines={2}>
          {item.question}
        </Text>
      </View>
      <TouchableOpacity
        onPress={() => handleDeleteQuestion(item.id)}
        style={styles.deleteButton}
      >
        <MaterialCommunityIcons
          name="close-circle-outline"
          size={20}
          color={colors.terracotta}
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {wo ? `Samay laaj (${topicQuestions.length})` : `Mes questions (${topicQuestions.length})`}
        </Text>
        <TouchableOpacity onPress={() => setIsAddingQuestion(true)}>
          <MaterialCommunityIcons
            name="plus-circle"
            size={24}
            color={colors.deepGreen}
          />
        </TouchableOpacity>
      </View>

      {topicQuestions.length === 0 ? (
        <View style={styles.empty}>
          <MaterialCommunityIcons
            name="help-circle-outline"
            size={32}
            color={colors.mutedText}
          />
          <Text style={styles.emptyText}>
            {wo
              ? `Amul benn laaj bu ñu denc ci ${topicTitle.toLowerCase()}`
              : `Aucune question enregistrée pour ${topicTitle.toLowerCase()}`}
          </Text>
        </View>
      ) : (
        <FlatList
          data={topicQuestions}
          renderItem={renderQuestion}
          keyExtractor={item => item.id}
          scrollEnabled={false}
        />
      )}

      <Modal visible={isAddingQuestion} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{wo ? 'Yokk ab laaj' : 'Ajouter une question'}</Text>
              <TouchableOpacity
                onPress={() => setIsAddingQuestion(false)}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Tëj' : 'Fermer'}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={24}
                  color={colors.deepGreen}
                />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder={wo ? 'Sama laaj...' : 'Ma question...'}
              placeholderTextColor={colors.mutedText}
              value={newQuestion}
              onChangeText={setNewQuestion}
              multiline
              maxLength={200}
              accessibilityLabel={wo ? 'Fi ngay bind sa laaj' : 'Champ pour écrire ta question'}
            />

            <TouchableOpacity
              style={[styles.dictationButton, isRecording && styles.dictationButtonActive]}
              onPress={toggleDictation}
              disabled={isTranscribing}
              accessibilityRole="button"
              accessibilityLabel={isRecording ? (wo ? 'Taxawal wax bi' : 'Arrêter la dictée') : (wo ? 'Wax sama laaj' : 'Dicter ma question')}
            >
              <MaterialCommunityIcons
                name={isRecording ? 'stop-circle' : 'microphone'}
                size={20}
                color={isRecording ? colors.white : colors.deepGreen}
              />
              <Text style={[styles.dictationText, isRecording && styles.dictationTextActive]}>
                {isTranscribing
                  ? (wo ? 'Mu ngi koy bind...' : 'Transcription en cours...')
                  : isRecording
                    ? (wo ? "Noppi naa : bind ko" : "J'ai fini — transcrire")
                    : (wo ? 'Wax sama laaj ci kàddu' : 'Dicter ma question à voix haute')}
              </Text>
            </TouchableOpacity>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.buttonSecondary}
                onPress={() => setIsAddingQuestion(false)}
              >
                <Text style={styles.buttonSecondaryText}>{wo ? 'Neenal' : 'Annuler'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.buttonPrimary}
                onPress={handleAddQuestion}
              >
                <Text style={styles.buttonPrimaryText}>{wo ? 'Yokk' : 'Ajouter'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 12,
    marginVertical: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.cocoa,
  },
  questionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.linen,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    gap: 8,
  },
  questionContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  questionText: {
    fontSize: 13,
    color: colors.deepUmber,
    flex: 1,
  },
  deleteButton: {
    padding: 4,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  emptyText: {
    fontSize: 12,
    color: colors.mutedText,
    textAlign: 'center',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.cocoa,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.cocoa,
    minHeight: 80,
    marginBottom: 16,
    textAlignVertical: 'top',
  },
  dictationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.25)',
    paddingVertical: 11,
    marginBottom: 16,
  },
  dictationButtonActive: {
    backgroundColor: colors.terracotta,
    borderColor: colors.terracotta,
  },
  dictationText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.deepGreen,
  },
  dictationTextActive: {
    color: colors.white,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
  },
  buttonSecondary: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  buttonSecondaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.cocoa,
  },
  buttonPrimary: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: colors.deepGreen,
    alignItems: 'center',
  },
  buttonPrimaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },
});
