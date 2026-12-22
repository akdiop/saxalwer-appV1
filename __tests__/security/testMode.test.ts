/**
 * Mode test de l'équipe : seul un compte inscrit comme compte de test reste
 * connecté. Supabase simulé ; identifiants fictifs.
 */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const mockAuth = {
  signInWithPassword: jest.fn(),
  signOut: jest.fn(async () => ({ error: null })),
  signInAnonymously: jest.fn(async () => ({ data: { session: { user: { is_anonymous: true } } }, error: null })),
  getSession: jest.fn(),
};
const mockRpc = jest.fn();
jest.mock('../../lib/supabase', () => ({
  supabase: {
    get auth() {
      return mockAuth;
    },
    rpc: (...args: unknown[]) => mockRpc(...args),
  },
  supabaseConfig: { isConfigured: true },
  resetAnonSessionCache: jest.fn(),
}));

import AsyncStorage from '@react-native-async-storage/async-storage';

import { TEST_MODE_KEY } from '../../utils/usagePing';
import {
  getTestModeActive,
  isTestModeOn,
  loadTestMode,
  resetTestModeForTests,
  signInTestAccount,
  signOutTestAccount,
} from '../../utils/testMode';

const testerSession = { user: { id: 'u-test', is_anonymous: false } };

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  resetTestModeForTests();
});

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('mode test équipe', () => {
  it('compte de test : connecté, mode test actif', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({ data: { session: testerSession }, error: null });
    mockRpc.mockResolvedValue({ data: true, error: null });
    expect(await signInTestAccount('Equipe@Example.org ', 'motdepasse-fictif')).toBe('ok');
    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith({ email: 'equipe@example.org', password: 'motdepasse-fictif' });
    expect(await AsyncStorage.getItem(TEST_MODE_KEY)).toBe('1');
    mockAuth.getSession.mockResolvedValue({ data: { session: testerSession } });
    expect(await isTestModeOn()).toBe(true);
  });

  it('autre compte : déconnecté aussitôt, même message qu’un mot de passe faux', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({ data: { session: testerSession }, error: null });
    mockRpc.mockResolvedValue({ data: false, error: null });
    expect(await signInTestAccount('autre@example.org', 'x')).toBe('refused');
    expect(mockAuth.signOut).toHaveBeenCalled();
    expect(mockAuth.signInAnonymously).toHaveBeenCalled();
    expect(await AsyncStorage.getItem(TEST_MODE_KEY)).toBeNull();
  });

  it('mot de passe faux : refusé', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({ data: { session: null }, error: { message: 'Invalid login' } });
    expect(await signInTestAccount('equipe@example.org', 'faux')).toBe('refused');
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it('quitter le mode test : retour en anonyme', async () => {
    await AsyncStorage.setItem(TEST_MODE_KEY, '1');
    await signOutTestAccount();
    expect(await AsyncStorage.getItem(TEST_MODE_KEY)).toBeNull();
    expect(mockAuth.signInAnonymously).toHaveBeenCalled();
    mockAuth.getSession.mockResolvedValue({ data: { session: { user: { is_anonymous: true } } } });
    expect(await isTestModeOn()).toBe(false);
  });

  it('état partagé : actif après connexion, inactif après sortie', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({ data: { session: testerSession }, error: null });
    mockRpc.mockResolvedValue({ data: true, error: null });
    expect(getTestModeActive()).toBe(false);
    await signInTestAccount('equipe@example.org', 'motdepasse-fictif');
    expect(getTestModeActive()).toBe(true);
    await signOutTestAccount();
    expect(getTestModeActive()).toBe(false);
  });

  it('au démarrage : le drapeau et une session de test réactivent le mode test', async () => {
    await AsyncStorage.setItem(TEST_MODE_KEY, '1');
    mockAuth.getSession.mockResolvedValue({ data: { session: testerSession } });
    loadTestMode();
    await flush();
    await flush();
    expect(getTestModeActive()).toBe(true);
  });

  it('au démarrage : drapeau sans session de test, mode test inactif', async () => {
    await AsyncStorage.setItem(TEST_MODE_KEY, '1');
    mockAuth.getSession.mockResolvedValue({ data: { session: { user: { is_anonymous: true } } } });
    loadTestMode();
    await flush();
    await flush();
    expect(getTestModeActive()).toBe(false);
  });
});
