import { useApp } from '../context/appcontext';
import { isMinorAgeRange } from '../utils/remoteAiPolicy';

/**
 * Tranche d'âge du profil < 18 ans (âge inconnu : false). Sert à couper l'IA
 * distante, transcription comprise (utils/remoteAiPolicy.ts).
 */
export function useMinorProfile(): boolean {
  const { personalization, selectedAge } = useApp();
  return isMinorAgeRange(personalization?.ageRange ?? selectedAge ?? null);
}
