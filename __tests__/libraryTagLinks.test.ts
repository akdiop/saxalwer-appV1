import { ARTICLES } from '../data/articles';
import { NOT_ALONE_TOPICS } from '../data/notAlone';
import { normalizeSearchText } from '../utils/normalizeSearchText';

// Liens de l'app vers /bibliotheque?tag=… : chacun doit mener à au moins
// une lecture (le filtre par thème couvre toute la bibliothèque).
const HOME_TAGS = ['Prévention', 'Fertilité', 'Grossesse', 'Ménopause'];

const countFor = (tag: string) => {
  const n = normalizeSearchText(tag);
  return ARTICLES.filter(
    (a) => a.tags.some((t) => normalizeSearchText(t).includes(n)) || a.tagsWo.some((t) => normalizeSearchText(t).includes(n))
  ).length;
};

describe('liens de thème vers la bibliothèque', () => {
  it.each([...HOME_TAGS, ...NOT_ALONE_TOPICS.map((t) => t.tag)])('« %s » mène à au moins une lecture', (tag) => {
    expect(countFor(tag)).toBeGreaterThan(0);
  });
});
