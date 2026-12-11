// Liste noire de contresens wolof déjà relevés (LANG-11, LANG-12, MED-02).
import * as fs from 'fs';
import * as path from 'path';
import { URGENCY_CONFIG } from '../constants/urgency';
import { SCENARIOS } from '../data/scenarios';

const read = (file: string) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

describe('contresens wolof', () => {
  it('« siiw » (connu de tous) n’est plus utilisé dans l’assistant', () => {
    // Seules les chaînes affichées comptent (les commentaires citent le mot).
    expect(read('app/chat.tsx')).not.toMatch(/['"`][^'"`\n]*siiw[^'"`\n]*['"`]/);
  });

  it('le niveau le plus grave ne dit plus « petite urgence »', () => {
    expect(URGENCY_CONFIG.urgence.labelWo).not.toMatch(/ndaw/);
    expect(URGENCY_CONFIG.urgence.descriptionWo).not.toMatch(/ndaw/);
  });

  it('la rumeur n’est plus traduite par « bàkkaar » (péché)', () => {
    expect(JSON.stringify(SCENARIOS)).not.toMatch(/bàkkaar|bu sell/);
  });
});
