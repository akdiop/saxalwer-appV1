import { usePathname, useRouter } from 'expo-router';
import React from 'react';

import MonEspace from '../components/MonEspace';
import { consumeMenuOrigin, smartBackTarget } from '../utils/navHistory';

/**
 * Route /samawer — Espace personnel SaxalWér (« Mon Espace » / « SamaWér »).
 * Rend le composant MonEspace déjà existant, jusqu'ici non branché.
 */
export default function SamawerScreen() {
  const router = useRouter();
  const pathname = usePathname();
  // Ouvert depuis le menu : retour au menu ; sinon page précédente de
  // l'onglet Profil, ou l'accueil.
  return (
    <MonEspace
      onBack={() =>
        router.replace((consumeMenuOrigin(pathname) ? '/?menu=1' : smartBackTarget(pathname) ?? '/') as never)
      }
    />
  );
}
