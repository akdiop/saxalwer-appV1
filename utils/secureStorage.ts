import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { createWebCipher, type WebCipher } from './webCipher';

// Keep chunks well below SecureStore's 2048-byte limit, even for multi-byte characters.
const CHUNK_SIZE = 600;
const SECURE_KEY_PREFIX = 'saxalwer.secure';
const MANIFEST_SUFFIX = '.__manifest__';
const CHUNK_SUFFIX = '.__chunk__.';

// Deux emplacements de tranches utilisés en alternance : la nouvelle valeur
// est entièrement écrite dans l'emplacement libre avant que le manifeste ne
// bascule vers lui. Une écriture interrompue laisse l'ancienne valeur lisible.
type ChunkSlot = 'a' | 'b';

type SecureManifest =
	// Ancien format : tranches `.__chunk__.<i>`, réécrites sur place.
	| { version: 1; chunks: number }
	| { version: 2; chunks: number; slot: ChunkSlot };

/** Valeur présente mais illisible (tranche manquante, manifeste corrompu…). */
export class SecureReadError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'SecureReadError';
	}
}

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
const getLegacyChunkKey = (key: string, index: number) => `${getSecureBaseKey(key)}${CHUNK_SUFFIX}${index}`;
const getSlotChunkKey = (key: string, slot: ChunkSlot, index: number) =>
	`${getSecureBaseKey(key)}${CHUNK_SUFFIX}${slot}.${index}`;
const getChunkKey = (key: string, manifest: SecureManifest, index: number) =>
	manifest.version === 2 ? getSlotChunkKey(key, manifest.slot, index) : getLegacyChunkKey(key, index);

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

const parseManifest = (raw: string): SecureManifest | null => {
	try {
		const parsed = JSON.parse(raw) as { version?: unknown; chunks?: unknown; slot?: unknown };
		const chunks = parsed.chunks;

		if (typeof chunks !== 'number' || !Number.isInteger(chunks) || chunks <= 0) {
			return null;
		}

		if (parsed.version === 1) {
			return { version: 1, chunks };
		}

		if (parsed.version === 2 && (parsed.slot === 'a' || parsed.slot === 'b')) {
			return { version: 2, chunks, slot: parsed.slot };
		}
	} catch {
		// Manifeste corrompu : traité par l'appelant.
	}

	return null;
};

/**
 * null : pas de manifeste (valeur courte ou absente).
 * Lève SecureReadError si un manifeste existe mais n'est pas exploitable :
 * on ne doit surtout pas en conclure que la valeur est absente.
 */
const readManifest = async (key: string): Promise<SecureManifest | null> => {
	const raw = await SecureStore.getItemAsync(getManifestKey(key), SECURE_STORE_OPTIONS);

	if (raw == null) {
		return null;
	}

	const manifest = parseManifest(raw);

	if (!manifest) {
		throw new SecureReadError(`Corrupted manifest for secure item "${key}"`);
	}

	return manifest;
};

const readManifestForCleanup = async (key: string) => {
	try {
		return await readManifest(key);
	} catch {
		return null;
	}
};

const deleteChunks = async (key: string, manifest: SecureManifest) => {
	for (let index = 0; index < manifest.chunks; index += 1) {
		await SecureStore.deleteItemAsync(getChunkKey(key, manifest, index), SECURE_STORE_OPTIONS);
	}
};

// Vide un emplacement, y compris les restes d'une écriture interrompue dont
// on ignore le nombre de tranches (s'arrête à la première tranche absente).
const purgeSlot = async (key: string, slot: ChunkSlot) => {
	for (let index = 0; ; index += 1) {
		const chunkKey = getSlotChunkKey(key, slot, index);
		const existing = await SecureStore.getItemAsync(chunkKey, SECURE_STORE_OPTIONS);

		if (existing == null) {
			return;
		}

		await SecureStore.deleteItemAsync(chunkKey, SECURE_STORE_OPTIONS);
	}
};

const removeNativeSecureItem = async (key: string) => {
	const manifest = await readManifestForCleanup(key);

	await SecureStore.deleteItemAsync(getSecureBaseKey(key), SECURE_STORE_OPTIONS);
	await SecureStore.deleteItemAsync(getManifestKey(key), SECURE_STORE_OPTIONS);

	if (manifest) {
		await deleteChunks(key, manifest);
	}

	await purgeSlot(key, 'a');
	await purgeSlot(key, 'b');
};

const getNativeSecureItem = async (key: string) => {
	const manifest = await readManifest(key);

	if (!manifest) {
		return SecureStore.getItemAsync(getSecureBaseKey(key), SECURE_STORE_OPTIONS);
	}

	const chunks: string[] = [];

	for (let index = 0; index < manifest.chunks; index += 1) {
		const chunk = await SecureStore.getItemAsync(getChunkKey(key, manifest, index), SECURE_STORE_OPTIONS);

		if (chunk == null) {
			throw new SecureReadError(`Missing chunk ${index} for secure item "${key}"`);
		}

		chunks.push(chunk);
	}

	return chunks.join('');
};

/**
 * Écriture sûre en cas d'interruption :
 * 1. tranches écrites dans l'emplacement libre (l'ancien reste intact) ;
 * 2. bascule du manifeste (une seule écriture) ;
 * 3. suppression de l'ancienne valeur.
 * Les appels sont sérialisés par clé dans createSecureStorage.
 */
const setNativeSecureItem = async (key: string, value: string) => {
	const previousManifest = await readManifestForCleanup(key);
	const slot: ChunkSlot = previousManifest?.version === 2 && previousManifest.slot === 'a' ? 'b' : 'a';
	const chunks = splitIntoChunks(value);

	await purgeSlot(key, slot);

	for (let index = 0; index < chunks.length; index += 1) {
		await SecureStore.setItemAsync(getSlotChunkKey(key, slot, index), chunks[index], SECURE_STORE_OPTIONS);
	}

	await SecureStore.setItemAsync(
		getManifestKey(key),
		JSON.stringify({ version: 2, chunks: chunks.length, slot } satisfies SecureManifest),
		SECURE_STORE_OPTIONS
	);

	// Nettoyage : ancienne valeur courte (sans manifeste) et anciennes tranches.
	await SecureStore.deleteItemAsync(getSecureBaseKey(key), SECURE_STORE_OPTIONS);

	if (previousManifest) {
		await deleteChunks(key, previousManifest);
	}
};

// Les backends lèvent une erreur quand une valeur existe mais ne peut pas
// être lue : createSecureStorage distingue ainsi « absent » d'« illisible ».
const nativeBackend = (plain: KeyValue): KeyValue => ({
	async getItem(key) {
		const secureValue = await getNativeSecureItem(key);
		if (secureValue != null) {
			return secureValue;
		}
		// Ancienne installation : la valeur est encore dans AsyncStorage en
		// clair. On la migre vers le trousseau puis on supprime l'original
		// (seulement si la copie chiffrée a réussi).
		const legacyValue = await plain.getItem(key);
		if (legacyValue == null) {
			return null;
		}
		try {
			await setNativeSecureItem(key, legacyValue);
			await plain.removeItem(key);
		} catch (error) {
			console.error(`Failed to migrate secure item "${key}"`, error);
		}
		return legacyValue;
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
				const decrypted = await cipher.decrypt(raw);
				if (decrypted == null) {
					// Clé perdue ou valeur altérée : illisible, pas absente.
					throw new SecureReadError(`Unable to decrypt secure item "${key}"`);
				}
				return decrypted;
			}
			// Valeur héritée écrite en clair : on la chiffre sur place.
			try {
				if (await cipher.isAvailable()) {
					await plain.setItem(key, await cipher.encrypt(raw));
				}
			} catch (error) {
				console.error(`Failed to encrypt legacy item "${key}"`, error);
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
			// Une ancienne valeur en clair ne doit pas rester sur le disque, mais une
			// valeur déjà chiffrée est conservée : elle redeviendra lisible quand le
			// chiffrement sera de nouveau disponible (session suivante).
			const existing = await plain.getItem(key);
			if (existing != null && !cipher.isEncrypted(existing)) {
				await plain.removeItem(key);
			}
		},
		async removeItem(key) {
			memory.delete(key);
			await plain.removeItem(key);
		},
	};
};

/** Résultat de lecture : « absent » (jamais écrit) ≠ « error » (illisible). */
export type SecureReadResult<T> =
	| { status: 'ok'; value: T }
	| { status: 'absent'; value: null }
	| { status: 'error'; value: null; error: unknown };

export const createSecureStorage = (backend: KeyValue) => {
	// File par clé : lectures et écritures d'une même clé s'exécutent l'une
	// après l'autre (le chat écrit à chaque fragment reçu en streaming).
	const queues = new Map<string, Promise<unknown>>();
	// Dernière modification demandée par clé : une écriture déjà remplacée par
	// une plus récente encore en attente est sautée.
	const latestWrite = new Map<string, number>();
	let writeCounter = 0;

	const enqueue = <T>(key: string, task: () => Promise<T>): Promise<T> => {
		const previous = queues.get(key) ?? Promise.resolve();
		const run = previous.then(task, task);
		const tail = run.then(
			() => undefined,
			() => undefined
		);
		queues.set(key, tail);
		void tail.then(() => {
			if (queues.get(key) === tail) {
				queues.delete(key);
			}
		});
		return run;
	};

	const markWrite = (key: string) => {
		writeCounter += 1;
		latestWrite.set(key, writeCounter);
		return writeCounter;
	};

	const getItemResult = (key: string): Promise<SecureReadResult<string>> =>
		enqueue(key, async () => {
			try {
				const raw = await backend.getItem(key);
				return raw == null ? { status: 'absent', value: null } : { status: 'ok', value: raw };
			} catch (error) {
				console.error(`Failed to read secure item "${key}"`, error);
				return { status: 'error', value: null, error };
			}
		});

	const storage = {
		getItemResult,
		/** Compatibilité : null si absent OU illisible. */
		getItem: async (key: string) => (await getItemResult(key)).value,
		setItem: (key: string, value: string) => {
			const ticket = markWrite(key);
			return enqueue(key, async () => {
				if (latestWrite.get(key) !== ticket) {
					return;
				}
				await backend.setItem(key, value);
			});
		},
		removeItem: (key: string) => {
			markWrite(key);
			return enqueue(key, () => backend.removeItem(key));
		},
		async getJSONResult<T>(key: string): Promise<SecureReadResult<T>> {
			const result = await getItemResult(key);

			if (result.status !== 'ok') {
				return result;
			}

			try {
				return { status: 'ok', value: JSON.parse(result.value) as T };
			} catch (error) {
				console.error(`Failed to parse secure JSON item "${key}"`, error);
				return { status: 'error', value: null, error };
			}
		},
		/** Compatibilité : null si absent OU illisible. */
		async getJSON<T>(key: string): Promise<T | null> {
			return (await storage.getJSONResult<T>(key)).value;
		},
		async setJSON(key: string, value: unknown) {
			await storage.setItem(key, JSON.stringify(value));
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
