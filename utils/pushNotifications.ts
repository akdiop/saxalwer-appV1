import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { CycleData, LifeSituation, NotificationPreferences, NotifFrequency, PregnancyData } from '../context/appcontext';
import { getNextPeriodDate, getPredictedOvulationDate } from './cyclePredictions';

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

const ALL_IDS = Object.values(NOTIF_IDS);

export async function ensureNotificationPermission(): Promise<boolean> {
	// Les notifications locales programmées (expo-notifications) ciblent
	// iOS/Android ; le web n'a pas d'équivalent natif ici et n'est utilisé
	// dans ce projet que pour le développement/aperçu.
	if (Platform.OS === 'web') return false;

	if (Platform.OS === 'android') {
		await Notifications.setNotificationChannelAsync('default', {
			name: 'SaxalWér',
			importance: Notifications.AndroidImportance.DEFAULT,
			vibrationPattern: [0, 200],
			lightColor: '#A65D40',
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
 * (Re)programme toutes les notifications locales à partir des préférences et
 * des données de cycle/grossesse actuelles. Idempotent : à appeler chaque
 * fois que l'une de ces données change (voir l'effet dans
 * context/appcontext.tsx), pas seulement à l'ouverture de l'app — sinon les
 * notifications restent calées sur une ancienne date de règles ou un ancien
 * réglage après une modification.
 */
export async function scheduleAllNotifications(params: {
	cycleData: CycleData;
	pregnancyData: PregnancyData;
	notificationPreferences: NotificationPreferences;
	lifeSituation: LifeSituation | null;
	orientationCompleted: boolean;
	wo: boolean;
}): Promise<void> {
	if (Platform.OS === 'web') return;

	const { cycleData, pregnancyData, notificationPreferences: prefs, lifeSituation, orientationCompleted, wo } = params;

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
				await Notifications.scheduleNotificationAsync({
					identifier: NOTIF_IDS.periodSoon,
					content: {
						title: wo ? 'SaxalWér' : 'SaxalWér',
						body: wo
							? 'Sa règles yi war nañu ñëw ci ñaari fan. Waajal sa serviette/tampon.'
							: 'Tes règles sont prévues dans 2 jours. Pense à préparer de quoi te protéger.',
					},
					trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminderDate },
				});
			}
		}
	}

	if (prefs.predictive && cycleData.lastPeriodDate) {
		const cycleLength = cycleData.cycleLength > 0 ? cycleData.cycleLength : 28;
		const ovulationDate = getPredictedOvulationDate(cycleData.lastPeriodDate, cycleLength, today);
		if (ovulationDate) {
			const reminderDate = new Date(ovulationDate);
			reminderDate.setHours(9, 0, 0, 0);
			if (reminderDate.getTime() > Date.now()) {
				await Notifications.scheduleNotificationAsync({
					identifier: NOTIF_IDS.ovulation,
					content: {
						title: wo ? 'SaxalWér' : 'SaxalWér',
						body: wo
							? 'Tey mooy sa bésu fécondité bu gëna réy, ci sa suivi de cycle.'
							: "Aujourd'hui est ton jour de fécondité la plus élevée d'après ton suivi de cycle.",
					},
					trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminderDate },
				});
			}
		}
	}

	if (prefs.contraception && cycleData.pillTracking) {
		await Notifications.scheduleNotificationAsync({
			identifier: NOTIF_IDS.pillReminder,
			content: {
				title: wo ? 'SaxalWér' : 'SaxalWér',
				body: wo ? "Waxtu wi ngir jël sa pilule." : 'Heure de prendre ta pilule.',
			},
			trigger: dailyTriggerAt(20, 0),
		});
	}

	if (prefs.articleOfDay) {
		await Notifications.scheduleNotificationAsync({
			identifier: NOTIF_IDS.articleOfDay,
			content: {
				title: wo ? 'SaxalWér' : 'SaxalWér',
				body: wo
					? 'Benn artikel bees mungi la xaar ci bibliothèque bi.'
					: "Un nouvel article t'attend dans la bibliothèque.",
			},
			trigger: repeatingTriggerForFrequency(freqs.articleOfDay || 'daily', 9, 30),
		});
	}

	if (prefs.dailyTip) {
		await Notifications.scheduleNotificationAsync({
			identifier: NOTIF_IDS.dailyTip,
			content: {
				title: wo ? 'SaxalWér' : 'SaxalWér',
				body: wo ? 'Sa jamono ci wér-gu-yaram bés bii.' : "Ton petit conseil bien-être du jour t'attend.",
			},
			trigger: repeatingTriggerForFrequency(freqs.dailyTip || 'daily', 18, 0),
		});
	}

	if (prefs.symptomLog) {
		await Notifications.scheduleNotificationAsync({
			identifier: NOTIF_IDS.symptomLog,
			content: {
				title: wo ? 'SaxalWér' : 'SaxalWér',
				body: wo ? 'Bind say symptômes bés bii.' : "Prends un instant pour noter tes symptômes aujourd'hui.",
			},
			trigger: repeatingTriggerForFrequency(freqs.symptomLog || 'daily', 20, 30),
		});
	}

	if (prefs.dailyTip && lifeSituation === 'pregnant' && pregnancyData.dueDate) {
		await Notifications.scheduleNotificationAsync({
			identifier: NOTIF_IDS.pregnancyWeekly,
			content: {
				title: wo ? 'SaxalWér' : 'SaxalWér',
				body: wo
					? 'Xool sa suivi de grossesse bu bees bii ayu-bis.'
					: 'Ton suivi de grossesse de la semaine est à jour — jette un œil.',
			},
			trigger: weeklyTriggerAt(2, 9, 0),
		});
	}

	if (prefs.orientation && !orientationCompleted) {
		const reminderDate = new Date(Date.now() + 2 * 86400000);
		reminderDate.setHours(11, 0, 0, 0);
		await Notifications.scheduleNotificationAsync({
			identifier: NOTIF_IDS.orientationReminder,
			content: {
				title: wo ? 'SaxalWér' : 'SaxalWér',
				body: wo
					? '5 laaj yu gaaw ngir am benn bilan jubluji.'
					: '5 questions rapides pour un bilan personnalisé — ça ne prend que 2 minutes.',
			},
			trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminderDate },
		});
	}
}

export async function clearAllNotifications(): Promise<void> {
	if (Platform.OS === 'web') return;
	await cancelAll();
}
