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
    'Je suis enceinte de 3 mois',
  ])('reconnaît le français : %s', (text) => {
    expect(detectWolofMessage(text)).toBe(false);
  });

  it.each(['Voir la fiche ci-dessous', 'I am pregnant', 'Salam', 'Cees', 'Dakar', 'Bonjour', 'Merci'])(
    'reste neutre sans signal : %s',
    (text) => {
      expect(detectWolofMessage(text)).toBeNull();
    }
  );

  it('suit une demande explicite de langue', () => {
    expect(detectWolofMessage('Explique-moi les règles en wolof')).toBe(true);
    expect(detectWolofMessage('Wax ma ko ci wolof')).toBe(true);
    expect(detectWolofMessage('Dama bëgg nga wax ma ko en français')).toBe(false);
  });

  it('ne prend pas « su » ni « bu » français pour du wolof', () => {
    // null (indécis) ou false (français) : jamais true.
    expect(detectWolofMessage("Je n'ai pas su quoi faire hier")).not.toBe(true);
    expect(detectWolofMessage("J'ai bu beaucoup d'eau aujourd'hui")).not.toBe(true);
  });

  it('ignore les messages trop courts ou vides', () => {
    expect(detectWolofMessage('')).toBeNull();
    expect(detectWolofMessage('ok')).toBeNull();
    expect(detectWolofMessage('12 %')).toBeNull();
  });
});

describe('langue du tour', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { resolveTurnWo } = require('../supabase/functions/_shared/messageLanguage');

  it('garde le wolof de la conversation pour une réponse courte (« Cees »)', () => {
    expect(resolveTurnWo('Cees', true, false)).toBe(true);
    expect(resolveTurnWo('Ndar', true, false)).toBe(true);
  });

  it('passe au français quand le message est en français', () => {
    expect(resolveTurnWo('Je veux les centres de Dakar', true, true)).toBe(false);
    expect(resolveTurnWo("C'est quoi les règles ?", true, true)).toBe(false);
  });

  it('le wolof l’emporte dans un message mélangé', () => {
    expect(resolveTurnWo('Dama am mal au ventre', false, false)).toBe(true);
    expect(resolveTurnWo('Lépp ci sutura lay des', false, false)).toBe(true);
  });

  it('prend le réglage de l’app sans conversation', () => {
    expect(resolveTurnWo('Cees', null, true)).toBe(true);
    expect(resolveTurnWo('Cees', undefined, false)).toBe(false);
  });
});
