import { detectWolofMessage } from '../supabase/functions/_shared/messageLanguage';

describe('detectWolofMessage', () => {
  it.each([
    'Kañ la weer wi di ñëw ?',
    'Ñu ngi fi',
    'Lan mooy sida ?',
    'Lu tax samay weer yi dañuy yàgg ?',
    'Dangay ëmb',
    'Jërëjëf',
    'Jerejef',
    'Ba beneen',
    'Nanga def',
    'Sama biir day metti',
    'Ëllëg laa dem doktoor',
    'Naka laa mën a xam ne dama ëmb ?',
  ])('reconnaît le wolof : %s', (text) => {
    expect(detectWolofMessage(text)).toBe(true);
  });

  it('reconnaît le wolof écrit en Unicode décomposé (NFD)', () => {
    expect(detectWolofMessage('Kañ la weer wi di ñëw ?'.normalize('NFD'))).toBe(true);
  });

  it.each([
    "J'ai mal au ventre depuis hier",
    'Mes règles sont en retard, est-ce normal ?',
    'Voir la fiche ci-dessous',
    'Je suis enceinte de 3 mois',
    'Bonjour',
    'I am pregnant',
    'Salam',
  ])('ne voit pas de wolof dans : %s', (text) => {
    expect(detectWolofMessage(text)).toBeNull();
  });

  it('suit une demande explicite de langue', () => {
    expect(detectWolofMessage('Explique-moi les règles en wolof')).toBe(true);
    expect(detectWolofMessage('Wax ma ko ci wolof')).toBe(true);
    expect(detectWolofMessage('Dama bëgg nga wax ma ko en français')).toBe(false);
  });

  it('ne prend pas « su » ni « bu » français pour du wolof', () => {
    expect(detectWolofMessage("Je n'ai pas su quoi faire hier")).toBeNull();
    expect(detectWolofMessage("J'ai bu beaucoup d'eau aujourd'hui")).toBeNull();
  });

  it('ignore les messages trop courts ou vides', () => {
    expect(detectWolofMessage('')).toBeNull();
    expect(detectWolofMessage('ok')).toBeNull();
    expect(detectWolofMessage('12 %')).toBeNull();
  });
});
