import React from 'react';

import ParcoursModule from '../components/ParcoursModule';
import { POSTPARTUM_SECTIONS } from '../data/parcours';

export default function ParcoursPostpartumScreen() {
  return (
    <ParcoursModule
      titleFr="Mon post-partum"
      titleWo="Sama ginnaaw wasin"
      subtitleFr="Prendre soin de toi après la naissance, et savoir quand consulter. Touche un thème pour l'ouvrir."
      subtitleWo="Topptoo sa bopp ginnaaw wasin, te xam kañ nga wara dem seetlu. Bësal benn tema ngir ubbi ko."
      sections={POSTPARTUM_SECTIONS}
    />
  );
}
