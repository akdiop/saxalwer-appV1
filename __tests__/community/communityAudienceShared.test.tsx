/**
 * La tranche d'âge choisie à l'entrée de la communauté (sans âge dans le
 * profil, hors connexion) vaut aussi pour l'écran du salon ouvert ensuite.
 * Contexte simulé, aucune donnée réelle.
 */
const mockApp = { personalization: null, selectedAge: null, isOffline: true };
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
import { clearDeclaredCommunityAge } from '../../utils/communityDeclaredAge';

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
});

describe('âge déclaré pour la communauté', () => {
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
});
