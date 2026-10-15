import { isDiscreetGuarded } from '../utils/discreetRoutes';

describe('isDiscreetGuarded', () => {
  it('masque les écrans au contenu intime', () => {
    expect(isDiscreetGuarded(['parcours-regles-douloureuses'])).toBe(true);
    expect(isDiscreetGuarded(['article', '[id]'])).toBe(true);
    expect(isDiscreetGuarded(['bibliotheque', '[id]'])).toBe(true);
  });

  it('laisse les urgences, la carte et les écrans déjà gérés', () => {
    expect(isDiscreetGuarded(['urgence'])).toBe(false);
    expect(isDiscreetGuarded(['carte'])).toBe(false);
    expect(isDiscreetGuarded(['bibliotheque'])).toBe(false);
    expect(isDiscreetGuarded(['suivi'])).toBe(false);
    expect(isDiscreetGuarded([])).toBe(false);
  });
});
