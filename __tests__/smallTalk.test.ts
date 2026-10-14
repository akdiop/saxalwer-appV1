import { detectSmallTalk, smallTalkReply } from '../utils/smallTalk';

describe('detectSmallTalk', () => {
  it('reconnaît les salutations seules, en français et en wolof', () => {
    for (const t of ['Bonjour', 'bonjour !', 'Salut', 'Bonsoir madame', 'Nanga def ?', 'Salam aleykoum', 'coucou']) {
      expect(detectSmallTalk(t)).toBe('greeting');
    }
  });

  it('reconnaît remerciements et au revoir', () => {
    expect(detectSmallTalk('Merci beaucoup')).toBe('thanks');
    expect(detectSmallTalk('Jërëjëf')).toBe('thanks');
    expect(detectSmallTalk('Au revoir')).toBe('bye');
  });

  it('laisse passer une vraie question, même si elle commence par bonjour', () => {
    expect(detectSmallTalk("Bonjour, j'ai mal au ventre depuis 3 jours")).toBeNull();
    expect(detectSmallTalk('Merci, et pour la pilule ?')).toBeNull();
    expect(detectSmallTalk('')).toBeNull();
  });

  it('répond avec le prénom quand il est connu', () => {
    expect(smallTalkReply('greeting', false, 'Awa')).toMatch(/^Bonjour Awa !/);
    expect(smallTalkReply('greeting', true)).toMatch(/^Salaam !/);
  });
});
