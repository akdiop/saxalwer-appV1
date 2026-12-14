import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as Sharing from 'expo-sharing';

import { useApp } from '../context/appcontext';
import { confirmAction, notify } from '../utils/confirm';
import { buildBackupPayload, consultationNotesOnly, parseBackupExtras, parseBackupPayload } from '../utils/dataBackup';
import { CONSULTATION_JOURNAL_KEY, parseJournal } from '../utils/consultationJournal';
import { collectVoiceNoteNames, selectNotesForBackup } from '../utils/voiceNoteNames';
import { readVoiceNoteBase64, voiceNoteSize, writeVoiceNoteBase64 } from '../utils/voiceNotes';
import { secureStorage } from '../utils/secureStorage';

// Suppression best-effort d'un fichier temporaire (absent ou non supprimable : ignoré).
function deleteQuietly(file: File | null) {
  try {
    if (file?.exists) file.delete();
  } catch {
    // ignoré
  }
}

const BACKUP_PREFIX = 'saxalwer-sauvegarde-';

// Supprime les sauvegardes en clair restées dans le cache (exports précédents).
function purgeOldBackups() {
  try {
    for (const entry of new Directory(Paths.cache).list()) {
      if (entry instanceof File && entry.name.startsWith(BACKUP_PREFIX)) deleteQuietly(entry);
    }
  } catch {
    // ignoré
  }
}

// Exporter / importer une sauvegarde (fichier JSON non chiffré, confirmé
// avant création). Utilisé par l'écran Paramètres.
export function useDataBackup(wo: boolean) {
  // À l'ouverture de l'écran : plus aucune ancienne sauvegarde en clair.
  useEffect(() => {
    if (Platform.OS !== 'web') purgeOldBackups();
  }, []);

  const app = useApp();
  const { restoreFromBackup } = app;

  const handleExportData = async () => {
    // Le fichier exporté n'est pas chiffré : confirmation explicite avant
    // de le générer et de le partager.
    const confirmed = await confirmAction({
      title: wo ? 'Fichier bu ñu tëjul ak caabi (non chiffré)' : 'Fichier non chiffré',
      message: wo
        ? "Fichier bii dina ëmb sa profil, sa topp weer/ëmb, sa journal, li nga bind ci say consultation, say bataaxalu kàddu ak say tànnéef, te dara nëbbuwul ci (amul chiffrement). Dencal ko fu wóor te bul ko séddoo ak ku dul nit ku nga wóolu."
        : "Ce fichier contiendra ton profil, ton suivi cycle/grossesse, ton journal, tes notes de consultation, tes notes vocales et tes réglages en clair, sans chiffrement. Garde-le en lieu sûr et ne le partage qu'avec une personne de confiance.",
      confirmLabel: wo ? 'Waaw, génne ko (exporter)' : "Oui, exporter",
      cancelLabel: wo ? 'Neenal' : 'Annuler',
    });
    if (!confirmed) {
      return;
    }

    let skippedAudio = 0;
    // Copie en clair dans le cache : supprimée après le partage (cf. finally).
    // Sur Android, le partage rend la main avant que l'appli choisie ait lu le
    // fichier : on le laisse, il est purgé au prochain passage sur l'écran.
    let backupFile: File | null = null;
    try {
      const consultation = parseJournal(await secureStorage.getJSON<unknown>(CONSULTATION_JOURNAL_KEY).catch(() => null));
      const names = collectVoiceNoteNames(app.journalEntries, consultation.notes);
      const { included, skipped } = selectNotesForBackup(names.map((name) => ({ name, size: voiceNoteSize(name) })));
      skippedAudio = skipped.length;
      const voiceNotes: Record<string, string> = {};
      for (const name of included) {
        const b64 = await readVoiceNoteBase64(name);
        if (b64) voiceNotes[name] = b64;
      }
      const payload = buildBackupPayload(app as unknown as Record<string, unknown>, {
        consultationJournal: consultationNotesOnly(consultation),
        voiceNotes,
      });
      const dateStamp = new Date().toISOString().slice(0, 10);
      const file = new File(Paths.cache, `${BACKUP_PREFIX}${dateStamp}.json`);
      if (file.exists) {
        file.delete();
      }
      file.create();
      file.write(JSON.stringify(payload, null, 2));
      backupFile = file;

      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        notify(
          'SaxalWér',
          wo ? 'Séddoo fichier manul a dox ci telefon bii.' : "Le partage de fichiers n'est pas disponible sur cet appareil."
        );
        return;
      }
      await Sharing.shareAsync(file.uri, {
        mimeType: 'application/json',
        dialogTitle: wo ? 'Denc sama sauvegarde' : 'Enregistrer ma sauvegarde',
      });
      if (skippedAudio > 0) {
        notify(
          'SaxalWér',
          wo
            ? `${skippedAudio} bataaxalu kàddu diis nañu lool ngir sauvegarde bi (kàddu gu gudd lool walla dayo bi ëpp na) : ci telefon bii lañuy des.`
            : `${skippedAudio} note${skippedAudio > 1 ? 's' : ''} vocale${skippedAudio > 1 ? 's' : ''} trop lourde${skippedAudio > 1 ? 's' : ''} pour la sauvegarde (note très longue ou taille maximale atteinte) : elle${skippedAudio > 1 ? 's restent' : ' reste'} sur ce téléphone.`
        );
      }
    } catch {
      notify(
        'SaxalWér',
        wo ? 'Mënunu génne say xibaar léegi.' : "Impossible d'exporter tes données pour le moment."
      );
    } finally {
      if (Platform.OS !== 'android') deleteQuietly(backupFile);
    }
  };

  const handleImportData = async () => {
    // Copie temporaire faite par le sélecteur (copyToCacheDirectory) : supprimée après l'import.
    let pickedCopy: File | null = null;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/json', 'text/*', '*/*'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets[0]) {
        return;
      }

      pickedCopy = new File(result.assets[0].uri);
      const raw = await pickedCopy.text();
      const json = JSON.parse(raw);
      const parsed = parseBackupPayload(json);
      const extras = parseBackupExtras(json);
      if (!parsed) {
        notify(
          'SaxalWér',
          wo
            ? 'Fichier bii du sauvegarde SaxalWér bu ñu xam.'
            : "Ce fichier n'est pas une sauvegarde SaxalWér reconnue."
        );
        return;
      }

      const confirmed = await confirmAction({
        title: wo ? 'Dellooo sauvegarde bii ?' : 'Restaurer cette sauvegarde ?',
        message: wo
          ? 'Lii dina wuutal say xibaar yu léegi ci telefon bii ak yi nekk ci fichier bi.'
          : "Cela remplacera tes données actuelles sur cet appareil par celles du fichier.",
        confirmLabel: wo ? 'Delloo ko' : 'Restaurer',
        destructive: true,
      });
      if (!confirmed) {
        return;
      }

      restoreFromBackup(parsed);
      Object.entries(extras.voiceNotes).forEach(([name, b64]) => writeVoiceNoteBase64(name, b64));
      if (extras.consultationJournal) {
        // Les barrières déjà notées sur ce téléphone sont conservées (elles ne sont jamais sauvegardées).
        const current = parseJournal(await secureStorage.getJSON<unknown>(CONSULTATION_JOURNAL_KEY).catch(() => null));
        await secureStorage.setJSON(CONSULTATION_JOURNAL_KEY, { ...current, notes: extras.consultationJournal.notes });
      }
      notify(
        'SaxalWér',
        wo ? 'Sa sauvegarde dellu na, lépp baax na.' : 'Ta sauvegarde a été restaurée avec succès.'
      );
    } catch {
      notify(
        'SaxalWér',
        wo ? 'Mënunu jàng fichier sauvegarde bii.' : "Impossible de lire ce fichier de sauvegarde."
      );
    } finally {
      deleteQuietly(pickedCopy);
    }
  };

  return { handleExportData, handleImportData };
}
