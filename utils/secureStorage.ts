import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { createWebCipher, type WebCipher } from './webCipher';

// Keep chunks well below SecureStore's 2048-byte limit, even for multi-byte characters.
const CHUNK_SIZE = 600;
const SECURE_KEY_PREFIX = 'saxalwer.secure';
const MANIFEST_SUFFIX = '.__manifest__';
const CHUNK_SUFFIX = '.__chunk__.';

type SecureManifest = {
	version: 1;
	chunks: number;
};

const SECURE_STORE_OPTIONS: SecureStore.SecureStoreOptions = {
	keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

type KeyValue = {
	getItem(key: string): Promise<string | null>;
	setItem(key: string, value: string): Promise<void>;
	removeItem(key: string): Promise<void>;
};

const sanitizeKey = (key: string) =>
	key.replace(/[^A-Za-z0-9._-]/g, (character) => {
		const codePoint = character.codePointAt(0)?.toString(16) ?? '0';
		return `_x${codePoint}_`;
	});

const getSecureBaseKey = (key: string) => `${SECURE_KEY_PREFIX}.${sanitizeKey(key)}`;
const getManifestKey = (key: string) => `${getSecureBaseKey(key)}${MANIFEST_SUFFIX}`;
const getChunkKey = (key: string, index: number) => `${getSecureBaseKey(key)}${CHUNK_SUFFIX}${index}`;

const splitIntoChunks = (value: string) => {
	if (value.length <= CHUNK_SIZE) {
		return [value];
	}

	const chunks: string[] = [];

	for (let start = 0; start < value.length; start += CHUNK_SIZE) {
		chunks.push(value.slice(start, start + CHUNK_SIZE));
	}

	return chunks;
};

const readManifest = async (key: string): Promise<SecureManifest | null> => {
	const raw = await SecureStore.getItemAsync(getManifestKey(key), SECURE_STORE_OPTIONS);

	if (!raw) {
		return null;
	}

	try {
		const parsed = JSON.parse(raw) as Partial<SecureManifest>;

		if (parsed.version === 1 && typeof parsed.chunks === 'number' && parsed.chunks > 0) {
			return { version: 1, chunks: parsed.chunks };
		}
	} catch {
		// Ignore corrupted metadata and fall back to legacy reads below.
	}

	return null;
};

const removeNativeSecureItem = async (key: string) => {
	const manifest = await readManifest(key);

	await SecureStore.deleteItemAsync(getSecureBaseKey(key), SECURE_STORE_OPTIONS);
	await SecureStore.deleteItemAsync(getManifestKey(key), SECURE_STORE_OPTIONS);

	if (!manifest) {
		return;
	}

	for (let index = 0; index < manifest.chunks; index += 1) {
		await SecureStore.deleteItemAsync(getChunkKey(key, index), SECURE_STORE_OPTIONS);
	}
};

const getNativeSecureItem = async (key: string) => {
	const manifest = await readManifest(key);

	if (!manifest) {
		return SecureStore.getItemAsync(getSecureBaseKey(key), SECURE_STORE_OPTIONS);
	}

	const chunks: string[] = [];

	for (let index = 0; index < manifest.chunks; index += 1) {
		const chunk = await SecureStore.getItemAsync(getChunkKey(key, index), SECURE_STORE_OPTIONS);

		if (chunk == null) {
			return null;
		}

		chunks.push(chunk);
	}

	return chunks.join('');
};

const setNativeSecureItem = async (key: string, value: string) => {
	const previousManifest = await readManifest(key);
	const chunks = splitIntoChunks(value);

	if (chunks.length === 1) {
		await SecureStore.setItemAsync(getSecureBaseKey(key), value, SECURE_STORE_OPTIONS);
		await SecureStore.deleteItemAsync(getManifestKey(key), SECURE_STORE_OPTIONS);

		if (previousManifest) {
			for (let index = 0; index < previousManifest.chunks; index += 1) {
				await SecureStore.deleteItemAsync(getChunkKey(key, index), SECURE_STORE_OPTIONS);
			}
		}
	} else {
		for (let index = 0; index < chunks.length; index += 1) {
			await SecureStore.setItemAsync(getChunkKey(key, index), chunks[index], SECURE_STORE_OPTIONS);
		}

		await SecureStore.setItemAsync(
			getManifestKey(key),
			JSON.stringify({ version: 1, chunks: chunks.length } satisfies SecureManifest),
			SECURE_STORE_OPTIONS
		);
		await SecureStore.deleteItemAsync(getSecureBaseKey(key), SECURE_STORE_OPTIONS);

		if (previousManifest && previousManifest.chunks > chunks.length) {
			for (let index = chunks.length; index < previousManifest.chunks; index += 1) {
				await SecureStore.deleteItemAsync(getChunkKey(key, index), SECURE_STORE_OPTIONS);
			}
		}
	}
};

const nativeBackend = (plain: KeyValue): KeyValue => ({
	async getItem(key) {
		try {
			const secureValue = await getNativeSecureItem(key);
			if (secureValue != null) {
				return secureValue;
			}
			// Ancienne installation : la valeur est encore dans AsyncStorage en
			// clair. On la migre vers le trousseau puis on supprime l'original.
			const legacyValue = await plain.getItem(key);
			if (legacyValue == null) {
				return null;
			}
			await setNativeSecureItem(key, legacyValue);
			await plain.removeItem(key);
			return legacyValue;
		} catch (error) {
			console.error(`Failed to read secure item "${key}"`, error);
			return null;
		}
	},
	async setItem(key, value) {
		// Pas de repli en clair : si le trousseau échoue, l'écriture échoue.
		await setNativeSecureItem(key, value);
		await plain.removeItem(key);
	},
	async removeItem(key) {
		try {
			await removeNativeSecureItem(key);
		} finally {
			await plain.removeItem(key);
		}
	},
});

/**
 * Web : les valeurs sont chiffrées (AES-GCM, clé non exportable conservée
 * dans IndexedDB) avant d'être écrites dans le stockage du navigateur.
 * Si le chiffrement est indisponible, les données restent en mémoire pour la
 * session au lieu d'être écrites en clair.
 */
export const webBackend = (plain: KeyValue, cipher: WebCipher): KeyValue => {
	const memory = new Map<string, string>();
	let warned = false;
	const warnOnce = () => {
		if (!warned) {
			warned = true;
			console.warn('Chiffrement indisponible : données sensibles conservées en mémoire seulement.');
		}
	};

	return {
		async getItem(key) {
			if (memory.has(key)) {
				return memory.get(key) ?? null;
			}
			const raw = await plain.getItem(key);
			if (raw == null) {
				return null;
			}
			if (cipher.isEncrypted(raw)) {
				return cipher.decrypt(raw);
			}
			// Valeur héritée écrite en clair : on la chiffre sur place.
			if (await cipher.isAvailable()) {
				await plain.setItem(key, await cipher.encrypt(raw));
			}
			return raw;
		},
		async setItem(key, value) {
			if (await cipher.isAvailable()) {
				memory.delete(key);
				await plain.setItem(key, await cipher.encrypt(value));
				return;
			}
			warnOnce();
			memory.set(key, value);
			await plain.removeItem(key);
		},
		async removeItem(key) {
			memory.delete(key);
			await plain.removeItem(key);
		},
	};
};

export const createSecureStorage = (backend: KeyValue) => {
	const storage = {
		getItem: (key: string) => backend.getItem(key),
		setItem: (key: string, value: string) => backend.setItem(key, value),
		removeItem: (key: string) => backend.removeItem(key),
		async getJSON<T>(key: string): Promise<T | null> {
			const raw = await backend.getItem(key);

			if (!raw) {
				return null;
			}

			try {
				return JSON.parse(raw) as T;
			} catch (error) {
				console.error(`Failed to parse secure JSON item "${key}"`, error);
				return null;
			}
		},
		async setJSON(key: string, value: unknown) {
			await backend.setItem(key, JSON.stringify(value));
		},
	};
	return storage;
};

const isNativeSecureStorage = Platform.OS === 'ios' || Platform.OS === 'android';

export const secureStorage = createSecureStorage(
	isNativeSecureStorage ? nativeBackend(AsyncStorage) : webBackend(AsyncStorage, createWebCipher())
);

// Adaptateur de session Supabase : un échec d'écriture ne doit pas casser la
// connexion anonyme (la session ne sera simplement pas conservée).
export const secureStorageAdapter = {
	getItem: (key: string) => secureStorage.getItem(key),
	setItem: (key: string, value: string) =>
		secureStorage.setItem(key, value).catch((error) => {
			console.warn('Session non conservée', error instanceof Error ? error.message : error);
		}),
	removeItem: (key: string) => secureStorage.removeItem(key).catch(() => undefined),
};
