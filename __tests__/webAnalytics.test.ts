import { toSectionUrl } from '../utils/webAnalytics';

describe('mesure d’audience web', () => {
  it('ne garde que la rubrique : ni article précis, ni paramètre', () => {
    expect(toSectionUrl('https://app.saxalwer.com/bibliotheque/129?focus=consultationPrep')).toBe('https://app.saxalwer.com/bibliotheque');
    expect(toSectionUrl('https://app.saxalwer.com/ma-consultation?onglet=apres')).toBe('https://app.saxalwer.com/ma-consultation');
    expect(toSectionUrl('https://app.saxalwer.com/chat?draft=mes%20symptomes')).toBe('https://app.saxalwer.com/chat');
    expect(toSectionUrl('https://app.saxalwer.com/#secret')).toBe('https://app.saxalwer.com/');
  });

  it('rejette une adresse invalide', () => {
    expect(toSectionUrl('pas une url')).toBe('');
  });
});
