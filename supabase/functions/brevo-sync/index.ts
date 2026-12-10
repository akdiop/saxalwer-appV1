// @ts-nocheck
// brevo-sync : ajoute les nouvelles inscriptions du site aux listes Brevo.
// - newsletter_subscriptions  -> liste Newsletter (BREVO_NEWSLETTER_LIST_ID, 5 par défaut), par email ;
// - participation_requests    -> liste Futures testeuses (BREVO_TESTERS_LIST_ID, 6 par défaut),
//   seulement avec consentement, par email ou par numéro (attribut SMS, +221), avec le prénom.
//
// Appelée par les déclencheurs `brevo_sync` (webhooks d'insertion). Elle ne fait
// confiance qu'à l'identifiant de la ligne : la donnée est relue dans la base avec la
// clé service_role. Un appel extérieur ne peut donc ajouter aucune adresse choisie,
// seulement resynchroniser une inscription réelle de moins de 24 h (sans effet,
// l'ajout étant idempotent).
//
// Secrets : BREVO_API_KEY (obligatoire). Brevo : désactiver le blocage des IP
// inconnues pour les clés API (Sécurité > IP autorisées), Supabase changeant d'IP.

const NEWSLETTER_LIST = Number(Deno.env.get('BREVO_NEWSLETTER_LIST_ID') ?? '5');
const TESTERS_LIST = Number(Deno.env.get('BREVO_TESTERS_LIST_ID') ?? '6');
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[A-Z0-9._%+-]{1,64}@[A-Z0-9.-]{1,190}\.[A-Z]{2,24}$/i;
const text = (status, body) => new Response(body, { status });
const log = (evt, extra = {}) => console.log(JSON.stringify({ fn: 'brevo-sync', evt, ...extra }));

/** Numéro sénégalais au format international, ou null. */
export const toPhone = (raw) => {
  const d = String(raw ?? '').replace(/[^0-9]/g, '');
  if (d.length === 9 && /^[37]/.test(d)) return `+221${d}`;
  if (d.length === 12 && d.startsWith('221')) return `+${d}`;
  if (d.length === 14 && d.startsWith('00221')) return `+${d.slice(2)}`;
  return null;
};

const TABLES = {
  newsletter_subscriptions: {
    select: 'email,created_at',
    toContact: (row) => {
      const email = String(row.email ?? '').trim().toLowerCase();
      return EMAIL.test(email) ? { email, listIds: [NEWSLETTER_LIST] } : null;
    },
  },
  participation_requests: {
    select: 'contact,first_name,consent,created_at',
    toContact: (row) => {
      if (row.consent !== true) return null;
      const attributes = {};
      if (row.first_name) attributes.PRENOM = String(row.first_name).trim().slice(0, 100);
      const contact = String(row.contact ?? '').trim();
      if (EMAIL.test(contact)) return { email: contact.toLowerCase(), attributes, listIds: [TESTERS_LIST] };
      const phone = toPhone(contact);
      if (!phone) return null;
      return { attributes: { ...attributes, SMS: phone }, listIds: [TESTERS_LIST] };
    },
  },
};

Deno.serve(async (request) => {
  if (request.method !== 'POST') return text(405, 'method_not_allowed');

  const apiKey = Deno.env.get('BREVO_API_KEY')?.trim() ?? '';
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim() ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim() ?? '';
  if (!apiKey || !supabaseUrl || !serviceRoleKey) {
    log('not_configured');
    return text(503, 'not_configured');
  }

  let table = null;
  let id = null;
  try {
    const body = await request.json();
    if (body?.type === 'INSERT' && TABLES[body?.table]) {
      table = body.table;
      id = body?.record?.id;
    }
  } catch {
    table = null;
  }
  if (!table || typeof id !== 'string' || !UUID.test(id)) return text(400, 'invalid_payload');

  try {
    const lookup = await fetch(`${supabaseUrl}/rest/v1/${table}?id=eq.${id}&select=${TABLES[table].select}`, {
      headers: { apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}` },
    });
    const rows = lookup.ok ? await lookup.json() : [];
    const row = rows[0];
    if (!row) return text(404, 'not_found');
    if (Date.now() - new Date(row.created_at).getTime() > MAX_AGE_MS) return text(409, 'too_old');

    const contact = TABLES[table].toContact(row);
    if (!contact) return text(422, 'not_syncable');

    const res = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ ...contact, updateEnabled: true }),
    });
    if (res.ok) {
      log('synced', { table, status: res.status });
      return text(200, 'ok');
    }
    log('brevo_failed', { table, status: res.status });
    return text(502, 'brevo_failed');
  } catch {
    log('error', { table });
    return text(500, 'error');
  }
});
