import React from 'react';

import ParcoursModule from '../components/ParcoursModule';
import { PROJET_BEBE_SECTIONS } from '../data/parcours';

export default function ParcoursProjetBebeScreen() {
  return (
    <ParcoursModule
      titleFr="Mon projet bébé"
      titleWo="Sama yéene am doom"
      subtitleFr="Se préparer, connaître sa période fertile et savoir quand consulter. Touche un thème pour l'ouvrir."
      subtitleWo="Waajal, xam sa jamono bu mën a jur te xam kañ nga wara dem seetlu. Bësal benn tema ngir ubbi ko."
      sections={PROJET_BEBE_SECTIONS}
    />
  );
}
