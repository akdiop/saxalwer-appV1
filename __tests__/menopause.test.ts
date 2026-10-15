import { MENOPAUSE_SECTIONS } from '../data/menopause';

describe('Mon parcours ménopause', () => {
  it('chaque thème a autant de points en français qu’en wolof', () => {
    for (const section of MENOPAUSE_SECTIONS) {
      expect(section.pointsWo).toHaveLength(section.pointsFr.length);
      expect(section.pointsFr.length).toBeGreaterThan(0);
    }
  });

  it('les identifiants sont uniques et « Quand consulter » est mis en avant', () => {
    const ids = MENOPAUSE_SECTIONS.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
    const consult = MENOPAUSE_SECTIONS.find((section) => section.id === 'consult');
    expect(consult?.alert).toBe(true);
    // Le saignement après la ménopause doit toujours faire consulter.
    expect(consult?.pointsFr[0]).toMatch(/saignement après 12 mois/i);
  });

  it('les liens pointent vers des écrans de l’app', () => {
    for (const link of MENOPAUSE_SECTIONS.flatMap((section) => section.links ?? [])) {
      expect(link.route.startsWith('/')).toBe(true);
      expect(link.wo.length).toBeGreaterThan(0);
    }
  });
});
