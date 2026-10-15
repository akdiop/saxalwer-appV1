import { PARCOURS_SECTIONS } from '../data/parcours';
import { PARCOURS_CATALOG, recommendedParcours } from '../data/parcoursCatalog';

describe('Modules parcours', () => {
  const modules = Object.entries(PARCOURS_SECTIONS);

  it.each(modules)('%s : autant de points en français qu’en wolof, ids uniques, « consulter » en avant', (_name, sections) => {
    for (const section of sections) {
      expect(section.pointsWo).toHaveLength(section.pointsFr.length);
      expect(section.pointsFr.length).toBeGreaterThan(0);
      for (const link of section.links ?? []) expect(link.route.startsWith('/')).toBe(true);
    }
    const ids = sections.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(sections.find((section) => section.id === 'consult')?.alert).toBe(true);
  });
});

describe('recommendedParcours', () => {
  it('suit l’âge puis la situation de vie', () => {
    expect(recommendedParcours('cycles', '15-17')?.id).toBe('premieres-regles');
    expect(recommendedParcours('general', '50+')?.id).toBe('menopause');
    expect(recommendedParcours('postpartum', '25-34')?.id).toBe('postpartum');
    expect(recommendedParcours('general', '25-34', 'pregnant')?.id).toBe('grossesse');
    expect(recommendedParcours('trying', '25-34')?.id).toBe('projet-bebe');
    expect(recommendedParcours('contraception', '18-24')?.id).toBe('contraception');
    expect(recommendedParcours('cycles', '25-34')?.id).toBe('regles-douloureuses');
    expect(recommendedParcours('general', '25-34')).toBeNull();
  });

  it('chaque entrée du catalogue a un titre wolof', () => {
    for (const entry of PARCOURS_CATALOG) expect(entry.wo.length).toBeGreaterThan(0);
  });
});
