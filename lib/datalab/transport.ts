import type { Transport, TransportBatch, TransportResult } from './tracker';

export interface SupabaseTransportConfig {
  functionsBaseUrl: string;
  publicKey: string;
  /** Jeton de session (anonyme) vérifié côté serveur ; jamais la clé publique seule. */
  getAccessToken(): Promise<string | null>;
  fetchImpl?: typeof fetch;
}

/**
 * Envoi vers la fonction serveur `datalab-ingest`. Un échec (réseau, 401,
 * 429, 5xx) lève une erreur : le traceur garde alors la file pour plus tard.
 * Les événements rejetés comme invalides par le serveur sont considérés comme
 * traités (ils ne deviendront jamais valides) afin de ne pas être renvoyés.
 */
export const createSupabaseTransport = (config: SupabaseTransportConfig): Transport => ({
  async send(batch: TransportBatch): Promise<TransportResult> {
    const token = await config.getAccessToken();
    if (!token) {
      throw new Error('no_session');
    }
    const response = await (config.fetchImpl ?? fetch)(`${config.functionsBaseUrl}/datalab-ingest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        apikey: config.publicKey,
      },
      body: JSON.stringify({ schema_version: 1, events: batch.events, aggregates: batch.aggregates }),
    });
    if (!response.ok) {
      throw new Error(`ingest_status_${response.status}`);
    }
    const data = (await response.json()) as {
      acceptedEventIds?: unknown;
      rejectedEventIds?: unknown;
      aggregatesAccepted?: unknown;
    };
    const ids = (value: unknown) =>
      Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
    return {
      acceptedEventIds: [...ids(data.acceptedEventIds), ...ids(data.rejectedEventIds)],
      aggregatesAccepted: data.aggregatesAccepted === true,
    };
  },
});
