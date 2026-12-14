import { readFileSync } from 'fs';
import { join } from 'path';

import {
  MINOR_TRANSCRIPTION_NOTICE,
  canUseRemoteAi,
  isMinorAgeRange,
  isRemoteAiBlockedForMinor,
} from '../../utils/remoteAiPolicy';

const root = join(__dirname, '..', '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

describe("IA distante et mineures (PRIV-01)", () => {
  it('reconnaît la tranche 15-17 ans comme mineure, pas l’âge inconnu', () => {
    expect(isMinorAgeRange('15-17')).toBe(true);
    for (const age of ['18-24', '25-34', '35-49', '50+', null, undefined, '']) {
      expect(isMinorAgeRange(age)).toBe(false);
    }
  });

  it('profil 15-17 ans : jamais d’IA distante, même avec accord', () => {
    expect(canUseRemoteAi({ ageRange: '15-17', aiConsent: true })).toBe(false);
    expect(canUseRemoteAi({ ageRange: '15-17', aiConsent: false })).toBe(false);
    expect(isRemoteAiBlockedForMinor({ ageRange: '15-17' })).toBe(true);
  });

  it('âge < 18 déclaré dans le chat : jamais d’IA distante, quel que soit le profil', () => {
    expect(canUseRemoteAi({ ageRange: '25-34', declaredMinor: true, aiConsent: true })).toBe(false);
    expect(canUseRemoteAi({ ageRange: null, declaredMinor: true, aiConsent: true })).toBe(false);
    expect(isRemoteAiBlockedForMinor({ ageRange: null, declaredMinor: true })).toBe(true);
  });

  it('adulte : IA distante seulement avec accord explicite', () => {
    expect(canUseRemoteAi({ ageRange: '25-34', aiConsent: true })).toBe(true);
    expect(canUseRemoteAi({ ageRange: '25-34', aiConsent: false })).toBe(false);
    expect(canUseRemoteAi({ ageRange: '25-34', aiConsent: null })).toBe(false);
  });

  it('âge inconnu : comportement habituel (accord requis)', () => {
    expect(canUseRemoteAi({ ageRange: null, aiConsent: true })).toBe(true);
    expect(canUseRemoteAi({ ageRange: undefined, aiConsent: true })).toBe(true);
    expect(canUseRemoteAi({ ageRange: null, aiConsent: false })).toBe(false);
    expect(canUseRemoteAi({ ageRange: null, aiConsent: null })).toBe(false);
  });

  it('message de transcription en français et en wolof', () => {
    expect(MINOR_TRANSCRIPTION_NOTICE.fr).toMatch(/moins de 18 ans/);
    expect(MINOR_TRANSCRIPTION_NOTICE.wo.length).toBeGreaterThan(0);
  });

  it('le chat passe par la politique avant tout appel distant', () => {
    const chat = read('app/chat.tsx');
    expect(chat).toContain("from '../utils/remoteAiPolicy'");
    // Les deux appels à l'assistant sont précédés de la même porte.
    expect(chat.match(/if \(!remoteAiAllowed\(messageText\)\) return null;/g)).toHaveLength(2);
    expect(chat).not.toMatch(/if \(aiConsent !== true\) return null;/);
    // La transcription du chat est conditionnée à la politique.
    expect(chat).toMatch(/transcriptionAllowed\s*\?\s*await transcribeAudio/);
  });

  it('toutes les transcriptions hors chat vérifient le profil mineur', () => {
    for (const file of ['hooks/useVoiceInput.ts', 'components/SavedQuestions.tsx', 'components/VoiceNotes.tsx']) {
      const source = read(file);
      expect(source).toContain('useMinorProfile');
      expect(source).toContain('MINOR_TRANSCRIPTION_NOTICE');
    }
  });
});
