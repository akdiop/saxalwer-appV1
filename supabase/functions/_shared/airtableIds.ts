// Identifiants Airtable (base, tables, champs) des formulaires testeuses et
// partenaires. Ils ne sont pas écrits dans le code : ils viennent du secret
// AIRTABLE_IDS (JSON) de Supabase, comme AIRTABLE_TOKEN. Forme attendue :
// {
//   "base": "app…",
//   "testers":  { "table": "tbl…", "fields": { "pseudo": "fld…", "age": "fld…", "channel": "fld…",
//                 "email": "fld…", "phone": "fld…", "consent": "fld…", "region": "fld…",
//                 "language": "fld…", "source": "fld…" } },
//   "partners": { "table": "tbl…", "fields": { "org": "fld…", "name": "fld…", "email": "fld…" } }
// }
// Sans ce secret (ou s'il est mal formé), les fonctions qui en ont besoin
// répondent « not_configured » au lieu d'écrire au mauvais endroit.

const ID = /^(app|tbl|fld)[A-Za-z0-9]{14}$/;

export function airtableIds() {
  try {
    const raw = Deno.env.get('AIRTABLE_IDS');
    if (!raw) return null;
    const v = JSON.parse(raw);
    const ok =
      ID.test(v?.base ?? '') &&
      ID.test(v?.testers?.table ?? '') &&
      ID.test(v?.partners?.table ?? '') &&
      Object.values(v?.testers?.fields ?? {}).every((f) => ID.test(String(f))) &&
      Object.values(v?.partners?.fields ?? {}).every((f) => ID.test(String(f)));
    return ok ? v : null;
  } catch {
    return null;
  }
}
