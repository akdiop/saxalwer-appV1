export const colors = {
  beige: '#F5F1E6',
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  cocoaLight: '#7D5A44',
  cocoaDark: '#4A2F27',
  gold: '#D4AF37',
  linen: '#F5F1EA',
  khaki: '#D7C9B8',
  camel: '#B2967D',
  espresso: '#4A342A',
  mutedSage: '#88937B',
  deepUmber: '#4C362D',
  toastedAlmond: '#CEB59E',
  mahogany: '#58473B',
  white: '#FFFFFF',
  black: '#000000',
  border: 'rgba(26, 60, 52, 0.12)',
  // Alpha portée à 0.72 (au lieu de 0.68) : la valeur précédente tombait à
  // ~4.3:1 de contraste sur fond clair (beige/blanc), sous le seuil AA de
  // 4.5:1 pour du texte de taille normale. 0.72 passe avec une marge
  // confortable (~5.1:1) tout en restant visuellement "atténué".
  mutedText: 'rgba(74, 47, 39, 0.72)',
};
