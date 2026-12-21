jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  bucketFor,
  clearUsageData,
  recordOpenAndPing,
  TEST_MODE_KEY,
  updateOpenDays,
  USAGE_DAYS_KEY,
} from '../utils/usagePing';

const day = (d: number) => new Date(2026, 9, d, 10, 0, 0);

describe("compteur d'usage anonyme", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('garde seulement les 7 derniers jours', () => {
    const days = updateOpenDays(['2026-10-01', '2026-10-09', '2026-10-10'], day(16));
    expect(days).toEqual(['2026-10-10', '2026-10-16']);
  });

  it('classe la fréquence en tranches', () => {
    expect(bucketFor(1)).toBe('1');
    expect(bucketFor(3)).toBe('2-3');
    expect(bucketFor(5)).toBe('4+');
  });

  it("n'envoie rien sans accord, mais note le jour sur le téléphone", async () => {
    const send = jest.fn().mockResolvedValue(true);
    expect(await recordOpenAndPing({ consent: false, send, now: day(16) })).toBe('skipped');
    expect(send).not.toHaveBeenCalled();
    expect(JSON.parse((await AsyncStorage.getItem(USAGE_DAYS_KEY)) as string)).toEqual(['2026-10-16']);
  });

  it('envoie au plus un signal par jour, « première ouverture » une seule fois', async () => {
    const send = jest.fn().mockResolvedValue(true);
    await recordOpenAndPing({ consent: true, send, now: day(14) });
    await recordOpenAndPing({ consent: true, send, now: day(14) });
    await recordOpenAndPing({ consent: true, send, now: day(15) });
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[0][0]).toMatchObject({ first: true, bucket: '1' });
    expect(send.mock.calls[1][0]).toMatchObject({ first: false, bucket: '2-3' });
    // Aucune donnée personnelle dans le signal.
    expect(Object.keys(send.mock.calls[0][0]).sort()).toEqual(['bucket', 'first', 'platform']);
  });

  it("réessaie à la prochaine ouverture si l'envoi échoue", async () => {
    const send = jest.fn().mockResolvedValueOnce(false).mockResolvedValue(true);
    expect(await recordOpenAndPing({ consent: true, send, now: day(14) })).toBe('skipped');
    expect(await recordOpenAndPing({ consent: true, send, now: day(14) })).toBe('sent');
    expect(send.mock.calls[1][0]).toMatchObject({ first: true });
  });

  it("l'effacement des données oublie les jours d'ouverture", async () => {
    await recordOpenAndPing({ consent: false, send: jest.fn(), now: day(16) });
    await clearUsageData();
    expect(await AsyncStorage.getItem(USAGE_DAYS_KEY)).toBeNull();
  });

  it("mode test de l'équipe : aucun signal, aucun jour noté", async () => {
    await AsyncStorage.setItem(TEST_MODE_KEY, '1');
    const send = jest.fn().mockResolvedValue(true);
    expect(await recordOpenAndPing({ consent: true, send, now: day(16) })).toBe('skipped');
    expect(send).not.toHaveBeenCalled();
    expect(await AsyncStorage.getItem(USAGE_DAYS_KEY)).toBeNull();
  });
});
