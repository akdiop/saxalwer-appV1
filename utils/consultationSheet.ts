/**
 * Fiche de consultation : logique pure (testée dans
 * __tests__/consultationSheet.test.ts).
 *
 * - questions suggérées selon le thème de l'article ;
 * - points à surveiller tirés du suivi de cycle (data locales chiffrées),
 *   des symptômes déclarés dans l'assistante et des orientations en cours ;
 * - détection d'un désaccord dans le couple, pour afficher des conseils ;
 * - texte (WhatsApp, partage) et HTML (impression, PDF) de la fiche.
 *
 * Rien n'est envoyé à un serveur : tout est calculé sur le téléphone.
 */

import {
  CATEGORY_THEME,
  LAW_REFERENCE,
  PARTNER_QUESTIONS,
  QUESTION_BANK,
  REPRODUCTIVE_RIGHTS,
  type Bilingual,
} from '../data/consultationSheet';

const DAY_MS = 86400000;

export type SheetLanguage = 'fr' | 'wo' | 'wo-fr';

/* ------------------------------------------------------------------ */
/* Questions suggérées                                                 */
/* ------------------------------------------------------------------ */

export const normalize = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, ' ');

const sameQuestion = (a: string, b: string) => normalize(a).trim() === normalize(b).trim();

/**
 * Suggestions pour la catégorie d'article, sans celles que l'utilisatrice a
 * déjà enregistrées (comparées en français et en wolof).
 */
export function suggestQuestions(
  category: string | undefined,
  saved: string[],
  options: { partnerTopic?: boolean } = {}
): Bilingual[] {
  const theme = (category && CATEGORY_THEME[category]) || 'general';
  const pool = [...(options.partnerTopic ? PARTNER_QUESTIONS : []), ...QUESTION_BANK[theme]];
  return pool.filter((q) => !saved.some((s) => sameQuestion(s, q.fr) || sameQuestion(s, q.wo)));
}

/* ------------------------------------------------------------------ */
/* Désaccord dans le couple                                            */
/* ------------------------------------------------------------------ */

const PARTNER_WORDS = ['mari', 'epoux', 'conjoint', 'partenaire', 'copain', 'jekker', 'belle-famille', 'belle famille'];
const FP_WORDS = [
  'contracep',
  'pilule',
  'implant',
  'sterilet',
  'injection',
  'piqure',
  'planning',
  'espacement',
  'espacer',
  'preservatif',
  'enfant',
  'grossesse',
  'pf ',
];
const REFUSAL_WORDS = ['ne veut pas', 'veut pas', 'refuse', 'interdit', 'oppose', 'empeche', 'contre', 'baggul', 'banna', 'tere'];

const hasWord = (text: string, word: string) => new RegExp(`(^|[^a-z])${word.trim()}([^a-z]|$)`).test(text);

/**
 * Vrai quand une question parle du mari (ou du partenaire) et de
 * contraception, d'espacement, ou d'un refus. Pas de `\b` : il ignore les
 * lettres wolof (ñ, ë, à).
 */
export function detectPartnerTopic(texts: string[], category?: string): boolean {
  return texts.some((raw) => {
    const t = normalize(raw);
    if (!PARTNER_WORDS.some((w) => hasWord(t, w))) return false;
    if (category === 'Contraception') return true;
    return FP_WORDS.some((w) => t.includes(w)) || REFUSAL_WORDS.some((w) => hasWord(t, w));
  });
}

/* ------------------------------------------------------------------ */
/* Points à surveiller                                                 */
/* ------------------------------------------------------------------ */

export interface WatchPoint extends Bilingual {
  id: string;
  /** Plus haut = plus important ; sert au tri. */
  weight: number;
  source: 'cycle' | 'journal' | 'assistant' | 'orientation';
}

interface DayLogLike {
  flow?: number | null;
  tags?: string[];
  symptoms?: { symptomId: string; intensity: number }[];
}

export interface CycleLike {
  lastPeriodDate: string | null;
  cycleLength: number;
  periodDates?: string[];
  dailyLogs?: Record<string, DayLogLike>;
}

export interface WatchInputs {
  cycle?: CycleLike | null;
  /** Grossesse en cours : pas d'alerte « règles en retard ». */
  pregnant?: boolean;
  declaredSymptoms?: { label: string; timestamp: number }[];
  orientations?: { recommendation: string; completed: boolean }[];
  now?: Date;
}

const parseDay = (iso: string): number | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(y, m - 1, d).getTime();
  return Number.isNaN(t) ? null : t;
};

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export const formatDayFr = (iso: string): string => {
  const t = parseDay(iso);
  return t === null ? iso : new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
};

/** Jours de règles regroupés en épisodes (jours consécutifs). */
export function periodRuns(periodDates: string[]): { start: number; days: number }[] {
  const days = [...new Set(periodDates)]
    .map(parseDay)
    .filter((t): t is number => t !== null)
    .sort((a, b) => a - b);
  const runs: { start: number; days: number }[] = [];
  let prev = -Infinity;
  for (const t of days) {
    // Un jour sans saignement au milieu des règles ne crée pas de nouvel épisode.
    if (t - prev <= 2 * DAY_MS && runs.length) {
      const run = runs[runs.length - 1];
      run.days = Math.round((t - run.start) / DAY_MS) + 1;
    } else {
      runs.push({ start: t, days: 1 });
    }
    prev = t;
  }
  return runs;
}

const logsSince = (logs: Record<string, DayLogLike> | undefined, sinceMs: number) =>
  Object.entries(logs || {})
    .map(([day, log]) => ({ t: parseDay(day), log }))
    .filter((e): e is { t: number; log: DayLogLike } => e.t !== null && e.t >= sinceMs);

const countDays = (entries: { log: DayLogLike }[], test: (log: DayLogLike) => boolean) =>
  entries.filter((e) => test(e.log)).length;

const hasTag = (log: DayLogLike, ...tags: string[]) => (log.tags || []).some((t) => tags.includes(t));

const PAIN_IDS = ['cramps', 'back-pain'];

export function buildWatchPoints(input: WatchInputs): WatchPoint[] {
  const now = input.now ?? new Date();
  const today = startOfDay(now);
  const points: WatchPoint[] = [];
  const cycle = input.cycle;

  if (cycle) {
    const cycleLength = cycle.cycleLength > 0 ? cycle.cycleLength : 28;
    const runs = periodRuns(cycle.periodDates || []);
    // Le suivi met lastPeriodDate au dernier jour coché, pas au premier :
    // on prend le début de l'épisode qui le contient, sinon la date seule.
    const lastRun = runs.length ? runs[runs.length - 1] : null;
    const declared = cycle.lastPeriodDate ? parseDay(cycle.lastPeriodDate) : null;
    const lastRunEnd = lastRun ? lastRun.start + lastRun.days * DAY_MS : -Infinity;
    const lastStart =
      declared !== null && declared > lastRunEnd + DAY_MS ? declared : lastRun?.start ?? declared ?? -Infinity;

    // Règles en retard : plus de 7 jours après la date attendue.
    if (!input.pregnant && Number.isFinite(lastStart)) {
      const since = Math.floor((today - lastStart) / DAY_MS);
      const late = since - cycleLength;
      if (late > 7 && since < 365) {
        const date = new Date(lastStart).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
        points.push({
          id: 'late',
          weight: 90,
          source: 'cycle',
          fr: `Pas de règles notées depuis le ${date} (${since} jours, retard d’environ ${late} jours)`,
          wo: `Bindaguma sama weer ci ${date} ba tey (${since} fan, mu yéex lu tollu ci ${late} fan)`,
        });
      }
    }

    // Cycles hors repères (21 à 35 jours) sur les 4 derniers cycles.
    const lengths = runs
      .slice(-5)
      .map((r, i, all) => (i === 0 ? null : Math.round((r.start - all[i - 1].start) / DAY_MS)))
      .filter((n): n is number => n !== null);
    const unusual = lengths.filter((n) => n < 21 || n > 35);
    if (unusual.length > 0) {
      points.push({
        id: 'irregular',
        weight: 60,
        source: 'cycle',
        fr: `Cycles irréguliers : ${lengths.join(', ')} jours (repère habituel : 21 à 35 jours)`,
        wo: `Sama weer du dëgg-dëgg : ${lengths.join(', ')} fan (li gën a bari : 21 ba 35 fan)`,
      });
    }

    const longRun = runs.slice(-3).find((r) => r.days > 7);
    if (longRun) {
      points.push({
        id: 'long-period',
        weight: 65,
        source: 'cycle',
        fr: `Règles de ${longRun.days} jours (plus de 7 jours)`,
        wo: `Weer bu yàgg ${longRun.days} fan (ëpp 7 fan)`,
      });
    }

    const last90 = logsSince(cycle.dailyLogs, today - 90 * DAY_MS);
    const last30 = logsSince(cycle.dailyLogs, today - 30 * DAY_MS);

    const heavy = countDays(last90, (l) => l.flow === 3 || hasTag(l, 'flow:heavy', 'flow:clots'));
    if (heavy >= 3) {
      points.push({
        id: 'heavy',
        weight: 70,
        source: 'journal',
        fr: `Règles abondantes ou avec caillots : ${heavy} jours en 3 mois`,
        wo: `Deret bu bare walla mu am ay xëtt : ${heavy} fan ci 3 weer`,
      });
    }

    const pain = countDays(
      last90,
      (l) => (l.symptoms || []).some((s) => PAIN_IDS.includes(s.symptomId) && s.intensity >= 3) || hasTag(l, 'symptom:abdominal')
    );
    if (pain >= 2) {
      points.push({
        id: 'pain',
        weight: 70,
        source: 'journal',
        fr: `Douleurs fortes au ventre ou au dos : ${pain} jours en 3 mois`,
        wo: `Metit bu tar ci biir walla ci ginnaaw : ${pain} fan ci 3 weer`,
      });
    }

    const spotting = countDays(last90, (l) => hasTag(l, 'discharge:spotting'));
    if (spotting >= 2) {
      points.push({
        id: 'spotting',
        weight: 65,
        source: 'journal',
        fr: `Petits saignements en dehors des règles : ${spotting} jours en 3 mois`,
        wo: `Tuuti deret bu dul weer : ${spotting} fan ci 3 weer`,
      });
    }

    const infection = countDays(last30, (l) =>
      hasTag(l, 'discharge:unusual', 'discharge:clumpy', 'discharge:grey', 'symptom:itching')
    );
    if (infection >= 1) {
      points.push({
        id: 'infection',
        weight: 60,
        source: 'journal',
        fr: `Pertes inhabituelles ou démangeaisons intimes : ${infection} jour(s) ce mois-ci`,
        wo: `Ndox mu wuute walla xaw ci sutura : ${infection} fan ci weer wii`,
      });
    }

    const positive = logsSince(cycle.dailyLogs, today - 60 * DAY_MS).some((e) =>
      hasTag(e.log, 'pregnancy-test:positive', 'pregnancy-test:faint')
    );
    if (positive && !input.pregnant) {
      points.push({
        id: 'pregnancy-test',
        weight: 80,
        source: 'journal',
        fr: 'Test de grossesse positif ou ligne pâle ces dernières semaines',
        wo: 'Test ëmb bu positif walla rëdd bu leeral ci ayubés yii weesu',
      });
    }

    const unprotected = logsSince(cycle.dailyLogs, today - 5 * DAY_MS).some((e) => hasTag(e.log, 'intimacy:unprotected'));
    if (unprotected) {
      points.push({
        id: 'emergency-contraception',
        weight: 95,
        source: 'journal',
        fr: 'Rapport non protégé il y a moins de 5 jours : demander la contraception d’urgence',
        wo: 'Séy bu amul kaaraange ci lu yées 5 fan : laaj contraception d’urgence',
      });
    }

    // Symptôme noté souvent (au moins 4 jours en 2 mois).
    const last60 = logsSince(cycle.dailyLogs, today - 60 * DAY_MS);
    const counts = new Map<string, number>();
    last60.forEach(({ log }) =>
      new Set((log.symptoms || []).map((s) => s.symptomId)).forEach((id) => counts.set(id, (counts.get(id) || 0) + 1))
    );
    const frequent = [...counts.entries()].filter(([id, n]) => n >= 4 && !PAIN_IDS.includes(id)).sort((a, b) => b[1] - a[1]);
    if (frequent.length) {
      const labels = frequent.slice(0, 3).map(([id, n]) => ({ id, n, ...(SYMPTOM_LABELS[id] ?? { fr: id, wo: id }) }));
      points.push({
        id: 'frequent-symptoms',
        weight: 40,
        source: 'journal',
        fr: `Symptômes fréquents en 2 mois : ${labels.map((l) => `${l.fr.toLowerCase()} (${l.n} jours)`).join(', ')}`,
        wo: `Màndarga yu faral di am ci 2 weer : ${labels.map((l) => `${l.wo.toLowerCase()} (${l.n} fan)`).join(', ')}`,
      });
    }
  }

  // Symptômes décrits à l'assistante (90 derniers jours), sans doublon.
  const seen = new Set<string>();
  (input.declaredSymptoms || [])
    .filter((s) => s.timestamp >= today - 90 * DAY_MS)
    .forEach((s) => {
      const key = normalize(s.label);
      if (seen.has(key) || seen.size >= 3) return;
      seen.add(key);
      const date = new Date(s.timestamp).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
      points.push({
        id: `declared-${seen.size}`,
        weight: 50,
        source: 'assistant',
        fr: `${s.label} (décrit le ${date})`,
        wo: `${s.label} (wax nga ko ci ${date})`,
      });
    });

  (input.orientations || [])
    .filter((o) => !o.completed)
    .slice(0, 3)
    .forEach((o, i) =>
      points.push({ id: `orientation-${i}`, weight: 30, source: 'orientation', fr: o.recommendation, wo: o.recommendation })
    );

  return points.sort((a, b) => b.weight - a.weight);
}

const SYMPTOM_LABELS: Record<string, Bilingual> = {
  headache: { fr: 'Maux de tête', wo: 'Metitu bopp' },
  'breast-pain': { fr: 'Douleur aux seins', wo: 'Metitu ween' },
  bloating: { fr: 'Ballonnements', wo: 'Biir buy fuuf' },
  'mood-swings': { fr: 'Sautes d’humeur', wo: 'Nekkin buy soppeeku' },
  fatigue: { fr: 'Fatigue', wo: 'Sonn' },
  nausea: { fr: 'Nausées', wo: 'Xel buy wëndéelu' },
  acne: { fr: 'Acné', wo: 'Bunt' },
  cravings: { fr: 'Fringales', wo: 'Bëgg lekk' },
  insomnia: { fr: 'Insomnie', wo: 'Mënul a nelaw' },
  irritability: { fr: 'Irritabilité', wo: 'Mer bu gaaw' },
};

/* ------------------------------------------------------------------ */
/* Texte et HTML de la fiche                                           */
/* ------------------------------------------------------------------ */

export interface SheetData {
  topic: string;
  date: Date;
  /** Questions de l'utilisatrice (texte libre, non traduit). */
  questions: string[];
  watchPoints: WatchPoint[];
  articlesRead: string[];
  /** Ajoute les droits (loi 2005-18) en bas de fiche. */
  includeRights?: boolean;
}

const LABELS = {
  title: { fr: 'Fiche de consultation', wo: 'Kayitu seetu doktoor' },
  topic: { fr: 'Sujet', wo: 'Mbir mi' },
  date: { fr: 'Date', wo: 'Bés' },
  questions: { fr: 'Mes questions', wo: 'Samay laaj' },
  noQuestion: { fr: 'Aucune question notée', wo: 'Bindaguma benn laaj' },
  watch: { fr: 'Points à surveiller (d’après mon suivi)', wo: 'Li war a tax ñu teey (ci sama topp)' },
  read: { fr: 'Ce que j’ai lu avant de venir', wo: 'Li ma jàng balaa ma ñëw' },
  rights: { fr: 'Mes droits', wo: 'Samay sañ-sañ' },
  answers: { fr: 'Réponses du soignant', wo: 'Tontuy fajkat bi' },
  disclaimer: {
    fr: 'Aide-mémoire personnel préparé avec SaxalWér. Ce n’est pas un diagnostic.',
    wo: 'Fàttalikaay bu sa bopp, ñu waajal ko ak SaxalWér. Du xamal jàngoro (diagnostic).',
  },
} satisfies Record<string, Bilingual>;

/** Libellé selon la langue choisie ; « wo-fr » met le wolof puis le français. */
export const pick = (text: Bilingual, lang: SheetLanguage, sep = ' / '): string =>
  lang === 'fr' ? text.fr : lang === 'wo' ? text.wo : text.wo === text.fr ? text.fr : `${text.wo}${sep}${text.fr}`;

const dateLabel = (date: Date) => date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

/** Texte brut, pour WhatsApp ou le partage (cases ☐ à cocher). */
export function buildSheetText(sheet: SheetData, lang: SheetLanguage): string {
  const lines: string[] = [];
  lines.push(`*${pick(LABELS.title, lang)} — SaxalWér*`);
  lines.push(`${pick(LABELS.topic, lang)} : ${sheet.topic}`);
  lines.push(`${pick(LABELS.date, lang)} : ${dateLabel(sheet.date)}`);
  lines.push('');
  lines.push(`*${pick(LABELS.questions, lang).toUpperCase()}*`);
  if (sheet.questions.length) sheet.questions.forEach((q) => lines.push(`☐ ${q}`));
  else lines.push(pick(LABELS.noQuestion, lang));
  if (sheet.watchPoints.length) {
    lines.push('');
    lines.push(`*${pick(LABELS.watch, lang).toUpperCase()}*`);
    sheet.watchPoints.forEach((p) => {
      if (lang === 'wo-fr' && p.wo !== p.fr) {
        lines.push(`• ${p.wo}`);
        lines.push(`  _${p.fr}_`);
      } else lines.push(`• ${pick(p, lang)}`);
    });
  }
  if (sheet.articlesRead.length) {
    lines.push('');
    lines.push(`*${pick(LABELS.read, lang).toUpperCase()}*`);
    sheet.articlesRead.forEach((a) => lines.push(`• ${a}`));
  }
  if (sheet.includeRights) {
    lines.push('');
    lines.push(`*${pick(LABELS.rights, lang).toUpperCase()}* (${pick(LAW_REFERENCE, lang)})`);
    REPRODUCTIVE_RIGHTS.slice(0, 4).forEach((r) => lines.push(`• ${r.article} : ${lang === 'fr' ? r.fr : r.wo}`));
  }
  lines.push('');
  lines.push(`_${pick(LABELS.disclaimer, lang)}_`);
  return lines.join('\n');
}

export const escapeHtml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** HTML imprimable (PDF) ; en « wo-fr », deux colonnes wolof | français. */
export function buildSheetHtml(sheet: SheetData, lang: SheetLanguage): string {
  const both = lang === 'wo-fr';
  const h = (label: Bilingual) =>
    both
      ? `<h2>${escapeHtml(label.wo)} <span class="fr">/ ${escapeHtml(label.fr)}</span></h2>`
      : `<h2>${escapeHtml(lang === 'wo' ? label.wo : label.fr)}</h2>`;
  const row = (item: Bilingual) =>
    both && item.wo !== item.fr
      ? `<tr><td>${escapeHtml(item.wo)}</td><td class="fr">${escapeHtml(item.fr)}</td></tr>`
      : `<tr><td colspan="2">${escapeHtml(lang === 'wo' ? item.wo : item.fr)}</td></tr>`;

  const questions = sheet.questions.length
    ? `<ul class="checks">${sheet.questions
        .map((q) => `<li><span class="box"></span>${escapeHtml(q)}<div class="answer"></div></li>`)
        .join('')}</ul>`
    : `<p class="empty">${escapeHtml(pick(LABELS.noQuestion, lang))}</p>`;

  const watch = sheet.watchPoints.length
    ? `${h(LABELS.watch)}<table>${sheet.watchPoints.map(row).join('')}</table>`
    : '';
  const read = sheet.articlesRead.length
    ? `${h(LABELS.read)}<ul>${sheet.articlesRead.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>`
    : '';
  const rights = sheet.includeRights
    ? `${h(LABELS.rights)}<p class="law">${escapeHtml(pick(LAW_REFERENCE, lang))}</p><table>${REPRODUCTIVE_RIGHTS.slice(0, 4)
        .map((r) => row({ fr: `${r.article} : ${r.fr}`, wo: `${r.article} : ${r.wo}` }))
        .join('')}</table>`
    : '';

  return `<!doctype html>
<html lang="${lang === 'fr' ? 'fr' : 'wo'}">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(pick(LABELS.title, lang))}</title>
<style>
  body { font-family: -apple-system, Helvetica, Arial, sans-serif; color: #4A2F27; padding: 28px; max-width: 720px; margin: 0 auto; }
  .brand { font-size: 12px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #A65D40; }
  h1 { font-size: 22px; color: #1A3C34; margin: 4px 0; }
  .meta { font-size: 13px; color: #8A7A6E; margin-bottom: 18px; }
  h2 { font-size: 15px; color: #B5622A; margin: 22px 0 8px; }
  .fr { color: #8A7A6E; font-weight: 400; }
  ul { padding-left: 18px; } li { font-size: 14px; line-height: 1.5; margin-bottom: 8px; }
  ul.checks { list-style: none; padding-left: 0; }
  .box { display: inline-block; width: 13px; height: 13px; border: 1.5px solid #1A3C34; border-radius: 3px; margin-right: 8px; vertical-align: -2px; }
  .answer { border-bottom: 1px dotted #C9B8A6; height: 22px; margin-left: 22px; }
  table { width: 100%; border-collapse: collapse; } td { font-size: 13px; padding: 6px 8px; border-bottom: 1px solid #EFE6DA; vertical-align: top; }
  .law { font-size: 12px; font-style: italic; margin: 0 0 6px; }
  .empty, .disclaimer { font-size: 12px; font-style: italic; color: #8A7A6E; }
  .disclaimer { margin-top: 24px; border-top: 1px solid #E8DCCB; padding-top: 10px; }
  @media print { body { padding: 12mm; } }
</style>
</head>
<body>
  <div class="brand">SaxalWér</div>
  <h1>${escapeHtml(pick(LABELS.title, lang))}</h1>
  <div class="meta">${escapeHtml(pick(LABELS.topic, lang))} : ${escapeHtml(sheet.topic)} · ${escapeHtml(dateLabel(sheet.date))}</div>
  ${h(LABELS.questions)}
  ${questions}
  ${watch}
  ${read}
  ${rights}
  <p class="disclaimer">${escapeHtml(pick(LABELS.disclaimer, lang))}</p>
</body>
</html>`;
}

/** Note de consultation composée à partir des réponses notées pendant le rendez-vous. */
export function composeAnswers(questions: string[], answers: Record<string, string>): string {
  return questions
    .map((q) => ({ q, a: (answers[q] || '').trim() }))
    .filter(({ a }) => a)
    .map(({ q, a }) => `• ${q}\n  → ${a}`)
    .join('\n');
}

/** Lien de partage WhatsApp (app native, sinon wa.me). */
export const whatsappUrl = (text: string, native: boolean): string =>
  native ? `whatsapp://send?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`;
