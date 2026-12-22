// @ts-nocheck
// airtable-sync : relie les candidatures testeuses d'Airtable à Brevo.
//
// Toutes les 15 minutes (tâche pg_cron `airtable-sync`), la fonction :
//  1. lit les candidatures du formulaire Airtable « Devenir testeuse » ;
//  2. donne un identifiant aléatoire (SW-P-7K3Q) à celles qui n'en ont pas (champ « Participant ID »).
//     Les anciens identifiants séquentiels (SW-P-0001…) sont remplacés, dans Airtable et dans
//     l'attribut Brevo PARTICIPANT_ID des contacts déjà envoyés ;
//  3. envoie chaque nouvelle candidate vers Brevo, avec PRENOM et PARTICIPANT_ID :
//     - 18 ans et plus  -> liste « Futures testeuses » (déclenche l'email de bienvenue) ;
//     - 15-17 ans       -> liste à part (nom Brevo historique « …13-17 ans »), sans automatisation ;
//     - « 13-17 ans »   -> NON envoyée : l'app commence à 15 ans et cette tranche ne dit pas
//                          si la personne a 13-14 ans. L'équipe vérifie l'âge à la main
//                          (compteur age_to_check) ; corriger l'option du formulaire en « 15-17 ».
//  4. envoie chaque nouvelle demande du formulaire « Devenir partenaire » vers la liste
//     « Partenaires » (NOM, ORGANISATION). Le formulaire promet que l'adresse sert uniquement
//     aux échanges sur la collaboration : cette liste ne reçoit pas la newsletter.
//     Chaque nouvelle demande reçoit un accusé de réception à la charte (Resend), une seule fois.
//
// Seules les candidatures qui ont coché « Utilisation de tes informations » partent vers Brevo.
// La table airtable_brevo_sync ne garde que l'identifiant Airtable de la ligne et la date :
// aucune donnée personnelle n'est copiée dans Supabase.
//
// Corps JSON facultatif : { "mode": "inspect" } renvoie seulement des compteurs, sans rien écrire.
//
// Secrets : AIRTABLE_TOKEN (data.records:read, data.records:write, schema.bases:read),
// BREVO_API_KEY, RESEND_API_KEY (accusé de réception des partenaires).

import { sendEmail, SITE } from '../_shared/emailLayout.ts';
import { airtableIds } from '../_shared/airtableIds.ts';
import { isParticipantId, newParticipantId } from '../_shared/participantId.ts';

/** Numéro sénégalais au format international, ou null (même règle que brevo-sync). */
const toPhone = (raw) => {
  const d = String(raw ?? '').replace(/[^0-9]/g, '');
  if (d.length === 9 && /^[37]/.test(d)) return `+221${d}`;
  if (d.length === 12 && d.startsWith('221')) return `+${d}`;
  if (d.length === 14 && d.startsWith('00221')) return `+${d.slice(2)}`;
  return null;
};
// Identifiants Airtable : secret AIRTABLE_IDS (voir _shared/airtableIds.ts).
const IDS = airtableIds();
const BASE = IDS?.base ?? '';
const TABLE = IDS?.testers?.table ?? '';
const F = IDS?.testers?.fields ?? {};
const ID_FIELD_NAME = 'Participant ID';
const TESTERS_LIST = Number(Deno.env.get('BREVO_TESTERS_LIST_ID') ?? '6');
// Nom Brevo historique, gardé tel quel : le changer créerait une nouvelle liste.
const MINORS_LIST_NAME = 'SaxalWér - Futures testeuses 13-17 ans';
const PARTNERS_TABLE = IDS?.partners?.table ?? '';
const P = IDS?.partners?.fields ?? {};
const PARTNERS_LIST_NAME = 'SaxalWér - Partenaires';
const EMAIL = /^[A-Z0-9._%+-]{1,64}@[A-Z0-9.-]{1,190}\.[A-Z]{2,24}$/i;
const text = (status, body) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
const log = (evt, extra = {}) => console.log(JSON.stringify({ fn: 'airtable-sync', evt, ...extra }));

const ageLabel = (age) => String(age?.name ?? age ?? '').trim();
const isMinor = (age) => /^1[3-7]/.test(ageLabel(age));
// Ancienne tranche « 13-17 » : âge minimum de l'app (15 ans) non vérifiable.
const isAgeToCheck = (age) => /^13/.test(ageLabel(age));

Deno.serve(async (request) => {
  if (request.method !== 'POST') return text(405, 'method_not_allowed');
  const at = Deno.env.get('AIRTABLE_TOKEN')?.trim() ?? '';
  const brevo = Deno.env.get('BREVO_API_KEY')?.trim() ?? '';
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim() ?? '';
  const srk = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim() ?? '';
  const resendKey = Deno.env.get('RESEND_API_KEY')?.trim() ?? '';
  if (!at || !brevo || !supabaseUrl || !srk || !IDS) return text(503, 'not_configured');

  let mode = 'run';
  try {
    const body = await request.json();
    if (body?.mode === 'inspect') mode = 'inspect';
  } catch {
    mode = 'run';
  }

  const atHeaders = { Authorization: `Bearer ${at}`, 'Content-Type': 'application/json' };
  const sbHeaders = { apikey: srk, Authorization: `Bearer ${srk}`, 'Content-Type': 'application/json' };
  const brevoHeaders = { 'api-key': brevo, 'Content-Type': 'application/json', accept: 'application/json' };

  try {
    // 1. Champ « Participant ID »
    const meta = await fetch(`https://api.airtable.com/v0/meta/bases/${BASE}/tables`, { headers: atHeaders });
    if (!meta.ok) return text(502, { error: 'airtable_schema', status: meta.status });
    const table = (await meta.json()).tables?.find((t) => t.id === TABLE);
    if (!table) return text(502, { error: 'table_not_found' });
    const idField = table.fields.find((f) => f.name.trim().toLowerCase() === ID_FIELD_NAME.toLowerCase());
    if (!idField) return text(409, { error: 'participant_id_field_missing' });

    // 2. Candidatures
    const records = [];
    let offset = '';
    do {
      const url = `https://api.airtable.com/v0/${BASE}/${TABLE}?returnFieldsByFieldId=true&pageSize=100${offset ? `&offset=${offset}` : ''}`;
      const res = await fetch(url, { headers: atHeaders });
      if (!res.ok) return text(502, { error: 'airtable_records', status: res.status });
      const page = await res.json();
      records.push(...page.records);
      offset = page.offset ?? '';
    } while (offset);
    records.sort((a, b) => String(a.createdTime).localeCompare(String(b.createdTime)));

    // État complet, page par page (l'API REST renvoie au plus 1 000 lignes par réponse).
    const synced = new Set();
    for (let from = 0; ; from += 1000) {
      const res = await fetch(`${supabaseUrl}/rest/v1/airtable_brevo_sync?select=record_id&order=record_id.asc&limit=1000&offset=${from}`, { headers: sbHeaders });
      if (!res.ok) return text(502, { error: 'state_table', status: res.status });
      const rows = await res.json();
      rows.forEach((r) => synced.add(r.record_id));
      if (rows.length < 1000) break;
    }

    const stats = {
      total: records.length,
      with_id: records.filter((r) => isParticipantId(r.fields[idField.id])).length,
      to_replace: records.filter((r) => String(r.fields[idField.id] ?? '').trim() && !isParticipantId(r.fields[idField.id])).length,
      already_synced: records.filter((r) => synced.has(r.id)).length,
      minors: records.filter((r) => isMinor(r.fields[F.age])).length,
      age_to_check: records.filter((r) => isAgeToCheck(r.fields[F.age])).length,
      no_consent: records.filter((r) => r.fields[F.consent] !== true).length,
      adult_email: records.filter((r) => !isMinor(r.fields[F.age]) && EMAIL.test(String(r.fields[F.email] ?? '').trim())).length,
      adult_phone_only: records.filter((r) => !isMinor(r.fields[F.age]) && !EMAIL.test(String(r.fields[F.email] ?? '').trim()) && toPhone(r.fields[F.phone])).length,
    };
    if (mode === 'inspect') return text(200, stats);

    // 3. Identifiants manquants ou à l'ancien format : nouveau code aléatoire, unique dans la table.
    const taken = new Set(records.map((r) => String(r.fields[idField.id] ?? '').trim().toUpperCase()).filter(isParticipantId));
    const toNumber = records.filter((r) => !isParticipantId(r.fields[idField.id]));
    const replaced = []; // lignes qui avaient déjà un identifiant, peut-être déjà envoyé à Brevo
    for (let i = 0; i < toNumber.length; i += 10) {
      const batch = toNumber.slice(i, i + 10).map((r) => {
        if (String(r.fields[idField.id] ?? '').trim()) replaced.push(r);
        r.fields[idField.id] = newParticipantId(taken);
        return { id: r.id, fields: { [idField.id]: r.fields[idField.id] } };
      });
      const res = await fetch(`https://api.airtable.com/v0/${BASE}/${TABLE}`, {
        method: 'PATCH',
        headers: atHeaders,
        body: JSON.stringify({ records: batch, typecast: false }),
      });
      if (!res.ok) return text(502, { error: 'airtable_update', status: res.status });
    }

    // Enregistre qu'une ligne est traitée. En cas d'échec, la ligne sera reprise au passage
    // suivant : l'ajout Brevo est idempotent et ne relance pas l'email de bienvenue.
    let markFailures = 0;
    const mark = async (recordId) => {
      const res = await fetch(`${supabaseUrl}/rest/v1/airtable_brevo_sync`, {
        method: 'POST',
        headers: { ...sbHeaders, Prefer: 'resolution=ignore-duplicates' },
        body: JSON.stringify({ record_id: recordId }),
      }).catch(() => null);
      if (!res?.ok) markFailures++;
      return Boolean(res?.ok);
    };

    const pending = records.filter((r) => !synced.has(r.id));

    // 4. Brevo : attribut PARTICIPANT_ID et liste des mineures
    if (pending.length) {
      await fetch('https://api.brevo.com/v3/contacts/attributes/normal/PARTICIPANT_ID', {
        method: 'POST',
        headers: brevoHeaders,
        body: JSON.stringify({ type: 'text' }),
      }).catch(() => null); // existe déjà : sans effet
    }
    const listCache = {};
    const ensureList = async (name) => {
      if (listCache[name]) return listCache[name];
      const lists = await fetch('https://api.brevo.com/v3/contacts/lists?limit=50', { headers: brevoHeaders }).then((r) => r.json());
      const found = lists.lists?.find((l) => l.name === name);
      if (found) return (listCache[name] = found.id);
      const testers = await fetch(`https://api.brevo.com/v3/contacts/lists/${TESTERS_LIST}`, { headers: brevoHeaders }).then((r) => r.json());
      const created = await fetch('https://api.brevo.com/v3/contacts/lists', {
        method: 'POST',
        headers: brevoHeaders,
        body: JSON.stringify({ name, folderId: testers.folderId }),
      }).then((r) => r.json());
      return (listCache[name] = created.id ?? null);
    };
    const ensureMinorsList = () => ensureList(MINORS_LIST_NAME);

    // Crée ou met à jour un contact. Un numéro déjà connu de Brevo (contact créé par SMS)
    // fait échouer la création : on met alors à jour ce contact par son numéro.
    const upsertContact = async (contact, attributes, listId) => {
      const res = await fetch('https://api.brevo.com/v3/contacts', {
        method: 'POST',
        headers: brevoHeaders,
        body: JSON.stringify({ ...contact, attributes: { ...attributes, ...(contact.attributes ?? {}) }, listIds: [listId], updateEnabled: true }),
      });
      if (res.ok || contact.email || res.status !== 400) return res.ok;
      const phone = contact.attributes?.SMS;
      const put = await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(phone)}?identifierType=phone_id`, {
        method: 'PUT',
        headers: brevoHeaders,
        body: JSON.stringify({ attributes, listIds: [listId] }),
      });
      return put.ok;
    };

    // Contact Brevo d'une candidature : email, sinon numéro sénégalais, sinon rien.
    const contactOf = (f) => {
      const email = String(f[F.email] ?? '').trim().toLowerCase();
      const phone = toPhone(f[F.phone]);
      return EMAIL.test(email) ? { email } : phone ? { attributes: { SMS: phone } } : null;
    };

    const result = { numbered: toNumber.length, replaced: replaced.length, brevo_ids_updated: 0, sent: 0, skipped: 0, age_to_check: 0, failed: 0 };

    // Identifiant remplacé d'une candidate déjà envoyée : mettre à jour PARTICIPANT_ID dans Brevo.
    // Contact absent de Brevo (404) : rien à faire.
    for (const r of replaced) {
      if (!synced.has(r.id) || r.fields[F.consent] !== true) continue;
      const contact = contactOf(r.fields);
      if (!contact) continue;
      const ident = contact.email
        ? `${encodeURIComponent(contact.email)}?identifierType=email_id`
        : `${encodeURIComponent(contact.attributes.SMS)}?identifierType=phone_id`;
      const res = await fetch(`https://api.brevo.com/v3/contacts/${ident}`, {
        method: 'PUT',
        headers: brevoHeaders,
        body: JSON.stringify({ attributes: { PARTICIPANT_ID: r.fields[idField.id] } }),
      }).catch(() => null);
      if (res?.ok) result.brevo_ids_updated++;
      else if (res?.status !== 404) {
        log('brevo_id_update_failed', { status: res?.status ?? 0 });
        result.failed++;
      }
    }

    for (const r of pending) {
      const f = r.fields;
      if (f[F.consent] !== true) {
        result.skipped++;
        continue;
      }
      const attributes = { PARTICIPANT_ID: f[idField.id] };
      if (f[F.pseudo]) attributes.PRENOM = String(f[F.pseudo]).trim().slice(0, 100);
      const contact = contactOf(f);
      if (!contact) {
        await mark(r.id); // ni email ni numéro utilisable : rien à envoyer, ne pas réessayer
        result.skipped++;
        continue;
      }
      if (isAgeToCheck(f[F.age])) {
        // Pas de marque : envoyée plus tard si l'équipe corrige la tranche d'âge.
        log('age_to_check');
        result.age_to_check++;
        continue;
      }
      const listId = isMinor(f[F.age]) ? await ensureMinorsList() : TESTERS_LIST;
      if (!listId) {
        result.failed++;
        continue;
      }
      if (await upsertContact(contact, attributes, listId)) {
        await mark(r.id);
        result.sent++;
      } else {
        log('brevo_failed');
        result.failed++;
      }
    }
    // 5. Partenaires
    const partners = [];
    let pOffset = '';
    do {
      const url = `https://api.airtable.com/v0/${BASE}/${PARTNERS_TABLE}?returnFieldsByFieldId=true&pageSize=100${pOffset ? `&offset=${pOffset}` : ''}`;
      const res = await fetch(url, { headers: atHeaders });
      if (!res.ok) {
        log('partners_read_failed', { status: res.status });
        break;
      }
      const page = await res.json();
      partners.push(...page.records);
      pOffset = page.offset ?? '';
    } while (pOffset);
    const newPartners = partners.filter((r) => !synced.has(r.id));
    result.partners_sent = 0;
    if (newPartners.length) {
      await fetch('https://api.brevo.com/v3/contacts/attributes/normal/ORGANISATION', {
        method: 'POST',
        headers: brevoHeaders,
        body: JSON.stringify({ type: 'text' }),
      }).catch(() => null);
      const listId = await ensureList(PARTNERS_LIST_NAME);
      for (const r of newPartners) {
        const email = String(r.fields[P.email] ?? '').trim().toLowerCase();
        if (!EMAIL.test(email) || !listId) {
          if (!EMAIL.test(email)) await mark(r.id);
          continue;
        }
        const attributes = {};
        if (r.fields[P.name]) attributes.NOM = String(r.fields[P.name]).trim().slice(0, 150);
        if (r.fields[P.org]) attributes.ORGANISATION = String(r.fields[P.org]).trim().slice(0, 200);
        const res = await fetch('https://api.brevo.com/v3/contacts', {
          method: 'POST',
          headers: brevoHeaders,
          body: JSON.stringify({ email, attributes, listIds: [listId], updateEnabled: true }),
        });
        if (res.ok) {
          if (await mark(r.id)) {
            result.partners_sent++;
            if (resendKey) {
              const ack = await sendEmail(resendKey, email, 'Votre demande de partenariat a bien été reçue | SaxalWér', {
                eyebrow: 'Partenariats',
                title: 'Votre demande de partenariat a bien été reçue',
                paragraphs: [
                  'Bonjour,',
                  "Merci pour votre intérêt à collaborer avec SaxalWér. Votre proposition a bien été reçue par notre équipe.",
                  "Nous l'étudierons attentivement et reviendrons vers vous dans les meilleurs délais. Pour toute question, vous pouvez écrire à contact@saxalwer.com.",
                  "À bientôt,\nL'équipe SaxalWér",
                ],
                button: { label: 'Découvrir SaxalWér', url: SITE },
              }).catch(() => null);
              if (ack?.ok) result.partner_acks = (result.partner_acks ?? 0) + 1;
              else log('partner_ack_failed', { status: ack?.status ?? 0 });
            }
          }
        } else {
          log('brevo_partner_failed', { status: res.status });
          result.failed++;
        }
      }
    }

    result.state_write_failures = markFailures;
    log('done', result);
    return text(markFailures ? 207 : 200, result);
  } catch (err) {
    log('error', { detail: String(err?.message ?? err).slice(0, 80) });
    return text(500, 'error');
  }
});
