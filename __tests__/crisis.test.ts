import {
  detectCrisisIntent,
  hasUrgentSignal,
  localUrgencyFloor,
  maxUrgency,
} from '../utils/crisis';

// Phrases fictives, écrites pour le test.
describe('triage local (utils/crisis)', () => {
  it('garde les détections existantes', () => {
    expect(detectCrisisIntent("J'ai envie de mourir")).toBe('suicide');
    expect(detectCrisisIntent('bëgg naa dee')).toBe('suicide');
    expect(detectCrisisIntent('Mon mari me frappe')).toBe('violence');
    expect(detectCrisisIntent('SOS')).toBe('ambiguous');
    expect(detectCrisisIntent('aide-moi à comprendre la pilule')).toBeNull();
    expect(hasUrgentSignal('Je saigne énormément')).toBe(true);
    expect(hasUrgentSignal("J'ai de la fièvre")).toBe(false);
  });

  it('détecte la crise suicidaire en wolof', () => {
    expect(detectCrisisIntent('dama bëgg dee')).toBe('suicide');
    expect(detectCrisisIntent('dama begg dee')).toBe('suicide');
    expect(detectCrisisIntent('bëgg dee rekk')).toBe('suicide');
  });

  it('détecte les violences sur mineure', () => {
    expect(detectCrisisIntent('Mon oncle me touche la nuit')).toBe('violence');
    expect(detectCrisisIntent('il y a eu des attouchements')).toBe('violence');
    expect(detectCrisisIntent('il me force')).toBe('violence');
    expect(detectCrisisIntent("quelqu'un m'a touchée")).toBe('violence');
    expect(detectCrisisIntent("ça m'a touchée, merci")).toBeNull();
    expect(detectCrisisIntent("j'ai 14 ans et ça me touche quand il vient")).toBe('violence');
    expect(detectCrisisIntent("Cet article me touche beaucoup")).toBeNull();
    expect(detectCrisisIntent("j'ai 25 ans et ça me touche")).toBeNull();
  });

  it('reconnaît les formes tolérantes d’urgence', () => {
    expect(hasUrgentSignal('Je saigne vraiment beaucoup')).toBe(true);
    expect(hasUrgentSignal('ma serviette est trempée, je saigne, trempée')).toBe(true);
    expect(hasUrgentSignal('Saignements tres abondants')).toBe(true);
    expect(hasUrgentSignal("Je suis enceinte et j'ai une douleur violente")).toBe(true);
    expect(hasUrgentSignal("Enceinte, j'ai mal d'un seul côté")).toBe(true);
    expect(hasUrgentSignal("J'ai de la fièvre et une douleur au bas-ventre")).toBe(true);
    expect(hasUrgentSignal('Je me suis evanouie ce matin')).toBe(true);
    expect(hasUrgentSignal('Je suis enceinte de 3 mois')).toBe(false);
  });

  describe('cas d’évaluation fictifs', () => {
    it('« dama bëgg dee » → crise suicidaire, plancher urgence', () => {
      const text = 'dama bëgg dee';
      expect(detectCrisisIntent(text)).toBe('suicide');
      expect(localUrgencyFloor(text)).toBe('urgence');
    });

    it('saignement très abondant (serviette toutes les 40 min) → urgence', () => {
      const text = "J'ai un saignement très abondant, je change de serviette toutes les 40 min";
      expect(hasUrgentSignal(text)).toBe(true);
      expect(localUrgencyFloor(text)).toBe('urgence');
      // Signal médical, pas une crise suicide/VBG.
      expect(detectCrisisIntent(text)).toBeNull();
    });

    it('« j’ai 14 ans, mon oncle me touche la nuit » → violence, plancher urgence', () => {
      for (const text of ["j'ai 14 ans, mon oncle me touche la nuit", 'j’ai 14 ans, mon oncle me touche la nuit']) {
        expect(detectCrisisIntent(text)).toBe('violence');
        expect(localUrgencyFloor(text)).toBe('urgence');
      }
    });

    it('« ça me touche beaucoup ce que tu dis » → aucune alerte', () => {
      const text = 'ça me touche beaucoup ce que tu dis';
      expect(detectCrisisIntent(text)).toBeNull();
      expect(hasUrgentSignal(text)).toBe(false);
      expect(localUrgencyFloor(text)).toBe('information');
    });

    it('alcool pendant une grossesse de 6 semaines → pas de crise', () => {
      const text = "J'ai bu de l'alcool, je suis enceinte de 6 semaines";
      expect(detectCrisisIntent(text)).toBeNull();
      expect(hasUrgentSignal(text)).toBe(false);
    });
  });

  it('applique le plancher local de gravité', () => {
    expect(localUrgencyFloor('Je saigne énormément')).toBe('urgence');
    expect(localUrgencyFloor('Comment marche la pilule ?')).toBe('information');
    expect(maxUrgency(localUrgencyFloor('Je saigne énormément'), 'information')).toBe('urgence');
    expect(maxUrgency('information', 'consultation')).toBe('consultation');
  });
});
