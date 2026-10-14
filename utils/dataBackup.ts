// Sauvegarde/restauration des données de suivi (cycle, grossesse, journal,
// profil...) vers un fichier que l'utilisatrice peut garder de son côté —
// tout est stocké uniquement en local sur l'appareil, donc un changement de
// téléphone ou "Effacer mes données" par erreur perdait tout sans recours.
//
// Volontairement exclu de la sauvegarde : sensitiveOrientation (le
// questionnaire VBG/coercition, la donnée la plus sensible de l'app — on ne
// veut pas qu'elle atterrisse dans un fichier partagé par messagerie), le
// code de verrouillage et les réglages d'affichage discret (spécifiques à
// l'appareil, ne doivent pas être copiés ailleurs), et les indicateurs
// d'onboarding (le nouvel appareil doit repasser par le même parcours).
//
// `extras` ajoute les notes « Après ma consultation » et l'audio des notes
// vocales. Les barrières aux soins (« Quelqu'un m'en empêche »...) restent
// exclues, pour la même raison que sensitiveOrientation.
import { parseJournal, type ConsultationJournal } from './consultationJournal';
import { MAX_RESTORED_NOTE_BASE64, isVoiceNoteName } from './voiceNoteNames';

export const BACKUP_FIELDS = [
	'language',
	'selectedAge',
	'selectedNeeds',
	'selectedGoals',
	'lifeSituation',
	'userProfile',
	'favorites',
	'cycleNotifications',
	'journalEntries',
	'feedbackEntries',
	'notificationPreferences',
	'quickAccessItems',
	'glossaryViews',
	'cycleData',
	'pregnancyData',
	'personalization',
	'mythsAnswered',
	'fichesRead',
	'followedRooms',
	'roomLastSeen',
	'dismissedSuggestionCards',
	'orientationSession',
	'blockedUsers',
] as const;

export type BackupField = (typeof BACKUP_FIELDS)[number];
export type BackupData = Partial<Record<BackupField, unknown>>;

// Version 2 : ajoute `extras` (« Ma consultation » et l'audio des notes
// vocales). Les sauvegardes de version 1 restent lisibles.
export const BACKUP_VERSION = 2;
const BACKUP_MARKER = 'saxalwer-backup';

export interface BackupPayload {
	app: typeof BACKUP_MARKER;
	version: number;
	exportedAt: string;
	data: BackupData;
	extras?: BackupExtras;
}

/** Données hors de l'état principal : journal « Ma consultation » et audio des notes vocales (base64). */
export interface BackupExtras {
	consultationJournal?: ConsultationJournal;
	voiceNotes?: Record<string, string>;
}

/** Ne garde que les notes de consultation : les barrières aux soins ne sortent jamais du téléphone. */
export const consultationNotesOnly = (journal: ConsultationJournal): ConsultationJournal => ({
	...journal,
	reflections: [],
});

export function buildBackupPayload(state: Record<string, unknown>, extras?: BackupExtras): BackupPayload {
	const data: BackupData = {};
	for (const field of BACKUP_FIELDS) {
		if (field in state) {
			data[field] = state[field];
		}
	}
	return {
		app: BACKUP_MARKER,
		version: BACKUP_VERSION,
		exportedAt: new Date().toISOString(),
		data,
		...(extras ? { extras } : {}),
	};
}

/** Relit `extras` en ne gardant que des noms de fichiers sûrs et un journal bien formé. */
export function parseBackupExtras(raw: unknown): { consultationJournal: ConsultationJournal | null; voiceNotes: Record<string, string> } {
	const empty = { consultationJournal: null, voiceNotes: {} };
	if (!raw || typeof raw !== 'object') return empty;
	const extras = (raw as Record<string, unknown>).extras;
	if (!extras || typeof extras !== 'object') return empty;
	const e = extras as Record<string, unknown>;
	const voiceNotes: Record<string, string> = {};
	if (e.voiceNotes && typeof e.voiceNotes === 'object') {
		Object.entries(e.voiceNotes as Record<string, unknown>).forEach(([name, value]) => {
			if (isVoiceNoteName(name) && typeof value === 'string' && value.length > 0 && value.length <= MAX_RESTORED_NOTE_BASE64) {
				voiceNotes[name] = value;
			}
		});
	}
	const journal = e.consultationJournal ? parseJournal(e.consultationJournal) : null;
	return {
		consultationJournal: journal ? { ...journal, reflections: [] } : null,
		voiceNotes,
	};
}

/** Ne renvoie que les clés connues du fichier importé : un fichier trafiqué ne peut pas injecter des champs arbitraires. */
export function parseBackupPayload(raw: unknown): BackupData | null {
	if (!raw || typeof raw !== 'object') return null;
	const obj = raw as Record<string, unknown>;
	if (obj.app !== BACKUP_MARKER || typeof obj.data !== 'object' || obj.data === null) return null;
	const source = obj.data as Record<string, unknown>;
	const safe: BackupData = {};
	for (const field of BACKUP_FIELDS) {
		if (field in source) {
			safe[field] = source[field];
		}
	}
	return safe;
}
