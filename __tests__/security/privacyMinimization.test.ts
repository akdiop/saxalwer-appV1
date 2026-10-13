jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
jest.mock('../../lib/supabase', () => ({
  ensureAnonSession: async () => null,
  supabaseConfig: { functionsBaseUrl: null, publicKey: null, isConfigured: false },
}));

import { buildPayload, type AssistantInput } from '../../utils/chatAssistantApi';
import {
  NEUTRAL_NOTIFICATION_BODY,
  sensitiveNotificationBody,
  shouldShowNotificationDetails,
  type SensitiveNotificationKind,
} from '../../utils/notificationText';
import { pickClearSlice, pickSensitiveSlice, SENSITIVE_STATE_FIELDS } from '../../utils/sensitiveState';
import {
  buildConsentRecord,
  CURRENT_CONSENT_VERSION,
  isConsentCurrent,
  parseConsentRecord,
} from '../../utils/consentRecord';

const SENSITIVE_KINDS: SensitiveNotificationKind[] = [
  'periodSoon',
  'cycleHint',
  'ovulation',
  'pillReminder',
  'symptomLog',
  'pregnancyWeekly',
];

const REVEALING = /règles|pilule|grossesse|fécondité|fertile|symptôme|crampes/i;

describe('notifications : rien d’intime sur l’écran verrouillé par défaut', () => {
  it('chaque notification sensible est neutre sans activation explicite', () => {
    for (const kind of SENSITIVE_KINDS) {
      const fr = sensitiveNotificationBody(kind, { wo: false, detailed: false, hint: 'Jour 1 : crampes' });
      const wo = sensitiveNotificationBody(kind, { wo: true, detailed: false, hint: 'Bés 1' });
      expect(fr).toBe(NEUTRAL_NOTIFICATION_BODY.fr);
      expect(wo).toBe(NEUTRAL_NOTIFICATION_BODY.wo);
      expect(fr).not.toMatch(REVEALING);
    }
  });

  it('le détail exige l’activation et reste masqué en mode discret', () => {
    expect(shouldShowNotificationDetails(undefined, false)).toBe(false);
    expect(shouldShowNotificationDetails(false, false)).toBe(false);
    expect(shouldShowNotificationDetails(true, true)).toBe(false);
    expect(shouldShowNotificationDetails(true, false)).toBe(true);
  });

  it('une fois activé, le détail réapparaît', () => {
    expect(sensitiveNotificationBody('pillReminder', { wo: false, detailed: true })).toMatch(/pilule/);
    expect(sensitiveNotificationBody('cycleHint', { wo: false, detailed: true, hint: 'Jour 2 : fatigue' })).toBe(
      'Jour 2 : fatigue'
    );
  });
});

describe('chatbot : seules les données nécessaires partent chez le fournisseur', () => {
  const input = {
    message: 'J’ai mal au ventre, écris-moi à awa@example.com',
    language: 'fr',
    lifeStage: 'contraception',
    discreteMode: true,
    recentMessages: [],
    articleCandidates: [],
    personalization: {
      ageRange: '15-17',
      livingContext: 'parents',
      privacyLevel: 'very-high',
      socialNorms: 'conservative',
      educationLevel: 'basic',
      preferredTone: 'sisterly',
      audioPreference: 'always',
      needsSupport: true,
    },
    // Champs qu'un appelant pourrait encore fournir : ils ne doivent pas sortir.
    userProfile: { healthConditions: ['endométriose'], religiousFaith: 'x', pregnancyStatus: 'pregnant' },
    sensitiveOrientation: { privacyRisk: true, riskDimensions: ['violence'], level: 'priority' },
  } as unknown as AssistantInput;

  const payload = buildPayload(input) as unknown as Record<string, unknown>;
  const serialized = JSON.stringify(payload);

  it('n’envoie ni profil de santé ni questionnaire sensible', () => {
    expect(payload).not.toHaveProperty('userProfile');
    expect(payload).not.toHaveProperty('sensitiveOrientation');
    expect(serialized).not.toMatch(/endométriose|violence|religious|pregnan|privacyRisk/);
  });

  it('limite la personnalisation au registre de langue', () => {
    expect(payload.personalization).toEqual({ educationLevel: 'basic', preferredTone: 'sisterly' });
    expect(serialized).not.toMatch(/15-17|parents|conservative|very-high/);
  });

  it('retire les coordonnées du message', () => {
    expect(serialized).not.toContain('awa@example.com');
  });
});


describe('stockage local : les données qui révèlent la santé sont dans la tranche chiffrée', () => {
  const state = {
    language: 'fr',
    orientationSession: { answers: { douleur: 'forte' }, currentStep: 3, completedAt: 1, level: 'urgent' },
    lifeSituation: 'pregnant',
    personalization: { ageRange: '15-17' },
    cycleNotifications: [{ message: 'Tes règles arrivent' }],
    selectedAge: '15-17',
    favorites: [1, 2],
  } as never;

  it('aucun champ sensible ne reste dans le blob en clair', () => {
    const clear = JSON.stringify(pickClearSlice(state));
    expect(clear).not.toMatch(/pregnant|urgent|douleur|15-17|règles/);
    expect(clear).toContain('favorites');
  });

  it('la tranche chiffrée contient tous les champs listés', () => {
    expect(Object.keys(pickSensitiveSlice(state)).sort()).toEqual([...SENSITIVE_STATE_FIELDS].sort());
  });
});

describe('consentement à l’accueil', () => {
  it('exige les deux accords et la notice en vigueur', () => {
    expect(isConsentCurrent(buildConsentRecord(['terms', 'health_data']))).toBe(true);
    expect(isConsentCurrent(buildConsentRecord(['terms']))).toBe(false);
    expect(isConsentCurrent({ version: '2026-05', acceptedAt: 'x', scopes: ['terms', 'health_data'] })).toBe(false);
    expect(isConsentCurrent(null)).toBe(false);
  });

  it('garde la date et la version', () => {
    const record = buildConsentRecord(['health_data', 'terms'], new Date('2026-10-12T10:00:00Z'));
    expect(record).toEqual({
      version: CURRENT_CONSENT_VERSION,
      acceptedAt: '2026-10-12T10:00:00.000Z',
      scopes: ['health_data', 'terms'],
    });
    expect(parseConsentRecord(JSON.parse(JSON.stringify(record)))).toEqual(record);
    expect(parseConsentRecord('n’importe quoi')).toBeNull();
  });
});
