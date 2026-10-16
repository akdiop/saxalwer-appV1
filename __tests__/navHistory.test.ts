import { recordPath, resetNavHistory, smartBackTarget, tabForPath } from '../utils/navHistory';

const visit = (...paths: string[]) => paths.forEach(recordPath);

describe('retour par onglet', () => {
  beforeEach(() => resetNavHistory());

  it('classe les écrans par onglet', () => {
    expect(tabForPath('/')).toBe('accueil');
    expect(tabForPath('/bibliotheque/12')).toBe('explorer');
    expect(tabForPath('/samawer')).toBe('profil');
    expect(tabForPath('/glossaire')).toBeNull();
  });

  it('revient à la page précédente du même onglet', () => {
    visit('/', '/bibliotheque', '/bibliotheque/12');
    expect(smartBackTarget('/bibliotheque/12')).toBe('/bibliotheque');
  });

  it("saute les pages d'un autre onglet", () => {
    visit('/', '/bibliotheque', '/carte', '/bibliotheque/12');
    expect(smartBackTarget('/bibliotheque/12')).toBe('/bibliotheque');
  });

  it("ramène à l'accueil sans page précédente dans l'onglet", () => {
    visit('/', '/bibliotheque', '/samawer');
    expect(smartBackTarget('/samawer')).toBe('/');
  });

  it('enchaîne les retours dans le même onglet puis vers l’accueil', () => {
    visit('/', '/bibliotheque', '/bibliotheque/3', '/bibliotheque/12');
    expect(smartBackTarget('/bibliotheque/12')).toBe('/bibliotheque/3');
    recordPath('/bibliotheque/3');
    expect(smartBackTarget('/bibliotheque/3')).toBe('/bibliotheque');
    recordPath('/bibliotheque');
    expect(smartBackTarget('/bibliotheque')).toBe('/');
  });

  it('laisse le retour classique aux écrans hors onglet', () => {
    visit('/', '/samawer', '/edit-profile');
    expect(smartBackTarget('/edit-profile')).toBeNull();
  });
});
