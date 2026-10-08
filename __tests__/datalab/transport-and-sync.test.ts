import fs from 'fs';
import path from 'path';

import { createSupabaseTransport } from '../../lib/datalab/transport';

const batch = {
  events: [
    {
      event_id: 'a',
      event: 'article_opened' as const,
      schema_version: 1 as const,
      stream: 'usage' as const,
      occurred_on: '2026-10-07',
      app_version: '1.0.0',
      ui_language: 'fr' as const,
      props: {},
    },
  ],
  aggregates: [],
};

const response = (status: number, body: unknown) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response;

describe('transport vers datalab-ingest', () => {
  it('envoie le jeton de session et la clé publique, jamais sans session', async () => {
    const fetchImpl = jest.fn(async () =>
      response(200, { acceptedEventIds: ['a'], rejectedEventIds: ['b'], aggregatesAccepted: true })
    );
    const transport = createSupabaseTransport({
      functionsBaseUrl: 'https://p.supabase.co/functions/v1',
      publicKey: 'pk',
      getAccessToken: async () => 'jwt',
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    const result = await transport.send(batch);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://p.supabase.co/functions/v1/datalab-ingest');
    expect(init.headers).toMatchObject({ Authorization: 'Bearer jwt', apikey: 'pk' });
    expect(JSON.parse(String(init.body))).toEqual({ schema_version: 1, ...batch });
    expect(result).toEqual({ acceptedEventIds: ['a', 'b'], aggregatesAccepted: true });

    const noSession = createSupabaseTransport({
      functionsBaseUrl: 'https://p.supabase.co/functions/v1',
      publicKey: 'pk',
      getAccessToken: async () => null,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    await expect(noSession.send(batch)).rejects.toThrow('no_session');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it.each([401, 429, 503])('lève une erreur sur un statut %i (la file est conservée)', async (status) => {
    const transport = createSupabaseTransport({
      functionsBaseUrl: 'https://p',
      publicKey: 'pk',
      getAccessToken: async () => 'jwt',
      fetchImpl: (async () => response(status, {})) as unknown as typeof fetch,
    });
    await expect(transport.send(batch)).rejects.toThrow(`ingest_status_${status}`);
  });
});

describe('code partagé avec la fonction serveur', () => {
  it('les copies de supabase/functions/_shared/datalab sont à jour (npm run sync:datalab)', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { expected, TARGET_DIR } = require('../../scripts/sync-datalab-shared.js');
    for (const [file, content] of Object.entries(expected() as Record<string, string>)) {
      expect(fs.readFileSync(path.join(TARGET_DIR, file), 'utf8')).toBe(content);
    }
  });
});
