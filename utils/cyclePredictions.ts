// Jour d'ovulation et fenêtre fertile (modulo cycleLength), partagés par le
// suivi de cycle (screens/tracker.tsx) et le calendrier (screens/calendrier.tsx).
const OVULATION_DAY_RANGE: [number, number] = [14, 16];

export function dayInCycle(date: Date, lastPeriodDate: string, cycleLength: number): number | null {
	const lastPeriod = new Date(`${lastPeriodDate}T00:00:00`);
	const daysSince = Math.floor((date.getTime() - lastPeriod.getTime()) / 86400000);
	if (daysSince < 0) return null;
	return (daysSince % cycleLength) + 1;
}

export function isOvulationDay(
	date: Date,
	lastPeriodDate: string | null,
	cycleLength: number
): boolean {
	if (!lastPeriodDate) return false;
	const cycleLengthValue = cycleLength > 0 ? cycleLength : 28;
	const day = dayInCycle(date, lastPeriodDate, cycleLengthValue);
	if (day === null) return false;
	return day >= OVULATION_DAY_RANGE[0] && day <= OVULATION_DAY_RANGE[1];
}

/** Prévision des prochaines règles à partir de la dernière date connue, en avançant par tranches de cycleLength. */
export function getNextPeriodDate(
	lastPeriodDate: string | null,
	cycleLength: number,
	today: Date
): Date | null {
	if (!lastPeriodDate) return null;
	const cycleLengthValue = cycleLength > 0 ? cycleLength : 28;
	const lastPeriod = new Date(`${lastPeriodDate}T00:00:00`);
	let next = new Date(lastPeriod.getTime() + cycleLengthValue * 86400000);
	while (next.getTime() < today.getTime()) {
		next = new Date(next.getTime() + cycleLengthValue * 86400000);
	}
	return next;
}

/** Jour le plus fertile prévu (milieu de la fenêtre d'ovulation), ancré sur la prochaine date de règles prévue. */
export function getPredictedOvulationDate(
	lastPeriodDate: string | null,
	cycleLength: number,
	today: Date
): Date | null {
	const nextPeriodDate = getNextPeriodDate(lastPeriodDate, cycleLength, today);
	if (!nextPeriodDate) return null;
	const cycleLengthValue = cycleLength > 0 ? cycleLength : 28;
	const [start, end] = OVULATION_DAY_RANGE;
	const midDayInCycle = Math.round((start + end) / 2);
	const daysBeforeNextPeriod = cycleLengthValue - (midDayInCycle - 1);
	return new Date(nextPeriodDate.getTime() - daysBeforeNextPeriod * 86400000);
}
