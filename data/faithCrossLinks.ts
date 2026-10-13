export type FaithAudience = 'muslim' | 'christian' | 'any';

export interface FaithCrossLink {
	articleId: number;
	audience: FaithAudience;
}

// Relie un article "général" à l'article Foi & Santé le plus proche sur le
// même sujet, pour proposer une lecture complémentaire selon la foi
// déclarée dans le profil — jamais imposée, jamais visible si
// userProfile.religiousFaith est vide, "none" ou "prefer-not-say".
//
// audience "muslim"/"christian" : l'article Foi & Santé cible traite ce
// sujet spécifiquement pour cette confession (ex. articles 14/15, 142/143).
// audience "any" : l'article Foi & Santé cible n'est pas scindé par
// confession et s'adresse à toute foi déclarée (musulmane, chrétienne,
// traditionnelle ou spirituelle) — ex. article 145 sur le dépistage.
//
// Construite à la main à partir des paires de titres déjà écrites dans
// data/articles.ts (pas de champ "religion" sur Article) : seuls les
// rapprochements clairs et sourcés sur un vrai sujet commun sont inclus,
// plutôt que de forcer un lien faible partout.
export const FAITH_CROSS_LINKS: Record<number, FaithCrossLink[]> = {
	// Comprendre la Santé Sexuelle et Reproductive
	16: [
		{ articleId: 14, audience: 'muslim' },
		{ articleId: 15, audience: 'christian' },
	],
	// Allaitement : bien démarrer et gérer les difficultés
	23: [
		{ articleId: 142, audience: 'muslim' },
		{ articleId: 143, audience: 'christian' },
	],
	// Les bienfaits de l'allaitement, pour bébé et pour toi
	203: [
		{ articleId: 142, audience: 'muslim' },
		{ articleId: 143, audience: 'christian' },
	],
	// Infertilité : causes, examens et solutions
	9: [
		{ articleId: 156, audience: 'muslim' },
		{ articleId: 157, audience: 'christian' },
	],
	// Fausse couche : comprendre, se soigner, se relever
	24: [
		{ articleId: 148, audience: 'muslim' },
		{ articleId: 149, audience: 'christian' },
	],
	// Ménopause : une nouvelle étape de vie
	8: [{ articleId: 144, audience: 'any' }],
	// Sommeil, humeur et ménopause
	21: [{ articleId: 144, audience: 'any' }],
	// Santé du col de l'utérus et dépistage
	104: [
		{ articleId: 145, audience: 'any' },
		{ articleId: 155, audience: 'any' },
	],
	// Prévention et dépistages essentiels
	107: [{ articleId: 145, audience: 'any' }],
	// Consentement, respect et vie intime
	22: [{ articleId: 146, audience: 'any' }],
	// Sexualité : confort, consentement et santé
	103: [{ articleId: 146, audience: 'any' }],
	// Cancer du col de l'utérus : prévenir, dépister, agir
	11: [{ articleId: 162, audience: 'any' }],
	// Cancer du sein : autopalpation, dépistage et traitements
	12: [{ articleId: 162, audience: 'any' }],
	// Cancers gynécologiques : ovaires, endomètre et vulve
	13: [{ articleId: 162, audience: 'any' }],
};

// Retourne au plus un lien Foi & Santé pertinent pour cet article et cette
// foi déclarée (religiousFaith brut du profil : "muslim" | "christian" |
// "traditional" | "spiritual" | "none" | "prefer-not-say" | "").
export function getFaithCrossLink(articleId: number, religiousFaith: string): FaithCrossLink | null {
	if (!religiousFaith || religiousFaith === 'none' || religiousFaith === 'prefer-not-say') {
		return null;
	}

	const candidates = FAITH_CROSS_LINKS[articleId];
	if (!candidates) {
		return null;
	}

	if (religiousFaith === 'muslim' || religiousFaith === 'christian') {
		return candidates.find((link) => link.audience === religiousFaith || link.audience === 'any') ?? null;
	}

	// 'traditional' / 'spiritual' : seuls les liens non scindés par confession
	// (islam/christianisme) leur correspondent.
	return candidates.find((link) => link.audience === 'any') ?? null;
}
