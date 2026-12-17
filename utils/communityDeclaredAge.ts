/**
 * Tranche d'âge choisie à l'entrée de la communauté quand l'appareil n'en
 * connaît aucune. Partagée entre tous les écrans de la communauté (liste des
 * salons, salon ouvert) pour la durée de la session : sans elle, un salon
 * ouvert hors connexion ne connaissait pas le choix fait sur la liste.
 * Gardée en mémoire seulement ; effacée avec « Effacer mes données ».
 */
export type DeclaredCommunityAge = '15-17' | '18-24';

let declaredAge: DeclaredCommunityAge | null = null;
const listeners = new Set<() => void>();

const emit = () => {
  listeners.forEach((listener) => listener());
};

export const getDeclaredCommunityAge = (): DeclaredCommunityAge | null => declaredAge;

export const setDeclaredCommunityAge = (age: DeclaredCommunityAge): void => {
  // Par prudence, une déclaration 15-17 ans n'est pas remplacée par « adulte ».
  if (declaredAge === '15-17' && age !== '15-17') return;
  if (declaredAge === age) return;
  declaredAge = age;
  emit();
};

export const clearDeclaredCommunityAge = (): void => {
  if (declaredAge === null) return;
  declaredAge = null;
  emit();
};

export const subscribeDeclaredCommunityAge = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
