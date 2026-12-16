import { hasUrgentSignal } from '../utils/urgentSignal';

describe('hasUrgentSignal', () => {
  it.each([
    'Je saigne énormément',
    'je saigne enormement',
    'HÉMORRAGIE',
    'je me suis evanouie',
    'mal a respirer',
    'Dama tuuru deret bu bare',
    'Dafa xëm',
    'Mënuma noyyi',
  ])('urgence : %s', (text) => {
    expect(hasUrgentSignal(text)).toBe(true);
  });

  it.each(['Par exemple les règles', 'Je voudrais un exemple', 'Sama weer yi dañuy yàgg'])(
    'pas d’urgence : %s',
    (text) => {
      expect(hasUrgentSignal(text)).toBe(false);
    }
  );
});
