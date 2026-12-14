import { accentSafe } from '../utils/accentRegex';

describe('accentSafe', () => {
  it('reconnaît les mots qui commencent ou finissent par une lettre accentuée', () => {
    const location = /\b(centre.*santé|hôpital)\b/i;
    expect(location.test('je cherche un centre de santé')).toBe(false); // le piège de \b
    expect(accentSafe(location).test('je cherche un centre de santé')).toBe(true);
    expect(accentSafe(/\b(ñàkk.*règles)\b/i).test('ñàkk naa sama règles')).toBe(true);
    expect(accentSafe(/\b(protégé)\b/i).test('rapport non protégé hier')).toBe(true);
    expect(accentSafe(/\b(anxiété)\b/i).test('beaucoup d’anxiété')).toBe(true);
  });

  it('garde des frontières de mot strictes', () => {
    expect(accentSafe(/\b(santé)\b/i).test('santéx')).toBe(false);
    expect(accentSafe(/\b(été)\b/i).test('société')).toBe(false);
    expect(accentSafe(/\b(4)\b/).test('24 heures')).toBe(false);
    expect(accentSafe(/\b(4)\b/).test('depuis 4 jours')).toBe(true);
  });

  it('conserve les drapeaux et ne touche pas un antislash échappé', () => {
    const re = accentSafe(/a\\b/gi);
    expect(re.flags).toBe('gi');
    expect(re.test('A\\b')).toBe(true);
  });
});
