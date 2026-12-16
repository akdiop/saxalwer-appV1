import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { CycleData, LifeSituation, NotificationPreferences, NotifFrequency, PregnancyData } from '../context/appcontext';
import { dayInCycle, getNextPeriodDate, getPredictedOvulationDate } from './cyclePredictions';
import { getCycleDayHint } from './cycleDayHint';
import { NEUTRAL_NOTIFICATION_BODY, sensitiveNotificationBody, shouldShowNotificationDetails } from './notificationText';
import { disableWebPush, saveDailyPlan } from './webPush';
import { buildDailyPlan } from './webPushPlan';

// Le web n'a pas d'implémentation native pour ce module ; l'appeler tout de
// même au chargement y ferait planter l'app entière (effet de bord au niveau
// du module, pas d'une fonction qu'on peut garder derrière un test Platform).
if (Platform.OS !== 'web') {
	Notifications.setNotificationHandler({
		handleNotification: async () => ({
			shouldShowAlert: true,
			shouldPlaySound: false,
			shouldSetBadge: false,
			shouldShowBanner: true,
			shouldShowList: true,
		}),
	});
}

// Identifiants stables : reprogrammer avec le même identifiant remplace la
// notification existante au lieu d'en empiler une nouvelle à chaque fois que
// cycleData/notificationPreferences change.
const NOTIF_IDS = {
	periodSoon: 'saxalwer-period-soon',
	ovulation: 'saxalwer-ovulation',
	pillReminder: 'saxalwer-pill-reminder',
	articleOfDay: 'saxalwer-article-of-day',
	dailyTip: 'saxalwer-daily-tip',
	symptomLog: 'saxalwer-symptom-log',
	pregnancyWeekly: 'saxalwer-pregnancy-weekly',
	orientationReminder: 'saxalwer-orientation-reminder',
} as const;

// Aperçu quotidien façon Flo ("jour 2 : tu pourrais avoir des crampes") sur
// les 7 prochains jours. Un identifiant fixe par décalage (pas par date) pour
// que reprogrammer remplace toujours la même notification au lieu d'empiler.
const CYCLE_HINT_DAYS = 7;
const CYCLE_HINT_IDS = Array.from({ length: CYCLE_HINT_DAYS }, (_, i) => `saxalwer-cycle-hint-${i}`);

// Deux canaux Android : la visibilité sur l'écran verrouillé d'un canal ne
// peut plus changer une fois créé, d'où un canal par choix de l'utilisatrice.
const CHANNEL_PRIVATE = 'saxalwer-private';
const CHANNEL_DETAILS = 'saxalwer-details';

const ALL_IDS = [...Object.values(NOTIF_IDS), ...CYCLE_HINT_IDS];

export async function ensureNotificationPermission(): Promise<boolean> {
	// Les notifications locales programmées (expo-notifications) ciblent
	// iOS/Android ; le web n'a pas d'équivalent natif ici et n'est utilisé
	// dans ce projet que pour le développement/aperçu.
	if (Platform.OS === 'web') return false;

	if (Platform.OS === 'android') {
		const channel = {
			importance: Notifications.AndroidImportance.DEFAULT,
			vibrationPattern: [0, 200],
			lightColor: '#A65D40',
		};
		// Par défaut, contenu masqué sur l'écran verrouillé : seul « SaxalWér » apparaît.
		await Notifications.setNotificationChannelAsync(CHANNEL_PRIVATE, {
			...channel,
			name: 'SaxalWér',
			lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
		});
		// Rappels détaillés, seulement si l'utilisatrice les a activés.
		await Notifications.setNotificationChannelAsync(CHANNEL_DETAILS, {
			...channel,
			name: 'SaxalWér — rappels détaillés',
			lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
		});
	}
	const existing = await Notifications.getPermissionsAsync();
	if (existing.granted) return true;
	if (existing.canAskAgain === false) return false;
	const requested = await Notifications.requestPermissionsAsync();
	return requested.granted;
}

async function cancelAll() {
	await Promise.all(ALL_IDS.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)));
}

function dailyTriggerAt(hour: number, minute: number) {
	return { type: Notifications.SchedulableTriggerInputTypes.DAILY as const, hour, minute };
}

function weeklyTriggerAt(weekday: number, hour: number, minute: number) {
	return { type: Notifications.SchedulableTriggerInputTypes.WEEKLY as const, weekday, hour, minute };
}

function repeatingTriggerForFrequency(freq: NotifFrequency, hour: number, minute: number) {
	if (freq === 'weekly') return weeklyTriggerAt(2, hour, minute); // lundi
	if (freq === 'monthly') return { type: Notifications.SchedulableTriggerInputTypes.MONTHLY as const, day: 1, hour, minute };
	return dailyTriggerAt(hour, minute);
}

/**
 * Reprogramme toutes les notifications locales. Idempotent : appelée à
 * chaque changement des données (effet dans context/appcontext.tsx).
 */
export async function scheduleAllNotifications(params: {
	cycleData: CycleData;
	pregnancyData: PregnancyData;
	notificationPreferences: NotificationPreferences;
	lifeSituation: LifeSituation | null;
	orientationCompleted: boolean;
	discreteMode: boolean;
	wo: boolean;
}): Promise<void> {
	// Web : pas de programmation locale possible ; on prépare le texte des
	// prochains jours, lu par le service worker au signal quotidien.
	if (Platform.OS === 'web') {
		await saveDailyPlan(buildDailyPlan(params));
		return;
	}

	const { cycleData, pregnancyData, notificationPreferences: prefs, lifeSituation, orientationCompleted, discreteMode, wo } = params;
	const detailed = shouldShowNotificationDetails(prefs.showDetails, discreteMode);
	const channelId = detailed ? CHANNEL_DETAILS : CHANNEL_PRIVATE;
	const schedule = (request: Notifications.NotificationRequestInput) =>
		Notifications.scheduleNotificationAsync({
			...request,
			trigger: { ...(request.trigger as object), channelId } as Notifications.NotificationTriggerInput,
		});

	await cancelAll();

	const granted = await ensureNotificationPermission();
	if (!granted) return;

	const today = new Date();
	today.setHours(0, 0, 0, 0);
	const freqs = prefs.frequencies || {};

	if (prefs.cycles && cycleData.lastPeriodDate) {
		const cycleLength = cycleData.cycleLength > 0 ? cycleData.cycleLength : 28;
		const nextPeriod = getNextPeriodDate(cycleData.lastPeriodDate, cycleLength, today);
		if (nextPeriod) {
			const reminderDate = new Date(nextPeriod.getTime() - 2 * 86400000);
			reminderDate.setHours(9, 0, 0, 0);
			if (reminderDate.getTime() > Date.now()) {
				await schedule({
					identifier: NOTIF_IDS.periodSoon,
					content: {
						title: wo ? 'SaxalWér' : 'SaxalWér',
						body: sensitiveNotificationBody('periodSoon', { wo, detailed }),
					},
					trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminderDate },
				});
			}
		}

		// Aperçu quotidien façon Flo pour les prochains jours, à partir du jour
		// de cycle réel (et non d'une simple date) — cohérent avec la phase
		// affichée dans Suivi du cycle (screens/tracker.tsx).
		for (let offset = 0; offset < CYCLE_HINT_DAYS; offset += 1) {
			const hintDate = new Date(today.getTime() + offset * 86400000);
			const cycleDay = dayInCycle(hintDate, cycleData.lastPeriodDate, cycleLength);
			const hint = cycleDay ? getCycleDayHint(cycleDay, wo) : null;
			if (!hint) continue;

			const fireDate = new Date(hintDate);
			fireDate.setHours(8, 0, 0, 0);
			if (fireDate.getTime() <= Date.now()) continue;

			await schedule({
				identifier: CYCLE_HINT_IDS[offset],
				content: { title: 'SaxalWér', body: sensitiveNotificationBody('cycleHint', { wo, detailed, hint }) },
				trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: fireDate },
			});
		}
	}

	if (prefs.predictive && cycleData.lastPeriodDate) {
		const cycleLength = cycleData.cycleLength > 0 ? cycleData.cycleLength : 28;
		const ovulationDate = getPredictedOvulationDate(cycleData.lastPeriodDate, cycleLength, today);
		if (ovulationDate) {
			const reminderDate = new Date(ovulationDate);
			reminderDate.setHours(9, 0, 0, 0);
			if (reminderDate.getTime() > Date.now()) {
				await schedule({
					identifier: NOTIF_IDS.ovulation,
					content: {
						title: wo ? 'SaxalWér' : 'SaxalWér',
						body: sensitiveNotificationBody('ovulation', { wo, detailed }),
					},
					trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminderDate },
				});
			}
		}
	}

	if (prefs.contraception && cycleData.pillTracking) {
		await schedule({
			identifier: NOTIF_IDS.pillReminder,
			content: {
				title: wo ? 'SaxalWér' : 'SaxalWér',
				body: sensitiveNotificationBody('pillReminder', { wo, detailed }),
			},
			trigger: dailyTriggerAt(20, 0),
		});
	}

	if (prefs.articleOfDay) {
		await schedule({
			identifier: NOTIF_IDS.articleOfDay,
			content: {
				title: wo ? 'SaxalWér' : 'SaxalWér',
				body: wo
					? 'Ab bind bu bees mi ngi lay xaar ci téere-dencukaay bi.'
					: "Un nouvel article t'attend dans la bibliothèque.",
			},
			trigger: repeatingTriggerForFrequency(freqs.articleOfDay || 'daily', 9, 30),
		});
	}

	if (prefs.dailyTip) {
		await schedule({
			identifier: NOTIF_IDS.dailyTip,
			content: {
				title: wo ? 'SaxalWér' : 'SaxalWér',
				body: wo ? 'Sa digal bu ndaw ci dund gu dal bu tey mi ngi lay xaar.' : "Ton petit conseil bien-être du jour t'attend.",
			},
			trigger: repeatingTriggerForFrequency(freqs.dailyTip || 'daily', 18, 0),
		});
	}

	if (prefs.symptomLog) {
		await schedule({
			identifier: NOTIF_IDS.symptomLog,
			content: {
				title: wo ? 'SaxalWér' : 'SaxalWér',
				body: sensitiveNotificationBody('symptomLog', { wo, detailed }),
			},
			trigger: repeatingTriggerForFrequency(freqs.symptomLog || 'daily', 20, 30),
		});
	}

	if (prefs.dailyTip && lifeSituation === 'pregnant' && pregnancyData.dueDate) {
		await schedule({
			identifier: NOTIF_IDS.pregnancyWeekly,
			content: {
				title: wo ? 'SaxalWér' : 'SaxalWér',
				body: sensitiveNotificationBody('pregnancyWeekly', { wo, detailed }),
			},
			trigger: weeklyTriggerAt(2, 9, 0),
		});
	}

	if (prefs.orientation && !orientationCompleted) {
		const reminderDate = new Date(Date.now() + 2 * 86400000);
		reminderDate.setHours(11, 0, 0, 0);
		await schedule({
			identifier: NOTIF_IDS.orientationReminder,
			content: {
				title: wo ? 'SaxalWér' : 'SaxalWér',
				body: wo
					? '5 laaj yu gaaw ngir am bilaŋ bu dëppoo ak yaw — 2 simili rekk la.'
					: '5 questions rapides pour un bilan personnalisé — ça ne prend que 2 minutes.',
			},
			trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminderDate },
		});
	}
}

export async function clearAllNotifications(): Promise<void> {
	if (Platform.OS === 'web') {
		// Efface le plan local et l'adresse d'envoi côté serveur.
		await disableWebPush().catch(() => undefined);
		return;
	}
	await cancelAll();
	// Rappels ponctuels (rendez-vous médecin, objectifs) : identifiants hors ALL_IDS.
	await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
}

const GOAL_REMINDER_PREFIX = 'saxalwer-goal-';

/**
 * Un rappel quotidien à 19 h par objectif actif qui le demande. Texte toujours
 * neutre : l'écran verrouillé ne révèle pas l'objectif.
 */
export async function scheduleGoalReminders(
	goals: { id: string; reminder: boolean; archivedAt?: number }[],
	wo: boolean
): Promise<void> {
	if (Platform.OS === 'web') return;
	const scheduled = await Notifications.getAllScheduledNotificationsAsync().catch(() => []);
	await Promise.all(
		scheduled
			.filter((n) => n.identifier.startsWith(GOAL_REMINDER_PREFIX))
			.map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier).catch(() => undefined))
	);
	const wanted = goals.filter((g) => g.reminder && !g.archivedAt);
	if (wanted.length === 0 || !(await ensureNotificationPermission())) return;
	await Promise.all(
		wanted.map((g) =>
			Notifications.scheduleNotificationAsync({
				identifier: `${GOAL_REMINDER_PREFIX}${g.id}`,
				content: {
					title: 'SaxalWér',
					body: wo ? 'Ab diir bu ndaw ngir yaw tey ?' : 'Un petit moment pour toi aujourd’hui ?',
				},
				trigger: { ...dailyTriggerAt(19, 0), channelId: CHANNEL_PRIVATE } as Notifications.NotificationTriggerInput,
			}).catch(() => undefined)
		)
	);
}

const CONSULTATION_FOLLOW_UP_ID = 'saxalwer-consultation-follow-up';

/**
 * Rappel ponctuel après une consultation (suivi, résultats, prochain
 * rendez-vous). Texte toujours neutre : l'écran verrouillé ne dit rien de la
 * consultation. Remplace le rappel précédent. Renvoie false si impossible
 * (web, permission refusée, date passée).
 */
export async function scheduleConsultationFollowUp(date: Date, wo: boolean): Promise<boolean> {
	if (Platform.OS === 'web' || date.getTime() <= Date.now()) return false;
	if (!(await ensureNotificationPermission())) return false;
	await Notifications.cancelScheduledNotificationAsync(CONSULTATION_FOLLOW_UP_ID).catch(() => undefined);
	try {
		await Notifications.scheduleNotificationAsync({
			identifier: CONSULTATION_FOLLOW_UP_ID,
			content: { title: 'SaxalWér', body: NEUTRAL_NOTIFICATION_BODY[wo ? 'wo' : 'fr'] },
			trigger: {
				type: Notifications.SchedulableTriggerInputTypes.DATE,
				date,
				channelId: CHANNEL_PRIVATE,
			} as Notifications.NotificationTriggerInput,
		});
		return true;
	} catch {
		return false;
	}
}
