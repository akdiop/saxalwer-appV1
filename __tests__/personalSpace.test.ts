import { NOT_ALONE_TOPICS } from '../data/notAlone';
import { computeAchievements, countRewarded, type AchievementInputs } from '../utils/achievements';
import {
  activeGoals,
  buildGoal,
  goalSuggestions,
  parseGoals,
  toggleCheckin,
  weekProgress,
  weekStart,
  weekStreak,
  weeksReached,
} from '../utils/healthGoals';
import {
  MAX_TRUSTED_CONTACTS,
  addContact,
  buildContact,
  normalizePhone,
  parseContacts,
  smsUrl,
} from '../utils/trustedContacts';

describe('réseau de confiance', () => {
  it('normalise les numéros et rejette les trop courts', () => {
    expect(normalizePhone('77 123 45 67')).toBe('771234567');
    expect(normalizePhone('+221 77-123-45-67')).toBe('+221771234567');
    expect(normalizePhone('123')).toBeNull();
  });

  it('exige un prénom et un numéro valide', () => {
    expect(buildContact({ name: '  ', phone: '771234567' })).toBeNull();
    expect(buildContact({ name: 'Awa', phone: 'abc' })).toBeNull();
    expect(buildContact({ name: ' Awa ', phone: '771234567', relation: ' sœur ' })).toMatchObject({ name: 'Awa', relation: 'sœur' });
  });

  it('limite à trois proches', () => {
    let list = parseContacts([]);
    for (let i = 0; i < 5; i++) list = addContact(list, buildContact({ name: `P${i}`, phone: '771234567' }, i)!);
    expect(list).toHaveLength(MAX_TRUSTED_CONTACTS);
  });

  it('le message « rappelle-moi » ne dit rien de la raison', () => {
    const c = buildContact({ name: 'Awa', phone: '771234567' })!;
    const url = decodeURIComponent(smsUrl(c, false, false));
    expect(url).toMatch(/^sms:771234567\?body=/);
    expect(url).not.toMatch(/santé|règles|grossesse|violence|SaxalWér/i);
  });
});

describe('objectifs santé', () => {
  const monday = new Date(2026, 9, 12);
  const wednesday = new Date(2026, 9, 14);

  it('la semaine commence le lundi', () => {
    expect(weekStart(wednesday)).toBe('2026-10-12');
    expect(weekStart(new Date(2026, 9, 18))).toBe('2026-10-12');
  });

  it('pointe et dépointe un jour', () => {
    const g = buildGoal({ title: 'Marcher', rhythm: 'weekly', target: 2 })!;
    const once = toggleCheckin(g, '2026-10-12');
    expect(once.checkins).toEqual(['2026-10-12']);
    expect(toggleCheckin(once, '2026-10-12').checkins).toEqual([]);
  });

  it('calcule la progression et les semaines tenues', () => {
    let g = buildGoal({ title: 'Marcher', rhythm: 'weekly', target: 2 })!;
    for (const d of ['2026-09-29', '2026-10-01', '2026-10-06', '2026-10-08', '2026-10-12', '2026-10-14']) g = toggleCheckin(g, d);
    expect(weekProgress(g, wednesday)).toEqual({ done: 2, target: 2, reached: true });
    expect(weeksReached(g)).toBe(3);
    expect(weekStreak(g, wednesday)).toBe(3);
    expect(weekProgress(g, monday).done).toBe(1);
  });

  it('borne la cible et refuse un titre vide', () => {
    expect(buildGoal({ title: ' ', rhythm: 'daily', target: 3 })).toBeNull();
    expect(buildGoal({ title: 'x', rhythm: 'daily', target: 12 })!.target).toBe(7);
  });

  it('propose des idées selon la situation de vie', () => {
    expect(goalSuggestions('contraception')[0].fr).toMatch(/contraception/);
    expect(goalSuggestions(null).length).toBeGreaterThan(0);
  });

  it('relit le stockage en ignorant ce qui est mal formé', () => {
    const goals = parseGoals([{ id: 'a', title: 'ok', checkins: ['2026-10-01', 'bad'], target: 99 }, { title: 'sans id' }, null]);
    expect(goals).toHaveLength(1);
    expect(goals[0].checkins).toEqual(['2026-10-01']);
    expect(goals[0].target).toBe(7);
    expect(activeGoals([{ ...goals[0], archivedAt: 1 }])).toHaveLength(0);
  });
});

describe('réussites', () => {
  const zero: AchievementInputs = {
    articlesRead: 0,
    quizAnswers: 0,
    glossaryTerms: 0,
    questionsSaved: 0,
    consultationNotes: 0,
    barriersNamed: 0,
    goalWeeksReached: 0,
    trustedContacts: 0,
    journalEntries: 0,
  };

  it('rien n’est débloqué au départ', () => {
    expect(computeAchievements(zero).every((a) => !a.unlocked)).toBe(true);
  });

  it('débloque selon les seuils et plafonne la progression', () => {
    const list = computeAchievements({ ...zero, articlesRead: 3, consultationNotes: 1 });
    expect(list.find((a) => a.id === 'first_read')?.unlocked).toBe(true);
    expect(list.find((a) => a.id === 'reader')).toMatchObject({ unlocked: false, current: 3, goal: 10 });
    expect(list.find((a) => a.id === 'consulted')?.unlocked).toBe(true);
  });

  it('compte les clés du registre des graines', () => {
    expect(countRewarded(['article_read:1', 'article_read:2', 'quiz_answer:myth:1'], 'article_read')).toBe(2);
  });
});

describe('Suis-je seule ?', () => {
  it('chaque thème a ses textes et aucun chiffre', () => {
    NOT_ALONE_TOPICS.forEach((t) => {
      expect(t.fr && t.wo && t.messageFr && t.messageWo && t.tag).toBeTruthy();
      expect(t.messageFr).not.toMatch(/\d/);
    });
  });
});
