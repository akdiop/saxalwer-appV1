// Témoignages anonymisés : pas de prénom ni d'initiale identifiante, seulement
// un rôle générique + âge + ville. Affichés dans l'Espace de discussion
// (components/CommunityTestimonials), dans un ordre mélangé à chaque visite.
export type Testimonial = {
  id: string;
  quote: string;
  quoteWo: string;
  role: string;
  roleWo: string;
  age: string;
  ageWo: string;
  location: string;
};

// Vide tant qu'aucun témoignage réel n'a été recueilli et validé (accord écrit,
// anonymisation relue). Ne jamais y mettre de témoignage inventé.
export const TESTIMONIALS: Testimonial[] = [];

export function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Mode simplifié : aperçu court plutôt que la citation complète, avec un
// bouton « Écouter » pour entendre le témoignage en entier sans le lire.
export function truncateQuote(text: string, maxLength = 72): string {
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength).trimEnd()}…`;
}
