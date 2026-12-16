// Libellés sans sujet de santé, affichés tels quels en mode discret.
const NEUTRAL_TITLES = new Set(['Toutes', 'Tous', 'Yépp', 'Bien-être', 'Savoirs traditionnels']);

function stableHash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

export function getDiscreetTitle(title: string, discreteMode?: boolean): string {
  if (discreteMode) {
    const discreteTitles: Record<string, string> = {
      'Contraception': 'Guide 1',
      'Grossesse': 'Guide 2',
      'Fertilité': 'Guide 3',
      'Ménopause': 'Guide 4',
      'IST & Prévention': 'Guide 5',
      'Maladies chroniques': 'Guide 6',
      'Post-partum': 'Guide 7',
      'Infertilité': 'Guide 8',
      'Pour toi': 'Guide personnel',
      'Tout': 'Tous les guides',
      'Ngir yaw': 'Guide personnel',
      'Yépp': 'Tous les guides',
    };
    if (discreteTitles[title]) return discreteTitles[title];
    // Titres neutres gardés tels quels ; tout autre libellé (catégories,
    // situations de vie, en FR comme en WO) devient un « Guide n » stable,
    // pour qu'aucun sujet de santé intime ne se lise par-dessus l'épaule.
    if (NEUTRAL_TITLES.has(title)) return title;
    return `Guide ${10 + (stableHash(title) % 990)}`;
  }
  return title;
}
