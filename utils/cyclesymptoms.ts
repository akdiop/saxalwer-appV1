import type { DailyLog, PersonalizationContext, SymptomId } from '../context/appcontext';

type CyclePhase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal-early' | 'luteal-late';

export interface PredictiveNotification {
	messageFr: string;
	messageWo: string;
	metaphorFr: string;
	metaphorWo: string;
	symptomIds: SymptomId[];
}

export type SymptomDefinition = {
	id: SymptomId;
	/** Nom d'icône MaterialCommunityIcons. */
	icon: string;
	labelFr: string;
	labelWo: string;
	category: 'physical' | 'hormonal' | 'emotional';
};

export const SYMPTOM_DEFINITIONS: SymptomDefinition[] = [
	{ id: 'cramps', icon: 'stomach', labelFr: 'Crampes', labelWo: 'Metitu biir', category: 'physical' },
	{ id: 'back-pain', icon: 'human', labelFr: 'Mal de dos', labelWo: 'Metitu ginnaaw', category: 'physical' },
	{ id: 'bloating', icon: 'balloon', labelFr: 'Ballonnements', labelWo: 'Biir buy fuuf', category: 'physical' },
	{ id: 'breast-pain', icon: 'heart-outline', labelFr: 'Douleur aux seins', labelWo: 'Metitu ween', category: 'physical' },
	{ id: 'headache', icon: 'head-outline', labelFr: 'Mal de tete', labelWo: 'Metitu bopp', category: 'physical' },
	{ id: 'fatigue', icon: 'sleep', labelFr: 'Fatigue', labelWo: 'Sonn', category: 'physical' },
	{ id: 'nausea', icon: 'waves', labelFr: 'Nausees', labelWo: 'Xel mu gaxx', category: 'physical' },
	{ id: 'acne', icon: 'face-woman-outline', labelFr: 'Acne', labelWo: 'Bunt (acné)', category: 'hormonal' },
	{ id: 'cravings', icon: 'food-apple-outline', labelFr: 'Envies alimentaires', labelWo: 'Bëgg-bëggu lekk', category: 'hormonal' },
	{ id: 'insomnia', icon: 'weather-night', labelFr: 'Insomnie', labelWo: 'Mënul a nelaw', category: 'hormonal' },
	{ id: 'mood-swings', icon: 'swap-horizontal-circle-outline', labelFr: 'Sautes d’humeur', labelWo: 'Nekkin buy soppeeku', category: 'emotional' },
	{ id: 'irritability', icon: 'lightning-bolt-outline', labelFr: 'Irritabilite', labelWo: 'Mer bu gaaw', category: 'emotional' },
];

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function toDateOnly(value: Date): Date {
	return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}

function getCyclePhase(day: number): CyclePhase {
	if (day <= 5) return 'menstrual';
	if (day >= 12 && day <= 16) return 'ovulation';
	if (day >= 6 && day <= 13) return 'follicular';
	if (day >= 17 && day <= 21) return 'luteal-early';
	return 'luteal-late';
}

function getCycleDayFromDate(date: Date, lastPeriodDate: string, cycleLength: number): number | null {
	const start = new Date(lastPeriodDate);
	if (Number.isNaN(start.getTime()) || cycleLength <= 0) {
		return null;
	}

	const startDay = toDateOnly(start).getTime();
	const targetDay = toDateOnly(date).getTime();
	const diffDays = Math.floor((targetDay - startDay) / ONE_DAY_MS);

	if (diffDays < 0) {
		return null;
	}

	return ((diffDays % cycleLength) + cycleLength) % cycleLength + 1;
}

export function calculateCycleDay(lastPeriodDate: string | null, cycleLength: number): number | null {
	if (!lastPeriodDate) {
		return null;
	}

	return getCycleDayFromDate(new Date(), lastPeriodDate, cycleLength);
}

export function getPredictiveNotificationsForDay(cycleDay: number): PredictiveNotification[] {
	if (cycleDay <= 0) {
		return [];
	}

	if (cycleDay <= 3) {
		return [
			{
				messageFr: 'Ton énergie peut être plus basse aujourd\'hui. Repose-toi si possible.',
				messageWo: 'Sa doole mën na gën a wàññeeku tey. Noppalul bu mënee.',
				metaphorFr: 'Comme la terre après la pluie, ton corps se régénère.',
				metaphorWo: 'Ni suuf su taw ba noppi, sa yaram mi ngi yeesal boppam.',
				symptomIds: ['cramps', 'fatigue', 'back-pain'],
			},
			{
				messageFr: 'Hydrate-toi bien, cela peut soulager certaines sensations.',
				messageWo: 'Naanal ndox bu doy, loolu mën na wàññi yenn metit.',
				metaphorFr: 'L\'eau douce calme la chaleur du jour.',
				metaphorWo: 'Ndox mu sedd dafay dalal tàngaayu bëccëg.',
				symptomIds: ['headache', 'bloating'],
			},
		];
	}

	if (cycleDay >= 12 && cycleDay <= 16) {
		return [
			{
				messageFr: 'Ta vitalité peut monter. Profite-en pour tes activités importantes.',
				messageWo: 'Sa doole mën na yokku. Jariñool ko ngir say mbir yu am solo.',
				metaphorFr: 'Le soleil est au zénith, ton élan aussi.',
				metaphorWo: 'Jant bi mi ngi ci digg asamaan, sa doole itam.',
				symptomIds: ['acne', 'cravings', 'mood-swings'],
			},
		];
	}

	if (cycleDay >= 20) {
		return [
			{
				messageFr: 'Ton corps annonce peut-être un changement de phase. Sois douce avec toi.',
				messageWo: 'Sa yaram mën na di xamle ne beneen jamono mi ngi ñëw. Lewetal sa bopp.',
				metaphorFr: 'Le vent tourne avant la prochaine saison.',
				metaphorWo: 'Ngelaw li dafay soppeeku balaa jamono ji ci topp.',
				symptomIds: ['mood-swings', 'bloating', 'breast-pain', 'irritability'],
			},
			{
				messageFr: 'Un peu de sommeil en plus peut faire une vraie différence aujourd\'hui.',
				messageWo: 'Ab nelaw bu yokku tuuti mën na soppi lu bare tey.',
				metaphorFr: 'La nuit soigne ce que le jour fatigue.',
				metaphorWo: 'Guddi dafay faj li bëccëg sonal.',
				symptomIds: ['fatigue', 'insomnia', 'headache'],
			},
		];
	}

	return [
		{
			messageFr: 'Continue ton rythme, ton corps avance pas à pas.',
			messageWo: 'Wéyal sa ndoxalin, sa yaram mi ngi dem ndànk-ndànk.',
			metaphorFr: 'Le baobab grandit en silence, jour après jour.',
			metaphorWo: 'Guy gi dafay mag ci noflaay, bés ak bés.',
			symptomIds: ['fatigue', 'headache'],
		},
	];
}

export function analyzeSymptomPatterns(
	dailyLogs: Record<string, DailyLog>,
	lastPeriodDate: string | null,
	cycleLength: number
): {
	commonSymptoms: SymptomId[];
	cyclePhasePatterns: Record<CyclePhase, SymptomId[]>;
} {
	const phaseSymptoms: Record<CyclePhase, Map<SymptomId, number>> = {
		menstrual: new Map(),
		follicular: new Map(),
		ovulation: new Map(),
		'luteal-early': new Map(),
		'luteal-late': new Map(),
	};

	const symptomCounts = new Map<SymptomId, number>();

	if (!lastPeriodDate || cycleLength <= 0) {
		return {
			commonSymptoms: [],
			cyclePhasePatterns: {
				menstrual: [],
				follicular: [],
				ovulation: [],
				'luteal-early': [],
				'luteal-late': [],
			},
		};
	}

	Object.entries(dailyLogs).forEach(([dateKey, log]) => {
		const parsedDate = new Date(dateKey);
		const cycleDay = getCycleDayFromDate(parsedDate, lastPeriodDate, cycleLength);

		if (!cycleDay || Number.isNaN(parsedDate.getTime()) || !log.symptoms?.length) {
			return;
		}

		const phase = getCyclePhase(cycleDay);
		log.symptoms.forEach(({ symptomId }) => {
			symptomCounts.set(symptomId, (symptomCounts.get(symptomId) || 0) + 1);
			phaseSymptoms[phase].set(symptomId, (phaseSymptoms[phase].get(symptomId) || 0) + 1);
		});
	});

	const commonSymptoms = [...symptomCounts.entries()]
		.sort((a, b) => b[1] - a[1])
		.slice(0, 5)
		.map(([symptomId]) => symptomId);

	const cyclePhasePatterns: Record<CyclePhase, SymptomId[]> = {
		menstrual: [],
		follicular: [],
		ovulation: [],
		'luteal-early': [],
		'luteal-late': [],
	};

	(Object.keys(phaseSymptoms) as CyclePhase[]).forEach((phase) => {
		cyclePhasePatterns[phase] = [...phaseSymptoms[phase].entries()]
			.filter(([, count]) => count >= 1)
			.sort((a, b) => b[1] - a[1])
			.slice(0, 5)
			.map(([symptomId]) => symptomId);
	});

	return { commonSymptoms, cyclePhasePatterns };
}

export function adaptNotificationTone(
	message: string,
	language: 'fr' | 'wo',
	personalization: PersonalizationContext
): string {
	if (language === 'wo') {
		return message;
	}

	switch (personalization.preferredTone) {
		case 'formal':
			return `Information: ${message}`;
		case 'friendly':
			return `Coucou, ${message}`;
		case 'sisterly':
			return `Ma soeur, ${message}`;
		default:
			return message;
	}
}
