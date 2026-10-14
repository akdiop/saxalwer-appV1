import { toSectionUrl } from '../utils/webAnalytics';

// Le filtre de ConsentedSpeedInsights réutilise toSectionUrl : la route
// envoyée est la rubrique, jamais l'article ni les paramètres.
describe('Speed Insights : adresse réduite à la rubrique', () => {
  it('retire l’identifiant d’article et les paramètres', () => {
    const url = toSectionUrl('https://app.saxalwer.com/bibliotheque/129?focus=x#a');
    expect(url).toBe('https://app.saxalwer.com/bibliotheque');
    expect(new URL(url).pathname).toBe('/bibliotheque');
  });
});
