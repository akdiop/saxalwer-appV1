/**
 * Objectifs santé : des buts simples que l'utilisatrice se fixe, avec un
 * pointage « fait aujourd'hui ». Stockage chiffré sur l'appareil. Logique
 * pure, testée par Jest.
 */
import type { LifeSituation } from '../context/appcontext';

export const HEALTH_GOALS_KEY = 'saxalwer_health_goals';
export const MAX_ACTIVE_GOALS = 5;

export type GoalRhythm = 'daily' | 'weekly';

export interface HealthGoal {
  id: string;
  createdAt: number;
  title: string;
  rhythm: GoalRhythm;
  /** Fois par semaine visées (1 à 7). */
  target: number;
  /** Jours pointés (AAAA-MM-JJ). */
  checkins: string[];
  reminder: boolean;
  archivedAt?: number;
}

export interface GoalSuggestion {
  fr: string;
  wo: string;
  rhythm: GoalRhythm;
  target: number;
}

const COMMON: GoalSuggestion[] = [
  { fr: 'Boire assez d’eau', wo: 'Naan ndox mu doy', rhythm: 'daily', target: 7 },
  { fr: 'Marcher 20 minutes', wo: 'Dox 20 simili', rhythm: 'weekly', target: 3 },
  { fr: 'Dormir à heure régulière', wo: 'Nelaw ci benn waxtu bés bu nekk', rhythm: 'daily', target: 5 },
  { fr: 'Prendre un moment pour moi', wo: 'Jël ab diir ngir sama bopp', rhythm: 'weekly', target: 2 },
];

const BY_SITUATION: Partial<Record<LifeSituation, GoalSuggestion[]>> = {
  cycles: [{ fr: 'Noter mes règles et mes symptômes', wo: 'Bind sama weer ak sama màndarga', rhythm: 'weekly', target: 1 }],
  contraception: [{ fr: 'Prendre ma contraception à heure fixe', wo: 'Jël sama fagaru ëmb ci waxtu wu tëru', rhythm: 'daily', target: 7 }],
  trying: [{ fr: 'Prendre l’acide folique conseillé', wo: 'Jël acide folique bi ñu ma digal', rhythm: 'daily', target: 7 }],
  pregnant: [{ fr: 'Aller à mes consultations prénatales', wo: 'Dem ci sama seetu ëmb yi (CPN)', rhythm: 'weekly', target: 1 }],
  postpartum: [{ fr: 'Me reposer quand bébé dort', wo: 'Noflaay bu sama doom nelawee', rhythm: 'daily', target: 4 }],
  menopause: [{ fr: 'Bouger un peu chaque jour', wo: 'Yëngu tuuti bés bu nekk', rhythm: 'daily', target: 5 }],
};

export const goalSuggestions = (situation: LifeSituation | null): GoalSuggestion[] => [
  ...((situation && BY_SITUATION[situation]) || []),
  ...COMMON,
];

export const isoDay = (d: Date = new Date()): string => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** Lundi de la semaine du jour donné (AAAA-MM-JJ). */
export const weekStart = (d: Date = new Date()): string => {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const offset = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - offset);
  return isoDay(copy);
};

export const buildGoal = (
  input: { title: string; rhythm: GoalRhythm; target: number; reminder?: boolean },
  now: number = Date.now()
): HealthGoal | null => {
  const title = input.title.trim().slice(0, 80);
  if (!title) return null;
  return {
    id: `goal_${now}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: now,
    title,
    rhythm: input.rhythm,
    target: Math.min(7, Math.max(1, Math.round(input.target))),
    checkins: [],
    reminder: Boolean(input.reminder),
  };
};

/** Pointe ou dépointe le jour donné. */
export const toggleCheckin = (goal: HealthGoal, day: string): HealthGoal => ({
  ...goal,
  checkins: goal.checkins.includes(day)
    ? goal.checkins.filter((d) => d !== day)
    : [...goal.checkins, day].sort().slice(-400),
});

export const weekProgress = (goal: HealthGoal, today: Date = new Date()) => {
  const start = weekStart(today);
  const end = isoDay(today);
  const done = goal.checkins.filter((d) => d >= start && d <= end).length;
  return { done, target: goal.target, reached: done >= goal.target };
};

/** Semaines consécutives (jusqu'à la semaine en cours incluse si atteinte) où l'objectif a été tenu. */
export const weekStreak = (goal: HealthGoal, today: Date = new Date()): number => {
  let streak = 0;
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  for (let i = 0; i < 104; i++) {
    const start = weekStart(cursor);
    const endDate = new Date(cursor);
    const end = isoDay(endDate);
    const done = goal.checkins.filter((d) => d >= start && d <= end).length;
    if (done >= goal.target) streak++;
    else if (i > 0) break;
    cursor.setDate(cursor.getDate() - ((cursor.getDay() + 6) % 7) - 1);
  }
  return streak;
};

/** Nombre total de semaines où l'objectif a été tenu. */
export const weeksReached = (goal: HealthGoal): number => {
  const perWeek = new Map<string, number>();
  goal.checkins.forEach((d) => {
    const [y, m, day] = d.split('-').map(Number);
    const key = weekStart(new Date(y, m - 1, day));
    perWeek.set(key, (perWeek.get(key) ?? 0) + 1);
  });
  return [...perWeek.values()].filter((n) => n >= goal.target).length;
};

export const activeGoals = (goals: HealthGoal[]) => goals.filter((g) => !g.archivedAt);

export const parseGoals = (raw: unknown): HealthGoal[] =>
  Array.isArray(raw)
    ? raw
        .filter((g): g is HealthGoal => Boolean(g) && typeof g.id === 'string' && typeof g.title === 'string')
        .map((g) => ({
          id: g.id,
          createdAt: typeof g.createdAt === 'number' ? g.createdAt : 0,
          title: g.title.slice(0, 80),
          rhythm: g.rhythm === 'weekly' ? 'weekly' : 'daily',
          target: Math.min(7, Math.max(1, Number(g.target) || 1)),
          checkins: Array.isArray(g.checkins) ? g.checkins.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)) : [],
          reminder: Boolean(g.reminder),
          archivedAt: typeof g.archivedAt === 'number' ? g.archivedAt : undefined,
        }))
    : [];
