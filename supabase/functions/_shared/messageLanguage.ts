/**
 * Langue d'un message de l'utilisatrice, pour répondre dans la langue du
 * message plutôt que dans celle du réglage de l'application.
 *
 * Partagé par l'app (app/chat.tsx) et la fonction chat-assistant : aucun
 * import, pour rester utilisable sous Deno comme sous Jest.
 *
 * Le message est découpé en mots (lettres Unicode, accents et ñ compris) puis
 * comparé à une liste de mots wolof qui n'apparaissent pratiquement jamais dans
 * une phrase française. Comparer des mots entiers évite le piège de `\b` en
 * JavaScript, qui ne connaît que [A-Za-z0-9_] : avec lui, « kañ », « ñu » ou
 * « ëllëg » n'étaient jamais reconnus.
 *
 * Volontairement exclus car ambigus avec le français ou l'anglais : sa, ma, la,
 * lu, te, mi, bi, fi, wi, nu, na, fan, kan, man, salam (dit aussi en français),
 * bu (« j'ai bu »), su (« je n'ai pas su »), am et men (anglais). Les mots reliés par un trait d'union restent entiers :
 * « ci-dessous » n'est pas le « ci » wolof.
 * Les formes sans accent sont listées une à une : retirer les accents de tout
 * le message créerait des collisions (« ñu » → « nu », « kañ » → « kan »).
 */
const WOLOF_WORDS = new Set(
  [
    // Pronoms et conjugaison
    'dama', 'damay', 'dafa', 'dafay', 'dañu', 'dañuy', 'danu', 'danuy', 'danga', 'dangay', 'dangaa',
    'nga', 'ngay', 'ngeen', 'nañu', 'nanu', 'naa', 'laa', 'lay', 'moo', 'mooy', 'maa', 'ñu', 'ñoo',
    'yaw', 'yow', 'moom', 'ngi', 'mangi', 'maangi', 'dinaa', 'dinga', 'dina', 'dinañu', 'dinay', 'koo',
    // Questions, liaison, particules
    'naka', 'nanga', 'ndax', 'lan', 'kañ', 'tax', 'ci', 'ak', 'walla', 'waaye', 'itam',
    'rekk', 'sax', 'lool', 'loolu', 'lii', 'yi', 'amul', 'war', 'waaw', 'déedéet', 'deedeet',
    'beneen', 'leegi', 'léegi', 'lépp', 'lepp', 'kenn', 'sama', 'samay', 'seen',
    // Verbes courants
    'dëgg', 'degg', 'jàng', 'jang', 'xam', 'xamoo', 'xamngoo', 'xamul', 'xamuma', 'bëgg', 'begg',
    'bëggoon', 'bëgguma', 'begguma', 'bëggul', 'soxla', 'mën', 'mënu', 'menu', 'def', 'defal',
    'mel', 'xool', 'laaj', 'wax', 'waxtaan', 'jàpp', 'dëkk', 'dund', 'nekk', 'dem', 'ñëw', 'ñew',
    'yëg', 'yég', 'lekk', 'sedd', 'tàng', 'yàgg', 'yagg', 'liggéey',
    // Corps, santé, famille, temps
    'jigéen', 'jigeen', 'góor', 'goor', 'doom', 'xale', 'nit', 'jabar', 'jëkkër', 'sëy', 'séy',
    'yaram', 'bopp', 'biir', 'feebar', 'garab', 'metti', 'metit', 'sonn', 'wér', 'wérul', 'weer',
    'ëmb', 'wasin', 'doktoor', 'fajkat', 'kër', 'sutura', 'ndeysaan', 'baax', 'baaxul',
    'jamono', 'suba', 'guddi', 'demb', 'ëllëg', 'tey', 'bés',
    // Remerciements
    'jërëjëf', 'jerejef', 'jaajëf', 'jaajef',
  ].map((word) => word.normalize('NFC'))
);

/**
 * Mots outils français qui n'existent pas en wolof : un message sans mot wolof
 * qui en contient est en français (« Je veux Dakar », « c'est quoi ? »).
 * Les mots wolof l'emportent toujours (« dama am mal au ventre » reste wolof).
 * Exclus car wolof aussi : du (négation), des (rester), ton. Exclus car courants
 * dans une conversation en wolof : bonjour, merci, oui, non (on suit alors la
 * langue de la conversation).
 */
const FRENCH_WORDS = new Set(
  [
    'je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils', 'elles', 'est', 'suis', 'ai', 'avez', 'avoir',
    'les', 'une', 'au', 'aux', 'mon', 'mes', 'tes', 'pour', 'avec', 'pas', 'plus',
    'que', 'qui', 'quoi', 'dans', 'sur', 'mais', 'comment', 'pourquoi', 'quand', 'où', 'très',
    'peux', 'veux', 'voudrais', 'faire', 'c', 'j', 'qu', 'd',
  ].map((word) => word.normalize('NFC'))
);

// Langue demandée dans le message (« explique-moi en wolof ») : prime sur tout.
const WOLOF_REQUEST = /\b(en|ci|in)\s+wolof\b|\bwolof\s+(rekk|ci)\b|\bwax\s+ma\s+ko\s+ci\s+wolof\b/i;
const FRENCH_REQUEST = /\ben\s+fran[cç]ais\b|\bci\s+fara(ñ|n)se\b/i;

// Apostrophes (« j'ai », « c’est ») et traits d'union : « ci-dessous » reste
// un seul mot, « j'ai » donne « j » et « ai ».
const words = (text: string): string[] =>
  text
    .normalize('NFC')
    .toLowerCase()
    .split(/[^\p{L}\p{M}-]+/u)
    .filter(Boolean);

/**
 * true = wolof, false = français (demandé ou reconnu), null = signal trop
 * faible (l'appelant garde la langue en cours). Un seul mot wolof suffit.
 */
export function detectWolofMessage(text: string): boolean | null {
  const trimmed = (text ?? '').normalize('NFC').trim();
  if (WOLOF_REQUEST.test(trimmed)) return true;
  if (FRENCH_REQUEST.test(trimmed)) return false;
  if (trimmed.length < 4) return null;
  const tokens = words(trimmed);
  if (tokens.some((word) => WOLOF_WORDS.has(word))) return true;
  if (tokens.some((word) => FRENCH_WORDS.has(word))) return false;
  return null;
}

/**
 * Langue de réponse d'un tour : celle du message ; à défaut (réponse courte
 * comme un nom de ville, « Cees »), celle de la conversation en cours ; à
 * défaut, le réglage de l'application.
 */
export function resolveTurnWo(
  text: string,
  conversationWo: boolean | null | undefined,
  appWo: boolean
): boolean {
  return detectWolofMessage(text) ?? conversationWo ?? appWo;
}
