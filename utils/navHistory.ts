/**
 * Parcours de navigation, pour le bouton retour.
 *
 * - Le bouton retour ramène à l'écran d'avant, quel qu'il soit
 *   (previousPath), à la même hauteur de page (utils/scrollMemory.ts).
 * - Sans écran d'avant, il va à l'endroit habituel (l'accueil par défaut).
 * - Un appui sur un onglet de la barre du bas repart de zéro
 *   (startFromTab) : le parcours recommence à cet onglet.
 * - Un écran ouvert depuis le menu rouvre le menu (consumeMenuOrigin).
 *
 * Les écrans sont identifiés par leur chemin et leurs paramètres utiles
 * (buildNavKey) : revenir à « /bibliotheque?tag=x » garde le filtre.
 */

/** Paramètres d'action qu'on ne rejoue pas en revenant (menu, appel, brouillon…). */
const IGNORED_PARAMS = new Set(['menu', 'appel', 'code', 'draft', 'message']);

const basePath = (path: string) => path.split('?')[0];

/**
 * Clé d'un écran : chemin + paramètres de recherche, sans les paramètres de
 * route (déjà dans le chemin) ni les paramètres d'action.
 */
export function buildNavKey(
	pathname: string,
	params: Record<string, string | string[] | undefined>,
	segments: readonly string[] = []
): string {
	const routeParams = new Set(
		segments
			.map((segment) => /^\[(?:\.\.\.)?([^\]]+)\]$/.exec(segment)?.[1])
			.filter((name): name is string => Boolean(name))
	);
	const parts: string[] = [];
	for (const [key, value] of Object.entries(params)) {
		if (value == null || routeParams.has(key) || IGNORED_PARAMS.has(key)) continue;
		for (const item of Array.isArray(value) ? value : [value]) {
			parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(item)}`);
		}
	}
	return parts.length ? `${pathname}?${parts.join('&')}` : pathname;
}

let stack: string[] = [];
// Écran ouvert depuis le menu : son bouton retour rouvre le menu.
let menuOrigin: string | null = null;
// Onglet touché : le prochain écran enregistré repart de zéro.
let pendingTabReset: string | null = null;

export type RecordKind = 'forward' | 'back' | 'reset' | 'same';

/** À appeler à chaque changement d'écran. Dit s'il s'agit d'un retour. */
export function recordPath(path: string): RecordKind {
	if (!path) return 'same';
	// De retour à l'accueil : l'écran ouvert depuis le menu est quitté.
	if (basePath(path) === '/') menuOrigin = null;
	if (pendingTabReset !== null) {
		const target = pendingTabReset;
		pendingTabReset = null;
		if (basePath(path) === basePath(target)) {
			stack = [path];
			return 'reset';
		}
	}
	const top = stack[stack.length - 1];
	if (top === path) return 'same';
	// Bouton retour, retour du navigateur ou router.back() : avant-dernier écran.
	if (stack[stack.length - 2] === path) {
		stack.pop();
		return 'back';
	}
	stack.push(path);
	if (stack.length > 50) stack = stack.slice(-50);
	return 'forward';
}

/** Écran d'avant l'écran courant, ou null s'il n'y en a pas. */
export function previousPath(): string | null {
	return stack.length >= 2 ? stack[stack.length - 2] : null;
}

/** À appeler quand un onglet de la barre du bas est touché. */
export function startFromTab(route: string): void {
	const top = stack[stack.length - 1];
	if (top !== undefined && basePath(top) === basePath(route)) {
		// Déjà sur cet onglet : on repart de lui.
		stack = [top];
		pendingTabReset = null;
		return;
	}
	pendingTabReset = route;
}

/** À appeler quand le menu ouvre un écran. */
export function markOpenedFromMenu(path: string): void {
	menuOrigin = basePath(path);
}

/**
 * Vrai si l'écran courant est celui ouvert depuis le menu : on « consomme »
 * l'information pour revenir au menu une seule fois.
 */
export function consumeMenuOrigin(currentPath: string): boolean {
	if (menuOrigin && menuOrigin === basePath(currentPath)) {
		menuOrigin = null;
		return true;
	}
	return false;
}

/** Pour les tests. */
export function resetNavHistory(): void {
	stack = [];
	menuOrigin = null;
	pendingTabReset = null;
}
