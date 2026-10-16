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
  const rec = (signals: Parameters<typeof recommendedParcours>[0]) => recommendedParcours(signals)?.id ?? null;

  it('suit l’âge puis la situation de grossesse', () => {
    expect(rec({ lifeSituation: 'cycles', selectedAge: '15-17' })).toBe('premieres-regles');
    expect(rec({ lifeSituation: 'general', selectedAge: '50+' })).toBe('menopause');
    expect(rec({ lifeSituation: 'postpartum', selectedAge: '25-34' })).toBe('postpartum');
    expect(rec({ lifeSituation: 'general', selectedAge: '25-34', pregnancyStatus: 'pregnant' })).toBe('grossesse');
  });

  it('suit les besoins dans l’ordre choisi', () => {
    expect(rec({ lifeSituation: 'cycles', selectedAge: '25-34', needs: ['Cycle & Règles', 'Contraception'] })).toBe('contraception');
    expect(rec({ lifeSituation: 'trying', selectedAge: '25-34', needs: ['Fertilité'] })).toBe('projet-bebe');
    expect(rec({ lifeSituation: 'general', selectedAge: '25-34', needs: ['Douleurs & Symptômes'] })).toBe('regles-douloureuses');
  });

  it('ne propose jamais « règles douloureuses » sans douleur déclarée', () => {
    expect(rec({ lifeSituation: 'cycles', selectedAge: '25-34', needs: ['Cycle & Règles'] })).toBeNull();
    expect(rec({ lifeSituation: 'cycles', selectedAge: '25-34' })).toBeNull();
    expect(rec({ lifeSituation: 'cycles', selectedAge: '25-34', healthConditions: ['endometriosis'] })).toBe('regles-douloureuses');
  });

  it('rien sans signal', () => {
    expect(rec({ lifeSituation: 'general', selectedAge: '25-34' })).toBeNull();
    expect(rec({ lifeSituation: null, selectedAge: null, needs: ['Prévention IST'] })).toBeNull();
  });

  it('chaque entrée du catalogue a un titre wolof', () => {
    for (const entry of PARCOURS_CATALOG) expect(entry.wo.length).toBeGreaterThan(0);
  });
});
