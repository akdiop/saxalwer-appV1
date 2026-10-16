// @ts-nocheck
import { corsHeaders } from '../_shared/cors.ts';
import { checkRateLimit, hashedIpKey } from '../_shared/rateLimit.ts';

declare const Deno: {
  serve: (handler: (request: Request) => Promise<Response>) => void;
  env: { get(name: string): string | undefined };
};

// Déploiement : `supabase functions deploy usage-ping --no-verify-jwt`
// (appelée avec la clé publique seule, sans session ; limitée par IP).
// Compteur d'usage anonyme : ajoute 1 aux totaux du jour (usage_daily).
// Rien n'est conservé sur la requête elle-même (ni IP, ni identifiant) ;
// l'IP ne sert qu'à la limite anti-abus, dans api_rate_limits.

const PLATFORMS = new Set(['web-installed', 'web-browser', 'ios', 'android']);
const BUCKETS = new Set(['1', '2-3', '4+']);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

// Jour au Sénégal : le serveur fixe la date, pas le téléphone.
const dakarDay = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Dakar', year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date()
  );

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  // Limite large : beaucoup de téléphones partagent une même IP publique
  // (réseau mobile, Wi-Fi) ; elle ne sert qu'à freiner un envoi en masse.
  const allowed = await checkRateLimit(await hashedIpKey('usage-ping', request), 1000, 60 * 60 * 1000);
  if (!allowed) return json({ error: 'Too many requests' }, 429);

  const body = await request.json().catch(() => ({}));
  if (!PLATFORMS.has(body.platform) || !BUCKETS.has(body.bucket) || typeof body.first !== 'boolean') {
    return json({ error: 'Invalid payload' }, 400);
  }

  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim() ?? '';
  const response = await fetch(`${Deno.env.get('SUPABASE_URL')?.trim()}/rest/v1/rpc/usage_increment`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_day: dakarDay(), p_platform: body.platform, p_bucket: body.bucket, p_first: body.first }),
  });
  return response.ok ? json({ ok: true }) : json({ error: 'Storage failed' }, 500);
});
