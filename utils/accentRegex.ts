/**
 * `\b` en JavaScript ne connaît que [A-Za-z0-9_] : une lettre accentuée
 * (é, à, ç, ë, ñ…) compte comme une séparation. Ainsi /\b(santé)\b/ ne
 * reconnaît jamais « centre de santé », ni /\b(ñàkk)/ « ñàkk ».
 *
 * accentSafe() réécrit chaque `\b` d'une expression en frontière de mot qui
 * compte aussi les lettres latines accentuées (U+00C0 à U+024F). Sans le
 * drapeau `u` ni \p{…}, pour rester sûr sous Hermes comme dans le navigateur.
 * Logique pure, testée par Jest.
 */
const WORD = '[A-Za-z0-9_\\u00C0-\\u024F]';
const BOUNDARY = `(?:(?<=${WORD})(?!${WORD})|(?<!${WORD})(?=${WORD}))`;

export const accentSafe = (re: RegExp): RegExp =>
  // `\\\\b` (antislash échappé suivi de b) n'est pas une frontière : on le saute.
  new RegExp(re.source.replace(/(\\\\)|\\b/g, (match, escaped) => (escaped ? match : BOUNDARY)), re.flags);
