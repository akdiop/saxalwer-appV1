// @ts-nocheck
// PRÉPARATOIRE — NE PAS DÉPLOYER ni planifier sans validation explicite.
//
// Calcule les agrégats KPI des périodes closes (public.datalab_event_counts →
// computeSnapshots) et les synchronise vers « Analytics KPI Aggregates ».
//
// Sécurité :
// - appel réservé au serveur (clé service_role exigée, comparée en temps
//   constant) : jamais appelable depuis l'application ;
// - mode simulation par défaut. L'écriture n'a lieu que si le secret
//   DATALAB_AIRTABLE_SYNC_MODE vaut exactement « write ». Le corps de la
//   requête peut forcer la simulation, jamais l'écriture ;
// - jeton et identifiants Airtable lus dans les secrets Supabase, jamais dans
//   le code ni dans les journaux.
import { runSync, createAirtableApi } from '../_shared/datalab/airtableSync.ts';

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const sameSecret = (a, b) => {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

const env = (name) => Deno.env.get(name)?.trim() ?? '';

Deno.serve(async (request) => {
  if (request.method !== 'POST') return json(405, { error: 'method_not_allowed' });

  const serviceRoleKey = env('SUPABASE_SERVICE_ROLE_KEY');
  const token = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!sameSecret(token, serviceRoleKey)) return json(401, { error: 'unauthorized' });

  const config = {
    supabaseUrl: env('SUPABASE_URL'),
    airtableToken: env('AIRTABLE_DATALAB_TOKEN'),
    baseId: env('AIRTABLE_DATALAB_BASE_ID'),
    tables: {
      kpiRegistry: env('AIRTABLE_DATALAB_KPI_TABLE'),
      eventCatalogue: env('AIRTABLE_DATALAB_EVENT_TABLE'),
      aggregates: env('AIRTABLE_DATALAB_AGGREGATES_TABLE'),
    },
  };
  if (!config.supabaseUrl || !config.airtableToken || !config.baseId || Object.values(config.tables).some((t) => !t)) {
    return json(503, { error: 'not_configured' });
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const mode = env('DATALAB_AIRTABLE_SYNC_MODE') === 'write' && body?.mode !== 'dry_run' ? 'write' : 'dry_run';

  const fetchCounts = async (period) => {
    const response = await fetch(`${config.supabaseUrl}/rest/v1/rpc/datalab_event_counts`, {
      method: 'POST',
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ p_start: period.start, p_end: period.end }),
    });
    if (!response.ok) throw new Error(`counts_${response.status}`);
    return response.json();
  };

  try {
    const report = await runSync({
      api: createAirtableApi({ token: config.airtableToken, baseId: config.baseId, fetch }),
      tables: config.tables,
      fetchCounts,
      mode,
      now: () => Date.now(),
      lookback: 1,
      log: (entry) => {
        try {
          console.log(JSON.stringify({ fn: 'datalab-airtable-sync', ...entry }));
        } catch {
          // Un échec de journalisation n'interrompt pas la synchronisation.
        }
      },
    });
    return json(200, report);
  } catch (error) {
    console.log(JSON.stringify({ fn: 'datalab-airtable-sync', error: String(error?.message ?? 'error').slice(0, 40) }));
    return json(502, { error: 'sync_failed' });
  }
});
