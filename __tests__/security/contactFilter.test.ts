import { readFileSync } from 'fs';
import { join } from 'path';

import {
  CONTACT_PATTERNS,
  PHONE_DIGITS,
  PHONE_SEPARATORS,
  detectContact,
} from '../../supabase/functions/_shared/contactFilter';

const root = join(__dirname, '..', '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

// Mêmes exemples que supabase/tests/community_isolation.test.sql.
const HELD = [
  'appelle-moi au 77 123 45 67',
  'mon num +221 77 123 45 67',
  '00221771234567',
  '76.123.45.67',
  'écris au (33) 821-00-00',
  '+33 6 12 34 56 78',
  'ajoute-moi sur WhatsApp',
  "mon snap c'est awa",
  'sur insta',
  'Telegram ?',
  'tik tok',
  'awa.fictive@exemple.sn',
  'suis-moi @awa_dkr',
  'https://exemple.sn',
  'www.exemple.com',
  'va sur exemple.com',
  'on se voit demain ?',
  'Rendez-vous samedi',
  'viens chez moi',
  'donne-moi ton numéro',
  'écris-moi en privé',
];

const PUBLISHED = [
  "J'ai 25 ans et 2 enfants",
  'Mes règles durent 5 jours sur 28',
  'La pilule coûte 1500 FCFA',
  'Je signale ce message',
  "Merci pour vos conseils, ça m'aide beaucoup",
  "Le 12/10/2026 j'ai consulté",
];

describe('filtre anti-contact des salons', () => {
  it.each(HELD)('met en attente : %s', (text) => {
    expect(detectContact(text)).not.toBeNull();
  });

  it.each(PUBLISHED)('laisse publier : %s', (text) => {
    expect(detectContact(text)).toBeNull();
  });

  it('distingue les numéros de téléphone', () => {
    expect(detectContact('77 123 45 67')).toBe('phone');
    expect(detectContact('sur whatsapp')).toBe('pattern');
  });

  it('a les mêmes motifs que la migration (qui fait foi en base)', () => {
    const migration = read('supabase/migrations/20261211090000_secure_community_anonymity_and_age.sql');
    for (const source of CONTACT_PATTERNS) {
      expect(migration).toContain(`'${source}'`);
    }
    expect(migration).toContain(`'${PHONE_SEPARATORS}'`);
    expect(migration).toContain(`'${PHONE_DIGITS}'`);
    const sqlArray = migration.slice(
      migration.indexOf('community_private.contact_patterns()'),
      migration.indexOf(']::text[]')
    );
    expect((sqlArray.match(/^\s+'/gm) ?? []).length).toBe(CONTACT_PATTERNS.length);
  });
});

describe('modération sans identité d’autrice', () => {
  it('la file de modération renvoyée par la fonction ne contient aucune autrice', () => {
    const source = read('supabase/functions/community/index.ts');
    const start = source.indexOf('const getModerationQueue');
    const block = source.slice(start, source.indexOf('\n};', start));
    expect(start).toBeGreaterThan(-1);
    expect(block).not.toMatch(/author|userId|user_id|participant|display_name|pseudonym/i);
  });
});
