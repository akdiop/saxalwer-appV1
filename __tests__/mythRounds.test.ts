import { MYTHS_REALITIES } from '../data/mythsRealities';
import { FIRST_ROUND_SIZE, newlyUnlocked, roundState } from '../utils/mythRounds';

const deck = Array.from({ length: 30 }, (_, i) => i + 1);
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

describe('Mythe ou réalité par tours', () => {
  it('ouvre 10 cartes au départ', () => {
    expect(roundState(deck, [])).toEqual({ unlocked: 10, round: 1, answeredInRound: 0, allDone: false });
  });

  it('débloque 5 cartes quand les 10 premières sont faites', () => {
    expect(roundState(deck, range(1, 9)).unlocked).toBe(10);
    expect(roundState(deck, range(1, 10))).toMatchObject({ unlocked: 15, round: 2, answeredInRound: 10 });
    expect(newlyUnlocked(deck, range(1, 9), range(1, 10))).toBe(5);
  });

  it('enchaîne les tours jusqu’à 30', () => {
    expect(roundState(deck, range(1, 15))).toMatchObject({ unlocked: 20, round: 3 });
    expect(roundState(deck, range(1, 25))).toMatchObject({ unlocked: 30, round: 5 });
    expect(roundState(deck, range(1, 30))).toMatchObject({ unlocked: 30, allDone: true });
  });

  it('une réponse hors des cartes ouvertes ne débloque rien', () => {
    expect(roundState(deck, [...range(1, 9), 25]).unlocked).toBe(10);
  });

  it('le jeu contient au moins 30 cartes, complètes et sans doublon', () => {
    expect(MYTHS_REALITIES.length).toBeGreaterThanOrEqual(30);
    expect(new Set(MYTHS_REALITIES.map((m) => m.id)).size).toBe(MYTHS_REALITIES.length);
    MYTHS_REALITIES.forEach((m) => {
      expect(m.statementFr && m.statementWo && m.explanationFr && m.explanationWo && m.categoryWo).toBeTruthy();
    });
    expect(FIRST_ROUND_SIZE).toBe(10);
  });
});
