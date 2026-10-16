// @ts-nocheck
import webpush from 'npm:web-push@3.6.7';

declare const Deno: { env: { get(name: string): string | undefined } };

export const serviceHeaders = () => {
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim() ?? '';
  return { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
};

export const restUrl = (path: string) => `${Deno.env.get('SUPABASE_URL')?.trim()}/rest/v1/${path}`;

export type PushConfig = { vapid_public: string; vapid_private: string; cron_key: string };

/**
 * Lit la configuration ; au premier appel, génère les clés VAPID et les
 * range en base (jamais en clair hors du serveur, pas de secret à copier).
 */
export async function getPushConfig(): Promise<PushConfig> {
  const read = async () => {
    const response = await fetch(restUrl('push_config?id=eq.true&select=vapid_public,vapid_private,cron_key'), {
      headers: serviceHeaders(),
    });
    const rows = (await response.json().catch(() => [])) as PushConfig[];
    return rows[0];
  };
  let config = await read();
  if (!config) throw new Error('push_config missing');
  if (!config.vapid_public || !config.vapid_private) {
    const keys = webpush.generateVAPIDKeys();
    // Filtre « encore vide » : deux appels simultanés ne s'écrasent pas.
    await fetch(restUrl('push_config?id=eq.true&vapid_public=is.null'), {
      method: 'PATCH',
      headers: serviceHeaders(),
      body: JSON.stringify({ vapid_public: keys.publicKey, vapid_private: keys.privateKey }),
    });
    config = await read();
  }
  return config;
}

export { webpush };
