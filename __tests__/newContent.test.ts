import { NEW_CONTENT_DAYS, isNewContent } from '../utils/newContent';

const NOW = Date.parse('2026-10-12T10:00:00Z');

describe('vignette « Nouveau »', () => {
  it('signale un contenu ajouté depuis moins de 30 jours', () => {
    expect(NEW_CONTENT_DAYS).toBe(30);
    expect(isNewContent('2026-10-08', NOW)).toBe(true);
    expect(isNewContent('2026-09-13', NOW)).toBe(true);
  });

  it('ne signale ni un contenu ancien, ni sans date, ni daté dans le futur', () => {
    expect(isNewContent('2026-09-12', NOW)).toBe(false);
    expect(isNewContent(undefined, NOW)).toBe(false);
    expect(isNewContent('2026-11-01', NOW)).toBe(false);
    expect(isNewContent('08/10/2026', NOW)).toBe(false);
  });
});
