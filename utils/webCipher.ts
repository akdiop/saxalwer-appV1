/**
 * Chiffrement des données sensibles stockées par le navigateur.
 *
 * Clé AES-GCM 256 bits générée sur l'appareil, NON exportable, conservée dans
 * IndexedDB : le code de la page peut l'utiliser mais personne ne peut la
 * lire ni la copier depuis le stockage. Protège contre la lecture directe du
 * stockage (outils de développement, export de profil, extension curieuse),
 * pas contre un script malveillant exécuté dans la page elle-même.
 */
export const ENCRYPTED_PREFIX = 'enc:v1:';

export interface WebCipher {
  isAvailable(): Promise<boolean>;
  isEncrypted(raw: string): boolean;
  encrypt(plain: string): Promise<string>;
  /** Renvoie null si la valeur est altérée ou si la clé a été perdue. */
  decrypt(payload: string): Promise<string | null>;
}

type KeyProvider = () => Promise<CryptoKey | null>;

const DB_NAME = 'saxalwer-keys';
const STORE_NAME = 'keys';
const KEY_ID = 'storage-v1';

const toBase64 = (bytes: Uint8Array) => {
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
};

const fromBase64 = (value: string) => Uint8Array.from(atob(value), (c) => c.charCodeAt(0));

const requestToPromise = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

/** Clé persistante dans IndexedDB (navigateur). */
export const indexedDbKeyProvider: KeyProvider = async () => {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle || typeof indexedDB === 'undefined') {
    return null;
  }
  const open = indexedDB.open(DB_NAME, 1);
  open.onupgradeneeded = () => open.result.createObjectStore(STORE_NAME);
  const db = await requestToPromise(open);
  try {
    const existing = await requestToPromise<CryptoKey | undefined>(
      db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(KEY_ID)
    );
    if (existing) {
      return existing;
    }
    const key = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
      'encrypt',
      'decrypt',
    ]);
    await requestToPromise(
      db.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).put(key, KEY_ID)
    );
    return key;
  } finally {
    db.close();
  }
};

export const createWebCipher = (keyProvider: KeyProvider = indexedDbKeyProvider): WebCipher => {
  let keyPromise: Promise<CryptoKey | null> | null = null;
  const getKey = () => {
    if (!keyPromise) {
      keyPromise = keyProvider().catch(() => null);
    }
    return keyPromise;
  };

  return {
    async isAvailable() {
      return (await getKey()) !== null;
    },
    isEncrypted(raw) {
      return raw.startsWith(ENCRYPTED_PREFIX);
    },
    async encrypt(plain) {
      const key = await getKey();
      if (!key) {
        throw new Error('Chiffrement indisponible');
      }
      const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
      const cipherText = await globalThis.crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        new TextEncoder().encode(plain)
      );
      return `${ENCRYPTED_PREFIX}${toBase64(iv)}.${toBase64(new Uint8Array(cipherText))}`;
    },
    async decrypt(payload) {
      const key = await getKey();
      if (!key || !payload.startsWith(ENCRYPTED_PREFIX)) {
        return null;
      }
      const [ivPart, dataPart] = payload.slice(ENCRYPTED_PREFIX.length).split('.');
      if (!ivPart || !dataPart) {
        return null;
      }
      try {
        const plain = await globalThis.crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: fromBase64(ivPart) },
          key,
          fromBase64(dataPart)
        );
        return new TextDecoder().decode(plain);
      } catch {
        return null;
      }
    },
  };
};
