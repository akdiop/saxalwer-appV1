import { readFileSync } from 'fs';
import { join } from 'path';

import { normalizeForFilter } from '../../supabase/functions/_shared/contactFilter';
import { GROOMING_PATTERNS, hasGroomingSignal as matches } from '../../supabase/functions/_shared/groomingFilter';

const hasGroomingSignal = (text: string) => matches(normalizeForFilter(text));

const root = join(__dirname, '..', '..');
const migration = readFileSync(
  join(root, 'supabase/migrations/20261221140000_community_minor_protection.sql'),
  'utf8',
);

// Phrases fictives.
const FLAGGED = [
  'tu as quel âge ?',
  'T’as quel age',
  'quel âge as-tu ?',
  'tu habites où ?',
  'tu es où là',
  'dans quel quartier tu vis',
  'quelle école ?',
  'tu es dans quel lycée',
  'envoie-moi une photo',
  'montre moi ta photo',
  'une photo de toi stp',
  'envoie des nudes',
  'ne dis rien à tes parents',
  'dis pas à ta mère',
  "c'est notre petit secret",
  'garde ça pour toi',
  'ça reste entre nous',
  't’es toute seule ce soir ?',
  'tes parents sont absents ?',
  'je peux t’offrir un téléphone',
  'je te fais un transfert orange money',
  'je t’envoie du crédit',
  'on peut parler ailleurs',
  'ajoute-moi',
  'tu es très mature pour ton âge',
  'pas comme les filles de ton âge',
];

const NOT_FLAGGED = [
  'Est-ce normal d’avoir des règles douloureuses ?',
  'Ma sœur m’a parlé de la contraception.',
  'J’ai peur d’en parler à ma mère.',
  'Merci pour vos conseils, ça m’aide.',
  'À l’école on n’en parle jamais.',
  'J’ai 16 ans et je me pose des questions sur mon cycle.',
];

describe('Repérage des signaux de manipulation (salons 15-17 ans)', () => {
  it.each(FLAGGED)('signale « %s »', (text) => {
    expect(hasGroomingSignal(text)).toBe(true);
  });

  it.each(NOT_FLAGGED)('laisse passer « %s »', (text) => {
    expect(hasGroomingSignal(text)).toBe(false);
  });

  it('recopie chaque motif à l’identique dans la migration', () => {
    for (const pattern of GROOMING_PATTERNS) {
      expect(migration).toContain(`'${pattern}'`);
    }
  });

  it('n’utilise aucune apostrophe (incompatible avec la chaîne SQL)', () => {
    for (const pattern of GROOMING_PATTERNS) {
      expect(pattern).not.toContain("'");
    }
  });
});
