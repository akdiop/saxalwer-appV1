import { createHash, randomBytes } from 'crypto';
import {
  BASE_DELAY_MS,
  FREE_ATTEMPTS,
  MAX_DELAY_MS,
  NO_ATTEMPTS,
  hashLockCode,
  isLockHash,
  isThrottled,
  parseAttemptState,
  registerFailure,
  sha256,
  verifyLockCode,
} from '../../utils/lockCode';

const rand = (n: number) => new Uint8Array(randomBytes(n));

describe('SHA-256', () => {
  it('correspond à l’implémentation de Node', () => {
    for (const input of ['', 'abc', '1234', 'é'.repeat(100), 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'x'.repeat(1000)]) {
      const bytes = new TextEncoder().encode(input);
      expect(Buffer.from(sha256(bytes)).toString('hex')).toBe(createHash('sha256').update(bytes).digest('hex'));
    }
  });
});

describe('empreinte du code', () => {
  it('ne contient jamais le code et change à chaque enregistrement (sel)', () => {
    const a = hashLockCode('2580', rand);
    const b = hashLockCode('2580', rand);
    expect(isLockHash(a)).toBe(true);
    expect(a).not.toContain('2580');
    expect(a).not.toBe(b);
  });

  it('vérifie le bon code et refuse les autres', () => {
    const stored = hashLockCode('2580', rand, 50);
    expect(verifyLockCode('2580', stored)).toBe(true);
    expect(verifyLockCode('2581', stored)).toBe(false);
    expect(verifyLockCode('', stored)).toBe(false);
    expect(verifyLockCode('2580', null)).toBe(false);
  });

  it('accepte encore un ancien code en clair, pour le convertir', () => {
    expect(verifyLockCode('1234', '1234')).toBe(true);
    expect(verifyLockCode('1235', '1234')).toBe(false);
  });

  it('reste rapide avec le nombre d’itérations par défaut', () => {
    const start = Date.now();
    const stored = hashLockCode('2580', rand);
    verifyLockCode('2580', stored);
    expect(Date.now() - start).toBeLessThan(3000);
  });
});

describe('limitation des essais', () => {
  it('laisse 5 essais, puis impose une attente croissante plafonnée', () => {
    let state = NO_ATTEMPTS;
    const now = 1_000_000;
    for (let i = 1; i < FREE_ATTEMPTS; i += 1) {
      state = registerFailure(state, now);
      expect(isThrottled(state, now)).toBe(false);
    }
    state = registerFailure(state, now);
    expect(state.lockedUntil - now).toBe(BASE_DELAY_MS);
    state = registerFailure(state, now);
    expect(state.lockedUntil - now).toBe(2 * BASE_DELAY_MS);
    for (let i = 0; i < 20; i += 1) state = registerFailure(state, now);
    expect(state.lockedUntil - now).toBe(MAX_DELAY_MS);
    expect(isThrottled(state, now + MAX_DELAY_MS + 1)).toBe(false);
  });

  it('relit un état stocké, et repart de zéro s’il est illisible', () => {
    expect(parseAttemptState(JSON.stringify({ failures: 6, lockedUntil: 42 }))).toEqual({ failures: 6, lockedUntil: 42 });
    expect(parseAttemptState('{oops')).toEqual(NO_ATTEMPTS);
    expect(parseAttemptState(null)).toEqual(NO_ATTEMPTS);
  });
});
