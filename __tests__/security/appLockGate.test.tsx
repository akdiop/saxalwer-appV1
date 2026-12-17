/**
 * Écran de verrouillage quand le code est illisible (trousseau indisponible) :
 * « Réessayer », puis après 3 échecs une sortie de secours « Effacer mes
 * données et recommencer » protégée par une double confirmation. Données
 * fictives, contexte simulé.
 */
jest.mock('../../components/SafeAreaView', () => {
  const { View } = require('react-native');
  return { __esModule: true, default: View };
});
jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(async () => false),
  isEnrolledAsync: jest.fn(async () => false),
  authenticateAsync: jest.fn(async () => ({ success: false })),
}));
jest.mock('@expo/vector-icons', () => ({ Feather: () => null }));

const mockApp = {
  appLockEnabled: true,
  appLockReady: true,
  isAppLocked: true,
  unlockApp: jest.fn(async () => false),
  appLockRetryAt: null,
  unlockAppWithBiometrics: jest.fn(),
  biometricUnlockEnabled: false,
  language: 'fr' as 'fr' | 'wo',
  appLockUnreadable: true,
  retryAppLockLoad: jest.fn(async () => false),
  resetAppState: jest.fn(async () => true),
};
const mockClearHistory = jest.fn();
jest.mock('../../context/appcontext', () => ({ useApp: () => mockApp }));
jest.mock('../../context/ActionTrackingContext', () => ({
  useActionTracking: () => ({ clearHistory: mockClearHistory }),
}));

import React from 'react';
import { Text } from 'react-native';

import AppLockGate, { WIPE_OFFER_AFTER_FAILURES } from '../../components/AppLockGate';

type TestInstance = {
  props: Record<string, unknown>;
  findAll(predicate: (node: TestInstance) => boolean): TestInstance[];
};
type Renderer = { root: TestInstance; unmount(): void };
const { act, create } = require('react-test-renderer') as {
  act: { (callback: () => Promise<unknown>): Promise<void>; (callback: () => void): void };
  create(element: React.ReactElement): Renderer;
};

const buttons = (renderer: Renderer) =>
  renderer.root.findAll(
    (node) => node.props.accessibilityRole === 'button' && typeof node.props.onPress === 'function'
  );

const labelOf = (node: TestInstance): string => {
  if (typeof node.props.accessibilityLabel === 'string') return node.props.accessibilityLabel;
  return node
    .findAll((child) => (child as unknown as { type: unknown }).type === Text)
    .map((child) => String(child.props.children))
    .join(' ');
};

const buttonByLabel = (renderer: Renderer, label: string) => {
  const found = buttons(renderer).find((node) => labelOf(node) === label);
  if (!found) {
    throw new Error(`Bouton introuvable : ${label} (${buttons(renderer).map(labelOf).join(', ')})`);
  }
  return found;
};

const hasButton = (renderer: Renderer, label: string) =>
  buttons(renderer).some((node) => labelOf(node) === label);

const press = async (node: TestInstance) => {
  await act(async () => {
    (node.props.onPress as () => void)();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

const render = async () => {
  let renderer: Renderer | null = null;
  await act(async () => {
    renderer = create(
      <AppLockGate>
        <Text>Contenu protégé</Text>
      </AppLockGate>
    );
  });
  return renderer as unknown as Renderer;
};

const WIPE_LABEL = 'Effacer mes données et recommencer';

beforeEach(() => {
  jest.clearAllMocks();
  mockApp.language = 'fr';
  mockApp.appLockUnreadable = true;
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('code illisible : sortie de secours', () => {
  it('propose « Réessayer », puis la sortie de secours après 3 échecs seulement', async () => {
    const renderer = await render();
    expect(hasButton(renderer, 'Réessayer')).toBe(true);
    expect(hasButton(renderer, WIPE_LABEL)).toBe(false);

    for (let i = 1; i < WIPE_OFFER_AFTER_FAILURES; i += 1) {
      await press(buttonByLabel(renderer, 'Réessayer'));
      expect(hasButton(renderer, WIPE_LABEL)).toBe(false);
    }
    await press(buttonByLabel(renderer, 'Réessayer'));
    expect(mockApp.retryAppLockLoad).toHaveBeenCalledTimes(WIPE_OFFER_AFTER_FAILURES);
    expect(hasButton(renderer, WIPE_LABEL)).toBe(true);
    act(() => renderer.unmount());
  });

  it('efface seulement après deux confirmations explicites', async () => {
    const renderer = await render();
    for (let i = 0; i < WIPE_OFFER_AFTER_FAILURES; i += 1) {
      await press(buttonByLabel(renderer, 'Réessayer'));
    }

    await press(buttonByLabel(renderer, WIPE_LABEL));
    expect(mockApp.resetAppState).not.toHaveBeenCalled();
    await press(buttonByLabel(renderer, 'Oui, effacer mes données'));
    expect(mockApp.resetAppState).not.toHaveBeenCalled();
    await press(buttonByLabel(renderer, 'Effacer définitivement'));
    expect(mockClearHistory).toHaveBeenCalledTimes(1);
    expect(mockApp.resetAppState).toHaveBeenCalledTimes(1);
    act(() => renderer.unmount());
  });

  it('effacement incomplet : reste sur l’écran verrouillé et le signale', async () => {
    mockApp.resetAppState.mockImplementationOnce(async () => false);
    const renderer = await render();
    for (let i = 0; i < WIPE_OFFER_AFTER_FAILURES; i += 1) {
      await press(buttonByLabel(renderer, 'Réessayer'));
    }
    await press(buttonByLabel(renderer, WIPE_LABEL));
    await press(buttonByLabel(renderer, 'Oui, effacer mes données'));
    await press(buttonByLabel(renderer, 'Effacer définitivement'));
    expect(mockApp.resetAppState).toHaveBeenCalledTimes(1);
    const texts = renderer.root
      .findAll((node) => (node as unknown as { type: unknown }).type === Text)
      .map((node) => String(node.props.children));
    expect(texts).toContain("L'effacement n'a pas abouti. Réessaie.");
    // Toujours à l'étape finale : on peut relancer l'effacement.
    expect(hasButton(renderer, 'Effacer définitivement')).toBe(true);
    act(() => renderer.unmount());
  });

  it('« Annuler » revient à l’écran verrouillé sans rien effacer', async () => {
    const renderer = await render();
    for (let i = 0; i < WIPE_OFFER_AFTER_FAILURES; i += 1) {
      await press(buttonByLabel(renderer, 'Réessayer'));
    }
    await press(buttonByLabel(renderer, WIPE_LABEL));
    await press(buttonByLabel(renderer, 'Oui, effacer mes données'));
    await press(buttonByLabel(renderer, 'Annuler'));
    expect(hasButton(renderer, 'Réessayer')).toBe(true);
    expect(mockApp.resetAppState).not.toHaveBeenCalled();
    act(() => renderer.unmount());
  });

  it('accessibilité : rôle bouton et libellé sur chaque nouveau bouton, en wolof aussi', async () => {
    mockApp.language = 'wo';
    const renderer = await render();
    for (let i = 0; i < WIPE_OFFER_AFTER_FAILURES; i += 1) {
      await press(buttonByLabel(renderer, 'Jéemaat'));
    }
    const wipe = buttonByLabel(renderer, 'Far samay xibaar te tàmbaliwaat');
    expect(wipe.props.accessibilityRole).toBe('button');
    expect(typeof wipe.props.accessibilityHint).toBe('string');

    await press(wipe);
    for (const label of ['Waaw, far samay xibaar', 'Neenal']) {
      const node = buttonByLabel(renderer, label);
      expect(node.props.accessibilityRole).toBe('button');
      expect(node.props.accessibilityLabel).toBe(label);
    }
    await press(buttonByLabel(renderer, 'Waaw, far samay xibaar'));
    expect(buttonByLabel(renderer, 'Far lépp ba fàww').props.accessibilityLabel).toBe('Far lépp ba fàww');
    act(() => renderer.unmount());
  });

  it('code lisible : pas de sortie de secours sur l’écran du code', async () => {
    mockApp.appLockUnreadable = false;
    const renderer = await render();
    expect(hasButton(renderer, WIPE_LABEL)).toBe(false);
    expect(hasButton(renderer, 'Réessayer')).toBe(false);
    act(() => renderer.unmount());
  });
});
