/**
 * Vignette « Nouveau » : un article ou un terme du glossaire est signalé
 * comme nouveau pendant NEW_CONTENT_DAYS jours après sa date d'ajout
 * (champ `addedAt`, au format AAAA-MM-JJ). Ajouter `addedAt` à chaque
 * nouvel article ou terme suffit ; la vignette disparaît d'elle-même.
 */
export const NEW_CONTENT_DAYS = 30;

const DAY_MS = 86_400_000;

export function isNewContent(addedAt: string | undefined, now: number = Date.now()): boolean {
  if (!addedAt || !/^\d{4}-\d{2}-\d{2}$/.test(addedAt)) return false;
  const added = Date.parse(`${addedAt}T00:00:00Z`);
  if (Number.isNaN(added) || added > now) return false;
  return now - added < NEW_CONTENT_DAYS * DAY_MS;
}
