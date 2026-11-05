import {
  dayInCycle,
  getNextPeriodDate,
  getPredictedOvulationDate,
  isOvulationDay,
} from '../utils/cyclePredictions';

// Fuseau fixe (Sénégal, sans heure d'été) pour des dates déterministes.
process.env.TZ = 'Africa/Dakar';

function key(d: Date | null): string | null {
  if (!d) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const day = (iso: string, hour = 0) => new Date(`${iso}T${String(hour).padStart(2, '0')}:00:00`);

// Dates fictives.
const LAST = '2026-01-01';

describe('cyclePredictions — cycle régulier de 28 jours', () => {
  it('jour du cycle (1 le jour des règles, modulo 28)', () => {
    expect(dayInCycle(day('2026-01-01'), LAST, 28)).toBe(1);
    expect(dayInCycle(day('2026-01-15'), LAST, 28)).toBe(15);
    expect(dayInCycle(day('2026-01-28'), LAST, 28)).toBe(28);
    expect(dayInCycle(day('2026-01-29'), LAST, 28)).toBe(1);
    expect(dayInCycle(day('2025-12-31'), LAST, 28)).toBeNull();
  });

  it('prochaines règles : J+28, puis par tranches de 28 jours', () => {
    expect(key(getNextPeriodDate(LAST, 28, day('2026-01-01')))).toBe('2026-01-29');
    expect(key(getNextPeriodDate(LAST, 28, day('2026-01-10')))).toBe('2026-01-29');
    expect(key(getNextPeriodDate(LAST, 28, day('2026-01-29')))).toBe('2026-01-29');
    expect(key(getNextPeriodDate(LAST, 28, day('2026-01-29', 12)))).toBe('2026-02-26');
    expect(key(getNextPeriodDate(LAST, 28, day('2026-03-20')))).toBe('2026-03-26');
  });

  it('ovulation prévue au J15, cohérente avec isOvulationDay', () => {
    const ovulation = getPredictedOvulationDate(LAST, 28, day('2026-01-10'));
    expect(key(ovulation)).toBe('2026-01-15');
    expect(isOvulationDay(ovulation!, LAST, 28)).toBe(true);
    // Une fois le cycle en cours terminé, la prévision passe au cycle suivant.
    expect(key(getPredictedOvulationDate(LAST, 28, day('2026-02-01')))).toBe('2026-02-12');
  });

  it('fenêtre d’ovulation : J14 à J16 uniquement', () => {
    expect(isOvulationDay(day('2026-01-13'), LAST, 28)).toBe(false);
    expect(isOvulationDay(day('2026-01-14'), LAST, 28)).toBe(true);
    expect(isOvulationDay(day('2026-01-16'), LAST, 28)).toBe(true);
    expect(isOvulationDay(day('2026-01-17'), LAST, 28)).toBe(false);
    expect(isOvulationDay(day('2026-02-11'), LAST, 28)).toBe(true); // J14 du cycle 2
  });

  it('sans date de règles ou avant celle-ci : aucune prévision', () => {
    expect(getNextPeriodDate(null, 28, day('2026-01-10'))).toBeNull();
    expect(getPredictedOvulationDate(null, 28, day('2026-01-10'))).toBeNull();
    expect(isOvulationDay(day('2026-01-15'), null, 28)).toBe(false);
    expect(isOvulationDay(day('2025-12-15'), LAST, 28)).toBe(false);
  });

  it('longueur de cycle invalide (0 ou négative) : repli sur 28 jours', () => {
    expect(key(getNextPeriodDate(LAST, 0, day('2026-01-10')))).toBe('2026-01-29');
    expect(key(getNextPeriodDate(LAST, -5, day('2026-01-10')))).toBe('2026-01-29');
    expect(isOvulationDay(day('2026-01-15'), LAST, 0)).toBe(true);
  });
});

describe('cyclePredictions — cycles irréguliers', () => {
  it('cycle long (35 jours) : règles à J+35, plusieurs cycles plus tard', () => {
    expect(key(getNextPeriodDate(LAST, 35, day('2026-01-10')))).toBe('2026-02-05');
    expect(key(getNextPeriodDate(LAST, 35, day('2026-02-06')))).toBe('2026-03-12');
    expect(dayInCycle(day('2026-02-05'), LAST, 35)).toBe(1);
  });

  it('cycle long (35 jours) : ovulation prévue cohérente avec isOvulationDay', () => {
    const ovulation = getPredictedOvulationDate(LAST, 35, day('2026-01-10'));
    expect(ovulation).not.toBeNull();
    expect(isOvulationDay(ovulation!, LAST, 35)).toBe(true);
    // Comportement actuel : fenêtre fixe J14-J16 quelle que soit la durée.
    expect(key(ovulation)).toBe('2026-01-15');
  });

  it('cycle court (21 jours)', () => {
    expect(key(getNextPeriodDate(LAST, 21, day('2026-01-10')))).toBe('2026-01-22');
    expect(key(getNextPeriodDate(LAST, 21, day('2026-01-23')))).toBe('2026-02-12');
    const ovulation = getPredictedOvulationDate(LAST, 21, day('2026-01-10'));
    expect(isOvulationDay(ovulation!, LAST, 21)).toBe(true);
    expect(ovulation!.getTime()).toBeLessThan(getNextPeriodDate(LAST, 21, day('2026-01-10'))!.getTime());
  });

  it('cycle très long (45 jours), prévision trois mois après', () => {
    expect(key(getNextPeriodDate(LAST, 45, day('2026-04-01')))).toBe('2026-04-01');
    expect(key(getNextPeriodDate(LAST, 45, day('2026-04-02')))).toBe('2026-05-16');
    expect(isOvulationDay(day('2026-04-15'), LAST, 45)).toBe(true); // J15 du cycle 3
  });

  it('la prochaine date prévue n’est jamais dans le passé', () => {
    for (const length of [21, 26, 28, 31, 35, 40, 45]) {
      for (const today of ['2026-01-02', '2026-02-14', '2026-03-31', '2026-06-30']) {
        const next = getNextPeriodDate(LAST, length, day(today, 9));
        expect(next!.getTime()).toBeGreaterThanOrEqual(day(today, 9).getTime());
        expect(next!.getTime() - day(today, 9).getTime()).toBeLessThanOrEqual(length * 86400000);
      }
    }
  });
});
