import React from 'react';
import { Text } from 'react-native';

let mockSegments: string[] = [];
const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useSegments: () => mockSegments,
}));

// Premier lancement : rien n'est accepté ni vu.
jest.mock('../context/appcontext', () => ({
  useApp: () => ({
    isLoaded: true,
    hasConsented: false,
    hasSeenWelcome: false,
    isOnboarded: false,
    setConsent: jest.fn(),
    setHasSeenWelcome: jest.fn(),
    language: 'fr',
  }),
}));

jest.mock('../utils/consentRecord', () => ({
  isConsentCurrent: () => false,
  loadConsentRecord: () => Promise.resolve(null),
  saveConsentRecord: jest.fn(),
}));

jest.mock('../components/SafeAreaView', () => {
  const { View } = require('react-native');
  return View;
});

jest.mock('../components/WelcomeScreen', () => {
  const { Text: MockText } = require('react-native');
  return function MockWelcome() {
    return <MockText>ECRAN_ACCUEIL</MockText>;
  };
});

import InitialFlowGate from '../components/InitialFlowGate';

type TestInstance = {
  props: Record<string, unknown>;
  findAll(predicate: (node: TestInstance) => boolean): TestInstance[];
};
type Renderer = { root: TestInstance; unmount(): void };
const { act, create } = require('react-test-renderer') as {
  act: { (callback: () => Promise<unknown>): Promise<void>; (callback: () => void): void };
  create(element: React.ReactElement): Renderer;
};

const texts = (renderer: Renderer) =>
  renderer.root
    .findAll((node) => (node as unknown as { type: unknown }).type === Text)
    .map((node) => String(node.props.children));

async function renderAt(segments: string[]) {
  mockSegments = segments;
  let renderer!: Renderer;
  await act(async () => {
    renderer = create(
      <InitialFlowGate>
        <Text>CONTENU</Text>
      </InitialFlowGate>,
    );
    await Promise.resolve();
  });
  return renderer;
}

describe('InitialFlowGate et écran équipe', () => {
  beforeEach(() => mockReplace.mockClear());

  it("laisse /acces-equipe s'afficher avant accueil et onboarding", async () => {
    const r = await renderAt(['acces-equipe']);
    expect(texts(r)).toContain('CONTENU');
    expect(texts(r)).not.toContain('ECRAN_ACCUEIL');
    expect(mockReplace).not.toHaveBeenCalled();
    r.unmount();
  });

  it("garde l'accueil pour les autres pages", async () => {
    const r = await renderAt(['bibliotheque']);
    expect(texts(r)).toContain('ECRAN_ACCUEIL');
    expect(texts(r)).not.toContain('CONTENU');
    r.unmount();
  });
});
