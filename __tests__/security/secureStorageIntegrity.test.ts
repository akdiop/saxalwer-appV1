/**
 * Intégrité du stockage sécurisé : lecture « absente » ≠ « illisible »,
 * écritures natives sérialisées et sûres en cas d'interruption, web sans
 * chiffrement qui ne supprime pas une valeur chiffrée. Données fictives.
 */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const mockSecureStoreData = new Map<string, string>();
// failSetAfter : nombre d'écritures acceptées avant de simuler une coupure.
const mockKeychain = { failReads: false, failSetAfter: null as number | null, sets: 0 };
// Petite attente asynchrone : laisse deux opérations concurrentes s'entrelacer.
const mockTick = () => new Promise((resolve) => setTimeout(resolve, 0));
jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
  getItemAsync: jest.fn(async (key: string) => {
    await mockTick();
    if (mockKeychain.failReads) throw new Error('keychain unavailable');
    return mockSecureStoreData.get(key) ?? null;
  }),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    await mockTick();
    if (mockKeychain.failSetAfter !== null && mockKeychain.sets >= mockKeychain.failSetAfter) {
      throw new Error('process killed');
    }
    mockKeychain.sets += 1;
    mockSecureStoreData.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    await mockTick();
    mockSecureStoreData.delete(key);
  }),
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { webcrypto } from 'crypto';

import { createSecureStorage, secureStorage, webBackend } from '../../utils/secureStorage';
import { ENCRYPTED_PREFIX, createWebCipher } from '../../utils/webCipher';

beforeAll(() => {
  if (!globalThis.crypto?.subtle) {
    Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
  }
});

beforeEach(async () => {
  await AsyncStorage.clear();
  mockSecureStoreData.clear();
  mockKeychain.failReads = false;
  mockKeychain.failSetAfter = null;
  mockKeychain.sets = 0;
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
});

const KEY = 'samawer_sensitive_state';
const BASE = 'saxalwer.secure.samawer_sensitive_state';
// Valeurs fictives de tailles différentes (plusieurs tranches de 600).
const fakeValue = (label: string, length: number) => JSON.stringify({ note: label.repeat(length) });
const BIG = fakeValue('a', 2500);
const SMALL = fakeValue('b', 10);
const MEDIUM = fakeValue('c', 1300);

describe('lecture : absent ou illisible', () => {
  it('distingue une clé absente', async () => {
    await expect(secureStorage.getJSONResult(KEY)).resolves.toEqual({ status: 'absent', value: null });
  });

  it("signale une erreur quand le trousseau échoue (getJSON reste compatible)", async () => {
    await secureStorage.setJSON(KEY, { note: 'fictive' });
    mockKeychain.failReads = true;
    await expect(secureStorage.getJSONResult(KEY)).resolves.toMatchObject({ status: 'error', value: null });
    await expect(secureStorage.getJSON(KEY)).resolves.toBeNull();
  });

  it('signale une erreur pour un JSON corrompu et conserve la donnée brute', async () => {
    await secureStorage.setItem(KEY, '{"journalEntries": [tronqué');
    await expect(secureStorage.getJSONResult(KEY)).resolves.toMatchObject({ status: 'error' });
    await expect(secureStorage.getItem(KEY)).resolves.toBe('{"journalEntries": [tronqué');
  });

  it('signale une erreur quand une tranche manque', async () => {
    await secureStorage.setItem(KEY, BIG);
    const chunkKey = [...mockSecureStoreData.keys()].find((k) => k.includes('.__chunk__.'));
    mockSecureStoreData.delete(chunkKey as string);
    await expect(secureStorage.getItemResult(KEY)).resolves.toMatchObject({ status: 'error' });
  });

  it('signale une erreur quand le manifeste est corrompu', async () => {
    await secureStorage.setItem(KEY, BIG);
    mockSecureStoreData.set(`${BASE}.__manifest__`, '{oops');
    await expect(secureStorage.getItemResult(KEY)).resolves.toMatchObject({ status: 'error' });
  });
});

describe('écriture native par tranches', () => {
  it('deux setItem concurrents de tailles différentes : la dernière valeur, entière', async () => {
    const first = secureStorage.setItem(KEY, BIG);
    // Laisse la première écriture commencer avant la seconde.
    await mockTick();
    await mockTick();
    const second = secureStorage.setItem(KEY, SMALL);
    await Promise.all([first, second]);
    await expect(secureStorage.getItem(KEY)).resolves.toBe(SMALL);
    // Aucune tranche orpheline de la grande valeur.
    const chunkKeys = [...mockSecureStoreData.keys()].filter((k) => k.includes('.__chunk__.'));
    expect(chunkKeys).toHaveLength(1);
  });

  it('rafale de setItem (streaming) : la lecture renvoie la dernière valeur', async () => {
    const writes = [BIG, MEDIUM, SMALL, MEDIUM, BIG, SMALL].map((value) => secureStorage.setItem(KEY, value));
    const read = secureStorage.getItem(KEY);
    await Promise.all(writes);
    await expect(read).resolves.toBe(SMALL);
  });

  it("interruption entre deux tranches : l'ancienne valeur reste lisible", async () => {
    await secureStorage.setItem(KEY, MEDIUM);
    mockKeychain.sets = 0;
    mockKeychain.failSetAfter = 2; // coupure après 2 tranches sur 5
    await expect(secureStorage.setItem(KEY, BIG)).rejects.toThrow('process killed');
    mockKeychain.failSetAfter = null;
    await expect(secureStorage.getItem(KEY)).resolves.toBe(MEDIUM);
    // L'écriture suivante réussit et nettoie les restes.
    await secureStorage.setItem(KEY, SMALL);
    await expect(secureStorage.getItem(KEY)).resolves.toBe(SMALL);
    expect([...mockSecureStoreData.keys()].filter((k) => k.includes('.__chunk__.'))).toHaveLength(1);
  });

  it("relit l'ancien format (manifeste v1 et valeur courte), puis le remplace", async () => {
    const chunks = [MEDIUM.slice(0, 600), MEDIUM.slice(600, 1200), MEDIUM.slice(1200)];
    chunks.forEach((chunk, index) => mockSecureStoreData.set(`${BASE}.__chunk__.${index}`, chunk));
    mockSecureStoreData.set(`${BASE}.__manifest__`, JSON.stringify({ version: 1, chunks: 3 }));
    await expect(secureStorage.getItem(KEY)).resolves.toBe(MEDIUM);

    // Interruption pendant la réécriture : l'ancienne valeur v1 reste lisible.
    mockKeychain.sets = 0;
    mockKeychain.failSetAfter = 1;
    await expect(secureStorage.setItem(KEY, BIG)).rejects.toThrow();
    mockKeychain.failSetAfter = null;
    await expect(secureStorage.getItem(KEY)).resolves.toBe(MEDIUM);

    await secureStorage.setItem(KEY, BIG);
    await expect(secureStorage.getItem(KEY)).resolves.toBe(BIG);
    expect(mockSecureStoreData.has(`${BASE}.__chunk__.0`)).toBe(false);

    mockSecureStoreData.clear();
    mockSecureStoreData.set(BASE, SMALL);
    await expect(secureStorage.getItem(KEY)).resolves.toBe(SMALL);
  });

  it('removeItem efface toutes les tranches', async () => {
    await secureStorage.setItem(KEY, BIG);
    await secureStorage.setItem(KEY, MEDIUM);
    await secureStorage.removeItem(KEY);
    expect(mockSecureStoreData.size).toBe(0);
    await expect(secureStorage.getItemResult(KEY)).resolves.toEqual({ status: 'absent', value: null });
  });
});

const memoryKeyProvider = () => {
  let key: CryptoKey | null = null;
  return async () => {
    if (!key) {
      key = (await globalThis.crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
        'encrypt',
        'decrypt',
      ])) as CryptoKey;
    }
    return key;
  };
};

describe('web sans chiffrement', () => {
  it('conserve une valeur chiffrée existante', async () => {
    const working = createSecureStorage(webBackend(AsyncStorage, createWebCipher(memoryKeyProvider())));
    await working.setItem(KEY, SMALL);
    const encrypted = (await AsyncStorage.getItem(KEY)) ?? '';
    expect(encrypted.startsWith(ENCRYPTED_PREFIX)).toBe(true);

    const broken = createSecureStorage(webBackend(AsyncStorage, createWebCipher(async () => null)));
    await broken.setItem(KEY, MEDIUM);
    expect(await AsyncStorage.getItem(KEY)).toBe(encrypted);
    // Valeur de la session gardée en mémoire.
    await expect(broken.getItem(KEY)).resolves.toBe(MEDIUM);
  });

  it('signale comme illisible une valeur chiffrée sans clé, sans la supprimer', async () => {
    const working = createSecureStorage(webBackend(AsyncStorage, createWebCipher(memoryKeyProvider())));
    await working.setItem(KEY, SMALL);
    const encrypted = await AsyncStorage.getItem(KEY);

    const broken = createSecureStorage(webBackend(AsyncStorage, createWebCipher(async () => null)));
    await expect(broken.getItemResult(KEY)).resolves.toMatchObject({ status: 'error' });
    expect(await AsyncStorage.getItem(KEY)).toBe(encrypted);
  });
});
