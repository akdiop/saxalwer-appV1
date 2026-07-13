import { supabase, supabaseConfig } from '../lib/supabase';

const TRANSCRIBE_FUNCTION_NAME = 'transcribe-audio';
// Au-delà (~8 Mo d'audio), la fonction refuse : on évite l'envoi inutile.
const MAX_BASE64_LENGTH = 11 * 1024 * 1024;

const guessMimeType = (uri: string, blobType?: string): string => {
  if (blobType && blobType !== 'application/octet-stream') {
    return blobType;
  }
  if (uri.endsWith('.webm')) return 'audio/webm';
  if (uri.endsWith('.mp3')) return 'audio/mpeg';
  if (uri.endsWith('.wav')) return 'audio/wav';
  if (uri.endsWith('.ogg')) return 'audio/ogg';
  // Enregistrements expo-av natifs (HIGH_QUALITY) : .m4a/.caf → mp4/aac.
  return 'audio/mp4';
};

const blobToBase64 = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error('read failed'));
    reader.readAsDataURL(blob);
  });

/**
 * Transcrit un message vocal en texte via l'Edge Function transcribe-audio.
 * Fonctionne avec les URIs blob/file du web comme avec les fichiers natifs
 * (fetch sait lire les deux). Retourne null si indisponible : l'appelant
 * garde alors le comportement "message vocal non transcrit".
 */
export const transcribeAudio = async (
  audioUri: string,
  language: 'fr' | 'wo'
): Promise<string | null> => {
  if (!supabaseConfig.isConfigured || !supabaseConfig.functionsBaseUrl || !audioUri) {
    return null;
  }

  try {
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;
    if (!accessToken) {
      return null;
    }

    const audioResponse = await fetch(audioUri);
    if (!audioResponse.ok) {
      return null;
    }
    const blob = await audioResponse.blob();
    const audioBase64 = await blobToBase64(blob);
    if (!audioBase64 || audioBase64.length > MAX_BASE64_LENGTH) {
      return null;
    }

    const response = await fetch(
      `${supabaseConfig.functionsBaseUrl}/${TRANSCRIBE_FUNCTION_NAME}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
          ...(supabaseConfig.publicKey ? { apikey: supabaseConfig.publicKey } : {}),
        },
        body: JSON.stringify({
          audioBase64,
          mimeType: guessMimeType(audioUri, blob.type),
          language,
        }),
      }
    );

    if (!response.ok) {
      return null;
    }

    const result = (await response.json()) as { text?: string };
    const text = typeof result.text === 'string' ? result.text.trim() : '';
    return text.length > 0 ? text : null;
  } catch {
    return null;
  }
};
