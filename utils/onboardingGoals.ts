/**
 * Onboarding court : l'âge et les besoins suffisent pour ouvrir l'accueil.
 * L'objectif principal (et secondaire) se déduit des besoins choisis, dans
 * l'ordre : le premier besoin donne l'objectif principal. Les autres
 * questions (contexte, ton, audio…) sont proposées ensuite sur l'accueil.
 * Logique pure, testée par Jest.
 */
import type { GoalId } from '../context/appcontext';

export type GoalKey =
  | 'Cycle & Règles'
  | 'Contraception'
  | 'Grossesse & Fertilité'
  | 'Ménopause & Transitions'
  | 'Bien-être général';

const NEED_TO_GOAL: Record<string, GoalKey> = {
  'Cycle & Règles': 'Cycle & Règles',
  'Douleurs & Symptômes': 'Bien-être général',
  Contraception: 'Contraception',
  'Prévention IST': 'Bien-être général',
  Fertilité: 'Grossesse & Fertilité',
  'Suivi de grossesse': 'Grossesse & Fertilité',
  Ménopause: 'Ménopause & Transitions',
  'Infos ménopause 50+': 'Ménopause & Transitions',
  'Protection & Urgence': 'Bien-être général',
};

export const GOAL_KEY_TO_ID: Record<GoalKey, GoalId> = {
  'Cycle & Règles': 'cycle',
  Contraception: 'contraception',
  'Grossesse & Fertilité': 'grossesse',
  'Ménopause & Transitions': 'menopause',
  'Bien-être général': 'bienetre',
};

const GOAL_ID_TO_KEY = Object.fromEntries(
  Object.entries(GOAL_KEY_TO_ID).map(([key, id]) => [id, key])
) as Record<GoalId, GoalKey>;

export const goalKeyFromId = (id: GoalId | undefined): GoalKey | null => (id ? GOAL_ID_TO_KEY[id] ?? null : null);

export type DerivedLifeSituation = 'cycles' | 'contraception' | 'pregnant' | 'trying' | 'menopause' | 'general';

export interface DerivedGoals {
  primaryGoal: GoalKey;
  secondaryGoal: GoalKey | null;
  goalIds: GoalId[];
  lifeSituation: DerivedLifeSituation;
  /** Renseigné seulement quand un besoin le dit clairement. */
  pregnancyStatus: 'pregnant' | 'trying' | null;
}

export const deriveGoalsFromNeeds = (needs: string[]): DerivedGoals => {
  const keys: GoalKey[] = [];
  for (const need of needs) {
    const key = NEED_TO_GOAL[need];
    if (key && !keys.includes(key)) keys.push(key);
  }
  const primaryGoal = keys[0] ?? 'Bien-être général';
  const secondaryGoal = keys[1] ?? null;

  const pregnant = needs.includes('Suivi de grossesse');
  const trying = needs.includes('Fertilité');
  const pregnancyStatus = pregnant ? 'pregnant' : trying ? 'trying' : null;

  const lifeSituation: DerivedLifeSituation =
    primaryGoal === 'Cycle & Règles'
      ? 'cycles'
      : primaryGoal === 'Contraception'
        ? 'contraception'
        : primaryGoal === 'Grossesse & Fertilité'
          ? pregnant
            ? 'pregnant'
            : 'trying'
          : primaryGoal === 'Ménopause & Transitions'
            ? 'menopause'
            : 'general';

  return {
    primaryGoal,
    secondaryGoal,
    goalIds: keys.slice(0, 2).map((key) => GOAL_KEY_TO_ID[key]),
    lifeSituation,
    pregnancyStatus,
  };
};
