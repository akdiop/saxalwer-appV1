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
 * Choisit l'article « À lire en ce moment » parmi les articles `featured`,
 * en priorisant situation de vie et tranche d'âge, avec rotation quotidienne.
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
