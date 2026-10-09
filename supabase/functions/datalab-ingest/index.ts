// @ts-nocheck
// PRÉPARATOIRE — NE PAS DÉPLOYER sans validation explicite (collecte Data Lab).
//
// Reçoit les lots d'événements du Data Lab. Exige une session Supabase
// vérifiée (jamais la clé publique seule), applique un quota par session,
// valide chaque élément contre le catalogue (_shared/datalab) et stocke via
// public.datalab_ingest (service_role uniquement). L'identifiant de session
// sert au quota, il n'est jamais transmis au stockage ni journalisé.
import { corsHeaders } from '../_shared/cors.ts';
import { getCallerUserId } from '../_shared/auth.ts';
import { checkRateLimit, getClientIp } from '../_shared/rateLimit.ts';
import { layeredRules, withinAll } from '../_shared/limits.ts';
import { createIngestHandler } from '../_shared/datalab/ingest.ts';

const store = async (events, aggregates) => {
  if (events.length === 0 && aggregates.length === 0) return;
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();
  if (!supabaseUrl || !serviceRoleKey) throw new Error('not_configured');
  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/datalab_ingest`, {
    method: 'POST',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ p_events: events, p_aggregates: aggregates }),
  });
  if (!response.ok) throw new Error(`store_${response.status}`);
};

const handler = createIngestHandler({
  getCallerUserId,
  checkRateLimit,
  store,
  now: () => Date.now(),
  log: (entry) => {
    try {
      console.log(JSON.stringify({ fn: 'datalab-ingest', ...entry }));
    } catch {
      // Un échec de journalisation ne doit pas interrompre la requête.
    }
  },
  corsHeaders,
});

// Quotas par IP et global en plus du quota par session (dans le handler) :
// créer de nouvelles sessions anonymes ne suffit pas à les contourner.
Deno.serve(async (request) => {
  if (request.method === 'POST') {
    const limits = await withinAll(
      layeredRules('datalab-ingest', { userId: null, ip: getClientIp(request) }, { includeUser: false }),
      checkRateLimit
    );
    if (!limits.ok) {
      return new Response(JSON.stringify({ error: 'rate_limited' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
  }
  return handler(request);
});
