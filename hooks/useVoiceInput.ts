import { Audio, InterruptionModeIOS } from 'expo-av';
import { useCallback, useRef, useState } from 'react';

import { notify } from '../utils/confirm';
import { transcribeAudio } from '../utils/transcribeAudio';

/**
 * Enregistrement vocal court + transcription, factorisé depuis le mécanisme
 * déjà utilisé par les messages vocaux du chat (app/chat.tsx) pour être
 * réutilisable ailleurs (ex. micro de la recherche en Mode Simplifié) sans
 * dupliquer la gestion des permissions/Audio.Recording.
 */
export function useVoiceInput(wo: boolean) {
	const [isRecording, setIsRecording] = useState(false);
	const [isTranscribing, setIsTranscribing] = useState(false);
	const recordingRef = useRef<Audio.Recording | null>(null);

	const start = useCallback(async () => {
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
			notify('Audio', wo ? 'Mënuma denc ko.' : "Impossible d'enregistrer.");
		}
	}, [wo]);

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

			if (!uri) return null;

			setIsTranscribing(true);
			const transcription = await transcribeAudio(uri, wo ? 'wo' : 'fr');
			setIsTranscribing(false);
			return transcription;
		} catch {
			setIsRecording(false);
			setIsTranscribing(false);
			return null;
		}
	}, [wo]);

	return { isRecording, isTranscribing, start, stop, cancel };
}
