import * as Sentry from '@sentry/react-native';

import { scrubBreadcrumb, scrubEvent } from './sentryScrub';

// Même logique défensive que lib/supabase.ts : un DSN absent ou mal formé
// (variable non définie, copier-coller avec des guillemets en trop) ne doit
// jamais empêcher l'app de démarrer — on désactive juste le suivi d'erreurs
// silencieusement plutôt que de planter au tout premier import.
const stripWrappingQuotes = (value: string) => value.replace(/^['"]+|['"]+$/g, '');

const isValidHttpUrl = (value: string): boolean => {
	try {
		const parsed = new URL(value);
		return parsed.protocol === 'http:' || parsed.protocol === 'https:';
	} catch {
		return false;
	}
};

const dsn = stripWrappingQuotes(process.env.EXPO_PUBLIC_SENTRY_DSN?.trim() ?? '');

export const sentryEnabled = Boolean(dsn && isValidHttpUrl(dsn));

if (sentryEnabled) {
	Sentry.init({
		dsn,
		// Pas de session replay ni de traces de performance : on ne veut que
		// les erreurs (message + pile d'appels), jamais une capture large de
		// ce que fait ou tape l'utilisatrice dans une app de santé sensible.
		tracesSampleRate: 0,
		enableAutoSessionTracking: false,
		sendDefaultPii: false,
		// Ni capture d'écran ni arbre des composants : ils montreraient le
		// contenu affiché (journal, symptômes, conversation).
		attachScreenshot: false,
		attachViewHierarchy: false,
		maxBreadcrumbs: 30,
		// Filtrage avant envoi (lib/sentryScrub.ts) : pile d'appels et
		// contexte technique seulement.
		beforeBreadcrumb: (breadcrumb) => scrubBreadcrumb(breadcrumb),
		beforeSend: (event) => scrubEvent(event as unknown as Parameters<typeof scrubEvent>[0]) as unknown as typeof event,
	});
}

// Utilisée par components/ErrorBoundary.tsx : ne fait rien si le DSN n'est
// pas configuré, pour que le reste du code n'ait pas à vérifier
// sentryEnabled à chaque appel.
export function reportError(error: Error, context?: Record<string, unknown>) {
	if (!sentryEnabled) {
		return;
	}
	Sentry.captureException(error, context ? { extra: context } : undefined);
}
