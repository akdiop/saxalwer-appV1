import React from 'react';

import ParcoursModule from '../components/ParcoursModule';
import { MENOPAUSE_SECTIONS } from '../data/menopause';

export default function ParcoursMenopauseScreen() {
  return (
    <ParcoursModule
      titleFr="Mon parcours ménopause"
      titleWo="Sama yoonu ménopause"
      subtitleFr="Comprendre ce qui change, se sentir mieux et savoir quand consulter. Touche un thème pour l'ouvrir."
      subtitleWo="Xam li soppiku, gëna dal te xam kañ nga wara dem seetlu. Bësal benn tema ngir ubbi ko."
      sections={MENOPAUSE_SECTIONS}
    />
  );
}
