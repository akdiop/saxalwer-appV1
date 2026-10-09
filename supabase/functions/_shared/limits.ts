// Quotas superposés pour les fonctions coûteuses (logique pure, testée par
// Jest : __tests__/security/limits.test.ts).
//
// Une session anonyme se crée en un appel : un quota par session seul se
// contourne en ouvrant de nouvelles sessions. On ajoute donc :
// - un quota par adresse IP, large (plusieurs utilisatrices peuvent partager
//   une connexion : wifi d'école, réseau mobile) ;
// - un plafond quotidien global, qui borne le coût quoi qu'il arrive.
// Les vérifications s'arrêtent au premier quota dépassé.

export interface LimitRule {
  scope: 'user' | 'ip' | 'global';
  key: string;
  limit: number;
  windowMs: number;
}

export interface LimitConfig {
  perUser: { limit: number; windowMs: number };
  perIp: { limit: number; windowMs: number };
  globalPerDay: number;
}

const TEN_MIN = 10 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export const LIMITS: Record<'chat-assistant' | 'transcribe-audio' | 'datalab-ingest', LimitConfig> = {
  'chat-assistant': { perUser: { limit: 20, windowMs: TEN_MIN }, perIp: { limit: 100, windowMs: TEN_MIN }, globalPerDay: 3000 },
  'transcribe-audio': { perUser: { limit: 15, windowMs: TEN_MIN }, perIp: { limit: 60, windowMs: TEN_MIN }, globalPerDay: 1000 },
  'datalab-ingest': { perUser: { limit: 30, windowMs: TEN_MIN }, perIp: { limit: 300, windowMs: TEN_MIN }, globalPerDay: 50000 },
};

export function layeredRules(
  fn: keyof typeof LIMITS,
  caller: { userId: string | null; ip: string },
  options: { includeUser?: boolean } = {}
): LimitRule[] {
  const cfg = LIMITS[fn];
  const rules: LimitRule[] = [];
  if (options.includeUser !== false && caller.userId) {
    rules.push({ scope: 'user', key: `${fn}:user:${caller.userId}`, ...cfg.perUser });
  }
  rules.push({ scope: 'ip', key: `${fn}:ip:${caller.ip || 'unknown'}`, ...cfg.perIp });
  rules.push({ scope: 'global', key: `${fn}:global`, limit: cfg.globalPerDay, windowMs: DAY });
  return rules;
}

export async function withinAll(
  rules: LimitRule[],
  check: (key: string, limit: number, windowMs: number) => Promise<boolean>
): Promise<{ ok: true } | { ok: false; scope: LimitRule['scope'] }> {
  for (const rule of rules) {
    if (!(await check(rule.key, rule.limit, rule.windowMs))) return { ok: false, scope: rule.scope };
  }
  return { ok: true };
}
