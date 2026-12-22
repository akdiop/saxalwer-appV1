/**
 * La tranche d'âge choisie à l'entrée de la communauté (sans âge dans le
 * profil, hors connexion) vaut aussi pour l'écran du salon ouvert ensuite.
 * Contexte simulé, aucune donnée réelle.
 */
const mockApp: { personalization: { ageRange: string } | null; selectedAge: string | null; isOffline: boolean } = {
  personalization: null,
  selectedAge: null,
  isOffline: true,
};
// Stockage chiffré simulé (mémoire).
const mockStored = new Map<string, string>();
jest.mock('../../utils/secureStorage', () => ({
  secureStorage: {
    getItem: async (key: string) => mockStored.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      mockStored.set(key, value);
    },
    removeItem: async (key: string) => {
      mockStored.delete(key);
    },
  },
}));
jest.mock('../../context/appcontext', () => ({ useApp: () => mockApp }));
jest.mock('../../utils/communityApi', () => {
  const { communityAudienceForAge } = jest.requireActual('../../data/community');
  return {
    // Hors connexion : seule la tranche transmise compte.
    syncCommunityAudience: jest.fn(async (ageRange: string | null) => communityAudienceForAge(ageRange)),
  };
});

import React from 'react';

import { useCommunityAudience } from '../../hooks/useCommunityAudience';
import {
  COMMUNITY_AGE_STORAGE_KEY,
  clearDeclaredCommunityAge,
  resetDeclaredCommunityAgeForTests,
} from '../../utils/communityDeclaredAge';

const { act, create } = require('react-test-renderer') as {
  act: { (callback: () => Promise<unknown>): Promise<void>; (callback: () => void): void };
  create(element: React.ReactElement): { unmount(): void };
};

type Hook = ReturnType<typeof useCommunityAudience>;
const results: Record<string, Hook> = {};

function Probe({ name }: { name: string }) {
  results[name] = useCommunityAudience();
  return null;
}

const flush = () => act(async () => { await Promise.resolve(); });

beforeEach(() => {
  clearDeclaredCommunityAge();
  resetDeclaredCommunityAgeForTests();
  mockStored.clear();
  mockApp.personalization = null;
  mockApp.selectedAge = null;
});

describe('âge déclaré pour la communauté', () => {
  it('un compte verrouillé par le serveur n’a aucun salon, même déclaré 15-17 ans', async () => {
    const api = jest.requireMock('../../utils/communityApi') as { syncCommunityAudience: jest.Mock };
    api.syncCommunityAudience.mockImplementation(async (ageRange: string | null) =>
      ageRange === '15-17' ? 'locked' : 'adult'
    );
    let renderer!: { unmount(): void };
    act(() => {
      renderer = create(<Probe name="liste" />);
    });
    await act(async () => {
      await results.liste.declareAge('15-17');
    });
    await flush();
    expect(results.liste.audience).toBe('locked');
    act(() => renderer.unmount());
    const { communityAudienceForAge } = jest.requireActual('../../data/community');
    api.syncCommunityAudience.mockImplementation(async (ageRange: string | null) => communityAudienceForAge(ageRange));
  });

  it('le choix fait sur la liste des salons vaut pour le salon ouvert', async () => {
    let renderer!: { unmount(): void };
    act(() => {
      renderer = create(<Probe name="liste" />);
    });
    await flush();
    expect(results.liste.audience).toBe('none');

    await act(async () => {
      await results.liste.declareAge('18-24');
    });
    await flush();
    expect(results.liste.audience).toBe('adult');

    // Ouverture du salon : nouvel écran, nouvelle instance du hook.
    let room!: { unmount(): void };
    act(() => {
      room = create(<Probe name="salon" />);
    });
    await flush();
    expect(results.salon.audience).toBe('adult');

    act(() => room.unmount());
    act(() => renderer.unmount());
  });

  it('une déclaration 15-17 ans ne repasse pas en adulte', async () => {
    let renderer!: { unmount(): void };
    act(() => {
      renderer = create(<Probe name="liste" />);
    });
    await act(async () => {
      await results.liste.declareAge('15-17');
    });
    await act(async () => {
      await results.liste.declareAge('18-24');
    });
    await flush();
    expect(results.liste.audience).toBe('teen');
    act(() => renderer.unmount());
  });

  it('« Effacer mes données » oublie la déclaration', async () => {
    let renderer!: { unmount(): void };
    act(() => {
      renderer = create(<Probe name="liste" />);
    });
    await act(async () => {
      await results.liste.declareAge('18-24');
    });
    await flush();
    expect(results.liste.audience).toBe('adult');
    act(() => clearDeclaredCommunityAge());
    await flush();
    expect(results.liste.audience).toBe('none');
    act(() => renderer.unmount());
  });

  it('confirmation demandée même si le profil indique un âge adulte', async () => {
    mockApp.personalization = { ageRange: '25-34' };
    let renderer!: { unmount(): void };
    act(() => {
      renderer = create(<Probe name="liste" />);
    });
    await flush();
    await flush();
    expect(results.liste.needsAgeConfirmation).toBe(true);
    expect(results.liste.audience).toBe('none');
    await act(async () => {
      await results.liste.declareAge('18-24');
    });
    await flush();
    expect(results.liste.needsAgeConfirmation).toBe(false);
    expect(results.liste.audience).toBe('adult');
    act(() => renderer.unmount());
  });

  it('une mineure qui le déclare est renvoyée vers les salons ados, même avec un profil adulte', async () => {
    mockApp.personalization = { ageRange: '25-34' };
    let renderer!: { unmount(): void };
    act(() => {
      renderer = create(<Probe name="liste" />);
    });
    await flush();
    await act(async () => {
      await results.liste.declareAge('15-17');
    });
    await flush();
    expect(results.liste.audience).toBe('teen');
    act(() => renderer.unmount());
  });

  it('moins de 15 ans : aucun salon, et pas de retour possible vers un âge plus élevé', async () => {
    let renderer!: { unmount(): void };
    act(() => {
      renderer = create(<Probe name="liste" />);
    });
    await flush();
    await act(async () => {
      await results.liste.declareAge('under15');
    });
    await act(async () => {
      await results.liste.declareAge('18-24');
    });
    await flush();
    expect(results.liste.underMinimumAge).toBe(true);
    expect(results.liste.audience).toBe('none');
    expect(results.liste.needsAgeConfirmation).toBe(false);
    act(() => renderer.unmount());
  });

  it('la réponse est conservée : la question n’est posée qu’une fois par appareil', async () => {
    mockStored.set(COMMUNITY_AGE_STORAGE_KEY, '18-24');
    let renderer!: { unmount(): void };
    act(() => {
      renderer = create(<Probe name="liste" />);
    });
    await flush();
    await flush();
    expect(results.liste.needsAgeConfirmation).toBe(false);
    expect(results.liste.audience).toBe('adult');
    act(() => renderer.unmount());
  });
});
