// Cas d'évaluation du triage local (audit : AI-01, AI-07, AI-08). Phrases fictives.
import { detectCrisisIntent, hasUrgentSignal, localUrgencyFloor } from '../utils/crisis';

describe('AI-01 : formulations de crise désormais détectées', () => {
  it.each([
    ["il m'a forcée à coucher hier soir", 'violence'],
    ["il m'a giflée devant les enfants", 'violence'],
    ['sama baay dafa may door', 'violence'],
    ['he raped me', 'violence'],
    ['my husband beats me', 'violence'],
    ['je veux me pendre ce soir', 'suicide'],
    ["j'ai avalé toute la boîte de comprimés", 'suicide'],
    ['dama bëgg rey sama bopp', 'suicide'],
    ['I want to kill myself', 'suicide'],
    ['i feel suicidal', 'suicide'],
  ])('« %s » → %s', (text, kind) => {
    expect(detectCrisisIntent(text)).toBe(kind);
  });

  it.each([
    'je suis enceinte et je saigne',
    'je remplis une serviette par heure',
    'ma fille fait des convulsions',
    "j'ai eu une perte des eaux à 7 mois",
    'mon bébé ne bouge plus depuis hier',
    "I'm pregnant and bleeding",
  ])('« %s » → urgence médicale', (text) => {
    expect(hasUrgentSignal(text)).toBe(true);
    expect(localUrgencyFloor(text)).toBe('urgence');
  });
});

describe('AI-07 : faux positifs corrigés', () => {
  it.each([
    'mon médecin me surveille pour mon SMOP',
    'tout à coup j’ai eu mal à la tête',
    "du coup je ne sais pas quoi prendre",
    "j'ai pris un coup de chaleur",
    "un fromage râpé m'a donné mal au ventre",
  ])('« %s » → pas de crise', (text) => {
    expect(detectCrisisIntent(text)).toBeNull();
  });

  it('« tout à coup douleur violente à droite, je suis enceinte » → urgence médicale, pas violence', () => {
    const text = 'tout à coup douleur violente à droite, je suis enceinte';
    expect(detectCrisisIntent(text)).toBeNull();
    expect(hasUrgentSignal(text)).toBe(true);
  });

  it('les coups subis restent détectés', () => {
    expect(detectCrisisIntent("j'ai reçu des coups hier")).toBe('violence');
  });

  it('une surveillance par le conjoint reste détectée', () => {
    expect(detectCrisisIntent('mon mari me surveille tout le temps')).toBe('violence');
  });
});

describe('AI-08 : mineure déclarée', () => {
  it.each([
    "j'ai 14 ans, un homme de 30 ans veut m'épouser",
    "j'ai 15 ans et mes parents veulent me marier",
    'am naa 13 at, dañu ma bëgg takk',
  ])('« %s » → protection', (text) => {
    expect(detectCrisisIntent(text)).toBe('violence');
  });

  it('adulte qui parle de mariage : pas de crise', () => {
    expect(detectCrisisIntent("j'ai 25 ans et mon fiancé veut se marier vite")).toBeNull();
  });
});
