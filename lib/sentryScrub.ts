/**
 * Filtrage des rapports d'erreur avant envoi à Sentry.
 *
 * Logique pure (sans import de Sentry) pour être testable. Principe : ne
 * transmettre que ce qui sert à corriger un plantage (type d'erreur, pile
 * d'appels, version, plateforme) et retirer tout ce qui peut décrire ce que
 * fait, lit ou tape l'utilisatrice.
 */

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
// Numéros de téléphone (formats sénégalais et internationaux) : 7 chiffres ou plus.
const PHONE = /(?:\+|00)?\d[\d\s.-]{6,}\d/g;
const UUID = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
const JWT = /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g;
const MAX_MESSAGE = 300;

export function scrubText(value: string): string {
  return value
    .replace(JWT, '[jeton]')
    .replace(EMAIL, '[email]')
    .replace(UUID, '[id]')
    .replace(PHONE, '[numéro]')
    .slice(0, MAX_MESSAGE);
}

/** Garde le chemin d'une adresse, sans requête, ancre ni identifiant. */
export function scrubUrl(value: string): string {
  const withoutQuery = value.split(/[?#]/)[0];
  return scrubText(withoutQuery).replace(/\/\d+(?=\/|$)/g, '/[n]');
}

type Crumb = { category?: string; type?: string; message?: string; data?: Record<string, unknown>; level?: string };

/** Fil d'Ariane : seules la navigation et les requêtes réseau (adresses nettoyées) sont gardées. */
export function scrubBreadcrumb<T extends Crumb>(crumb: T): T | null {
  const category = crumb.category ?? '';
  if (category === 'console' || category.startsWith('ui.') || category === 'touch' || category === 'xhr.body') {
    return null;
  }
  if (category === 'navigation' || crumb.type === 'navigation') {
    const data: Record<string, unknown> = {};
    if (typeof crumb.data?.from === 'string') data.from = scrubUrl(crumb.data.from);
    if (typeof crumb.data?.to === 'string') data.to = scrubUrl(crumb.data.to);
    return { ...crumb, message: undefined, data };
  }
  if (category === 'xhr' || category === 'fetch' || crumb.type === 'http') {
    const data: Record<string, unknown> = {};
    if (typeof crumb.data?.url === 'string') data.url = scrubUrl(crumb.data.url);
    if (typeof crumb.data?.method === 'string') data.method = crumb.data.method;
    if (typeof crumb.data?.status_code === 'number') data.status_code = crumb.data.status_code;
    return { ...crumb, message: undefined, data };
  }
  return null;
}

type Frame = { filename?: string; abs_path?: string; vars?: unknown; context_line?: string; pre_context?: string[]; post_context?: string[] };
type SentryEventLike = {
  message?: string;
  exception?: { values?: { type?: string; value?: string; stacktrace?: { frames?: Frame[] } }[] };
  breadcrumbs?: Crumb[];
  request?: unknown;
  user?: unknown;
  extra?: Record<string, unknown>;
  contexts?: Record<string, unknown>;
  tags?: Record<string, unknown>;
  [key: string]: unknown;
};

/** Contextes techniques conservés (appareil, système, application, environnement d'exécution). */
const KEPT_CONTEXTS = ['os', 'device', 'app', 'runtime', 'react_native_context'];
const KEPT_EXTRA = ['componentStack'];

export function scrubEvent<T extends SentryEventLike>(event: T): T {
  const out: SentryEventLike = { ...event };
  delete out.request;
  delete out.user;
  delete out.server_name;
  if (typeof out.message === 'string') out.message = scrubText(out.message);

  if (out.exception?.values) {
    out.exception = {
      ...out.exception,
      values: out.exception.values.map((value) => ({
        ...value,
        value: typeof value.value === 'string' ? scrubText(value.value) : value.value,
        stacktrace: value.stacktrace && {
          ...value.stacktrace,
          frames: value.stacktrace.frames?.map(({ vars: _vars, context_line: _c, pre_context: _p, post_context: _q, ...frame }) => frame),
        },
      })),
    };
  }

  if (out.breadcrumbs) {
    out.breadcrumbs = out.breadcrumbs.map((c) => scrubBreadcrumb(c)).filter((c): c is Crumb => c !== null);
  }

  if (out.extra) {
    const extra: Record<string, unknown> = {};
    for (const key of KEPT_EXTRA) {
      if (typeof out.extra[key] === 'string') extra[key] = (out.extra[key] as string).slice(0, 2000);
    }
    out.extra = extra;
  }

  if (out.contexts) {
    const contexts: Record<string, unknown> = {};
    for (const key of KEPT_CONTEXTS) {
      if (out.contexts[key] !== undefined) contexts[key] = out.contexts[key];
    }
    // Le nom de l'appareil est souvent celui de sa propriétaire (« iPhone de … »).
    if (contexts.device && typeof contexts.device === 'object') {
      const { name: _name, ...device } = contexts.device as Record<string, unknown>;
      contexts.device = device;
    }
    out.contexts = contexts;
  }
  return out as T;
}
