import { FIRST_PERIOD_SECTIONS } from '../data/firstPeriod';

describe('Mes premières règles', () => {
  it('chaque thème a autant de points en français qu’en wolof', () => {
    for (const section of FIRST_PERIOD_SECTIONS) {
      expect(section.pointsWo).toHaveLength(section.pointsFr.length);
      expect(section.pointsFr.length).toBeGreaterThan(0);
    }
  });

  it('les identifiants sont uniques et « Quand consulter » est mis en avant', () => {
    const ids = FIRST_PERIOD_SECTIONS.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(FIRST_PERIOD_SECTIONS.find((section) => section.id === 'consult')?.alert).toBe(true);
  });
});
