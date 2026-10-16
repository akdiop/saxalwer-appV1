import { usePathname, useRouter } from 'expo-router';
import React from 'react';

import MonEspace from '../components/MonEspace';
import { smartBackTarget } from '../utils/navHistory';

/**
 * Route /samawer — Espace personnel SaxalWér (« Mon Espace » / « SamaWér »).
 * Rend le composant MonEspace déjà existant, jusqu'ici non branché.
 */
export default function SamawerScreen() {
  const router = useRouter();
  const pathname = usePathname();
  // Onglet Profil : page précédente du même onglet, sinon l'accueil.
  return <MonEspace onBack={() => router.replace((smartBackTarget(pathname) ?? '/') as never)} />;
}
