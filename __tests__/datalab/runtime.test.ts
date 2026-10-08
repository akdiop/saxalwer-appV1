import fs from 'fs';
import path from 'path';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
jest.mock('expo-crypto', () => ({ randomUUID: () => '00000000-0000-4000-8000-000000000000' }));
jest.mock('../../utils/secureStorage', () => ({
  secureStorage: { getItem: jest.fn(async () => null) },
}));

import AsyncStorage from '@react-native-async-storage/async-storage';

import { DATALAB_ENABLED, EVENT_NAMES, getOnboardingAttemptId, trackEvent } from '../../lib/datalab';

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("état livré de l'application", () => {
  it('garde la collecte désactivée tant que la validation n’est pas donnée', () => {
    expect(DATALAB_ENABLED).toBe(false);
  });

  it("n'écrit rien sur l'appareil quand un événement est émis", async () => {
    trackEvent('app_mode_discret_enabled', {});
    trackEvent('privacy_consent_changed', { scope: 'app_terms', granted: true, notice_version: 'v1' });
    await getOnboardingAttemptId();
    await flushPromises();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
  });
});

describe('cohérence du code instrumenté', () => {
  const ROOT = path.resolve(__dirname, '../..');
  const DIRS = ['app', 'screens', 'components', 'context', 'utils', 'hooks'];

  const sourceFiles = (dir: string): string[] => {
    const full = path.join(ROOT, dir);
    if (!fs.existsSync(full)) return [];
    return fs.readdirSync(full, { withFileTypes: true }).flatMap((entry) => {
      const rel = path.join(dir, entry.name);
      if (entry.isDirectory()) return sourceFiles(rel);
      return /\.(ts|tsx)$/.test(entry.name) ? [rel] : [];
    });
  };

  const calls = DIRS.flatMap(sourceFiles).flatMap((file) => {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    return [...text.matchAll(/trackEvent\(\s*'([a-z_]+)'/g)].map((m) => ({ file, event: m[1] }));
  });

  it("n'utilise que des événements du catalogue", () => {
    expect(calls.length).toBeGreaterThan(0);
    for (const { event } of calls) {
      expect(EVENT_NAMES).toContain(event);
    }
  });

  it('instrumente les 15 événements qui ont un déclencheur dans l’app', () => {
    const instrumented = new Set(calls.map((c) => c.event));
    const deferred = ['assessment_started', 'assessment_completed'];
    for (const name of EVENT_NAMES.filter((n) => !deferred.includes(n))) {
      expect(instrumented).toContain(name);
    }
    for (const name of deferred) {
      expect(instrumented).not.toContain(name);
    }
  });

  it("n'instrumente pas les appels d'urgence ni les lignes de soutien", () => {
    const sensitive = calls.filter((c) => /emergency|soutien/.test(c.file));
    expect(sensitive).toEqual([]);
  });
});
