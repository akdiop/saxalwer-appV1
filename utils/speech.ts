import * as Speech from 'expo-speech';

/**
 * Lecture vocale centralisée : resolveVoice() choisit explicitement la
 * meilleure voix installée pour la langue, plutôt que la voix par défaut.
 */

let voicesPromise: Promise<Speech.Voice[]> | null = null;

async function getVoices(): Promise<Speech.Voice[]> {
  if (!voicesPromise) {
    voicesPromise = Speech.getAvailableVoicesAsync().catch(() => []);
  }
  return voicesPromise;
}

/** Signaux de voix "réseau"/premium dans l'identifiant ou le nom — les
 * plateformes ne rapportent pas toutes VoiceQuality.Enhanced (fiable
 * surtout sur iOS), donc ce filtre texte sert de repli sur Android/Web. */
const PREMIUM_VOICE_PATTERN = /network|wavenet|neural|premium|enhanced|online|google/i;

function pickBestVoice(voices: Speech.Voice[], languagePrefix: string): Speech.Voice | undefined {
  const candidates = voices.filter((voice) =>
    voice.language?.toLowerCase().startsWith(languagePrefix)
  );
  if (candidates.length === 0) {
    return undefined;
  }
  return (
    candidates.find((voice) => voice.quality === Speech.VoiceQuality.Enhanced) ??
    candidates.find((voice) => PREMIUM_VOICE_PATTERN.test(`${voice.identifier} ${voice.name}`)) ??
    candidates[0]
  );
}

/**
 * Résout la langue et la voix. Wolof : voix wolof si installée, sinon
 * français du Sénégal.
 */
async function resolveVoice(wo: boolean): Promise<{ language: string; voice?: string }> {
  const voices = await getVoices();

  if (wo) {
    const woloVoice = pickBestVoice(voices, 'wo');
    if (woloVoice) {
      return { language: 'wo', voice: woloVoice.identifier };
    }
    const senegalVoice = pickBestVoice(voices, 'fr-sn') ?? pickBestVoice(voices, 'fr');
    return { language: 'fr-SN', voice: senegalVoice?.identifier };
  }

  const frenchVoice = pickBestVoice(voices, 'fr');
  return { language: 'fr-FR', voice: frenchVoice?.identifier };
}

export type SpeakOptions = {
  wo?: boolean;
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onDone?: () => void;
  onStopped?: () => void;
  onError?: (error: Error) => void;
};

/**
 * Même API que Speech.speak(), avec sélection de la voix. Renvoie
 * immédiatement : l'état se suit via onStart/onDone.
 */
// Chaque arrêt invalide les lectures en attente de résolution de voix.
let generation = 0;

export function speak(text: string, options: SpeakOptions = {}): void {
  const { wo = false, rate = 0.95, pitch = 1.0, onStart, onDone, onStopped, onError } = options;
  const mine = generation;

  void resolveVoice(wo).then(({ language, voice }) => {
    if (mine !== generation) {
      onStopped?.();
      return;
    }
    Speech.speak(text, {
      language,
      voice,
      rate,
      pitch,
      onStart,
      onDone,
      onStopped,
      onError,
    });
  });
}

export function stopSpeech(): void {
  generation += 1;
  Speech.stop();
}
