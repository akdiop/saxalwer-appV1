import glyphMap from '@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json';

import { ARTICLES } from '../data/articles';
import {
  DAY_LOG_OPTION_BY_ID,
  DAY_LOG_SECTIONS,
  FLOW_CLOTS_OPTION,
  normalizeSearch,
} from '../data/dayLogOptions';

const ALL_OPTIONS = [...DAY_LOG_SECTIONS.flatMap((s) => s.options), FLOW_CLOTS_OPTION];
const ARTICLE_IDS = new Set(ARTICLES.map((a) => a.id));
const GLYPHS = glyphMap as Record<string, number>;

// Préfixe attendu pour chaque section (« symptoms » enregistre « symptom:… »).
const PREFIX: Record<string, string> = { symptoms: 'symptom' };

describe('options du journal du jour (data/dayLogOptions)', () => {
  it('ids uniques au format « section:option »', () => {
    const ids = ALL_OPTIONS.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z-]+:[a-z0-9-]+$/);
    expect(Object.keys(DAY_LOG_OPTION_BY_ID).length).toBe(ids.length);
  });

  it('chaque option porte le préfixe de sa section', () => {
    for (const section of DAY_LOG_SECTIONS) {
      const prefix = PREFIX[section.id] ?? section.id;
      for (const option of section.options) expect(option.id.split(':')[0]).toBe(prefix);
    }
    expect(FLOW_CLOTS_OPTION.id.startsWith('flow:')).toBe(true);
  });

  it('sections uniques et sections single cohérentes', () => {
    const sectionIds = DAY_LOG_SECTIONS.map((s) => s.id);
    expect(new Set(sectionIds).size).toBe(sectionIds.length);
    for (const section of DAY_LOG_SECTIONS.filter((s) => s.single)) {
      expect(section.options.length).toBeGreaterThanOrEqual(2);
    }
    // Le flux est un niveau unique : chaque option a une valeur distincte 1..3.
    const flow = DAY_LOG_SECTIONS.find((s) => s.id === 'flow')!;
    expect(flow.single).toBe(true);
    const values = flow.options.map((o) => o.flowValue);
    expect(values).toEqual([1, 2, 3]);
    // Les sections intimes, masquées en mode discret, sont à choix unique.
    for (const id of ['intimacy', 'libido', 'pregnancy-test', 'ovulation-test']) {
      expect(DAY_LOG_SECTIONS.find((s) => s.id === id)?.single).toBe(true);
    }
    expect(DAY_LOG_SECTIONS.find((s) => s.id === 'intimacy')?.private).toBe(true);
    expect(DAY_LOG_SECTIONS.find((s) => s.id === 'libido')?.private).toBe(true);
  });

  it('labelFr et labelWo non vides (options et sections)', () => {
    for (const option of ALL_OPTIONS) {
      expect(option.labelFr.trim()).not.toBe('');
      expect(option.labelWo.trim()).not.toBe('');
    }
    for (const section of DAY_LOG_SECTIONS) {
      expect(section.titleFr.trim()).not.toBe('');
      expect(section.titleWo.trim()).not.toBe('');
    }
  });

  it('icônes présentes dans le glyphmap MaterialCommunityIcons', () => {
    const missing = ALL_OPTIONS.filter((o) => !(o.icon in GLYPHS)).map((o) => `${o.id}:${o.icon}`);
    expect(missing).toEqual([]);
  });

  it('articleId des repères existant dans data/articles, textes FR/WO non vides', () => {
    const withHint = ALL_OPTIONS.filter((o) => o.hint);
    expect(withHint.length).toBeGreaterThan(0);
    const missing = withHint.filter((o) => !ARTICLE_IDS.has(o.hint!.articleId)).map((o) => `${o.id}:${o.hint!.articleId}`);
    expect(missing).toEqual([]);
    for (const o of withHint) {
      expect(o.hint!.fr.trim()).not.toBe('');
      expect(o.hint!.wo.trim()).not.toBe('');
    }
  });

  it('normalizeSearch met en minuscules et retire les accents', () => {
    expect(normalizeSearch('Démangeaisons')).toBe('demangeaisons');
    expect(normalizeSearch('ÉNERGIQUE')).toBe('energique');
    expect(normalizeSearch('Bëgg-bëgg')).toBe('begg-begg');
    expect(normalizeSearch('Nelawul')).toBe('nelawul');
    expect(normalizeSearch('Rëdd bu néew')).toBe('redd bu neew');
    expect(normalizeSearch('ç à ù ô')).toBe('c a u o');
    for (const option of ALL_OPTIONS) {
      expect(normalizeSearch(option.labelFr)).not.toMatch(/[̀-ͯ]/);
    }
  });
});
