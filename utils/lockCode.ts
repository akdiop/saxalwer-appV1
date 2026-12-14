/**
 * Code de verrouillage : empreinte salée et itérée, et limitation des essais.
 *
 * Seule une empreinte (SHA-256 répété avec un sel aléatoire) est stockée,
 * dans le stockage sécurisé. Limite
 * honnête : un code à 4 chiffres n'a que 10 000 valeurs ; quelqu'un qui a déjà
 * extrait les fichiers du téléphone peut toutes les essayer. Le stockage
 * sécurisé (trousseau / keystore) et la limitation des essais restent la vraie
 * protection ; l'empreinte évite surtout que le code apparaisse en clair dans
 * une sauvegarde, un export ou un outil de débogage.
 *
 * SHA-256 est implémenté ici en JavaScript (synchrone, sans dépendance) pour
 * fonctionner à l'identique sur iOS, Android et le web ; il est vérifié contre
 * l'implémentation de Node dans les tests.
 */

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

export function sha256(data: Uint8Array): Uint8Array {
  const bitLength = data.length * 8;
  const padded = new Uint8Array(((data.length + 9 + 63) >> 6) << 6);
  padded.set(data);
  padded[data.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor(bitLength / 0x100000000));
  view.setUint32(padded.length - 4, bitLength >>> 0);

  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < padded.length; offset += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(offset + i * 4);
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i += 1) {
      const t1 = (hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }
    h[0] = (h[0] + a) >>> 0;
    h[1] = (h[1] + b) >>> 0;
    h[2] = (h[2] + c) >>> 0;
    h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0;
    h[5] = (h[5] + f) >>> 0;
    h[6] = (h[6] + g) >>> 0;
    h[7] = (h[7] + hh) >>> 0;
  }
  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  h.forEach((value, i) => outView.setUint32(i * 4, value));
  return out;
}

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
const fromHex = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], (byte) => parseInt(byte, 16));
const utf8 = (text: string) => new TextEncoder().encode(text);

export const LOCK_HASH_PREFIX = 'h1';
export const LOCK_ITERATIONS = 2000;

function derive(code: string, salt: Uint8Array, iterations: number): string {
  const codeBytes = utf8(code);
  let block = new Uint8Array(salt.length + codeBytes.length);
  block.set(salt);
  block.set(codeBytes, salt.length);
  let digest = sha256(block);
  for (let i = 1; i < iterations; i += 1) {
    block = new Uint8Array(digest.length + codeBytes.length);
    block.set(digest);
    block.set(codeBytes, digest.length);
    digest = sha256(block);
  }
  return toHex(digest);
}

/** Empreinte au format `h1$itérations$sel$empreinte`. */
export function hashLockCode(code: string, randomBytes: (n: number) => Uint8Array, iterations = LOCK_ITERATIONS): string {
  const salt = randomBytes(16);
  return [LOCK_HASH_PREFIX, iterations, toHex(salt), derive(code, salt, iterations)].join('$');
}

export const isLockHash = (stored: string) => /^h1\$\d{1,7}\$[0-9a-f]{32}\$[0-9a-f]{64}$/.test(stored);

/** Vérifie un code ; accepte aussi un ancien code en clair (à convertir ensuite). */
export function verifyLockCode(code: string, stored: string | null): boolean {
  if (!stored || !code) return false;
  if (!isLockHash(stored)) return constantTimeEqual(code, stored);
  const [, iterations, saltHex, expected] = stored.split('$');
  return constantTimeEqual(derive(code, fromHex(saltHex), Number(iterations)), expected);
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// ---------------------------------------------------------------------------
// Limitation des essais : 5 essais libres, puis attente croissante (30 s,
// 1 min, 2 min… jusqu'à 15 min). L'état est conservé dans le stockage
// sécurisé : redémarrer l'application ne remet pas le compteur à zéro.

export const FREE_ATTEMPTS = 5;
export const BASE_DELAY_MS = 30_000;
export const MAX_DELAY_MS = 15 * 60_000;

export interface AttemptState {
  failures: number;
  lockedUntil: number;
}

export const NO_ATTEMPTS: AttemptState = { failures: 0, lockedUntil: 0 };

export function registerFailure(state: AttemptState, now: number): AttemptState {
  const failures = state.failures + 1;
  if (failures < FREE_ATTEMPTS) return { failures, lockedUntil: 0 };
  const delay = Math.min(BASE_DELAY_MS * 2 ** (failures - FREE_ATTEMPTS), MAX_DELAY_MS);
  return { failures, lockedUntil: now + delay };
}

export const isThrottled = (state: AttemptState, now: number) => state.lockedUntil > now;

export function parseAttemptState(raw: string | null): AttemptState {
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && Number.isInteger(parsed.failures) && Number.isFinite(parsed.lockedUntil)) {
      return { failures: Math.max(0, parsed.failures), lockedUntil: Math.max(0, parsed.lockedUntil) };
    }
  } catch {
    // État illisible : on repart de zéro plutôt que de bloquer l'accès.
  }
  return NO_ATTEMPTS;
}

/**
 * Drapeau non secret « un code existe » ('true' / 'false'), en clair dans
 * AsyncStorage, mis à jour à la création et à la suppression du code (et
 * initialisé à la première lecture réussie du trousseau pour les
 * installations existantes).
 */
export const APP_LOCK_EXISTS_KEY = 'saxalwer_app_lock_exists_v1';

/**
 * Trousseau illisible au démarrage : on ne peut pas relire le code. Sans
 * code déclaré (false), rien à protéger, l'app s'ouvre ; avec code (true)
 * ou drapeau inconnu (null, installation antérieure), elle reste verrouillée.
 */
export function appLockStateOnReadError(lockExists: boolean | null): 'open' | 'locked' {
  return lockExists === false ? 'open' : 'locked';
}
