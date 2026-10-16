/**
 * Mode « Mots doux » : pour celles que les mots crus gênent, le texte
 * français affiché remplace « règles » par l'expression qu'elle a choisie
 * (« la semaine des tomates », « mes affaires »…) et adoucit d'autres mots
 * (rapports sexuels, vagin → zone intime, IST…).
 *
 * Remplacement par expressions entières, avec accords (déterminant,
 * adjectifs, verbe) : « tes règles sont douloureuses » devient « ta semaine
 * des tomates est douloureuse ». Garde-fous :
 * - les phrases d'alerte (urgence, consulter vite…) gardent les vrais mots ;
 * - « règles » au sens de consignes n'est pas touché ;
 * - le wolof n'est pas modifié (équivalents à fournir par une locutrice).
 * Logique pure, testée par Jest.
 */

export type SoftChoice = 'vrai' | 'tomates' | 'ketchup' | 'affaires' | 'indisposee' | 'jours' | 'lune';

type Target = { noun: string; g: 'f' | 'm'; n: 's' | 'p' };

const TARGETS: Record<Exclude<SoftChoice, 'vrai'>, Target> = {
  tomates: { noun: 'semaine des tomates', g: 'f', n: 's' },
  ketchup: { noun: 'semaine du ketchup', g: 'f', n: 's' },
  affaires: { noun: 'affaires', g: 'f', n: 'p' },
  indisposee: { noun: 'période d’indisposition', g: 'f', n: 's' },
  jours: { noun: 'jours', g: 'm', n: 'p' },
  lune: { noun: 'lune', g: 'f', n: 's' },
};

export const SOFT_CHOICES: { id: SoftChoice; fr: string; example: string }[] = [
  { id: 'vrai', fr: 'Garder les vrais mots', example: 'Tes règles arrivent dans 3 jours.' },
  { id: 'tomates', fr: 'La semaine des tomates', example: 'Ta semaine des tomates arrive dans 3 jours.' },
  { id: 'ketchup', fr: 'La semaine du ketchup', example: 'Ta semaine du ketchup arrive dans 3 jours.' },
  { id: 'affaires', fr: 'Mes affaires', example: 'Tes affaires arrivent dans 3 jours.' },
  { id: 'indisposee', fr: 'Être indisposée', example: 'Quand tu es indisposée, repose-toi.' },
  { id: 'jours', fr: 'Mes jours', example: 'Tes jours arrivent dans 3 jours.' },
  { id: 'lune', fr: 'Ma lune', example: 'Ta lune arrive dans 3 jours.' },
];

// Déterminant (devant « règles », féminin pluriel) → déterminant adapté.
const DET_FS: Record<string, string> = {
  les: 'la', des: 'une', tes: 'ta', ses: 'sa', mes: 'ma', vos: 'votre', nos: 'notre', leurs: 'leur', ces: 'cette', aux: 'à la', de: 'de la',
};
const DET_MP: Record<string, string> = { de: 'des' };

// Adjectifs placés avant le nom.
const PRE_ADJ: Record<string, [fs: string, mp: string]> = {
  premières: ['première', 'premiers'],
  dernières: ['dernière', 'derniers'],
  prochaines: ['prochaine', 'prochains'],
};

// Adjectifs placés après le nom (féminin pluriel → [fém. sing., masc. plur.]).
const POST_ADJ: Record<string, [string, string]> = {
  douloureuses: ['douloureuse', 'douloureux'],
  abondantes: ['abondante', 'abondants'],
  irrégulières: ['irrégulière', 'irréguliers'],
  régulières: ['régulière', 'réguliers'],
  longues: ['longue', 'longs'],
  courtes: ['courte', 'courts'],
  absentes: ['absente', 'absents'],
  légères: ['légère', 'légers'],
  fortes: ['forte', 'forts'],
  normales: ['normale', 'normaux'],
  précoces: ['précoce', 'précoces'],
  hémorragiques: ['hémorragique', 'hémorragiques'],
  terminées: ['terminée', 'terminés'],
  prolongées: ['prolongée', 'prolongés'],
  intenses: ['intense', 'intenses'],
  suivantes: ['suivante', 'suivants'],
  rares: ['rare', 'rares'],
  fréquentes: ['fréquente', 'fréquents'],
};

const PREPOSITIONS = /^(pendant|avant|après|durant|entre|dès|depuis|sans|lors|vers|par|pour|sur|dans|avec|contre|jusqu['’]aux?|jusque|hors|malgré|selon)$/;

// Verbes après lesquels « des règles » est un indéfini (« avoir des règles »).
const VERBS_BEFORE_INDEF =
  /^(a|as|ai|ont|avez|avons|avoir|aies|ait|eu|sont|est|être|provoque\w*|cause\w*|entraîne\w*|donne\w*|voir|vois|avait|aura\w*|surviennent|lesquels)$/;

// Verbe juste après le groupe nominal : pluriel → singulier.
const VERB_SING: Record<string, string> = {
  sont: 'est', ont: 'a', arrivent: 'arrive', durent: 'dure', reviennent: 'revient', commencent: 'commence',
  deviennent: 'devient', viennent: 'vient', peuvent: 'peut', restent: 'reste', surviennent: 'survient',
  changent: 'change', varient: 'varie', persistent: 'persiste', apparaissent: 'apparaît', disparaissent: 'disparaît',
  manquent: 'manque', tardent: 'tarde', provoquent: 'provoque', empêchent: 'empêche', marquent: 'marque',
  réapparaissent: 'réapparaisse', reprennent: 'reprend', cessent: 'cesse',
};

// « règles » au sens de consignes, ou formules à ne pas toucher.
const NOT_PERIODS =
  /^\s+(du nifas|d['’]héritage|d['’]aucun|d['’]accès|précises|claires|simples|d['’]hygiène|de (la communauté|base|vie|sécurité|confidentialité|modération|conduite|bonne))/i;

// Phrases d'alerte : vrais mots, pour éviter tout malentendu.
const ALERT =
  /urgence|immédiatement|sans attendre|tout de suite|rapidement|au plus vite|appelle|1515|\b15\b|hémorragie|consulte (vite|rapidement)|signes? d['’]alerte/i;

const capitalize = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
// Majuscule gardée en début de phrase, pas pour un sigle (« IST »).
const keepCase = (original: string, replacement: string) =>
  /^[A-ZÀ-Ý][a-zà-ÿ’' ]/.test(original) ? capitalize(replacement) : replacement;

const ADV = '(?:(?:très|trop|plus|moins|si|peu|anormalement|particulièrement) )?';
const POST_KEYS = Object.keys(POST_ADJ).join('|');
const PERIOD_RE = new RegExp(
  `\\b(?:(les|des|tes|ses|mes|vos|nos|leurs|ces|aux|de) )?(?:(premières|dernières|prochaines) )?règles\\b` +
    `((?: ${ADV}(?:${POST_KEYS}))(?: (?:et|ou) ${ADV}(?:${POST_KEYS}))?)?` +
    `(?: ((?:ne |n['’])?(?:${Object.keys(VERB_SING).join('|')}))\\b((?: ${ADV}(?:${POST_KEYS}))(?: (?:et|ou) ${ADV}(?:${POST_KEYS}))?)?)?`,
  'gi'
);

// « avoir ses règles » → « être indisposée » (sans adjectif derrière).
const INDISPOSEE: [RegExp, string][] = [
  [/\bj['’]ai (?:mes|les) règles\b(?! (?:très |trop )?[a-zé]+(?:euses|antes|ières|gues|tes|ères))/gi, 'je suis indisposée'],
  [/\b(?:as|aies) (?:tes|les) règles\b/gi, 'es indisposée'],
  [/\ba (?:ses|les) règles\b/gi, 'est indisposée'],
  [/\bai (?:mes|les) règles\b/gi, 'suis indisposée'],
  [/\bavez (?:vos|les) règles\b/gi, 'êtes indisposée'],
  [/\bont (?:leurs|les) règles\b/gi, 'sont indisposées'],
  [/\bait (?:ses|les) règles\b/gi, 'soit indisposée'],
  [/\beu (?:tes|ses|mes|vos|les) règles\b/gi, 'été indisposée'],
  [/\bavoir (?:ses|tes|mes|vos|les|des) règles\b(?! (?:très |trop )?(?:douloureuses|abondantes|irrégulières|régulières|longues|courtes))/gi, 'être indisposée'],
];

function softenPeriods(sentence: string, choice: Exclude<SoftChoice, 'vrai'>): string {
  const t = TARGETS[choice];
  let out = sentence;
  // « jours de règles » avec « mes jours » : juste « jours ».
  if (choice === 'jours') out = out.replace(/\b(jours?) de règles\b/gi, '$1');
  if (choice === 'indisposee') {
    for (const [re, rep] of INDISPOSEE) out = out.replace(re, (m) => keepCase(m, rep));
  }
  return out.replace(PERIOD_RE, (match, det: string | undefined, pre: string | undefined, post: string | undefined, verb: string | undefined, attr: string | undefined, offset: number, whole: string) => {
    const afterNoun = offset + match.toLowerCase().indexOf('règles') + 'règles'.length;
    if (NOT_PERIODS.test(whole.slice(afterNoun))) {
      return match;
    }
    let lowerDet = det?.toLowerCase();
    const wordBefore = whole.slice(0, offset).match(/(\S+)\s*$/)?.[1]?.toLowerCase() ?? '';
    // Après une préposition (« pendant les règles sont… »), le verbe qui suit
    // a un autre sujet : on ne l'accorde pas.
    const afterPreposition = PREPOSITIONS.test(wordBefore) || lowerDet === 'aux' || lowerDet === 'de';
    // « des » après un nom (« en dehors des règles », « le jour des règles »)
    // vaut « de les » : « de la semaine des tomates », pas « une ».
    if (lowerDet === 'des') {
      // Après un verbe ou une préposition (« avec des règles »), c'est un indéfini.
      if (wordBefore && !VERBS_BEFORE_INDEF.test(wordBefore) && !PREPOSITIONS.test(wordBefore)) lowerDet = 'de';
    }
    const parts: string[] = [];
    if (lowerDet) {
      const mapped = t.n === 's' ? DET_FS[lowerDet] : t.g === 'm' ? DET_MP[lowerDet] ?? lowerDet : lowerDet;
      parts.push(mapped ?? lowerDet);
    }
    if (pre) {
      const [fs, mp] = PRE_ADJ[pre.toLowerCase()];
      parts.push(t.n === 's' ? fs : t.g === 'm' ? mp : pre.toLowerCase());
    }
    parts.push(t.noun);
    let phrase = parts.join(' ').replace(/\bde ([aeéiou])/i, 'd’$1');
    const agree = (text: string) =>
      text.replace(new RegExp(POST_KEYS, 'gi'), (adj) => {
        const [fs, mp] = POST_ADJ[adj.toLowerCase()];
        return t.n === 's' ? fs : t.g === 'm' ? mp : adj;
      });
    if (post) phrase += agree(post);
    if (verb && (afterPreposition || lowerDet === 'de')) {
      return keepCase(match, phrase + ' ' + verb + (attr ?? ''));
    }
    if (verb) {
      const neg = verb.match(/^(ne |n['’])/i)?.[0] ?? '';
      const bare = verb.slice(neg.length);
      phrase += ' ' + neg + (t.n === 's' ? VERB_SING[bare.toLowerCase()] ?? bare : bare);
    }
    // Attribut après le verbe : « sont douloureuses » → « est douloureuse ».
    if (attr) phrase += agree(attr);
    return keepCase(match, phrase);
  });
}

// Autres mots crus : remplacements fixes, déterminants accordés.
type Rule = [RegExp, string | ((match: string) => string)];
const OTHER: Rule[] = [
  [/\binfections? sexuellement transmissibles?\b/gi, 'infections intimes'],
  [/\b([Uu]ne|[Ll]['’]|[Cc]ette) IST\b/g, (m) => m.replace('IST', 'infection intime')],
  [/\b([Ll]es|[Dd]es|[Aa]ux|[Cc]es|[Dd]['’]|[Vv]os|[Tt]es) IST\b/g, (m) => m.replace('IST', 'infections intimes')],
  [/\bIST\b/g, 'infections intimes'],
  [/\brapports sexuels\b/gi, 'relations intimes'],
  [/\brapport sexuel\b/gi, 'relation intime'],
  [/\bsexuellement\b/gi, 'intimement'],
  [/\bsexuelles\b/gi, 'intimes'],
  [/\bsexuels\b/gi, 'intimes'],
  [/\bsexuelle\b/gi, 'intime'],
  [/\bsexuel\b/gi, 'intime'],
  [/\b(ton|mon|son|un|ce|au) (vagin|vulve)\b/gi, (m) =>
    ({ ton: 'ta', mon: 'ma', son: 'sa', un: 'une', ce: 'cette', au: 'à la' })[m.split(' ')[0].toLowerCase() as 'ton'] + ' zone intime'],
  [/\bdu vagin\b/gi, 'de la zone intime'],
  [/\ble vagin\b/gi, 'la zone intime'],
  [/\bvagin\b/gi, 'zone intime'],
  [/\bde la vulve\b/gi, 'de la zone intime'],
  [/\bla vulve\b/gi, 'la zone intime'],
  [/\bvulve\b/gi, 'zone intime'],
  [/\bdu pénis\b/gi, 'de l’organe masculin'],
  [/\ble pénis\b/gi, 'l’organe masculin'],
  [/\bpénis\b/gi, 'organe masculin'],
  [/\bdu sperme\b/gi, 'de la semence'],
  [/\ble sperme\b/gi, 'la semence'],
  [/\bsperme\b/gi, 'semence'],
  [/\bla masturbation\b/gi, 'le plaisir solitaire'],
  [/\bmasturbation\b/gi, 'plaisir solitaire'],
];

function softenOthers(sentence: string): string {
  let out = sentence;
  for (const [re, rep] of OTHER) {
    out = out.replace(re, (m) => keepCase(m, typeof rep === 'function' ? rep(m) : rep));
  }
  return out;
}

/** Adoucit un texte français selon le choix ; renvoie le texte tel quel pour « vrai ». */
export function softenText(text: string, choice: SoftChoice | null | undefined): string {
  if (!text || !choice || choice === 'vrai') return text;
  // Découpe en phrases (on garde la ponctuation et les retours à la ligne).
  const pieces = text.split(/([.!?…\n]+)/);
  let out = '';
  for (let i = 0; i < pieces.length; i += 2) {
    const sentence = pieces[i];
    out += (ALERT.test(sentence) ? sentence : softenOthers(softenPeriods(sentence, choice))) + (pieces[i + 1] ?? '');
  }
  return out;
}

type SoftenableSection = { type: string; content?: string; fr?: string; items?: string[]; itemsFr?: string[] };

/**
 * Article adouci (français) : titre, description et sections. Les encadrés
 * d'alerte (« warning ») gardent toujours les vrais mots.
 */
export function softenArticle<
  A extends { title: string; description?: string; content: SoftenableSection[] },
>(article: A, choice: SoftChoice): A {
  if (choice === 'vrai') return article;
  const s = (text?: string) => (text ? softenText(text, choice) : text);
  return {
    ...article,
    title: s(article.title) as string,
    description: s(article.description),
    content: article.content.map((section) =>
      section.type === 'warning'
        ? section
        : {
            ...section,
            content: s(section.content),
            fr: s(section.fr),
            items: section.items?.map((item) => softenText(item, choice)),
            itemsFr: section.itemsFr?.map((item) => softenText(item, choice)),
          }
    ),
  };
}
