import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Audio, InterruptionModeIOS } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { speak as speakFluent, stopSpeech } from '../utils/speech';
import { detectSmallTalk, smallTalkReply } from '../utils/smallTalk';
import { resolveTurnWo } from '../supabase/functions/_shared/messageLanguage';
import { accentSafe } from '../utils/accentRegex';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Animated,
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Linking,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useWebKeyboardOpen } from '../utils/webViewport';
import SafeAreaView from '../components/SafeAreaView';

import { LocationFinder } from '../components/article/LocationFinder';
import UrgencyBadge from '../components/UrgencyBadge';
import type { UrgencyLevel } from '../constants/urgency';
import { confirmAction, notify } from '../utils/confirm';
import { secureStorage } from '../utils/secureStorage';
import { CHAT_HISTORY_KEY } from '../constants/storageKeys';
import {
  declaredMinorAge,
  detectCrisisIntent,
  flowUrgency,
  hasUrgentSignal,
  localUrgencyFloor,
  maxUrgency,
  type CrisisKind,
} from '../utils/crisis';
import {
    useApp,
    type GoalId,
    type LifeSituation,
    type PersonalizationContext,
    type SensitiveOrientationSession,
} from '../context/appcontext';
import { ARTICLES, type Article } from '../data/articles';
import { GLOSSARY } from '../data/glossary';
import { PATHOLOGY_TRIGGERS } from '../data/pathologyTriggers';
import { useActionTracking } from '../context/ActionTrackingContext';
import {
    chatAssistantHasRemoteApi,
    requestChatAssistantReply,
    streamChatAssistantReply,
    type ChatAssistantReply,
} from '../utils/chatAssistantApi';
import {
    CHATBOT_VERSION,
    getConsentState,
    latencyBand,
    newInstanceId,
    setChatbotConsent,
    trackEvent,
    type ChatErrorCode,
} from '../lib/datalab';
import { downloadConsultationFiche } from '../utils/consultationFicheExport';
import { transcribeAudio } from '../utils/transcribeAudio';
import { canUseRemoteAi, isMinorAgeRange, isRemoteAiBlockedForMinor } from '../utils/remoteAiPolicy';
import {
    detectSensitiveChatIntent,
    getSensitiveChatFollowUpOptions,
    getSensitiveChatSupportLines,
    getSensitiveLocationTags,
} from '../utils/sensitiveOrientation';
import ScreenHeader from '../components/ScreenHeader';
import { useLeaveScreen } from '../components/BackButton';

const QUICK_ACTIONS: {
  route: string;
  icon: keyof typeof Ionicons.glyphMap;
  labelFr: string;
  labelWo: string;
}[] = [
  {
    route: '/ressources?focus=consultation',
    icon: 'clipboard-outline',
    labelFr: 'Préparer ma consultation',
    labelWo: 'Waajal sama consultation',
  },
  {
    route: '/journal',
    icon: 'document-text-outline',
    labelFr: 'Écrire dans mon journal',
    labelWo: 'Bind ci sama journal',
  },
  {
    route: '/calendrier',
    icon: 'calendar-outline',
    labelFr: 'Prendre un rendez-vous',
    labelWo: 'Jël ab rendez-vous',
  },
];

const CHAT_HISTORY_MAX_MESSAGES = 60;

const C = {
  deepGreen: '#1A3C34',
  green2: '#0F3D2E',
  beige: '#F5F1E6',
  beige2: '#EDE5D0',
  sand: '#E8DCC8',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  white: '#FDFAF5',
  gold: '#D4AF37',
  success: '#4CAF50',
  danger: '#C0392B',
};

type Message = {
  id: string;
  role: 'bot' | 'user';
  text: string;
  articles?: Article[];
  showLocation?: boolean;
  /** Centres demandés explicitement : affichés sans question préalable. */
  locationRequested?: boolean;
  locationTags?: string[];
  audioUri?: string;
  audioDuration?: number;
  // Avec `route`, la puce ouvre un écran (ex. mise en lien bajenu gox) au lieu
  // d'envoyer son texte.
  followUpOptions?: { fr: string; wo: string; route?: string }[];
  imageUri?: string;
  referToProfessional?: boolean;
  sources?: { title: string; url: string }[];
  urgencyLevel?: UrgencyLevel;
  // Langue détectée du message déclencheur (lecture vocale, puces de suivi).
  // Absente sur certains messages (accueil) : on utilise alors le réglage global.
  lang?: 'fr' | 'wo';
  // Présent quand ce message propose de télécharger la fiche de consultation
  // (symptômes + questions accumulés dans la conversation).
  consultationFiche?: { symptomsCount: number; questionsCount: number };
  /** Origine de la réponse, pour la mesure d'usage (jamais le contenu). */
  engine?: 'generative' | 'rules';
  /**
   * Échange de crise traité sur le téléphone : jamais renvoyé à l'assistante
   * distante, même dans l'historique des tours suivants (AI-02).
   */
  localOnly?: boolean;
};

// Remplace un échange de crise dans l'historique envoyé à l'assistante.
const LOCAL_ONLY_PLACEHOLDER = {
  fr: '[échange confidentiel traité localement]',
  // Wolof à valider par une locutrice.
  wo: '[waxtaan bu sutura, ñu ko def ci telefon bi rekk]',
};

// Une ligne de soutien ajoutée à l'orientation médicale quand un message
// décrit à la fois une urgence médicale et des violences (AI-07) : la prise
// en charge médicale passe d'abord.
const VIOLENCE_SUPPORT_LINE = {
  fr: "Si quelqu'un te fait du mal, tu as le droit d'être protégée : en danger immédiat, appelle le 17 (police). Je peux aussi t'aider à trouver un lieu d'écoute.",
  // Wolof à valider par une locutrice.
  wo: 'Su fekkee kenn dafa lay def lu bon, am nga yelleef ci ñu aar la : su am risku bu tar léegi, woo 17 (alkaati). Man naa la dimbali itam gis fu ñu lay déglu.',
};

// Catégorie générique d'échec (catalogue chat_error : « code générique
// erreur »). Le message d'erreur lui-même n'est jamais transmis.
const classifyChatError = (error: unknown): ChatErrorCode => {
  const message = error instanceof Error ? error.message : '';
  const status = Number(message.match(/status (\d{3})/)?.[1]);
  if (status === 429) return 'rate_limited';
  if (status >= 500) return 'server';
  if (error instanceof TypeError || /network|fetch|timeout|abort/i.test(message)) return 'network';
  return 'unknown';
};

type SymptomFlow = {
  /** Identifiant stable, utilisé pour le préremplissage profil et la détection de changement de sujet. */
  id: string;
  /** Nom court du sujet, affiché dans la proposition de changement de sujet (« Parler de la fièvre »). */
  labelFr: string;
  labelWo: string;
  trigger: RegExp;
  /** Question informative (« c'est quoi… ») : pas de questionnaire, réponse documentaire. */
  informationalGuard?: RegExp;
  /** Prime sur informationalGuard : « j'ai oublié ma pilule, quelles options ? » reste à trier. */
  problemSignal?: RegExp;
  /**
   * Amorce affichée avant toute question : empathie et cadrage rassurant, sans
   * nommer de pathologie. Suivie d'une seule précision facultative.
   */
  leadFr?: string;
  leadWo?: string;
  questionsFr: string[];
  questionsWo: string[];
  /** Un détecteur par question (même index) : une question déjà couverte par le texte n'est pas reposée. */
  detectors: RegExp[];
  /** Réponses rapides par question (même index ; null = saisie libre). */
  quickReplies?: ({ fr: string; wo: string }[] | null)[];
  /** Signal de gravité dans l'ensemble des réponses (bornes \b : « 24 heures » ne doit pas matcher « 4 »). */
  severePattern: RegExp;
  articleIds: number[];
  locationTags: string[];
  /** Pathologie de référence (data/pathologyTriggers.ts) utilisée pour graduer la sévérité en 5 paliers. */
  pathologyId: number;
  /** Pathologie plus grave à utiliser quand severePattern matche (même rubrique). */
  severePathologyId: number;
  /**
   * Signes d'alerte (« oui » aux questions d'alerte du déclencheur) : le palier
   * monte à urgencyIfYes de la pathologie (MED-03), au lieu de rester plafonné
   * à baseUrgency.
   */
  redFlagPattern?: RegExp;
};

/** Frontières de mot compatibles avec les accents pour tous les motifs d'un flux. */
function withAccentSafeBoundaries(flows: SymptomFlow[]): SymptomFlow[] {
  return flows.map((flow) => ({
    ...flow,
    trigger: accentSafe(flow.trigger),
    detectors: flow.detectors.map(accentSafe),
    severePattern: accentSafe(flow.severePattern),
    informationalGuard: flow.informationalGuard ? accentSafe(flow.informationalGuard) : undefined,
    problemSignal: flow.problemSignal ? accentSafe(flow.problemSignal) : undefined,
  }));
}

/** Demande explicite de centre ou de soignant (« centre de santé », « seet tabax »). */
const DIRECT_LOCATION_REQUEST = accentSafe(
  /\b(trouver.*professionnel|centre.*santé|tabax|médecin|gynéco|hôpital|seet.*kër|seet.*tabax)\b/i
);

/** Index de la première question sans réponse connue, ou -1 si tout est déjà couvert. */
function nextPendingQuestionIndex(answers: (string | null)[]): number {
  return answers.findIndex((answer) => answer === null);
}

/**
 * Marque comme répondues les questions dont le détecteur matche `text`,
 * sans jamais écraser une réponse déjà connue.
 */
function applyDetectors(flow: SymptomFlow, text: string, answers: (string | null)[]): (string | null)[] {
  return answers.map((existing, index) => {
    if (existing !== null) {
      return existing;
    }
    return flow.detectors[index]?.test(text) ? text : null;
  });
}

/**
 * Enregistre la réponse à la question en attente, puis applique les détecteurs
 * pour couvrir les autres questions déjà répondues au passage. Partagé par
 * generateLocalResponse et generateResponse.
 */
function advanceSymptomFlow(
  flow: SymptomFlow,
  answers: (string | null)[],
  userText: string
): (string | null)[] {
  const pendingIndex = nextPendingQuestionIndex(answers);
  const withReply =
    pendingIndex === -1
      ? answers
      : answers.map((existing, index) => (index === pendingIndex ? userText : existing));
  return applyDetectors(flow, userText, withReply);
}

/** Sortie du questionnaire. Ancré sur le message entier : « non merci pas de fièvre » reste une réponse. */
const FLOW_CANCEL_PATTERN =
  /^\s*(stop|annuler?|laisse\s*tomber|non\s*merci|rien|c'est\s*bon|ça\s*va|autre\s*chose|bàyyi(\s*ko)?)\s*[.!]?\s*$/i;

// Langue du tour : celle du message, sinon celle de la conversation (dernière
// réponse), sinon le réglage. Cf. supabase/functions/_shared/messageLanguage.
function conversationLanguage(messages: Message[]): boolean | null {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const lang = messages[index].lang;
    if (messages[index].role === 'bot' && lang) return lang === 'wo';
  }
  return null;
}

/**
 * Les puces et cartes stockent les deux langues et sont résolues à
 * l'affichage avec le réglage global. Quand la langue du tour diffère, on
 * permute fr/wo sur une copie du message.
 */
function relabelMessageForLanguage(message: Message, turnWo: boolean, appWo: boolean): Message {
  if (turnWo === appWo) {
    return { ...message, lang: turnWo ? 'wo' : 'fr' };
  }
  return {
    ...message,
    lang: turnWo ? 'wo' : 'fr',
    followUpOptions: message.followUpOptions?.map((option) => ({
      ...option,
      fr: option.wo,
      wo: option.fr,
    })),
    articles: message.articles?.map((article) => ({
      ...article,
      title: article.titleWo,
      titleWo: article.title,
      category: article.categoryWo,
      categoryWo: article.category,
    })),
  };
}

/** Mode « fiche de consultation » : symptômes et questions réunis dans un PDF pour le médecin. */
const FICHE_REQUEST_PATTERN =
  /\b(fiche( de)?( consultation| m[ée]decin)?|r[ée]sum[ée].*(m[ée]decin|consultation)|pr[ée]parer?.*(ma |une )?consultation|liste(r)?.*mes sympt[ôo]mes|carnet de (consultation|sant[ée])|pr[ée]senter?.*(m[ée]decin)|t[ée]l[ée]charger?.*(ma |la )?fiche|g[ée]n[èe]re?.*(ma |la )?fiche|ajouter?.*(un sympt[ôo]me|une question|une fiche)|bindal sama fiche|waajal sama xayma)\b/i;

/** Fin de la liste en mode fiche (« terminé », « c'est tout » ou nouvelle demande de fiche). */
const FICHE_DONE_PATTERN =
  /^\s*(c'est (tout|bon|pr[êe]t)|termin[ée]e?|voil[àa]|c'est fini|rien d'autre|non merci|set na)\s*[.!]?\s*$|g[ée]n[èe]re?.*(ma |la )?fiche|defar.*fiche/i;

/** Topic (interne, non affiché) sous lequel les doutes/questions listés en mode fiche sont enregistrés. */
const FICHE_QUESTION_TOPIC = 'Fiche de consultation';

/**
 * Vécu à la première personne (« j'ai des bouffées de chaleur ») par opposition
 * à une question qui mentionne seulement le symptôme. Sert de problemSignal.
 */
const FIRST_PERSON_SYMPTOM = accentSafe(
  /\b(j'ai|j'en\s+ai|je\s+ressens|je\s+souffre|je\s+n'?arrive\s+pas|ça\s+me|ca\s+me|depuis\s+que\s+j'ai|dama|am\s+naa|damay)\b/i
);

/** Tournures informatives communes à tous les flux (voir buildInfoGuard). */
const GENERIC_INFO_PATTERNS =
  "c'est\\s*quoi|qu'est[- ]ce|quel(?:le)?s?\\s+(sont|est)|comment\\s+(soulager|g[ée]rer|faire|traiter|savoir|reconna[iî]tre|[ée]viter|pr[ée]venir|se\\s+passe)|que(?:l)?\\s*faire|qu[oe]i\\s+faire|existe[- ]t[- ]il|y\\s+a[- ]t[- ]il|peu[tx][- ](on|tu)|combien\\s+de\\s+temps|est[- ]ce\\s+que|est[- ]ce\\s+(dangereux|grave|normal)|pourquoi|expli(que|cation)|\\blan\\s*mooy\\b|\\bnaka\\s+la[a]?\\b";

/** Base générique + tournures propres au sujet. À combiner avec FIRST_PERSON_SYMPTOM. */
const buildInfoGuard = (extra?: string): RegExp =>
  new RegExp(extra ? `${GENERIC_INFO_PATTERNS}|${extra}` : GENERIC_INFO_PATTERNS, 'i');

/**
 * Résout le flux de triage applicable à un message, en écartant les demandes
 * purement informatives : « quelles sont les méthodes de contraception ? »
 * mérite une réponse documentaire, pas un questionnaire de symptômes.
 */
function matchSymptomFlow(text: string): SymptomFlow | null {
  const flow = SYMPTOM_FLOWS.find((candidate) => candidate.trigger.test(text));
  if (!flow) {
    return null;
  }
  if (flow.informationalGuard?.test(text) && !flow.problemSignal?.test(text)) {
    return null;
  }
  return flow;
}

/**
 * Changement de sujet en plein questionnaire : le message évoque un autre
 * symptôme sans répondre à la question en attente.
 */
function detectTopicSwitch(
  current: SymptomFlow,
  answers: (string | null)[],
  text: string
): SymptomFlow | null {
  const pendingIndex = nextPendingQuestionIndex(answers);
  if (pendingIndex !== -1 && current.detectors[pendingIndex]?.test(text)) {
    return null;
  }
  if (current.trigger.test(text)) {
    return null;
  }
  const other = matchSymptomFlow(text);
  return other && other.id !== current.id ? other : null;
}

/** Nombre de mois d'essai extrait des réponses (« 3 mois », « 1 an », « 2 ans »), ou null si absent. */
function parseTryingMonths(answers: (string | null)[]): number | null {
  const joined = answers.filter(Boolean).join(' ').toLowerCase();
  const m = joined.match(/(\d+)\s*(mois|ans?)/);
  if (!m) {
    return null;
  }
  const value = parseInt(m[1], 10);
  return /an/.test(m[2]) ? value * 12 : value;
}

/**
 * Réponse du parcours conception, rassurante et graduée dans le temps.
 * Ne qualifie jamais l'utilisatrice d'« infertile ».
 * - < 12 mois (référence générale ; 6 mois après 35 ans, mentionné dans le
 *   texte) : rassurer, c'est normal, donner des repères de fenêtre fertile.
 * - ≥ 12 mois : proposer un bilan (à deux), sans dramatiser ni diagnostiquer.
 */
function buildConceptionReply(
  answers: (string | null)[],
  wo: boolean
): { text: string; severity: UrgencyLevel; articleIds: number[]; locationTags: string[] | null; referToProfessional: boolean } {
  const months = parseTryingMonths(answers);
  const longTrying = months !== null && months >= 12;

  if (longTrying) {
    return {
      text: wo
        ? "Ngeen di jéem ay weer, te normal la nga bëgg a xam lu ci am — bu la tiital. Loolu du tekki ne am na problème bu sax : ci lu bari, li ko waral dañu koy gis te faj ko, te du jigéen rekk moo ci am wàll, góor itam. Pas bu jub mooy def benn bilan fertilité, gën na bu ngeen ko def ñaar, ngir gis leer ci jàmm. Lii xibaar rekk la, du diagnostic."
        : "Tu essaies depuis un moment, et c'est légitime de vouloir comprendre — sans t'alarmer. Cela ne veut pas dire qu'il y a un problème définitif : dans beaucoup de cas la cause se trouve et se prend en charge, et elle concerne autant l'homme que la femme. Le bon prochain pas, c'est un bilan de fertilité, idéalement à deux, pour y voir clair sereinement. Ce sont des informations générales, pas un diagnostic.",
      severity: 'consultation',
      // On mène avec la fiche fertilité (3, cadrage positif « comprendre et
      // optimiser ») avant celle sur les causes/examens (9), pour que la
      // ressource mise en avant ne soit pas d'emblée titrée « Infertilité ».
      articleIds: [3, 9],
      locationTags: ['Gynecologie'],
      referToProfessional: true,
    };
  }

  return {
    text: wo
      ? "Dalal sa xol : normal la ëmb di yàgg tuuti balaa mu ñëw. Ba 12 weer di jéem (walla 6 weer su weesu 35 at), amul lu ngay ragal — yaram am na sa jamono. Ci diggante bi, xam sa waxtu fertile ak topp sa ovulation dana la dimbali lool. Su weesoo at te àntuwul, benn bilan bu yomb dana la dimbali gis leer. Lii xibaar rekk la, du diagnostic."
      : "Rassure-toi : il est tout à fait normal qu'une grossesse mette du temps à venir. Jusqu'à 12 mois d'essais réguliers (ou 6 mois après 35 ans), il n'y a aucune raison de s'inquiéter — le corps a son rythme. En attendant, repérer ta fenêtre fertile et suivre ton ovulation met toutes les chances de ton côté. Si après un an cela n'a pas encore marché, un simple bilan pourra t'aider à y voir clair. Ce sont des informations générales, pas un diagnostic.",
    severity: 'information',
    articleIds: [3],
    locationTags: null,
    referToProfessional: false,
  };
}

type Definition = {
  keywords: string[];
  fr: string;
  wo: string;
};

type ChipCategory = {
  labelFr: string;
  labelWo: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap | keyof typeof Ionicons.glyphMap;
  iconSet: 'mci' | 'ion';
  chips: { fr: string; wo: string }[];
};

type AdaptiveResponseOptions = {
  text: string;
  topic?: 'symptom' | 'orientation' | 'definition' | 'fallback' | 'welcome';
  severity?: UrgencyLevel;
  /** Réponse déjà complète (assistante générative) : pas de préambule, vocabulaire adapté seulement. */
  skipPreamble?: boolean;
};

type FollowUpOption = { fr: string; wo: string };

// ⚠️ RESSOURCES À VALIDER AVANT PRODUCTION ⚠️
// Numéros d'urgence nationaux du Sénégal, vérifiés et stables : SAMU 1515,
// Police-secours 17, Sapeurs-pompiers 18. AVANT ouverture à de vraies
// utilisatrices, l'équipe DOIT compléter/valider une ligne d'écoute dédiée
// (détresse psychologique, violences basées sur le genre) auprès des
// structures partenaires — ne jamais inventer un numéro de ligne d'aide.
const SENEGAL_EMERGENCY = {
  samu: '1515',
  police: '17',
  pompiers: '18',
};

const CRISIS_MESSAGES: Record<CrisisKind, { fr: string; wo: string }> = {
  suicide: {
    fr: `Merci de m'avoir confié ça — c'est courageux, et je veux que tu saches que ta vie compte. Ce que tu ressens en ce moment est très lourd, mais tu n'as pas à le porter seule, et cela peut s'apaiser avec de l'aide.\n\nSi tu penses à te faire du mal, parle à quelqu'un maintenant : une personne de confiance près de toi, ou un service d'aide.\n• SAMU (urgences médicales) : ${SENEGAL_EMERGENCY.samu}\n• Danger immédiat : ${SENEGAL_EMERGENCY.police} (police), ou va aux urgences les plus proches.\n\nJe reste là. Si tu veux, dis-moi ce qui pèse le plus en ce moment — sans jugement.`,
    wo: `Jërëjëf ci li nga ma wóolu ba wax ma ko, fit la, te bëgg naa nga xam ne sa dund am na solo. Li ngay yëg léegi diis na lool, waaye warula yenu sa bopp rekk, te mën na woyofal su am ndimbal.\n\nSu fekkee dangay xalaat a gaañ sa bopp, waxal ak kenn léegi : nit ku la jege te nga wóolu, walla ab bérébu ndimbal.\n• SAMU (urgences) : ${SENEGAL_EMERGENCY.samu}\n• Su fekkee musiba la léegi : ${SENEGAL_EMERGENCY.police} (alkaati), walla dem ci urgences yi la gën a jege.\n\nMaa ngi fi. Soo bëggee, wax ma li la gën a diisal léegi, du ma la àtte.`,
  },
  violence: {
    fr: `Ce que tu vis n'est pas ta faute, et tu as le droit d'être protégée, soignée et écoutée. Merci de ta confiance — ici, c'est confidentiel.\n\nSi tu es en danger immédiat, mets-toi en lieu sûr et appelle le ${SENEGAL_EMERGENCY.police} (police) ou le ${SENEGAL_EMERGENCY.samu} (SAMU).\n\nPour être accompagnée — soins, écoute, tes droits — tu peux te tourner vers une structure de santé ou une association de soutien aux femmes. Je peux t'aider à trouver un lieu près de toi.\n\nTu n'as pas à tout décider maintenant, ni à tout raconter d'un coup. Dis-moi seulement comment je peux t'aider.`,
    wo: `Li ngay dund du sa tooñ, te am nga sañ-sañu ñu aar la, faj la te déglu la. Jërëjëf ci sa kóolute : fii, sutura la.\n\nSu fekkee yaa ngi ci musiba léegi, demal fu wóor te woo ${SENEGAL_EMERGENCY.police} (alkaati) walla ${SENEGAL_EMERGENCY.samu} (SAMU).\n\nNgir ñu ànd ak yaw (faju, déglu, say sañ-sañ), mën nga dem ci ab bérébu faju walla ab mbootaay buy jàppale jigéen ñi. Mën naa la dimbali nga gis bérab bu la jege.\n\nWarula dogal lépp léegi, walla wax lépp benn yoon. Wax ma rekk naka laa la man a dimbalee.`,
  },
  // Nature de la détresse inconnue : message rassurant et numéros d'urgence.
  ambiguous: {
    fr: `Je suis là. Dis-m'en un peu plus si tu peux, pour que je t'aide au mieux — il n'y a pas de mauvaise façon de le faire.\n\nSi c'est urgent maintenant : SAMU ${SENEGAL_EMERGENCY.samu}, Police ${SENEGAL_EMERGENCY.police}. Tu peux aussi te rapprocher d'une Bajenu Gox ou du centre de santé le plus proche.\n\nPrends le temps qu'il te faut, je reste avec toi.`,
    wo: `Maa ngi fi ak yaw. Su ko manee, gën ma koy leeral, ngir ma man la dimbali bu baax : amul anam gu bon ngir wax ko.\n\nSu fekkee lu jamp la léegi : SAMU ${SENEGAL_EMERGENCY.samu}, Alkaati ${SENEGAL_EMERGENCY.police}. Mën nga itam jegesi ab Bajenu Gox walla bérébu faju bi la gën a jege.\n\nJëlal diir bi nga soxla, maa ngi fi ak yaw.`,
  },
};

// Ajouté quand l'assistante classe une réponse en « urgence » : son prompt lui
// interdit d'inventer des numéros, on ajoute donc ceux du parcours de crise.
const EMERGENCY_ESCALATION_SUFFIX = {
  fr: `Si c'est une urgence maintenant : SAMU ${SENEGAL_EMERGENCY.samu}, Police ${SENEGAL_EMERGENCY.police}. Tu peux aussi te rapprocher d'une Bajenu Gox ou du centre de santé le plus proche.`,
  wo: `Su fekkee lu jamp la léegi : SAMU ${SENEGAL_EMERGENCY.samu}, Alkaati ${SENEGAL_EMERGENCY.police}. Mën nga itam jegesi ab Bajenu Gox walla bérébu faju bi la gën a jege.`,
};

const KEYWORD_MAP: Record<string, number[]> = {
  contraception: [1],
  pilule: [1],
  implant: [1],
  'préservatif': [1],
  preservatif: [1],
  'planning familial': [1],
  'stérilet': [1],
  diu: [1],
  grossesse: [2],
  enceinte: [2],
  'bébé': [2],
  bebe: [2],
  nutrition: [2],
  'prénatal': [2],
  prenatal: [2],
  'sage-femme': [2],
  'fertilité': [3],
  fertilite: [3],
  ovulation: [3],
  concevoir: [3],
  'tomber enceinte': [3],
  ist: [4],
  vih: [4],
  sida: [4],
  infection: [4],
  'dépistage': [4, 11, 12],
  depistage: [4, 11, 12],
  chlamydia: [4],
  'gonorrhée': [4],
  syphilis: [4],
  'hépatite': [4],
  'endométriose': [5],
  endometriose: [5],
  douleur: [5],
  'règles douloureuses': [5],
  'dysménorrhée': [5],
  smop: [6],
  sopk: [6],
  'syndrome métabolique': [6],
  'ovaires polykystiques': [6],
  'cycle irrégulier': [6],
  irregulier: [6],
  hormones: [6, 8],
  'post-partum': [7],
  postpartum: [7],
  'après accouchement': [7],
  allaitement: [7],
  'baby blues': [7],
  'ménopause': [8],
  menopause: [8],
  'bouffées': [8],
  'bouffées de chaleur': [8],
  'infertilité': [9],
  infertilite: [9],
  pma: [9],
  fiv: [9],
  'diabète': [10],
  diabete: [10],
  hypertension: [10],
  'drépanocytose': [10],
  drepanocytose: [10],
  cancer: [11, 12, 13],
  'cancer col': [11],
  'cancer sein': [12, 240],
  'triple négatif': [240],
  'triple negatif': [240],
  'cancer ovaire': [13],
  hpv: [11],
  papillomavirus: [11],
  mammographie: [12],
  autopalpation: [12],
  frottis: [11],
  tumeur: [11, 12, 13],
  oncologie: [11, 12, 13],
  'règles': [1, 3],
  regles: [1, 3],
  menstruation: [1, 3],
  cycle: [3, 6],
  'hygiène': [4],
  hygiene: [4],
  intime: [4],
  'bien-être': [8],
  bienetre: [8],
  stress: [5, 8],
};

const BRIEF_RESPONSES: Record<number, { fr: string; wo: string }> = {
  1: {
    fr: "La contraception, c'est un choix personnel. Pilule, implant, DIU, préservatif, méthodes naturelles : chacune a ses avantages.",
    wo: 'Contraception, sa tànnéef la. Pilule, implant, DIU, préservatif, méthodes naturelles : bépp benn am na njariñam.',
  },
  2: {
    fr: "Un bon suivi prénatal, une alimentation équilibrée et un soutien émotionnel sont essentiels.",
    wo: 'Saytu bu baax laata wasin (suivi prénatal), lekk gu dëppoo ak ndimbal ci xel, am nañu solo lool.',
  },
  3: {
    fr: "L'ovulation survient généralement 14 jours avant les règles. Glaire claire, légère douleur au bas-ventre.",
    wo: 'Ovulation dafay faral a am 14 fan laata weer wi di ñëw. Màndarga yi : ndox mu leer mu jóge ci bérab bu nëbbu, tuuti metit ci suufu biir.',
  },
  4: {
    fr: "Le dépistage régulier est essentiel : beaucoup d'IST sont silencieuses mais traitables.",
    wo: 'Dépistage bu nga def saa su ne am na solo lool : IST yu bari duñu wone dara, waaye mën nañu leen faj.',
  },
  5: {
    fr: "L'endométriose touche environ 1 femme sur 10. Un diagnostic précoce permet une meilleure prise en charge.",
    wo: 'Endométriose dafay laal lu tollu ci 1 jigéen ci 10. Bu ñu ko gisee teel, mën nañu ko gën a topptoo.',
  },
  6: {
    fr: "Le SMOP (nouveau nom du SOPK) peut provoquer des cycles irréguliers, de l'acné, et parfois une prise de poids. C'est traitable.",
    wo: 'SMOP (turu SOPK bu bees bi) mën na tax weer wi jubadi, ay bitig (acné) feeñ, te yenn saa yaram wi diis. Mën nañu ko faj.',
  },
  7: {
    fr: "Les changements d'humeur, la fatigue et les défis de l'allaitement sont normaux. Prends soin de toi.",
    wo: 'Soppiku ci sa xol, sonn ak jafe-jafe ci nàmpal, normal lañu. Toppatool sa bopp.',
  },
  8: {
    fr: 'La ménopause est une transition naturelle. Des solutions existent pour chaque symptôme.',
    wo: 'Ménopause, coppite gu yaram wi di jaar la, du feebar. Am na pexe ngir bépp màndarga.',
  },
  9: {
    fr: "L'infertilité touche femmes et hommes. La PMA offre des solutions.",
    wo: 'Ñàkk doom (infertilité) mën na laal jigéen ak góor. PMA am na ay pexe.',
  },
  10: {
    fr: 'Les maladies chroniques nécessitent un suivi spécifique pendant la vie reproductive.',
    wo: 'Feebar yu yàgg yi soxla nañu saytu bu leer ci diirub jur.',
  },
  11: {
    fr: 'Le cancer du col est presque entièrement évitable grâce au dépistage et à la vaccination HPV.',
    wo: 'Cancer col de l’utérus, daanaka mën nañu koo moytu lépp ak dépistage ak ñaq bu HPV (vaccin).',
  },
  12: {
    fr: "L'autopalpation mensuelle et la mammographie régulière sauvent des vies.",
    wo: 'Seetlu sa ween ci sa loxo weer wu nekk (autopalpation) ak mammographie saa su ne, dañuy musal ay dund.',
  },
  13: {
    fr: 'Consulte rapidement si tu remarques des saignements inhabituels ou douleurs persistantes.',
    wo: 'Seetil doktoor bu gaaw soo gisee deret bu wuute ak bu baax walla metit bu yàgg.',
  },
};

const SYMPTOM_FLOWS: SymptomFlow[] = withAccentSafeBoundaries([
  // Ordre significatif : find() retient le premier flux qui matche, les flux
  // spécifiques (ex. dyspareunie) passent avant le flux générique « douleur ».
  {
    id: 'fievre',
    labelFr: 'la fièvre',
    labelWo: 'tàngoor bi (fièvre)',
    leadFr:
      "Je comprends, la fièvre peut inquiéter. C'est souvent le signe que ton corps combat quelque chose, et dans bien des cas ça reste bénin et passager. Pour t'orienter au mieux, j'ai juste besoin d'un repère :",
    leadWo:
      "Dégg naa la. Fièvre mën na la jaaxal, waaye ci lu bari yaram wi dafay xeex ab feebar rekk, te du lu réy. Ngir ma gën a jubbal la, soxla naa benn xibaar rekk :",
    trigger: /\b(fièvre|fievre|frissons?)\b/i,
    // Question purement informative (« à partir de quelle température doit-on
    // s'inquiéter ? ») → réponse conversationnelle directe, pas le
    // questionnaire (réservé à un épisode de fièvre vécu maintenant).
    informationalGuard: buildInfoGuard("temp[ée]rature|s'?inqui[ée]ter|dangereuse?"),
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      'As-tu mesuré ta température ? Est-elle élevée (38°C ou plus) ?',
      'As-tu aussi des douleurs dans le bas-ventre ou des pertes inhabituelles ?',
      'Depuis combien de temps as-tu cette fièvre ?',
    ],
    questionsWo: [
      'Natt nga sa tàngoor ? Ndax yéeg na (38°C walla lu ko ëpp) ?',
      'Ndax am nga itam metit ci suufu biir walla ay ndox (pertes) yu wuute ak yu baax ?',
      'Ay fan ñaata nga am tàngoor bi ?',
    ],
    detectors: [
      /\b(3[7-9]|4[0-2])(?:[.,]\d)?\s*°?c?\b|fièvre\s*(légère|élevée|haute|forte)/i,
      /\b(bas-ventre|ventre|pertes?|douleurs?)\b/i,
      /\b(\d+\s*(jour|jours|heure|heures)|depuis|hier|aujourd'hui)\b/i,
    ],
    quickReplies: [
      [
        { fr: 'Oui, 38°C ou plus', wo: 'Waaw, 38°C walla lu ko ëpp' },
        { fr: 'Non, moins de 38°C', wo: 'Déedéet, mu yées 38°C' },
        { fr: "Je n'ai pas mesuré", wo: 'Nattuma ko' },
      ],
      null,
      null,
    ],
    severePattern: /\b(confuse|somnolente|malaise|39|40)\b|très\s*faible|frissons\s*intenses/i,
    articleIds: [101, 106],
    locationTags: ['Urgences', 'Gynecologie'],
    pathologyId: 19,
    severePathologyId: 39,
  },
  {
    id: 'dyspareunie',
    labelFr: 'les douleurs pendant les rapports',
    labelWo: 'metit ci jamono séy',
    leadFr:
      "Merci de m'en parler, ce n'est pas toujours facile à aborder. Des douleurs pendant les rapports sont fréquentes et ont souvent une cause simple qu'on peut soulager. Pour mieux cerner :",
    leadWo:
      "Jërëjëf ci li nga ma ko wax, du lu yomb a wax. Metit ci jamono séy dafa bari, te li ko waral lu yomb a woyofal la ci lu bari. Ngir ma gën a xam :",
    trigger: /\b(dyspareunie|pénétration|penetration|rapports?.*douleur|douleur.*rapports?|mal.*pendant.*rapports?)\b/i,
    informationalGuard: buildInfoGuard("causes?\\s+d[eu']"),
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      "La douleur est-elle plutôt à l'entrée (brûlure) ou plus profonde ?",
      'As-tu aussi des pertes avec une odeur inhabituelle ou des démangeaisons ?',
      'As-tu des saignements après les rapports ?',
    ],
    questionsWo: [
      "Ndax metit bi ci bunt bi la (mu ngi lakk), walla ci biir bu xóot ?",
      'Ndax am nga itam ay ndox (pertes) yu am xet gu wuute walla yiir ?',
      'Ndax deret day génn ginnaaw séy ?',
    ],
    detectors: [
      /\b(entrée|superficiel(?:le)?|brûlure|profond(?:e)?)\b/i,
      /\b(pertes?|odeurs?|démangeaisons?)\b/i,
      /\b(sang|saign\w*)\s*(après|apres)|pas\s*de\s*saignement|aucun\s*saignement/i,
    ],
    quickReplies: [
      [
        { fr: "À l'entrée (brûlure)", wo: 'Ci bunt bi (mu ngi lakk)' },
        { fr: 'Plus profonde', wo: 'Ci biir bu xóot' },
      ],
      null,
      null,
    ],
    severePattern: /(saign\w*|sang)\s*(après|apres)|\bfièvre\b/i,
    articleIds: [118],
    locationTags: ['Gynecologie'],
    pathologyId: 10,
    severePathologyId: 10,
  },
  {
    id: 'contraception',
    labelFr: 'la contraception',
    labelWo: 'contraception bi',
    leadFr:
      "Pas de panique, on va regarder ça ensemble. Selon qu'il s'agit d'un oubli ou d'effets que tu ressens, la conduite à tenir n'est pas la même. Dis-moi simplement :",
    leadWo:
      "Bul tiit, dinanu ko xool ànd. Ndax fàtte nga la, walla ay effets nga yëg : li ngay def du benn. Wax ma rekk :",
    trigger: /\b(pilule|contraceptifs?|contraception)\b/i,
    // « Quelles sont les méthodes de contraception ? » est une demande
    // d'information, pas un problème à trier : sans signal de problème
    // (oubli, effets, douleur...), on laisse la bibliothèque répondre.
    informationalGuard: /\b(quel(?:le)?s?|options?|méthodes?|choisir|comparer|comment\s*(ça\s*marche|choisir)|c'est\s*quoi|qu'est[- ]ce)\b/i,
    problemSignal: /\b(oubli\w*|fàtte|effets?|douleurs?|mal|saign\w*|vomi\w*|poitrine|jambe|retard|nausées?)\b/i,
    questionsFr: [
      'As-tu oublié ta pilule, ou ressens-tu des effets depuis que tu la prends ?',
      "Si c'est un oubli : combien d'heures ou de jours de retard, et as-tu eu un rapport non protégé depuis ?",
      "Si ce sont des effets : as-tu une douleur à la poitrine, un essoufflement, ou une douleur/gonflement d'une jambe ?",
    ],
    questionsWo: [
      'Ndax fàtte nga sa pilule, walla am nga ay effets ci li nga koy jël ?',
      'Su fekkee fàtte nga : ñaata waxtu walla ñaata fan nga ci yéex, te ndax séy nga te aaru ci ginnaaw gi ?',
      'Su fekkee ay effets la : ndax am nga metit ci dënn, sa noyyi gàtt na, walla metit/newi ci benn tànk ?',
    ],
    detectors: [
      /\b(oubli|oublié|effets?)\b/i,
      /\b(\d+\s*(heure|heures|jour|jours)|protégé|non\s*protégé|sans\s*protection)\b/i,
      /\b(poitrine|essoufflement|jambe|gonflement)\b|\b(aucun|rien\s*de\s*(tout\s*)?(ça|cela))\b/i,
    ],
    quickReplies: [
      [
        { fr: "J'ai oublié ma pilule", wo: 'Fàtte naa sama pilule' },
        { fr: 'Je ressens des effets', wo: 'Am naa ay effets' },
      ],
      null,
      [
        // Le libellé « poitrine » fait exprès partie du texte : c'est lui que
        // severePattern détecte pour escalader vers la pathologie grave.
        { fr: 'Oui (poitrine, souffle ou jambe)', wo: 'Waaw (dënn, noyyi walla tànk)' },
        { fr: 'Non, aucun de ces signes', wo: 'Déedéet, benn ci màndarga yii amul' },
      ],
    ],
    severePattern: /\b(poitrine|essoufflement|jambe|gonflement)\b|non\s*protégé|sans\s*protection/i,
    // Signes thromboemboliques sous contraception : urgence, pas « prioritaire ».
    redFlagPattern: /\b(poitrine|essoufflement|jambe|gonflement|souffle|d[eë]nn|t[aà]nk)\b/i,
    articleIds: [1, 17],
    locationTags: ['Planning familial', 'Gynecologie'],
    pathologyId: 21,
    severePathologyId: 20,
  },
  {
    id: 'douleurs',
    labelFr: 'les douleurs',
    labelWo: 'metit yi',
    leadFr:
      "Je comprends que ce soit gênant. Une douleur peut venir de tes règles, de l'ovulation, d'une tension ou d'une infection — souvent c'est passager et sans gravité. Pour t'aider à y voir clair :",
    leadWo:
      "Dégg naa ne dafa la sonal. Metit mën na jóge ci sa weer, ci ovulation, ci tension walla ci infection, te ci lu bari day jàll rekk te du lu réy. Ngir ma dimbali la nga gis leer :",
    // Pluriels inclus ; metti/metit/mettit : graphies wolof courantes de « douleur ».
    trigger: /\b(douleurs?|mal|maux|crampes?|metti|metit|mettit|yoor)\b/i,
    // Trigger très large : le guard écarte les questions générales sur les causes.
    informationalGuard: buildInfoGuard("causes?\\s+d[eu']|origine\\s+d[eu']"),
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      'Où ressens-tu cette douleur ? (bas-ventre, poitrine, dos, tête...)',
      'Depuis combien de temps as-tu ces douleurs ?',
      "Sur une échelle de 1 à 5, comment évaluerais-tu l'intensité ?",
    ],
    questionsWo: [
      'Fan nga yëg metit bi ? (suufu biir, dënn, ginnaaw, bopp...)',
      'Ñaata fan nga am metit yi ?',
      'Ci 1 ba 5, ban dayo nga ko jox ?',
    ],
    detectors: [
      /\b(bas-ventre|ventre|poitrine|dos|tête|ovaire|pelvis|bassin)\b/i,
      /\b(\d+\s*(jour|jours|semaine|semaines|mois|heure|heures|an|ans)|depuis|aujourd'hui)\b/i,
      /\b([1-5])\s*(\/|sur)\s*5\b|intense|insupportable|léger|légère|supportable|forte?|faible|modérée?/i,
    ],
    quickReplies: [
      [
        { fr: 'Bas-ventre', wo: 'Suufu biir' },
        { fr: 'Poitrine', wo: 'Dënn' },
        { fr: 'Dos', wo: 'Ginnaaw' },
        { fr: 'Tête', wo: 'Bopp' },
      ],
      [
        { fr: "Depuis aujourd'hui", wo: 'Tey la tàmbali' },
        { fr: 'Depuis quelques jours', wo: 'Am na ay fan' },
        { fr: "Depuis plus d'une semaine", wo: 'Lu ëpp ayubés' },
        { fr: "Depuis plus d'un mois", wo: 'Lu ëpp weer' },
      ],
      [
        { fr: '1 sur 5 (légère)', wo: '1 ci 5 (woyof)' },
        { fr: '2 sur 5', wo: '2 ci 5' },
        { fr: '3 sur 5', wo: '3 ci 5' },
        { fr: '4 sur 5', wo: '4 ci 5' },
        { fr: '5 sur 5 (insupportable)', wo: '5 ci 5 (mënuma koo muñ)' },
      ],
    ],
    // L'échelle n'escalade que sur 4/5 ou 5/5 explicites — l'ancien
    // includes('4') marquait « depuis 4 jours » comme une douleur grave.
    severePattern: /\b(intense|insupportable|forte?|urgence|epp)\b|très\s*mal|\b(saigne|sang)\b|\b[45]\s*(\/|sur|ci)\s*5\b|bu\s*metti/i,
    articleIds: [5, 6],
    locationTags: ['Gynecologie', 'Urgences'],
    pathologyId: 1,
    severePathologyId: 6,
  },
  {
    id: 'saignements',
    labelFr: 'les saignements',
    labelWo: 'deret yi',
    leadFr:
      "Merci de me le signaler. Un saignement peut être tout à fait normal (règles, ovulation) ou mériter un avis selon le moment où il survient et son abondance. Pour mieux comprendre :",
    leadWo:
      "Jërëjëf ci li nga ma ko wax. Deret mën na doon lu normal (weer, ovulation), walla soxla nga laaj doktoor, aju ci kañ la ñëw ak ni mu bare. Ngir ma gën a xam :",
    // Pas de « pertes » : seul, le mot désigne des pertes vaginales (flux
    // démangeaison/pertes). deret = « sang » en wolof.
    trigger: /\b(saignements?|saigne|saigner|sang|deret|hémorragies?|taches?|bleeding)\b/i,
    informationalGuard: buildInfoGuard("causes?\\s+d[eu']|normal(?:es?)?"),
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      'Est-ce que ce saignement est en dehors de tes règles habituelles ?',
      'Quelle est la couleur ? (rouge vif, brun, rose)',
      'Depuis combien de temps cela dure-t-il ?',
    ],
    questionsWo: [
      'Ndax deret bi dafay génn te du jamonoy sa weer ?',
      'Ban melo la am ? (xonq bu leer, soocolaa, rose)',
      'Ñaata fan la am ?',
    ],
    detectors: [
      /\b(pendant|hors|en\s*dehors|entre\s*les\s*règles|avant\s*les\s*règles|après\s*les\s*règles|règles)\b/i,
      /\b(rouge\s*vif|brun|marron|rose|noir|clair)\b/i,
      /\b(\d+\s*(jour|jours|semaine|semaines|heure|heures)|depuis)\b/i,
    ],
    quickReplies: [
      [
        { fr: 'Pendant mes règles', wo: 'Ci sama jamonoy weer' },
        { fr: 'En dehors de mes règles', wo: 'Te du sama jamonoy weer' },
      ],
      [
        { fr: 'Rouge vif', wo: 'Xonq bu leer' },
        { fr: 'Brun', wo: 'Soocolaa (brun)' },
        { fr: 'Rose', wo: 'Rose' },
      ],
      null,
    ],
    severePattern: /\b(abondant|beaucoup|caillots?)\b|rouge\s*vif|ne\s*s'arrête|3\s*jours|\bsemaines?\b|\bepp\b/i,
    articleIds: [5, 11],
    locationTags: ['Gynecologie', 'Urgences'],
    pathologyId: 3,
    severePathologyId: 36,
  },
  {
    id: 'pertes',
    labelFr: 'les pertes ou démangeaisons',
    labelWo: 'ndox yi (pertes) walla yiir',
    leadFr:
      "C'est une gêne très courante, tu n'as pas à en avoir honte. Les pertes changent naturellement au fil du cycle, mais certaines (odeur, couleur inhabituelle, démangeaisons) méritent qu'on y prête attention. Précise-moi :",
    leadWo:
      "Lii dafa bari lool, bul ci rus. Ndox yi (pertes) dañuy soppiku ci cycle bi, waaye yenn yi (xet, melo bu wuute, yiir) war nañu tax nga teey. Leeral ma :",
    // yiir/ñaxtu/naxtu : mots wolof pour « démangeaison » déjà utilisés dans
    // ce flux (labelWo) et dans le contenu éducatif de l'appli.
    trigger: /\b(démangeaisons?|brûlures?|pertes?|odeurs?|gratte|irritations?|mycoses?|yiir|ñaxtu|naxtu)\b/i,
    informationalGuard: buildInfoGuard("causes?\\s+d[eu']|normal(?:es?)?"),
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      'Où exactement ? (zone intime, vulve, vagin)',
      "As-tu des pertes inhabituelles (couleur, odeur) ?",
      'Depuis quand ressens-tu ces symptômes ?',
    ],
    questionsWo: [
      'Fan lay nekk ? (bérab bu nëbbu bi, vulve, vagin)',
      'Ndax am nga ay ndox (pertes) yu wuute (melo, xet) ?',
      'Ndax yàgg na la ?',
    ],
    detectors: [
      /\b(vulve|vagin|zone\s*intime|intime)\b/i,
      /\b(couleur|odeurs?|blanche?s?|jaunes?|vert|grises?|malodorant)\b/i,
      /\b(\d+\s*(jour|jours|semaine|semaines|mois)|depuis)\b/i,
    ],
    severePattern: /\b(fièvre|douleurs?|pus|verdâtres?|insupportable)\b|très\s*fort/i,
    articleIds: [4],
    locationTags: ['IST', 'Gynecologie', 'Depistage'],
    pathologyId: 11,
    severePathologyId: 19,
  },
  {
    id: 'retard-regles',
    labelFr: 'le retard de règles',
    labelWo: 'weer wu yéex',
    leadFr:
      "Je comprends que l'attente soit stressante. Un retard de règles peut avoir plein de causes : stress, fatigue, voyage, changement de poids ou d'alimentation, ou une grossesse. Rien n'est sûr à ce stade. Pour t'aider :",
    leadWo:
      "Dégg naa ne xaar bi mën na la jaaxal. Weer wu yéex mën na am ay sabab yu bari : stress, sonn, tukki, coppite ci sa diis walla sa lekk, walla ëmb. Dara wóorul ba léegi. Ngir dimbali la :",
    trigger: /\b(retards?|règles.*pas|ñàkk.*règles|pas.*règles|absences?|aménorrhée)\b/i,
    informationalGuard: buildInfoGuard("causes?\\s+d[eu']"),
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      'Depuis combien de temps as-tu ce retard de règles ?',
      'As-tu eu des rapports sexuels non protégés récemment ?',
      "Ressens-tu d'autres symptômes ? (nausées, fatigue, seins sensibles)",
    ],
    questionsWo: [
      'Ñaata fan la sa weer yéex ?',
      'Ndax séy nga te aaru ci jamono yii ?',
      'Ndax am nga yeneen màndarga ? (xel mi di gaxx, sonn, ween yu metti)',
    ],
    detectors: [
      /\b(\d+\s*(jour|jours|semaine|semaines|mois)|depuis)\b/i,
      /\b(protégé|non\s*protégé|sans\s*protection|préservatif|capote)\b/i,
      /\b(nausées?|fatigue|seins?\s*sensibles?|vomi\w*|aucun\s*autre|pas\s*d['e]autre)\b/i,
    ],
    severePattern: /3\s*mois|plusieurs\s*mois|test\s*positif|\benceinte\b/i,
    articleIds: [2, 3, 6],
    locationTags: ['Gynecologie', 'Maternite'],
    pathologyId: 2,
    severePathologyId: 25,
  },
  {
    id: 'conception',
    labelFr: 'le projet de grossesse',
    labelWo: 'yéeney ëmb',
    // Désir d'enfant (« j'essaie de tomber enceinte », « avoir un doom »…).
    // Pas de \b devant « essa… » pour accepter « jessaie ».
    trigger: /\b(?:infertilit[ée]|infertile)\b|essa(?:ie|ye)\w*.*(?:enceinte|b[ée]b[ée]|enfant|doom)|arrive\s+pas.*enceinte|tomber\s+enceinte/i,
    // Questions informatives (« signes d'ovulation ? ») : réponse directe.
    // « j'essaie depuis X mois » reste traité par le questionnaire.
    informationalGuard: buildInfoGuard(
      "signes?\\s+d'?ovulation|comment\\s+tomber\\s+enceinte|f[ée]condit[ée]|augmenter\\s+(mes\\s+|les\\s+)?chances"
    ),
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      "Depuis combien de mois essayez-vous d'avoir un bébé ?",
      'Tes cycles sont-ils réguliers ?',
      'As-tu déjà eu des IST ou des douleurs pelviennes par le passé ?',
    ],
    questionsWo: [
      'Ñaata weer ngeen di wut doom ?',
      'Ndax sa weer day jub (cycle régulier) ?',
      'Ndax mas nga am IST walla metit ci suufu biir (pelvis) ?',
    ],
    detectors: [
      /\b(\d+\s*(mois|an|ans))\b/i,
      /\b(réguliers?|irréguliers?|reguliers?|irreguliers?)\b/i,
      /\b(ist|douleurs?\s*pelvienne|jamais|aucun)\b/i,
    ],
    quickReplies: [
      null,
      [
        { fr: 'Cycles réguliers', wo: 'Weer wu jub (cycles réguliers)' },
        { fr: 'Cycles irréguliers', wo: 'Weer wu jubadi (cycles irréguliers)' },
      ],
      null,
    ],
    severePattern: /12\s*mois|un\s*an|2\s*ans|plusieurs\s*années|\bist\b|douleurs?\s*pelviennes?/i,
    articleIds: [9],
    locationTags: ['Gynecologie'],
    // Aucune pathologie pour un projet récent (sévérité « information ») ;
    // severePathologyId 24 seulement après 12 mois. Synthèse : buildConceptionReply.
    pathologyId: 0,
    severePathologyId: 24,
  },
  {
    id: 'nausees',
    labelFr: 'les nausées',
    labelWo: 'xel mu gaxx (nausées)',
    leadFr:
      "Les nausées sont épuisantes, je comprends. Elles sont fréquentes en début de grossesse, mais aussi liées à la digestion, au stress ou à la fatigue. Pour t'orienter au mieux :",
    leadWo:
      "Xel mu gaxx dafay sonal lool, dégg naa la. Dafa bari ci tàmbalig ëmb, waaye mën na itam jóge ci lekk gi, stress walla sonn. Ngir ma gën a jubbal la :",
    // tuuru : mot wolof pour « vomir », déjà utilisé dans les quickReplies et
    // severePattern de ce flux mais absent de son trigger jusqu'ici.
    trigger: /\b(nausées?|vomissements?|vomis|vomir|tuuru)\b/i,
    informationalGuard: buildInfoGuard("grossesse|enceinte"),
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      "Penses-tu être enceinte, ou sais-tu que tu l'es ?",
      "Arrives-tu à boire et garder de l'eau, ou vomis-tu tout ?",
      'As-tu perdu du poids récemment ou urines-tu très peu ?',
    ],
    questionsWo: [
      'Ndax yaa ngi xalaat ne yaa ngi ëmb, walla xam nga ne yaa ngi ëmb ?',
      'Ndax mën nga naan ndox te mu des, walla lépp ngay waccu ?',
      'Ndax wàññiku nga diis ci jamono yii walla dangay saw lu néew lool ?',
    ],
    detectors: [
      /\b(enceinte|grossesse|test\s*positif)\b/i,
      /\b(boire|garder|vomis\s*tout|rien\s*ne\s*reste|arrive\s*à)\b/i,
      /\b(poids|urines?|pisse|peu)\b/i,
    ],
    quickReplies: [
      null,
      [
        { fr: "J'arrive à garder l'eau", wo: 'Man naa naan ndox te mu des' },
        { fr: 'Je vomis tout', wo: 'Lépp laay waccu' },
      ],
      null,
    ],
    severePattern: /vomis\s*tout|rien\s*ne\s*reste|perdu\s*du\s*poids|très\s*peu|\b(faible|étourdie)\b|tuuru\s*lépp/i,
    articleIds: [128],
    locationTags: ['Maternite', 'Gynecologie'],
    // Pas de pathologie pour une nausée de grossesse ordinaire : formule générique.
    pathologyId: 0,
    severePathologyId: 28,
  },
  {
    id: 'menopause',
    labelFr: 'la ménopause',
    labelWo: 'ménopause',
    leadFr:
      "Ces changements font partie d'une transition naturelle, tu n'as rien fait de mal. Et il existe des solutions concrètes pour chaque inconfort. Pour te conseiller au mieux :",
    leadWo:
      "Coppite yii, ci yoonu yaram wi lañu bokk, defoo dara lu bon. Te am na ay pexe yu leer ngir bépp jafe-jafe. Ngir ma man la digal bu baax :",
    trigger: /\b(bouffées?|chaleurs?|sueurs?|insomnies?|sécheresses?|ménopause|50|45)\b/i,
    // Questions informatives (« quels traitements ? », « comment soulager ? ») :
    // réponse conversationnelle, pas de questionnaire.
    informationalGuard:
      /c'est\s*quoi|qu'est[- ]ce|quelles?\s+sont|quels?\s+(sont|traitements?|rem[èe]des?|solutions?|conseils?)|comment\s+(soulager|g[ée]rer|faire|traiter)|que(?:l|)\s*faire|qu[oe]i\s+faire|existe[- ]t[- ]il|y\s+a[- ]t[- ]il|peu[tx][- ](on|tu)|combien\s+de\s+temps|est[- ]ce\s+(dangereux|grave|normal)|pourquoi|expli(que|cation)|\blan\s*mooy\b|\bnaka\s+la[a]?\b/i,
    // Vécu à la première personne requis : le mot seul apparaît aussi dans les questions.
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      'Quel âge as-tu ? Ces symptômes sont-ils récents ?',
      'Combien de bouffées de chaleur as-tu par jour environ ?',
      "Comment cela affecte-t-il ton quotidien ? (sommeil, humeur, énergie)",
    ],
    questionsWo: [
      'Ñaata at nga am ? Ndax màndarga yi bees nañu ?',
      'Ñaata yoon ngay yëg tàngoor bu jóge ci biir (bouffées de chaleur) ci bés ?',
      'Naka la koy laale sa dund ? (nelaw, sa xol, sa doole)',
    ],
    detectors: [
      /\b(\d{2})\s*(ans|an)\b/i,
      /\b(\d+)\s*(fois|par\s*jour)\b|aucune|jamais/i,
      /\b(sommeil|humeur|énergie|dort|dors|fatigue)\b/i,
    ],
    severePattern: /\b(beaucoup|dépression|anxiété|epp)\b|ne\s*dort\s*plus|tous\s*les\s*jours/i,
    articleIds: [8],
    locationTags: ['Gynecologie'],
    pathologyId: 34,
    severePathologyId: 35,
  },
]);

const LOCATION_KEYWORDS: { keywords: string[]; tags: string[] }[] = [
  { keywords: ['cancer', 'tumeur', 'mammographie', 'frottis', 'hpv'], tags: ['Oncologie', 'Depistage cancer'] },
  { keywords: ['urgence', 'hémorragie', 'douleur intense', 'fièvre'], tags: ['Urgences', 'Maternite'] },
  { keywords: ['ist', 'vih', 'sida', 'dépistage', 'chlamydia'], tags: ['IST', 'Depistage'] },
  { keywords: ['grossesse', 'enceinte', 'sage-femme'], tags: ['Maternite', 'Gynecologie'] },
  { keywords: ['contraception', 'planning familial', 'pilule'], tags: ['Planning familial'] },
  { keywords: ['gynécologue', 'médecin', 'hôpital', 'clinique'], tags: ['Gynecologie'] },
  { keywords: ['violence', 'viol', 'agression', 'excision'], tags: ['Urgences'] },
];

const FOLLOW_UPS: Record<
  string,
  {
    questionFr: string;
    questionWo: string;
    options: { fr: string; wo: string; refineKeywords: string[] }[];
  }
> = {
  contraception: {
    questionFr: 'Pour mieux te guider, peux-tu me préciser ta situation ?',
    questionWo: 'Ngir ma gën a jubbal la, mën nga ma leeral sa mbir ?',
    options: [
      { fr: 'Je découvre la contraception', wo: 'Maa ngi tàmbali xam contraception', refineKeywords: ['contraception', 'pilule'] },
      { fr: 'Je veux changer de méthode', wo: 'Bëgg naa soppi méthode', refineKeywords: ['implant', 'stérilet'] },
      { fr: 'Contraception après accouchement', wo: 'Contraception ginnaaw wasin', refineKeywords: ['post-partum', 'contraception'] },
      { fr: 'Planning familial / couple', wo: 'Planning familial / jëkkër ak jabar', refineKeywords: ['planning familial'] },
    ],
  },
  grossesse: {
    questionFr: 'À quel stade es-tu ?',
    questionWo: 'Fan nga tollu ?',
    options: [
      { fr: 'Je veux tomber enceinte', wo: 'Bëgg naa ëmb', refineKeywords: ['fertilité', 'ovulation'] },
      { fr: 'Je suis enceinte', wo: 'Maa ngi ëmb', refineKeywords: ['grossesse', 'prénatal'] },
      { fr: "Après l'accouchement", wo: 'Ginnaaw wasin', refineKeywords: ['post-partum', 'allaitement'] },
    ],
  },
  cancer: {
    questionFr: 'De quel cancer souhaites-tu en savoir plus ?',
    questionWo: 'Ban cancer nga bëgg a gën a xam ?',
    options: [
      { fr: 'Cancer du sein', wo: 'Cancer du sein', refineKeywords: ['cancer sein', 'mammographie'] },
      { fr: 'Cancer du col utérin / HPV', wo: 'Cancer du col de l’utérus / HPV', refineKeywords: ['cancer col', 'hpv'] },
      { fr: 'Dépistage en général', wo: 'Dépistage ci lépp', refineKeywords: ['dépistage'] },
    ],
  },
  ist: {
    questionFr: 'Que souhaites-tu savoir exactement ?',
    questionWo: 'Lan nga bëgg a xam ci dëgg ?',
    options: [
      { fr: 'Se protéger des IST', wo: 'Aaru ci IST', refineKeywords: ['préservatif', 'ist'] },
      { fr: 'Je veux me faire dépister', wo: 'Bëgg naa def dépistage', refineKeywords: ['dépistage', 'ist'] },
      { fr: 'Symptômes et traitements', wo: 'Màndarga yi ak faju yi', refineKeywords: ['infection', 'ist'] },
    ],
  },
  cycle: {
    questionFr: "Qu'est-ce qui te préoccupe ?",
    questionWo: 'Lan moo la jaaxal ?',
    options: [
      { fr: 'Règles douloureuses', wo: 'Weer wu metti', refineKeywords: ['endométriose', 'douleur'] },
      { fr: 'Cycles irréguliers', wo: 'Weer wu jubadi', refineKeywords: ['smop', 'sopk', 'cycle irrégulier'] },
      { fr: 'Comprendre mon ovulation', wo: 'Xam sama ovulation', refineKeywords: ['ovulation', 'fertilité'] },
    ],
  },
  menopause: {
    questionFr: "Qu'est-ce qui te préoccupe le plus ?",
    questionWo: 'Lan moo la gën a jaaxal ?',
    options: [
      { fr: 'Bouffées de chaleur', wo: 'Tàngoor bu jóge ci biir (bouffées de chaleur)', refineKeywords: ['ménopause', 'bouffées'] },
      { fr: "Changements d'humeur et sommeil", wo: 'Sa xol ak sa nelaw', refineKeywords: ['ménopause', 'bien-être'] },
      { fr: 'Sécheresse et inconfort', wo: 'Wow ak jafe-jafe', refineKeywords: ['ménopause'] },
      { fr: 'Traitements et solutions', wo: 'Faju yi ak pexe yi', refineKeywords: ['ménopause', 'hormones'] },
    ],
  },
};

const DEFINITIONS: Definition[] = [
  {
    keywords: ['libido', 'désir sexuel', 'désir'],
    fr: "La libido, c'est le désir sexuel. Elle varie selon les hormones, le stress, l'âge, la fatigue ou les émotions. C'est normal qu'elle fluctue.",
    wo: 'Libido mooy bëgg-bëggu séy. Day soppiku aju ci hormone yi, stress, at, sonn walla li ngay yëg ci sa xol. Normal la mu yokku walla wàññiku.',
  },
  {
    keywords: ['utérus', 'uterus'],
    fr: "L'utérus est un organe situé dans le bas-ventre. C'est là que le bébé grandit pendant la grossesse.",
    wo: 'Utérus ab cér la bu nekk ci suufu biir. Foofu la doom ji di màgge ci jamonoy ëmb.',
  },
  {
    keywords: ['ovulation'],
    fr: "L'ovulation, c'est le moment où un ovule est libéré par l'ovaire. C'est la période la plus fertile.",
    wo: 'Ovulation mooy jamono ji ovaire bi di génne ab ovule. Moo di jamono ji nga gën a man a ëmb.',
  },
  {
    keywords: ['clitoris'],
    fr: 'Le clitoris est un organe situé au sommet de la vulve, dont la fonction principale est le plaisir.',
    wo: 'Clitoris ab cér la bu nekk ci kaw vulve bi, te liggéeyam bu mag mooy neexal.',
  },
  {
    keywords: ['vagin', 'vulve'],
    fr: "Le vagin est le canal intérieur. La vulve, c'est la partie extérieure visible.",
    wo: 'Vagin mooy yoon wi ci biir. Vulve mooy wàll bi ci biti, bi ñuy gis.',
  },
  {
    keywords: ['ménopause', 'menopause', 'préménopause'],
    fr: "La ménopause marque l'arrêt définitif des règles, généralement entre 45 et 55 ans.",
    wo: 'Ménopause mooy weer wi taxaw ba fàww, li ëpp ci diggante 45 ak 55 at.',
  },
];

const CHIP_CATEGORIES: ChipCategory[] = [
  {
    labelFr: 'Symptômes',
    labelWo: 'Màndarga yi',
    icon: 'stethoscope',
    iconSet: 'mci',
    chips: [
      { fr: "J'ai des douleurs au bas-ventre", wo: 'Am naa metit ci suufu biir' },
      { fr: 'Mes règles sont très douloureuses', wo: 'Sama weer day metti lool' },
      { fr: "J'ai des pertes inhabituelles", wo: 'Am naa ay ndox (pertes) yu wuute' },
      { fr: "J'ai un retard de règles", wo: 'Sama weer dafa yéex' },
    ],
  },
  {
    labelFr: 'Corps et cycles',
    labelWo: 'Yaram wi ak weer wi',
    icon: 'moon-outline',
    iconSet: 'ion',
    chips: [
      { fr: 'Mon cycle est irrégulier', wo: 'Sama weer jubul (cycle irrégulier)' },
      { fr: "Signes d'ovulation", wo: 'Màndargay ovulation' },
      { fr: 'Bouffées de chaleur', wo: 'Tàngoor bu jóge ci biir (bouffées de chaleur)' },
      { fr: "Fatigue et changements d'humeur", wo: 'Sonn ak sa xol di soppiku' },
    ],
  },
  {
    labelFr: 'Contraception',
    labelWo: 'Contraception',
    icon: 'shield-outline',
    iconSet: 'ion',
    chips: [
      { fr: 'Quelle contraception choisir ?', wo: 'Ban contraception laa wara tànn ?' },
      { fr: 'Effets secondaires de la pilule', wo: 'Effets secondaires yu pilule' },
      { fr: 'Implant ou DIU ?', wo: 'Implant walla DIU ?' },
    ],
  },
  {
    labelFr: 'Grossesse',
    labelWo: 'Ëmb',
    icon: 'baby-face-outline',
    iconSet: 'mci',
    chips: [
      { fr: 'Suivi de grossesse', wo: 'Saytu ëmb (suivi de grossesse)' },
      { fr: 'Nutrition prénatale', wo: 'Lekk ci jamonoy ëmb' },
      { fr: 'Post-partum', wo: 'Ginnaaw wasin (post-partum)' },
    ],
  },
  {
    labelFr: 'Dépistage',
    labelWo: 'Dépistage',
    icon: 'ribbon',
    iconSet: 'mci',
    chips: [
      { fr: 'Quand faire une mammographie ?', wo: 'Kañ laa wara def mammographie ?' },
      { fr: 'Dépistage HPV', wo: 'Dépistage HPV' },
      { fr: 'Je veux me faire dépister IST', wo: 'Bëgg naa def dépistage IST' },
    ],
  },
  {
    labelFr: 'Ménopause',
    labelWo: 'Ménopause',
    icon: 'leaf',
    iconSet: 'mci',
    chips: [
      { fr: "Qu'est-ce que la ménopause ?", wo: 'Lan mooy ménopause ?' },
      { fr: 'Solutions naturelles', wo: 'Pexe yu aada' },
      { fr: 'Sécheresse vaginale', wo: 'Wow ci vagin (sécheresse vaginale)' },
    ],
  },
  {
    labelFr: 'Comprendre',
    labelWo: 'Xam',
    icon: 'book-open-outline',
    iconSet: 'ion',
    chips: [
      { fr: "Qu'est-ce que la libido ?", wo: 'Lan mooy libido ?' },
      { fr: "Explique-moi l'ovulation", wo: 'Leeral ma ovulation' },
      { fr: "C'est quoi le clitoris ?", wo: 'Lan mooy clitoris ?' },
      { fr: "Qu'est-ce que l'utérus ?", wo: 'Lan mooy utérus ?' },
    ],
  },
];

function detectLocationTags(text: string): string[] | null {
  const lower = text.toLowerCase();
  for (const group of LOCATION_KEYWORDS) {
    if (group.keywords.some((keyword) => lower.includes(keyword))) {
      return group.tags;
    }
  }
  return null;
}

function buildGlossaryCandidates(text: string) {
  const lower = text.toLowerCase();
  const matches: { term: string; definition: string; definitionWo: string }[] = [];
  for (const term of Object.keys(GLOSSARY)) {
    if (lower.includes(term.toLowerCase())) {
      const entry = GLOSSARY[term];
      matches.push({ term, definition: entry.fr, definitionWo: entry.wo });
      if (matches.length >= 5) break;
    }
  }
  return matches;
}

function scoreArticleRelevance(text: string) {
  const lower = text.toLowerCase();
  const scores = new Map<number, number>();

  Object.entries(KEYWORD_MAP).forEach(([keyword, ids]) => {
    if (lower.includes(keyword)) {
      ids.forEach((id) => {
        scores.set(id, (scores.get(id) ?? 0) + keyword.length);
      });
    }
  });

  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);
}

function findDefinition(text: string): { fr: string; wo: string } | null {
  const lower = text.toLowerCase();
  const isQuestion =
    /qu.?est.?ce.?que|c.?est.?quoi|définition|defini|explique|explain|lan la|lu mu di|lu mooy|naka la|comment ça marche|comment ca marche|à quoi sert|a quoi sert/i.test(
      lower
    );

  if (!isQuestion) {
    return null;
  }

  for (const definition of DEFINITIONS) {
    if (definition.keywords.some((keyword) => lower.includes(keyword))) {
      return definition;
    }
  }

  return null;
}

function detectBroadTopic(text: string): string | null {
  const lower = text.toLowerCase();
  const preciseKeywords = [
    'pilule',
    'implant',
    'diu',
    'stérilet',
    'mammographie',
    'frottis',
    'autopalpation',
    'hpv',
    'vih',
    'sida',
    'chlamydia',
    'ovulation',
    'allaitement',
    'smop',
    'sopk',
    'endométriose',
    'fiv',
    'pma',
    'diabète',
    'hypertension',
    'drépanocytose',
  ];

  if (preciseKeywords.some((keyword) => lower.includes(keyword))) {
    return null;
  }

  const topicMap: [string[], string][] = [
    [['contraception', 'contracepti', 'méthode contra'], 'contraception'],
    [['grossesse', 'enceinte', 'bébé', 'maternité', 'accouche'], 'grossesse'],
    [['cancer', 'tumeur', 'oncologie'], 'cancer'],
    [['ist', 'infection sexuel', 'maladie sexuel'], 'ist'],
    [['ménopause', 'menopause', 'periménopause', 'bouffées de chaleur'], 'menopause'],
    [['règles', 'cycle', 'menstruation', 'regles'], 'cycle'],
  ];

  for (const [keywords, topic] of topicMap) {
    if (keywords.some((keyword) => lower.includes(keyword))) {
      return topic;
    }
  }

  return null;
}

// Registres de l'assistante (supabase/functions/_shared/conversationRegister).
const REGISTER_OPTIONS = [
  { id: 'direct', fr: 'Médicaux', wo: 'Ci wàllu paj' },
  { id: 'doux', fr: 'Doux', wo: 'Woyof' },
  { id: 'pudique', fr: 'Pudiques', wo: 'Ak kersa' },
] as const;

function inferLifeStage(
  personalization: PersonalizationContext,
  lifeSituation: LifeSituation | null,
  goals: GoalId[]
): 'adolescent' | 'contraception' | 'pregnancy' | 'postpartum' | 'menopause' | 'general' {
  if (lifeSituation === 'pregnant' || goals.includes('grossesse')) {
    return 'pregnancy';
  }
  if (lifeSituation === 'postpartum') {
    return 'postpartum';
  }
  if (lifeSituation === 'contraception') {
    return 'contraception';
  }
  if (lifeSituation === 'menopause' || goals.includes('menopause') || personalization.ageRange === '50+') {
    return 'menopause';
  }
  if (personalization.ageRange === '15-17') {
    return 'adolescent';
  }
  return 'general';
}

function adaptEducationLevel(text: string, personalization: PersonalizationContext, wo: boolean): string {
  let adapted = text;

  if (personalization.educationLevel === 'basic') {
    const replacements = wo
      ? [
          ['professionnel de sante', 'sage-femme walla doktoor'],
          ['consultation', 'xalaatu ab liggéeykatu wér-gu-yaram'],
        ]
      : [
          ['professionnel de sante', 'sage-femme ou médecin'],
          ['consultation', 'avis d’un soignant'],
          ['diagnostic', 'avis médical précis'],
        ];

    replacements.forEach(([from, to]) => {
      adapted = adapted.replace(new RegExp(from, 'gi'), to);
    });
  }

  if (personalization.educationLevel === 'advanced') {
    const detail = wo
      ? '\n\nSoo ko bëggee, mën naa la gën a leeral ni yaram wi di doxe, li man a yokk risque bi ak baat yi doktoor yi di jëfandikoo.'
      : '\n\nSi tu le souhaites, je peux aussi détailler les mécanismes biologiques, les facteurs de risque et le vocabulaire médical précis.';
    adapted += detail;
  }

  return adapted;
}

function buildAdaptiveText(
  options: AdaptiveResponseOptions,
  personalization: PersonalizationContext,
  sensitiveOrientation: SensitiveOrientationSession,
  wo: boolean
): string {
  const { text, topic = 'fallback', severity = 'information', skipPreamble } = options;
  // Plus de remplacement de mots selon les « normes sociales » : la pudeur est
  // une préférence de conversation (registre), jamais déduite du profil.
  const transform = (value: string) => adaptEducationLevel(value, personalization, wo);

  // L'accueil et les réponses déjà rédigées (assistante générative) ne reçoivent
  // aucun préambule : seules les adaptations de vocabulaire s'appliquent.
  if (topic === 'welcome' || skipPreamble) {
    return transform(text);
  }

  // Préambule seulement quand il apporte quelque chose, pour éviter les
  // répétitions : réassurance forte pour les situations sérieuses, soutien lié
  // à l'orientation sensible pour les réponses d'orientation.
  const lines: string[] = [];

  if ((severity === 'urgence' || severity === 'prioritaire') && topic !== 'definition') {
    lines.push(
      wo
        ? 'Li ngay wax am na solo, te warula ko yenu sa bopp rekk.'
        : "Ce que tu decris merite de l'attention, et tu n'as pas a porter cela seule."
    );
  }

  if (topic === 'orientation') {
    getSensitiveChatSupportLines(sensitiveOrientation, wo ? 'wo' : 'fr', 'orientation').forEach(
      (line) => lines.push(line)
    );
  }

  lines.push(text);

  return transform(lines.join('\n\n'));
}

function getAdaptiveFollowUpOptions(
  topic: 'symptom' | 'orientation' | 'definition' | 'fallback' | 'image' | 'welcome',
  personalization: PersonalizationContext,
  stage: 'adolescent' | 'contraception' | 'pregnancy' | 'postpartum' | 'menopause' | 'general',
  sensitiveOrientation: SensitiveOrientationSession
): FollowUpOption[] {
  const priorityOptions: FollowUpOption[] = [];
  const options: FollowUpOption[] = [];

  const pushPriority = (option: FollowUpOption) => {
    if (!priorityOptions.some((item) => item.fr === option.fr && item.wo === option.wo)) {
      priorityOptions.push(option);
    }
  };

  const pushUnique = (option: FollowUpOption) => {
    if (!options.some((item) => item.fr === option.fr && item.wo === option.wo)) {
      options.push(option);
    }
  };

  if (topic !== 'definition') {
    getSensitiveChatFollowUpOptions(sensitiveOrientation).forEach((option) =>
      pushPriority(option)
    );
  }

  if (topic === 'welcome') {
    if (stage === 'pregnancy') {
      pushUnique({ fr: 'Question sur ma grossesse', wo: 'Laaj ci sama ëmb' });
      pushUnique({ fr: 'Signes qui doivent faire consulter', wo: 'Màndarga yu war a tax ma seeti doktoor' });
    } else if (stage === 'postpartum') {
      pushUnique({ fr: 'Fatigue après accouchement', wo: 'Sonn ginnaaw wasin' });
      pushUnique({ fr: "Question sur l'allaitement", wo: "Laaj ci nàmpal" });
    } else if (stage === 'menopause') {
      pushUnique({ fr: 'Bouffées de chaleur', wo: 'Tàngoor bu jóge ci biir (bouffées de chaleur)' });
      pushUnique({ fr: 'Sommeil et humeur', wo: 'Nelaw ak sa xol' });
    } else if (stage === 'contraception') {
      pushUnique({ fr: 'Choisir une contraception', wo: 'Tànn ab contraception' });
      pushUnique({ fr: 'Effets secondaires', wo: 'Effets secondaires' });
    } else {
      pushUnique({ fr: "J'ai des symptômes à décrire", wo: 'Am naa ay màndarga yu ma bëgg a wax' });
      pushUnique({ fr: 'J’ai une question de santé', wo: 'Am naa laaj ci wér-gu-yaram' });
    }
    pushUnique({ fr: 'Trouver un centre de santé', wo: 'Wut ab bérébu faju' });
  }

  if (topic === 'symptom') {
    pushUnique({ fr: 'Trouver un professionnel près de moi', wo: 'Wut ab liggéeykatu wér-gu-yaram bu ma jege' });
    if (personalization.needsSupport) {
      pushUnique({ fr: "J'ai besoin d'être rassurée", wo: 'Soxla naa ñu dalal sama xel' });
    }
    if (personalization.privacyLevel === 'high' || personalization.privacyLevel === 'very-high') {
      pushUnique({ fr: 'Je préfère rester discrète', wo: 'Bëgg naa des ci sutura' });
    }
    pushUnique({ fr: "J'ai d'autres questions", wo: 'Am naa yeneen laaj' });
  }

  if (topic === 'definition') {
    pushUnique({ fr: "Explique-moi plus simplement", wo: 'Leeral ma ko bu gën a yomb' });
    if (personalization.educationLevel === 'advanced') {
      pushUnique({ fr: 'Donne-moi plus de détails médicaux', wo: 'Leeral ma ko bu gën a xóot ci wàllu paj' });
    }
    pushUnique({ fr: 'Trouver un professionnel', wo: 'Wut ab liggéeykatu wér-gu-yaram' });
  }

  if (topic === 'orientation') {
    if (stage === 'contraception') {
      pushUnique({ fr: 'Comparer les méthodes', wo: 'Méngale méthode yi' });
    }
    if (stage === 'pregnancy') {
      pushUnique({ fr: 'Suivi de grossesse', wo: 'Saytu ëmb (suivi de grossesse)' });
    }
    if (stage === 'menopause') {
      pushUnique({ fr: 'Solutions pour la ménopause', wo: 'Pexe ngir ménopause' });
    }
    if (personalization.privacyLevel === 'high' || personalization.privacyLevel === 'very-high') {
      pushUnique({ fr: 'Conseils discrets', wo: 'Ay digal ci sutura' });
    }
    pushUnique({ fr: "J'ai une autre question", wo: 'Am naa beneen laaj' });
  }

  if (topic === 'image') {
    pushUnique({ fr: "J'ai des douleurs", wo: 'Am naa metit' });
    pushUnique({ fr: "J'ai des démangeaisons", wo: 'Am naa yiir' });
    if (personalization.privacyLevel !== 'low') {
      pushUnique({ fr: "Je préfère l'écrire discrètement", wo: 'Bëgg naa ko bind ci sutura' });
    }
    pushUnique({ fr: 'Consulter un professionnel', wo: 'Seeti ab liggéeykatu wér-gu-yaram' });
  }

  if (topic === 'fallback') {
    if (stage === 'adolescent') {
      pushUnique({ fr: 'Question sur mon cycle', wo: 'Laaj ci sama weer (cycle)' });
      pushUnique({ fr: 'Mon corps change', wo: 'Sama yaram day soppi' });
    } else if (stage === 'pregnancy') {
      pushUnique({ fr: 'Question sur ma grossesse', wo: 'Laaj ci sama ëmb' });
      pushUnique({ fr: 'Je ne me sens pas bien', wo: 'Yaram wi neexul' });
    } else if (stage === 'menopause') {
      pushUnique({ fr: 'Question sur la ménopause', wo: 'Laaj ci ménopause' });
      pushUnique({ fr: 'Bouffées de chaleur', wo: 'Tàngoor bu jóge ci biir (bouffées de chaleur)' });
    } else {
      pushUnique({ fr: "J'ai des symptômes", wo: 'Am naa ay màndarga' });
      pushUnique({ fr: 'Question sur mon cycle', wo: 'Laaj ci sama weer (cycle)' });
    }
    pushUnique({ fr: 'Trouver un centre de santé', wo: 'Wut ab bérébu faju' });
  }

  return [...priorityOptions, ...options].slice(0, 4);
}

function getAdaptiveChipCategories(
  personalization: PersonalizationContext,
  stage: 'adolescent' | 'contraception' | 'pregnancy' | 'postpartum' | 'menopause' | 'general',
  wo: boolean
): ChipCategory[] {
  let categories = CHIP_CATEGORIES;

  if (personalization.privacyLevel === 'high' || personalization.privacyLevel === 'very-high') {
    categories = categories.map((category) => {
      if (category.labelFr === 'Comprendre') {
        return {
          ...category,
          chips: category.chips.filter((chip) => !/(clitoris|libido)/i.test(chip.fr)),
        };
      }
      return category;
    });
  }

  const prioritizedLabels =
    stage === 'pregnancy'
      ? ['Grossesse', 'Symptômes', 'Dépistage']
      : stage === 'postpartum'
        ? ['Grossesse', 'Symptômes', 'Corps et cycles']
        : stage === 'menopause'
          ? ['Ménopause', 'Corps et cycles', 'Symptômes']
          : stage === 'contraception'
            ? ['Contraception', 'Symptômes', 'Dépistage']
            : stage === 'adolescent'
              ? ['Corps et cycles', 'Symptômes', 'Comprendre']
              : ['Symptômes', 'Corps et cycles', 'Contraception'];

  const ordered = [...categories].sort((a, b) => {
    const ai = prioritizedLabels.indexOf(a.labelFr);
    const bi = prioritizedLabels.indexOf(b.labelFr);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  if (personalization.socialNorms === 'conservative' && !wo) {
    return ordered.map((category) => ({
      ...category,
      chips: category.chips.map((chip) => ({
        ...chip,
        fr: chip.fr.replace(/sexuel/gi, 'intime'),
      })),
    }));
  }

  return ordered;
}

function PulseDots() {
  const values = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const loops = values.map((value, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 140),
          Animated.timing(value, { toValue: -4, duration: 280, useNativeDriver: true }),
          Animated.timing(value, { toValue: 0, duration: 280, useNativeDriver: true }),
          Animated.delay(140),
        ])
      )
    );

    loops.forEach((loop) => loop.start());

    return () => {
      loops.forEach((loop) => loop.stop());
    };
  }, [values]);

  return (
    <View style={styles.typingWrap}>
      {values.map((value, index) => (
        <Animated.View
          key={index}
          style={[
            styles.typingDot,
            {
              transform: [{ translateY: value }],
            },
          ]}
        />
      ))}
    </View>
  );
}

function RecordingWaveform() {
  const bars = useRef(Array.from({ length: 12 }, () => new Animated.Value(0.35))).current;

  useEffect(() => {
    const loops = bars.map((bar, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 45),
          Animated.timing(bar, { toValue: 1, duration: 220, useNativeDriver: false }),
          Animated.timing(bar, { toValue: 0.35, duration: 220, useNativeDriver: false }),
        ])
      )
    );
    loops.forEach((loop) => loop.start());
    return () => {
      loops.forEach((loop) => loop.stop());
    };
  }, [bars]);

  return (
    <View style={styles.recordingWaveform}>
      {bars.map((bar, index) => (
        <Animated.View
          key={index}
          style={[
            styles.recordingBar,
            {
              transform: [{ scaleY: bar }],
            },
          ]}
        />
      ))}
    </View>
  );
}

function VoiceMessagePlayer({
  uri,
  duration,
  isUser,
  wo,
}: {
  uri: string;
  duration?: number;
  isUser: boolean;
  wo: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const soundRef = useRef<Audio.Sound | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (soundRef.current) {
        void soundRef.current.unloadAsync();
      }
    };
  }, []);

  const stop = useCallback(async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (soundRef.current) {
      await soundRef.current.stopAsync().catch(() => undefined);
      await soundRef.current.unloadAsync().catch(() => undefined);
      soundRef.current = null;
    }
    setPlaying(false);
    setProgress(0);
  }, []);

  const toggle = useCallback(async () => {
    if (playing) {
      await stop();
      return;
    }

    const sound = new Audio.Sound();
    try {
      await sound.loadAsync({ uri });
      soundRef.current = sound;
      await sound.playAsync();
      setPlaying(true);

      timerRef.current = setInterval(async () => {
        if (!soundRef.current) {
          return;
        }
        const status = await soundRef.current.getStatusAsync();
        if (!status.isLoaded) {
          return;
        }
        if (status.didJustFinish) {
          await stop();
          return;
        }
        if (status.durationMillis && status.positionMillis != null) {
          setProgress(status.positionMillis / status.durationMillis);
        }
      }, 150);
    } catch {
      await stop();
    }
  }, [playing, stop, uri]);

  const waveColor = isUser ? C.beige : C.terracotta;
  const idleColor = isUser ? 'rgba(245,241,230,0.28)' : 'rgba(26,60,52,0.15)';

  return (
    <View style={styles.voicePlayer}>
      <Pressable
        onPress={() => void toggle()}
        style={[styles.voiceButton, isUser ? styles.voiceButtonUser : styles.voiceButtonBot]}
        accessibilityRole="button"
        accessibilityLabel={
          wo
            ? (playing ? 'Taxawal kàddu gi' : 'Déglu kàddu gi')
            : (playing ? 'Mettre en pause le message vocal' : 'Écouter le message vocal')
        }
        accessibilityState={{ selected: playing }}
      >
        <Ionicons name={playing ? 'pause' : 'play'} size={14} color={isUser ? C.beige : C.deepGreen} />
      </Pressable>

      <View style={styles.voiceBars}>
        {Array.from({ length: 20 }).map((_, index) => {
          const heights = [0.3, 0.6, 0.9, 0.5, 0.8, 0.4, 1, 0.6, 0.7, 0.3, 0.5, 0.8, 0.4, 0.9, 0.6, 0.5, 0.7, 0.3, 0.8, 0.5];
          return (
            <View
              key={index}
              style={[
                styles.voiceBar,
                {
                  height: 18 * heights[index],
                  backgroundColor: index / 20 <= progress ? waveColor : idleColor,
                },
              ]}
            />
          );
        })}
      </View>

      <Text style={[styles.voiceDuration, isUser ? styles.voiceDurationUser : styles.voiceDurationBot]}>
        {duration ? `${Math.floor(duration)}s` : ''}
      </Text>
    </View>
  );
}

export default function ChatScreen() {
  const router = useRouter();
  const leaveScreen = useLeaveScreen();
  const {
    language,
    oralMode,
    toggleOralMode,
    userProfile,
    discreteMode,
    chatRegister,
    setChatRegister,
    personalization,
    selectedGoals,
    lifeSituation,
    sensitiveOrientation,
    selectedAge,
  } = useApp();
  const wo = language === 'wo';
  // Profil 15-17 ans : pas d'IA distante (utils/remoteAiPolicy.ts).
  const profileAgeRange = personalization?.ageRange ?? selectedAge ?? null;
  const minorProfile = isMinorAgeRange(profileAgeRange);
  const keyboardOpen = useWebKeyboardOpen();
  const { declaredSymptoms, addDeclaredSymptom, savedQuestions, addQuestion } = useActionTracking();
  const lifeStage = inferLifeStage(personalization, lifeSituation, selectedGoals);
  const chipCategories = React.useMemo(
    () => getAdaptiveChipCategories(personalization, lifeStage, wo),
    [lifeStage, personalization, wo]
  );

  // Brouillon pré-rempli (ex. « Reformuler ma fiche de consultation » depuis
  // un article) : l'utilisatrice relit et ajuste avant d'envoyer.
  const rawParams = useLocalSearchParams<{ draft?: string; appel?: string }>();
  const initialDraft = typeof rawParams.draft === 'string' ? rawParams.draft.slice(0, 1200) : '';

  const [input, setInput] = useState(initialDraft);
  const [messages, setMessages] = useState<Message[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  // null = pas encore chargé ; false = à demander ; true = consentement donné.
  const [aiConsent, setAiConsent] = useState<boolean | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [showChips, setShowChips] = useState(true);
  // Idées de questions repliées par défaut : l'écran reste lisible, on les
  // ouvre d'un geste.
  const [chipsExpanded, setChipsExpanded] = useState(false);
  const [isFicheDownloading, setIsFicheDownloading] = useState(false);
  const [activeChipCat, setActiveChipCat] = useState(0);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
  // Messages dont elle a demandé à voir les centres proches.
  const [revealedLocations, setRevealedLocations] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [pendingBotSpeechId, setPendingBotSpeechId] = useState<string | null>(null);
  // Mode appel : conversation mains libres façon téléphone (parler/écouter en
  // boucle), distincte du simple mode oral qui ne fait que lire les réponses.
  const [callModeActive, setCallModeActive] = useState(false);
  // ?appel=1 (bouton micro de l'accueil simplifié) : ouvre le mode appel, mais
  // seulement une fois l'accord pour l'assistant confirmé (aiConsent === true),
  // jamais avant ni à la place de la fenêtre d'information.
  const pendingCallRef = useRef(rawParams.appel === '1');

  const messagesEndRef = useRef<ScrollView | null>(null);
  const messagesRef = useRef<Message[]>([]);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // refineOnce : une réponse a déjà été donnée ; la suivante précise puis conclut.
  const symptomFlowRef = useRef<{
    flow: SymptomFlow;
    answers: (string | null)[];
    refineOnce?: boolean;
  } | null>(null);
  // Flux en cours et nouveau message conservés le temps que l'utilisatrice choisisse.
  const pendingSwitchRef = useRef<{
    newFlow: SymptomFlow;
    sourceText: string;
    saved: { flow: SymptomFlow; answers: (string | null)[] };
  } | null>(null);
  const pendingTopicRef = useRef<string | null>(null);
  // Mode fiche : les messages qui ne sont ni un symptôme ni une clôture sont
  // ajoutés à la fiche. ficheFlowResumeRef relance le mode après un
  // questionnaire de symptôme démarré pendant l'écoute.
  const ficheFlowRef = useRef<boolean>(false);
  const ficheFlowResumeRef = useRef<boolean>(false);
  const getFirstName = useCallback(() => {
    const fullName = userProfile.name?.trim();
    if (!fullName) {
      return '';
    }
    return fullName.split(' ')[0] ?? '';
  }, [userProfile.name]);

  const buildWelcomeText = useCallback(() => {
    const firstName = getFirstName();
    const stage = inferLifeStage(personalization, lifeSituation, selectedGoals);
    const sensitiveWelcomeLines = getSensitiveChatSupportLines(
      sensitiveOrientation,
      wo ? 'wo' : 'fr',
      'welcome'
    );
    const privacyHint =
      discreteMode || personalization.privacyLevel === 'high' || personalization.privacyLevel === 'very-high'
        ? wo
          ? 'Soo bëggee, mën nga wax ci sutura, ak lu néew ci leeral.'
          : 'Si tu veux, tu peux parler de façon très discrète et avec peu de détails.'
        : wo
          ? 'Lépp ci sutura la fii.'
          : 'Tout est confidentiel ici.';
    const stageHint = (() => {
      if (wo) {
        switch (stage) {
          case 'adolescent':
            return 'Men nga laaj ci sa cycle, changements yu yaram walla laaj yu bees.';
          case 'contraception':
            return 'Men nga laaj ci contraception, effets secondaires walla ban methode moo gën ci yaw.';
          case 'pregnancy':
            return 'Men nga laaj ci gatt, suivi, lekk ak signes yu war a tax nga seet tabax.';
          case 'postpartum':
            return 'Men nga laaj ci gannaaw doom, allaitement, fatigue walla soppi humeur.';
          case 'menopause':
            return 'Men nga laaj ci menopause, bouffees de chaleur, nelaw walla bien-etre.';
          default:
            return 'Men nga wax sa symptomes, laaj ci sa cycle, wala yonni ma nataal ngir ma gena xam.';
        }
      }

      switch (stage) {
        case 'adolescent':
          return 'Tu peux me parler de ton cycle, des changements de ton corps ou de questions intimes en toute sécurité.';
        case 'contraception':
          return 'Tu peux me demander un comparatif des méthodes, des effets secondaires ou une aide pour faire un choix.';
        case 'pregnancy':
          return 'Tu peux me parler de grossesse, de suivi, d\'alimentation ou de signes qui doivent faire consulter.';
        case 'postpartum':
          return "Tu peux me parler du post-partum, de l'allaitement, de la fatigue ou des changements d'humeur.";
        case 'menopause':
          return 'Tu peux me parler de ménopause, de bouffées de chaleur, du sommeil ou du confort intime.';
        default:
          return "Tu peux me décrire tes symptômes, poser une question, ou m'envoyer une photo pour m'aider à comprendre.";
      }
    })();

    if (wo) {
      const greeting = firstName
        ? `Salaam aleikum ${firstName}! Man la sa assistante SaxalWér.`
        : 'Salaam aleikum! Man la sa assistante SaxalWér.';
      return buildAdaptiveText(
        {
          text: [greeting, stageHint, privacyHint, ...sensitiveWelcomeLines].join('\n\n'),
          topic: 'welcome',
        },
        personalization,
        sensitiveOrientation,
        wo
      );
    }
    const greeting = firstName
      ? `Bonjour ${firstName} ! Je suis ton assistante SaxalWér.`
      : 'Bonjour ! Je suis ton assistante SaxalWér.';
    return buildAdaptiveText(
      {
        text: [greeting, stageHint, privacyHint, ...sensitiveWelcomeLines].join('\n\n'),
        topic: 'welcome',
      },
      personalization,
      sensitiveOrientation,
      wo
    );
  }, [
    discreteMode,
    getFirstName,
    lifeSituation,
    personalization,
    selectedGoals,
    sensitiveOrientation,
    wo,
  ]);

  // Restaure la conversation enregistrée avant d'afficher le message de bienvenue.
  useEffect(() => {
    let cancelled = false;
    secureStorage
      .getJSON<Message[]>(CHAT_HISTORY_KEY)
      .then((stored) => {
        if (cancelled) return;
        if (stored && stored.length > 0) {
          setMessages(stored);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setHistoryLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Chargement du consentement IA : tant qu'il n'est pas donné, une notice
  // bloquante est affichée avant de pouvoir écrire à l'assistante.
  useEffect(() => {
    let cancelled = false;
    getConsentState()
      .then((snapshot) => {
        if (!cancelled) setAiConsent(snapshot.chatbot);
      })
      .catch(() => {
        if (!cancelled) setAiConsent(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const acceptAiConsent = useCallback(() => {
    setAiConsent(true);
    setChatbotConsent(true).catch(() => undefined);
  }, []);

  // Une session = une visite de l'écran, une fois l'accord chatbot donné.
  const chatSessionIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (aiConsent === true && pendingCallRef.current) {
      pendingCallRef.current = false;
      setCallModeActive(true);
    }
    if (aiConsent !== true || chatSessionIdRef.current) return;
    chatSessionIdRef.current = newInstanceId();
    trackEvent(
      'chat_session_started',
      { chatbot_version: CHATBOT_VERSION, remote_available: chatAssistantHasRemoteApi },
      { instanceId: chatSessionIdRef.current }
    );
  }, [aiConsent]);

  // Efface l'historique stocké sur l'appareil et l'état en cours.
  const clearConversation = useCallback(async () => {
    const ok = await confirmAction({
      title: wo ? 'Far waxtaan wi' : 'Effacer la conversation',
      message: wo
        ? 'Waxtaan wi yépp dinañu ko far ba fàww ci telefon bii. Ndax nu wéy ?'
        : 'Toute la conversation sera définitivement supprimée de cet appareil. Continuer ?',
      confirmLabel: wo ? 'Far' : 'Effacer',
      cancelLabel: wo ? 'Neenal' : 'Annuler',
      destructive: true,
    });
    if (!ok) {
      return;
    }
    symptomFlowRef.current = null;
    pendingSwitchRef.current = null;
    pendingTopicRef.current = null;
    await secureStorage.removeItem(CHAT_HISTORY_KEY).catch(() => undefined);
    setMessages([
      {
        id: 'welcome',
        role: 'bot',
        text: buildWelcomeText(),
        followUpOptions: getAdaptiveFollowUpOptions('welcome', personalization, lifeStage, sensitiveOrientation),
      },
    ]);
  }, [wo, buildWelcomeText, personalization, lifeStage, sensitiveOrientation]);

  useEffect(() => {
    if (historyLoaded && messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          role: 'bot',
          text: buildWelcomeText(),
          followUpOptions: getAdaptiveFollowUpOptions(
            'welcome',
            personalization,
            lifeStage,
            sensitiveOrientation
          ),
        },
      ]);
    }
  }, [buildWelcomeText, historyLoaded, lifeStage, messages.length, personalization, sensitiveOrientation]);

  useEffect(() => {
    if (!historyLoaded) return;
    secureStorage
      .setJSON(CHAT_HISTORY_KEY, messages.slice(-CHAT_HISTORY_MAX_MESSAGES))
      .catch(() => undefined);
  }, [messages, historyLoaded]);

  useEffect(() => {
    if (activeChipCat >= chipCategories.length) {
      setActiveChipCat(0);
    }
  }, [activeChipCat, chipCategories.length]);

  useEffect(() => {
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollToEnd({ animated: true });
    });
  }, [messages, isTyping]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    return () => {
      stopSpeech();
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      if (recordingRef.current) {
        void recordingRef.current.stopAndUnloadAsync().catch(() => undefined);
      }
    };
  }, []);

  const findRelevantArticles = useCallback((text: string): Article[] => {
    const rankedIds = scoreArticleRelevance(text);
    return rankedIds
      .map((id) => ARTICLES.find((article) => article.id === id))
      .filter((article): article is Article => Boolean(article))
      .slice(0, 3);
  }, []);

  const isSevere = useCallback((answers: string[], flow: SymptomFlow) => {
    return flow.severePattern.test(answers.join(' '));
  }, []);

  // Pathologie de référence de la rubrique, ou sa version grave (5 paliers,
  // data/pathologyTriggers.ts).
  const getMatchedPathology = useCallback((flow: SymptomFlow, severe: boolean) => {
    const pathologyId = severe ? flow.severePathologyId : flow.pathologyId;
    return PATHOLOGY_TRIGGERS.find((item) => item.id === pathologyId) ?? null;
  }, []);

  // Ne redemande pas ce que le profil sait avec certitude (ex. grossesse) ;
  // le texte injecté cite le profil comme source. Pas de préremplissage par
  // tranche d'âge : trop large, et la question ménopause porte aussi sur
  // l'ancienneté des symptômes.
  const getProfilePrefill = useCallback(
    (flow: SymptomFlow): (string | null)[] => {
      const base = flow.questionsFr.map(() => null as string | null);
      if (flow.id === 'nausees') {
        const pregnant =
          lifeSituation === 'pregnant' ||
          (userProfile.pregnancyStatus ?? '').toLowerCase().includes('enceinte');
        if (pregnant) {
          base[0] = wo ? 'Maa ngi ëmb (ci sama profil)' : "Je suis enceinte (d'après mon profil)";
        }
      }
      return base;
    },
    [lifeSituation, userProfile.pregnancyStatus, wo]
  );

  // Expliquer avant d'orienter : causes possibles, symptômes fréquents, signaux d'alerte.
  const buildExplanationText = useCallback(
    (pathology: ReturnType<typeof getMatchedPathology>, tier: UrgencyLevel, isWo: boolean) => {
      if (!pathology) {
        return isWo
          ? 'Ci li nga wax, bu baax nga waxtaan ak ab liggéeykatu wér-gu-yaram.'
          : "D'après ce que tu me décris, il serait utile d'en parler à une professionnelle de santé.";
      }

      const urgent = tier === 'urgence' || tier === 'prioritaire';

      const closing = isWo
        ? urgent
          ? 'Su màndarga yi wéyee walla ñu gën a metti, bul xaar, seetil ab liggéeykatu wér-gu-yaram.'
          : tier === 'consultation'
            ? 'Bu baax nga waxtaan ak ab liggéeykatu wér-gu-yaram ngir am leeral ci sa mbir.'
            : 'Su màndarga yi wéyee walla ñu gën a metti, seetil ab liggéeykatu wér-gu-yaram.'
        : urgent
          ? 'Vu ce que tu décris, mieux vaut consulter rapidement une professionnelle de santé.'
          : tier === 'consultation'
            ? "Il serait rassurant d'en parler à une professionnelle de santé pour un avis adapté à ta situation."
            : "Si les symptômes persistent ou s'aggravent, n'hésite pas à consulter une professionnelle.";

      return isWo
        ? `Li nga wax, mel na ni ${pathology.nameWo}.\n\nMàndarga yi ñu gën a gis : ${pathology.mainSymptomsWo}.\n\n${closing}\n\nLi war a tax nga teey : ${pathology.alertSignalsWo}.\n\nXibaar ngir xamle la, du wuutu diagnostic bu doktoor.`
        : `Ce que tu décris ressemble à ${pathology.name.toLowerCase()}.\n\nSymptômes fréquents : ${pathology.mainSymptoms}.\n\n${closing}\n\nCe qu'il faut surveiller : ${pathology.alertSignals}.\n\nInformation éducative, ne remplace pas un diagnostic médical.`;
    },
    []
  );

  const stopTTS = useCallback(() => {
    stopSpeech();
    setPlayingMsgId(null);
  }, []);

  const speakMessage = useCallback(
    (message: Message) => {
      if (playingMsgId === message.id) {
        stopTTS();
        return;
      }

      stopTTS();
      setPlayingMsgId(message.id);
      // Langue du message si connue, sinon réglage de l'application.
      const messageWo = message.lang ? message.lang === 'wo' : wo;
      speakFluent(message.text, {
        wo: messageWo,
        rate: 0.9,
        onDone: () => setPlayingMsgId(null),
        onStopped: () => setPlayingMsgId(null),
        onError: () => setPlayingMsgId(null),
      });
    },
    [playingMsgId, stopTTS, wo]
  );

  useEffect(() => {
    if ((!oralMode && !callModeActive) || !pendingBotSpeechId) {
      return;
    }
    const message = messages.find((item) => item.id === pendingBotSpeechId);
    if (message && message.role === 'bot' && !message.audioUri) {
      speakMessage(message);
    }
    setPendingBotSpeechId(null);
  }, [messages, oralMode, callModeActive, pendingBotSpeechId, speakMessage]);

  const generateLocalResponse = useCallback(
    (userText: string, imageUri?: string, overrideWo: boolean = wo): Message => {
      // Masque volontairement le `wo` du composant : toute la fonction répond
      // dans la langue détectée du message.
      const wo = overrideWo;
      const adaptText = (
        text: string,
        options?: Omit<AdaptiveResponseOptions, 'text'>
      ) =>
        buildAdaptiveText(
          { text, ...options },
          personalization,
          sensitiveOrientation,
          wo
        );

      const resolvedLocationTags = (tags: string[] | null | undefined) =>
        getSensitiveLocationTags(sensitiveOrientation, tags ?? []);

      // Sécurité clinique en priorité absolue : idées suicidaires et violences
      // basées sur le genre passent avant tout (urgence, questionnaire, sujet
      // en cours) et ne partent jamais vers l'assistante distante.
      const crisis = detectCrisisIntent(userText);
      if (crisis === 'violence' && hasUrgentSignal(userText)) {
        // Urgence médicale ET violences : l'orientation médicale passe
        // d'abord, avec une ligne de soutien (AI-07).
        symptomFlowRef.current = null;
        pendingSwitchRef.current = null;
        pendingTopicRef.current = null;
        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(
            `${
              wo
                ? 'Li ngay wax dafay wone ne dafa wara jëfandikoo jàppale bu gaaw. Demal léegi ci urgences yi gën a jege walla woo SAMU 1515.'
                : 'Ce que tu décris demande une aide médicale rapide. Va maintenant aux urgences les plus proches ou appelle le SAMU au 1515.'
            }\n\n${wo ? VIOLENCE_SUPPORT_LINE.wo : VIOLENCE_SUPPORT_LINE.fr}`,
            { topic: 'orientation', severity: 'urgence', skipPreamble: true }
          ),
          referToProfessional: true,
          urgencyLevel: 'urgence',
          showLocation: true,
          locationTags: resolvedLocationTags(['Urgences', 'Gynecologie']),
          localOnly: true,
        };
      }
      if (crisis) {
        symptomFlowRef.current = null;
        pendingSwitchRef.current = null;
        pendingTopicRef.current = null;
        return {
          localOnly: true,
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(wo ? CRISIS_MESSAGES[crisis].wo : CRISIS_MESSAGES[crisis].fr, {
            topic: 'orientation',
            severity: 'urgence',
            // Message de crise déjà rédigé et complet : aucun préambule ajouté.
            skipPreamble: true,
          }),
          referToProfessional: true,
          urgencyLevel: 'urgence',
          showLocation: true,
          locationTags: resolvedLocationTags(
            crisis === 'violence' ? ['Urgences', 'Gynecologie'] : ['Urgences']
          ),
          followUpOptions: [
            // Escalade humaine vers le réseau bajenu gox.
            { fr: 'Être mise en lien avec une bajenu gox', wo: 'Bëgg naa jokkoo ak ab Bajenu Gox', route: '/bajenu-gox' },
            { fr: 'Trouver un lieu où je peux être aidée', wo: 'Wut fu ñu ma man a dimbalee' },
            { fr: 'Rester et en parler', wo: 'Des fi te waxtaan' },
          ],
        };
      }

      if (hasUrgentSignal(userText)) {
        // L'escalade interrompt le questionnaire en cours.
        symptomFlowRef.current = null;
        pendingSwitchRef.current = null;
        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(
            wo
              ? 'Li nga wax mën na soxla ndimbal ci wàllu paj bu gaaw. Mënuma def diagnostic, waaye li gën a am solo mooy nga gaaw a seeti ab liggéeykatu wér-gu-yaram walla urgences.'
              : "Ce que tu décris peut demander une aide médicale rapide. Je ne peux pas poser de diagnostic, mais le plus important est de consulter rapidement un professionnel de santé ou un service d'urgence.",
            { topic: 'orientation', severity: 'urgence' }
          ),
          referToProfessional: true,
          urgencyLevel: 'urgence',
          showLocation: true,
          locationTags: resolvedLocationTags(
            detectLocationTags(userText) ?? ['Urgences', 'Gynecologie']
          ),
          followUpOptions: getAdaptiveFollowUpOptions(
            'orientation',
            personalization,
            lifeStage,
            sensitiveOrientation
          ),
        };
      }

      // Fiche de consultation : après la sécurité clinique, et suspendue pendant
      // un questionnaire de symptôme (relancée par finalizeSymptomFlowWithFicheResume).
      const buildFicheRecapText = (): string => {
        const totalSymptoms = declaredSymptoms.length;
        const totalQuestions = savedQuestions.length;
        const symptomLabels = declaredSymptoms.slice(0, 5).map((symptom) => symptom.label);
        const parts: string[] = [];
        if (totalSymptoms === 0 && totalQuestions === 0) {
          parts.push(wo ? 'Sa fiche amagul dara léegi.' : 'Ta fiche est encore vide.');
        } else {
          parts.push(
            wo
              ? `Sa fiche am na ${totalSymptoms} màndarga ak ${totalQuestions} laaj/sik.`
              : `Ta fiche contient ${totalSymptoms} symptôme(s) et ${totalQuestions} question(s)/doute(s).`
          );
          if (symptomLabels.length > 0) {
            parts.push(`${wo ? 'Symptômes' : 'Symptômes'} : ${symptomLabels.join(', ')}.`);
          }
        }
        parts.push(
          wo
            ? 'Mën nga ci yokk beneen màndarga walla laaj, walla nga yebbi (télécharger) sa fiche léegi.'
            : 'Tu peux encore ajouter un symptôme ou une question, ou télécharger ta fiche maintenant.'
        );
        return parts.join(' ');
      };

      if (FICHE_REQUEST_PATTERN.test(userText) && !ficheFlowRef.current && !symptomFlowRef.current) {
        const totalSymptoms = declaredSymptoms.length;
        const totalQuestions = savedQuestions.length;
        if (totalSymptoms === 0 && totalQuestions === 0) {
          ficheFlowRef.current = true;
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(
              wo
                ? 'Waaw, dinaa la dimbali nga waajal sa fiche. Wax ma laaj yi ak sik yi nga bëgg a laaj doktoor bi, walla nga wax say màndarga benn-benn : dinaa la laaj ay laaj ngir leeral bépp benn. Boo noppee, wax « terminé ».'
                : "Bien sûr, je peux t'aider à préparer ta fiche. Dis-moi tes questions ou doutes à poser au médecin, ou décris tes symptômes un par un — je te poserai quelques questions pour préciser chacun. Quand tu as terminé, dis « terminé »."
            ),
          };
        }
        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(buildFicheRecapText()),
          consultationFiche: { symptomsCount: totalSymptoms, questionsCount: totalQuestions },
          followUpOptions: [
            { fr: 'Ajouter un symptôme ou une question', wo: 'Yokk ab màndarga walla ab laaj' },
          ],
        };
      }

      if (ficheFlowRef.current && !symptomFlowRef.current) {
        if (FICHE_DONE_PATTERN.test(userText)) {
          ficheFlowRef.current = false;
          const totalSymptoms = declaredSymptoms.length;
          const totalQuestions = savedQuestions.length;
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(buildFicheRecapText()),
            consultationFiche:
              totalSymptoms > 0 || totalQuestions > 0
                ? { symptomsCount: totalSymptoms, questionsCount: totalQuestions }
                : undefined,
          };
        }
        if (matchSymptomFlow(userText)) {
          // Symptôme précis : questionnaire habituel, puis reprise du mode fiche.
          ficheFlowRef.current = false;
          ficheFlowResumeRef.current = true;
        } else {
          void addQuestion(userText.trim(), FICHE_QUESTION_TOPIC);
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(
              wo
                ? 'Bind naa ko ci sa fiche. Ndax am nga beneen laaj walla sik bu nga bëgg a yokk ? Wax ma ko, walla wax « terminé » boo noppee.'
                : 'Noté pour ta fiche. As-tu une autre question ou un doute à ajouter ? Dis-le-moi, ou dis « terminé » quand tu as fini.',
              { topic: 'symptom' }
            ),
            followUpOptions: [{ fr: 'Terminé, prépare ma fiche', wo: 'Noppi naa, waajal sama fiche' }],
          };
        }
      }

      const sensitiveIntent = detectSensitiveChatIntent(userText);
      if (sensitiveIntent) {
        if (sensitiveIntent === 'neutral-words') {
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(
              wo
                ? 'Baax na. Mën nga jëfandikoo ay baat yu yomb te leer. Misaal : « am naa jafe-jafe », « dama am metit ci suuf », « yaram wi neexul », walla « am naa sik ». Dinaa la topp, du ma la àtte.'
                : "Très bien. Tu peux utiliser des mots simples et neutres. Par exemple : \"j'ai une gêne\", \"j'ai mal en bas\", \"je ne me sens pas bien\", ou \"j'ai un doute\". Je te suivrai sans jugement.",
              { topic: 'symptom' }
            ),
            followUpOptions: getAdaptiveFollowUpOptions(
              'symptom',
              personalization,
              lifeStage,
              sensitiveOrientation
            ),
          };
        }

        if (sensitiveIntent === 'prepare-consultation') {
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(
              wo
                ? 'Mën nga tàmbalee ci baat yu gàtt yii : « Salam aleykoum, soxla naa ab digal ci ab mbir bu nëbbu. Am naa [màndarga] lu ko dale ci [diir]. » Soo bëggee, mën naa la dimbali nga soppi ko ci say baat.'
                : "Tu peux partir de cette phrase courte : \"Bonjour, j'ai besoin d'un conseil pour un souci intime. J'ai [symptôme] depuis [durée].\" Si tu veux, je peux t'aider à la reformuler avec tes mots.",
              { topic: 'orientation' }
            ),
            followUpOptions: getAdaptiveFollowUpOptions(
              'orientation',
              personalization,
              lifeStage,
              sensitiveOrientation
            ),
          };
        }

        if (sensitiveIntent === 'decision-support') {
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(
              wo
                ? 'Man nañoo leeral ànd li nga man a dogal sa bopp, li nga man a laaj ab liggéeykatu wér-gu-yaram, ak naka nga man a tàmbalee waxtaan bi te bañ a wax lépp benn yoon.'
                : "On peut clarifier ensemble ce qui dépend de toi, ce que tu peux demander à un soignant, et comment ouvrir la discussion sans tout dire d'un coup.",
              { topic: 'orientation' }
            ),
            followUpOptions: getAdaptiveFollowUpOptions(
              'orientation',
              personalization,
              lifeStage,
              sensitiveOrientation
            ),
          };
        }

        if (sensitiveIntent === 'step-by-step') {
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(
              wo
                ? 'Baax na. Nu def ko ndànk-ndànk : 1. Lan moo la gën a sonal léegi ? 2. Kañ la tàmbali ? 3. Ndax mën nga koo muñ walla dafa metti lool ?'
                : "D'accord. On va faire simple, pas à pas : 1. Qu'est-ce qui te gêne le plus en ce moment ? 2. Depuis quand ? 3. Est-ce supportable ou très intense ?",
              { topic: 'symptom' }
            ),
            followUpOptions: getAdaptiveFollowUpOptions(
              'symptom',
              personalization,
              lifeStage,
              sensitiveOrientation
            ),
          };
        }

        const locationIntentTags =
          sensitiveIntent === 'accessible-location'
            ? ['Planning familial']
            : sensitiveIntent === 'nearby-location'
              ? ['Consultations']
              : ['Conseils', 'Planning familial'];

        const locationIntentText =
          sensitiveIntent === 'accessible-location'
            ? wo
              ? 'Maa ngi lay njëkk a won ay pexe yu gën a yomb a jot, yu ñuy njëkk a seeti :'
              : 'Je te montre d abord des options souvent plus accessibles ou de premier recours :'
            : sensitiveIntent === 'nearby-location'
              ? wo
                ? 'Maa ngi lay njëkk a won bérab yu gën a jege, ngir wàññi yoon wi :'
                : 'Je te montre d abord des lieux plus proches pour limiter le deplacement :'
              : wo
                ? 'Maa ngi lay njëkk a won bérab yu gën a nëbbu te jëm ci digal :'
                : 'Je te montre d abord des lieux plus discrets et orientes conseil :';

        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(locationIntentText, { topic: 'orientation' }),
          showLocation: true,
          locationRequested: true,
          locationTags: resolvedLocationTags(locationIntentTags),
          followUpOptions: getAdaptiveFollowUpOptions(
            'orientation',
            personalization,
            lifeStage,
            sensitiveOrientation
          ),
        };
      }

      // Message final (explication + orientation) une fois toutes les questions couvertes.
      const finalizeSymptomFlow = (flow: SymptomFlow, answers: (string | null)[]): Message => {
        // Enregistré pour la fiche de consultation, quelle que soit l'issue.
        const questionsForCapture = wo ? flow.questionsWo : flow.questionsFr;
        void addDeclaredSymptom({
          flowId: flow.id,
          label: wo ? flow.labelWo : flow.labelFr,
          qa: questionsForCapture.map((question, index) => ({ question, answer: answers[index] ?? '' })),
        });

        // Synthèse dédiée : la formule générique évoquerait l'infertilité à tort.
        if (flow.id === 'conception') {
          const reply = buildConceptionReply(answers, wo);
          const conceptionArticles = ARTICLES.filter((article) => reply.articleIds.includes(article.id)).slice(0, 2);
          if (reply.referToProfessional) {
            return {
              id: `bot-${Date.now()}`,
              role: 'bot',
              text: adaptText(
                `${reply.text}\n\n${wo ? 'Mën naa la won ab bérébu faju bu la jege :' : 'Je peux te localiser un centre de santé près de toi :'}`,
                { topic: 'orientation' }
              ),
              showLocation: true,
              locationTags: resolvedLocationTags(reply.locationTags ?? ['Gynecologie']),
              articles: conceptionArticles,
              referToProfessional: true,
              urgencyLevel: reply.severity,
            };
          }
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(reply.text, { topic: 'symptom' }),
            articles: conceptionArticles,
            urgencyLevel: reply.severity,
            followUpOptions: getAdaptiveFollowUpOptions('symptom', personalization, lifeStage, sensitiveOrientation),
          };
        }

        const completeAnswers = answers.filter((answer): answer is string => answer !== null);
        const severe = isSevere(completeAnswers, flow);
        const matchedPathology = getMatchedPathology(flow, severe);
        const urgencyLevel = flowUrgency(
          matchedPathology,
          Boolean(flow.redFlagPattern?.test(completeAnswers.join(' ')))
        );
        const explanation = buildExplanationText(matchedPathology, urgencyLevel, wo);
        const articles = ARTICLES.filter((article) => flow.articleIds.includes(article.id)).slice(0, 2);

        if (urgencyLevel === 'urgence' || urgencyLevel === 'prioritaire' || urgencyLevel === 'consultation') {
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(
              `${explanation}\n\n${
                wo ? 'Mën naa la won ab bérébu faju bu la jege :' : 'Je peux te localiser un centre de santé près de toi :'
              }`,
              { topic: 'orientation', severity: urgencyLevel === 'consultation' ? undefined : urgencyLevel }
            ),
            showLocation: true,
            locationTags: resolvedLocationTags(flow.locationTags),
            articles,
            referToProfessional: true,
            urgencyLevel,
          };
        }

        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(explanation, { topic: 'symptom' }),
          articles,
          urgencyLevel,
          followUpOptions: getAdaptiveFollowUpOptions(
            'symptom',
            personalization,
            lifeStage,
            sensitiveOrientation
          ),
        };
      };

      // Relance le mode fiche après la synthèse si le symptôme a été décrit pendant ce mode.
      const finalizeSymptomFlowWithFicheResume = (flow: SymptomFlow, answers: (string | null)[]): Message => {
        const message = finalizeSymptomFlow(flow, answers);
        if (!ficheFlowResumeRef.current) {
          return message;
        }
        ficheFlowResumeRef.current = false;
        ficheFlowRef.current = true;
        const invite = wo
          ? 'Ndax am nga beneen màndarga walla laaj/sik ngir sa fiche ? Wax ma ko, walla wax « terminé » ngir ma waajal sa fiche.'
          : 'As-tu un autre symptôme ou une autre question/doute pour ta fiche ? Dis-le-moi, ou dis « terminé » pour que je prépare ta fiche.';
        return { ...message, text: `${message.text}\n\n${invite}` };
      };

      // Pose une question du questionnaire, avec ses puces de réponse rapide
      // le cas échéant (index-aligné sur flow.quickReplies).
      const askFlowQuestion = (flow: SymptomFlow, pendingIndex: number, introFr: string, introWo: string): Message => ({
        id: `bot-${Date.now()}`,
        role: 'bot',
        text: adaptText(wo ? introWo : introFr, { topic: 'symptom' }),
        followUpOptions: flow.quickReplies?.[pendingIndex] ?? undefined,
      });

      // 0. Résolution d'un choix de changement de sujet proposé au tour
      // précédent (« Parler de la fièvre maintenant » / « Continuer sur... »).
      if (pendingSwitchRef.current) {
        const { newFlow, sourceText, saved } = pendingSwitchRef.current;
        pendingSwitchRef.current = null;
        const switchLabel = (wo ? newFlow.labelWo : newFlow.labelFr).toLowerCase();
        const wantsSwitch =
          userText.toLowerCase().includes(switchLabel) || /\b(oui|nouveau|changer|switch|waaw|jëm)\b/i.test(userText);

        if (wantsSwitch) {
          const initialAnswers = applyDetectors(newFlow, sourceText, getProfilePrefill(newFlow));
          const pendingIndex = nextPendingQuestionIndex(initialAnswers);
          if (pendingIndex === -1) {
            return finalizeSymptomFlowWithFicheResume(newFlow, initialAnswers);
          }
          symptomFlowRef.current = { flow: newFlow, answers: initialAnswers };
          return askFlowQuestion(
            newFlow,
            pendingIndex,
            `D'accord, parlons plutôt de ${newFlow.labelFr}.\n\n${newFlow.questionsFr[pendingIndex]}`,
            `Baax na, wax nanu ci ${newFlow.labelWo}.\n\n${newFlow.questionsWo[pendingIndex]}`
          );
        }

        symptomFlowRef.current = saved;
        const resumeIndex = nextPendingQuestionIndex(saved.answers);
        return askFlowQuestion(
          saved.flow,
          resumeIndex,
          `D'accord, on continue. ${saved.flow.questionsFr[resumeIndex]}`,
          `Baax na, dañuy sax. ${saved.flow.questionsWo[resumeIndex]}`
        );
      }

      if (symptomFlowRef.current) {
        const { flow, answers, refineOnce } = symptomFlowRef.current;

        // 1. Sortie volontaire du questionnaire (« stop », « non merci »...).
        if (FLOW_CANCEL_PATTERN.test(userText)) {
          symptomFlowRef.current = null;
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(
              wo
                ? 'Baax na, dinaa bàyyi laaj yooyu. Wax ma li la jaaxal, ci say baat.'
                : "D'accord, j'arrête ces questions. Dis-moi ce qui te préoccupe, avec tes mots.",
              { topic: 'symptom' }
            ),
          };
        }

        // 2. Changement de sujet en plein questionnaire : la réponse ne
        // couvre pas la question en attente mais évoque un AUTRE symptôme.
        const switchFlow = detectTopicSwitch(flow, answers, userText);
        if (switchFlow) {
          pendingSwitchRef.current = { newFlow: switchFlow, sourceText: userText, saved: { flow, answers } };
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(
              wo
                ? `Mel na ni yaa ngi wax itam ci ${switchFlow.labelWo}. Ndax bëgg nga nu wax ci léegi, walla nu jeexal ${flow.labelWo} ?`
                : `On dirait que tu évoques aussi ${switchFlow.labelFr}. Tu préfères qu'on en parle maintenant, ou qu'on termine sur ${flow.labelFr} ?`,
              { topic: 'symptom' }
            ),
            followUpOptions: [
              { fr: `Parler de ${switchFlow.labelFr} maintenant`, wo: `Wax ci ${switchFlow.labelWo} léegi` },
              { fr: `Continuer sur ${flow.labelFr}`, wo: `Wéy ci ${flow.labelWo}` },
            ],
          };
        }

        // 3. Continuation normale.
        const updatedAnswers = advanceSymptomFlow(flow, answers, userText);
        const pendingIndex = nextPendingQuestionIndex(updatedAnswers);

        // Affinage unique : la réponse précise puis on conclut.
        if (pendingIndex !== -1 && !refineOnce) {
          symptomFlowRef.current = { flow, answers: updatedAnswers };
          return askFlowQuestion(
            flow,
            pendingIndex,
            `Merci pour ta réponse. ${flow.questionsFr[pendingIndex]}`,
            `Jerejef ci sa tontu. ${flow.questionsWo[pendingIndex]}`
          );
        }

        symptomFlowRef.current = null;
        return finalizeSymptomFlowWithFicheResume(flow, updatedAnswers);
      }

      if (DIRECT_LOCATION_REQUEST.test(userText)) {
        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(
            wo
              ? 'Lii mooy bérébi faju yi la gën a jege ci Senegaal :'
              : 'Voici les centres de santé les plus proches de toi au Sénégal :',
            { topic: 'orientation' }
          ),
          showLocation: true,
          locationTags: resolvedLocationTags(['Gynecologie']),
        };
      }

      if (pendingTopicRef.current) {
        const topic = pendingTopicRef.current;
        const followUp = FOLLOW_UPS[topic];
        pendingTopicRef.current = null;

        if (followUp) {
          const lower = userText.toLowerCase();
          const match = followUp.options.find(
            (option) => option.fr.toLowerCase() === lower || option.wo.toLowerCase() === lower
          );
          if (match) {
            const articles = findRelevantArticles(match.refineKeywords.join(' '));
            if (articles.length > 0) {
              // BRIEF_RESPONSES ne couvre que les articles 1 à 13 : sinon, description de l'article.
              const brief = BRIEF_RESPONSES[articles[0].id];
              const briefText = wo
                ? (brief?.wo ?? articles[0].descriptionWo)
                : (brief?.fr ?? articles[0].description);
              return {
                id: `bot-${Date.now()}`,
                role: 'bot',
                text: adaptText(
                  wo
                    ? `Lii la la man a wax :\n\n${briefText}\n\nLii mooy article bi la gën a jariñ :`
                    : `Voici ce que je peux te dire :\n\n${briefText}\n\nVoici l'article le plus pertinent pour toi :`,
                  { topic: 'orientation' }
                ),
                articles: articles.slice(0, 1),
                followUpOptions: getAdaptiveFollowUpOptions(
                  'orientation',
                  personalization,
                  lifeStage,
                  sensitiveOrientation
                ),
              };
            }
          }
        }
      }

      const matchedFlow = matchSymptomFlow(userText);
      if (matchedFlow) {
        const initialAnswers = applyDetectors(matchedFlow, userText, getProfilePrefill(matchedFlow));
        const pendingIndex = nextPendingQuestionIndex(initialAnswers);

        // Le tout premier message couvrait déjà tout ce que le questionnaire
        // aurait demandé (lieu, durée, intensité...) : on conclut directement.
        if (pendingIndex === -1) {
          symptomFlowRef.current = null;
          return finalizeSymptomFlowWithFicheResume(matchedFlow, initialAnswers);
        }

        // Un signal de gravité est déjà présent dès le premier message : pas
        // de temporisation, on donne tout de suite la synthèse d'orientation.
        if (matchedFlow.severePattern.test(userText)) {
          symptomFlowRef.current = null;
          return finalizeSymptomFlowWithFicheResume(matchedFlow, initialAnswers);
        }

        const questions = wo ? matchedFlow.questionsWo : matchedFlow.questionsFr;
        const refineLead = wo ? 'Ngir leeral, wax ma :' : 'Pour préciser, dis-moi :';

        // Réponse immédiate (amorce) puis une seule précision facultative.
        symptomFlowRef.current = { flow: matchedFlow, answers: initialAnswers, refineOnce: true };

        // Amorce dédiée (buildConceptionReply).
        if (matchedFlow.id === 'conception') {
          const reply = buildConceptionReply(initialAnswers, wo);
          const conceptionArticles = ARTICLES.filter((article) =>
            reply.articleIds.includes(article.id)
          ).slice(0, 2);
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(`${reply.text}\n\n${refineLead} ${questions[pendingIndex]}`, {
              topic: 'symptom',
            }),
            articles: conceptionArticles,
            urgencyLevel: reply.severity,
            followUpOptions: matchedFlow.quickReplies?.[pendingIndex] ?? undefined,
          };
        }

        const lead = wo
          ? matchedFlow.leadWo ??
            "Dégg naa la. Ci lu bari, li ngay yëg am na lu ko waral lu yomb — xool nanu ko ndank, te bul tiit."
          : matchedFlow.leadFr ??
            "Je comprends. Dans bien des cas, ce que tu ressens a une cause simple — regardons ça ensemble, sans t'alarmer.";

        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(`${lead}\n\n${refineLead} ${questions[pendingIndex]}`, { topic: 'symptom' }),
          followUpOptions:
            matchedFlow.quickReplies?.[pendingIndex] ??
            getAdaptiveFollowUpOptions('symptom', personalization, lifeStage, sensitiveOrientation),
        };
      }

      if (imageUri) {
        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(
            wo
              ? "Jërëjëf ci nataal bi. Gis naa ko.\n\nMënuma def diagnostic ci ab nataal. Waaye mën naa la jubbal.\n\nMën nga ma wax li ngay yëg ngir ma gën a jubbal la ?"
              : "Merci pour la photo. Je la prends en compte.\n\nJe ne suis pas en mesure de poser un diagnostic a partir d'une image. Mais je peux t'orienter.\n\nPeux-tu me decrire ce que tu ressens pour que je te guide mieux ?",
            { topic: 'orientation' }
          ),
          followUpOptions: getAdaptiveFollowUpOptions(
            'image',
            personalization,
            lifeStage,
            sensitiveOrientation
          ),
        };
      }

      const definition = findDefinition(userText);
      if (definition) {
        const articles = findRelevantArticles(userText);
        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(wo ? definition.wo : definition.fr, { topic: 'definition' }),
          articles: articles.length > 0 ? articles.slice(0, 2) : undefined,
          followUpOptions: getAdaptiveFollowUpOptions(
            'definition',
            personalization,
            lifeStage,
            sensitiveOrientation
          ),
        };
      }

      const broadTopic = detectBroadTopic(userText);
      if (broadTopic && FOLLOW_UPS[broadTopic]) {
        pendingTopicRef.current = broadTopic;
        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(wo ? FOLLOW_UPS[broadTopic].questionWo : FOLLOW_UPS[broadTopic].questionFr, {
            topic: 'orientation',
          }),
          followUpOptions: [
            ...FOLLOW_UPS[broadTopic].options.map((option) => ({
              fr: option.fr,
              wo: option.wo,
            })),
            ...getAdaptiveFollowUpOptions(
              'orientation',
              personalization,
              lifeStage,
              sensitiveOrientation
            ).slice(0, 1),
          ].slice(0, 4),
        };
      }

      const articles = findRelevantArticles(userText);
      const locationTags = detectLocationTags(userText);

      if (articles.length > 0) {
        // BRIEF_RESPONSES ne couvre que les articles 1 à 13 : sinon, description de l'article.
        const brief = BRIEF_RESPONSES[articles[0].id];
        const briefText = wo
          ? (brief?.wo ?? articles[0].descriptionWo)
          : (brief?.fr ?? articles[0].description);
        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(
            wo
              ? `Lii la la man a wax :\n\n${briefText}\n\nXoolal ${articles.length > 1 ? 'article yii' : 'article bii'}, mën na la dimbali :`
              : `Voici ce que je peux te dire :\n\n${briefText}\n\nVoici ${articles.length > 1 ? 'des articles qui pourraient' : 'un article qui pourrait'} t'aider :`,
            { topic: 'orientation' }
          ),
          articles,
          showLocation: !!locationTags,
          locationTags: locationTags
            ? resolvedLocationTags(locationTags)
            : undefined,
          followUpOptions: getAdaptiveFollowUpOptions(
            'orientation',
            personalization,
            lifeStage,
            sensitiveOrientation
          ),
        };
      }

      if (locationTags) {
        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(
            wo
              ? 'Dinaa la digal nga seeti ab liggéeykatu wér-gu-yaram. Mën nga gis ab bérébu faju bu la jege :'
              : 'Je te recommande de consulter un professionnel. Tu peux trouver un centre pres de toi :',
            { topic: 'orientation' }
          ),
          showLocation: true,
          locationTags: resolvedLocationTags(locationTags),
          followUpOptions: getAdaptiveFollowUpOptions(
            'orientation',
            personalization,
            lifeStage,
            sensitiveOrientation
          ),
        };
      }

      return {
        id: `bot-${Date.now()}`,
        role: 'bot',
        text: adaptText(
          wo
            ? "Ngir ma gën a dimbali la, mën nga :\n\n- Wax ma say màndarga\n- Laaj ma ci contraception, ëmb walla ménopause\n- Yónne ma ab nataal"
            : "Pour mieux t'aider, tu peux :\n\n- Me décrire tes symptômes\n- Me poser une question sur la contraception, la grossesse ou la ménopause\n- M'envoyer une photo",
          { topic: 'fallback' }
        ),
        followUpOptions: getAdaptiveFollowUpOptions(
          'fallback',
          personalization,
          lifeStage,
          sensitiveOrientation
        ),
      };
    },
    [
      addDeclaredSymptom,
      addQuestion,
      declaredSymptoms,
      findRelevantArticles,
      getProfilePrefill,
      isSevere,
      getMatchedPathology,
      buildExplanationText,
      lifeStage,
      personalization,
      savedQuestions,
      sensitiveOrientation,
      wo,
    ]
  );

  // Le prénom (accueil, réponses de politesse) ne part jamais vers le
  // fournisseur d'IA : il est remplacé par un jeton neutre dans l'historique.
  const neutralizeFirstName = useCallback(
    (text: string) => {
      const firstName = getFirstName();
      if (firstName.length < 2) return text;
      const escaped = firstName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return text.replace(
        new RegExp(`(^|[^A-Za-zÀ-ÖØ-öø-ÿ])${escaped}(?=$|[^A-Za-zÀ-ÖØ-öø-ÿ])`, 'gi'),
        '$1[prénom]'
      );
    },
    [getFirstName]
  );

  // Âge < 18 ans déclaré dans le message en cours ou un message précédent.
  const conversationDeclaresMinor = useCallback(
    (currentUserText: string) =>
      declaredMinorAge(currentUserText) ||
      messagesRef.current.some(
        (message) => message.role === 'user' && declaredMinorAge(message.text ?? '')
      ),
    []
  );

  // Âge déclaré < 18 ans dans la conversation : mode adolescente imposé à
  // l'assistante, quel que soit le profil (AI-08).
  const assistantLifeStage = useCallback(
    (currentUserText: string) =>
      conversationDeclaresMinor(currentUserText) ? ('adolescent' as const) : lifeStage,
    [conversationDeclaresMinor, lifeStage]
  );

  // Seule porte vers l'assistant distant : accord donné et pas de mineure
  // (profil 15-17 ans ou âge < 18 déclaré). Sinon, moteur local et fiches.
  const remoteAiAllowed = useCallback(
    (currentUserText: string) =>
      canUseRemoteAi({
        ageRange: profileAgeRange,
        declaredMinor: conversationDeclaresMinor(currentUserText),
        aiConsent,
      }),
    [aiConsent, conversationDeclaresMinor, profileAgeRange]
  );

  const buildRecentMessagesForAssistant = useCallback(
    (currentUserText: string, imageUri?: string) => {
      const recentMessages: { role: 'user' | 'assistant'; text: string }[] = messagesRef.current
        // L'accueil, construit localement, contient le prénom : jamais envoyé.
        .filter((message) => message.id !== 'welcome')
        .slice(-11)
        .map((message) => {
          const role: 'user' | 'assistant' =
            message.role === 'bot' ? 'assistant' : 'user';

          // Crise traitée en local : son contenu ne part jamais (AI-02).
          if (
            message.localOnly ||
            (message.role === 'user' && detectCrisisIntent(message.text ?? ''))
          ) {
            return { role, text: wo ? LOCAL_ONLY_PLACEHOLDER.wo : LOCAL_ONLY_PLACEHOLDER.fr };
          }

          if (message.audioUri) {
            return {
              role,
              text: message.text || (wo ? '[Bataaxalu kàddu]' : '[Message vocal]'),
            };
          }

          if (message.imageUri) {
            return {
              role,
              text: `${message.text}\n${wo ? '[Nataal]' : '[Photo]'}`,
            };
          }

          return {
            role,
            text: message.text,
          };
        })
        .map((message) => ({ ...message, text: neutralizeFirstName(message.text) }))
        .filter((message) => message.text.trim().length > 0)
        // Une crise = deux tours (message + réponse) : un seul marqueur suffit.
        .filter(
          (message, index, list) =>
            index === 0 ||
            !(
              message.text === list[index - 1].text &&
              (message.text === LOCAL_ONLY_PLACEHOLDER.fr || message.text === LOCAL_ONLY_PLACEHOLDER.wo)
            )
        );

      recentMessages.push({
        role: 'user',
        text: imageUri
          ? `${currentUserText || (wo ? 'Nataal bi dem na' : 'Photo envoyee')}\n${wo ? '[Nataal]' : '[Photo]'}`
          : currentUserText,
      });

      return recentMessages.slice(-12);
    },
    [neutralizeFirstName, wo]
  );

  const buildGenerativeMessage = useCallback(
    (
      reply: ChatAssistantReply,
      fallbackArticles: Article[],
      fallbackLocationTags: string[] | null,
      overrideWo: boolean = wo
    ): Message => {
      // cf. generateLocalResponse : langue détectée du message plutôt que le
      // réglage global. Si le serveur indique la langue de sa réponse, elle
      // prime ('en' : suffixe et puces en français, l'app n'a pas d'anglais).
      const wo = reply.replyLanguage ? reply.replyLanguage === 'wo' : overrideWo;
      const matchedArticles = reply.articleIds
        .map((id) => ARTICLES.find((article) => article.id === id))
        .filter((article): article is Article => Boolean(article));
      const articles =
        matchedArticles.length > 0
          ? matchedArticles
          : fallbackArticles.slice(0, Math.min(2, fallbackArticles.length));
      const baseLocationTags =
        reply.locationTags.length > 0
          ? reply.locationTags
          : reply.referToProfessional
            ? fallbackLocationTags ?? ['Gynecologie']
            : fallbackLocationTags;
      const locationTags = baseLocationTags
        ? getSensitiveLocationTags(sensitiveOrientation, baseLocationTags)
        : undefined;
      const followUpOptions =
        reply.followUpOptions.length > 0
          ? reply.followUpOptions
          : getAdaptiveFollowUpOptions(
              reply.topic,
              personalization,
              lifeStage,
              sensitiveOrientation
            );

      const adaptiveText = buildAdaptiveText(
        {
          text: reply.answer,
          topic: reply.topic,
          severity: reply.severity,
          // Réponse déjà complète : pas de préambule.
          skipPreamble: true,
        },
        personalization,
        sensitiveOrientation,
        wo
      );
      // Urgence jugée par l'assistante : ajout des numéros (EMERGENCY_ESCALATION_SUFFIX).
      const text =
        reply.severity === 'urgence'
          ? `${adaptiveText}\n\n${wo ? EMERGENCY_ESCALATION_SUFFIX.wo : EMERGENCY_ESCALATION_SUFFIX.fr}`
          : adaptiveText;

      return {
        id: `bot-${Date.now()}`,
        role: 'bot',
        text,
        articles: articles.length > 0 ? articles : undefined,
        showLocation: Boolean(locationTags?.length),
        locationTags,
        referToProfessional:
          reply.referToProfessional ||
          reply.severity === 'urgence' ||
          reply.severity === 'prioritaire' ||
          reply.severity === 'consultation',
        urgencyLevel: reply.severity,
        followUpOptions,
        sources: reply.sources && reply.sources.length > 0 ? reply.sources : undefined,
        engine: 'generative',
        ...(reply.replyLanguage ? { lang: wo ? 'wo' : 'fr' } : {}),
      };
    },
    [lifeStage, personalization, sensitiveOrientation, wo]
  );

  const tryAssistantReply = useCallback(
    async (
      messageText: string,
      articleCandidates: Article[],
      imageUri?: string,
      overrideWo: boolean = wo
    ): Promise<ChatAssistantReply | null> => {
      // Sans accord explicite pour l'assistant, ou pour une mineure, rien ne
      // part vers le serveur.
      if (!remoteAiAllowed(messageText)) return null;
      try {
        const reply = await requestChatAssistantReply({
          message: messageText,
          language: overrideWo ? 'wo' : 'fr',
          register: chatRegister,
          lifeStage: assistantLifeStage(messageText),
          discreteMode,
          recentMessages: buildRecentMessagesForAssistant(messageText, imageUri),
          articleCandidates,
          glossaryCandidates: buildGlossaryCandidates(messageText),
          personalization,
        });
        if (!reply && chatAssistantHasRemoteApi) {
          trackEvent(
            'chat_error',
            { error_code: 'invalid_response', chatbot_version: CHATBOT_VERSION },
            { instanceId: newInstanceId() }
          );
        }
        return reply;
      } catch (error) {
        console.error('Failed to generate remote chat response', error);
        trackEvent(
          'chat_error',
          { error_code: classifyChatError(error), chatbot_version: CHATBOT_VERSION },
          { instanceId: newInstanceId() }
        );
        return null;
      }
    },
    [
      assistantLifeStage,
      buildRecentMessagesForAssistant,
      chatRegister,
      discreteMode,
      personalization,
      remoteAiAllowed,
      wo,
    ]
  );

  // Variante streaming : onDelta reçoit le texte cumulé. null en cas d'échec
  // (l'appelant retente sans streaming).
  const tryAssistantReplyStreaming = useCallback(
    async (
      messageText: string,
      articleCandidates: Article[],
      imageUri: string | undefined,
      onDelta: (text: string) => void,
      overrideWo: boolean = wo
    ): Promise<ChatAssistantReply | null> => {
      if (!remoteAiAllowed(messageText)) return null;
      try {
        return await streamChatAssistantReply(
          {
            message: messageText,
            language: overrideWo ? 'wo' : 'fr',
            register: chatRegister,
            lifeStage: assistantLifeStage(messageText),
            discreteMode,
            recentMessages: buildRecentMessagesForAssistant(messageText, imageUri),
            articleCandidates,
            glossaryCandidates: buildGlossaryCandidates(messageText),
            personalization,
          },
          onDelta
        );
      } catch (error) {
        console.error('Failed to stream remote chat response', error);
        return null;
      }
    },
    [
      assistantLifeStage,
      buildRecentMessagesForAssistant,
      chatRegister,
      discreteMode,
      personalization,
      remoteAiAllowed,
      wo,
    ]
  );

  // Le triage déterministe garde tout ce qui touche à la sécurité ; l'assistant
  // traite le reste, avec repli sur les réponses locales. Avec onDelta, les
  // appels à l'assistant tentent d'abord le streaming.
  const generateResponse = useCallback(
    async (
      userText: string,
      imageUri?: string,
      onDelta?: (text: string) => void,
      overrideWo: boolean = wo
    ): Promise<Message> => {
      // Masque le `wo` du composant, comme dans generateLocalResponse.
      const wo = overrideWo;

      // « Bonjour », « merci », « au revoir » seuls : réponse naturelle, sans
      // l'assistante distante ni la réponse de secours (sauf échange en cours).
      const smallTalk = imageUri ? null : detectSmallTalk(userText);
      if (smallTalk && !symptomFlowRef.current && !pendingTopicRef.current && !ficheFlowRef.current) {
        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: smallTalkReply(smallTalk, wo, getFirstName() || undefined),
          followUpOptions:
            smallTalk === 'greeting'
              ? getAdaptiveFollowUpOptions('welcome', personalization, lifeStage, sensitiveOrientation)
              : undefined,
        };
      }

      const sensitiveIntent = detectSensitiveChatIntent(userText);
      const matchedFlow = matchSymptomFlow(userText);
      const definition = findDefinition(userText);
      const isDirectLocationRequest =
        DIRECT_LOCATION_REQUEST.test(userText);

      if (
        imageUri ||
        // Sécurité clinique déterministe : une crise (idées suicidaires, VBG)
        // ne doit jamais transiter par l'assistante distante.
        Boolean(detectCrisisIntent(userText)) ||
        hasUrgentSignal(userText) ||
        Boolean(sensitiveIntent) ||
        Boolean(pendingTopicRef.current) ||
        Boolean(pendingSwitchRef.current) ||
        Boolean(definition) ||
        isDirectLocationRequest ||
        (symptomFlowRef.current && FLOW_CANCEL_PATTERN.test(userText)) ||
        // Fiche de consultation : mode déterministe (listing local, jamais
        // envoyé à l'assistante distante) — cf. generateLocalResponse.
        Boolean(ficheFlowRef.current) ||
        FICHE_REQUEST_PATTERN.test(userText)
      ) {
        return generateLocalResponse(userText, imageUri, wo);
      }

      const activeFlow = symptomFlowRef.current;
      if (activeFlow && detectTopicSwitch(activeFlow.flow, activeFlow.answers, userText)) {
        // Changement de sujet : generateLocalResponse est seul dépositaire de
        // cette logique (offre de switch, état pendingSwitchRef).
        return generateLocalResponse(userText, imageUri, wo);
      }
      if (activeFlow) {
        const updatedAnswers = advanceSymptomFlow(activeFlow.flow, activeFlow.answers, userText);
        // Affinage unique : la réponse clôt l'échange et on passe à la synthèse.
        if (!activeFlow.refineOnce && nextPendingQuestionIndex(updatedAnswers) !== -1) {
          return generateLocalResponse(userText, imageUri, wo);
        }

        // Le palier local sert de plancher ; l'assistant rédige la synthèse.
        const completeAnswers = updatedAnswers.filter((answer): answer is string => answer !== null);
        const severe = isSevere(completeAnswers, activeFlow.flow);
        const matchedPathology = getMatchedPathology(activeFlow.flow, severe);
        const floorUrgency = flowUrgency(
          matchedPathology,
          Boolean(activeFlow.flow.redFlagPattern?.test(completeAnswers.join(' ')))
        );
        const flowArticles = ARTICLES.filter((article) =>
          activeFlow.flow.articleIds.includes(article.id)
        );
        const questions = wo ? activeFlow.flow.questionsWo : activeFlow.flow.questionsFr;
        const synthesisMessage = [
          wo
            ? 'Lii mooy say tontu ci laaj yi jëm ci sama màndarga :'
            : 'Voici mes réponses aux questions sur mes symptômes :',
          ...questions.map(
            (question, index) => `- ${question} ${updatedAnswers[index] ?? ''}`
          ),
          wo
            ? 'Mën nga ma leeral lu mu man a doon ak lu ma wara def ?'
            : "Peux-tu m'expliquer ce que ça peut être et ce que je devrais faire ?",
        ].join('\n');

        const reply = onDelta
          ? (await tryAssistantReplyStreaming(synthesisMessage, flowArticles, imageUri, onDelta, wo)) ??
            (await tryAssistantReply(synthesisMessage, flowArticles, imageUri, wo))
          : await tryAssistantReply(synthesisMessage, flowArticles, imageUri, wo);
        if (reply) {
          symptomFlowRef.current = null;
          // Enregistré seulement après succès de l'assistante : en cas de repli,
          // generateLocalResponse s'en charge (pas de doublon).
          void addDeclaredSymptom({
            flowId: activeFlow.flow.id,
            label: wo ? activeFlow.flow.labelWo : activeFlow.flow.labelFr,
            qa: questions.map((question, index) => ({ question, answer: updatedAnswers[index] ?? '' })),
          });
          const flooredSeverity = maxUrgency(
            maxUrgency(floorUrgency, localUrgencyFloor(userText)),
            reply.severity
          );
          const needsReferral =
            flooredSeverity === 'consultation' ||
            flooredSeverity === 'prioritaire' ||
            flooredSeverity === 'urgence';
          const message = buildGenerativeMessage(
            { ...reply, severity: flooredSeverity },
            flowArticles,
            needsReferral ? activeFlow.flow.locationTags : null,
            wo
          );
          if (!ficheFlowResumeRef.current) {
            return message;
          }
          ficheFlowResumeRef.current = false;
          ficheFlowRef.current = true;
          const invite = wo
            ? 'Ndax am nga beneen màndarga walla laaj/sik ngir sa fiche ? Wax ma ko, walla wax « terminé » ngir ma waajal sa fiche.'
            : 'As-tu un autre symptôme ou une autre question/doute pour ta fiche ? Dis-le-moi, ou dis « terminé » pour que je prépare ta fiche.';
          return { ...message, text: `${message.text}\n\n${invite}` };
        }

        return generateLocalResponse(userText, imageUri, wo);
      }

      if (matchedFlow) {
        // Un nouveau symptôme passe d'abord par les questions de calibrage,
        // avant toute mention d'une pathologie.
        return generateLocalResponse(userText, imageUri, wo);
      }

      const fallbackArticles = findRelevantArticles(userText);
      const fallbackLocationTags = detectLocationTags(userText);

      const reply = onDelta
        ? (await tryAssistantReplyStreaming(userText, fallbackArticles, imageUri, onDelta, wo)) ??
          (await tryAssistantReply(userText, fallbackArticles, imageUri, wo))
        : await tryAssistantReply(userText, fallbackArticles, imageUri, wo);
      if (reply) {
        // Plancher local : la gravité détectée sur le texte de l'utilisatrice
        // ne peut pas être abaissée par l'assistante.
        return buildGenerativeMessage(
          { ...reply, severity: maxUrgency(localUrgencyFloor(userText), reply.severity) },
          fallbackArticles,
          fallbackLocationTags,
          wo
        );
      }

      return generateLocalResponse(userText, imageUri, wo);
    },
    [
      addDeclaredSymptom,
      buildGenerativeMessage,
      getFirstName,
      lifeStage,
      personalization,
      sensitiveOrientation,
      tryAssistantReplyStreaming,
      findRelevantArticles,
      generateLocalResponse,
      getMatchedPathology,
      isSevere,
      tryAssistantReply,
      wo,
    ]
  );

  const appendUserMessage = useCallback(
    (text: string, imageUri?: string) => {
      const userMessage: Message = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: text || (wo ? 'Nataal bi dem na' : 'Photo envoyee'),
        imageUri,
      };
      // Langue du message ; pour une réponse courte (« Cees »), celle de la
      // conversation ; à défaut, celle de l'application.
      const turnWo = resolveTurnWo(text, conversationLanguage(messagesRef.current), wo);
      const sentAt = Date.now();

      setMessages((prev) => [...prev, userMessage]);
      setShowChips(false);
      setChipsExpanded(false);
      setIsTyping(true);

      setTimeout(() => {
        void (async () => {
          // Bulle créée au premier fragment reçu, puis remplacée par le message
          // final (même id), y compris après un repli.
          let streamId: string | null = null;
          const onDelta = (partial: string) => {
            if (!streamId) {
              streamId = `bot-stream-${Date.now()}`;
              setIsTyping(false);
              setMessages((prev) => [...prev, { id: streamId as string, role: 'bot', text: partial }]);
              return;
            }
            const currentId = streamId;
            setMessages((prev) =>
              prev.map((m) => (m.id === currentId ? { ...m, text: partial } : m))
            );
          };

          const rawBotMessage = await generateResponse(text, imageUri, onDelta, turnWo);
          // Langue annoncée par le serveur (buildGenerativeMessage), sinon celle du tour.
          const replyWo = rawBotMessage.lang ? rawBotMessage.lang === 'wo' : turnWo;
          const botMessage = relabelMessageForLanguage(rawBotMessage, replyWo, wo);
          setPendingBotSpeechId(botMessage.id);
          const engine = botMessage.engine ?? 'rules';
          trackEvent(
            'chat_response_delivered',
            {
              success_code: engine === 'generative' ? 'ok_generative' : 'ok_local',
              latency_band: latencyBand(Date.now() - sentAt),
              engine,
              chatbot_version: CHATBOT_VERSION,
            },
            { instanceId: newInstanceId() }
          );
          setMessages((prev) =>
            streamId
              ? prev.map((m) => (m.id === streamId ? { ...botMessage, id: streamId as string } : m))
              : [...prev, botMessage]
          );
          setIsTyping(false);
        })();
      }, 1100 + Math.random() * 500);
    },
    [generateResponse, wo]
  );

  const handleSend = useCallback(
    (overrideText?: string) => {
      const text = (overrideText ?? input).trim();
      if (!text && !pendingImage) {
        return;
      }

      const imageUri = pendingImage ?? undefined;
      setInput('');
      setPendingImage(null);
      Keyboard.dismiss();
      appendUserMessage(text || (wo ? 'Nataal' : 'Photo'), imageUri);
    },
    [appendUserMessage, input, pendingImage, wo]
  );

  const handleDownloadConsultationFiche = useCallback(
    async (message: Message) => {
      if (isFicheDownloading) {
        return;
      }
      setIsFicheDownloading(true);
      try {
        const ficheWo = message.lang ? message.lang === 'wo' : wo;
        await downloadConsultationFiche(declaredSymptoms, savedQuestions, ficheWo);
      } catch {
        notify(
          wo ? 'Njuumte' : 'Erreur',
          wo ? 'Mënunu sos fiche bi léegi.' : 'Impossible de générer la fiche pour le moment.'
        );
      } finally {
        setIsFicheDownloading(false);
      }
    },
    [declaredSymptoms, isFicheDownloading, savedQuestions, wo]
  );

  const handlePickImage = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      notify('Permission', wo ? 'Bañ nañu ndigal ngir nataal yi.' : 'Autorisation photo refusée.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setPendingImage(result.assets[0].uri);
    }
  }, [wo]);

  const handleTakePhoto = useCallback(async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      notify('Permission', wo ? 'Bañ nañu ndigal ngir kamera bi.' : 'Autorisation caméra refusée.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setPendingImage(result.assets[0].uri);
    }
  }, [wo]);

  const startRecording = useCallback(async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        notify('Permission', wo ? 'Bañ nañu ndigal ngir micro bi.' : 'Autorisation micro refusee.');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        interruptionModeIOS: InterruptionModeIOS.DoNotMix,
      });

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await recording.startAsync();
      recordingRef.current = recording;
      setIsRecording(true);
      setRecordDuration(0);

      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      recordingTimerRef.current = setInterval(() => {
        setRecordDuration((prev) => prev + 1);
      }, 1000);
    } catch {
      notify('Audio', wo ? "Mënuma ko dencal." : "Impossible d'enregistrer.");
    }
  }, [wo]);

  const cancelRecording = useCallback(async () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    setRecordDuration(0);
    setIsRecording(false);

    if (recordingRef.current) {
      await recordingRef.current.stopAndUnloadAsync().catch(() => undefined);
      recordingRef.current = null;
    }
  }, []);

  const stopRecording = useCallback(async () => {
    const active = recordingRef.current;
    if (!active) {
      return;
    }

    try {
      await active.stopAndUnloadAsync();
      const uri = active.getURI();
      const duration = recordDuration;

      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }

      setIsRecording(false);
      setRecordDuration(0);
      recordingRef.current = null;

      if (uri) {
        const voiceMessageId = `user-voice-${Date.now()}`;
        const userVoiceMessage: Message = {
          id: voiceMessageId,
          role: 'user',
          text: wo ? 'Bataaxalu kàddu' : 'Message vocal',
          audioUri: uri,
          audioDuration: duration,
        };

        setMessages((prev) => [...prev, userVoiceMessage]);
        setShowChips(false);
        setChipsExpanded(false);
        setIsTyping(true);

        // Le vocal transcrit suit le pipeline normal ; une fiche écrite est proposée.
        // Transcription distante (Whisper) seulement si l'IA distante est permise.
        const minorBlocked = isRemoteAiBlockedForMinor({
          ageRange: profileAgeRange,
          declaredMinor: conversationDeclaresMinor(''),
        });
        const transcriptionAllowed = remoteAiAllowed('');
        void (async () => {
          // Langue de la conversation d'abord : forcer le français sur un
          // vocal en wolof (app réglée en français) déforme la transcription.
          const voiceWo = conversationLanguage(messagesRef.current) ?? wo;
          const transcription = transcriptionAllowed
            ? await transcribeAudio(uri, voiceWo ? 'wo' : 'fr')
            : null;

          if (transcription) {
            setMessages((prev) =>
              prev.map((message) =>
                message.id === voiceMessageId
                  ? { ...message, text: transcription }
                  : message
              )
            );

            const turnWo = resolveTurnWo(transcription, conversationLanguage(messagesRef.current), wo);
            const rawBotMessage = await generateResponse(transcription, undefined, undefined, turnWo);
            const withSheetOption: Message = relabelMessageForLanguage(
              {
                ...rawBotMessage,
                followUpOptions: [
                  {
                    fr: 'Mets ma question par écrit pour ma consultation',
                    wo: 'Bindal sama laaj ngir sama consultation',
                  },
                  ...(rawBotMessage.followUpOptions ?? []),
                ].slice(0, 4),
              },
              rawBotMessage.lang ? rawBotMessage.lang === 'wo' : turnWo,
              wo
            );
            setPendingBotSpeechId(withSheetOption.id);
            setMessages((prev) => [...prev, withSheetOption]);
            setIsTyping(false);
            return;
          }

          const response: Message = {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: buildAdaptiveText(
              {
                text: minorBlocked
                  ? wo
                    ? // Wolof à valider.
                      'Jot naa sa bataaxalu kàddu. Ndaw yu amagul 18 at, bataaxalu kàddu yi duñu leen bind fii. Bindal sa laaj, app bi dina la tontu.'
                    : "J'ai bien reçu ton message vocal. Pour les moins de 18 ans, les messages vocaux ne sont pas transcrits ici. Écris ta question, l'application te répondra."
                  : wo
                    ? 'Jot naa sa bataaxalu kàddu, waaye mënuma ko bind (réseau bi). Mën nga bind sa laaj walla jéemaat.'
                    : "J'ai bien reçu ton message vocal mais je n'ai pas pu le transcrire (réseau). Tu peux écrire ta question ou réessayer.",
                topic: 'fallback',
              },
              personalization,
              sensitiveOrientation,
              wo
            ),
            followUpOptions: getAdaptiveFollowUpOptions(
              'fallback',
              personalization,
              lifeStage,
              sensitiveOrientation
            ),
          };
          setPendingBotSpeechId(response.id);
          setMessages((prev) => [...prev, response]);
          setIsTyping(false);
          setShowChips(true);
        })();
      }
    } catch {
      notify('Audio', wo ? 'Am na jafe-jafe ci dencal kàddu gi.' : "Problème avec l'enregistrement.");
    }
  }, [
    conversationDeclaresMinor,
    generateResponse,
    lifeStage,
    personalization,
    profileAgeRange,
    recordDuration,
    remoteAiAllowed,
    sensitiveOrientation,
    wo,
  ]);

  // Mode appel : un seul bouton pour parler, envoyer ou interrompre l'assistante.
  const handleCallMicPress = useCallback(() => {
    if (isRecording) {
      void stopRecording();
      return;
    }
    if (isTyping) {
      return;
    }
    if (playingMsgId) {
      stopTTS();
    }
    void startRecording();
  }, [isRecording, isTyping, playingMsgId, startRecording, stopRecording, stopTTS]);

  const handleEndCall = useCallback(() => {
    if (isRecording) {
      void cancelRecording();
    }
    if (playingMsgId) {
      stopTTS();
    }
    setCallModeActive(false);
  }, [cancelRecording, isRecording, playingMsgId, stopTTS]);

  const callPhase: 'idle' | 'listening' | 'processing' | 'speaking' = isRecording
    ? 'listening'
    : isTyping
    ? 'processing'
    : playingMsgId
    ? 'speaking'
    : 'idle';

  const callPulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!callModeActive) {
      return;
    }
    if (callPhase === 'listening' || callPhase === 'speaking') {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(callPulseAnim, { toValue: 1.15, duration: 700, useNativeDriver: true }),
          Animated.timing(callPulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    }
    callPulseAnim.setValue(1);
  }, [callModeActive, callPhase, callPulseAnim]);

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;
    return `${minutes}:${String(remaining).padStart(2, '0')}`;
  };

  const renderCategoryIcon = (category: ChipCategory, color: string) => {
    if (category.iconSet === 'mci') {
      return <MaterialCommunityIcons name={category.icon as any} size={12} color={color} />;
    }
    return <Ionicons name={category.icon as any} size={12} color={color} />;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <Modal
        visible={aiConsent === false}
        transparent
        animationType="fade"
        onRequestClose={leaveScreen}
      >
        <View style={styles.consentBackdrop}>
          <View style={styles.consentCard}>
            <View style={styles.consentIcon}>
              <MaterialCommunityIcons name="shield-lock-outline" size={22} color={C.deepGreen} />
            </View>
            <Text style={styles.consentTitle}>
              {wo ? 'Laata ngay tàmbali' : 'Avant de commencer'}
            </Text>
            <Text style={styles.consentBody}>
              {minorProfile
                ? wo
                  ? // Wolof à valider.
                    "Ndaw yu amagul 18 at, tontu yi ci app bi rekk lañuy jóge : say laaj duñu leen yónnee benn IA bu bitti. Assistant bi dafay jox xibaar rekk, du diagnostic, te du wuutu benn doktoor."
                  : "Pour les moins de 18 ans, les réponses viennent uniquement de l'application : tes questions ne sont envoyées à aucune intelligence artificielle externe. L'assistant donne des informations, jamais un diagnostic, et ne remplace pas une professionnelle de santé."
                : wo
                ? "Ci jamono ji ñuy seetlu app bi, say laaj dañu leen di yónnee benn prestataire IA bu bitti : Gemini, IA bu Google. Sunu serveur dafay yónnee : sa laaj, waxtaan yi mujj (ak say tontu ci laaj yi assistant bi la laaj ci say metit) ak fan nga tollu ci sa dund (misaal biir, contraception, ménopause), ngir jubluji tontu bi. Sa journal, sa topp weer, sa profil bu mat ak laaj yu nëbbu yi duñu leen yónnee. Bataaxal yu baat yi, Whisper bu OpenAI moo leen di bind. Prestataire yooyu nekkuñu ci Senegaal. Google mën na jëfandikoo li mu jot ngir gën a defar ay modelam : moo tax, bul bind sa tur, sa nimero walla benn xibaar bu mën a tax ñu xàmme la. Assistant bi dafay jox xibaar rekk, du diagnostic, te du wuutu benn doktoor."
                : "Pendant la phase de test, tes questions sont envoyées à un fournisseur d'intelligence artificielle externe : Gemini, de Google. Nos serveurs lui envoient ta question, les derniers échanges (y compris tes réponses aux questions de l'assistant sur tes symptômes) et ton étape de vie (par exemple grossesse, contraception, ménopause), pour adapter la réponse. Ton journal, ton suivi de cycle, ton profil détaillé et le questionnaire d'orientation sensible ne sont pas envoyés. Les messages vocaux sont transcrits par Whisper (OpenAI). Ces prestataires sont situés hors du Sénégal. Google peut utiliser ces données pour améliorer ses modèles : n'écris donc ni ton nom, ni ton numéro, ni aucun détail permettant de t'identifier. L'assistant donne des informations, jamais un diagnostic, et ne remplace pas une professionnelle de santé."}
            </Text>
            <Pressable style={styles.consentAccept} onPress={acceptAiConsent} accessibilityRole="button">
              <Text style={styles.consentAcceptText}>
                {wo ? 'Nangu naa, nu wéy' : "J'accepte, continuer"}
              </Text>
            </Pressable>
            <Pressable style={styles.consentDecline} onPress={leaveScreen} accessibilityRole="button">
              <Text style={styles.consentDeclineText}>{wo ? 'Nanguwuma, dellu' : 'Je refuse, retour'}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={callModeActive}
        animationType="slide"
        onRequestClose={handleEndCall}
      >
        <SafeAreaView style={styles.callBackdrop}>
          <View style={styles.callHeader}>
            <Text style={styles.callHeaderTitle}>Assistant SaxalWér</Text>
            <Text style={styles.callHeaderSubtitle}>
              {wo ? 'Waxtaan ci kàddu' : 'Conversation vocale'}
            </Text>
          </View>

          <View style={styles.callCenter}>
            <Animated.View
              style={[
                styles.callCircleOuter,
                callPhase === 'speaking' ? styles.callCircleOuterSpeaking : null,
                { transform: [{ scale: callPulseAnim }] },
              ]}
            >
              <View style={styles.callCircleInner}>
                <Ionicons
                  name={
                    callPhase === 'listening'
                      ? 'mic'
                      : callPhase === 'speaking'
                      ? 'volume-high'
                      : callPhase === 'processing'
                      ? 'ellipsis-horizontal'
                      : 'mic-outline'
                  }
                  size={40}
                  color={C.beige}
                />
              </View>
            </Animated.View>

            <Text style={styles.callStatusText}>
              {callPhase === 'listening'
                ? (wo ? 'Maa ngi lay déglu...' : "Je t'écoute...")
                : callPhase === 'processing'
                ? (wo ? 'Maa ngi xalaat...' : 'Je réfléchis...')
                : callPhase === 'speaking'
                ? (wo ? 'Assistant bi mu ngi wax...' : "L'assistante parle...")
                : (wo ? 'Bësal ngir wax' : 'Appuie pour parler')}
            </Text>
          </View>

          <View style={styles.callControls}>
            <Pressable
              onPress={handleCallMicPress}
              disabled={callPhase === 'processing'}
              style={[
                styles.callMicButton,
                callPhase === 'listening' ? styles.callMicButtonActive : null,
                callPhase === 'processing' ? styles.callMicButtonDisabled : null,
              ]}
              accessibilityRole="button"
              accessibilityLabel={
                callPhase === 'listening'
                  ? (wo ? 'Taxawal te yónne' : 'Arrêter et envoyer')
                  : callPhase === 'speaking'
                  ? (wo ? 'Dagg ko te wax' : 'Interrompre et parler')
                  : (wo ? 'Wax' : 'Parler')
              }
            >
              <Ionicons name={callPhase === 'listening' ? 'stop' : 'mic'} size={26} color={C.beige} />
            </Pressable>

            <Pressable
              onPress={handleEndCall}
              style={styles.callEndButton}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Jeexal woote bi' : "Terminer l'appel"}
            >
              <Ionicons
                name="call"
                size={22}
                color={C.beige}
                style={{ transform: [{ rotate: '135deg' }] }}
              />
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>

      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <View style={[styles.header, keyboardOpen && styles.headerCompact]}>
          <View style={styles.headerRow}>
            {/* Clavier ouvert : pas de sous-titre, pour laisser la place aux messages. */}
            <ScreenHeader
              style={styles.headerMain}
              title="Assistant"
              subtitle={keyboardOpen ? undefined : wo ? 'Sutura · du diagnostic' : 'Confidentiel · pas de diagnostic'}
            />
          </View>

          {/* Actions sous le titre, alignées à droite (comme la bascule de SamaWér). */}
          <View style={styles.headerActions}>

            <Pressable
              onPress={() => setCallModeActive(true)}
              style={styles.headerCallButton}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Waxtaan ak assistant bi ni ci telefon' : "Parler à l'assistant comme au téléphone"}
            >
              <Ionicons name="call-outline" size={18} color={C.cocoa} />
            </Pressable>

            <Pressable
              onPress={toggleOralMode}
              style={styles.headerClearButton}
              accessibilityRole="button"
              accessibilityState={{ selected: oralMode }}
              accessibilityLabel={
                wo
                  ? (oralMode ? 'Ubbi jàngal tontu yi ci kàddu' : 'Ubbi jàngal tontu yi ci kàddu')
                  : (oralMode ? 'Désactiver la lecture vocale des réponses' : 'Activer la lecture vocale des réponses')
              }
            >
              <Ionicons
                name={oralMode ? 'volume-high-outline' : 'volume-mute-outline'}
                size={18}
                color={C.cocoa}
              />
            </Pressable>

            {playingMsgId ? (
              <Pressable
                onPress={stopTTS}
                style={styles.headerStopSpeechButton}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Taxawal kàddu gi' : 'Arrêter la lecture audio'}
              >
                <Ionicons name="square" size={12} color={C.beige} />
              </Pressable>
            ) : null}

            <Pressable
              onPress={clearConversation}
              style={styles.headerClearButton}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Far waxtaan wi' : 'Effacer la conversation'}
            >
              <Ionicons name="trash-outline" size={18} color={C.cocoa} />
            </Pressable>
          </View>
        </View>

        <View style={styles.chatBodyWrap}>
          <ScrollView
            ref={messagesEndRef}
            contentContainerStyle={styles.chatScroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            onScrollBeginDrag={Keyboard.dismiss}
          >
            {messages.map((message) => {
              const isUser = message.role === 'user';
              // Langue de ce message (cf. relabelMessageForLanguage) pour les
              // libellés fixes. Les puces et articles sont déjà permutés : ils
              // restent résolus avec `wo`.
              const msgWo = message.lang ? message.lang === 'wo' : wo;
              return (
                <View
                  key={message.id}
                  style={[
                    styles.messageBlock,
                    isUser ? styles.messageBlockUser : styles.messageBlockBot,
                  ]}
                >
                  {!isUser ? (
                    <View style={styles.botMeta}>
                      <View style={styles.botMetaAvatar}>
                        <MaterialCommunityIcons name="star-four-points-outline" size={11} color={C.beige} />
                      </View>
                      <Text style={styles.botMetaLabel}>SaxalWér</Text>
                    </View>
                  ) : null}

                  <View
                    style={[
                      styles.messageRow,
                      isUser ? styles.messageRowUser : styles.messageRowBot,
                    ]}
                  >
                    <View
                      style={[
                        styles.messageBubble,
                        isUser ? styles.messageBubbleUser : styles.messageBubbleBot,
                      ]}
                    >
                      {message.imageUri ? (
                        <Image source={{ uri: message.imageUri }} style={styles.messageImage} resizeMode="cover" />
                      ) : null}

                      {message.audioUri ? (
                        <VoiceMessagePlayer
                          uri={message.audioUri}
                          duration={message.audioDuration}
                          isUser={isUser}
                          wo={wo}
                        />
                      ) : (
                        <Text style={[styles.messageText, isUser ? styles.messageTextUser : styles.messageTextBot]}>
                          {/* Aucun remplacement automatique : le registre est géré par l'assistante. */}
                          {message.text}
                        </Text>
                      )}
                    </View>

                    {!isUser && !message.audioUri ? (
                      <Pressable
                        onPress={() => speakMessage(message)}
                        style={[
                          styles.bubbleSpeechButton,
                          playingMsgId === message.id && styles.bubbleSpeechButtonActive,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={
                          playingMsgId === message.id
                            ? (wo ? 'Taxawal jàng bi' : 'Arrêter la lecture')
                            : (wo ? 'Déglu bataaxal bi' : 'Écouter le message')
                        }
                      >
                        <Ionicons
                          name={playingMsgId === message.id ? 'volume-mute-outline' : 'volume-high-outline'}
                          size={13}
                          color={playingMsgId === message.id ? C.beige : C.deepGreen}
                        />
                      </Pressable>
                    ) : null}
                  </View>

                  {message.urgencyLevel ? (
                    <UrgencyBadge
                      urgencyLevel={message.urgencyLevel}
                      size="small"
                      style={{ marginBottom: 6 }}
                      language={msgWo ? 'wo' : 'fr'}
                    />
                  ) : null}

                  {message.referToProfessional ? (
                    <View style={styles.referralCard}>
                      <MaterialCommunityIcons name="stethoscope" size={14} color={C.terracotta} />
                      <Text style={styles.referralText}>{msgWo ? 'Seetil ab liggéeykatu wér-gu-yaram' : 'Consultation médicale recommandée'}</Text>
                    </View>
                  ) : null}

                  {message.consultationFiche ? (
                    <Pressable
                      style={[styles.ficheDownloadButton, isFicheDownloading && styles.ficheDownloadButtonDisabled]}
                      onPress={() => handleDownloadConsultationFiche(message)}
                      disabled={isFicheDownloading}
                      accessibilityRole="button"
                      accessibilityLabel={wo ? 'Yebbi sama fiche' : 'Télécharger ma fiche'}
                    >
                      <MaterialCommunityIcons
                        name={isFicheDownloading ? 'loading' : 'file-download-outline'}
                        size={18}
                        color={C.white}
                      />
                      <Text style={styles.ficheDownloadButtonText}>
                        {isFicheDownloading
                          ? (wo ? 'Mu ngi koy sos...' : 'Génération...')
                          : (wo
                              ? `Yebbi sama fiche (${message.consultationFiche.symptomsCount + message.consultationFiche.questionsCount})`
                              : `Télécharger ma fiche (${message.consultationFiche.symptomsCount + message.consultationFiche.questionsCount})`)}
                      </Text>
                    </Pressable>
                  ) : null}

                  {message.articles?.length ? (
                    <View style={styles.articleList}>
                      {message.articles.map((article) => (
                        <Pressable
                          key={article.id}
                          onPress={() => router.push(`/bibliotheque/${article.id}` as never)}
                          style={styles.articleCard}
                          accessibilityRole="link"
                          accessibilityLabel={
                            wo ? `Jàng article bi : ${article.titleWo}` : `Lire l'article : ${article.title}`
                          }
                        >
                          <View style={styles.articleIconWrap}>
                            <Ionicons name="book-outline" size={15} color={C.deepGreen} />
                          </View>
                          <View style={styles.articleTextWrap}>
                            <Text style={styles.articleTitle}>{wo ? article.titleWo : article.title}</Text>
                            <Text style={styles.articleMeta}>
                              {article.readTime} · {wo ? article.categoryWo : article.category}
                            </Text>
                          </View>
                          <Ionicons name="chevron-forward" size={14} color={C.copper} />
                        </Pressable>
                      ))}
                    </View>
                  ) : null}

                  {message.sources?.length ? (
                    <View style={styles.sourcesWrap}>
                      <Text style={styles.sourcesLabel}>{msgWo ? 'Fu ko jële' : 'Sources'}</Text>
                      {message.sources.map((source, index) => (
                        <Pressable
                          key={`${message.id}-src-${index}`}
                          onPress={() => Linking.openURL(source.url).catch(() => {})}
                          style={styles.sourceRow}
                          accessibilityRole="link"
                          accessibilityLabel={
                            wo ? `Ubbi fu ko jële : ${source.title}` : `Ouvrir la source : ${source.title}`
                          }
                        >
                          <Ionicons name="link-outline" size={13} color={C.copper} />
                          <Text style={styles.sourceText} numberOfLines={1}>
                            {source.title}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}

                  {/* Centres : affichés d'office seulement en urgence ou sur demande ;
                      sinon l'Assistant propose et attend qu'elle confirme. */}
                  {message.showLocation && message.locationTags ? (
                    message.urgencyLevel === 'urgence' || message.locationRequested || revealedLocations.includes(message.id) ? (
                      <View style={styles.locationWrap}>
                        <LocationFinder language={msgWo ? 'wo' : 'fr'} filterTags={message.locationTags} compact />
                      </View>
                    ) : (
                      <Pressable
                        onPress={() => setRevealedLocations((prev) => [...prev, message.id])}
                        style={styles.locationAsk}
                        accessibilityRole="button"
                      >
                        <Ionicons name="location-outline" size={16} color={C.deepGreen} />
                        {/* Prioritaire : on insiste sur la rapidité. Wolof prioritaire à valider. */}
                        <Text style={styles.locationAskText}>
                          {message.urgencyLevel === 'prioritaire'
                            ? msgWo
                              ? 'Xool ay centre (ngir dem fa gaaw)'
                              : 'Voir des centres (à consulter rapidement)'
                            : msgWo
                              ? 'Bëgg nga gis bérébi faju yi la jege ?'
                              : 'Voir des centres proches ?'}
                        </Text>
                      </Pressable>
                    )
                  ) : null}

                  {message.followUpOptions?.length ? (
                    <View style={styles.followUpsWrap}>
                      {message.followUpOptions.map((option, index) => (
                        <Pressable
                          key={`${message.id}-${index}`}
                          onPress={() =>
                            option.route
                              ? router.push(option.route as never)
                              : handleSend(wo ? option.wo : option.fr)
                          }
                          style={styles.followUpChip}
                          accessibilityRole={option.route ? 'link' : 'button'}
                          accessibilityLabel={wo ? option.wo : option.fr}
                        >
                          <View style={styles.followUpDot} />
                          <Text style={styles.followUpText}>{wo ? option.wo : option.fr}</Text>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}

            {isTyping ? (
              <View
                style={styles.typingBlock}
                accessible
                accessibilityLiveRegion="polite"
                accessibilityLabel={wo ? 'SaxalWér mu ngi bind...' : "SaxalWér est en train d'écrire..."}
              >
                <PulseDots />
              </View>
            ) : null}
          </ScrollView>

          {discreteMode ? (
            <View pointerEvents="none" style={styles.discreteOverlay}>
              <Ionicons name="shield-outline" size={18} color={C.deepGreen} />
              <Text style={styles.discreteOverlayText}>
                {wo ? 'Mode nëbbu ubbi na' : 'Mode discret active'}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Registre : préférence de conversation, modifiable à tout moment. */}
        {!keyboardOpen ? (
          <View style={styles.registerRow} accessibilityRole="radiogroup">
            <Text style={styles.registerLabel}>{wo ? 'Sama baat :' : 'Mes mots :'}</Text>
            {REGISTER_OPTIONS.map((option) => {
              const active = chatRegister === option.id;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => setChatRegister(option.id)}
                  style={[styles.registerPill, active && styles.registerPillActive]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                >
                  <Text style={[styles.registerPillText, active && styles.registerPillTextActive]}>
                    {wo ? option.wo : option.fr}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {showChips && !chipsExpanded && !keyboardOpen ? (
          <View style={styles.chipsSection}>
            <Pressable
              onPress={() => setChipsExpanded(true)}
              style={styles.chipsToggle}
              accessibilityRole="button"
              accessibilityState={{ expanded: false }}
            >
              <Ionicons name="bulb-outline" size={18} color={C.deepGreen} />
              <Text style={styles.chipsToggleText}>{wo ? 'Ay misaali laaj' : 'Idées de questions'}</Text>
              <Ionicons name="chevron-up" size={16} color={C.deepGreen} />
            </Pressable>
          </View>
        ) : null}

        {showChips && chipsExpanded && !keyboardOpen ? (
          <View style={styles.chipsSection}>
            <Pressable
              onPress={() => setChipsExpanded(false)}
              style={[styles.chipsToggle, styles.chipsToggleOpen]}
              accessibilityRole="button"
              accessibilityState={{ expanded: true }}
            >
              <Ionicons name="bulb-outline" size={18} color={C.deepGreen} />
              <Text style={styles.chipsToggleText}>{wo ? 'Ay misaali laaj' : 'Idées de questions'}</Text>
              <Ionicons name="chevron-down" size={16} color={C.deepGreen} />
            </Pressable>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryChipsScroll}
            >
              {chipCategories.map((category, index) => {
                const active = activeChipCat === index;
                return (
                  <Pressable
                    key={category.labelFr}
                    onPress={() => setActiveChipCat(index)}
                    style={[styles.categoryChip, active && styles.categoryChipActive]}
                    accessibilityRole="button"
                    accessibilityLabel={wo ? category.labelWo : category.labelFr}
                    accessibilityState={{ selected: active }}
                  >
                    {renderCategoryIcon(category, active ? C.deepGreen : 'rgba(74,47,39,0.6)')}
                    <Text style={[styles.categoryChipText, active && styles.categoryChipTextActive]}>
                      {wo ? category.labelWo : category.labelFr}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.topicChipsScroll}
            >
              {chipCategories[activeChipCat]?.chips.map((chip, index) => (
                <Pressable
                  key={`${chip.fr}-${index}`}
                  onPress={() => handleSend(wo ? chip.wo : chip.fr)}
                  style={styles.topicChip}
                  accessibilityRole="button"
                  accessibilityLabel={wo ? chip.wo : chip.fr}
                >
                  <Text style={styles.topicChipText}>{wo ? chip.wo : chip.fr}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickActionsScroll}
            >
              {QUICK_ACTIONS.map((action) => (
                <Pressable
                  key={action.route}
                  onPress={() => router.push(action.route as never)}
                  style={styles.quickActionChip}
                  accessibilityRole="button"
                >
                  <Ionicons name={action.icon} size={13} color={C.deepGreen} />
                  <Text style={styles.quickActionChipText}>{wo ? action.labelWo : action.labelFr}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        {isRecording ? (
          <View style={styles.recordingBanner}>
            <View style={styles.recordingLeft}>
              <View style={styles.recordingMicWrap}>
                <View style={styles.recordingPulse} />
                <View style={styles.recordingMicCore}>
                  <Ionicons name="mic" size={13} color={C.beige} />
                </View>
              </View>
              <View>
                <Text style={styles.recordingTitle}>{wo ? 'Mu ngi dencal...' : 'Enregistrement...'}</Text>
                <Text style={styles.recordingTimer}>{formatDuration(recordDuration)}</Text>
              </View>
            </View>

            <RecordingWaveform />

            <View style={styles.recordingActions}>
              <Pressable
                onPress={() => void cancelRecording()}
                style={styles.recordingActionMuted}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Neenal dencal bi' : "Annuler l'enregistrement"}
              >
                <Ionicons name="mic-off" size={14} color={C.beige} />
              </Pressable>
              <Pressable
                onPress={() => void stopRecording()}
                style={styles.recordingActionSend}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Yónne kàddu gi' : "Envoyer l'enregistrement"}
              >
                <Ionicons name="send" size={13} color={C.beige} />
              </Pressable>
            </View>
          </View>
        ) : null}

        {pendingImage ? (
          <View style={styles.pendingImageCard}>
            <Image source={{ uri: pendingImage }} style={styles.pendingImage} />
            <Text style={styles.pendingImageText}>
              {wo ? 'Nataal bi pare na' : 'Photo prête à envoyer'}
            </Text>
            <Pressable
              onPress={() => setPendingImage(null)}
              style={styles.pendingImageClose}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Dindi nataal bi' : "Retirer la photo"}
            >
              <Ionicons name="close" size={14} color={C.cocoa} />
            </Pressable>
          </View>
        ) : null}

        <View style={[styles.inputWrap, keyboardOpen && styles.inputWrapKeyboard]}>
          <View style={styles.inputBar}>
            {/* Clavier ouvert : seuls le texte, le micro et Envoyer restent, pour un champ plus large. */}
            {!keyboardOpen ? (
            <>
            <Pressable
              onPress={() => void handleTakePhoto()}
              style={styles.inputIconButton}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Jël ab nataal' : 'Prendre une photo'}
            >
              <Ionicons name="camera-outline" size={20} color="rgba(74,47,39,0.55)" />
            </Pressable>

            <Pressable
              onPress={() => void handlePickImage()}
              style={styles.inputIconButton}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Yokk ab nataal' : 'Ajouter une photo'}
            >
              <Ionicons name="images-outline" size={20} color="rgba(74,47,39,0.55)" />
            </Pressable>
            </>
            ) : null}

            <TextInput
              value={input}
              onChangeText={setInput}
              onKeyPress={(event) => {
                if (Platform.OS !== 'web') {
                  return;
                }

                const webEvent = event.nativeEvent as unknown as {
                  key?: string;
                  shiftKey?: boolean;
                  preventDefault?: () => void;
                };

                if (webEvent.key === 'Enter' && !webEvent.shiftKey) {
                  webEvent.preventDefault?.();
                  handleSend();
                }
              }}
              placeholder={wo ? 'Bindal sa laaj…' : 'Écris ta question…'}
              accessibilityLabel={wo ? 'Sa bataaxal ci assistant bi' : "Ton message à l'assistant"}
              placeholderTextColor="rgba(74,47,39,0.42)"
              style={styles.input}
              multiline
            />

            {!isRecording ? (
              <Pressable
                onPress={() => void startRecording()}
                style={styles.inputIconButton}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Dencal ab bataaxalu kàddu' : 'Enregistrer un message vocal'}
              >
                <Ionicons name="mic-outline" size={20} color="rgba(74,47,39,0.65)" />
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => handleSend()}
              style={[
                styles.sendButton,
                (input.trim() || pendingImage) && styles.sendButtonActive,
              ]}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Yónnee' : 'Envoyer'}
              accessibilityState={{ disabled: !(input.trim() || pendingImage) }}
            >
              <Ionicons
                name="send"
                size={16}
                color={input.trim() || pendingImage ? C.beige : 'rgba(74,47,39,0.35)'}
              />
            </Pressable>
          </View>

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.beige,
  },
  consentBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(26,60,52,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  consentCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    gap: 12,
  },
  consentIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(26,60,52,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  consentTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: C.deepGreen,
    textAlign: 'center',
  },
  consentBody: {
    fontSize: 13.5,
    lineHeight: 21,
    color: C.cocoa,
    textAlign: 'center',
  },
  consentAccept: {
    marginTop: 4,
    alignSelf: 'stretch',
    backgroundColor: C.deepGreen,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
  consentAcceptText: {
    color: C.beige,
    fontSize: 15,
    fontWeight: '700',
  },
  consentDecline: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  consentDeclineText: {
    color: C.terracotta,
    fontSize: 13.5,
    fontWeight: '600',
  },
  callBackdrop: {
    flex: 1,
    backgroundColor: C.deepGreen,
    justifyContent: 'space-between',
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  callHeader: {
    alignItems: 'center',
  },
  callHeaderTitle: {
    color: C.beige,
    fontSize: 18,
    fontWeight: '700',
  },
  callHeaderSubtitle: {
    color: 'rgba(245,241,230,0.6)',
    fontSize: 15,
    marginTop: 4,
  },
  callCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  callCircleOuter: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(245,241,230,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  callCircleOuterSpeaking: {
    backgroundColor: 'rgba(166,93,64,0.18)',
  },
  callCircleInner: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(245,241,230,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  callStatusText: {
    color: C.beige,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  callControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  callMicButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(245,241,230,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  callMicButtonActive: {
    backgroundColor: C.terracotta,
  },
  callMicButtonDisabled: {
    opacity: 0.4,
  },
  callEndButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: C.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screen: {
    flex: 1,
    backgroundColor: C.beige,
  },
  header: { backgroundColor: C.beige, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10 },
  headerCompact: { paddingTop: 6, paddingBottom: 6 },
  headerMain: { flex: 1 },
  headerActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 6 },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  headerStopSpeechButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.terracotta, alignItems: 'center', justifyContent: 'center' },
  headerClearButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#EDE3D2', alignItems: 'center', justifyContent: 'center' },
  headerCallButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#EDE3D2', alignItems: 'center', justifyContent: 'center' },
  chatBodyWrap: {
    flex: 1,
    position: 'relative',
  },
  chatScroll: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
  messageBlock: {
    marginBottom: 10,
  },
  messageBlockBot: {
    alignItems: 'flex-start',
  },
  messageBlockUser: {
    alignItems: 'flex-end',
  },
  botMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  botMetaAvatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botMetaLabel: {
    color: 'rgba(74,47,39,0.72)',
    fontSize: 12,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    // Sur la ligne et non sur la bulle : sinon la bulle s'effondre en colonne sur le web.
    maxWidth: '90%',
  },
  messageRowBot: {
    alignSelf: 'flex-start',
  },
  messageRowUser: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  messageBubble: { flexShrink: 1, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 14 },
  messageBubbleBot: { backgroundColor: '#FFFFFF', borderBottomLeftRadius: 6 },
  messageBubbleUser: { backgroundColor: C.deepGreen, borderBottomRightRadius: 6 },
  messageText: {
    fontSize: 16,
    lineHeight: 26,
  },
  messageTextBot: { color: C.cocoa },
  messageTextUser: {
    color: C.beige,
  },
  messageImage: {
    width: 220,
    height: 180,
    borderRadius: 10,
    marginBottom: 8,
  },
  bubbleSpeechButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(26,60,52,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleSpeechButtonActive: {
    backgroundColor: C.terracotta,
    borderColor: C.terracotta,
  },
  referralCard: {
    marginTop: 8,
    maxWidth: '82%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(166,93,64,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(166,93,64,0.2)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  referralText: {
    color: C.terracotta,
    fontSize: 13,
    fontWeight: '600',
  },
  ficheDownloadButton: {
    marginTop: 8,
    maxWidth: '90%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: C.deepGreen,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  ficheDownloadButtonDisabled: {
    opacity: 0.6,
  },
  ficheDownloadButtonText: {
    color: C.white,
    fontSize: 15,
    fontWeight: '700',
  },
  articleList: {
    marginTop: 8,
    gap: 6,
    width: '82%',
  },
  articleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.18)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  articleIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(26,60,52,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  articleTextWrap: {
    flex: 1,
  },
  articleTitle: {
    color: C.deepGreen,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  articleMeta: {
    color: 'rgba(74,47,39,0.72)',
    fontSize: 12,
    marginTop: 2,
  },
  locationAsk: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, backgroundColor: '#EDE3D2' },
  locationAskText: { fontSize: 14, fontWeight: '700', color: C.deepGreen },
  locationWrap: {
    width: '82%',
    marginTop: 8,
  },
  sourcesWrap: {
    width: '88%',
    marginTop: 8,
    gap: 4,
  },
  sourcesLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: C.terracotta,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 3,
  },
  sourceText: {
    flex: 1,
    fontSize: 14,
    color: C.copper,
    textDecorationLine: 'underline',
  },
  followUpsWrap: {
    width: '88%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  followUpChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: 'rgba(181,98,42,0.2)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  followUpDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.copper,
    opacity: 0.7,
  },
  followUpText: {
    color: C.deepGreen,
    fontSize: 13,
    fontWeight: '600',
  },
  typingBlock: {
    alignSelf: 'flex-start',
    marginBottom: 8,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.08)',
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  typingWrap: {
    flexDirection: 'row',
    gap: 5,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(74,47,39,0.3)',
  },
  discreteOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(245,241,230,0.68)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  discreteOverlayText: {
    color: C.deepGreen,
    fontSize: 14,
    fontWeight: '600',
  },
  registerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  registerLabel: { fontSize: 13, color: C.cocoa, marginRight: 2 },
  registerPill: {
    minHeight: 32,
    paddingHorizontal: 12,
    borderRadius: 99,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.16)',
    backgroundColor: 'rgba(26,60,52,0.04)',
  },
  registerPillActive: { backgroundColor: C.deepGreen, borderColor: C.deepGreen },
  registerPillText: { fontSize: 13, fontWeight: '600', color: C.deepGreen },
  registerPillTextActive: { color: C.beige },
  chipsSection: {
    paddingTop: 6,
    paddingBottom: 4,
  },
  categoryChipsScroll: {
    paddingHorizontal: 16,
    gap: 6,
    paddingBottom: 4,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(74,47,39,0.12)',
  },
  categoryChipActive: {
    backgroundColor: 'rgba(26,60,52,0.08)',
    borderColor: 'rgba(26,60,52,0.22)',
  },
  categoryChipText: {
    color: 'rgba(74,47,39,0.8)',
    fontSize: 16,
  },
  categoryChipTextActive: {
    color: C.deepGreen,
    fontWeight: '700',
  },
  topicChipsScroll: {
    paddingHorizontal: 16,
    gap: 7,
    paddingBottom: 4,
  },
  topicChip: {
    backgroundColor: C.white,
    borderWidth: 1.2,
    borderColor: 'rgba(26,60,52,0.14)',
    borderRadius: 99,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  topicChipText: {
    color: C.deepGreen,
    fontSize: 15,
  },
  quickActionsScroll: {
    paddingHorizontal: 16,
    paddingTop: 6,
    gap: 7,
  },
  quickActionChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#EDE3D2', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  quickActionChipText: { color: C.cocoa, fontSize: 16, fontWeight: '600' },
  chipsToggle: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 99,
    backgroundColor: 'rgba(26,60,52,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.16)',
  },
  chipsToggleOpen: {
    marginBottom: 8,
  },
  chipsToggleText: {
    color: C.deepGreen,
    fontSize: 15,
    fontWeight: '600',
  },
  recordingBanner: {
    marginHorizontal: 16,
    marginBottom: 6,
    borderRadius: 16,
    backgroundColor: C.deepGreen,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recordingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  recordingMicWrap: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordingPulse: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.terracotta,
    opacity: 0.35,
  },
  recordingMicCore: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordingTitle: {
    color: C.beige,
    fontSize: 14,
    fontWeight: '500',
  },
  recordingTimer: {
    color: 'rgba(245,241,230,0.7)',
    fontSize: 12,
    marginTop: 2,
  },
  recordingWaveform: {
    flexDirection: 'row',
    gap: 3,
    alignItems: 'center',
    height: 22,
  },
  recordingBar: {
    width: 3,
    height: 18,
    borderRadius: 99,
    backgroundColor: C.beige,
  },
  recordingActions: {
    flexDirection: 'row',
    gap: 8,
  },
  recordingActionMuted: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordingActionSend: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingImageCard: {
    marginHorizontal: 16,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.15)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  pendingImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  pendingImageText: {
    flex: 1,
    color: 'rgba(74,47,39,0.72)',
    fontSize: 13,
  },
  pendingImageClose: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(74,47,39,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrap: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 18,
    backgroundColor: C.beige,
  },
  // Clavier ouvert : le champ colle au clavier.
  inputWrapKeyboard: {
    paddingTop: 6,
    paddingBottom: 6,
  },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, backgroundColor: '#FFFFFF', borderRadius: 26, paddingLeft: 16, paddingRight: 6, paddingTop: 6, paddingBottom: 6 },
  inputIconButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#EDE3D2', alignItems: 'center', justifyContent: 'center' },
  input: {
    flex: 1,
    maxHeight: 90,
    color: C.cocoa,
    // 16 px au moins : en dessous, Safari zoome sur le champ à la saisie.
    fontSize: 16,
    lineHeight: 22,
    paddingVertical: 8,
    // Version web : pas de cadre bleu de focus autour du champ.
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(26,60,52,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonActive: {
    backgroundColor: C.deepGreen,
    shadowColor: C.deepGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 4,
  },
  voicePlayer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 180,
  },
  voiceButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceButtonUser: {
    backgroundColor: 'rgba(245,241,230,0.18)',
  },
  voiceButtonBot: {
    backgroundColor: 'rgba(26,60,52,0.08)',
  },
  voiceBars: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: 28,
  },
  voiceBar: {
    width: 3,
    borderRadius: 99,
  },
  voiceDuration: {
    minWidth: 28,
    textAlign: 'right',
    fontSize: 9,
  },
  voiceDurationUser: {
    color: 'rgba(245,241,230,0.78)',
  },
  voiceDurationBot: {
    color: 'rgba(74,47,39,0.72)',
  },
});
