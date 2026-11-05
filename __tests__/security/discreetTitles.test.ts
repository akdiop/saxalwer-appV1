import { readFileSync } from 'fs';
import { join } from 'path';

import { LIFE_SITUATION_OPTIONS } from '../../constants/lifeSituations';
import { getDiscreetTitle } from '../../utils/discreetTitles';

// En mode discret, un regard par-dessus l'épaule ne doit deviner aucun sujet
// de santé intime. Termes comparés sans accents ni majuscules (FR et WO).
const SENSITIVE_TERMS: RegExp[] = [
  /regles?\b/,
  /grossesse/,
  /enceinte/,
  /\bist\b/,
  /\bvih\b/,
  /contracept/,
  /preservatif/,
  /pilule/,
  /sex/,
  /rapports?\b/,
  /vagin/,
  /vulve/,
  /gyneco/,
  /menopause/,
  /fertil/,
  /post-?partum/,
  /\bbebe\b/,
  /matrice/,
  /pertes/,
  /intime/,
  /\bgatt\b/, // grossesse (wolof)
];

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function sensitiveHits(label: string): string[] {
  const n = normalize(label);
  return SENSITIVE_TERMS.filter((re) => re.test(n)).map((re) => re.source);
}

// Libellés réellement passés à getDiscreetTitle par screens/library.tsx :
// CATEGORIES (non exporté, lu dans le source) et les situations de vie.
function libraryCategoryLabels(): string[] {
  const src = readFileSync(join(__dirname, '../../screens/library.tsx'), 'utf8');
  const block = /const CATEGORIES = \[([\s\S]*?)\n\];/.exec(src);
  if (!block) throw new Error('CATEGORIES introuvable dans screens/library.tsx');
  const labels: string[] = [];
  for (const m of block[1].matchAll(/\{\s*fr:\s*'([^']*)',\s*wo:\s*'([^']*)'/g)) labels.push(m[1], m[2]);
  return labels;
}

const SITUATION_LABELS = [
  'Toutes',
  'Yépp',
  ...LIFE_SITUATION_OPTIONS.filter((o) => o.value !== 'prefer-not-say').flatMap((o) => [o.fr, o.wo]),
];

describe('titres discrets (utils/discreetTitles)', () => {
  it('le détecteur de termes sensibles fonctionne', () => {
    expect(sensitiveHits('Cycle & règles')).not.toEqual([]);
    expect(sensitiveHits('IST & Jiitu')).not.toEqual([]);
    expect(sensitiveHits('Guide 3')).toEqual([]);
  });

  it('hors mode discret, le titre est inchangé', () => {
    expect(getDiscreetTitle('Grossesse', false)).toBe('Grossesse');
    expect(getDiscreetTitle('Contraception')).toBe('Contraception');
  });

  it('les titres connus sont remplacés par des titres neutres', () => {
    for (const title of ['Contraception', 'Grossesse', 'Fertilité', 'Ménopause', 'IST & Prévention', 'Post-partum', 'Infertilité']) {
      const discreet = getDiscreetTitle(title, true);
      expect(discreet).not.toBe(title);
      expect(sensitiveHits(discreet)).toEqual([]);
    }
  });

  it('aucune catégorie de la bibliothèque (FR et WO) ne laisse passer un terme sensible', () => {
    const labels = libraryCategoryLabels();
    expect(labels.length).toBeGreaterThan(20);
    const leaks = labels
      .map((label) => ({ label, shown: getDiscreetTitle(label, true) }))
      .filter(({ shown }) => sensitiveHits(shown).length > 0)
      .map(({ label, shown }) => `${label} -> ${shown}`);
    expect(leaks).toEqual([]);
  });

  it('aucune situation de vie (FR et WO) ne laisse passer un terme sensible', () => {
    const leaks = SITUATION_LABELS
      .map((label) => ({ label, shown: getDiscreetTitle(label, true) }))
      .filter(({ shown }) => sensitiveHits(shown).length > 0)
      .map(({ label, shown }) => `${label} -> ${shown}`);
    expect(leaks).toEqual([]);
  });
});
