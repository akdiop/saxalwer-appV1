import {
  buildNavKey,
  consumeMenuOrigin,
  markOpenedFromMenu,
  previousPath,
  recordPath,
  resetNavHistory,
  startFromTab,
} from '../utils/navHistory';

const visit = (...paths: string[]) => paths.forEach((p) => recordPath(p));

describe('retour : écran d’avant', () => {
  beforeEach(() => resetNavHistory());

  it('ramène à l’écran d’avant, même dans un autre onglet', () => {
    visit('/', '/bibliotheque', '/carte', '/bibliotheque/12');
    expect(previousPath()).toBe('/carte');
  });

  it('enchaîne les retours dans l’ordre du parcours', () => {
    visit('/', '/bibliotheque', '/bibliotheque/3', '/glossaire');
    expect(recordPath(previousPath()!)).toBe('back');
    expect(previousPath()).toBe('/bibliotheque');
    expect(recordPath('/bibliotheque')).toBe('back');
    expect(previousPath()).toBe('/');
    expect(recordPath('/')).toBe('back');
    expect(previousPath()).toBeNull();
  });

  it('sans écran d’avant : pas de cible (l’appelant va à l’endroit habituel)', () => {
    visit('/bibliotheque/12');
    expect(previousPath()).toBeNull();
  });

  it('distingue nouvelle visite, retour et même écran', () => {
    expect(recordPath('/')).toBe('forward');
    expect(recordPath('/faq')).toBe('forward');
    expect(recordPath('/faq')).toBe('same');
    expect(recordPath('/')).toBe('back');
  });
});

describe('onglets de la barre du bas', () => {
  beforeEach(() => resetNavHistory());

  it('un onglet repart de zéro', () => {
    visit('/', '/glossaire', '/bibliotheque/12');
    startFromTab('/carte');
    expect(recordPath('/carte')).toBe('reset');
    expect(previousPath()).toBeNull();
    recordPath('/medecins');
    expect(previousPath()).toBe('/carte');
  });

  it('l’onglet déjà ouvert repart aussi de zéro', () => {
    visit('/', '/glossaire', '/bibliotheque?tag=regles');
    startFromTab('/bibliotheque');
    expect(previousPath()).toBeNull();
  });
});

describe('clé d’écran', () => {
  it('garde les filtres, retire les paramètres de route et d’action', () => {
    expect(buildNavKey('/bibliotheque', { tag: 'règles' })).toBe('/bibliotheque?tag=r%C3%A8gles');
    expect(buildNavKey('/article/12', { id: '12' }, ['article', '[id]'])).toBe('/article/12');
    expect(buildNavKey('/', { menu: '1' })).toBe('/');
    expect(buildNavKey('/chat', { draft: 'bonjour', appel: '1' })).toBe('/chat');
  });
});

describe('menu', () => {
  beforeEach(() => resetNavHistory());

  it('un écran ouvert depuis le menu ramène au menu, une seule fois', () => {
    visit('/', '/glossaire');
    markOpenedFromMenu('/glossaire');
    expect(consumeMenuOrigin('/glossaire')).toBe(true);
    expect(consumeMenuOrigin('/glossaire')).toBe(false);
  });

  it('les pages plus profondes gardent le retour normal', () => {
    visit('/', '/bibliotheque');
    markOpenedFromMenu('/bibliotheque');
    recordPath('/bibliotheque/12');
    expect(consumeMenuOrigin('/bibliotheque/12')).toBe(false);
    expect(previousPath()).toBe('/bibliotheque');
  });

  it("oublie le menu une fois revenue à l'accueil", () => {
    markOpenedFromMenu('/faq');
    recordPath('/');
    expect(consumeMenuOrigin('/faq')).toBe(false);
  });
});
