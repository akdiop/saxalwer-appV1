import { useCallback } from 'react';

import { useApp } from '../context/appcontext';
import { softenText } from '../utils/softWords';

/**
 * Mode « Mots doux » : renvoie une fonction qui adoucit un texte français
 * selon le choix de l'utilisatrice (identité en wolof ou « vrais mots »).
 */
export function useSoftWords(): (text: string) => string {
  const { softWords, language } = useApp();
  return useCallback(
    (text: string) => (language === 'wo' ? text : softenText(text, softWords)),
    [softWords, language]
  );
}
