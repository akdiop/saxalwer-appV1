import { deriveGoalsFromNeeds, goalKeyFromId } from '../utils/onboardingGoals';

describe('deriveGoalsFromNeeds', () => {
  it('le premier besoin donne l’objectif principal, le suivant le secondaire', () => {
    const d = deriveGoalsFromNeeds(['Contraception', 'Cycle & Règles', 'Prévention IST']);
    expect(d.primaryGoal).toBe('Contraception');
    expect(d.secondaryGoal).toBe('Cycle & Règles');
    expect(d.goalIds).toEqual(['contraception', 'cycle']);
    expect(d.lifeSituation).toBe('contraception');
    expect(d.pregnancyStatus).toBeNull();
  });

  it('regroupe les besoins qui mènent au même objectif', () => {
    const d = deriveGoalsFromNeeds(['Douleurs & Symptômes', 'Protection & Urgence', 'Fertilité']);
    expect(d.goalIds).toEqual(['bienetre', 'grossesse']);
    expect(d.lifeSituation).toBe('general');
  });

  it('suivi de grossesse : enceinte, même avec fertilité cochée', () => {
    const d = deriveGoalsFromNeeds(['Fertilité', 'Suivi de grossesse']);
    expect(d.primaryGoal).toBe('Grossesse & Fertilité');
    expect(d.secondaryGoal).toBeNull();
    expect(d.lifeSituation).toBe('pregnant');
    expect(d.pregnancyStatus).toBe('pregnant');
  });

  it('fertilité seule : projet de grossesse', () => {
    const d = deriveGoalsFromNeeds(['Fertilité']);
    expect(d.lifeSituation).toBe('trying');
    expect(d.pregnancyStatus).toBe('trying');
  });

  it('ménopause, y compris le libellé 50+', () => {
    expect(deriveGoalsFromNeeds(['Infos ménopause 50+']).lifeSituation).toBe('menopause');
    expect(deriveGoalsFromNeeds(['Ménopause']).goalIds).toEqual(['menopause']);
  });

  it('sans besoin reconnu : bien-être général', () => {
    const d = deriveGoalsFromNeeds([]);
    expect(d.primaryGoal).toBe('Bien-être général');
    expect(d.goalIds).toEqual([]);
    expect(d.lifeSituation).toBe('general');
  });

  it('retrouve la clé d’objectif à partir de l’identifiant enregistré', () => {
    expect(goalKeyFromId('grossesse')).toBe('Grossesse & Fertilité');
    expect(goalKeyFromId(undefined)).toBeNull();
  });
});
