// FICHIER GÉNÉRÉ — ne pas modifier. Source : lib/datalab/validate.ts (npm run sync:datalab)
import { EVENT_CATALOGUE, type EventName, type PropRule } from './events.ts';

export type ValidationResult =
  | { ok: true; props: Record<string, string | boolean> }
  | { ok: false; reason: string };

const INSTANCE_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;

const checkRule = (rule: PropRule, value: unknown): boolean => {
  switch (rule.kind) {
    case 'enum':
      return typeof value === 'string' && rule.values.includes(value);
    case 'boolean':
      return typeof value === 'boolean';
    case 'pattern':
      return typeof value === 'string' && value.length <= rule.maxLength && rule.regex.test(value);
  }
};

/**
 * Valide les propriétés d'un événement contre le catalogue. Toute propriété
 * inconnue fait rejeter l'événement entier : mieux vaut perdre une mesure
 * que transmettre une donnée non prévue (texte, identifiant de contenu...).
 */
export function validateEventProps(name: string, props: unknown): ValidationResult {
  if (!Object.prototype.hasOwnProperty.call(EVENT_CATALOGUE, name)) {
    return { ok: false, reason: 'unknown_event' };
  }
  const spec = EVENT_CATALOGUE[name as EventName];
  const input = props ?? {};
  if (typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, reason: 'props_not_object' };
  }

  const rules = spec.props as Record<string, PropRule>;
  const clean: Record<string, string | boolean> = {};

  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    const rule = rules[key];
    if (!rule) {
      return { ok: false, reason: `unexpected_prop:${key}` };
    }
    if (!checkRule(rule, value)) {
      return { ok: false, reason: `invalid_value:${key}` };
    }
    clean[key] = value as string | boolean;
  }

  for (const key of spec.required) {
    if (!(key in clean)) {
      return { ok: false, reason: `missing_prop:${key}` };
    }
  }

  return { ok: true, props: clean };
}

export const isValidInstanceId = (value: unknown): value is string =>
  typeof value === 'string' && INSTANCE_ID_PATTERN.test(value);
