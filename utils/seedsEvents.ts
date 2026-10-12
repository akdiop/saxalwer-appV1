import type { SeedAction } from './seeds';

/**
 * Canal d'événements des Graines : n'importe quel écran signale une action
 * (`earnSeeds('article_read', '124')`) sans dépendre du fournisseur
 * (context/SeedsContext.tsx), qui décide du gain et l'enregistre.
 */
type Listener = (event: { type: 'earn'; action: SeedAction; key: string } | { type: 'reset' }) => void;

const listeners = new Set<Listener>();

export function subscribeSeeds(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function earnSeeds(action: SeedAction, key: string): void {
  listeners.forEach((listener) => listener({ type: 'earn', action, key }));
}

export function resetSeeds(): void {
  listeners.forEach((listener) => listener({ type: 'reset' }));
}
