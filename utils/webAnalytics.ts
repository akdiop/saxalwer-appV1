/**
 * Mesure d'audience web (Vercel Analytics), seulement avec l'accord
 * « statistiques anonymes ». L'adresse envoyée est réduite à la rubrique
 * (`/bibliotheque/129?focus=x` → `/bibliotheque`) : l'accord promet de ne
 * jamais transmettre les articles précis lus ni aucun paramètre.
 */
export const toSectionUrl = (rawUrl: string): string => {
  try {
    const url = new URL(rawUrl);
    const section = url.pathname.split('/').filter(Boolean)[0] ?? '';
    return `${url.origin}/${section}`;
  } catch {
    return '';
  }
};
