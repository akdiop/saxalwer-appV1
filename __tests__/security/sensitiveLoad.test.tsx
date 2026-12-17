/**
 * Chargement de l'état (AppProvider) : la tranche sensible chiffrée n'est
 * jamais réécrite tant qu'elle n'a pas été lue ou confirmée absente, et un
 * code de verrouillage illisible garde l'app verrouillée. Données fictives.
 */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const mockSecureStoreData = new Map<string, string>();
// Lecture du trousseau en échec pour les clés dont le nom contient ce texte.
const mockKeychain = { failReadsFor: null as string | null, failReadsLeft: Infinity };
jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
  getItemAsync: jest.fn(async (key: string) => {
    if (mockKeychain.failReadsFor && key.includes(mockKeychain.failReadsFor) && mockKeychain.failReadsLeft > 0) {
      mockKeychain.failReadsLeft -= 1;
      throw new Error('keychain unavailable');
    }
    return mockSecureStoreData.get(key) ?? null;
  }),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockSecureStoreData.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockSecureStoreData.delete(key);
  }),
}));

jest.mock('@/lib/datalab', () => ({
  clearAllConsents: jest.fn(async () => undefined),
  endOnboardingAttempt: jest.fn(),
  purgeDataLab: jest.fn(async () => undefined),
  setDataLabLanguage: jest.fn(),
  trackEvent: jest.fn(),
}));
jest.mock('@/lib/supabase', () => ({ deleteMyAccount: jest.fn(async () => undefined) }));
jest.mock('@/utils/consentRecord', () => ({ clearConsentRecord: jest.fn(async () => undefined) }));
jest.mock('@/utils/pushNotifications', () => ({
  clearAllNotifications: jest.fn(async () => undefined),
  scheduleAllNotifications: jest.fn(async () => undefined),
}));
jest.mock('@/utils/usagePing', () => ({ clearUsageData: jest.fn(async () => undefined) }));
jest.mock('@/utils/voiceNotes', () => ({ deleteAllVoiceNotes: jest.fn() }));
jest.mock('@/utils/confirm', () => ({ notify: jest.fn() }));

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import React from 'react';

import { AppProvider, useApp, type AppContextType } from '../../context/appcontext';
import { notify } from '../../utils/confirm';
import { hashLockCode } from '../../utils/lockCode';
import { secureStorage } from '../../utils/secureStorage';

// react-test-renderer est fourni par jest-expo, sans déclarations de types.
type Renderer = { unmount(): void };
const { act, create } = require('react-test-renderer') as {
  act: { (callback: () => Promise<unknown>): Promise<void>; (callback: () => void): void };
  create(element: React.ReactElement): Renderer;
};

const SENSITIVE_KEY = 'samawer_sensitive_state';
const STATE_KEY = 'samawer_state';
const LOCK_KEY = 'saxalwer_app_lock_code';
const LOCK_FLAG_KEY = 'saxalwer_app_lock_exists_v1';

// Journal fictif.
const FAKE_SLICE = {
  journalEntries: [{ id: 'fictif-1', date: '2026-01-02', mood: 'calme', content: 'Note de test fictive', tags: [], photos: [] }],
  userProfile: { name: 'Awa Test' },
};

let ctx: AppContextType | null = null;
const Probe = () => {
  ctx = useApp();
  return null;
};

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

const renderApp = async () => {
  let renderer: Renderer | null = null;
  await act(async () => {
    renderer = create(
      <AppProvider>
        <Probe />
      </AppProvider>
    );
  });
  // Attend la fin du chargement (y compris le nouvel essai de 500 ms).
  for (let i = 0; i < 100 && !(ctx?.isLoaded && ctx.appLockReady); i += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
  }
  await act(flush);
  return renderer as unknown as Renderer;
};

const sensitiveWrites = () =>
  (SecureStore.setItemAsync as jest.Mock).mock.calls.filter(([key]: [string]) => key.includes(SENSITIVE_KEY));

beforeEach(async () => {
  await AsyncStorage.clear();
  mockSecureStoreData.clear();
  mockKeychain.failReadsFor = null;
  mockKeychain.failReadsLeft = Infinity;
  ctx = null;
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
  // Pas d'appel réseau réel (sonde de connexion de l'AppProvider).
  jest.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(null, { status: 204 }));
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('tranche sensible au chargement', () => {
  it("lecture en échec : aucune écriture de la tranche sensible, données conservées, utilisatrice prévenue", async () => {
    await secureStorage.setJSON(SENSITIVE_KEY, FAKE_SLICE);
    const before = new Map(mockSecureStoreData);
    jest.clearAllMocks();
    mockKeychain.failReadsFor = SENSITIVE_KEY;

    const renderer = await renderApp();
    expect(ctx?.isLoaded).toBe(true);
    // Une modification pendant la session ne doit pas écraser la tranche.
    await act(async () => {
      ctx?.updateUserProfile({ name: 'Autre' });
      await flush();
    });

    expect(sensitiveWrites()).toHaveLength(0);
    expect(mockSecureStoreData).toEqual(before);
    expect(notify).toHaveBeenCalledTimes(1);
    // Lecture initiale + un seul nouvel essai.
    const manifestReads = (SecureStore.getItemAsync as jest.Mock).mock.calls.filter(([key]: [string]) =>
      key.endsWith(`${SENSITIVE_KEY}.__manifest__`)
    );
    expect(manifestReads).toHaveLength(2);
    act(() => renderer.unmount());

    mockKeychain.failReadsFor = null;
    await expect(secureStorage.getJSON(SENSITIVE_KEY)).resolves.toEqual(FAKE_SLICE);
  });

  it('réussit au nouvel essai si la première lecture échoue', async () => {
    await secureStorage.setJSON(SENSITIVE_KEY, FAKE_SLICE);
    mockKeychain.failReadsFor = SENSITIVE_KEY;
    mockKeychain.failReadsLeft = 1;

    const renderer = await renderApp();
    expect(ctx?.journalEntries).toHaveLength(1);
    expect(ctx?.userProfile.name).toBe('Awa Test');
    expect(notify).not.toHaveBeenCalled();
    act(() => renderer.unmount());
  });

  it('JSON corrompu : aucune écriture et données brutes conservées', async () => {
    await secureStorage.setItem(SENSITIVE_KEY, '{"journalEntries": [tronqué');
    jest.clearAllMocks();

    const renderer = await renderApp();
    await act(async () => {
      ctx?.updateUserProfile({ name: 'Autre' });
      await flush();
    });

    expect(sensitiveWrites()).toHaveLength(0);
    await expect(secureStorage.getItem(SENSITIVE_KEY)).resolves.toBe('{"journalEntries": [tronqué');
    expect(notify).toHaveBeenCalledTimes(1);
    // Rien de sensible ne part dans le blob en clair.
    expect(await AsyncStorage.getItem(STATE_KEY)).not.toContain('Autre');
    act(() => renderer.unmount());
  });

  it('absente (première installation) : écriture normale', async () => {
    const renderer = await renderApp();
    await act(async () => {
      ctx?.updateUserProfile({ name: 'Awa Test' });
      await flush();
    });

    expect(sensitiveWrites().length).toBeGreaterThan(0);
    const saved = await secureStorage.getJSON<{ userProfile: { name: string } }>(SENSITIVE_KEY);
    expect(saved?.userProfile.name).toBe('Awa Test');
    expect(notify).not.toHaveBeenCalled();
    act(() => renderer.unmount());
  });

  it("migre l'ancien blob en clair vers la tranche chiffrée", async () => {
    await AsyncStorage.setItem(STATE_KEY, JSON.stringify({ language: 'fr', ...FAKE_SLICE }));

    const renderer = await renderApp();
    expect(ctx?.journalEntries).toHaveLength(1);
    const saved = await secureStorage.getJSON<typeof FAKE_SLICE>(SENSITIVE_KEY);
    expect(saved?.journalEntries[0].content).toBe('Note de test fictive');
    // Une fois la tranche chiffrée enregistrée, le blob ne garde plus le journal.
    expect(await AsyncStorage.getItem(STATE_KEY)).not.toContain('Note de test fictive');
    act(() => renderer.unmount());
  });

  it("ancien blob en clair mais trousseau illisible : le blob garde le journal", async () => {
    await AsyncStorage.setItem(STATE_KEY, JSON.stringify({ language: 'fr', ...FAKE_SLICE }));
    mockKeychain.failReadsFor = SENSITIVE_KEY;

    const renderer = await renderApp();
    await act(async () => {
      ctx?.updateUserProfile({ name: 'Autre' });
      await flush();
    });

    expect(sensitiveWrites()).toHaveLength(0);
    const blob = (await AsyncStorage.getItem(STATE_KEY)) ?? '';
    expect(blob).toContain('Note de test fictive');
    expect(blob).not.toContain('Autre');
    act(() => renderer.unmount());
  });
});

describe('code de verrouillage', () => {
  it('lecture du code en erreur : reste verrouillé, puis nouvel essai', async () => {
    await secureStorage.setItem(LOCK_KEY, hashLockCode('2580', (n) => new Uint8Array(n).fill(7), 10));
    mockKeychain.failReadsFor = LOCK_KEY;

    const renderer = await renderApp();
    expect(ctx?.appLockReady).toBe(true);
    expect(ctx?.appLockUnreadable).toBe(true);
    expect(ctx?.appLockEnabled).toBe(true);
    expect(ctx?.isAppLocked).toBe(true);
    await act(async () => {
      await expect(ctx?.unlockApp('2580')).resolves.toBe(false);
    });
    expect(ctx?.isAppLocked).toBe(true);

    // Le trousseau répond de nouveau : le code est relu, l'app reste verrouillée par le code.
    mockKeychain.failReadsFor = null;
    await act(async () => {
      await expect(ctx?.retryAppLockLoad()).resolves.toBe(true);
    });
    expect(ctx?.appLockUnreadable).toBe(false);
    expect(ctx?.isAppLocked).toBe(true);
    await act(async () => {
      await expect(ctx?.unlockApp('2580')).resolves.toBe(true);
    });
    expect(ctx?.isAppLocked).toBe(false);
    act(() => renderer.unmount());
  });

  it('pas de code enregistré : app ouverte', async () => {
    const renderer = await renderApp();
    expect(ctx?.appLockEnabled).toBe(false);
    expect(ctx?.isAppLocked).toBe(false);
    act(() => renderer.unmount());
  });
});

describe('drapeau « un code existe » et trousseau illisible', () => {
  const FAKE_HASH = () => hashLockCode('2580', (n) => new Uint8Array(n).fill(7), 10);

  it('drapeau false (jamais de code) : trousseau illisible mais app ouverte', async () => {
    await AsyncStorage.setItem(LOCK_FLAG_KEY, 'false');
    mockKeychain.failReadsFor = LOCK_KEY;

    const renderer = await renderApp();
    expect(ctx?.appLockReady).toBe(true);
    expect(ctx?.appLockUnreadable).toBe(false);
    expect(ctx?.appLockEnabled).toBe(false);
    expect(ctx?.isAppLocked).toBe(false);
    act(() => renderer.unmount());
  });

  it('drapeau true : trousseau illisible, app verrouillée', async () => {
    await AsyncStorage.setItem(LOCK_FLAG_KEY, 'true');
    await secureStorage.setItem(LOCK_KEY, FAKE_HASH());
    mockKeychain.failReadsFor = LOCK_KEY;

    const renderer = await renderApp();
    expect(ctx?.appLockUnreadable).toBe(true);
    expect(ctx?.appLockEnabled).toBe(true);
    expect(ctx?.isAppLocked).toBe(true);
    act(() => renderer.unmount());
  });

  it('drapeau inconnu (installation antérieure) : trousseau illisible, app verrouillée', async () => {
    mockKeychain.failReadsFor = LOCK_KEY;

    const renderer = await renderApp();
    expect(await AsyncStorage.getItem(LOCK_FLAG_KEY)).toBeNull();
    expect(ctx?.appLockUnreadable).toBe(true);
    expect(ctx?.isAppLocked).toBe(true);
    act(() => renderer.unmount());
  });

  it('initialisé à la première lecture réussie du trousseau', async () => {
    let renderer = await renderApp();
    expect(await AsyncStorage.getItem(LOCK_FLAG_KEY)).toBe('false');
    act(() => renderer.unmount());

    await AsyncStorage.removeItem(LOCK_FLAG_KEY);
    await secureStorage.setItem(LOCK_KEY, FAKE_HASH());
    renderer = await renderApp();
    expect(await AsyncStorage.getItem(LOCK_FLAG_KEY)).toBe('true');
    expect(ctx?.isAppLocked).toBe(true);
    act(() => renderer.unmount());
  });

  it('mis à jour à la création et à la suppression du code', async () => {
    const renderer = await renderApp();
    await act(async () => {
      await expect(ctx?.setAppLockCode('2580')).resolves.toBe(true);
    });
    expect(await AsyncStorage.getItem(LOCK_FLAG_KEY)).toBe('true');
    await act(async () => {
      await expect(ctx?.disableAppLock('2580')).resolves.toBe(true);
    });
    expect(await AsyncStorage.getItem(LOCK_FLAG_KEY)).toBe('false');
    act(() => renderer.unmount());
  });

  it('effacement incomplet (trousseau illisible) : l’app reste verrouillée', async () => {
    await AsyncStorage.setItem(LOCK_FLAG_KEY, 'true');
    await secureStorage.setItem(LOCK_KEY, FAKE_HASH());
    mockKeychain.failReadsFor = LOCK_KEY;

    const renderer = await renderApp();
    expect(ctx?.isAppLocked).toBe(true);
    await act(async () => {
      // Trousseau illisible : effacement mené malgré tout, signalé incomplet.
      await expect(ctx?.resetAppState()).resolves.toBe(false);
    });
    // Des données protégées peuvent rester : rien n'est déverrouillé.
    expect(await AsyncStorage.getItem(LOCK_FLAG_KEY)).toBe('true');
    expect(ctx?.appLockUnreadable).toBe(true);
    expect(ctx?.isAppLocked).toBe(true);
    act(() => renderer.unmount());
  });

  it('effacement complet une fois le trousseau revenu : code supprimé, drapeau false, app ouverte', async () => {
    await AsyncStorage.setItem(LOCK_FLAG_KEY, 'true');
    await secureStorage.setItem(LOCK_KEY, FAKE_HASH());
    mockKeychain.failReadsFor = LOCK_KEY;

    const renderer = await renderApp();
    expect(ctx?.isAppLocked).toBe(true);
    mockKeychain.failReadsFor = null;
    await act(async () => {
      await expect(ctx?.resetAppState()).resolves.toBe(true);
    });
    expect(await AsyncStorage.getItem(LOCK_FLAG_KEY)).toBe('false');
    expect(ctx?.appLockUnreadable).toBe(false);
    expect(ctx?.appLockEnabled).toBe(false);
    expect(ctx?.isAppLocked).toBe(false);
    act(() => renderer.unmount());
  });
});
