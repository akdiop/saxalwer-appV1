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

export const DATALAB_ENABLED = false;

export const ANALYTICS_CONSENT_KEY = 'saxalwer_analytics_consent_v1';
export const RESEARCH_CONSENT_KEY = 'saxalwer_research_consent_v1';
const CHATBOT_CONSENT_KEY = 'saxalwer_ai_consent_v1';
const ONBOARDING_ATTEMPT_KEY = 'saxalwer_datalab_onboarding_attempt';

const consent: ConsentSnapshot = { analytics: false, chatbot: false, research: false };
let uiLanguage: string = 'fr';
let consentLoaded: Promise<void> | null = null;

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
        consent.analytics = analytics === 'true';
        consent.research = research === 'true';
        // Ne pas écraser un accord donné pendant la lecture (setChatbotConsent).
        consent.chatbot = consent.chatbot || chatbot === 'true';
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

/** Tenu à jour par l'écran chatbot quand l'accord chatbot est donné. */
export const setChatbotConsent = (granted: boolean) => {
  consent.chatbot = granted;
};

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
export async function purgeDataLab(): Promise<void> {
  await tracker.purgeAll().catch(() => undefined);
  await AsyncStorage.removeItem(ONBOARDING_ATTEMPT_KEY).catch(() => undefined);
}

export const flushDataLab = () => tracker.flush();
