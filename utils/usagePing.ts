import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

/**
 * Compteur d'usage sans identifiant, seulement avec l'accord « statistiques ».
 *
 * Le téléphone garde la liste de ses jours d'ouverture (7 derniers jours,
 * rien d'autre) et envoie au plus un signal par jour :
 *   - la plateforme (web installée sur l'écran d'accueil, web navigateur,
 *     iOS, Android) ;
 *   - « première ouverture », une seule fois ;
 *   - une tranche calculée ici : ouverte 1 jour, 2-3 jours ou 4 jours ou
 *     plus sur les 7 derniers jours.
 * Le serveur n'additionne que des totaux par jour : aucune personne ne peut
 * être suivie, aucune donnée de santé n'est envoyée.
 */

export const USAGE_DAYS_KEY = 'saxalwer_usage_days_v1';
export const USAGE_LAST_PING_KEY = 'saxalwer_usage_last_ping_v1';
export const USAGE_FIRST_SENT_KEY = 'saxalwer_usage_first_sent_v1';
/** Mode test de l'équipe (utils/testMode.ts) : même clé, sans import circulaire. */
export const TEST_MODE_KEY = 'saxalwer_test_mode_v1';

export type UsagePlatform = 'web-installed' | 'web-browser' | 'ios' | 'android';
export type UsageBucket = '1' | '2-3' | '4+';

export const localDateKey = (date: Date): string => {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
};

/** Ajoute aujourd'hui et ne garde que les 7 derniers jours. */
export function updateOpenDays(days: string[], today: Date): string[] {
	const keys = new Set(days);
	keys.add(localDateKey(today));
	const oldest = new Date(today);
	oldest.setHours(0, 0, 0, 0);
	oldest.setDate(oldest.getDate() - 6);
	const limit = localDateKey(oldest);
	return [...keys].filter((key) => key >= limit).sort();
}

export function bucketFor(openDays: number): UsageBucket {
	if (openDays >= 4) return '4+';
	if (openDays >= 2) return '2-3';
	return '1';
}

export function currentPlatform(): UsagePlatform {
	if (Platform.OS === 'ios') return 'ios';
	if (Platform.OS === 'android') return 'android';
	const standalone =
		typeof window !== 'undefined' &&
		(window.matchMedia?.('(display-mode: standalone)').matches ||
			(navigator as Navigator & { standalone?: boolean }).standalone === true);
	return standalone ? 'web-installed' : 'web-browser';
}

const readDays = async (): Promise<string[]> => {
	try {
		const raw = await AsyncStorage.getItem(USAGE_DAYS_KEY);
		const parsed = raw ? JSON.parse(raw) : [];
		return Array.isArray(parsed) ? parsed.filter((d) => typeof d === 'string') : [];
	} catch {
		return [];
	}
};

type PingOptions = {
	consent: boolean;
	send: (payload: { platform: UsagePlatform; first: boolean; bucket: UsageBucket }) => Promise<boolean>;
	now?: Date;
};

// Un seul passage à la fois (ouverture et accord au même moment).
let inFlight: Promise<'sent' | 'skipped'> | null = null;

/**
 * À appeler à l'ouverture (et au retour au premier plan). Note le jour sur le
 * téléphone ; envoie le signal du jour si l'accord est donné et qu'il n'est
 * pas déjà parti.
 */
export function recordOpenAndPing(options: PingOptions): Promise<'sent' | 'skipped'> {
	if (!inFlight) {
		inFlight = runPing(options).finally(() => {
			inFlight = null;
		});
	}
	return inFlight;
}

async function runPing(options: {
	consent: boolean;
	send: (payload: { platform: UsagePlatform; first: boolean; bucket: UsageBucket }) => Promise<boolean>;
	now?: Date;
}): Promise<'sent' | 'skipped'> {
	// Appareil de l'équipe en mode test : aucun signal, aucun jour noté.
	if ((await AsyncStorage.getItem(TEST_MODE_KEY).catch(() => null)) === '1') return 'skipped';
	const now = options.now ?? new Date();
	const today = localDateKey(now);
	const days = updateOpenDays(await readDays(), now);
	await AsyncStorage.setItem(USAGE_DAYS_KEY, JSON.stringify(days)).catch(() => undefined);
	if (!options.consent) return 'skipped';
	if ((await AsyncStorage.getItem(USAGE_LAST_PING_KEY).catch(() => null)) === today) return 'skipped';

	const first = (await AsyncStorage.getItem(USAGE_FIRST_SENT_KEY).catch(() => null)) !== '1';
	const ok = await options
		.send({ platform: currentPlatform(), first, bucket: bucketFor(days.length) })
		.catch(() => false);
	if (!ok) return 'skipped';
	await AsyncStorage.multiSet([
		[USAGE_LAST_PING_KEY, today],
		[USAGE_FIRST_SENT_KEY, '1'],
	]).catch(() => undefined);
	return 'sent';
}

/** Effacement des données : on oublie aussi les jours d'ouverture. */
export async function clearUsageData(): Promise<void> {
	await AsyncStorage.multiRemove([USAGE_DAYS_KEY, USAGE_LAST_PING_KEY, USAGE_FIRST_SENT_KEY]).catch(() => undefined);
}
