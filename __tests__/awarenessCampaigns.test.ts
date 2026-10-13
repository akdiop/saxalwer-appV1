import { AWARENESS_CAMPAIGNS, activeCampaign } from '../data/awarenessCampaigns';
import { ARTICLES } from '../data/articles';

describe('campagnes de sensibilisation', () => {
  it('affiche Octobre rose en octobre seulement', () => {
    expect(activeCampaign(new Date(2026, 9, 1))?.id).toBe('octobre-rose');
    expect(activeCampaign(new Date(2026, 9, 31))?.id).toBe('octobre-rose');
    expect(activeCampaign(new Date(2026, 10, 1))).toBeNull();
    expect(activeCampaign(new Date(2026, 8, 30))).toBeNull();
  });

  it('chaque lien de campagne mène à un article existant', () => {
    for (const c of AWARENESS_CAMPAIGNS) {
      for (const link of [c.cta, c.secondary].filter(Boolean) as { route: string }[]) {
        const id = Number(link.route.split('/').pop());
        expect(ARTICLES.some((a) => a.id === id)).toBe(true);
      }
    }
  });
});
