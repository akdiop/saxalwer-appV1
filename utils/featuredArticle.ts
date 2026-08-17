import type { LifeSituation } from '../context/appcontext';
import type { Article } from '../data/articles';

const AGE_BUCKET_MIDPOINT: Record<string, number> = {
	'15-17': 16,
	'18-24': 21,
	'25-34': 29,
	'35-49': 42,
	'50+': 55,
};

export function ageRangeMatches(ageRange: string, selectedAge: string | null): boolean {
	if (ageRange === 'all' || !selectedAge) return true;
	const midpoint = AGE_BUCKET_MIDPOINT[selectedAge];
	if (midpoint === undefined) return true;

	const plusMatch = ageRange.match(/^(\d+)\+$/);
	if (plusMatch) return midpoint >= Number(plusMatch[1]);

	const rangeMatch = ageRange.match(/^(\d+)-(\d+)$/);
	if (rangeMatch) return midpoint >= Number(rangeMatch[1]) && midpoint <= Number(rangeMatch[2]);

	return true;
}

export function dayOfYear(date: Date): number {
	const start = new Date(date.getFullYear(), 0, 0);
	return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

/**
 * Choisit l'article "À lire en ce moment" parmi les articles marqués
 * `featured`. Priorise ceux qui correspondent à la situation de vie et à la
 * tranche d'âge de la personne, puis fait tourner le choix chaque jour au
 * sein de ce sous-ensemble (ou de tous les articles vedettes si aucun ne
 * correspond), pour que la mise en avant ne reste jamais figée sur le même
 * article — contrairement à un simple `.find(a => a.featured)`.
 */
export function pickFeaturedArticle(
	articles: Article[],
	lifeSituation: LifeSituation | null,
	selectedAge: string | null,
	now: Date = new Date()
): Article | undefined {
	const featured = articles.filter((a) => a.featured);
	if (featured.length === 0) return undefined;

	const matching = lifeSituation
		? featured.filter(
				(a) => a.lifeSituations.includes(lifeSituation) && ageRangeMatches(a.ageRange, selectedAge)
			)
		: [];

	const pool = matching.length > 0 ? matching : featured;
	return pool[dayOfYear(now) % pool.length];
}
