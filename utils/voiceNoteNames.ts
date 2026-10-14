/**
 * Règles pures sur les notes vocales (noms de fichiers, sélection pour la
 * sauvegarde), séparées de utils/voiceNotes.ts pour être testées par Jest.
 */

/** Nom de fichier sûr (aucun chemin) : lettres, chiffres, tirets, point. */
export const isVoiceNoteName = (name: unknown): name is string =>
  typeof name === 'string' && /^[a-z0-9_-]+\.(m4a|caf|3gp|aac|webm)$/i.test(name);

/** Plafond d'audio inclus dans une sauvegarde (octets, avant encodage base64). */
export const MAX_BACKUP_AUDIO_BYTES = 25 * 1024 * 1024;
/** Plafond par fichier restauré (caractères base64) : rejette un fichier anormal. */
export const MAX_RESTORED_NOTE_BASE64 = 12 * 1024 * 1024;
/**
 * Plafond par fichier exporté (octets), aligné sur la restauration : le base64
 * pèse 4/3 de l'original. Environ 35 minutes d'enregistrement en qualité voix.
 */
export const MAX_EXPORTED_NOTE_BYTES = Math.floor((MAX_RESTORED_NOTE_BASE64 * 3) / 4) - 1024;

/** Noms de notes vocales cités par le journal et par « Ma consultation », sans doublon. */
export const collectVoiceNoteNames = (
  journalEntries: { voiceNotes?: unknown }[],
  consultationNotes: { voiceNotes?: unknown }[]
): string[] => {
  const names = new Set<string>();
  [...journalEntries, ...consultationNotes].forEach((item) => {
    if (Array.isArray(item.voiceNotes)) item.voiceNotes.filter(isVoiceNoteName).forEach((n) => names.add(n));
  });
  return [...names];
};

/**
 * Choisit les notes à inclure sans dépasser le plafond, des plus récentes aux
 * plus anciennes (le nom contient l'horodatage d'enregistrement).
 */
export const selectNotesForBackup = (
  files: { name: string; size: number }[],
  maxBytes: number = MAX_BACKUP_AUDIO_BYTES,
  maxFileBytes: number = MAX_EXPORTED_NOTE_BYTES
): { included: string[]; skipped: string[] } => {
  const stamp = (name: string) => Number(name.split('_')[1]) || 0;
  const sorted = [...files].filter((f) => f.size > 0).sort((a, b) => stamp(b.name) - stamp(a.name));
  const included: string[] = [];
  const skipped: string[] = [];
  let total = 0;
  sorted.forEach((f) => {
    if (f.size <= maxFileBytes && total + f.size <= maxBytes) {
      included.push(f.name);
      total += f.size;
    } else {
      skipped.push(f.name);
    }
  });
  return { included, skipped };
};
