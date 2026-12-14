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
  descriptionWo?: string;
  /** Déclencheur / contexte d'écoute conseillé. */
  trigger: string;
  status: AudioStatus;
  /** Source réelle quand disponible (sinon null). */
  source?: string | null;
  /**
   * Texte intégral à narrer (voix IA ElevenLabs, voir scripts/generate-audio.js).
   * Non défini pour les pistes en wolof : ElevenLabs ne couvre pas cette langue,
   * il faudra une voix humaine ou un autre prestataire pour ces contenus-là.
   */
  script?: string;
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
    descriptionWo: "Xët yu mag yi ci weer wi, ñu leen leeral ndànk, te amul baat yu jafe, ngir nga gën a xam fu nga tollu.",
    trigger: "À écouter au début du parcours « Cycle & règles ».",
    status: 'bientot',
    source: null,
    script:
      "Le cycle menstruel dure en général entre vingt-cinq et trente-cinq jours, et ce chiffre peut varier d'une personne à l'autre, et même d'un mois à l'autre. On peut le voir comme trois grands moments. D'abord les règles, qui durent quelques jours. Ensuite une phase où le corps se prépare à une éventuelle ovulation. Puis l'ovulation elle-même, autour du milieu du cycle. Enfin, une dernière phase avant le retour des règles. Il n'y a pas de cycle parfait ou universel : ce qui compte, c'est d'apprendre à reconnaître ce qui est régulier pour soi, pour mieux repérer un vrai changement le jour où il arrive.",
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
    descriptionWo: "Ay màndarga ngir xam diggante sonn bu miin ak màndarga bu soxla nga dem seetlu.",
    trigger: "Proposé après l'orientation par symptômes.",
    status: 'bientot',
    source: null,
    script:
      "Une petite gêne pendant les règles est fréquente, et elle ne signifie pas forcément qu'il y a un problème. Certains signes méritent en revanche d'être pris au sérieux : une douleur si forte qu'elle empêche de vivre normalement, qui ne passe pas avec les moyens habituels, une douleur qui s'installe en dehors des règles, ou qui s'accompagne de fièvre, de saignements inhabituels ou d'un malaise général. Si l'un de ces signes est présent, ou si un doute persiste, le plus sûr est d'en parler à une professionnelle de santé. Ce n'est jamais déranger que de demander un avis.",
  },
  {
    id: 'audio-respiration-fr',
    title: 'Respiration apaisante (3 minutes)',
    titleWo: 'Noyyi bu dal (3 simili)',
    type: 'apaisement',
    language: 'fr',
    durationTarget: 180,
    description: "Un court exercice de respiration pour relâcher la tension.",
    descriptionWo: "Benn yëngu bu gàtt ci noyyi ngir wàññi stress.",
    trigger: "Disponible depuis l'espace Soutien & écoute.",
    status: 'bientot',
    source: null,
    script:
      "Installe-toi confortablement, si possible assise ou allongée. On va respirer ensemble, doucement. Inspire par le nez, en comptant jusqu'à quatre. Un, deux, trois, quatre. Retiens l'air un court instant. Puis expire lentement par la bouche, en comptant jusqu'à six. Un, deux, trois, quatre, cinq, six. Recommençons. Inspire... et expire, en laissant les épaules se relâcher. À chaque expiration, imagine que tu laisses partir un peu de la tension du corps. Il n'y a rien d'autre à faire que respirer, à ton rythme, aussi longtemps que tu en as besoin.",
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
    descriptionWo: "Ay màndarga yu dal ci wolof ci jëf yu jëkk yi ngir aar sa bopp ginnaaw fitna.",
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
    descriptionWo: "Fàttali limu réew mi (SAMU 1515, Pompiers 18, Police 17) ak jëf yu baax yi.",
    trigger: "Accessible depuis la page Urgence.",
    status: 'bientot',
    source: null,
    script:
      "En cas d'urgence, voici les numéros à retenir au Sénégal. Le SAMU national, pour une urgence médicale : quinze cent quinze. Les sapeurs-pompiers, pour un accident ou un incendie : dix-huit. La police, en cas de danger immédiat : dix-sept. Si tu es en danger, mets-toi en sécurité en premier, dans un lieu que tu connais ou auprès de personnes de confiance, avant de chercher de l'aide plus loin. Garde ces numéros à portée de main, et n'hésite jamais à les utiliser : une urgence ne se juge pas, elle se signale.",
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
    descriptionWo: "Li soppiku, li baax, ak kañ nga wara laaj ndigal — te bañ a tiital.",
    trigger: "Suggéré dans la rubrique « Ménopause ».",
    status: 'bientot',
    source: null,
    script:
      "La ménopause marque l'arrêt naturel des règles, en général entre quarante-cinq et cinquante-cinq ans. Elle s'installe progressivement, avec des cycles qui s'espacent avant de s'arrêter. Des bouffées de chaleur, des troubles du sommeil ou des changements d'humeur peuvent apparaître : ce sont des réactions courantes du corps à ce changement hormonal, pas un signe que quelque chose ne va pas. Chaque femme la vit différemment, parfois sans gêne, parfois avec un besoin d'accompagnement. Dans tous les cas, en parler à une professionnelle de santé permet de mieux comprendre ce qui se passe et, si besoin, de soulager les symptômes les plus gênants.",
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
    descriptionWo: "Benn xool bu dal ci pexe yi am, ngir gën a dal bu ngay ci waxtaan ci xayma bi.",
    trigger: "Suggéré dans la rubrique « Contraception ».",
    status: 'bientot',
    source: null,
    script:
      "Il existe plusieurs méthodes de contraception, et aucune n'est la meilleure pour tout le monde : le bon choix dépend de ta santé, de ton mode de vie et de tes préférences. On peut citer, par exemple, la pilule, l'implant, le stérilet, l'injection, ou encore le préservatif, qui protège aussi des infections sexuellement transmissibles. Certaines méthodes se prennent tous les jours, d'autres durent plusieurs mois ou années. Il est tout à fait normal de se poser des questions, de changer de méthode, ou d'avoir besoin de plusieurs essais avant de trouver celle qui convient. Une professionnelle de santé peut t'aider à comparer ces options selon ta situation.",
  },
  {
    id: 'audio-grossesse-fr',
    title: 'Les premiers pas de la grossesse',
    titleWo: 'Tàmbalig ëmb bi',
    type: 'educatif',
    language: 'fr',
    durationTarget: 195,
    description:
      "Les repères essentiels des premières semaines : suivi, alimentation, signes à surveiller.",
    descriptionWo: "Màndarga yu am solo ci ayubés yu jëkk yi : topp, lekk, màndarga yi nga wara xool.",
    trigger: "Suggéré dans le parcours « Grossesse & Maternité ».",
    status: 'bientot',
    source: null,
    script:
      "Les premières semaines de grossesse sont souvent marquées par des changements : fatigue, nausées, seins sensibles. Ce sont des signes courants, liés aux bouleversements hormonaux du début. L'une des premières étapes importantes est de prendre rendez-vous pour une consultation prénatale, le plus tôt possible, afin de confirmer la grossesse et de commencer le suivi médical. Côté alimentation, il est conseillé de manger varié et suffisant, et d'éviter l'alcool et le tabac. Certains signes doivent alerter et amener à consulter rapidement : des saignements, des douleurs fortes, ou une fièvre. Le suivi régulier reste la meilleure façon d'avancer sereinement, semaine après semaine.",
  },
  {
    id: 'audio-sommeil-fr',
    title: 'Retrouver un sommeil apaisé',
    titleWo: 'Am nelaw bu dal',
    type: 'apaisement',
    language: 'fr',
    durationTarget: 240,
    description: "Une routine courte pour relâcher les tensions du jour avant de dormir.",
    descriptionWo: "Benn jëf bu gàtt ngir wàññi stressu bés bi laata nga nelaw.",
    trigger: "Disponible depuis l'espace Bien-être.",
    status: 'bientot',
    source: null,
    script:
      "Avant de dormir, prends un moment pour toi. Pose ce que tu tenais dans les mains, éteins ou baisse les écrans autour de toi. Installe-toi dans une position confortable, et relâche les épaules. Repense doucement à ta journée, sans chercher à tout revivre, juste pour la laisser derrière toi. Respire lentement, en sentant le matelas ou le sol te porter. Si des pensées reviennent, laisse-les passer, comme des nuages, sans t'y accrocher. Ton corps a fait beaucoup aujourd'hui : il a le droit de se reposer maintenant, à son rythme, sans pression pour s'endormir vite.",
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
    descriptionWo: "Benn diir bu gàtt ngir wàññi tiit laata xayma te gis say baat.",
    trigger: "Suggéré avant « Préparer ma consultation ».",
    status: 'bientot',
    source: null,
    script:
      "Avant un rendez-vous médical, un peu de stress est normal, surtout quand on doit parler de sujets intimes. Prends une grande respiration. Rappelle-toi que la professionnelle en face de toi est là pour t'aider, pas pour te juger. Il peut être utile de noter à l'avance ce que tu veux dire : tes symptômes, depuis quand, et les questions que tu te poses. Tu as le droit de demander des explications si quelque chose n'est pas clair, et le droit de prendre ton temps. Il n'y a pas de mauvaise façon de poser une question sur son propre corps.",
  },
];
