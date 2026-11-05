/**
 * Data Lab — point d'entrée unique de la mesure d'usage.
 *
 * DOUBLE VERROU : rien n'est collecté tant que
 *   1. DATALAB_ENABLED reste à false (décision projet, validation explicite), ET
 *   2. le consentement « statistiques » n'a pas été donné (aucune interface ne
 *      permet encore de le donner : phase C).
 * Aucun transport n'est branché : même activée, la file resterait locale.
 *
 * Spécification : docs/datalab/EVENT_TRACKING_SPEC.md
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { randomUUID } from 'expo-crypto';

import { secureStorage } from '../../utils/secureStorage';
import type { EventName, EventProps } from './events';
import { createTracker, type ConsentSnapshot, type TrackOptions, type Transport } from './tracker';

export * from './events';
export type { ConsentSnapshot } from './tracker';

export const DATALAB_ENABLED = false;

export const ANALYTICS_CONSENT_KEY = 'saxalwer_analytics_consent_v1';
// L'accord statistiques est stocké sous forme de version : depuis l'ajout du
// compteur d'usage (usage-ping) et de Speed Insights, un accord sans version
// ('true') ou d'une version plus ancienne n'est plus repris et la question est reposée.
export const ANALYTICS_CONSENT_VERSION = '2026-11';
export const RESEARCH_CONSENT_KEY = 'saxalwer_research_consent_v1';
// v3 : notice de novembre 2026 (fournisseur d'IA externe pendant la phase de
// test, réutilisation possible par ce fournisseur) ; l'accord donné sur une
// ancienne notice (v1, v2) n'est plus repris et la question est reposée.
export const CHATBOT_CONSENT_KEY = 'saxalwer_ai_consent_v3';
const LEGACY_CHATBOT_CONSENT_KEYS = ['saxalwer_ai_consent_v2', 'saxalwer_ai_consent_v1'];
/** Version de la notice de confidentialité à laquelle se rapportent les choix. */
export const CONSENT_NOTICE_VERSION = 'v1';
const ONBOARDING_ATTEMPT_KEY = 'saxalwer_datalab_onboarding_attempt';

const consent: ConsentSnapshot = { analytics: false, chatbot: false, research: false };
let uiLanguage: string = 'fr';
let consentLoaded: Promise<void> | null = null;
const consentListeners = new Set<(snapshot: ConsentSnapshot) => void>();

const transport: Transport | null = null;

const tracker = createTracker({
  enabled: DATALAB_ENABLED,
  store: AsyncStorage,
  transport,
  now: () => Date.now(),
  uuid: () => randomUUID(),
  getConsent: () => consent,
  getContext: () => ({
    appVersion: Constants.expoConfig?.version ?? 'unknown',
    uiLanguage,
  }),
});

const loadConsent = () => {
  if (!consentLoaded) {
    consentLoaded = (async () => {
      try {
        const [analytics, research, chatbot] = await Promise.all([
          AsyncStorage.getItem(ANALYTICS_CONSENT_KEY),
          AsyncStorage.getItem(RESEARCH_CONSENT_KEY),
          secureStorage.getItem(CHATBOT_CONSENT_KEY),
        ]);
        consent.analytics = analytics === ANALYTICS_CONSENT_VERSION;
        consent.research = research === 'true';
        consent.chatbot = chatbot === 'true';
      } catch {
        // Lecture impossible : on reste sur « aucun consentement ».
      }
    })();
  }
  return consentLoaded;
};

/**
 * Enregistre un événement du catalogue. Ne lève jamais d'erreur et ne bloque
 * jamais l'interface : la mesure ne doit pas dégrader le service.
 */
export function trackEvent<N extends EventName>(
  name: N,
  props: EventProps<N>,
  options?: TrackOptions
): void {
  if (!DATALAB_ENABLED) return;
  void loadConsent()
    .then(() => tracker.track(name, props, options))
    .catch(() => undefined);
}

/** Identifiant aléatoire d'occurrence, jamais dérivé d'un contenu ou d'une personne. */
export const newInstanceId = (): string => randomUUID();

export const setDataLabLanguage = (language: string) => {
  uiLanguage = language;
};

// ---------------------------------------------------------------------------
// Consentements — quatre niveaux distincts :
//   1. app_terms : utilisation nécessaire de l'application (écran d'accueil) ;
//   2. chatbot   : envoi des messages à l'assistante IA (fournisseur tiers) ;
//   3. analytics : statistiques d'usage facultatives, DÉSACTIVÉES par défaut ;
//   4. research  : participation volontaire à une étude, sur invitation
//                  uniquement (le recueil relève du protocole, phase E).
// Refuser 2, 3 ou 4 n'empêche aucune fonctionnalité essentielle.
// ---------------------------------------------------------------------------

const notifyConsent = () => {
  const snapshot = { ...consent };
  consentListeners.forEach((listener) => listener(snapshot));
};

export async function getConsentState(): Promise<ConsentSnapshot> {
  await loadConsent();
  return { ...consent };
}

export function subscribeConsent(listener: (snapshot: ConsentSnapshot) => void): () => void {
  consentListeners.add(listener);
  return () => {
    consentListeners.delete(listener);
  };
}

export async function hasAnalyticsConsent(): Promise<boolean> {
  await loadConsent();
  return consent.analytics;
}

// Collecte désactivée : rien ne doit être écrit, on efface seulement ce qui
// subsisterait d'une version antérieure.
const purgeAfterWithdrawal = (scope: 'analytics' | 'research') =>
  (DATALAB_ENABLED ? tracker.applyConsentWithdrawal(scope) : tracker.purgeAll()).catch(() => undefined);

const recordConsentChange = (scope: 'chatbot' | 'analytics' | 'research', granted: boolean) => {
  trackEvent('privacy_consent_changed', { scope, granted, notice_version: CONSENT_NOTICE_VERSION });
};

/** Statistiques facultatives. Le retrait purge immédiatement ce qui est en attente. */
export async function setAnalyticsConsent(granted: boolean): Promise<void> {
  await loadConsent();
  if (granted) {
    await AsyncStorage.setItem(ANALYTICS_CONSENT_KEY, ANALYTICS_CONSENT_VERSION);
  } else {
    await AsyncStorage.removeItem(ANALYTICS_CONSENT_KEY);
  }
  const changed = consent.analytics !== granted;
  consent.analytics = granted;
  if (!granted) {
    await purgeAfterWithdrawal('analytics');
  }
  if (changed) recordConsentChange('analytics', granted);
  notifyConsent();
}

/** Accord pour l'assistante IA. Le retrait réaffiche la notice avant tout nouvel envoi. */
export async function setChatbotConsent(granted: boolean): Promise<void> {
  await loadConsent();
  if (granted) {
    await secureStorage.setItem(CHATBOT_CONSENT_KEY, 'true');
  } else {
    await secureStorage.removeItem(CHATBOT_CONSENT_KEY);
  }
  const changed = consent.chatbot !== granted;
  consent.chatbot = granted;
  // Les événements chatbot en attente exigent cet accord : on les supprime.
  if (!granted && DATALAB_ENABLED) {
    await tracker.applyConsentWithdrawal('chatbot').catch(() => undefined);
  }
  if (changed) recordConsentChange('chatbot', granted);
  notifyConsent();
}

/**
 * Retrait de la participation à la recherche. L'accord lui-même ne peut être
 * donné que par le parcours d'inclusion d'une étude validée (phase E).
 */
export async function withdrawResearchConsent(): Promise<void> {
  await loadConsent();
  await AsyncStorage.removeItem(RESEARCH_CONSENT_KEY);
  const changed = consent.research;
  consent.research = false;
  await purgeAfterWithdrawal('research');
  if (changed) recordConsentChange('research', false);
  notifyConsent();
}

/**
 * Tentative d'onboarding : un identifiant temporaire partagé entre le début
 * et la fin, jamais transmis (sert uniquement au dédoublonnage local).
 */
export async function getOnboardingAttemptId(): Promise<string> {
  if (!DATALAB_ENABLED) return randomUUID();
  try {
    const existing = await AsyncStorage.getItem(ONBOARDING_ATTEMPT_KEY);
    if (existing) return existing;
    const id = randomUUID();
    await AsyncStorage.setItem(ONBOARDING_ATTEMPT_KEY, id);
    return id;
  } catch {
    return randomUUID();
  }
}

export async function endOnboardingAttempt(): Promise<string | null> {
  if (!DATALAB_ENABLED) return null;
  try {
    const id = await AsyncStorage.getItem(ONBOARDING_ATTEMPT_KEY);
    await AsyncStorage.removeItem(ONBOARDING_ATTEMPT_KEY);
    return id;
  } catch {
    return null;
  }
}

/** « Effacer mes données » : supprime toute trace locale du Data Lab. */
/** Retire tous les accords (statistiques, recherche, assistant), y compris ceux d'anciennes notices. */
export async function clearAllConsents(): Promise<void> {
  await loadConsent();
  await Promise.all([
    AsyncStorage.removeItem(ANALYTICS_CONSENT_KEY),
    AsyncStorage.removeItem(RESEARCH_CONSENT_KEY),
    secureStorage.removeItem(CHATBOT_CONSENT_KEY),
    ...LEGACY_CHATBOT_CONSENT_KEYS.map((key) => secureStorage.removeItem(key)),
  ]).catch(() => undefined);
  consent.analytics = false;
  consent.research = false;
  consent.chatbot = false;
  notifyConsent();
}

export async function purgeDataLab(): Promise<void> {
  await tracker.purgeAll().catch(() => undefined);
  await AsyncStorage.removeItem(ONBOARDING_ATTEMPT_KEY).catch(() => undefined);
}

export const flushDataLab = () => tracker.flush();
