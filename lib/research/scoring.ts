/**
 * Calcul des scores de recherche — n'applique QUE la méthode déclarée par un
 * instrument validé (lib/research/instruments.ts). Aucune échelle, aucun
 * barème et aucun seuil ne sont choisis ici.
 */
import {
  instrumentBlockers,
  type InstrumentDefinition,
  type ItemDefinition,
  type ResearchLanguage,
  type ScoreField,
} from './instruments';

export type Response = string | number | null | undefined;

export interface DomainScore {
  domain: string;
  target: ScoreField;
  score: number | null;
  nEvaluable: number;
  reason?: 'insufficient_evaluable';
}

export type ScoringResult =
  | { status: 'blocked'; blockers: string[] }
  | { status: 'scored'; domains: DomainScore[] };

const round2 = (value: number) => Math.round(value * 100) / 100;

/** Valeur évaluable d'une réponse, ou null si manquante ou hors bornes. */
function evaluable(item: ItemDefinition, response: Response): string | number | null {
  if (response === null || response === undefined || response === '') return null;
  if (item.missingValues?.includes(String(response))) return null;
  if (item.kind === 'answer_key') {
    return typeof response === 'string' && item.options.includes(response) ? response : null;
  }
  return typeof response === 'number' && Number.isInteger(response) && response >= item.min && response <= item.max
    ? response
    : null;
}

export function scoreAssessment(
  instrument: InstrumentDefinition,
  language: ResearchLanguage,
  responses: Record<string, Response>
): ScoringResult {
  const blockers = instrumentBlockers(instrument, language);
  if (blockers.length > 0) return { status: 'blocked', blockers };

  const items = new Map(instrument.items.map((item) => [item.id, item]));
  const domains = instrument.domains.map((domain): DomainScore => {
    const values = domain.items
      .map((id) => {
        const item = items.get(id)!;
        const value = evaluable(item, responses[id]);
        return value === null ? null : { item, value };
      })
      .filter((v): v is { item: ItemDefinition; value: string | number } => v !== null);

    const base = { domain: domain.id, target: domain.target, nEvaluable: values.length };
    if (values.length < domain.minEvaluable) return { ...base, score: null, reason: 'insufficient_evaluable' };

    if (domain.scoring === 'percent_correct') {
      const correct = values.filter(
        ({ item, value }) => item.kind === 'answer_key' && item.correct.includes(String(value))
      ).length;
      return { ...base, score: round2((100 * correct) / values.length) };
    }
    const numbers = values.map(({ item, value }) =>
      item.kind === 'ordinal' && item.reverse ? item.min + item.max - Number(value) : Number(value)
    );
    const total = numbers.reduce((a, b) => a + b, 0);
    return { ...base, score: round2(domain.scoring === 'sum' ? total : total / numbers.length) };
  });
  return { status: 'scored', domains };
}
