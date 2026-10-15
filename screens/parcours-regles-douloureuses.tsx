import React from 'react';

import ParcoursModule from '../components/ParcoursModule';
import { REGLES_DOULOUREUSES_SECTIONS } from '../data/parcours';

export default function ParcoursReglesDouloureusesScreen() {
  return (
    <ParcoursModule
      titleFr="Vivre avec des règles douloureuses"
      titleWo="Dund ak règles yuy metti"
      subtitleFr="Endométriose, SMOP : comprendre, se soulager et se faire entendre. Touche un thème pour l'ouvrir."
      subtitleWo="Endométriose, SMOP : xam, wàññi metit bi te ñu dégg la. Bësal benn tema ngir ubbi ko."
      sections={REGLES_DOULOUREUSES_SECTIONS}
    />
  );
}
