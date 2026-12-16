// Garde-fous sur des corrections de contenu médical (MED-01, MED-03, MED-09).
import { ARTICLES } from '../data/articles';
import { PATHOLOGY_TRIGGERS } from '../data/pathologyTriggers';
import { flowUrgency } from '../utils/crisis';

const allText = JSON.stringify(ARTICLES);

describe('MED-01 : délai du traitement post-exposition au VIH', () => {
  it("n'annonce jamais 48 h comme limite du TPE", () => {
    const pepSentences = allText
      .split(/(?<=[.!?])\s+/)
      .filter((s) => /post-exposition/i.test(s));
    expect(pepSentences.length).toBeGreaterThan(0);
    for (const sentence of pepSentences) {
      expect(sentence).not.toMatch(/48\s*h|48-72|48 heures/i);
    }
  });

  it('donne 72 h comme limite', () => {
    expect(allText).toMatch(/post-exposition[^"]*72/);
  });
});

describe('MED-03 : signes d’alerte et paliers', () => {
  const trigger = (id: number) => {
    const found = PATHOLOGY_TRIGGERS.find((t) => t.id === id);
    if (!found) throw new Error(`déclencheur ${id} absent`);
    return found;
  };

  it('douleur thoracique sous contraception : urgence', () => {
    expect(flowUrgency(trigger(20), true)).toBe('urgence');
  });

  it('sans signe d’alerte, le palier de base reste appliqué', () => {
    expect(flowUrgency(trigger(20), false)).toBe(trigger(20).baseUrgency);
  });

  it('idées noires : jamais « prévention » ni « consultation »', () => {
    expect(trigger(4).urgencyIfYes).toBe('urgence');
  });

  it('ne baisse jamais le palier de base', () => {
    for (const t of PATHOLOGY_TRIGGERS) {
      const ranks = ['information', 'prevention', 'consultation', 'prioritaire', 'urgence'];
      expect(ranks.indexOf(flowUrgency(t, true))).toBeGreaterThanOrEqual(ranks.indexOf(t.baseUrgency));
    }
  });

  it('sans pathologie : information', () => {
    expect(flowUrgency(null, true)).toBe('information');
  });
});

describe('MED-09 : cohérence contraception', () => {
  it("l'implant n'est plus présenté comme durant seulement 3 ans", () => {
    const implant = ARTICLES.find((a) => a.id === 217);
    expect(implant?.title).toMatch(/3 à 5 ans/);
    expect(JSON.stringify(implant)).toMatch(/Jadelle/);
  });

  it("l'oubli de pilule couvre la dernière semaine de plaquette", () => {
    expect(allText).toMatch(/7 derniers comprimés actifs/);
  });
});
