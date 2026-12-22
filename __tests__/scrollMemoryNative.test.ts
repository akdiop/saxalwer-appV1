/**
 * App installée (iOS/Android) : hauteur de page retrouvée au retour, pour les
 * écrans branchés avec useRememberScroll.
 */
import {
  forgetScroll,
  resetScrollMemoryForTests,
  restoreScroll,
  saveNativeScroll,
  setScrollKey,
  takeNativeRestore,
} from '../utils/scrollMemory';

beforeEach(() => resetScrollMemoryForTests());

describe('hauteur de page, app installée', () => {
  it('au retour, rend la hauteur enregistrée, une seule fois', () => {
    saveNativeScroll('/bibliotheque', 900);
    setScrollKey('/bibliotheque');
    restoreScroll('/bibliotheque');
    expect(takeNativeRestore('/bibliotheque')).toBe(900);
    expect(takeNativeRestore('/bibliotheque')).toBeNull();
  });

  it('nouvelle visite : repart du haut', () => {
    saveNativeScroll('/bibliotheque', 900);
    forgetScroll('/bibliotheque');
    restoreScroll('/bibliotheque');
    expect(takeNativeRestore('/bibliotheque')).toBeNull();
  });

  it('sans retour vers cet écran : rien à remettre', () => {
    saveNativeScroll('/bibliotheque', 900);
    restoreScroll('/carte');
    expect(takeNativeRestore('/bibliotheque')).toBeNull();
  });

  it('remonté tout en haut : rien à retenir', () => {
    saveNativeScroll('/', 500);
    saveNativeScroll('/', 0);
    restoreScroll('/');
    expect(takeNativeRestore('/')).toBeNull();
  });
});
