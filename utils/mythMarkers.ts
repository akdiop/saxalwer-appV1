/**
 * Les articles marquent les paires mythe / réalité avec ❌ et ✅. À l'écran,
 * ces marqueurs deviennent des icônes de l'app (pas d'emoji) : on découpe le
 * texte en segments. Logique pure, testée par Jest.
 */
export type MythSegment = { kind: 'myth' | 'fact' | 'plain'; text: string };

const MARKER = /(❌|✅)️?\s*/g;

export const hasMythMarkers = (text: string): boolean => /❌|✅/.test(text);

export const splitMythMarkers = (text: string): MythSegment[] => {
  const segments: MythSegment[] = [];
  let kind: MythSegment['kind'] = 'plain';
  let last = 0;
  const push = (end: number) => {
    const chunk = text.slice(last, end).trim();
    if (chunk) segments.push({ kind, text: chunk });
  };
  for (const match of text.matchAll(MARKER)) {
    push(match.index ?? 0);
    kind = match[1] === '❌' ? 'myth' : 'fact';
    last = (match.index ?? 0) + match[0].length;
  }
  push(text.length);
  return segments;
};
