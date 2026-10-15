import React from 'react';

import ParcoursModule from '../components/ParcoursModule';
import { CONTRACEPTION_SECTIONS } from '../data/parcours';

export default function ParcoursContraceptionScreen() {
  return (
    <ParcoursModule
      titleFr="Ma contraception"
      titleWo="Sama contraception"
      subtitleFr="Choisir sa méthode, gérer un oubli, et savoir quand consulter. Touche un thème pour l'ouvrir."
      subtitleWo="Tànn sa pexe, xam li ngay def su nga fàttee, te xam kañ nga wara dem seetlu. Bësal benn tema ngir ubbi ko."
      sections={CONTRACEPTION_SECTIONS}
    />
  );
}
