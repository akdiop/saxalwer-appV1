/**
 * Mythe ou réalité, par tours : 10 cartes au départ, puis 5 nouvelles chaque
 * fois que toutes les cartes ouvertes ont reçu une réponse. Logique pure,
 * testée par Jest.
 */

export const FIRST_ROUND_SIZE = 10;
export const NEXT_ROUND_SIZE = 5;

export interface RoundState {
  /** Nombre de cartes ouvertes (les premières du jeu, dans l'ordre). */
  unlocked: number;
  /** Tour en cours, à partir de 1. */
  round: number;
  /** Réponses données parmi les cartes ouvertes. */
  answeredInRound: number;
  /** Toutes les cartes du jeu sont ouvertes et ont reçu une réponse. */
  allDone: boolean;
}

export const roundState = (deckIds: number[], answered: number[]): RoundState => {
  const done = new Set(answered);
  const total = deckIds.length;
  let unlocked = Math.min(FIRST_ROUND_SIZE, total);
  let round = 1;
  while (unlocked < total && deckIds.slice(0, unlocked).every((id) => done.has(id))) {
    unlocked = Math.min(unlocked + NEXT_ROUND_SIZE, total);
    round++;
  }
  const answeredInRound = deckIds.slice(0, unlocked).filter((id) => done.has(id)).length;
  return { unlocked, round, answeredInRound, allDone: unlocked === total && answeredInRound === total };
};

/** Nombre de cartes débloquées par une réponse (0 si aucune). */
export const newlyUnlocked = (deckIds: number[], before: number[], after: number[]): number =>
  roundState(deckIds, after).unlocked - roundState(deckIds, before).unlocked;
