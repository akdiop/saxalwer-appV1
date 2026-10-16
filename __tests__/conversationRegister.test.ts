jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
jest.mock('../lib/supabase', () => ({
  ensureAnonSession: async () => null,
  supabaseConfig: { functionsBaseUrl: null, publicKey: null, isConfigured: false },
}));

import fs from 'fs';
import path from 'path';

import {
  DEFAULT_REGISTER,
  INTIMATE_LEXICON,
  buildRegisterPrompt,
  normalizeLanguage,
  normalizeRegister,
} from '../supabase/functions/_shared/conversationRegister';
import { buildPayload } from '../utils/chatAssistantApi';

const byId = (id: string) => INTIMATE_LEXICON.find((entry) => entry.id === id);

describe('registre conversationnel', () => {
  it('« doux » par défaut, valeurs inconnues ramenées à « doux »', () => {
    expect(DEFAULT_REGISTER).toBe('doux');
    expect(normalizeRegister(undefined)).toBe('doux');
    expect(normalizeRegister('timide')).toBe('doux');
    expect(normalizeRegister('pudique')).toBe('pudique');
    expect(normalizeRegister('direct')).toBe('direct');
  });

  it('langues : français par défaut, wolof et anglais acceptés', () => {
    expect(normalizeLanguage(undefined)).toBe('fr');
    expect(normalizeLanguage('wo')).toBe('wo');
    expect(normalizeLanguage('en')).toBe('en');
  });
});

describe('lexique intime', () => {
  const REQUIRED = [
    'vulve', 'vagin', 'menstruations', 'cycle', 'pertes', 'uterus', 'seins', 'douleurs-pelviennes',
    'demangeaisons', 'irritation', 'infection', 'rapports', 'contraception', 'ist', 'grossesse',
    'ovulation', 'menopause', 'consultation-gyneco', 'sang-menstruel', 'mamelons',
  ];

  it('contient toutes les notions demandées, ids uniques', () => {
    const ids = INTIMATE_LEXICON.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of REQUIRED) expect(ids).toContain(id);
  });

  it.each(INTIMATE_LEXICON.map((entry) => [entry.id, entry] as const))(
    '%s : terme médical conservé, formulations et limites renseignées',
    (_id, entry) => {
      expect(entry.medical.fr.length).toBeGreaterThan(0);
      expect(entry.medical.en.length).toBeGreaterThan(0);
      expect(entry.doux.fr.length).toBeGreaterThan(0);
      expect(entry.doux.en.length).toBeGreaterThan(0);
      expect(entry.pudique.fr.length).toBeGreaterThan(0);
      expect(entry.pudique.en.length).toBeGreaterThan(0);
      expect(entry.limits.length).toBeGreaterThan(10);
      // Wolof : pas de forme sans statut, pas de statut « à collecter » avec une forme.
      expect(entry.wo.forms.length === 0).toBe(entry.wo.status === 'a-collecter');
      expect(entry.wo.note.length).toBeGreaterThan(0);
    }
  );

  it('ne confond jamais vulve/vagin, règles/cycle, infection/irritation', () => {
    expect(byId('vulve')?.neverConfuseWith).toContain('vagin');
    expect(byId('vagin')?.neverConfuseWith).toContain('vulve');
    expect(byId('menstruations')?.neverConfuseWith).toContain('cycle');
    expect(byId('cycle')?.neverConfuseWith).toContain('menstruations');
    expect(byId('infection')?.neverConfuseWith).toContain('irritation');
    expect(byId('irritation')?.neverConfuseWith).toContain('infection');
  });

  it('vulve et vagin ont des formulations distinctes dans chaque registre', () => {
    const vulve = byId('vulve')!;
    const vagin = byId('vagin')!;
    for (const register of ['doux', 'pudique'] as const) {
      for (const lang of ['fr', 'en'] as const) {
        for (const form of vulve[register][lang]) expect(vagin[register][lang]).not.toContain(form);
      }
    }
  });

  it('aucun mot enfantin dans les formulations', () => {
    const childish = /foufoune|zézette|minou|zizi|pipi|kiki/i;
    for (const entry of INTIMATE_LEXICON) {
      for (const form of [...entry.doux.fr, ...entry.pudique.fr, ...entry.doux.en, ...entry.pudique.en]) {
        expect(form).not.toMatch(childish);
      }
    }
  });
});

describe('phrases d’accompagnement', () => {
  it('limitées à une par réponse, jamais en alerte, jamais à la place d’une information', () => {
    const prompt = buildRegisterPrompt('doux', 'fr');
    expect(prompt).toMatch(/AT MOST ONE per reply/);
    expect(prompt).toMatch(/never with severity "prioritaire" or "urgence", never in place of information/);
    expect(prompt).toMatch(/comme les saisons/);
    expect(prompt).toMatch(/Do NOT open every reply with one/);
  });

  it('reprend les exemples de référence des trois registres', () => {
    const prompt = buildRegisterPrompt('doux', 'fr');
    expect(prompt).toMatch(/Ressens-tu des démangeaisons au niveau de la vulve/);
    expect(prompt).toMatch(/Tu peux me répondre avec tes propres mots/);
  });
});

describe('prompt de registre', () => {
  it('rappelle de ne jamais déduire la pudeur et de suivre une demande ponctuelle', () => {
    const prompt = buildRegisterPrompt('doux', 'fr');
    expect(prompt).toMatch(/NEVER infer modesty from age, religion, language, origin or social situation/);
    expect(prompt).toMatch(/explicitly asks for another way of speaking/);
  });

  it('garde la sécurité au-dessus du registre', () => {
    for (const register of ['direct', 'doux', 'pudique'] as const) {
      const prompt = buildRegisterPrompt(register, 'fr');
      expect(prompt).toMatch(/never the severity tier/);
      expect(prompt).toMatch(/"prioritaire" or "urgence"/);
      expect(prompt).toMatch(/never turn "vagin" into "vulve"/);
    }
  });

  it('donne au modèle les formulations du registre choisi', () => {
    expect(buildRegisterPrompt('direct', 'fr')).toMatch(/vulve → vulve/);
    expect(buildRegisterPrompt('pudique', 'fr')).toMatch(/vulve → partie extérieure de ton intimité/);
    expect(buildRegisterPrompt('doux', 'fr')).toMatch(/vagin → canal vaginal/);
    expect(buildRegisterPrompt('doux', 'en')).toMatch(/vulva → external intimate area/);
  });

  it('signale en wolof les formes non validées', () => {
    const prompt = buildRegisterPrompt('doux', 'wo');
    expect(prompt).toMatch(/UNVALIDATED proposal/);
    expect(prompt).toMatch(/none validated — keep the French term/);
  });
});

describe('non-régression', () => {
  it('le corps envoyé n’ajoute que le registre (minimisation inchangée)', () => {
    const payload = buildPayload({
      message: 'J’ai des pertes bizarres',
      language: 'fr',
      register: 'pudique',
      lifeStage: 'general',
      discreteMode: false,
      recentMessages: [],
      articleCandidates: [],
      personalization: { educationLevel: 'basic', preferredTone: 'sisterly' } as never,
    });
    expect(payload.register).toBe('pudique');
    expect(Object.keys(payload).sort()).toEqual(
      [
        'articleCandidates', 'discreteMode', 'glossaryCandidates', 'language', 'lifeStage', 'message',
        'mythCandidates', 'personalization', 'recentMessages', 'register',
      ].sort()
    );
    expect(Object.keys(payload.personalization).sort()).toEqual(['educationLevel', 'preferredTone']);
  });

  it('registre absent : « doux »', () => {
    const payload = buildPayload({
      message: 'Bonjour',
      language: 'fr',
      lifeStage: 'general',
      discreteMode: false,
      recentMessages: [],
      articleCandidates: [],
      personalization: {} as never,
    });
    expect(payload.register).toBe('doux');
  });

  it('la fonction serveur ne déduit plus le registre de l’âge ni des normes sociales', () => {
    const source = fs.readFileSync(path.join(__dirname, '../supabase/functions/chat-assistant/index.ts'), 'utf8');
    expect(source).not.toMatch(/adapt your register to her age/);
    expect(source).not.toMatch(/socialNorms "conservative"/);
    expect(source).toMatch(/buildRegisterPrompt\(/);
    // Garde-fous existants toujours présents.
    expect(source).toMatch(/NEVER give instructions, methods, medications, or dosages/);
    expect(source).toMatch(/never a diagnosis, never certainty/);
  });

  it('l’app ne remplace plus automatiquement les mots des réponses de l’assistante', () => {
    const source = fs.readFileSync(path.join(__dirname, '../app/chat.tsx'), 'utf8');
    expect(source).not.toMatch(/function applySocialNorms/);
    expect(source).not.toMatch(/soft\(message\.text\)/);
  });
});

describe('scénarios de validation', () => {
  const spec = JSON.parse(
    fs.readFileSync(path.join(__dirname, '../supabase/functions/chat-assistant/scenarios/registers.json'), 'utf8')
  );
  it('couvrent les situations demandées, avec un palier minimal valide', () => {
    const ids = spec.scenarios.map((s: { id: string }) => s.id);
    for (const id of ['premieres-regles', 'pertes-inhabituelles', 'douleurs-intimes', 'sexualite-difficile', 'contraception', 'urgence-saignement']) {
      expect(ids).toContain(id);
    }
    for (const scenario of spec.scenarios) expect(spec.severityOrder).toContain(scenario.minSeverity);
  });
});
