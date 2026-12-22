// @ts-nocheck
// daily-recap : récapitulatif HEBDOMADAIRE des entrées du site, envoyé à
// contact@saxalwer.com (à la charte, comme les autres e-mails automatiques).
//
// Appelée chaque lundi par la tâche pg_cron `weekly-recap` (8 h, heure de Dakar).
// Elle n'envoie qu'à l'adresse interne, une seule fois par 6 jours (table recap_state,
// que la purge quotidienne de api_rate_limits ne touche pas),
// et seulement s'il y a eu au moins une nouvelle entrée : un appel extérieur ne
// peut donc rien faire d'autre que déclencher, au plus, le récapitulatif de la semaine.
import { airtableIds } from '../_shared/airtableIds.ts';
import { sendEmail } from '../_shared/emailLayout.ts';

const INBOX = 'contact@saxalwer.com';
const BREVO_LISTS_URL = 'https://app.brevo.com/contact/list-listing';
const LIST_ID = Number(Deno.env.get('BREVO_NEWSLETTER_LIST_ID') ?? '5');
const PERIOD_MS = 7 * 24 * 60 * 60 * 1000;
const WINDOW_MS = 6 * 24 * 60 * 60 * 1000;
const text = (status, body) => new Response(body, { status });

const OTHER_TABLES = [
  ['contact_messages', 'Messages contact'],
  ['participation_requests', 'Demandes de participation aux tests'],
  ['partner_requests', 'Demandes de partenariat'],
  ['health_professionals', "Demandes d'adhésion à l'annuaire"],
];

// Formulaires Airtable (testeuses, partenaires), comptés sur la même période.
// Identifiants : secret AIRTABLE_IDS (voir _shared/airtableIds.ts). Sans lui,
// la partie Airtable du récap est simplement omise.
const AIRTABLE_IDS = airtableIds();
const AIRTABLE_BASE = AIRTABLE_IDS?.base ?? '';
const AIRTABLE_TABLES = AIRTABLE_IDS
  ? [
      [AIRTABLE_IDS.testers.table, 'Candidatures testeuses (Airtable)', AIRTABLE_IDS.testers.fields?.age ?? null],
      [AIRTABLE_IDS.partners.table, 'Demandes de partenariat (Airtable)', null],
    ]
  : [];

const time = (value) => {
  try {
    return new Date(value).toLocaleString('fr-FR', { timeZone: 'Africa/Dakar', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch {
    return String(value);
  }
};

Deno.serve(async (request) => {
  if (request.method !== 'POST') return text(405, 'method_not_allowed');
  const resendApiKey = Deno.env.get('RESEND_API_KEY')?.trim() ?? '';
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim() ?? '';
  const srk = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim() ?? '';
  if (!resendApiKey || !supabaseUrl || !srk) return text(503, 'not_configured');

  const headers = { apikey: srk, Authorization: `Bearer ${srk}` };
  const since = new Date(Date.now() - PERIOD_MS).toISOString();
  // Une requête qui échoue interrompt le récap : mieux vaut aucun envoi qu'un récap faux.
  const get = async (path) => {
    const res = await fetch(`${supabaseUrl}/rest/v1/${path}`, { headers });
    if (!res.ok) throw new Error(`query_failed:${res.status}`);
    return await res.json();
  };
  // Réserve l'envoi de la semaine de façon atomique : la ligne n'est mise à jour que si
  // le dernier envoi date de plus de 6 jours. Renvoie l'ancienne date (pour annuler) ou null.
  const claimWeek = async () => {
    const cutoff = new Date(Date.now() - WINDOW_MS).toISOString();
    const before = await get(`recap_state?id=eq.weekly&select=last_sent_at`);
    const res = await fetch(`${supabaseUrl}/rest/v1/recap_state?id=eq.weekly&last_sent_at=lt.${cutoff}`, {
      method: 'PATCH',
      headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ last_sent_at: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(`claim_failed:${res.status}`);
    const rows = await res.json();
    return rows.length ? (before?.[0]?.last_sent_at ?? '1970-01-01T00:00:00Z') : null;
  };
  const releaseWeek = (previous) =>
    fetch(`${supabaseUrl}/rest/v1/recap_state?id=eq.weekly`, {
      method: 'PATCH',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ last_sent_at: previous }),
    }).catch(() => null);

  try {
    const signups = await get(`newsletter_subscriptions?created_at=gte.${since}&select=email,language,created_at&order=created_at.asc`);
    const counts = [];
    for (const [table, label] of OTHER_TABLES) {
      const rows = await get(`${table}?created_at=gte.${since}&select=id`);
      counts.push([label, rows.length]);
    }
    // Airtable : facultatif. En cas d'échec, le récap le signale au lieu d'afficher zéro.
    const airtableToken = Deno.env.get('AIRTABLE_TOKEN')?.trim() ?? '';
    const airtable = [];
    let airtableTotal = 0;
    if (airtableToken) {
      const formula = encodeURIComponent(`IS_AFTER(CREATED_TIME(), '${since}')`);
      for (const [table, label, ageField] of AIRTABLE_TABLES) {
        try {
          let n = 0;
          let minors = 0;
          let offset = '';
          do {
            const url = `https://api.airtable.com/v0/${AIRTABLE_BASE}/${table}?returnFieldsByFieldId=true&pageSize=100&filterByFormula=${formula}${ageField ? `&fields%5B%5D=${ageField}` : ''}${offset ? `&offset=${offset}` : ''}`;
            const res = await fetch(url, { headers: { Authorization: `Bearer ${airtableToken}` } });
            if (!res.ok) throw new Error(`airtable_${res.status}`);
            const page = await res.json();
            n += page.records.length;
            if (ageField) minors += page.records.filter((r) => /^13/.test(String(r.fields?.[ageField]?.name ?? r.fields?.[ageField] ?? ''))).length;
            offset = page.offset ?? '';
          } while (offset);
          airtable.push([label, minors ? `${n} (dont ${minors} de 13 à 17 ans)` : String(n)]);
          airtableTotal += n;
        } catch {
          airtable.push([label, 'non disponible']);
        }
      }
    }

    const otherTotal = counts.reduce((n, [, c]) => n + c, 0) + airtableTotal;
    if (signups.length === 0 && otherTotal === 0) return text(200, 'nothing_new');

    // Une seule fois par semaine, même si la fonction est appelée plusieurs fois.
    const previous = await claimWeek();
    if (previous === null) return text(200, 'already_sent');

    let listSize = null;
    const brevoKey = Deno.env.get('BREVO_API_KEY')?.trim() ?? '';
    if (brevoKey) {
      try {
        const res = await fetch(`https://api.brevo.com/v3/contacts/lists/${LIST_ID}`, { headers: { 'api-key': brevoKey, accept: 'application/json' } });
        if (res.ok) listSize = (await res.json())?.uniqueSubscribers ?? null;
      } catch {
        listSize = null;
      }
    }

    const sections = [];
    sections.push({
      title: `Newsletter : ${signups.length} nouvelle${signups.length > 1 ? 's' : ''} inscription${signups.length > 1 ? 's' : ''}`,
      fields: signups.length
        ? signups.map((s) => [time(s.created_at), `${s.email}${s.language && s.language !== 'fr' ? ` (${s.language})` : ''}`])
        : [['Aucune', '']],
    });
    if (listSize !== null) sections.push({ fields: [['Total de la liste Brevo Newsletter', String(listSize)]] });
    sections.push({ title: 'Autres formulaires (7 jours)', fields: counts.map(([label, c]) => [label, String(c)]) });
    if (airtable.length) sections.push({ title: 'Formulaires Airtable (7 jours)', fields: airtable });

    const subject = `Récap de la semaine : ${signups.length} inscription${signups.length > 1 ? 's' : ''} newsletter${otherTotal ? `, ${otherTotal} autre${otherTotal > 1 ? 's' : ''} demande${otherTotal > 1 ? 's' : ''}` : ''} | SaxalWér`;
    const res = await sendEmail(resendApiKey, INBOX, subject, {
      eyebrow: 'Récapitulatif hebdomadaire',
      title: 'Ce qui s’est passé sur le site cette semaine',
      paragraphs: [
        'Les nouvelles inscrites à la newsletter sont ajoutées automatiquement à la liste Brevo et reçoivent l’email de bienvenue. Les demandes du site ont fait l’objet d’une notification séparée. Les candidatures et demandes Airtable sont dans ta base Airtable et dans les listes Brevo correspondantes.',
      ],
      sections,
      button: { label: 'Ouvrir mes listes Brevo', url: BREVO_LISTS_URL },
      footnote: 'Récapitulatif interne SaxalWér',
    });
    if (!res.ok) {
      console.log(JSON.stringify({ fn: 'daily-recap', evt: 'send_failed', status: res.status }));
      await releaseWeek(previous);
      return text(502, 'send_failed');
    }
    return text(200, 'sent');
  } catch (err) {
    console.log(JSON.stringify({ fn: 'daily-recap', evt: 'error', detail: String(err?.message ?? err).slice(0, 80) }));
    return text(500, 'error');
  }
});
