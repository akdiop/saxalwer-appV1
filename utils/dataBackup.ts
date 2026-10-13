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

export const BACKUP_VERSION = 1;
const BACKUP_MARKER = 'saxalwer-backup';

export interface BackupPayload {
	app: typeof BACKUP_MARKER;
	version: number;
	exportedAt: string;
	data: BackupData;
}

export function buildBackupPayload(state: Record<string, unknown>): BackupPayload {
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
