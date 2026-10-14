/**
 * Accord « Contribuer aux recommandations de santé publique » : l'utilisatrice
 * accepte que les statistiques anonymes qu'elle partage déjà soient aussi
 * agrégées pour la recherche et pour rédiger des recommandations de politiques
 * publiques en santé sexuelle et reproductive (policy briefs).
 *
 * Finalité distincte des statistiques d'utilisation : accord séparé,
 * désactivé par défaut, révocable, sans effet si les statistiques anonymes
 * sont refusées. Aucune donnée individuelle n'est jamais publiée.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export const POLICY_CONSENT_KEY = 'saxalwer_policy_consent';
export const POLICY_CONSENT_VERSION = '2026-10';

export interface PolicyConsent {
  granted: boolean;
  version: string;
  at: string;
}

export const parsePolicyConsent = (raw: unknown): PolicyConsent | null => {
  if (!raw || typeof raw !== 'object') return null;
  const v = raw as Partial<PolicyConsent>;
  if (typeof v.granted !== 'boolean' || typeof v.version !== 'string' || typeof v.at !== 'string') return null;
  return { granted: v.granted, version: v.version, at: v.at };
};

/** L'accord ne vaut que pour la version actuelle de la notice. */
export const isPolicyConsentActive = (c: PolicyConsent | null, analyticsGranted: boolean): boolean =>
  Boolean(c?.granted && c.version === POLICY_CONSENT_VERSION && analyticsGranted);

export async function loadPolicyConsent(): Promise<PolicyConsent | null> {
  try {
    const raw = await AsyncStorage.getItem(POLICY_CONSENT_KEY);
    return raw ? parsePolicyConsent(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export async function setPolicyConsent(granted: boolean, now: Date = new Date()): Promise<PolicyConsent> {
  const value: PolicyConsent = { granted, version: POLICY_CONSENT_VERSION, at: now.toISOString() };
  if (granted) await AsyncStorage.setItem(POLICY_CONSENT_KEY, JSON.stringify(value));
  else await AsyncStorage.removeItem(POLICY_CONSENT_KEY);
  return value;
}
