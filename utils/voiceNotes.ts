/**
 * Notes vocales gardées sur le téléphone, pour celles qui préfèrent parler
 * ou ne savent pas écrire : aucun envoi, aucune transcription automatique.
 * Les fichiers vivent dans le dossier privé de l'application (protégé par le
 * chiffrement de l'appareil) ; seul leur nom est enregistré dans les données
 * chiffrées. Indisponible sur la version web.
 */
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

const DIR_NAME = 'voice-notes';

export const voiceNotesSupported = Platform.OS !== 'web';

const voiceDir = () => new Directory(Paths.document, DIR_NAME);

/** Nom de fichier sûr (aucun chemin) : lettres, chiffres, tirets, point. */
export const isVoiceNoteName = (name: unknown): name is string =>
  typeof name === 'string' && /^[a-z0-9_-]+\.(m4a|caf|3gp|aac|webm)$/i.test(name);

export const voiceNoteUri = (name: string): string | null =>
  voiceNotesSupported && isVoiceNoteName(name) ? new File(voiceDir(), name).uri : null;

/** Déplace un enregistrement temporaire dans le dossier privé ; renvoie son nom. */
export function keepRecording(tempUri: string, now: number = Date.now()): string | null {
  if (!voiceNotesSupported) return null;
  try {
    const dir = voiceDir();
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const ext = (tempUri.split('.').pop() || 'm4a').toLowerCase().replace(/[^a-z0-9]/g, '') || 'm4a';
    const name = `vn_${now}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
    if (!isVoiceNoteName(name)) return null;
    new File(tempUri).move(new File(dir, name));
    return name;
  } catch {
    return null;
  }
}

export function deleteVoiceNote(name: string): void {
  if (!voiceNotesSupported || !isVoiceNoteName(name)) return;
  try {
    const file = new File(voiceDir(), name);
    if (file.exists) file.delete();
  } catch {
    // Fichier déjà absent : rien à faire.
  }
}

/** Utilisé par « Effacer mes données ». */
export function deleteAllVoiceNotes(): void {
  if (!voiceNotesSupported) return;
  try {
    const dir = voiceDir();
    if (dir.exists) dir.delete();
  } catch {
    // Dossier absent ou déjà supprimé.
  }
}
