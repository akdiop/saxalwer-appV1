// @ts-nocheck
// airtable-import : reprise ponctuelle des demandes de participation enregistrées dans
// Supabase (ancien formulaire du site) vers la table Airtable des candidatures testeuses.
// Exécutée une seule fois (verrou recap_state 'airtable_import'), puis neutralisée.
// Les lignes créées sont ensuite numérotées et envoyées vers Brevo par airtable-sync.

const BASE = 'appXMF9cGz2rgksQ6';
const TABLE = 'tblzWpUCHODDdW47b';
const F = {
  pseudo: 'fldbK97PovqAqD7wl',
  age: 'fldHZzuoBRAi9ekbd',
  region: 'fldCkr8O5QivZNKk9',
  language: 'fldOg2PnyZQqQdAK2',
  phone: 'fld3uGAVbG2tJhCGQ',
  email: 'fldfgPyF1Ojut6V1E',
  channel: 'fldTprbaiMK6geRXO',
  source: 'fld5q5dQ5AH2kNUTx',
  consent: 'fldJX4iC5StI0SjGK',
};
const REGIONS = ['Dakar', 'Diourbel', 'Fatick', 'Kaffrine', 'Kaolack', 'Kédougou', 'Kolda', 'Louga', 'Matam', 'Saint-Louis', 'Sédhiou', 'Tambacounda', 'Thiès', 'Ziguinchor'];
const EMAIL = /^[A-Z0-9._%+-]{1,64}@[A-Z0-9.-]{1,190}\.[A-Z]{2,24}$/i;
const plain = (v) => String(v ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const ageBracket = (n) => {
  const a = Number(n);
  if (!Number.isFinite(a)) return undefined;
  if (a < 18) return '13–17';
  if (a < 25) return '18–24';
  if (a < 35) return '25–34';
  if (a < 50) return '35–49';
  return '50+';
};
const language = (v) => {
  const l = plain(v);
  if (l.includes('wol') && l.includes('fr')) return 'Les deux';
  if (l.includes('wol')) return 'Wolof';
  if (l.includes('fr')) return 'Français';
  return undefined;
};
const toPhone = (raw) => {
  const d = String(raw ?? '').replace(/[^0-9]/g, '');
  if (d.length === 9 && /^[37]/.test(d)) return `+221${d}`;
  if (d.length === 12 && d.startsWith('221')) return `+${d}`;
  if (d.length === 14 && d.startsWith('00221')) return `+${d.slice(2)}`;
  return null;
};
const text = (status, body) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });

Deno.serve(async (request) => {
  if (request.method !== 'POST') return text(405, 'method_not_allowed');
  const at = Deno.env.get('AIRTABLE_TOKEN')?.trim() ?? '';
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim() ?? '';
  const srk = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim() ?? '';
  if (!at || !supabaseUrl || !srk) return text(503, 'not_configured');
  const sb = { apikey: srk, Authorization: `Bearer ${srk}`, 'Content-Type': 'application/json' };

  // Verrou : une seule exécution.
  const lock = await fetch(`${supabaseUrl}/rest/v1/recap_state`, {
    method: 'POST',
    headers: { ...sb, Prefer: 'return=representation,resolution=ignore-duplicates' },
    body: JSON.stringify({ id: 'airtable_import', last_sent_at: new Date().toISOString() }),
  });
  if (!lock.ok) return text(502, 'lock_failed');
  if ((await lock.json()).length === 0) return text(409, 'already_done');

  const rowsRes = await fetch(`${supabaseUrl}/rest/v1/participation_requests?consent=is.true&select=first_name,age,city,preferred_language,contact,created_at&order=created_at.asc`, { headers: sb });
  if (!rowsRes.ok) return text(502, 'read_failed');
  const rows = await rowsRes.json();

  const records = rows.map((r) => {
    const fields = { [F.pseudo]: String(r.first_name ?? '').trim().slice(0, 100) || 'Testeuse', [F.consent]: true, [F.source]: 'Site / formulaire' };
    const age = ageBracket(r.age);
    if (age) fields[F.age] = age;
    const region = REGIONS.find((g) => plain(g) === plain(r.city));
    if (region) fields[F.region] = region;
    const lang = language(r.preferred_language);
    if (lang) fields[F.language] = lang;
    const contact = String(r.contact ?? '').trim();
    if (EMAIL.test(contact)) {
      fields[F.email] = contact.toLowerCase();
      fields[F.channel] = 'Email';
    } else if (toPhone(contact)) {
      fields[F.phone] = toPhone(contact);
    }
    return { fields };
  });

  let created = 0;
  for (let i = 0; i < records.length; i += 10) {
    const res = await fetch(`https://api.airtable.com/v0/${BASE}/${TABLE}?returnFieldsByFieldId=true`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${at}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ records: records.slice(i, i + 10), typecast: false }),
    });
    if (!res.ok) return text(502, { error: 'airtable_create', status: res.status, created, detail: (await res.text()).slice(0, 300) });
    created += (await res.json()).records.length;
  }
  return text(200, { read: rows.length, created });
});
