import { PARTNER_FORM_URL, PARTNER_TYPES, partnerFormUrl } from '../utils/partnerForm';
import { POLICY_CONSENT_VERSION, isPolicyConsentActive, parsePolicyConsent } from '../utils/policyConsent';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Choix exacts du formulaire Airtable « Devenir partenaire de SaxalWér ».
const PROFILES = [
  'Professionnelle de santé', 'Structure de santé', 'ONG / association', 'Organisation communautaire',
  'Institution publique', 'Université / recherche', 'École / établissement éducatif', 'Startup / tech',
  'Développeur / prestataire technique', 'Traducteur / langues locales', 'Consultant / prestataire',
  'Bailleur / fondation', 'Média / communication', 'Autre',
];
const DOMAINS = [
  'Santé des femmes', 'SSR', 'Santé numérique', 'IA / technologie', 'Recherche / évaluation',
  'Économie de la santé / politiques publiques', 'Adolescence / jeunesse', 'Mobilisation communautaire',
  'Traduction / langues locales', 'Services de santé / orientation', 'Communication / visibilité',
  'Financement', 'Éthique / protection des données', 'Autre',
];
const COLLABS = [
  'Validation médicale', 'Recrutement de testeuses', 'Accès terrain / site', 'Recherche',
  'Comité scientifique / éthique', 'Traduction / adaptation culturelle', 'Orientation vers les soins',
  'Développement technique', 'Données / évaluation', 'Financement', 'Communication / visibilité',
  'Conseil stratégique / mentorat', 'Prestation de service', 'Autre',
];

describe('Deviens partenaire', () => {
  it('chaque type correspond à des choix existants du formulaire', () => {
    PARTNER_TYPES.forEach((t) => {
      expect(PROFILES).toContain(t.profile);
      t.domains.forEach((d) => expect(DOMAINS).toContain(d));
      t.collaboration.forEach((c) => expect(COLLABS).toContain(c));
      expect(t.fr && t.wo && t.pitchFr && t.pitchWo).toBeTruthy();
    });
  });

  it('construit une URL pré-remplie vers le bon formulaire', () => {
    const url = partnerFormUrl(PARTNER_TYPES.find((t) => t.id === 'research')!);
    expect(url.startsWith(`${PARTNER_FORM_URL}?`)).toBe(true);
    const params = new URLSearchParams(url.split('?')[1]);
    expect(params.get('prefill_Quel type de structure ou de profil représentez-vous ?')).toBe('Université / recherche');
    expect(params.get('prefill_Quels types de collaboration avec SaxalWér vous intéressent ?')).toBe(
      'Recherche,Données / évaluation,Comité scientifique / éthique'
    );
  });
});

describe('accord recommandations de santé publique', () => {
  const granted = { granted: true, version: POLICY_CONSENT_VERSION, at: '2026-10-14T10:00:00.000Z' };

  it('n’est actif qu’avec les statistiques anonymes acceptées', () => {
    expect(isPolicyConsentActive(granted, true)).toBe(true);
    expect(isPolicyConsentActive(granted, false)).toBe(false);
    expect(isPolicyConsentActive(null, true)).toBe(false);
  });

  it('redemande l’accord si la notice change de version', () => {
    expect(isPolicyConsentActive({ ...granted, version: '2025-01' }, true)).toBe(false);
  });

  it('rejette un stockage mal formé', () => {
    expect(parsePolicyConsent({ granted: 'oui' })).toBeNull();
    expect(parsePolicyConsent(granted)).toEqual(granted);
  });
});
