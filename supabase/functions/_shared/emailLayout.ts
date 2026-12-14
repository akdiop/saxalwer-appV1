// @ts-nocheck
// Mise en page commune de tous les e-mails automatiques SaxalWér envoyés par
// les fonctions (notifications internes, accusés de réception, récapitulatif).
// Charte : vert #1A3C34, cacao #4A2F27, beige #F7F0DE, cuivre #B5622A.

export const LOGO = 'https://img.mailinblue.com/11360376/images/content_library/original/6a79fb51d70102034a579474.png';
export const SITE = 'https://www.saxalwer.com';
export const FROM = 'SaxalWér <contact@saxalwer.com>';

const GREEN = '#1A3C34';
const COCOA = '#4A2F27';
const BEIGE = '#F7F0DE';
const COPPER = '#B5622A';
const SANS = 'Arial, Helvetica, sans-serif';
const SERIF = "Georgia, 'Times New Roman', serif";

export const esc = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const nl2br = (value: string) => esc(value).replace(/\n/g, '<br />');

export type Field = [string, string];
export type Section = { title?: string; fields: Field[] };

/**
 * E-mail HTML à la charte. `paragraphs` est du texte brut (échappé ici),
 * `sections` des tableaux libellé / valeur, `button` un lien d'action.
 */
export function renderEmail(opts: {
  eyebrow?: string;
  title: string;
  paragraphs?: string[];
  sections?: Section[];
  button?: { label: string; url: string };
  footnote?: string;
}): string {
  const p = (t: string) =>
    `<p style="margin:0 0 14px;font-family:${SANS};font-size:15px;line-height:1.7;color:${COCOA};">${nl2br(t)}</p>`;
  const sectionHtml = (s: Section) =>
    (s.title
      ? `<p style="margin:18px 0 8px;font-family:${SANS};font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;color:${COPPER};">${esc(s.title)}</p>`
      : '') +
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse;">` +
    s.fields
      .map(
        ([k, v]) =>
          `<tr><td valign="top" style="padding:7px 12px 7px 0;width:38%;font-family:${SANS};font-size:14px;line-height:1.5;color:#6B5A52;border-bottom:1px solid #EDE6D6;">${esc(k)}</td>` +
          `<td valign="top" style="padding:7px 0;font-family:${SANS};font-size:14px;line-height:1.5;color:${COCOA};border-bottom:1px solid #EDE6D6;">${nl2br(v)}</td></tr>`,
      )
      .join('') +
    `</table>`;
  const button = opts.button
    ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:26px auto 4px;"><tr><td align="center" style="background-color:${GREEN};border-radius:30px;padding:13px 28px;"><a href="${esc(opts.button.url)}" target="_blank" style="display:block;font-family:${SANS};font-size:15px;font-weight:bold;color:#FFFFFF;text-decoration:none;">${esc(opts.button.label)}</a></td></tr></table>`
    : '';
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(opts.title)}</title></head>
<body style="margin:0;padding:0;background-color:#FFFFFF;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" style="padding:0 10px;">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;">
<tr><td style="padding:28px 32px 8px;text-align:center;"><a href="${SITE}" target="_blank"><img src="${LOGO}" alt="SaxalWér" width="80" style="width:80px;height:auto;display:inline-block;border:0;" /></a></td></tr>
<tr><td style="padding:12px 32px 28px;">
${opts.eyebrow ? `<p style="margin:0 0 6px;font-family:${SANS};font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;color:${COPPER};">${esc(opts.eyebrow)}</p>` : ''}
<h1 style="margin:0 0 16px;font-family:${SERIF};font-size:24px;line-height:1.3;color:${GREEN};">${esc(opts.title)}</h1>
${(opts.paragraphs ?? []).map(p).join('')}
${(opts.sections ?? []).map(sectionHtml).join('')}
${button}
</td></tr>
<tr><td style="background-color:${BEIGE};padding:22px 32px;text-align:center;">
<p style="margin:0 0 6px;font-family:${SANS};font-size:12px;line-height:1.6;color:#6B5A52;">${esc(opts.footnote ?? 'SaxalWér vous accompagne, à votre rythme.')}</p>
<p style="margin:0;font-family:${SANS};font-size:12px;line-height:1.6;color:#6B5A52;">SaxalWér, Dakar, Sénégal · <a href="${SITE}" style="color:${GREEN};text-decoration:underline;">www.saxalwer.com</a></p>
</td></tr>
</table></td></tr></table></body></html>`;
}

/** Version texte, envoyée avec le HTML (lecteurs qui n'affichent pas le HTML). */
export function renderText(opts: { title: string; paragraphs?: string[]; sections?: Section[]; button?: { label: string; url: string } }): string {
  const parts = [opts.title, '', ...(opts.paragraphs ?? []).flatMap((t) => [t, ''])];
  for (const s of opts.sections ?? []) {
    if (s.title) parts.push(s.title.toUpperCase(), '');
    for (const [k, v] of s.fields) parts.push(`${k} : ${v}`);
    parts.push('');
  }
  if (opts.button) parts.push(`${opts.button.label} : ${opts.button.url}`, '');
  parts.push('SaxalWér, Dakar, Sénégal · www.saxalwer.com');
  return parts.join('\n');
}

export const sendEmail = (apiKey: string, to: string, subject: string, content: { title: string; paragraphs?: string[]; sections?: Section[]; button?: { label: string; url: string }; eyebrow?: string; footnote?: string }) =>
  fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [to], subject, html: renderEmail(content), text: renderText(content) }),
  });
