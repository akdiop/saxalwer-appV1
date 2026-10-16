/**
 * Historique de navigation par catégorie (onglets du bas).
 *
 * Le bouton retour d'un écran rattaché à un onglet (Explorer, Assistant,
 * Localiser, Profil) revient à la page précédente de la même catégorie ; s'il
 * n'y en a pas, il ramène à l'accueil plutôt qu'à un écran d'une autre
 * catégorie. Les écrans hors onglet gardent le retour classique.
 */

export type TabKey = 'accueil' | 'explorer' | 'assistant' | 'localiser' | 'profil';

const TAB_ROOTS: Record<Exclude<TabKey, 'accueil'>, string[]> = {
	explorer: ['bibliotheque', 'article', 'ressources'],
	assistant: ['chat'],
	localiser: ['carte', 'medecins'],
	profil: ['samawer', 'profil', 'mes-fiches'],
};

const firstSegment = (path: string) => path.split('?')[0].split('/').filter(Boolean)[0] ?? '';

/** Onglet d'un chemin, ou null pour un écran hors onglet. */
export function tabForPath(path: string): TabKey | null {
	const segment = firstSegment(path);
	if (!segment) return 'accueil';
	for (const [tab, roots] of Object.entries(TAB_ROOTS)) {
		if (roots.includes(segment)) return tab as TabKey;
	}
	return null;
}

let stack: string[] = [];
// Écran ouvert depuis le menu : son bouton retour rouvre le menu.
let menuOrigin: string | null = null;


/** À appeler à chaque changement de page. */
export function recordPath(path: string): void {
	if (!path) return;
	// De retour à l'accueil : l'écran ouvert depuis le menu est quitté.
	if (path === '/') menuOrigin = null;
	const top = stack[stack.length - 1];
	if (top === path) return;
	// Retour navigateur ou router.back() : on revient sur l'avant-dernière page.
	if (stack[stack.length - 2] === path) {
		stack.pop();
		return;
	}
	stack.push(path);
	if (stack.length > 50) stack = stack.slice(-50);
}

/**
 * Destination du bouton retour pour la page courante :
 * - écran d'un onglet : page précédente du même onglet, sinon l'accueil ;
 * - écran hors onglet : null (retour classique).
 * Met l'historique à jour comme si l'on y était revenue.
 */
export function smartBackTarget(currentPath: string): string | null {
	const tab = tabForPath(currentPath);
	if (!tab || tab === 'accueil') return null;
	const history = stack[stack.length - 1] === currentPath ? stack.slice(0, -1) : stack.slice();
	for (let i = history.length - 1; i >= 0; i -= 1) {
		if (tabForPath(history[i]) === tab && history[i] !== currentPath) {
			stack = history.slice(0, i + 1);
			return history[i];
		}
	}
	stack = ['/'];
	return '/';
}

/** À appeler quand le menu ouvre un écran. */
export function markOpenedFromMenu(path: string): void {
	menuOrigin = path.split('?')[0];
}

/**
 * Vrai si l'écran courant est celui ouvert depuis le menu : on « consomme »
 * l'information pour revenir au menu une seule fois.
 */
export function consumeMenuOrigin(currentPath: string): boolean {
	if (menuOrigin && menuOrigin === currentPath.split('?')[0]) {
		menuOrigin = null;
		return true;
	}
	return false;
}

/** Pour les tests. */
export function resetNavHistory(): void {
	stack = [];
	menuOrigin = null;
}
