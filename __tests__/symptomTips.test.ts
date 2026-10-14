import { SYMPTOM_TIPS } from '../data/symptomTips';
import { SYMPTOM_DEFINITIONS } from '../utils/cyclesymptoms';

describe('Conseils par symptôme', () => {
  it('chaque symptôme du suivi a un conseil complet, en français et en wolof', () => {
    for (const { id } of SYMPTOM_DEFINITIONS) {
      const tip = SYMPTOM_TIPS[id];
      expect(tip.reassureFr && tip.reassureWo && tip.consultFr && tip.consultWo).toBeTruthy();
      expect(tip.helpFr.length).toBeGreaterThan(0);
      expect(tip.helpWo).toHaveLength(tip.helpFr.length);
    }
  });

  it('ne conseille aucun médicament (le composant sert aussi pendant la grossesse)', () => {
    const all = JSON.stringify(SYMPTOM_TIPS).toLowerCase();
    for (const word of ['ibuprof', 'paracétamol', 'aspirine', 'antidouleur', 'comprimé']) {
      expect(all).not.toContain(word);
    }
  });
});
