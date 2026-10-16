import type { CycleData, NotificationPreferences, PregnancyData } from '../context/appcontext';
import { NEUTRAL_NOTIFICATION_BODY } from '../utils/notificationText';
import { buildDailyPlan, dateKey, PLAN_DAYS, type PlanParams } from '../utils/webPushPlan';

const prefs = (overrides: Partial<NotificationPreferences> = {}): NotificationPreferences =>
  ({
    cycles: true,
    contraception: true,
    articleOfDay: true,
    dailyTip: true,
    symptomLog: true,
    orientation: true,
    predictive: true,
    showDetails: false,
    frequencies: {} as NotificationPreferences['frequencies'],
    lastSent: {} as NotificationPreferences['lastSent'],
    ...overrides,
  }) as NotificationPreferences;

const cycle = (overrides: Partial<CycleData> = {}): CycleData => ({
  lastPeriodDate: '2026-10-01',
  cycleLength: 28,
  periodLength: 5,
  pillTracking: false,
  pillLogs: {},
  dailyLogs: {},
  periodDates: [],
  ...overrides,
});

const params = (overrides: Partial<PlanParams> = {}): PlanParams => ({
  cycleData: cycle(),
  pregnancyData: {} as PregnancyData,
  notificationPreferences: prefs(),
  lifeSituation: null,
  orientationCompleted: true,
  discreteMode: false,
  wo: false,
  ...overrides,
});

const FROM = new Date(2026, 9, 16, 10, 0, 0);

describe('plan des notifications web', () => {
  it('prépare un message par jour sur toute la période', () => {
    const plan = buildDailyPlan(params(), FROM);
    expect(Object.keys(plan)).toHaveLength(PLAN_DAYS);
    expect(plan[dateKey(FROM)].title).toBe('SaxalWér');
  });

  it('reste neutre par défaut pour le cycle et la contraception', () => {
    const plan = buildDailyPlan(params({ cycleData: cycle({ pillTracking: true }) }), FROM);
    for (const message of Object.values(plan)) {
      expect(message.body).not.toMatch(/règles|pilule|fécondité|grossesse/i);
    }
    expect(plan[dateKey(FROM)].body).toBe(NEUTRAL_NOTIFICATION_BODY.fr);
  });

  it('montre le détail seulement si elle l’a choisi, et jamais en mode discret', () => {
    const detailed = params({ cycleData: cycle({ pillTracking: true }), notificationPreferences: prefs({ showDetails: true }) });
    expect(buildDailyPlan(detailed, FROM)[dateKey(FROM)].body).toMatch(/pilule/i);
    const discreet = buildDailyPlan({ ...detailed, discreteMode: true }, FROM);
    expect(discreet[dateKey(FROM)].body).toBe(NEUTRAL_NOTIFICATION_BODY.fr);
  });

  it('annonce les règles 2 jours avant (détail activé)', () => {
    // Dernières règles le 1er octobre, cycle de 28 jours : prochaines le 29.
    const plan = buildDailyPlan(params({ notificationPreferences: prefs({ showDetails: true }) }), FROM);
    expect(plan['2026-10-27'].body).toMatch(/règles sont prévues dans 2 jours/);
  });

  it('ne prévoit rien quand tous les rappels sont coupés', () => {
    const off = prefs({
      cycles: false,
      contraception: false,
      articleOfDay: false,
      dailyTip: false,
      symptomLog: false,
      orientation: false,
      predictive: false,
    });
    expect(buildDailyPlan(params({ notificationPreferences: off }), FROM)).toEqual({});
  });

  it('respecte la fréquence choisie (hebdo le lundi)', () => {
    const only = prefs({
      cycles: false,
      contraception: false,
      articleOfDay: false,
      symptomLog: false,
      orientation: false,
      predictive: false,
      dailyTip: true,
      frequencies: { dailyTip: 'weekly' } as NotificationPreferences['frequencies'],
    });
    const days = Object.keys(buildDailyPlan(params({ notificationPreferences: only }), FROM));
    expect(days.length).toBe(3);
    for (const key of days) {
      const [y, m, d] = key.split('-').map(Number);
      expect(new Date(y, m - 1, d).getDay()).toBe(1);
    }
  });

  it('avance par jour calendaire (pas de date en double)', () => {
    const keys = Object.keys(buildDailyPlan(params(), new Date(2026, 9, 20)));
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toHaveLength(PLAN_DAYS);
  });
});
