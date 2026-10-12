/**
 * Trace locale du consentement donné à l'accueil (loi n° 2008-12, art. 41.2 :
 * consentement écrit, quel que soit le support, pour les données de santé).
 *
 * Deux accords distincts : les conditions et la politique de confidentialité,
 * et l'enregistrement des données de santé sur le téléphone. La version de la
 * notice et la date sont conservées ; quand la notice change de version,
 * l'accueil redemande l'accord.
 */
import { secureStorage } from './secureStorage';

export const CONSENT_RECORD_KEY = 'saxalwer_consent_record';
export const CURRENT_CONSENT_VERSION = '2026-10';

export type ConsentScope = 'terms' | 'health_data';

export interface ConsentRecord {
  version: string;
  acceptedAt: string;
  scopes: ConsentScope[];
}

export const REQUIRED_SCOPES: ConsentScope[] = ['terms', 'health_data'];

export const buildConsentRecord = (scopes: ConsentScope[], now: Date = new Date()): ConsentRecord => ({
  version: CURRENT_CONSENT_VERSION,
  acceptedAt: now.toISOString(),
  scopes: [...new Set(scopes)].sort(),
});

/** Vrai si l'accord porte sur la notice en vigueur et couvre tous les accords requis. */
export const isConsentCurrent = (record: ConsentRecord | null): boolean =>
  Boolean(
    record &&
      record.version === CURRENT_CONSENT_VERSION &&
      REQUIRED_SCOPES.every((scope) => record.scopes.includes(scope))
  );

export const parseConsentRecord = (raw: unknown): ConsentRecord | null => {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Partial<ConsentRecord>;
  if (typeof value.version !== 'string' || typeof value.acceptedAt !== 'string' || !Array.isArray(value.scopes)) {
    return null;
  }
  return {
    version: value.version,
    acceptedAt: value.acceptedAt,
    scopes: value.scopes.filter((scope): scope is ConsentScope => scope === 'terms' || scope === 'health_data'),
  };
};

export async function loadConsentRecord(): Promise<ConsentRecord | null> {
  try {
    return parseConsentRecord(await secureStorage.getJSON<unknown>(CONSENT_RECORD_KEY));
  } catch {
    return null;
  }
}

export async function saveConsentRecord(scopes: ConsentScope[]): Promise<ConsentRecord> {
  const record = buildConsentRecord(scopes);
  await secureStorage.setJSON(CONSENT_RECORD_KEY, record).catch(() => undefined);
  return record;
}

export async function clearConsentRecord(): Promise<void> {
  await secureStorage.removeItem(CONSENT_RECORD_KEY).catch(() => undefined);
}
