import type { CycleData, LifeSituation, NotifFrequency, NotificationPreferences, PregnancyData } from '../context/appcontext';
import { getCycleDayHint } from './cycleDayHint';
import { dayInCycle, getNextPeriodDate, getPredictedOvulationDate } from './cyclePredictions';
import { sensitiveNotificationBody, shouldShowNotificationDetails } from './notificationText';

/**
 * Notifications de la version web (écran d'accueil du téléphone).
 *
 * Le serveur n'envoie qu'un signal neutre, une fois par jour, à l'heure
 * choisie. Il ne connaît ni le cycle ni le contenu : c'est le téléphone qui
 * prépare ici, à l'avance, le texte de chaque jour. Le service worker
 * (public/sw.js) lit ce plan à la réception du signal et affiche le texte du
 * jour. Par défaut les textes restent neutres (même règle que les
 * notifications natives, utils/notificationText.ts).
 */

export type DailyMessage = { title: string; body: string };
export type DailyPlan = Record<string, DailyMessage>;

export const PLAN_DAYS = 21;

export const dateKey = (date: Date): string => {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
};

const sameDay = (a: Date, b: Date) => dateKey(a) === dateKey(b);

// Même cadence que les rappels natifs : hebdo le lundi, mensuel le 1er.
const dueOn = (freq: NotifFrequency | undefined, day: Date) =>
	freq === 'weekly' ? day.getDay() === 1 : freq === 'monthly' ? day.getDate() === 1 : true;

export type PlanParams = {
	cycleData: CycleData;
	pregnancyData: PregnancyData;
	notificationPreferences: NotificationPreferences;
	lifeSituation: LifeSituation | null;
	orientationCompleted: boolean;
	discreteMode: boolean;
	wo: boolean;
};

/** Un seul message par jour, choisi par ordre d'importance. */
export function buildDailyPlan(params: PlanParams, from: Date = new Date(), days = PLAN_DAYS): DailyPlan {
	const { cycleData, pregnancyData, notificationPreferences: prefs, lifeSituation, orientationCompleted, discreteMode, wo } = params;
	const detailed = shouldShowNotificationDetails(prefs.showDetails, discreteMode);
	const title = 'SaxalWér';
	const plan: DailyPlan = {};
	const start = new Date(from);
	start.setHours(0, 0, 0, 0);
	const cycleLength = cycleData.cycleLength > 0 ? cycleData.cycleLength : 28;
	const freqs = prefs.frequencies || ({} as NotificationPreferences['frequencies']);

	for (let offset = 0; offset < days; offset += 1) {
		// Jour calendaire (et non +24 h) : juste au changement d'heure.
		const day = new Date(start);
		day.setDate(start.getDate() + offset);
		let body: string | null = null;

		if (cycleData.lastPeriodDate && prefs.cycles) {
			const nextPeriod = getNextPeriodDate(cycleData.lastPeriodDate, cycleLength, day);
			if (nextPeriod && sameDay(new Date(nextPeriod.getTime() - 2 * 86400000), day)) {
				body = sensitiveNotificationBody('periodSoon', { wo, detailed });
			}
		}
		if (!body && prefs.contraception && cycleData.pillTracking) {
			body = sensitiveNotificationBody('pillReminder', { wo, detailed });
		}
		if (!body && cycleData.lastPeriodDate && prefs.predictive) {
			const ovulation = getPredictedOvulationDate(cycleData.lastPeriodDate, cycleLength, day);
			if (ovulation && sameDay(ovulation, day)) body = sensitiveNotificationBody('ovulation', { wo, detailed });
		}
		if (!body && cycleData.lastPeriodDate && prefs.cycles) {
			const cycleDay = dayInCycle(day, cycleData.lastPeriodDate, cycleLength);
			const hint = cycleDay ? getCycleDayHint(cycleDay, wo) : null;
			if (hint) body = sensitiveNotificationBody('cycleHint', { wo, detailed, hint });
		}
		if (!body && prefs.dailyTip && lifeSituation === 'pregnant' && pregnancyData.dueDate && day.getDay() === 1) {
			body = sensitiveNotificationBody('pregnancyWeekly', { wo, detailed });
		}
		if (!body && prefs.symptomLog && dueOn(freqs.symptomLog, day)) body = sensitiveNotificationBody('symptomLog', { wo, detailed });
		if (!body && prefs.orientation && !orientationCompleted && offset === 2) {
			body = wo ? '5 laaj yu gaaw ngir am benn bilan jubluji.' : '5 questions rapides pour un bilan personnalisé.';
		}
		if (!body && prefs.articleOfDay && dueOn(freqs.articleOfDay, day)) {
			body = wo ? 'Ab bind bu bees mi ngi lay xaar ci téere-dencukaay bi.' : "Un nouvel article t'attend dans la bibliothèque.";
		}
		if (!body && prefs.dailyTip && dueOn(freqs.dailyTip, day)) {
			body = wo ? 'Sa digal bu ndaw ci dund gu dal bu tey mi ngi lay xaar.' : "Ton petit conseil bien-être du jour t'attend.";
		}
		if (body) plan[dateKey(day)] = { title, body };
	}
	return plan;
}

/** Texte affiché si le plan du jour manque (plan périmé, données effacées). */
export const FALLBACK_MESSAGE: DailyMessage = { title: 'SaxalWér', body: 'Ton petit moment SaxalWér du jour.' };
