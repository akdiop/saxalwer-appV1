/**
 * Notes vocales gardées sur le téléphone, pour celles qui préfèrent parler
 * ou ne savent pas écrire : aucun envoi, aucune transcription automatique.
 * Les fichiers vivent dans le dossier privé de l'application (protégé par le
 * chiffrement de l'appareil) ; seul leur nom est enregistré dans les données
 * chiffrées. Indisponible sur la version web.
 */
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { MAX_RESTORED_NOTE_BASE64, isVoiceNoteName } from './voiceNoteNames';

export { isVoiceNoteName };

const DIR_NAME = 'voice-notes';

export const voiceNotesSupported = Platform.OS !== 'web';

const voiceDir = () => new Directory(Paths.document, DIR_NAME);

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

/** Le fichier est-il présent sur ce téléphone ? (absent après une restauration sans audio, par exemple) */
export function voiceNoteExists(name: string): boolean {
  if (!voiceNotesSupported || !isVoiceNoteName(name)) return false;
  try {
    return new File(voiceDir(), name).exists;
  } catch {
    return false;
  }
}

export function voiceNoteSize(name: string): number {
  if (!voiceNoteExists(name)) return 0;
  try {
    return new File(voiceDir(), name).size;
  } catch {
    return 0;
  }
}

/** Contenu d'une note en base64, pour la sauvegarde. */
export async function readVoiceNoteBase64(name: string): Promise<string | null> {
  if (!voiceNoteExists(name)) return null;
  try {
    return await new File(voiceDir(), name).base64();
  } catch {
    return null;
  }
}

/** Recrée une note depuis une sauvegarde ; ne remplace jamais un fichier existant. */
export function writeVoiceNoteBase64(name: string, base64: string): boolean {
  if (!voiceNotesSupported || !isVoiceNoteName(name)) return false;
  if (typeof base64 !== 'string' || !base64 || base64.length > MAX_RESTORED_NOTE_BASE64) return false;
  if (!/^[A-Za-z0-9+/=\s]+$/.test(base64)) return false;
  try {
    const dir = voiceDir();
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const file = new File(dir, name);
    if (file.exists) return true;
    file.create();
    file.write(base64, { encoding: 'base64' });
    return true;
  } catch {
    return false;
  }
}

/** Supprime un enregistrement temporaire abandonné (jamais déplacé dans le dossier privé). */
export function discardRecording(tempUri: string | null): void {
  if (!voiceNotesSupported || !tempUri) return;
  try {
    const file = new File(tempUri);
    if (file.exists) file.delete();
  } catch {
    // Déjà supprimé par le système.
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
