// Insensible aux accents ET à la casse : un terme tapé sans accent (ex.
// "endometriose", "gynecologie") ne matchait jamais le texte accentué des
// données ("Endométriose", "Gynécologie") et la recherche/le filtre
// échouait silencieusement, montrant une liste vide plutôt que les
// résultats pertinents.
export function normalizeSearchText(value: string): string {
	return value
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '');
}
