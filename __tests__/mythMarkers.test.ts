import { hasMythMarkers, splitMythMarkers } from '../utils/mythMarkers';

describe('splitMythMarkers', () => {
  it('découpe une paire mythe / réalité sans garder les emojis', () => {
    const segments = splitMythMarkers('❌ Mythe : « A. »\n✅ Réalité : B.');
    expect(segments).toEqual([
      { kind: 'myth', text: 'Mythe : « A. »' },
      { kind: 'fact', text: 'Réalité : B.' },
    ]);
  });

  it('garde le texte d’introduction et enchaîne plusieurs paires', () => {
    const segments = splitMythMarkers('Intro.\n\n❌ M1 ✅ R1\n\n❌ M2 ✅ R2');
    expect(segments.map((s) => s.kind)).toEqual(['plain', 'myth', 'fact', 'myth', 'fact']);
    expect(segments.every((s) => !/❌|✅/.test(s.text))).toBe(true);
  });

  it('reconnaît la présence de marqueurs', () => {
    expect(hasMythMarkers('texte simple')).toBe(false);
    expect(hasMythMarkers('✅ ok')).toBe(true);
  });
});
