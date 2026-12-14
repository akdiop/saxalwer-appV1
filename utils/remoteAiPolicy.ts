/**
 * IA distante (assistant Gemini via chat-assistant, transcription Whisper via
 * transcribe-audio) : qui peut y accéder.
 *
 * Risque PRIV-01 : le fournisseur est utilisé au palier gratuit (données
 * réutilisables pour l'entraînement) en attendant une licence. Les moins de
 * 18 ans n'y ont donc pas accès : l'assistant répond avec le moteur local
 * (règles et fiches), et les vocaux ne sont pas transcrits à distance.
 *
 * Mineure = tranche d'âge du profil connue et < 18 ans, OU âge < 18 déclaré
 * dans la conversation (declaredMinorAge, utils/crisis.ts). Âge inconnu :
 * comportement habituel (accord pour l'assistant requis).
 */

const MINOR_AGE_RANGES = new Set(['15-17']);

export const isMinorAgeRange = (ageRange: string | null | undefined): boolean =>
  typeof ageRange === 'string' && MINOR_AGE_RANGES.has(ageRange);

export type RemoteAiPolicyInput = {
  /** personalization.ageRange, ou à défaut selectedAge. */
  ageRange: string | null | undefined;
  /** Âge < 18 déclaré dans la conversation en cours. */
  declaredMinor?: boolean;
  /** Accord pour l'assistant (null = pas encore chargé). */
  aiConsent: boolean | null | undefined;
};

/** Vrai si le profil ou la conversation indique une mineure. */
export const isRemoteAiBlockedForMinor = ({
  ageRange,
  declaredMinor = false,
}: Pick<RemoteAiPolicyInput, 'ageRange' | 'declaredMinor'>): boolean =>
  isMinorAgeRange(ageRange) || declaredMinor;

/** Seule porte vers l'IA distante : accord explicite ET pas de mineure. */
export const canUseRemoteAi = (input: RemoteAiPolicyInput): boolean =>
  input.aiConsent === true && !isRemoteAiBlockedForMinor(input);

/** Message affiché à une mineure à la place de la transcription distante. */
export const MINOR_TRANSCRIPTION_NOTICE = {
  fr: "Pour les moins de 18 ans, les messages vocaux ne sont pas transcrits. Tu peux écrire ton texte.",
  // Wolof à valider.
  wo: 'Ndaw yu amagul 18 at, bataaxalu kàddu yi duñu leen bind. Mën nga bind sa mbind.',
};
