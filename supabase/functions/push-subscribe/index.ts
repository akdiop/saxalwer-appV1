// @ts-nocheck
import { corsHeaders } from '../_shared/cors.ts';
import { getPushConfig, restUrl, serviceHeaders } from '../_shared/pushConfig.ts';
import { checkRateLimit, hashedIpKey } from '../_shared/rateLimit.ts';

declare const Deno: { serve: (handler: (request: Request) => Promise<Response>) => void };

// Déploiement : `supabase functions deploy push-subscribe --no-verify-jwt`
// (appelée avec la clé publique seule, sans session ; limitée par IP).
// Abonnement aux notifications web. Stocke seulement l'adresse d'envoi,
// ses clés, l'heure et le fuseau : aucun identifiant de compte, aucune
// donnée de santé (le texte est préparé sur le téléphone).

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

const validTimeZone = (tz: unknown): tz is string => {
  if (typeof tz !== 'string' || tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat('fr', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

const validEndpoint = (value: unknown): value is string => {
  if (typeof value !== 'string' || value.length > 1024) return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

const validKey = (value: unknown) => typeof value === 'string' && value.length > 0 && value.length <= 256;

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  // IP partagée par beaucoup de téléphones : limite large, clé hachée.
  const allowed = await checkRateLimit(await hashedIpKey('push-subscribe', request), 300, 60 * 60 * 1000);
  if (!allowed) return json({ error: 'Too many requests' }, 429);

  const body = await request.json().catch(() => ({}));

  if (body.action === 'config') {
    const config = await getPushConfig();
    return json({ publicKey: config.vapid_public });
  }

  if (body.action === 'subscribe') {
    const sub = body.subscription ?? {};
    const hour = Number(body.hour);
    if (!validEndpoint(sub.endpoint) || !validKey(sub.keys?.p256dh) || !validKey(sub.keys?.auth)) {
      return json({ error: 'Invalid subscription' }, 400);
    }
    if (!Number.isInteger(hour) || hour < 0 || hour > 23) return json({ error: 'Invalid hour' }, 400);
    const tz = validTimeZone(body.tz) ? body.tz : 'Africa/Dakar';
    const response = await fetch(restUrl('push_subscriptions?on_conflict=endpoint'), {
      method: 'POST',
      headers: { ...serviceHeaders(), Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({
        endpoint: sub.endpoint,
        p256dh: sub.keys.p256dh,
        auth: sub.keys.auth,
        hour,
        tz,
        updated_at: new Date().toISOString(),
      }),
    });
    return response.ok ? json({ ok: true }) : json({ error: 'Storage failed' }, 500);
  }

  if (body.action === 'unsubscribe') {
    if (!validEndpoint(body.endpoint)) return json({ error: 'Invalid endpoint' }, 400);
    await fetch(restUrl(`push_subscriptions?endpoint=eq.${encodeURIComponent(body.endpoint)}`), {
      method: 'DELETE',
      headers: serviceHeaders(),
    });
    return json({ ok: true });
  }

  return json({ error: 'Unknown action' }, 400);
});
