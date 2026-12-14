import { Feather } from '@expo/vector-icons';
import { Audio, InterruptionModeIOS } from 'expo-av';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { useMinorProfile } from '../hooks/useMinorProfile';
import { MINOR_TRANSCRIPTION_NOTICE } from '../utils/remoteAiPolicy';
import { confirmAction, notify } from '../utils/confirm';
import { transcribeAudio } from '../utils/transcribeAudio';
import { deleteVoiceNote, discardRecording, keepRecording, voiceNoteExists, voiceNoteUri, voiceNotesSupported } from '../utils/voiceNotes';

// Qualité « voix » (mono, 32 kbit/s) : environ 240 Ko par minute, assez
// léger pour être inclus dans une sauvegarde.
const VOICE_RECORDING: Audio.RecordingOptions = {
  isMeteringEnabled: false,
  android: {
    extension: '.m4a',
    outputFormat: Audio.AndroidOutputFormat.MPEG_4,
    audioEncoder: Audio.AndroidAudioEncoder.AAC,
    sampleRate: 22050,
    numberOfChannels: 1,
    bitRate: 32000,
  },
  ios: {
    extension: '.m4a',
    outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
    audioQuality: Audio.IOSAudioQuality.MEDIUM,
    sampleRate: 22050,
    numberOfChannels: 1,
    bitRate: 32000,
    linearPCMBitDepth: 16,
    linearPCMIsBigEndian: false,
    linearPCMIsFloat: false,
  },
  web: { mimeType: 'audio/webm', bitsPerSecond: 32000 },
};

type Props = {
  wo: boolean;
  names: string[];
  onChange: (names: string[]) => void;
  /** Si fourni, propose « Mettre en texte » (avec accord explicite à chaque fois). */
  onTranscribed?: (text: string) => void;
  max?: number;
  /**
   * Brouillon non encore enregistré : retirer une note ne supprime pas le
   * fichier, le parent le fait à l'enregistrement (ou l'abandon) du brouillon.
   */
  deferDelete?: boolean;
};

/**
 * Notes vocales gardées sur le téléphone : enregistrer, réécouter, supprimer.
 * Rien n'est envoyé, sauf si l'utilisatrice demande elle-même une transcription.
 */
export default function VoiceNotes({ wo, names, onChange, onTranscribed, max = 5, deferDelete = false }: Props) {
  const [recording, setRecording] = React.useState<Audio.Recording | null>(null);
  const [playing, setPlaying] = React.useState<string | null>(null);
  const [transcribing, setTranscribing] = React.useState<string | null>(null);
  const soundRef = React.useRef<Audio.Sound | null>(null);
  const recordingRef = React.useRef<Audio.Recording | null>(null);
  const minorProfile = useMinorProfile();

  // En quittant l'écran : couper le micro et jeter l'enregistrement en cours, jamais gardé.
  React.useEffect(
    () => () => {
      soundRef.current?.unloadAsync().catch(() => undefined);
      const rec = recordingRef.current;
      recordingRef.current = null;
      if (rec) {
        rec
          .stopAndUnloadAsync()
          .catch(() => undefined)
          .then(() => {
            discardRecording(rec.getURI());
            return Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true });
          })
          .catch(() => undefined);
      }
    },
    [],
  );

  if (!voiceNotesSupported) {
    return (
      <Text style={styles.hint}>
        {wo
          ? 'Bataaxalu kàddu yi, ci app bu telefon bi rekk lañu am.'
          : 'Les notes vocales sont disponibles dans l’application mobile.'}
      </Text>
    );
  }

  const start = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        notify('Micro', wo ? 'Bañ nañu ndigal ngir micro bi.' : 'Autorisation du micro refusée.');
        return;
      }
      await soundRef.current?.unloadAsync().catch(() => undefined);
      setPlaying(null);
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        interruptionModeIOS: InterruptionModeIOS.DoNotMix,
      });
      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync(VOICE_RECORDING);
      await rec.startAsync();
      recordingRef.current = rec;
      setRecording(rec);
    } catch {
      notify('Audio', wo ? 'Mënuma ko dencal.' : "Impossible d'enregistrer.");
    }
  };

  const stop = async () => {
    const rec = recording;
    recordingRef.current = null;
    setRecording(null);
    if (!rec) return;
    try {
      await rec.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true });
      const uri = rec.getURI();
      const name = uri ? keepRecording(uri) : null;
      if (name) onChange([...names, name]);
      else notify('Audio', wo ? 'Mënuma denc baat bi.' : "La note vocale n'a pas pu être gardée.");
    } catch {
      notify('Audio', wo ? 'Mënuma denc baat bi.' : "La note vocale n'a pas pu être gardée.");
    }
  };

  const togglePlay = async (name: string) => {
    await soundRef.current?.unloadAsync().catch(() => undefined);
    soundRef.current = null;
    if (playing === name) {
      setPlaying(null);
      return;
    }
    const uri = voiceNoteUri(name);
    if (!uri) return;
    try {
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true });
      const { sound } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true });
      soundRef.current = sound;
      setPlaying(name);
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) setPlaying(null);
      });
    } catch {
      setPlaying(null);
      notify('Audio', wo ? 'Mënunu ko jàng.' : 'Lecture impossible.');
    }
  };

  const remove = async (name: string) => {
    const ok = await confirmAction({
      title: wo ? 'Far bataaxalu kàddu bii ?' : 'Supprimer cette note vocale ?',
      message: wo ? 'Dinañu ko far ba fàww.' : 'Elle sera effacée définitivement.',
      confirmLabel: wo ? 'Far' : 'Supprimer',
      cancelLabel: wo ? 'Neenal' : 'Annuler',
      destructive: true,
    });
    if (!ok) return;
    if (playing === name) {
      await soundRef.current?.unloadAsync().catch(() => undefined);
      setPlaying(null);
    }
    if (!deferDelete) deleteVoiceNote(name);
    onChange(names.filter((n) => n !== name));
  };

  const transcribe = async (name: string) => {
    if (!onTranscribed) return;
    // Mineure : la note vocale reste sur le téléphone, sans transcription distante.
    if (minorProfile) {
      notify('Audio', wo ? MINOR_TRANSCRIPTION_NOTICE.wo : MINOR_TRANSCRIPTION_NOTICE.fr);
      return;
    }
    const ok = await confirmAction({
      title: wo ? 'Bind ko ?' : 'Mettre en texte ?',
      message: wo
        ? 'Ngir bind ko, dinañu yónne kàddu gi ab service buy bind kàddu. Soo ko gënalee, sa bataaxalu kàddu mën na des ci sa telefon rekk.'
        : "Pour l'écrire, l'audio est envoyé à un service de transcription. Si tu préfères, ta note vocale peut rester uniquement sur ton téléphone.",
      confirmLabel: wo ? 'Waaw, bind ko' : 'Oui, transcrire',
      cancelLabel: wo ? 'Déedéet' : 'Non',
    });
    if (!ok) return;
    const uri = voiceNoteUri(name);
    if (!uri) return;
    setTranscribing(name);
    const text = await transcribeAudio(uri, wo ? 'wo' : 'fr').catch(() => null);
    setTranscribing(null);
    if (text) onTranscribed(text);
    else
      notify(
        'Audio',
        wo ? 'Mënunu ko bind léegi. Bataaxalu kàddu bi des na.' : 'Transcription impossible pour le moment. La note vocale est gardée.',
      );
  };

  return (
    <View style={styles.wrap}>
      {names.map((name, i) =>
        !voiceNoteExists(name) ? (
          <View key={name} style={[styles.note, styles.noteMissing]}>
            <Feather name="mic-off" size={16} color={colors.mutedText} />
            <Text style={styles.missingText}>
              {wo ? `Bataaxalu kàddu ${i + 1} nekkul ci telefon bii` : `Note vocale ${i + 1} non disponible sur ce téléphone`}
            </Text>
            <Pressable
              onPress={() => onChange(names.filter((n) => n !== name))}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Far ci lim bi' : 'Retirer de la liste'}
            >
              <Feather name="x" size={16} color={colors.mutedText} />
            </Pressable>
          </View>
        ) : (
          <View key={name} style={styles.note}>
            <Pressable
              onPress={() => togglePlay(name)}
              style={styles.play}
              accessibilityRole="button"
              accessibilityLabel={playing === name ? (wo ? 'Taxawal' : 'Arrêter') : wo ? 'Déglu' : 'Écouter'}
            >
              <Feather name={playing === name ? 'pause' : 'play'} size={16} color={colors.white} />
            </Pressable>
            <Text style={styles.noteLabel}>{wo ? `Bataaxalu kàddu ${i + 1}` : `Note vocale ${i + 1}`}</Text>
            {onTranscribed ? (
              transcribing === name ? (
                <ActivityIndicator size="small" color={colors.deepGreen} />
              ) : (
                <Pressable onPress={() => transcribe(name)} hitSlop={6} accessibilityRole="button">
                  <Text style={styles.small}>{wo ? 'Bind ko' : 'Mettre en texte'}</Text>
                </Pressable>
              )
            ) : null}
            <Pressable onPress={() => remove(name)} hitSlop={8} accessibilityRole="button" accessibilityLabel={wo ? 'Far' : 'Supprimer'}>
              <Feather name="trash-2" size={15} color={colors.mutedText} />
            </Pressable>
          </View>
        ),
      )}
      {names.length < max ? (
        <Pressable
          onPress={recording ? stop : start}
          style={[styles.recordButton, recording && styles.recordButtonOn]}
          accessibilityRole="button"
        >
          <Feather name={recording ? 'square' : 'mic'} size={16} color={recording ? colors.white : colors.deepGreen} />
          <Text style={[styles.recordText, recording && styles.recordTextOn]}>
            {recording
              ? wo
                ? 'Taxawal te denc'
                : 'Arrêter et garder'
              : wo
                ? 'Wax : bataaxalu kàddu bi dina des ci sama telefon'
                : 'Parler : note vocale gardée sur mon téléphone'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  hint: { fontSize: 12, lineHeight: 17, color: colors.mutedText },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.linen,
    borderRadius: 12,
    padding: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  play: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.deepGreen, alignItems: 'center', justifyContent: 'center' },
  noteLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.cocoa },
  noteMissing: { borderStyle: 'dashed', backgroundColor: 'transparent' },
  missingText: { flex: 1, fontSize: 13, color: colors.mutedText },
  small: { fontSize: 12, fontWeight: '600', color: colors.copper },
  recordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.deepGreen,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  recordButtonOn: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  recordText: { fontSize: 13, fontWeight: '700', color: colors.deepGreen, textAlign: 'center', flexShrink: 1 },
  recordTextOn: { color: colors.white },
});
