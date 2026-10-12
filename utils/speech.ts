import * as Speech from 'expo-speech';

/**
 * Lecture vocale centralisée. Avant ce fichier, chaque écran appelait
 * Speech.speak() directement avec ses propres réglages (langue, débit),
 * sans jamais préciser de voix — ce qui laisse l'appareil choisir sa voix
 * "Default" (souvent la plus robotique), même quand une voix nettement plus
 * fluide est installée sur l'appareil mais simplement pas sélectionnée par
 * défaut. resolveVoice() cherche la meilleure voix disponible pour la
 * langue demandée et la préselectionne explicitement.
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
 * Résout la langue et la voix à utiliser. Pour le wolof, essaie d'abord une
 * vraie voix wolof (rare, mais possible si l'utilisatrice en a installé
 * une) ; à défaut, retombe sur un accent français du Sénégal plutôt qu'un
 * français générique — plus proche de l'oral wolof réellement entendu.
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
 * Remplace les appels directs à Speech.speak() dans tout le reste de
 * l'appli : même API (texte + callbacks), mais sélectionne la meilleure
 * voix disponible plutôt que de laisser l'appareil retomber sur sa voix
 * "Default". Asynchrone (résolution de la voix), mais renvoie
 * immédiatement — les callbacks onStart/onDone restent le seul moyen de
 * suivre l'état, comme avant.
 */
// Chaque arrêt invalide les lectures encore en attente de la résolution de
// voix : sinon une phrase demandée juste avant une pause (ou un changement
// d'écran) démarrerait quand même, une fois la voix trouvée.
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
