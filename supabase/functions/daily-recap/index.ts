// @ts-nocheck
// daily-recap : récapitulatif HEBDOMADAIRE des entrées du site, envoyé à
// contact@saxalwer.com (à la charte, comme les autres e-mails automatiques).
//
// Appelée chaque lundi par la tâche pg_cron `weekly-recap` (8 h, heure de Dakar).
// Elle n'envoie qu'à l'adresse interne, une seule fois par 6 jours (api_rate_limits),
// et seulement s'il y a eu au moins une nouvelle entrée : un appel extérieur ne
// peut donc rien faire d'autre que déclencher, au plus, le récapitulatif de la semaine.
import { checkRateLimit } from '../_shared/rateLimit.ts';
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
  const get = async (path) => {
    const res = await fetch(`${supabaseUrl}/rest/v1/${path}`, { headers });
    return res.ok ? await res.json() : null;
  };

  try {
    const signups = (await get(`newsletter_subscriptions?created_at=gte.${since}&select=email,language,created_at&order=created_at.asc`)) ?? [];
    const counts = [];
    for (const [table, label] of OTHER_TABLES) {
      const rows = (await get(`${table}?created_at=gte.${since}&select=id`)) ?? [];
      counts.push([label, rows.length]);
    }
    const otherTotal = counts.reduce((n, [, c]) => n + c, 0);
    if (signups.length === 0 && otherTotal === 0) return text(200, 'nothing_new');

    // Une seule fois par semaine, même si la fonction est appelée plusieurs fois.
    if (!(await checkRateLimit('recap:weekly', 1, WINDOW_MS))) return text(200, 'already_sent');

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

    const subject = `Récap de la semaine : ${signups.length} inscription${signups.length > 1 ? 's' : ''} newsletter${otherTotal ? `, ${otherTotal} autre${otherTotal > 1 ? 's' : ''} demande${otherTotal > 1 ? 's' : ''}` : ''} | SaxalWér`;
    const res = await sendEmail(resendApiKey, INBOX, subject, {
      eyebrow: 'Récapitulatif hebdomadaire',
      title: 'Ce qui s’est passé sur le site cette semaine',
      paragraphs: [
        'Les nouvelles inscrites à la newsletter sont ajoutées automatiquement à la liste Brevo et reçoivent l’email de bienvenue. Les autres demandes ont fait l’objet d’une notification séparée au moment de leur arrivée.',
      ],
      sections,
      button: { label: 'Ouvrir mes listes Brevo', url: BREVO_LISTS_URL },
      footnote: 'Récapitulatif interne SaxalWér',
    });
    if (!res.ok) {
      console.log(JSON.stringify({ fn: 'daily-recap', evt: 'send_failed', status: res.status }));
      return text(502, 'send_failed');
    }
    return text(200, 'sent');
  } catch {
    console.log(JSON.stringify({ fn: 'daily-recap', evt: 'error' }));
    return text(500, 'error');
  }
});
