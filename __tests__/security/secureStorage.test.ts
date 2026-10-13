jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const mockSecureStoreData = new Map<string, string>();
const mockKeychain = { fails: false };
jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
  getItemAsync: jest.fn(async (key: string) => {
    if (mockKeychain.fails) throw new Error('keychain unavailable');
    return mockSecureStoreData.get(key) ?? null;
  }),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    if (mockKeychain.fails) throw new Error('keychain unavailable');
    mockSecureStoreData.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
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
  jest.clearAllMocks();
  mockSecureStoreData.clear();
  mockKeychain.fails = false;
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

const SECRET = JSON.stringify({ journal: 'règles douloureuses depuis 3 jours', healthConditions: ['vih'] });

describe('web : chiffrement des données sensibles', () => {
  it("ne laisse jamais la valeur en clair dans le stockage du navigateur", async () => {
    const storage = createSecureStorage(webBackend(AsyncStorage, createWebCipher(memoryKeyProvider())));
    await storage.setItem('samawer_sensitive_state', SECRET);
    const raw = (await AsyncStorage.getItem('samawer_sensitive_state')) ?? '';
    expect(raw.startsWith(ENCRYPTED_PREFIX)).toBe(true);
    expect(raw).not.toContain('douloureuses');
    expect(raw).not.toContain('vih');
    await expect(storage.getItem('samawer_sensitive_state')).resolves.toBe(SECRET);
  });

  it('chiffre deux fois la même valeur différemment (vecteur aléatoire)', async () => {
    const cipher = createWebCipher(memoryKeyProvider());
    const [a, b] = await Promise.all([cipher.encrypt('x'), cipher.encrypt('x')]);
    expect(a).not.toBe(b);
  });

  it('migre une valeur héritée écrite en clair', async () => {
    await AsyncStorage.setItem('saxalwer_chat_history', SECRET);
    const storage = createSecureStorage(webBackend(AsyncStorage, createWebCipher(memoryKeyProvider())));
    await expect(storage.getItem('saxalwer_chat_history')).resolves.toBe(SECRET);
    const raw = (await AsyncStorage.getItem('saxalwer_chat_history')) ?? '';
    expect(raw.startsWith(ENCRYPTED_PREFIX)).toBe(true);
  });

  it('refuse une valeur altérée ou chiffrée avec une autre clé', async () => {
    const storage = createSecureStorage(webBackend(AsyncStorage, createWebCipher(memoryKeyProvider())));
    await storage.setItem('k', SECRET);
    const raw = (await AsyncStorage.getItem('k')) ?? '';
    await AsyncStorage.setItem('k', raw.slice(0, -4) + 'AAAA');
    await expect(storage.getItem('k')).resolves.toBeNull();

    const other = createWebCipher(memoryKeyProvider());
    await AsyncStorage.setItem('k2', await other.encrypt(SECRET));
    await expect(storage.getItem('k2')).resolves.toBeNull();
  });

  it("garde les données en mémoire seulement si le chiffrement est indisponible", async () => {
    const storage = createSecureStorage(webBackend(AsyncStorage, createWebCipher(async () => null)));
    await storage.setItem('k', SECRET);
    expect(await AsyncStorage.getItem('k')).toBeNull();
    await expect(storage.getItem('k')).resolves.toBe(SECRET);
  });
});

describe('mobile : trousseau sécurisé sans repli en clair', () => {
  it('stocke dans le trousseau et pas dans AsyncStorage', async () => {
    await secureStorage.setItem('samawer_sensitive_state', SECRET);
    expect(await AsyncStorage.getItem('samawer_sensitive_state')).toBeNull();
    await expect(secureStorage.getItem('samawer_sensitive_state')).resolves.toBe(SECRET);
  });

  it("échoue au lieu d'écrire en clair quand le trousseau est indisponible", async () => {
    mockKeychain.fails = true;
    await expect(secureStorage.setItem('samawer_sensitive_state', SECRET)).rejects.toThrow();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    expect(await AsyncStorage.getItem('samawer_sensitive_state')).toBeNull();
  });

  it('migre une ancienne valeur en clair vers le trousseau puis la supprime', async () => {
    await AsyncStorage.setItem('saxalwer_saved_questions', SECRET);
    await expect(secureStorage.getItem('saxalwer_saved_questions')).resolves.toBe(SECRET);
    expect(await AsyncStorage.getItem('saxalwer_saved_questions')).toBeNull();
    await expect(secureStorage.getItem('saxalwer_saved_questions')).resolves.toBe(SECRET);
  });
});
