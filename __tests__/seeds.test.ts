import {
  EMPTY_SEEDS,
  MAX_TICKETS_PER_DRAW,
  SEED_RULES,
  TICKET_COST,
  award,
  balanceOf,
  buyTicket,
  isProfileComplete,
  levelOf,
  parseSeedState,
  recordOpen,
  pendingDraws,
  markSynced,
  applyExpiry,
  expiresOn,
  DISCOVERY_ROUTES,
} from '../utils/seeds';

const day = (d: number) => new Date(2026, 9, d, 10, 0, 0);

describe('gains', () => {
  it('chaque article ne rapporte qu’une fois', () => {
    let s = award(EMPTY_SEEDS, 'article_read', '124', day(12));
    expect(s.gained).toBe(10);
    s = award(s.state, 'article_read', '124', day(13));
    expect(s.gained).toBe(0);
    expect(s.state.earned).toBe(10);
  });

  it('respecte le plafond du jour, puis repart le lendemain', () => {
    let state = EMPTY_SEEDS;
    for (let i = 0; i < 8; i += 1) state = award(state, 'article_read', `a${i}`, day(12)).state;
    expect(state.earned).toBe(5 * SEED_RULES.article_read.amount);
    const next = award(state, 'article_read', 'a99', day(13));
    expect(next.gained).toBe(10);
  });

  it('une série de 7 jours d’affilée rapporte une fois par semaine', () => {
    let state = EMPTY_SEEDS;
    let gained = 0;
    for (let d = 6; d <= 12; d += 1) {
      const r = recordOpen(state, day(d));
      state = r.state;
      gained += r.gained;
    }
    expect(gained).toBe(SEED_RULES.streak_week.amount);
    expect(recordOpen(state, day(12)).gained).toBe(0);
    let broken = EMPTY_SEEDS;
    for (const d of [6, 7, 8, 10, 11, 12]) broken = recordOpen(broken, day(d)).state;
    expect(recordOpen(broken, day(13)).gained).toBe(0);
  });
});

describe('niveaux et échange', () => {
  it('le niveau suit le total gagné, pas le solde', () => {
    expect(levelOf(0).current.id).toBe('graine');
    expect(levelOf(250)).toMatchObject({ toNext: 350 });
    expect(levelOf(250).current.id).toBe('pousse');
    expect(levelOf(5000).next).toBeNull();
  });

  it('un ticket coûte 100 graines, avec un plafond par tirage', () => {
    const rich = { ...EMPTY_SEEDS, earned: 5000 };
    const r = buyTicket(rich, 'draw-1');
    expect(r.ok).toBe(true);
    expect(balanceOf(r.state)).toBe(5000 - TICKET_COST);
    expect(levelOf(r.state.earned).current.id).toBe('baobab');
    let s = rich;
    for (let i = 0; i < MAX_TICKETS_PER_DRAW + 3; i += 1) s = buyTicket(s, 'draw-1').state;
    expect(s.ticketsByDraw['draw-1']).toBe(MAX_TICKETS_PER_DRAW);
    expect(buyTicket({ ...EMPTY_SEEDS, earned: 99 }, 'draw-1').ok).toBe(false);
  });
});

describe('garde-fous', () => {
  it('aucune action ne récompense un consentement ou une donnée de santé', () => {
    for (const action of Object.keys(SEED_RULES)) {
      expect(action).not.toMatch(/consent|cycle|symptom|journal|orientation|research|analytics|pregnan/i);
    }
    for (const route of DISCOVERY_ROUTES) {
      expect(route).not.toMatch(/journal|orientation|urgence|suivi|grossesse|mes-choix/);
    }
  });

  it('le profil complété ne dépend que du prénom et de la date de naissance', () => {
    expect(isProfileComplete({ name: 'Awa', birthdate: '2001-05-02' })).toBe(true);
    expect(isProfileComplete({ name: ' ', birthdate: '2001-05-02' })).toBe(false);
  });

  it('un état illisible repart de zéro', () => {
    expect(parseSeedState('{oops')).toEqual(EMPTY_SEEDS);
    expect(parseSeedState(JSON.stringify({ version: 1, earned: 30, spent: 0, rewarded: ['x'] })).earned).toBe(30);
  });
});

describe('expiration', () => {
  it('le solde expire 3 mois après le dernier gain ; chaque gain repousse l’échéance', () => {
    let state = award(EMPTY_SEEDS, 'article_read', '1', new Date(2026, 0, 10)).state;
    expect(expiresOn(state)).toBe('2026-04-10');
    expect(applyExpiry(state, new Date(2026, 3, 9)).lost).toBe(0);
    state = award(state, 'article_read', '2', new Date(2026, 2, 1)).state;
    expect(expiresOn(state)).toBe('2026-06-01');
    expect(applyExpiry(state, new Date(2026, 4, 15)).lost).toBe(0);
    const expired = applyExpiry(state, new Date(2026, 5, 1));
    expect(expired.lost).toBe(20);
    expect(balanceOf(expired.state)).toBe(0);
    expect(levelOf(expired.state.earned).current.id).toBe('graine');
    expect(expired.state.earned).toBe(20);
    expect(expiresOn(expired.state)).toBeNull();
  });

  it('un gain après l’échéance ne fait pas revivre les anciennes graines', () => {
    const old = award(EMPTY_SEEDS, 'article_read', '1', new Date(2026, 0, 10)).state;
    const later = award(old, 'article_read', '2', new Date(2026, 6, 1)).state;
    expect(balanceOf(later)).toBe(10);
    expect(later.earned).toBe(20);
  });

  it('les graines échangées ne sont pas comptées comme perdues', () => {
    let state = { ...EMPTY_SEEDS, earned: 250, lastEarnDay: '2026-01-10' };
    state = buyTicket(state, 'd').state;
    const r = applyExpiry(state, new Date(2026, 4, 1));
    expect(r.lost).toBe(150);
    expect(r.state.ticketsByDraw.d).toBe(1);
  });
});

describe('transmission des tickets', () => {
  it('un ticket non transmis reste en attente jusqu’à confirmation du serveur', () => {
    let state = buyTicket({ ...EMPTY_SEEDS, earned: 300 }, 'd1').state;
    state = buyTicket(state, 'd1').state;
    expect(pendingDraws(state)).toEqual(['d1']);
    state = markSynced(state, 'd1', 1);
    expect(pendingDraws(state)).toEqual(['d1']);
    state = markSynced(state, 'd1', 2);
    expect(pendingDraws(state)).toEqual([]);
  });
});
