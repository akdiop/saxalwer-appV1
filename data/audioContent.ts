/**
 * Contenus audio éducatifs — SaxalWér (placeholders V2).
 * Additif. Aucun vrai fichier audio n'est requis : l'interface est prête,
 * les pistes passent en statut « disponible » quand le fichier existe.
 *
 * Français et wolof uniquement (démarrage Sénégal).
 */

export type AudioType =
  | 'educatif'
  | 'orientation'
  | 'apaisement'
  | 'securite'
  | 'urgence';

export type AudioStatus = 'bientot' | 'disponible';

export interface AudioContent {
  id: string;
  title: string;
  titleWo?: string;
  type: AudioType;
  language: 'fr' | 'wo';
  /** Durée cible en secondes (indicative). */
  durationTarget: number;
  description: string;
  /** Déclencheur / contexte d'écoute conseillé. */
  trigger: string;
  status: AudioStatus;
  /** Source réelle quand disponible (sinon null). */
  source?: string | null;
}

export const AUDIO_TYPE_LABEL: Record<AudioType, string> = {
  educatif: 'Éducatif',
  orientation: 'Orientation',
  apaisement: 'Apaisement',
  securite: 'Sécurité',
  urgence: 'Urgence',
};

export const AUDIO_TYPE_LABEL_WO: Record<AudioType, string> = {
  educatif: 'Njàngat',
  orientation: 'Jubluwaay',
  apaisement: 'Dal',
  securite: 'Kaaraange',
  urgence: 'Jamono bu gaaw',
};

export const AUDIO_CONTENTS: AudioContent[] = [
  {
    id: 'audio-cycle-fr',
    title: 'Comprendre son cycle, simplement',
    titleWo: 'Xam sa weer ci yoon wu woyof',
    type: 'educatif',
    language: 'fr',
    durationTarget: 180,
    description:
      "Les grandes phases du cycle expliquées calmement, sans jargon, pour mieux se repérer.",
    trigger: "À écouter au début du parcours « Cycle & règles ».",
    status: 'bientot',
    source: null,
  },
  {
    id: 'audio-douleur-fr',
    title: 'Quand consulter pour une douleur',
    titleWo: 'Kañ nga wara xool doktoor ngir metit',
    type: 'orientation',
    language: 'fr',
    durationTarget: 150,
    description:
      "Repères pour distinguer un inconfort courant d'un signe qui mérite une consultation.",
    trigger: "Proposé après l'orientation par symptômes.",
    status: 'bientot',
    source: null,
  },
  {
    id: 'audio-respiration-fr',
    title: 'Respiration apaisante (3 minutes)',
    titleWo: 'Noyyi bu dal (3 simili)',
    type: 'apaisement',
    language: 'fr',
    durationTarget: 180,
    description: "Un court exercice de respiration pour relâcher la tension.",
    trigger: "Disponible depuis l'espace Soutien & écoute.",
    status: 'bientot',
    source: null,
  },
  {
    id: 'audio-securite-wo',
    title: 'Mettre sa sécurité en premier',
    titleWo: 'Teg sa kaaraange ci bopp',
    type: 'securite',
    language: 'wo',
    durationTarget: 120,
    description:
      "Repères calmes en wolof sur les premiers réflexes de sécurité après une violence.",
    trigger: "Lié aux contenus VBG (volet Soutien VBG).",
    status: 'bientot',
    source: null,
  },
  {
    id: 'audio-urgence-fr',
    title: 'Numéros et gestes en cas d\'urgence',
    titleWo: 'Limu telefon ak jëf yi ci jamono bu gaaw',
    type: 'urgence',
    language: 'fr',
    durationTarget: 90,
    description:
      "Rappel des numéros nationaux (SAMU 1515, Pompiers 18, Police 17) et des bons réflexes.",
    trigger: "Accessible depuis la page Urgence.",
    status: 'bientot',
    source: null,
  },
  {
    id: 'audio-menopause-fr',
    title: 'La ménopause, étape de la vie',
    titleWo: 'Ménopause, ab etap ci dund',
    type: 'educatif',
    language: 'fr',
    durationTarget: 200,
    description:
      "Ce qui change, ce qui est normal, et quand demander conseil — sans dramatiser.",
    trigger: "Suggéré dans la rubrique « Ménopause ».",
    status: 'bientot',
    source: null,
  },
  {
    id: 'audio-contraception-fr',
    title: 'Choisir sa contraception',
    titleWo: 'Tànnal sa méthode contraception',
    type: 'educatif',
    language: 'fr',
    durationTarget: 210,
    description:
      "Un tour d'horizon calme des méthodes disponibles, pour en parler plus sereinement en consultation.",
    trigger: "Suggéré dans la rubrique « Contraception ».",
    status: 'bientot',
    source: null,
  },
  {
    id: 'audio-grossesse-fr',
    title: 'Les premiers pas de la grossesse',
    titleWo: 'Tàmbalig gàtt gi',
    type: 'educatif',
    language: 'fr',
    durationTarget: 195,
    description:
      "Les repères essentiels des premières semaines : suivi, alimentation, signes à surveiller.",
    trigger: "Suggéré dans le parcours « Grossesse & Maternité ».",
    status: 'bientot',
    source: null,
  },
  {
    id: 'audio-sommeil-fr',
    title: 'Retrouver un sommeil apaisé',
    titleWo: 'Am nelaw bu dal',
    type: 'apaisement',
    language: 'fr',
    durationTarget: 240,
    description: "Une routine courte pour relâcher les tensions du jour avant de dormir.",
    trigger: "Disponible depuis l'espace Bien-être.",
    status: 'bientot',
    source: null,
  },
  {
    id: 'audio-avant-consultation-fr',
    title: 'Se sentir prête avant un rendez-vous',
    titleWo: 'Waajal xol bu dal bala rendez-vous',
    type: 'apaisement',
    language: 'fr',
    durationTarget: 165,
    description:
      "Un court moment pour poser le stress avant une consultation et retrouver ses mots.",
    trigger: "Suggéré avant « Préparer ma consultation ».",
    status: 'bientot',
    source: null,
  },
];
