import React from 'react';

import ParcoursModule from '../components/ParcoursModule';
import { FIRST_PERIOD_SECTIONS } from '../data/firstPeriod';

export default function PremieresReglesScreen() {
  return (
    <ParcoursModule
      titleFr="Mes premières règles"
      titleWo="Sama règles yu jëkk"
      subtitleFr="Tout ce qu'il faut savoir, simplement et sans gêne. Touche un thème pour l'ouvrir."
      subtitleWo="Li nga wara xam, ci lu leer te amul gàcce. Bësal benn tema ngir ubbi ko."
      sections={FIRST_PERIOD_SECTIONS}
    />
  );
}
