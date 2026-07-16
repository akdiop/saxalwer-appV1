// Pont en mémoire pour transmettre un terme de recherche à l'écran
// Glossaire sans le faire transiter par l'URL/les query params — ceux-ci
// finissent dans l'historique du navigateur sur le build web, ce qui n'est
// pas souhaitable pour une recherche santé potentiellement sensible.
let pendingTerm: string | null = null;

export function setPendingGlossaryTerm(term: string) {
	pendingTerm = term;
}

export function consumePendingGlossaryTerm(): string | null {
	const term = pendingTerm;
	pendingTerm = null;
	return term;
}
