/**
 * Comparaison T0/T1 — DESCRIPTIVE uniquement.
 *
 * Sans groupe de comparaison ni protocole approprié, une différence avant /
 * après ne prouve pas un effet de l'application (maturation, effet de
 * l'enquête, attrition, régression vers la moyenne…). Le résultat porte donc
 * toujours la mention « descriptif » et n'inclut ni test statistique ni taille
 * d'effet. Les petits effectifs sont masqués.
 */
import type { Moment } from './instruments';

export const DESCRIPTIVE_DISCLAIMER =
  "Comparaison descriptive avant/après sur des participantes appariées. Elle ne constitue pas une preuve d'effet de l'application : sans protocole comparatif, les changements peuvent avoir d'autres causes (attrition, effet de l'enquête, contexte).";

export const MIN_PAIRS = 10;

export interface MeasurePoint {
  pairId: string;
  moment: Moment;
  score: number | null;
  instrumentVersion: string;
  translationVersion: string;
}

export type PairedSummary =
  | { status: 'blocked'; reason: 'mixed_versions' | 'invalid_moments' }
  | { status: 'suppressed'; nPairs: number | null; disclaimer: string }
  | {
      status: 'described';
      interpretation: 'descriptive_only';
      nPairs: number;
      unpaired: number;
      meanBefore: number;
      meanAfter: number;
      meanChange: number;
      increased: number | null;
      unchanged: number | null;
      decreased: number | null;
      disclaimer: string;
    };

const round2 = (value: number) => Math.round(value * 100) / 100;

export function describePairedChange(
  points: MeasurePoint[],
  before: Moment = 'T0',
  after: Moment = 'T1',
  k = MIN_PAIRS
): PairedSummary {
  if (before === after) return { status: 'blocked', reason: 'invalid_moments' };
  const relevant = points.filter((p) => p.moment === before || p.moment === after);
  // Deux versions d'instrument ou de traduction ne se comparent pas.
  if (new Set(relevant.map((p) => `${p.instrumentVersion}|${p.translationVersion}`)).size > 1) {
    return { status: 'blocked', reason: 'mixed_versions' };
  }

  const byPair = new Map<string, Partial<Record<Moment, number | null>>>();
  for (const p of relevant) {
    const entry = byPair.get(p.pairId) ?? {};
    if (p.moment in entry) entry[p.moment] = null; // doublon : non exploitable
    else entry[p.moment] = p.score;
    byPair.set(p.pairId, entry);
  }
  const pairs: [number, number][] = [];
  let unpaired = 0;
  for (const entry of byPair.values()) {
    const a = entry[before];
    const b = entry[after];
    if (typeof a === 'number' && typeof b === 'number') pairs.push([a, b]);
    else unpaired += 1;
  }

  const n = pairs.length;
  if (n < k) return { status: 'suppressed', nPairs: n === 0 ? 0 : null, disclaimer: DESCRIPTIVE_DISCLAIMER };

  const mean = (values: number[]) => round2(values.reduce((s, v) => s + v, 0) / values.length);
  const masked = (count: number) => (count > 0 && count < k ? null : count);
  return {
    status: 'described',
    interpretation: 'descriptive_only',
    nPairs: n,
    unpaired,
    meanBefore: mean(pairs.map(([a]) => a)),
    meanAfter: mean(pairs.map(([, b]) => b)),
    meanChange: mean(pairs.map(([a, b]) => b - a)),
    increased: masked(pairs.filter(([a, b]) => b > a).length),
    unchanged: masked(pairs.filter(([a, b]) => b === a).length),
    decreased: masked(pairs.filter(([a, b]) => b < a).length),
    disclaimer: DESCRIPTIVE_DISCLAIMER,
  };
}
