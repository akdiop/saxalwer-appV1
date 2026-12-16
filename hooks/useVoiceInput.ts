import { Audio, InterruptionModeIOS } from 'expo-av';
import { useCallback, useRef, useState } from 'react';

import { notify } from '../utils/confirm';
import { MINOR_TRANSCRIPTION_NOTICE } from '../utils/remoteAiPolicy';
import { transcribeAudio } from '../utils/transcribeAudio';
import { useMinorProfile } from './useMinorProfile';

/**
 * Enregistrement vocal court et transcription (permissions et
 * Audio.Recording), par exemple pour le micro de la recherche.
 */
export function useVoiceInput(wo: boolean) {
	const [isRecording, setIsRecording] = useState(false);
	const [isTranscribing, setIsTranscribing] = useState(false);
	const recordingRef = useRef<Audio.Recording | null>(null);
	// Mineure : pas de transcription distante, donc pas d'enregistrement.
	const minorProfile = useMinorProfile();

	const start = useCallback(async () => {
		if (minorProfile) {
			notify('Audio', wo ? MINOR_TRANSCRIPTION_NOTICE.wo : MINOR_TRANSCRIPTION_NOTICE.fr);
			return;
		}
		try {
			const permission = await Audio.requestPermissionsAsync();
			if (!permission.granted) {
				notify('Permission', wo ? 'Ñu ko bañ ci micro.' : 'Autorisation micro refusée.');
				return;
			}

			await Audio.setAudioModeAsync({
				allowsRecordingIOS: true,
				playsInSilentModeIOS: true,
				interruptionModeIOS: InterruptionModeIOS.DoNotMix,
			});

			const recording = new Audio.Recording();
			await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
			await recording.startAsync();
			recordingRef.current = recording;
			setIsRecording(true);
		} catch {
			notify('Audio', wo ? 'Mënuma ko dencal.' : "Impossible d'enregistrer.");
		}
	}, [minorProfile, wo]);

	const cancel = useCallback(async () => {
		setIsRecording(false);
		if (recordingRef.current) {
			await recordingRef.current.stopAndUnloadAsync().catch(() => undefined);
			recordingRef.current = null;
		}
	}, []);

	/** Arrête l'enregistrement et renvoie le texte transcrit, ou null si indisponible. */
	const stop = useCallback(async (): Promise<string | null> => {
		const active = recordingRef.current;
		if (!active) return null;

		try {
			await active.stopAndUnloadAsync();
			const uri = active.getURI();
			recordingRef.current = null;
			setIsRecording(false);

			if (!uri || minorProfile) return null;

			setIsTranscribing(true);
			const transcription = await transcribeAudio(uri, wo ? 'wo' : 'fr');
			setIsTranscribing(false);
			return transcription;
		} catch {
			setIsRecording(false);
			setIsTranscribing(false);
			return null;
		}
	}, [minorProfile, wo]);

	return { isRecording, isTranscribing, start, stop, cancel };
}
