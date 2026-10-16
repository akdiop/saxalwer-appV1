// @ts-nocheck
import { getPushConfig, restUrl, serviceHeaders, webpush } from '../_shared/pushConfig.ts';

declare const Deno: { serve: (handler: (request: Request) => Promise<Response>) => void };

// Déploiement : `supabase functions deploy push-dispatch --no-verify-jwt`
// (l'accès est contrôlé par x-cron-key, pas par un JWT).
// Appelée toutes les heures par pg_cron (clé partagée dans push_config).
// Envoie un signal neutre aux abonnements dont c'est l'heure locale, une
// fois par jour. Le contenu affiché est choisi par le téléphone.

type Subscription = { endpoint: string; p256dh: string; auth: string; hour: number; tz: string; last_sent_on: string | null };

const sameSecret = (a: string, b: string): boolean => {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

const localParts = (tz: string, now: Date) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return { date: `${get('year')}-${get('month')}-${get('day')}`, hour: Number(get('hour')) };
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (request: Request) => {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const config = await getPushConfig();
  if (!sameSecret(request.headers.get('x-cron-key') ?? '', config.cron_key)) return json({ error: 'Unauthorized' }, 401);

  webpush.setVapidDetails('mailto:contact@saxalwer.com', config.vapid_public, config.vapid_private);

  const now = new Date();
  let sent = 0;
  let failed = 0;
  const pageSize = 500;
  // Suppressions après le parcours, pour ne pas décaler la pagination.
  const expired: string[] = [];

  for (let offset = 0; ; offset += pageSize) {
    const response = await fetch(
      restUrl(`push_subscriptions?select=endpoint,p256dh,auth,hour,tz,last_sent_on&order=endpoint&limit=${pageSize}&offset=${offset}`),
      { headers: serviceHeaders() }
    );
    const rows = (await response.json().catch(() => [])) as Subscription[];
    if (!Array.isArray(rows) || rows.length === 0) break;

    for (const row of rows) {
      const local = localParts(row.tz || 'Africa/Dakar', now);
      if (local.hour !== row.hour || row.last_sent_on === local.date) continue;
      try {
        await webpush.sendNotification(
          { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
          JSON.stringify({ t: 'daily' }),
          { TTL: 6 * 3600, urgency: 'normal' }
        );
        sent += 1;
        await fetch(restUrl(`push_subscriptions?endpoint=eq.${encodeURIComponent(row.endpoint)}`), {
          method: 'PATCH',
          headers: serviceHeaders(),
          body: JSON.stringify({ last_sent_on: local.date }),
        });
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        // Abonnement expiré ou retiré par le téléphone : on efface l'adresse.
        if (status === 404 || status === 410) {
          expired.push(row.endpoint);
        } else {
          failed += 1;
        }
      }
    }
    if (rows.length < pageSize) break;
  }

  for (const endpoint of expired) {
    await fetch(restUrl(`push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`), {
      method: 'DELETE',
      headers: serviceHeaders(),
    });
  }

  return json({ sent, removed: expired.length, failed });
});
