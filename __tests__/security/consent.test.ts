jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
jest.mock('expo-crypto', () => ({ randomUUID: () => '00000000-0000-4000-8000-000000000000' }));

const mockSecure = new Map<string, string>();
jest.mock('../../utils/secureStorage', () => ({
  secureStorage: {
    getItem: jest.fn(async (key: string) => mockSecure.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockSecure.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => {
      mockSecure.delete(key);
    }),
  },
}));

const mockRpc = jest.fn(async () => ({ error: null }));
jest.mock('../../lib/supabase', () => ({
  supabaseConfig: { isConfigured: true },
  supabase: {
    auth: { getSession: jest.fn(async () => ({ data: { session: { user: { id: 'u' } } } })) },
    rpc: mockRpc,
  },
}));

import AsyncStorage from '@react-native-async-storage/async-storage';

type Runtime = typeof import('../../lib/datalab');

// Le module garde l'état des consentements en mémoire : on le recharge à neuf
// pour chaque test, comme au démarrage de l'application.
const freshRuntime = (): Runtime => {
  let runtime: Runtime | undefined;
  jest.isolateModules(() => {
    runtime = require('../../lib/datalab');
  });
  return runtime as Runtime;
};

beforeEach(async () => {
  await AsyncStorage.clear();
  mockSecure.clear();
  jest.clearAllMocks();
});

describe('consentements à quatre niveaux', () => {
  it('démarre sans aucun consentement facultatif (statistiques désactivées par défaut)', async () => {
    const runtime = freshRuntime();
    await expect(runtime.getConsentState()).resolves.toEqual({ analytics: false, chatbot: false, research: false });
    await expect(runtime.hasAnalyticsConsent()).resolves.toBe(false);
  });

  it('enregistre et retire le consentement statistiques, et prévient les écrans abonnés', async () => {
    const runtime = freshRuntime();
    const seen: boolean[] = [];
    const unsubscribe = runtime.subscribeConsent((s) => seen.push(s.analytics));
    await runtime.setAnalyticsConsent(true);
    expect(await AsyncStorage.getItem(runtime.ANALYTICS_CONSENT_KEY)).toBe(runtime.ANALYTICS_CONSENT_VERSION);
    await runtime.setAnalyticsConsent(false);
    expect(await AsyncStorage.getItem(runtime.ANALYTICS_CONSENT_KEY)).toBeNull();
    expect(seen).toEqual([true, false]);
    unsubscribe();
    await runtime.setAnalyticsConsent(true);
    expect(seen).toEqual([true, false]);
  });

  it('retrouve les choix après un redémarrage', async () => {
    await freshRuntime().setAnalyticsConsent(true);
    await freshRuntime().setChatbotConsent(true);
    await expect(freshRuntime().getConsentState()).resolves.toEqual({
      analytics: true,
      chatbot: true,
      research: false,
    });
  });

  it("repose la question statistiques si l'accord est sans version ou d'une version plus ancienne", async () => {
    await AsyncStorage.setItem('saxalwer_analytics_consent_v1', 'true');
    await expect(freshRuntime().hasAnalyticsConsent()).resolves.toBe(false);
    await AsyncStorage.setItem('saxalwer_analytics_consent_v1', '2026-01');
    await expect(freshRuntime().hasAnalyticsConsent()).resolves.toBe(false);
  });

  it("ne reprend pas l'accord chatbot donné sur une ancienne notice", async () => {
    mockSecure.set('saxalwer_ai_consent_v2', 'true');
    mockSecure.set('saxalwer_ai_consent_v1', 'true');
    await expect(freshRuntime().getConsentState()).resolves.toMatchObject({ chatbot: false });
  });

  it("conserve l'accord chatbot dans le stockage sécurisé et permet de le retirer", async () => {
    const runtime = freshRuntime();
    await runtime.setChatbotConsent(true);
    expect(mockSecure.get(runtime.CHATBOT_CONSENT_KEY)).toBe('true');
    await runtime.setChatbotConsent(false);
    expect(mockSecure.has(runtime.CHATBOT_CONSENT_KEY)).toBe(false);
    await expect(runtime.getConsentState()).resolves.toMatchObject({ chatbot: false });
  });

  it("ne permet pas d'accorder la recherche depuis l'app, seulement de s'en retirer", async () => {
    await AsyncStorage.setItem('saxalwer_research_consent_v1', 'true');
    const runtime = freshRuntime();
    expect('setResearchConsent' in runtime).toBe(false);
    await expect(runtime.getConsentState()).resolves.toMatchObject({ research: true });
    await runtime.withdrawResearchConsent();
    await expect(runtime.getConsentState()).resolves.toMatchObject({ research: false });
    expect(await AsyncStorage.getItem('saxalwer_research_consent_v1')).toBeNull();
  });

  it("le retrait n'écrit rien quand la collecte est désactivée, et efface ce qui subsistait", async () => {
    await AsyncStorage.setItem('saxalwer_datalab_v1', JSON.stringify({ v: 1, events: [{}], aggregates: [], ledger: {} }));
    const runtime = freshRuntime();
    expect(runtime.DATALAB_ENABLED).toBe(false);
    await runtime.setAnalyticsConsent(false);
    expect(await AsyncStorage.getItem('saxalwer_datalab_v1')).toBeNull();
  });
});

describe('collectes existantes soumises au consentement statistiques', () => {
  it("ne compte aucune lecture d'article sans consentement", async () => {
    const { recordArticleRead } = require('../../utils/articleReads');
    await recordArticleRead(6);
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it('compte la lecture une fois le consentement donné', async () => {
    let recordArticleRead: (id: number) => Promise<void> = async () => undefined;
    let runtime: Runtime | undefined;
    jest.isolateModules(() => {
      runtime = require('../../lib/datalab');
      recordArticleRead = require('../../utils/articleReads').recordArticleRead;
    });
    await runtime!.setAnalyticsConsent(true);
    await recordArticleRead(6);
    expect(mockRpc).toHaveBeenCalledWith('increment_article_read', { target_article_id: 6 });
  });

  it("n'envoie plus de statistique d'orientation sensible (niveau de risque interdit par le catalogue)", () => {
    const fs = require('fs');
    const path = require('path');
    const root = path.resolve(__dirname, '../..');
    expect(fs.existsSync(path.join(root, 'utils/orientationStats.ts'))).toBe(false);
    const screen = fs.readFileSync(path.join(root, 'screens/orientation-sensible.tsx'), 'utf8');
    expect(screen).not.toMatch(/sensitive_orientation_stats|submitOrientationStat|riskDimensions:\s*stat/);
  });
});
