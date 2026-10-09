// Logique pure de notify-new-entry (sans Deno), testée par Jest
// (__tests__/security/notifyNewEntry.test.ts).
//
// La fonction n'est appelée que par les déclencheurs de la base (webhooks
// d'insertion). Elle refuse tout appel sans le secret partagé, et tout corps
// qui n'a pas la forme exacte d'un webhook d'insertion sur une table connue :
// personne ne peut plus lui faire envoyer un e-mail à une adresse choisie.

export const ALLOWED_TABLES = [
  'contact_messages',
  'newsletter_subscriptions',
  'participation_requests',
  'partner_requests',
  'health_professionals',
] as const;
export type AllowedTable = (typeof ALLOWED_TABLES)[number];

export const SECRET_HEADER = 'x-saxalwer-webhook-secret';
/** Accusés de réception par destinataire et par jour. */
export const AUTO_REPLY_PER_RECIPIENT_PER_DAY = 3;
/** Notifications internes par jour (toutes tables). */
export const INTERNAL_PER_DAY = 300;

export function sameSecret(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * Appelant de confiance : les déclencheurs de la base envoient la clé
 * service_role ; un secret dédié peut la remplacer. Comparaison exacte en
 * temps constant (ne dépend pas de la vérification JWT de la plateforme).
 */
export function isTrustedCaller(input: {
  bearer: string;
  serviceRoleKey: string;
  headerSecret: string;
  webhookSecret: string;
}): boolean {
  return sameSecret(input.bearer, input.serviceRoleKey) || sameSecret(input.headerSecret, input.webhookSecret);
}

export interface InsertWebhook {
  table: AllowedTable;
  record: Record<string, unknown>;
}

/** Valide la forme d'un webhook d'insertion Supabase ; null sinon. */
export function parseInsertWebhook(body: unknown): InsertWebhook | null {
  if (!body || typeof body !== 'object') return null;
  const { type, schema, table, record } = body as Record<string, unknown>;
  if (type !== 'INSERT' || schema !== 'public') return null;
  if (typeof table !== 'string' || !(ALLOWED_TABLES as readonly string[]).includes(table)) return null;
  if (!record || typeof record !== 'object' || Array.isArray(record)) return null;
  return { table: table as AllowedTable, record: record as Record<string, unknown> };
}

const EMAIL = /^[A-Z0-9._%+-]{1,64}@[A-Z0-9.-]{1,190}\.[A-Z]{2,24}$/i;

/** Adresse de réponse valide, ou null. Une seule adresse, sans espace ni séparateur. */
export function replyAddress(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = value.trim();
  return EMAIL.test(email) ? email.toLowerCase() : null;
}

/** Nettoie une valeur affichée dans un e-mail texte (longueur bornée, sans caractères de contrôle). */
export function field(value: unknown, max = 2000): string {
  if (value === undefined || value === null || value === '') return 'Non renseigné';
  const text = Array.isArray(value) ? (value.length ? value.join(', ') : '') : String(value);
  const clean = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  return clean ? clean.slice(0, max) : 'Non renseigné';
}
