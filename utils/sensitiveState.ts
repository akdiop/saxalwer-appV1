/**
 * Champs de l'état de l'application qui révèlent la santé ou la situation
 * personnelle : ils sont enregistrés dans la tranche chiffrée (secureStorage)
 * et jamais dans le blob AsyncStorage en clair. Logique pure, testée par Jest.
 */
import type { AppState } from '../context/appcontext';

export const SENSITIVE_STATE_FIELDS = [
	'journalEntries',
	'cycleData',
	'pregnancyData',
	'sensitiveOrientation',
	'userProfile',
	'orientationSession',
	'lifeSituation',
	'personalization',
	'cycleNotifications',
	'feedbackEntries',
	'selectedAge',
	'selectedNeeds',
	'selectedGoals',
] as const satisfies readonly (keyof AppState)[];

type SensitiveField = (typeof SENSITIVE_STATE_FIELDS)[number];
export type SensitiveStateSlice = Pick<AppState, SensitiveField>;

export const pickSensitiveSlice = (state: AppState): SensitiveStateSlice => {
	const slice = {} as Record<SensitiveField, unknown>;
	for (const field of SENSITIVE_STATE_FIELDS) slice[field] = state[field];
	return slice as SensitiveStateSlice;
};

/** Partie de l'état qui reste dans le blob AsyncStorage en clair. */
export const pickClearSlice = (state: AppState): Omit<AppState, SensitiveField> => {
	const clear: Record<string, unknown> = { ...state };
	for (const field of SENSITIVE_STATE_FIELDS) delete clear[field];
	return clear as Omit<AppState, SensitiveField>;
};

/**
 * Champs sensibles réellement présents dans un blob en clair lu sur le disque
 * (ancienne installation pas encore migrée), sans valeurs par défaut.
 */
export const pickStoredSensitiveFields = (stored: Partial<AppState>): Partial<SensitiveStateSlice> => {
	const slice: Record<string, unknown> = {};
	for (const field of SENSITIVE_STATE_FIELDS) {
		if (Object.prototype.hasOwnProperty.call(stored, field)) slice[field] = stored[field];
	}
	return slice as Partial<SensitiveStateSlice>;
};
