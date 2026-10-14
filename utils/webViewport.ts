/**
 * Version web sur téléphone : quand le clavier s'ouvre, Safari fait remonter
 * toute la page (l'en-tête disparaît sous la barre d'état, la barre du bas
 * reste au milieu de l'écran). On cale la hauteur de l'app sur la zone
 * réellement visible (visualViewport) et on garde la page en haut : seule la
 * liste des messages rétrécit, le champ de saisie reste juste au-dessus du
 * clavier.
 */
import React from 'react';
import { Platform } from 'react-native';

// Écart à partir duquel on considère que le clavier est ouvert.
const KEYBOARD_THRESHOLD = 120;

const getViewport = (): VisualViewport | null =>
  Platform.OS === 'web' && typeof window !== 'undefined' && window.visualViewport ? window.visualViewport : null;

// Zoom à deux doigts : on ne touche à rien, la hauteur visible ne reflète
// plus le clavier.
const isZoomed = (vv: VisualViewport) => vv.scale > 1.01;

export const isKeyboardOpen = (innerHeight: number, viewportHeight: number): boolean =>
  innerHeight - viewportHeight > KEYBOARD_THRESHOLD;

export function installVisualViewportFix(): () => void {
  const vv = getViewport();
  if (!vv) return () => {};
  const root = document.getElementById('root');
  const apply = () => {
    if (isZoomed(vv)) return;
    const height = `${Math.round(vv.height)}px`;
    document.documentElement.style.height = height;
    document.body.style.height = height;
    if (root) root.style.height = height;
    if (window.scrollY !== 0) window.scrollTo(0, 0);
  };
  vv.addEventListener('resize', apply);
  vv.addEventListener('scroll', apply);
  apply();
  return () => {
    vv.removeEventListener('resize', apply);
    vv.removeEventListener('scroll', apply);
  };
}

/** true quand le clavier virtuel occupe l'écran (version web uniquement). */
export function useWebKeyboardOpen(): boolean {
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const vv = getViewport();
    if (!vv) return;
    const update = () => {
      if (!isZoomed(vv)) setOpen(isKeyboardOpen(window.innerHeight, vv.height));
    };
    vv.addEventListener('resize', update);
    update();
    return () => vv.removeEventListener('resize', update);
  }, []);
  return open;
}
