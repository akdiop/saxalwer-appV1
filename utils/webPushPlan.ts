import type { CycleData, LifeSituation, NotificationPreferences, PregnancyData } from '../context/appcontext';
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

	for (let offset = 0; offset < days; offset += 1) {
		const day = new Date(start.getTime() + offset * 86400000);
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
		if (!body && prefs.symptomLog) body = sensitiveNotificationBody('symptomLog', { wo, detailed });
		if (!body && prefs.orientation && !orientationCompleted && offset === 2) {
			body = wo ? '5 laaj yu gaaw ngir am benn bilan jubluji.' : '5 questions rapides pour un bilan personnalisé.';
		}
		if (!body && prefs.articleOfDay) {
			body = wo ? 'Benn artikel bees mungi la xaar ci bibliothèque bi.' : "Un nouvel article t'attend dans la bibliothèque.";
		}
		if (!body && prefs.dailyTip) {
			body = wo ? 'Sa jamono ci wér-gu-yaram bés bii.' : "Ton petit conseil bien-être du jour t'attend.";
		}
		if (body) plan[dateKey(day)] = { title, body };
	}
	return plan;
}

/** Texte affiché si le plan du jour manque (plan périmé, données effacées). */
export const FALLBACK_MESSAGE: DailyMessage = { title: 'SaxalWér', body: 'Ton petit moment SaxalWér du jour.' };
