import React from 'react';

import { useLeaveScreen } from '../components/BackButton';
import MonEspace from '../components/MonEspace';

/**
 * Route /samawer — Espace personnel SaxalWér (« Mon Espace » / « SamaWér »).
 * Rend le composant MonEspace déjà existant, jusqu'ici non branché.
 */
export default function SamawerScreen() {
  // Retour partagé avec BackButton : ouvert depuis le menu → retour au menu ;
  // sinon page précédente de l'onglet Profil, ou l'accueil (/samawer fait
  // partie de l'onglet Profil, smartBackTarget renvoie donc toujours une cible).
  const leaveScreen = useLeaveScreen();
  return <MonEspace onBack={leaveScreen} />;
}
