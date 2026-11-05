import { ARTICLES } from '../data/articles';
import { PHASE_ARTICLE_IDS } from '../data/phaseReadings';

const ARTICLE_IDS = new Set(ARTICLES.map((a) => a.id));
const PHASES = ['menstruation', 'folliculaire', 'ovulation', 'luteale'];

describe('lectures par phase (data/phaseReadings)', () => {
  it('couvre exactement les quatre phases du suivi', () => {
    expect(Object.keys(PHASE_ARTICLE_IDS).sort()).toEqual([...PHASES].sort());
  });

  it.each(PHASES)('%s : 3 à 5 lectures, sans doublon', (phase) => {
    const ids = PHASE_ARTICLE_IDS[phase];
    expect(ids.length).toBeGreaterThanOrEqual(3);
    expect(ids.length).toBeLessThanOrEqual(5);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(PHASES)('%s : chaque id existe dans data/articles', (phase) => {
    const missing = PHASE_ARTICLE_IDS[phase].filter((id) => !ARTICLE_IDS.has(id));
    expect(missing).toEqual([]);
  });

  it('la phase lutéale ne propose pas l’article 18 (signes de grossesse)', () => {
    expect(PHASE_ARTICLE_IDS.luteale).not.toContain(18);
  });
});
