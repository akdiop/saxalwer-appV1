import AsyncStorage from '@react-native-async-storage/async-storage';
import React from 'react';
import { Platform, AppState as RNAppState } from 'react-native';

import { clearAllConsents, endOnboardingAttempt, purgeDataLab, setDataLabLanguage, trackEvent } from '@/lib/datalab';
import { deleteMyAccount } from '@/lib/supabase';
import { clearConsentRecord } from '@/utils/consentRecord';
import {
	pickClearSlice,
	pickSensitiveSlice,
	pickStoredSensitiveFields,
	type SensitiveStateSlice,
} from '@/utils/sensitiveState';
import { notify } from '@/utils/confirm';
import type { BackupData } from '@/utils/dataBackup';
import { CHAT_HISTORY_KEY } from '@/constants/storageKeys';
import { mapPersonalizationToProfile } from '@/utils/personalizationMapper';
import { clearAllNotifications, scheduleAllNotifications } from '@/utils/pushNotifications';
import { clearUsageData } from '@/utils/usagePing';
import { secureStorage } from '@/utils/secureStorage';
import { earnSeeds, resetSeeds } from '@/utils/seedsEvents';
import { CONSULTATION_JOURNAL_KEY } from '@/utils/consultationJournal';
import { HEALTH_GOALS_KEY } from '@/utils/healthGoals';
import { TRUSTED_CONTACTS_KEY } from '@/utils/trustedContacts';
import { POLICY_CONSENT_KEY } from '@/utils/policyConsent';
import { deleteAllVoiceNotes } from '@/utils/voiceNotes';
import { clearDeclaredCommunityAge } from '@/utils/communityDeclaredAge';
import * as ExpoCrypto from 'expo-crypto';
import type { SoftChoice } from '@/utils/softWords';
import type { ConversationRegister } from '../supabase/functions/_shared/conversationRegister';
import {
	NO_ATTEMPTS,
	hashLockCode,
	isLockHash,
	APP_LOCK_EXISTS_KEY,
	appLockStateOnReadError,
	isThrottled,
	parseAttemptState,
	registerFailure,
	verifyLockCode,
	type AttemptState,
} from '@/utils/lockCode';

export type GoalId = 'cycle' | 'contraception' | 'grossesse' | 'menopause' | 'bienetre';
export type Language = 'fr' | 'wo';
export type ExperienceMode = 'guide' | 'complet';
export type NetworkStatus = 'online' | 'offline' | 'unknown';
export type LifeSituation =
	| 'curious'
	| 'cycles'
	| 'contraception'
	| 'pregnant'
	| 'trying'
	| 'postpartum'
	| 'menopause'
	| 'general'
	| 'prefer-not-say';

export type NotifCategory =
	| 'cycles'
	| 'contraception'
	| 'articleOfDay'
	| 'dailyTip'
	| 'symptomLog'
	| 'orientation'
	| 'predictive';

export interface CycleNotification {
	id: string;
	message: string;
	metaphor: string;
	/** Versions wolof (notifications créées après l'ajout du wolof). */
	messageWo?: string;
	metaphorWo?: string;
	timestamp: number;
	read: boolean;
	category: NotifCategory;
}

export type NotifFrequency = 'daily' | 'weekly' | 'monthly';

export type SymptomId =
	| 'headache'
	| 'cramps'
	| 'breast-pain'
	| 'bloating'
	| 'mood-swings'
	| 'fatigue'
	| 'nausea'
	| 'back-pain'
	| 'acne'
	| 'cravings'
	| 'insomnia'
	| 'irritability';

export interface SymptomEntry {
	symptomId: SymptomId;
	intensity: 1 | 2 | 3;
	notes?: string;
}

export interface PersonalizationContext {
	ageRange: '15-17' | '18-24' | '25-34' | '35-49' | '50+' | null;
	livingContext: 'alone' | 'parents' | 'partner' | 'roommates' | 'family' | null;
	privacyLevel: 'low' | 'medium' | 'high' | 'very-high' | null;
	socialNorms: 'conservative' | 'moderate' | 'open' | null;
	educationLevel: 'basic' | 'intermediate' | 'advanced' | null;
	preferredTone: 'formal' | 'friendly' | 'sisterly' | null;
	audioPreference: 'always' | 'sometimes' | 'never' | null;
	needsSupport: boolean;
}

export const FREQUENCY_INTERVALS: Record<NotifFrequency, number> = {
	daily: 86400000,
	weekly: 604800000,
	monthly: 2592000000,
};

export interface NotificationPreferences {
	cycles: boolean;
	contraception: boolean;
	articleOfDay: boolean;
	dailyTip: boolean;
	symptomLog: boolean;
	orientation: boolean;
	predictive: boolean;
	/** Détail (règles, pilule, grossesse…) visible dans les notifications. Désactivé par défaut. */
	showDetails?: boolean;
	frequencies: Record<NotifCategory, NotifFrequency>;
	lastSent: Record<NotifCategory, number>;
}

export interface JournalEntry {
	id: string;
	date: number;
	mood: string;
	content: string;
	tags: string[];
	photos: string[];
	/** Notes vocales gardées sur le téléphone (utils/voiceNotes.ts). */
	voiceNotes?: string[];
}

export interface UserProfile {
	name: string;
	photoUrl: string | null;
	birthdate: string;
	location: string;
	personality: string;
	maritalStatus: string;
	childrenCount: number;
	desireChildren: string;
	contraceptionActive: boolean;
	contraceptionMethod: string;
	healthConditions: string[];
	religiousFaith: string;
	educationLevel: string;
	hobbies: string[];
	aboutMe: string;
	pregnancyStatus: string;
	pregnancyWeeks: string;
	pregnancyDueDate: string;
}

export interface FeedbackEntry {
	id: string;
	type: string;
	message: string;
	rating: number;
	timestamp: number;
	userName: string;
	photos: string[];
}

export interface OrientationSession {
	answers: Record<string, string | null>;
	currentStep: number;
	completedAt: number | null;
	level: 'surveillance' | 'recommended' | 'urgent' | null;
}

export type SensitiveOrientationLevel = 'surveillance' | 'recommended' | 'priority' | null;

export interface SensitiveOrientationSession {
	answers: Record<string, string | null>;
	completedAt: number | null;
	level: SensitiveOrientationLevel;
	riskDimensions: string[];
	privacyRisk: boolean;
}

export type QuickAccessId =
	| 'bibliotheque'
	| 'suivi'
	| 'carte'
	| 'about'
	| 'orientation'
	| 'orientation-sensible'
	| 'chat'
	| 'medecins'
	| 'journal'
	| 'faq'
	| 'glossaire'
	| 'urgence'
	| 'stats-sante'
	| 'calendrier'
	| 'mon-contexte'
	| 'communaute'
	| 'premieres-regles'
	| 'parcours-menopause'
	| 'mes-parcours';

export interface DailyLog {
	mood?: string;
	symptoms?: SymptomEntry[];
	flow?: number | null;
	/** Pastilles du journal du jour (data/dayLogOptions.ts), ex. « discharge:creamy ». */
	tags?: string[];
	notes?: string;
	weightKg?: number;
	bloodPressure?: { systolic: number; diastolic: number };
}

export interface PillLog {
	taken: boolean;
	time?: number;
}

export interface CycleData {
	lastPeriodDate: string | null;
	cycleLength: number;
	periodLength: number;
	pillTracking: boolean;
	/** « Non, ça ne me concerne pas » sur l'onglet Contraception du suivi. */
	contraceptionDeclined?: boolean;
	pillLogs: Record<string, PillLog>;
	dailyLogs: Record<string, DailyLog>;
	periodDates: string[];
}

/** Une session de comptage de mouvements fœtaux (repère standard : ~10 mouvements en 2h). */
export interface KickSession {
	id: string;
	date: string;
	startedAt: number;
	durationSec: number;
	count: number;
}

/** Une contraction chronométrée (début + durée), pour repérer leur régularité en fin de grossesse. */
export interface ContractionEntry {
	id: string;
	startedAt: number;
	durationSec: number;
}

export interface PregnancyData {
	dueDate: string | null;
	dailyLogs: Record<string, DailyLog>;
	/** Items cochés par checklist (ex. "monthly", "maternity-bag", "appointments"). */
	checklists: Record<string, string[]>;
	kickSessions: KickSession[];
	contractions: ContractionEntry[];
}

export interface AppState {
	selectedAge: string | null;
	selectedNeeds: string[];
	selectedGoals: GoalId[];
	lifeSituation: LifeSituation | null;
	discreteMode: boolean;
	oralMode: boolean;
	experienceMode: ExperienceMode;
	isOnboarded: boolean;
	hasConsented: boolean;
	hasCompletedTutorial: boolean;
	language: Language;
	favorites: number[];
	privacyConcern: boolean;
	cycleNotifications: CycleNotification[];
	journalEntries: JournalEntry[];
	userProfile: UserProfile;
	hasSeenWelcome: boolean;
	feedbackEntries: FeedbackEntry[];
	orientationSession: OrientationSession;
	sensitiveOrientation: SensitiveOrientationSession;
	notificationPreferences: NotificationPreferences;
	quickAccessItems: QuickAccessId[];
	glossaryViews: Record<string, number>;
	cycleData: CycleData;
	pregnancyData: PregnancyData;
	personalization: PersonalizationContext;
	discreteModeManual: boolean | null; // null = auto, true/false = manuel
	quickHideActive: boolean;
	quickHideRequireCode: boolean;
	/** Mode « Mots doux » : expression choisie à la place de « règles » (utils/softWords). */
	softWords: SoftChoice;
	/** Registre de l'assistante : préférence de conversation, jamais déduite. */
	chatRegister: ConversationRegister;
	biometricUnlockEnabled: boolean;
	mythsAnswered: number[];
	fichesRead: number[];
	/** Termes de glossaire déjà bien répondus dans le jeu d'association. */
	glossaryGameAnswered: string[];
	/** Scénarios "Que ferais-tu ?" déjà explorés. */
	scenariosAnswered: number[];
	/** Cartes "Symptôme → bon réflexe" déjà bien répondues. */
	symptomReflexAnswered: number[];
	followedRooms: string[];
	roomLastSeen: Record<string, number>;
	dismissedSuggestionCards: string[];
	/** userId (communautaire, stable par appareil) des personnes bloquées : leurs messages sont masqués dans tous les salons. */
	blockedUsers: string[];
	/** Nombre de démarrages de l'app (incrémenté une fois par chargement à froid) — sert à faire varier certains contenus (ex. mythe/réalité) d'une connexion à l'autre. */
	appOpenCount: number;
}

export interface AppContextType extends AppState {
	/** true once persisted state has finished loading from AsyncStorage. */
	isLoaded: boolean;
	networkStatus: NetworkStatus;
	isOffline: boolean;
	isOnline: boolean;
	refreshNetworkStatus: () => Promise<NetworkStatus>;
	setAge: (age: string) => void;
	setNeeds: (needs: string[]) => void;
	setGoals: (goals: GoalId[]) => void;
	setLifeSituation: (situation: LifeSituation) => void;
	/**
	 * Activer : propose de créer un code s'il n'y en a pas.
	 * Désactiver : demande le code s'il existe (components/DiscreteModeGate).
	 */
	toggleDiscreteMode: () => void;
	/** Demande en cours pour le mode discret, affichée par DiscreteModeGate. */
	discreteGate: 'offer-code' | 'verify' | null;
	closeDiscreteGate: () => void;
	/** Change le mode discret sans passer par le code (après vérification). */
	setDiscreteModeDirect: (value: boolean) => void;
	toggleOralMode: () => void;
	setQuickHideActive: (active: boolean) => void;
	setQuickHideRequireCode: (value: boolean) => void;
	setSoftWords: (choice: SoftChoice) => void;
	setChatRegister: (register: ConversationRegister) => void;
	/** Vérifie le code (soumis à la limitation des essais). */
	verifyAppLockCode: (code: string) => Promise<boolean>;
	recordMythAnswer: (id: number) => void;
	recordFicheRead: (id: number) => void;
	recordGlossaryGameAnswer: (term: string) => void;
	recordScenarioAnswer: (id: number) => void;
	recordSymptomReflexAnswer: (id: number) => void;
	knowledgeScore: number;
	toggleFollowRoom: (roomId: string) => void;
	markRoomSeen: (roomId: string, timestamp: number) => void;
	dismissSuggestionCard: (id: string) => void;
	blockCommunityUser: (userId: string) => void;
	unblockCommunityUser: (userId: string) => void;
	completeOnboarding: () => void;
	resetOnboarding: () => void;
	completeTutorial: () => void;
	setConsent: (consented: boolean) => void;
	setLanguage: (lang: Language) => void;
	setExperienceMode: (mode: ExperienceMode) => void;
	toggleFavorite: (articleId: number) => boolean;
	isFavorite: (articleId: number) => boolean;
	setPrivacyConcern: (concern: boolean) => void;
	addCycleNotification: (msg: string, metaphor: string, category: NotifCategory) => void;
	markNotificationRead: (id: string) => void;
	deleteNotification: (id: string) => void;
	clearNotifications: () => void;
	unreadCount: number;
	addJournalEntry: (mood: string, content: string, tags: string[], photos: string[], voiceNotes?: string[]) => void;
	updateJournalEntry: (
		id: string,
		mood: string,
		content: string,
		tags: string[],
		photos: string[],
		voiceNotes?: string[]
	) => void;
	deleteJournalEntry: (id: string) => void;
	updateUserProfile: (profile: Partial<UserProfile>) => void;
	setHasSeenWelcome: () => void;
	addFeedback: (feedback: Omit<FeedbackEntry, 'id'>) => void;
	saveOrientation: (session: OrientationSession) => void;
	clearOrientation: () => void;
	saveSensitiveOrientation: (session: SensitiveOrientationSession) => void;
	clearSensitiveOrientation: () => void;
	setNotificationPreferences: (preferences: NotificationPreferences) => void;
	setQuickAccessItems: (items: QuickAccessId[]) => void;
	trackGlossaryView: (term: string) => void;
	updateCycleData: (data: Partial<CycleData>) => void;
	updatePregnancyData: (data: Partial<PregnancyData>) => void;
	setPersonalization: (context: PersonalizationContext) => void;
	/** false si une partie du stockage sécurisé n'a pas pu être effacée. */
	resetAppState: () => Promise<boolean>;
	restoreFromBackup: (data: BackupData) => void;
	appLockEnabled: boolean;
	appLockReady: boolean;
	isAppLocked: boolean;
	/** Le code n'a pas pu être lu (erreur, pas absence) : l'app reste verrouillée. */
	appLockUnreadable: boolean;
	/** Relit le code de verrouillage ; true si la lecture a abouti. */
	retryAppLockLoad: () => Promise<boolean>;
	lockApp: () => Promise<boolean>;
	unlockApp: (code: string) => Promise<boolean>;
	/** Heure (ms) avant laquelle aucun essai de code n'est accepté, ou null. */
	appLockRetryAt: number | null;
	unlockAppWithBiometrics: () => void;
	setAppLockCode: (code: string) => Promise<boolean>;
	disableAppLock: (code: string) => Promise<boolean>;
	toggleBiometricUnlock: () => void;
}

const STORAGE_KEY = 'samawer_state';
const APP_LOCK_CODE_KEY = 'saxalwer_app_lock_code';
const APP_LOCK_ATTEMPTS_KEY = 'saxalwer_app_lock_attempts_v1';
const readLockExistsFlag = async (): Promise<boolean | null> => {
	try {
		const raw = await AsyncStorage.getItem(APP_LOCK_EXISTS_KEY);
		return raw === 'true' ? true : raw === 'false' ? false : null;
	} catch (error) {
		console.error('Failed to read app lock flag', error);
		return null;
	}
};

const writeLockExistsFlag = async (exists: boolean) => {
	try {
		await AsyncStorage.setItem(APP_LOCK_EXISTS_KEY, exists ? 'true' : 'false');
	} catch (error) {
		console.error('Failed to save app lock flag', error);
	}
};
const lockRandomBytes = (n: number) => ExpoCrypto.getRandomBytes(n);
// Données de santé et de situation (liste : utils/sensitiveState.ts) : stockées
// chiffrées via secureStorage, jamais dans le blob AsyncStorage en clair.
const SENSITIVE_STORAGE_KEY = 'samawer_sensitive_state';
// Délai avant l'unique nouvel essai de lecture de la tranche chiffrée.
const SENSITIVE_READ_RETRY_DELAY_MS = 500;

const defaultState: AppState = {
	selectedAge: null,
	selectedNeeds: [],
	selectedGoals: [],
	lifeSituation: null,
	discreteMode: false,
	oralMode: false,
	experienceMode: 'complet',
	isOnboarded: false,
	hasConsented: false,
	hasCompletedTutorial: false,
	language: 'fr',
	favorites: [],
	privacyConcern: false,
	cycleNotifications: [],
	journalEntries: [],
	userProfile: {
		name: '',
		photoUrl: null,
		birthdate: '',
		location: '',
		personality: '',
		maritalStatus: '',
		childrenCount: 0,
		desireChildren: '',
		contraceptionActive: false,
		contraceptionMethod: '',
		healthConditions: [],
		religiousFaith: '',
		educationLevel: '',
		hobbies: [],
		aboutMe: '',
		pregnancyStatus: '',
		pregnancyWeeks: '',
		pregnancyDueDate: '',
	},
	hasSeenWelcome: false,
	feedbackEntries: [],
	orientationSession: {
		answers: {},
		currentStep: 0,
		completedAt: null,
		level: null,
	},
	sensitiveOrientation: {
		answers: {},
		completedAt: null,
		level: null,
		riskDimensions: [],
		privacyRisk: false,
	},
	notificationPreferences: {
		cycles: true,
		contraception: true,
		articleOfDay: true,
		dailyTip: true,
		symptomLog: true,
		orientation: true,
		predictive: true,
		showDetails: false,
		frequencies: {
			cycles: 'weekly',
			contraception: 'monthly',
			articleOfDay: 'daily',
			dailyTip: 'daily',
			symptomLog: 'weekly',
			orientation: 'monthly',
			predictive: 'monthly',
		},
		lastSent: {
			cycles: 0,
			contraception: 0,
			articleOfDay: 0,
			dailyTip: 0,
			symptomLog: 0,
			orientation: 0,
			predictive: 0,
		},
	},
	quickAccessItems: [],
	glossaryViews: {},
	cycleData: {
		lastPeriodDate: null,
		cycleLength: 0,
		periodLength: 0,
		pillTracking: false,
		pillLogs: {},
		dailyLogs: {},
		periodDates: [],
	},
	pregnancyData: {
		dueDate: null,
		dailyLogs: {},
		checklists: {},
		kickSessions: [],
		contractions: [],
	},
	personalization: {
		ageRange: null,
		livingContext: null,
		privacyLevel: null,
		socialNorms: null,
		educationLevel: null,
		preferredTone: null,
		audioPreference: null,
		needsSupport: false,
	},
	discreteModeManual: null, // null = auto, true/false = manuel
	quickHideActive: false,
	quickHideRequireCode: false,
	softWords: 'vrai',
	chatRegister: 'doux',
	biometricUnlockEnabled: false,
	mythsAnswered: [],
	fichesRead: [],
	glossaryGameAnswered: [],
	scenariosAnswered: [],
	symptomReflexAnswered: [],
	followedRooms: [],
	roomLastSeen: {},
	dismissedSuggestionCards: [],
	blockedUsers: [],
	appOpenCount: 0,
};

const AppContext = React.createContext<AppContextType | undefined>(undefined);
const NETWORK_CHECK_URL = 'https://www.google.com/generate_204';

const getBrowserOnlineStatus = () => {
	if (typeof navigator === 'undefined' || typeof navigator.onLine !== 'boolean') {
		return null;
	}

	return navigator.onLine;
};

const probeNetworkStatus = async (): Promise<NetworkStatus> => {
	const browserOnline = getBrowserOnlineStatus();

	if (Platform.OS === 'web') {
		if (browserOnline === false) {
			return 'offline';
		}

		if (browserOnline === true) {
			return 'online';
		}

		return 'unknown';
	}

	try {
		await Promise.race([
			fetch(NETWORK_CHECK_URL, { method: 'GET' }),
			new Promise<never>((_, reject) => {
				setTimeout(() => reject(new Error('timeout')), 4000);
			}),
		]);
		return 'online';
	} catch {
		if (browserOnline === false) {
			return 'offline';
		}

		return 'offline';
	}
};

// Journal du jour : `tags` ne garde que des chaînes (un fichier de sauvegarde
// modifié ou un état ancien ne doit pas faire planter l'affichage du journal).
const sanitizeDailyLogTags = <T extends { dailyLogs?: unknown }>(data: T): T => {
	const logs = data.dailyLogs;
	if (!logs || typeof logs !== 'object' || Array.isArray(logs)) {
		return data;
	}
	const cleaned: Record<string, unknown> = {};
	for (const [date, log] of Object.entries(logs as Record<string, unknown>)) {
		if (log && typeof log === 'object' && 'tags' in log) {
			const { tags, ...rest } = log as DailyLog & { tags?: unknown };
			cleaned[date] = Array.isArray(tags)
				? { ...rest, tags: tags.filter((tag): tag is string => typeof tag === 'string') }
				: rest;
		} else {
			cleaned[date] = log;
		}
	}
	return { ...data, dailyLogs: cleaned };
};

const mergeLoadedState = (loadedState: Partial<AppState>): AppState => {
	const loadedNotificationPreferences = loadedState.notificationPreferences;
	const loadedCycleData = loadedState.cycleData;
	const loadedPregnancyData = loadedState.pregnancyData;
	const loadedUserProfile = loadedState.userProfile;
	const loadedOrientationSession = loadedState.orientationSession;
	const loadedSensitiveOrientation = loadedState.sensitiveOrientation;
	const loadedPersonalization = loadedState.personalization;

	return {
		...defaultState,
		...loadedState,
		// « Mots doux » retiré des réglages : on revient aux vrais mots, même
		// si l'expression avait été choisie avant.
		softWords: 'vrai',
		orientationSession: {
			...defaultState.orientationSession,
			...(loadedOrientationSession ?? {}),
		},
		sensitiveOrientation: {
			...defaultState.sensitiveOrientation,
			...(loadedSensitiveOrientation ?? {}),
		},
		notificationPreferences: {
			...defaultState.notificationPreferences,
			...(loadedNotificationPreferences || {}),
			frequencies: {
				...defaultState.notificationPreferences.frequencies,
				...(loadedNotificationPreferences?.frequencies || {}),
			},
			lastSent: {
				...defaultState.notificationPreferences.lastSent,
				...(loadedNotificationPreferences?.lastSent || {}),
			},
		},
		cycleData: sanitizeDailyLogTags({
			...defaultState.cycleData,
			...(loadedCycleData || {}),
		}),
		pregnancyData: sanitizeDailyLogTags({
			...defaultState.pregnancyData,
			...(loadedPregnancyData || {}),
		}),
		userProfile: {
			...defaultState.userProfile,
			...(loadedUserProfile || {}),
		},
		personalization: {
			...defaultState.personalization,
			...(loadedPersonalization ?? {}),
		},
	};
};

export function AppProvider({ children }: { children: React.ReactNode }) {
	const [state, setState] = React.useState<AppState>(defaultState);
	const [isLoaded, setIsLoaded] = React.useState(false);
	const hasWarnedPersistFailure = React.useRef(false);
	// Le profil ne quitte le blob en clair qu'après une première écriture
	// sécurisée réussie : si le trousseau ou le chiffrement échoue pendant la
	// migration, la copie existante n'est pas perdue.
	const [secureSliceSaved, setSecureSliceSaved] = React.useState(false);
	// 'ready' seulement quand la tranche chiffrée a été lue ou confirmée
	// absente : avant (ou si elle est illisible), on ne l'écrit JAMAIS, sinon
	// les valeurs par défaut écraseraient journal, cycle, grossesse et profil.
	const [sensitiveLoad, setSensitiveLoad] = React.useState<'pending' | 'ready' | 'unreadable'>('pending');
	// Champs sensibles encore présents dans le blob en clair (installation pas
	// encore migrée) : conservés tels quels tant que la tranche chiffrée n'est
	// pas enregistrée, pour ne rien perdre si la migration échoue.
	const legacyBlobSensitiveRef = React.useRef<Partial<SensitiveStateSlice>>({});
	const [networkStatus, setNetworkStatus] = React.useState<NetworkStatus>('unknown');
	// Empreinte du code (utils/lockCode.ts), jamais le code lui-même.
	const [appLockCode, setAppLockCodeState] = React.useState<string | null>(null);
	const [lockAttempts, setLockAttempts] = React.useState<AttemptState>(NO_ATTEMPTS);
	const [isAppLocked, setIsAppLocked] = React.useState(false);
	const [appLockReady, setAppLockReady] = React.useState(false);
	// Lecture du code en échec : on ne sait pas si un code existe, donc on
	// reste verrouillé (fail-closed) au lieu d'ouvrir l'app sans code.
	const [appLockUnreadable, setAppLockUnreadable] = React.useState(false);
	const appLockEnabled = appLockCode !== null || appLockUnreadable;

	const refreshNetworkStatus = React.useCallback(async () => {
		try {
			const nextStatus = await probeNetworkStatus();
			setNetworkStatus(nextStatus);
			return nextStatus;
		} catch {
			setNetworkStatus('unknown');
			return 'unknown';
		}
	}, []);

	React.useEffect(() => {
		let active = true;
		const syncNetworkStatus = async () => {
			const nextStatus = await probeNetworkStatus();

			if (!active) {
				return;
			}

			setNetworkStatus(nextStatus);
		};

		syncNetworkStatus().catch(() => undefined);
		const intervalId = setInterval(() => {
			syncNetworkStatus().catch(() => undefined);
		}, 20000);
		const appStateSubscription = RNAppState.addEventListener('change', (nextState) => {
			if (nextState === 'active') {
				syncNetworkStatus().catch(() => undefined);
			}
		});
		const handleOnline = () => setNetworkStatus('online');
		const handleOffline = () => setNetworkStatus('offline');

		if (Platform.OS === 'web' && typeof window !== 'undefined') {
			window.addEventListener('online', handleOnline);
			window.addEventListener('offline', handleOffline);
		}

		return () => {
			active = false;
			clearInterval(intervalId);
			appStateSubscription.remove();

			if (Platform.OS === 'web' && typeof window !== 'undefined') {
				window.removeEventListener('online', handleOnline);
				window.removeEventListener('offline', handleOffline);
			}
		};
	}, []);

	// Le code de verrouillage est un secret : secureStorage, pas AsyncStorage.
	const loadAppLock = React.useCallback(async (isActive: () => boolean = () => true) => {
		const lockExists = await readLockExistsFlag();
		const codeResult = await secureStorage.getItemResult(APP_LOCK_CODE_KEY);
		const savedAttempts = await secureStorage.getItem(APP_LOCK_ATTEMPTS_KEY);

		if (!isActive()) {
			return false;
		}

		setLockAttempts(parseAttemptState(savedAttempts));

		if (codeResult.status === 'error') {
			if (appLockStateOnReadError(lockExists) === 'open') {
				// Aucun code n'a jamais été créé : rien à protéger, l'app s'ouvre.
				setAppLockUnreadable(false);
				setAppLockCodeState(null);
				setIsAppLocked(false);
				return false;
			}
			setAppLockUnreadable(true);
			setIsAppLocked(true);
			return false;
		}

		let savedCode = codeResult.value;

		// Ancien code stocké en clair : converti en empreinte au premier lancement.
		if (savedCode && !isLockHash(savedCode)) {
			const hashed = hashLockCode(savedCode, lockRandomBytes);
			try {
				await secureStorage.setItem(APP_LOCK_CODE_KEY, hashed);
				savedCode = hashed;
			} catch (error) {
				console.error('Failed to migrate app lock code', error);
			}
		}

		if (!isActive()) {
			return false;
		}

		// Installation antérieure au drapeau, ou drapeau désynchronisé :
		// initialisé (ou corrigé) à chaque lecture réussie du trousseau.
		if (lockExists !== Boolean(savedCode)) {
			await writeLockExistsFlag(Boolean(savedCode));
		}

		setAppLockUnreadable(false);
		setAppLockCodeState(savedCode || null);
		setIsAppLocked(Boolean(savedCode));
		return true;
	}, []);

	React.useEffect(() => {
		let active = true;

		loadAppLock(() => active)
			.catch((error) => {
				console.error('Failed to load app lock code', error);
				if (active) {
					setAppLockUnreadable(true);
					setIsAppLocked(true);
				}
			})
			.finally(() => {
				if (active) {
					setAppLockReady(true);
				}
			});

		return () => {
			active = false;
		};
	}, [loadAppLock]);

	// Un code d'application n'a de valeur que si quitter l'app la reverrouille
	// vraiment : sans ça, appLockEnabled/isAppLocked ne faisaient que changer
	// un état jamais lu par aucun écran.
	React.useEffect(() => {
		if (!appLockEnabled) {
			return;
		}

		const appStateSubscription = RNAppState.addEventListener('change', (nextState) => {
			if (nextState !== 'active') {
				setIsAppLocked(true);
			}
		});

		const handleVisibilityChange = () => {
			if (typeof document !== 'undefined' && document.hidden) {
				setIsAppLocked(true);
			}
		};

		if (Platform.OS === 'web' && typeof document !== 'undefined') {
			document.addEventListener('visibilitychange', handleVisibilityChange);
		}

		return () => {
			appStateSubscription.remove();

			if (Platform.OS === 'web' && typeof document !== 'undefined') {
				document.removeEventListener('visibilitychange', handleVisibilityChange);
			}
		};
	}, [appLockEnabled]);

	React.useEffect(() => {
		const loadState = async () => {
			let parsed: Partial<AppState> | null = null;
			let clearBlobReadable = true;
			try {
				const saved = await AsyncStorage.getItem(STORAGE_KEY);
				parsed = saved ? (JSON.parse(saved) as Partial<AppState>) : null;
			} catch (error) {
				clearBlobReadable = false;
				console.error('Failed to load state', error);
			}

			// « Absente » (première installation, ou pas encore migrée : repli sur
			// le blob principal) n'est pas « illisible » (trousseau, déchiffrement,
			// tranche manquante, JSON corrompu). Un seul nouvel essai, rien n'est
			// supprimé.
			const readSensitive = () =>
				secureStorage.getJSONResult<Partial<SensitiveStateSlice>>(SENSITIVE_STORAGE_KEY);
			let sensitive = await readSensitive();
			if (sensitive.status === 'error') {
				await new Promise((resolve) => setTimeout(resolve, SENSITIVE_READ_RETRY_DELAY_MS));
				sensitive = await readSensitive();
			}
			const sensitiveSlice =
				sensitive.status === 'ok' && sensitive.value && typeof sensitive.value === 'object' && !Array.isArray(sensitive.value)
					? sensitive.value
					: null;
			// Blob illisible sans tranche chiffrée : impossible de savoir si une
			// ancienne installation y gardait encore les données, donc illisible.
			let unreadable =
				(sensitive.status === 'ok' && !sensitiveSlice) ||
				sensitive.status === 'error' ||
				(sensitive.status === 'absent' && !clearBlobReadable);

			legacyBlobSensitiveRef.current = parsed ? pickStoredSensitiveFields(parsed) : {};

			try {
				if (parsed) {
					const merged = mergeLoadedState({ ...parsed, ...(sensitiveSlice ?? {}) });
					setState({ ...merged, appOpenCount: merged.appOpenCount + 1 });
				} else if (sensitiveSlice) {
					const merged = mergeLoadedState(sensitiveSlice);
					setState({ ...merged, appOpenCount: merged.appOpenCount + 1 });
				} else {
					setState((prev) => ({ ...prev, appOpenCount: prev.appOpenCount + 1 }));
				}
			} catch (error) {
				console.error('Failed to load state', error);
				unreadable = true;
			}

			setSensitiveLoad(unreadable ? 'unreadable' : 'ready');
			setIsLoaded(true);

			if (unreadable) {
				notify(
					'SaxalWér',
					parsed?.language === 'wo'
						? // Wolof à valider.
							"Mënuma jàng say xibaar (journal, cycle, ëmb, profil) léegi. Ñu ngi ci sa telefon. Tëjal SaxalWér te ubbiwaat ko ngir jéemaat. Li nga soppi ba noppi duñu ko denc."
						: "Tes données (journal, cycle, grossesse, profil) n'ont pas pu être lues pour le moment. Elles restent sur ton téléphone et n'ont pas été effacées. Ferme puis rouvre SaxalWér pour réessayer. Les modifications faites d'ici là ne seront pas enregistrées."
				);
			}
		};

		loadState();
	}, []);

	React.useEffect(() => {
		if (!isLoaded) {
			return;
		}

		const persistState = async () => {
			try {
				// Les champs sensibles sont enregistrés chiffrés par l'effet ci-dessous.
				// Avant la première écriture chiffrée réussie (ou si la tranche chiffrée
				// est illisible), le blob garde tels quels les champs sensibles qu'il
				// contenait déjà (ancienne installation) : rien n'est perdu si la
				// migration échoue, et aucune nouvelle donnée sensible n'y est écrite.
				await AsyncStorage.setItem(
					STORAGE_KEY,
					JSON.stringify(
						secureSliceSaved
							? pickClearSlice(state)
							: { ...pickClearSlice(state), ...legacyBlobSensitiveRef.current }
					)
				);
				hasWarnedPersistFailure.current = false;
			} catch (error) {
				console.error('Failed to save state', error);
				// Best-effort, une seule fois : sinon chaque frappe/toggle qui
				// suit un échec (l'effet redéclenche à chaque changement de
				// state) redéclencherait le même toast en boucle.
				if (!hasWarnedPersistFailure.current) {
					hasWarnedPersistFailure.current = true;
					notify(
						'SaxalWér',
						state.language === 'wo'
							? "Mënunu denc say coppite léegi. Xoolal ndax am na bérab ci sa telefon."
							: "Impossible d'enregistrer tes modifications pour le moment. Vérifie l'espace de stockage disponible sur ton appareil."
					);
				}
			}
		};

		persistState();
	}, [state, isLoaded, secureSliceSaved]);

	// Reprogramme les notifications locales dès que leurs données changent.
	React.useEffect(() => {
		if (!isLoaded) {
			return;
		}
		scheduleAllNotifications({
			cycleData: state.cycleData,
			pregnancyData: state.pregnancyData,
			notificationPreferences: state.notificationPreferences,
			lifeSituation: state.lifeSituation,
			orientationCompleted: Boolean(state.orientationSession?.completedAt),
			discreteMode: state.discreteMode,
			wo: state.language === 'wo',
		}).catch(() => undefined);
	}, [
		isLoaded,
		state.cycleData,
		state.pregnancyData,
		state.notificationPreferences,
		state.lifeSituation,
		state.orientationSession,
		state.discreteMode,
		state.language,
	]);

	React.useEffect(() => {
		// Jamais avant d'avoir lu la tranche chiffrée (ou confirmé son absence).
		if (!isLoaded || sensitiveLoad !== 'ready') {
			return;
		}

		// Effet dédié, limité aux champs sensibles, pour éviter des écritures chiffrées inutiles.
		secureStorage
			.setJSON(SENSITIVE_STORAGE_KEY, pickSensitiveSlice(state))
			.then(() => setSecureSliceSaved(true))
			.catch((error) => console.error('Failed to save sensitive state', error));
	}, [
		isLoaded,
		sensitiveLoad,
		state.journalEntries,
		state.cycleData,
		state.pregnancyData,
		state.sensitiveOrientation,
		state.userProfile,
		state.orientationSession,
		state.lifeSituation,
		state.personalization,
		state.cycleNotifications,
		state.feedbackEntries,
		state.selectedAge,
		state.selectedNeeds,
		state.selectedGoals,
	]);

	React.useEffect(() => {
		setDataLabLanguage(state.language);
	}, [state.language]);

	React.useEffect(() => {
		if (!isLoaded || state.discreteModeManual !== null) {
			return;
		}

		if (state.privacyConcern && !state.discreteMode) {
			trackEvent('app_mode_discret_enabled', {});
			setState((prev) => ({ ...prev, discreteMode: true }));
		}
	}, [state.privacyConcern, state.discreteMode, state.discreteModeManual, isLoaded]);

	React.useEffect(() => {
		if (!isLoaded) {
			return;
		}

		if (
			state.discreteModeManual === null &&
			(state.personalization.privacyLevel === 'high' ||
				state.personalization.privacyLevel === 'very-high') &&
			!state.discreteMode
		) {
			trackEvent('app_mode_discret_enabled', {});
			setState((prev) => ({ ...prev, discreteMode: true }));
		}
	}, [isLoaded, state.discreteMode, state.discreteModeManual, state.personalization.privacyLevel]);

	// Préférence audio « Toujours » / « Jamais » : appliquée au mode oral quand
	// elle change (onboarding, profil). La bascule manuelle ensuite est respectée.
	const appliedAudioPreferenceRef = React.useRef<PersonalizationContext['audioPreference'] | undefined>(undefined);
	React.useEffect(() => {
		if (!isLoaded) {
			return;
		}
		const audioPreference = state.personalization.audioPreference;
		const previous = appliedAudioPreferenceRef.current;
		appliedAudioPreferenceRef.current = audioPreference;
		if (previous === undefined || previous === audioPreference) {
			return;
		}
		if (audioPreference === 'always') {
			setState((prev) => ({ ...prev, oralMode: true }));
		} else if (audioPreference === 'never') {
			setState((prev) => ({ ...prev, oralMode: false }));
		}
	}, [isLoaded, state.personalization.audioPreference]);

	// Profil « vit chez ses parents » ou confidentialité « très élevée » :
	// notifications de cycle, prédictions et symptômes coupées une seule fois,
	// au moment où le profil bascule. Une réactivation ensuite est respectée.
	const protectiveNotifsRef = React.useRef<boolean | null>(null);
	React.useEffect(() => {
		if (!isLoaded) {
			return;
		}
		const { livingContext, privacyLevel } = state.personalization;
		const protective = livingContext === 'parents' || privacyLevel === 'very-high';
		const wasProtective = protectiveNotifsRef.current;
		protectiveNotifsRef.current = protective;
		if (!protective || wasProtective !== false) {
			return;
		}
		setState((prev) => ({
			...prev,
			notificationPreferences: {
				...prev.notificationPreferences,
				cycles: false,
				predictive: false,
				symptomLog: false,
				frequencies: {
					...prev.notificationPreferences.frequencies,
					cycles: 'monthly',
					symptomLog: 'monthly',
				},
			},
		}));
	}, [isLoaded, state.personalization]);

	React.useEffect(() => {
		if (!isLoaded || !state.isOnboarded) {
			return;
		}

		const prefs = state.notificationPreferences;
		const freqs = prefs.frequencies || defaultState.notificationPreferences.frequencies;
		const lastSent = prefs.lastSent || defaultState.notificationPreferences.lastSent;
		const now = Date.now();

		const isDue = (category: NotifCategory): boolean => {
			const interval = FREQUENCY_INTERVALS[freqs[category] || 'daily'];
			return now - (lastSent[category] || 0) >= interval;
		};

		// Une préférence activée ne suffit pas : pas de rappels contraception
		// pour un profil ménopause ou enceinte, par exemple.
		const isCategoryRelevant = (category: NotifCategory): boolean => {
			if (category === 'contraception') {
				return state.lifeSituation !== 'pregnant' && state.lifeSituation !== 'menopause';
			}
			if (category === 'cycles') {
				return state.lifeSituation !== 'menopause';
			}
			return true;
		};

		const newNotifs: CycleNotification[] = [];

		if (prefs.cycles && isDue('cycles') && isCategoryRelevant('cycles')) {
			const cyclePool = [
				{ msg: "Ton cycle approche d'un nouveau chapitre", metaphor: 'La lune change de visage', msgWo: "Sa weer mu ngi jege ab tappu bu bees", metaphorWo: "Weer wi mu ngi soppi kanamam" },
				{ msg: 'Écoute les signes de ton corps', metaphor: 'Le baobab murmure au vent', msgWo: "Déglul màndargay sa yaram", metaphorWo: "Guy gi mu ngi déey ngelaw li" },
				{ msg: 'Prends un moment pour toi', metaphor: "La terre se repose avant l'aube", msgWo: "Jëlal tuuti jot ngir sa bopp", metaphorWo: "Suuf si dafay noppalu laata fajar" },
				{ msg: 'Ta sagesse intérieure grandit', metaphor: 'Les étoiles guident en silence', msgWo: "Sa xel mu xóot mu ngi màgg", metaphorWo: "Biddiiw yi dañuy jiite ci ndëkkiral" },
			];
			const pick = cyclePool[Math.floor(Math.random() * cyclePool.length)];
			newNotifs.push({
				id: `cyc_${now}`,
				message: pick.msg,
				metaphor: pick.metaphor,
				messageWo: pick.msgWo,
				metaphorWo: pick.metaphorWo,
				timestamp: now,
				read: false,
				category: 'cycles',
			});
		}

		if (prefs.contraception && isDue('contraception') && isCategoryRelevant('contraception')) {
			const contraPool = [
				{
					msg: 'As-tu pensé à ton rendez-vous contraception ?',
					metaphor: 'Le fleuve suit son cours', msgWo: "Ndax fàttaliku nga sa rendez-vous contraception ?", metaphorWo: "Dex gi dafay topp yoonam" },
				{ msg: 'Ta méthode te convient-elle toujours ?', metaphor: 'Chaque saison porte ses choix', msgWo: "Ndax sa méthode mu ngi la jekk ba léegi ?", metaphorWo: "Jamono ju nekk am na ay tànnam" },
			];
			const pick = contraPool[Math.floor(Math.random() * contraPool.length)];
			newNotifs.push({
				id: `contra_${now}`,
				message: pick.msg,
				metaphor: pick.metaphor,
				messageWo: pick.msgWo,
				metaphorWo: pick.metaphorWo,
				timestamp: now + 1,
				read: false,
				category: 'contraception',
			});
		}

		if (prefs.articleOfDay && isDue('articleOfDay')) {
			const articlePool = [
				{
					msg: "Un article t'attend dans la bibliothèque",
					metaphor: "Le savoir nourrit l'esprit", msgWo: "Ab article mu ngi la xaar ci bibliotek bi", metaphorWo: "Xam-xam dafay dundal xel mi" },
				{ msg: 'Découvre la lecture du jour', metaphor: 'Chaque page ouvre un chemin', msgWo: "Xoolal jàng bu tey", metaphorWo: "Bépp xët day ubbi ab yoon" },
			];
			const pick = articlePool[Math.floor(Math.random() * articlePool.length)];
			newNotifs.push({
				id: `art_${now}`,
				message: pick.msg,
				metaphor: pick.metaphor,
				messageWo: pick.msgWo,
				metaphorWo: pick.metaphorWo,
				timestamp: now + 2,
				read: false,
				category: 'articleOfDay',
			});
		}

		if (prefs.dailyTip && isDue('dailyTip')) {
			const tipPool = [
				{
					msg: "Boire de l'eau tiède le matin aide ton corps à s'éveiller",
					metaphor: 'La rosée nourrit la terre', msgWo: "Naan ndox mu tàng-tàngal ci suba dafay dimbali sa yaram mu yewwu", metaphorWo: "Mbeef mi (ndoxum suba si) dafay dundal suuf si" },
				{ msg: 'Respire profondément, ton corps te remercie', metaphor: 'Le vent porte la sérénité', msgWo: "Noyyil bu xóot, sa yaram dina la gërëm", metaphorWo: "Ngelaw li dafay indi jàmm" },
				{
					msg: "Prends 5 minutes pour toi aujourd'hui",
					metaphor: "L'ombre du baobab accueille qui s'arrête", msgWo: "Jëlal 5 simili ngir sa bopp tey", metaphorWo: "Keru guy gi dafay dalal ku fa taxaw" },
			];
			const pick = tipPool[Math.floor(Math.random() * tipPool.length)];
			newNotifs.push({
				id: `tip_${now}`,
				message: pick.msg,
				metaphor: pick.metaphor,
				messageWo: pick.msgWo,
				metaphorWo: pick.metaphorWo,
				timestamp: now + 3,
				read: false,
				category: 'dailyTip',
			});
		}

		if (prefs.symptomLog && isDue('symptomLog')) {
			const logPool = [
				{
					msg: "Comment te sens-tu aujourd'hui ? Note-le dans ton journal",
					metaphor: 'Les mots libèrent le cœur', msgWo: "Naka nga def tey ? Bindal ko ci sa journal", metaphorWo: "Baat yi dañuy yolomal xol bi" },
				{
					msg: 'Enregistrer tes symptômes aide à mieux te connaître',
					metaphor: 'La mémoire du corps est précieuse', msgWo: "Bind say màndarga day tax nga gën a xam sa bopp", metaphorWo: "Fàttaliku gu yaram wi am na solo" },
			];
			const pick = logPool[Math.floor(Math.random() * logPool.length)];
			newNotifs.push({
				id: `sym_${now}`,
				message: pick.msg,
				metaphor: pick.metaphor,
				messageWo: pick.msgWo,
				metaphorWo: pick.metaphorWo,
				timestamp: now + 4,
				read: false,
				category: 'symptomLog',
			});
		}

		if (prefs.orientation && isDue('orientation') && state.sensitiveOrientation?.completedAt) {
			const oriPool = [
				{
					msg: 'Pense à réévaluer ton orientation santé',
					metaphor: 'Le chemin se redessine à chaque pas', msgWo: "Xalaatal ci defaraat sa jubbal ci wér-gu-yaram", metaphorWo: "Yoon wi day soppiku ci bépp jéego" },
				{
					msg: 'Ton bien-être évolue, ton orientation aussi',
					metaphor: 'Les saisons changent, toi aussi', msgWo: "Sa jàmm ci yaram day soppiku, sa jubbal itam", metaphorWo: "Jamono yi dañuy soppiku, yaw itam" },
			];
			const pick = oriPool[Math.floor(Math.random() * oriPool.length)];
			newNotifs.push({
				id: `ori_${now}`,
				message: pick.msg,
				metaphor: pick.metaphor,
				messageWo: pick.msgWo,
				metaphorWo: pick.metaphorWo,
				timestamp: now + 5,
				read: false,
				category: 'orientation',
			});
		}

		if (newNotifs.length > 0) {
			const shuffled = [...newNotifs].sort(() => Math.random() - 0.5);
			const picked = shuffled.slice(0, Math.min(2, shuffled.length));
			const updatedLastSent = { ...lastSent };
			picked.forEach((notification) => {
				updatedLastSent[notification.category] = now;
			});

			setState((prev) => ({
				...prev,
				cycleNotifications: [...picked, ...prev.cycleNotifications.slice(0, 28)],
				notificationPreferences: {
					...prev.notificationPreferences,
					lastSent: updatedLastSent,
				},
			}));
		}
	}, [
		isLoaded,
		state.isOnboarded,
		state.sensitiveOrientation?.completedAt,
		state.lifeSituation,
	]);

	const setAge = (age: string) => setState((prev) => ({ ...prev, selectedAge: age }));
	const setNeeds = (needs: string[]) => setState((prev) => ({ ...prev, selectedNeeds: needs }));
	const setGoals = (goals: GoalId[]) => setState((prev) => ({ ...prev, selectedGoals: goals }));
	const setLifeSituation = (situation: LifeSituation) =>
		setState((prev) => ({ ...prev, lifeSituation: situation }));
	const [discreteGate, setDiscreteGate] = React.useState<'offer-code' | 'verify' | null>(null);
	const setDiscreteModeDirect = React.useCallback((value: boolean) => {
		if (value) trackEvent('app_mode_discret_enabled', {});
		setState((prev) => ({ ...prev, discreteMode: value, discreteModeManual: value }));
	}, []);
	const toggleDiscreteMode = React.useCallback(() => {
		if (!state.discreteMode) {
			setDiscreteModeDirect(true);
			// Sans code, n'importe qui pourrait le désactiver : on propose d'en créer un.
			if (!appLockEnabled) setDiscreteGate('offer-code');
			return;
		}
		// Seule la personne qui connaît le code peut lever le mode discret.
		if (appLockEnabled) setDiscreteGate('verify');
		else setDiscreteModeDirect(false);
	}, [state.discreteMode, appLockEnabled, setDiscreteModeDirect]);
	const closeDiscreteGate = React.useCallback(() => setDiscreteGate(null), []);
	const toggleOralMode = () => setState((prev) => ({ ...prev, oralMode: !prev.oralMode }));
	const setQuickHideActive = (active: boolean) =>
		setState((prev) => ({ ...prev, quickHideActive: active }));
	const setChatRegister = (register: ConversationRegister) =>
		setState((prev) => ({ ...prev, chatRegister: register }));
	const setSoftWords = (choice: SoftChoice) => setState((prev) => ({ ...prev, softWords: choice }));
	const setQuickHideRequireCode = (value: boolean) =>
		setState((prev) => ({ ...prev, quickHideRequireCode: value }));
	// Chaque nouvelle réponse de quiz rapporte des graines (une fois par question, plafond par jour).
	const recordMythAnswer = (id: number) => {
		earnSeeds('quiz_answer', `myth:${id}`);
		setState((prev) =>
			prev.mythsAnswered.includes(id)
				? prev
				: { ...prev, mythsAnswered: [...prev.mythsAnswered, id] }
		);
	};
	const recordFicheRead = (id: number) =>
		setState((prev) =>
			prev.fichesRead.includes(id) ? prev : { ...prev, fichesRead: [...prev.fichesRead, id] }
		);
	const recordGlossaryGameAnswer = (term: string) => {
		earnSeeds('quiz_answer', `glossary:${term}`);
		setState((prev) =>
			prev.glossaryGameAnswered.includes(term)
				? prev
				: { ...prev, glossaryGameAnswered: [...prev.glossaryGameAnswered, term] }
		);
	};
	const recordScenarioAnswer = (id: number) => {
		earnSeeds('quiz_answer', `scenario:${id}`);
		setState((prev) =>
			prev.scenariosAnswered.includes(id)
				? prev
				: { ...prev, scenariosAnswered: [...prev.scenariosAnswered, id] }
		);
	};
	const recordSymptomReflexAnswer = (id: number) => {
		earnSeeds('quiz_answer', `reflex:${id}`);
		setState((prev) =>
			prev.symptomReflexAnswered.includes(id)
				? prev
				: { ...prev, symptomReflexAnswered: [...prev.symptomReflexAnswered, id] }
		);
	};
	const knowledgeScore =
		state.mythsAnswered.length +
		state.fichesRead.length +
		state.glossaryGameAnswered.length +
		state.scenariosAnswered.length +
		state.symptomReflexAnswered.length;
	const toggleFollowRoom = (roomId: string) =>
		setState((prev) => ({
			...prev,
			followedRooms: prev.followedRooms.includes(roomId)
				? prev.followedRooms.filter((id) => id !== roomId)
				: [...prev.followedRooms, roomId],
		}));
	// Référence stable requise : app/communaute/[roomId] l'appelle dans un effet
	// qui en dépend (sinon boucle de rendu).
	const markRoomSeen = React.useCallback((roomId: string, timestamp: number) => {
		setState((prev) => ({
			...prev,
			roomLastSeen: { ...prev.roomLastSeen, [roomId]: timestamp },
		}));
	}, []);
	const dismissSuggestionCard = (id: string) =>
		setState((prev) =>
			prev.dismissedSuggestionCards.includes(id)
				? prev
				: { ...prev, dismissedSuggestionCards: [...prev.dismissedSuggestionCards, id] }
		);
	const blockCommunityUser = (userId: string) =>
		setState((prev) =>
			prev.blockedUsers.includes(userId)
				? prev
				: { ...prev, blockedUsers: [...prev.blockedUsers, userId] }
		);
	const unblockCommunityUser = (userId: string) =>
		setState((prev) => ({
			...prev,
			blockedUsers: prev.blockedUsers.filter((id) => id !== userId),
		}));
	const completeOnboarding = () => {
		setState((prev) => ({ ...prev, isOnboarded: true }));
		// Seule une tentative ouverte par l'écran d'âge compte : refaire le
		// questionnaire d'orientation plus tard n'est pas un onboarding.
		void endOnboardingAttempt().then((attemptId) => {
			if (attemptId) trackEvent('onboarding_completed', {}, { instanceId: attemptId });
		});
	};
	const resetOnboarding = () =>
		setState((prev) => ({
			...prev,
			isOnboarded: false,
			hasCompletedTutorial: false,
			hasSeenWelcome: false,
		}));
	const completeTutorial = () => setState((prev) => ({ ...prev, hasCompletedTutorial: true }));
	const setConsent = (consented: boolean) => {
		setState((prev) => ({ ...prev, hasConsented: consented }));
		trackEvent('privacy_consent_changed', { scope: 'app_terms', granted: consented, notice_version: 'v1' });
	};
	const setLanguage = (lang: Language) => setState((prev) => ({ ...prev, language: lang }));
	const setExperienceMode = (mode: ExperienceMode) =>
		setState((prev) => ({ ...prev, experienceMode: mode }));
	const setPrivacyConcern = (concern: boolean) => setState((prev) => ({ ...prev, privacyConcern: concern }));

	const toggleFavorite = (articleId: number): boolean => {
		let isFav = false;
		setState((prev) => {
			isFav = !prev.favorites.includes(articleId);
			return {
				...prev,
				favorites: isFav
					? [...prev.favorites, articleId]
					: prev.favorites.filter((id) => id !== articleId),
			};
		});
		return isFav;
	};

	const isFavorite = React.useCallback(
		(articleId: number) => state.favorites.includes(articleId),
		[state.favorites]
	);

	const addCycleNotification = (msg: string, metaphor: string, category: NotifCategory) => {
		setState((prev) => ({
			...prev,
			cycleNotifications: [
				{
					id: `notif_${Date.now()}`,
					message: msg,
					metaphor,
					timestamp: Date.now(),
					read: false,
					category,
				},
				...prev.cycleNotifications.slice(0, 9),
			],
		}));
	};

	const markNotificationRead = (id: string) => {
		setState((prev) => ({
			...prev,
			cycleNotifications: prev.cycleNotifications.map((notification) =>
				notification.id === id ? { ...notification, read: true } : notification
			),
		}));
	};

	const deleteNotification = (id: string) => {
		setState((prev) => ({
			...prev,
			cycleNotifications: prev.cycleNotifications.filter((notification) => notification.id !== id),
		}));
	};

	const clearNotifications = () => setState((prev) => ({ ...prev, cycleNotifications: [] }));
	const unreadCount = state.cycleNotifications.filter((notification) => !notification.read).length;

	const addJournalEntry = (mood: string, content: string, tags: string[], photos: string[], voiceNotes?: string[]) => {
		setState((prev) => ({
			...prev,
			journalEntries: [
				{
					id: `entry_${Date.now()}`,
					date: Date.now(),
					mood,
					content,
					tags,
					photos,
					...(voiceNotes?.length ? { voiceNotes } : {}),
				},
				// Un journal intime est fait pour s'accumuler dans la durée : pas de
				// petite limite arbitraire comme pour les notifications éphémères.
				...prev.journalEntries.slice(0, 299),
			],
		}));
	};

	const updateJournalEntry = (
		id: string,
		mood: string,
		content: string,
		tags: string[],
		photos: string[],
		voiceNotes?: string[]
	) => {
		setState((prev) => ({
			...prev,
			journalEntries: prev.journalEntries.map((entry) =>
				entry.id === id
					? { ...entry, mood, content, tags, photos, voiceNotes: voiceNotes?.length ? voiceNotes : undefined }
					: entry
			),
		}));
	};

	const deleteJournalEntry = (id: string) => {
		setState((prev) => ({
			...prev,
			journalEntries: prev.journalEntries.filter((entry) => entry.id !== id),
		}));
	};

	const updateUserProfile = (profile: Partial<UserProfile>) => {
		setState((prev) => ({
			...prev,
			userProfile: {
				...prev.userProfile,
				...profile,
			},
		}));
	};

	const setHasSeenWelcome = () => {
		setState((prev) => ({
			...prev,
			hasSeenWelcome: true,
		}));
	};

	const addFeedback = (feedback: Omit<FeedbackEntry, 'id'>) => {
		setState((prev) => ({
			...prev,
			feedbackEntries: [
				{
					id: `feedback_${Date.now()}`,
					...feedback,
				},
				...prev.feedbackEntries.slice(0, 9),
			],
		}));
	};

	const saveOrientation = (session: OrientationSession) => {
		setState((prev) => ({
			...prev,
			orientationSession: session,
		}));
	};

	const clearOrientation = () => {
		setState((prev) => ({
			...prev,
			orientationSession: {
				answers: {},
				currentStep: 0,
				completedAt: null,
				level: null,
			},
		}));
	};

	const saveSensitiveOrientation = (session: SensitiveOrientationSession) => {
		setState((prev) => {
			// Complète « Mon contexte » à partir de l'orientation sensible, sans
			// écraser un champ déjà rempli.
			const derivedPrivacy: AppState['personalization']['privacyLevel'] =
				prev.personalization.privacyLevel ??
				(session.level === 'priority' ? 'very-high' : session.privacyRisk ? 'high' : null);
			const flagsSocialTaboos = session.riskDimensions.some((dimension) =>
				/tabou|norme/i.test(dimension)
			);
			const derivedNorms: AppState['personalization']['socialNorms'] =
				prev.personalization.socialNorms ?? (flagsSocialTaboos ? 'conservative' : null);

			return {
				...prev,
				sensitiveOrientation: session,
				personalization: {
					...prev.personalization,
					privacyLevel: derivedPrivacy,
					socialNorms: derivedNorms,
				},
			};
		});
	};

	const clearSensitiveOrientation = () => {
		setState((prev) => ({
			...prev,
			sensitiveOrientation: {
				answers: {},
				completedAt: null,
				level: null,
				riskDimensions: [],
				privacyRisk: false,
			},
		}));
	};

	const setNotificationPreferences = (preferences: NotificationPreferences) => {
		setState((prev) => ({ ...prev, notificationPreferences: preferences }));
	};

	const setQuickAccessItems = (items: QuickAccessId[]) => {
		setState((prev) => ({ ...prev, quickAccessItems: items }));
	};

	const trackGlossaryView = (term: string) => {
		setState((prev) => ({
			...prev,
			glossaryViews: {
				...prev.glossaryViews,
				[term]: (prev.glossaryViews[term] || 0) + 1,
			},
		}));
	};

	const updateCycleData = (data: Partial<CycleData>) => {
		setState((prev) => ({
			...prev,
			cycleData: {
				...prev.cycleData,
				...data,
			},
		}));
	};

	const updatePregnancyData = (data: Partial<PregnancyData>) => {
		setState((prev) => ({
			...prev,
			pregnancyData: {
				...prev.pregnancyData,
				...data,
			},
		}));
	};

	const setPersonalization = (context: PersonalizationContext) => {
		setState((prev) => {
			const profileUpdates = mapPersonalizationToProfile(context, prev.userProfile);

			return {
				...prev,
				personalization: context,
				userProfile: {
					...prev.userProfile,
					...profileUpdates,
				},
			};
		});
	};

	// Renvoie false si une clé du stockage sécurisé n'a pas pu être effacée
	// (trousseau indisponible) : le reste de l'effacement est mené quand même,
	// mais l'app reste verrouillée (rien n'est déverrouillé ni marqué sans code).
	const resetAppState = React.useCallback(async () => {
		let complete = true;
		const removeSecure = async (key: string) => {
			try {
				await secureStorage.removeItem(key);
			} catch (error) {
				complete = false;
				console.error('Failed to remove secure item during reset', error);
			}
		};
		// "Effacer mes données" doit couvrir toutes les traces locales, pas
		// seulement l'état principal : suivi d'actions ("Votre prochain pas"),
		// questions enregistrées, files d'attente et compteurs locaux.
		await AsyncStorage.multiRemove([
			STORAGE_KEY,
			'saxalwer_tracked_actions',
			'saxalwer_orientations',
			'saxalwer_saved_questions',
			'saxalwer_counted_articles',
			'saxalwer_glossary_suggestions_pending',
			'saxalwer_my_fiches',
			'saxalwer_appointments',
			'saxalwer_community_profile',
			'saxalwer_community_user_id',
			'saxalwer_community_messages',
			'saxalwer_community_message_queue',
			POLICY_CONSENT_KEY,
		]);
		await removeSecure(APP_LOCK_CODE_KEY);
		await removeSecure(APP_LOCK_ATTEMPTS_KEY);
		await removeSecure(SENSITIVE_STORAGE_KEY);
		// Historique d'actions, questions, symptômes déclarés et file de
		// suggestions vivent dans le stockage sécurisé (trousseau natif), que
		// multiRemove ci-dessus n'atteint pas.
		for (const key of [
			'saxalwer_tracked_actions',
			'saxalwer_orientations',
			'saxalwer_saved_questions',
			'saxalwer_declared_symptoms',
			CONSULTATION_JOURNAL_KEY,
			TRUSTED_CONTACTS_KEY,
			HEALTH_GOALS_KEY,
			'saxalwer_journal_protected',
			'saxalwer_seeds_v1',
			'saxalwer_glossary_suggestions_pending',
			'saxalwer_appointments',
			'saxalwer_community_profile',
			'saxalwer_community_user_id',
			'saxalwer_community_messages',
			'saxalwer_community_message_queue',
		]) {
			await removeSecure(key);
		}
		// Avant les appels réseau ci-dessous : un échec ne doit pas laisser
		// l'ancien solde de graines en mémoire.
		resetSeeds();
		deleteAllVoiceNotes();
		await clearAllConsents();
		await clearConsentRecord();
		await purgeDataLab();
		await clearUsageData();
		// Rappels programmés (et, sur le web, adresse d'envoi côté serveur)
		// avant la suppression du compte anonyme.
		await clearAllNotifications();
		// Compte anonyme et données associées côté serveur (tickets, messages
		// de la communauté...), puis fermeture de la session sur l'appareil.
		await deleteMyAccount();
		// L'historique de conversation avec l'Assistant IA (app/chat.tsx) est
		// aussi une trace personnelle : sans ce removeItem, "Effacer mes
		// données" laissait les échanges du chat intacts.
		await removeSecure(CHAT_HISTORY_KEY);
		clearDeclaredCommunityAge();
		setState(defaultState);
		legacyBlobSensitiveRef.current = {};
		if (!complete) {
			// Des données protégées (code, historique, notes...) sont peut-être
			// encore dans le trousseau et redeviendraient lisibles plus tard :
			// on ne déverrouille rien, le verrou et le drapeau restent en place
			// et l'appelant signale l'échec pour qu'on puisse réessayer.
			return false;
		}
		// Plus de code : un trousseau illisible au prochain démarrage n'a plus
		// rien à protéger.
		await writeLockExistsFlag(false);
		setAppLockCodeState(null);
		setAppLockUnreadable(false);
		setLockAttempts(NO_ATTEMPTS);
		setIsAppLocked(false);
		// Effacement voulu : les nouvelles données peuvent de nouveau être
		// enregistrées (même rendu que defaultState, donc rien d'ancien n'est réécrit).
		setSensitiveLoad('ready');
		setAppLockReady(true);
		return true;
	}, []);

	// Fusionne les champs autorisés par parseBackupPayload dans l'état courant,
	// sans toucher au code de verrouillage ni à l'onboarding de l'appareil.
	const restoreFromBackup = React.useCallback((data: BackupData) => {
		// Clés déjà filtrées par parseBackupPayload ; pas de validation profonde
		// des valeurs (lues avec garde partout).
		const safe = { ...data };
		for (const key of ['cycleData', 'pregnancyData'] as const) {
			const value = safe[key];
			if (value && typeof value === 'object' && !Array.isArray(value)) {
				safe[key] = sanitizeDailyLogTags(value as { dailyLogs?: unknown });
			}
		}
		setState((prev) => ({ ...prev, ...safe }) as AppState);
	}, []);

	const saveLockAttempts = React.useCallback(async (next: AttemptState) => {
		setLockAttempts(next);
		try {
			await secureStorage.setItem(APP_LOCK_ATTEMPTS_KEY, JSON.stringify(next));
		} catch (error) {
			console.error('Failed to save app lock attempts', error);
		}
	}, []);

	// Seul point de vérification du code : déverrouillage, levée du masquage
	// rapide et désactivation passent tous par la même limitation des essais.
	const checkLockCode = React.useCallback(
		async (code: string) => {
			const now = Date.now();
			if (appLockCode === null || isThrottled(lockAttempts, now)) {
				return false;
			}
			if (verifyLockCode(code, appLockCode)) {
				if (lockAttempts.failures > 0) await saveLockAttempts(NO_ATTEMPTS);
				return true;
			}
			await saveLockAttempts(registerFailure(lockAttempts, now));
			return false;
		},
		[appLockCode, lockAttempts, saveLockAttempts]
	);

	const value = React.useMemo<AppContextType>(
		() => ({
			...state,
			isLoaded,
			networkStatus,
			isOffline: networkStatus === 'offline',
			isOnline: networkStatus === 'online',
			refreshNetworkStatus,
			setAge,
			setNeeds,
			setGoals,
			setLifeSituation,
			toggleDiscreteMode,
			discreteGate,
			closeDiscreteGate,
			setDiscreteModeDirect,
			toggleOralMode,
			completeOnboarding,
			resetOnboarding,
			completeTutorial,
			setConsent,
			setLanguage,
			setExperienceMode,
			toggleFavorite,
			isFavorite,
			setPrivacyConcern,
			addCycleNotification,
			markNotificationRead,
			deleteNotification,
			clearNotifications,
			unreadCount,
			addJournalEntry,
			updateJournalEntry,
			deleteJournalEntry,
			updateUserProfile,
			setHasSeenWelcome,
			addFeedback,
			saveOrientation,
			clearOrientation,
			saveSensitiveOrientation,
			clearSensitiveOrientation,
			setNotificationPreferences,
			setQuickAccessItems,
			trackGlossaryView,
			updateCycleData,
			updatePregnancyData,
			setPersonalization,
			resetAppState,
			restoreFromBackup,
			appLockEnabled,
			appLockReady,
			isAppLocked,
			appLockUnreadable,
			retryAppLockLoad: async () => {
				try {
					return await loadAppLock();
				} catch (error) {
					console.error('Failed to load app lock code', error);
					return false;
				}
			},
			lockApp: async () => {
				setIsAppLocked(true);
				return true;
			},
			unlockApp: async (code: string) => {
				if (await checkLockCode(code)) {
					setIsAppLocked(false);
					return true;
				}
				return false;
			},
			appLockRetryAt: lockAttempts.lockedUntil > 0 ? lockAttempts.lockedUntil : null,
			unlockAppWithBiometrics: () => {
				setIsAppLocked(false);
			},
			setAppLockCode: async (code: string) => {
				const hashed = hashLockCode(code, lockRandomBytes);
				// Drapeau posé avant le code : en cas d'échec entre les deux, on
				// reste du côté prudent (corrigé à la prochaine lecture réussie).
				await writeLockExistsFlag(true);
				try {
					await secureStorage.setItem(APP_LOCK_CODE_KEY, hashed);
				} catch (error) {
					console.error('Failed to save app lock code', error);
					return false;
				}
				setAppLockCodeState(hashed);
				await saveLockAttempts(NO_ATTEMPTS);
				return true;
			},
			disableAppLock: async (code: string) => {
				if (await checkLockCode(code)) {
					try {
						await secureStorage.removeItem(APP_LOCK_CODE_KEY);
						await writeLockExistsFlag(false);
					} catch (error) {
						console.error('Failed to remove app lock code', error);
					}
					setAppLockCodeState(null);
					setIsAppLocked(false);
					return true;
				}
				return false;
			},
			toggleBiometricUnlock: () =>
				setState((prev) => ({ ...prev, biometricUnlockEnabled: !prev.biometricUnlockEnabled })),
			setQuickHideActive,
			setQuickHideRequireCode,
			setSoftWords,
			setChatRegister,
			verifyAppLockCode: checkLockCode,
			recordMythAnswer,
			recordFicheRead,
			recordGlossaryGameAnswer,
			recordScenarioAnswer,
			recordSymptomReflexAnswer,
			knowledgeScore,
			toggleFollowRoom,
			markRoomSeen,
			dismissSuggestionCard,
			blockCommunityUser,
			unblockCommunityUser,
		}),
		[state, isLoaded, toggleDiscreteMode, discreteGate, closeDiscreteGate, setDiscreteModeDirect, markRoomSeen, unreadCount, isFavorite, resetAppState, restoreFromBackup, networkStatus, refreshNetworkStatus, appLockEnabled, appLockReady, isAppLocked, appLockUnreadable, loadAppLock, lockAttempts, checkLockCode, saveLockAttempts, knowledgeScore]
	);

	return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
	const context = React.useContext(AppContext);

	if (context === undefined) {
		throw new Error('useApp must be used within an AppProvider');
	}

	return context;
}
