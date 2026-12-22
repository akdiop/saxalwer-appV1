import React from 'react';

import { useLeaveScreen } from '../components/BackButton';
import MonEspace from '../components/MonEspace';

/**
 * Route /samawer — Espace personnel SaxalWér (« Mon Espace » / « SamaWér »).
 * Rend le composant MonEspace déjà existant, jusqu'ici non branché.
 */
export default function SamawerScreen() {
  // Retour partagé avec BackButton : ouvert depuis le menu → retour au menu ;
  // sinon l'écran d'avant, ou l'accueil s'il n'y en a pas.
  const leaveScreen = useLeaveScreen();
  return <MonEspace onBack={leaveScreen} />;
}
