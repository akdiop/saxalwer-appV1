import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Audio, InterruptionModeIOS } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { speak as speakFluent, stopSpeech } from '../utils/speech';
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
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { LocationFinder } from '../components/article/LocationFinder';
import UrgencyBadge from '../components/UrgencyBadge';
import type { UrgencyLevel } from '../constants/urgency';
import { confirmAction, notify } from '../utils/confirm';
import { secureStorage } from '../utils/secureStorage';
import {
    useApp,
    type GoalId,
    type LifeSituation,
    type PersonalizationContext,
    type SensitiveOrientationSession,
    type UserProfile,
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
import {
    detectSensitiveChatIntent,
    getSensitiveChatFollowUpOptions,
    getSensitiveChatSupportLines,
    getSensitiveLocationTags,
} from '../utils/sensitiveOrientation';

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
    labelWo: 'Waajal consultation bi',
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
    labelWo: 'Jël rendez-vous',
  },
];

const CHAT_HISTORY_KEY = 'saxalwer_chat_history';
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
  locationTags?: string[];
  audioUri?: string;
  audioDuration?: number;
  // `route` : au lieu d'envoyer le libellé comme message, la puce NAVIGUE vers
  // un écran (ex. mise en lien humaine « bajenu gox » depuis un parcours de
  // crise). Sans route, comportement inchangé (le texte est envoyé au chat).
  followUpOptions?: { fr: string; wo: string; route?: string }[];
  imageUri?: string;
  referToProfessional?: boolean;
  sources?: { title: string; url: string }[];
  urgencyLevel?: UrgencyLevel;
  // Langue effective de CE message (détectée à partir du message de
  // l'utilisatrice qui l'a déclenché), utilisée pour la lecture vocale et
  // pour réafficher les puces de suivi dans la bonne langue quand elle
  // diffère du réglage global de l'application. Absent sur les messages plus
  // anciens (ex. message d'accueil) : on retombe alors sur le réglage global.
  lang?: 'fr' | 'wo';
  // Présent quand ce message propose de télécharger la fiche de consultation
  // (symptômes + questions accumulés dans la conversation).
  consultationFiche?: { symptomsCount: number; questionsCount: number };
  /** Origine de la réponse, pour la mesure d'usage (jamais le contenu). */
  engine?: 'generative' | 'rules';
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
  /**
   * Intention informative (« c'est quoi... », « quelles méthodes... ») : le
   * questionnaire symptôme ne se déclenche pas, la demande retombe sur les
   * définitions/articles. Une question d'information n'est pas un symptôme.
   */
  informationalGuard?: RegExp;
  /**
   * Signaux de problème qui priment sur informationalGuard : « j'ai oublié ma
   * pilule, quelles sont mes options ? » reste un problème à trier même si la
   * tournure est interrogative.
   */
  problemSignal?: RegExp;
  /**
   * Amorce conversationnelle affichée AVANT toute question, au tout premier
   * contact avec le symptôme : une phrase d'empathie + un cadrage général et
   * rassurant (« plusieurs causes possibles, souvent bénignes »), sans nommer
   * de pathologie ni pousser d'emblée « va consulter ». On répond donc utile
   * tout de suite, puis on propose UNE seule précision — au lieu d'enchaîner
   * un interrogatoire de trois questions avant la moindre aide.
   */
  leadFr?: string;
  leadWo?: string;
  questionsFr: string[];
  questionsWo: string[];
  /**
   * Un détecteur par question (même index) : si le texte déjà fourni par
   * l'utilisatrice (message déclencheur ou réponse à une autre question)
   * matche, la question correspondante n'est pas reposée — elle est jugée
   * déjà répondue. Évite de re-demander une intensité ou une durée déjà
   * données spontanément dans le premier message.
   */
  detectors: RegExp[];
  /**
   * Réponses rapides proposées sous certaines questions (même index ;
   * null = saisie libre uniquement). Taper une puce envoie son texte comme
   * une réponse normale.
   */
  quickReplies?: ({ fr: string; wo: string }[] | null)[];
  /**
   * Signal de gravité cherché dans l'ensemble des réponses. Regex avec \b
   * plutôt qu'une liste de sous-chaînes : l'ancien includes('4') marquait
   * « depuis 4 jours » ou « 24 heures » comme grave.
   */
  severePattern: RegExp;
  articleIds: number[];
  locationTags: string[];
  /** Pathologie de référence (data/pathologyTriggers.ts) utilisée pour graduer la sévérité en 5 paliers. */
  pathologyId: number;
  /** Pathologie plus grave à utiliser quand severePattern matche (même rubrique). */
  severePathologyId: number;
};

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
 * Intègre une nouvelle réponse utilisateur dans l'état d'un flux en cours :
 * remplit la question actuellement en attente avec `userText`, puis relit
 * `userText` avec applyDetectors pour voir si elle répond aussi, en passant,
 * à une question pas encore posée (ex. répondre "au bas-ventre depuis 3
 * jours, c'est insupportable" à la toute première question couvre aussi la
 * durée et l'intensité). Utilisée à l'identique par generateLocalResponse et
 * generateResponse pour ne jamais diverger sur l'état d'un même flux.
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

/**
 * L'utilisatrice veut sortir du questionnaire (« stop », « non merci »,
 * « laisse tomber »). Match sur le message entier pour ne pas confondre avec
 * une vraie réponse qui contiendrait ces mots (« non merci pas de fièvre »).
 */
const FLOW_CANCEL_PATTERN =
  /^\s*(stop|annuler?|laisse\s*tomber|non\s*merci|rien|c'est\s*bon|ça\s*va|autre\s*chose|bàyyi(\s*ko)?)\s*[.!]?\s*$/i;

/**
 * Mots-marqueurs wolof choisis pour ne quasiment jamais apparaître comme mot
 * isolé dans une phrase française courante (pronoms/particules/verbes wolof
 * de base, pas des emprunts au français) — y compris les tout premiers mots
 * qu'on tape spontanément pour décrire un symptôme (« am naa... », « dama
 * am... », « bu la metti... »), qui manquaient à une première version de
 * cette liste et faisaient passer à tort des messages clairement wolof pour
 * indétectables. Sert à détecter dans QUELLE langue l'utilisatrice vient
 * d'écrire, pour que l'assistante réponde dans cette langue plutôt que de
 * suivre uniquement le réglage global de l'application.
 */
const WOLOF_MARKERS =
  /\b(naka|dëgg|degg|jàng|jang|xamul|xamuma|xam(?:oo|ngoo)?|dama|damay|dafa|dañu|nga|nañu|nanu|ngeen|moo|maa|ñu|ñoo|yaw|yow|ndax|waaw|déedéet|deedeet|bëgg|begg|bëggoon|soxla|mën|men|mënu|menu|dinaa|dinga|dina|leegi|léegi|jigéen|jigeen|góor|goor|doom|yaram|feebar|garab|liggéey|jamono|kañ|xool|laaj|wax|waxtaan|sama|seen|bopp|kenn|lépp|lepp|itam|walla|rekk|sax|ci|ak|bu|su|war|am|naa|koo|def|defal|mel|metti|metit|sonn|suba|guddi|demb|ëllëg|tey|bés|xale|jàpp|dëkk|dund|amul)\b/i;

/**
 * Détection légère de la langue d'un message (français / wolof) : renvoie
 * `true` (wolof), `false` (français) ou `null` si le signal est trop faible
 * (message court, purement numérique, ou aucun marqueur net) — dans ce cas
 * l'appelant garde la langue de la conversation en cours plutôt que de
 * trancher à tort. La liste évite volontairement tout mot qui existe aussi
 * en français (la, du, le, un...) : un seul marqueur wolof reconnu suffit
 * donc à trancher, sans risque de faux positif sur une phrase française.
 */
function detectMessageLanguage(text: string): boolean | null {
  const trimmed = text.trim();
  if (trimmed.length < 4 || /^[\d\s.,!?;:()%€/+-]+$/.test(trimmed)) {
    return null;
  }
  return WOLOF_MARKERS.test(trimmed) ? true : null;
}

/**
 * Le texte principal d'un message est déjà rédigé dans la langue détectée
 * (generateResponse/generateLocalResponse en tiennent compte via leur
 * paramètre overrideWo). Les puces de suivi et les cartes d'article, elles,
 * stockent les DEUX langues et ne sont résolues qu'à l'affichage, avec le
 * réglage global de l'application (`wo` du composant) — pas la langue de ce
 * tour. Quand les deux diffèrent, on permute ici fr/wo sur une copie
 * superficielle du message pour que l'affichage retombe quand même sur la
 * bonne langue, sans toucher au code de rendu ni à getAdaptiveFollowUpOptions.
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

/**
 * Déclenche le mode « fiche de consultation » : l'assistante liste les
 * symptômes déjà calibrés (via le questionnaire habituel) et les questions
 * libres accumulées, propose de les compléter, puis génère un PDF
 * téléchargeable à présenter au médecin. FR + amorce wolof.
 */
const FICHE_REQUEST_PATTERN =
  /\b(fiche( de)?( consultation| m[ée]decin)?|r[ée]sum[ée].*(m[ée]decin|consultation)|pr[ée]parer?.*(ma |une )?consultation|liste(r)?.*mes sympt[ôo]mes|carnet de (consultation|sant[ée])|pr[ée]senter?.*(m[ée]decin)|t[ée]l[ée]charger?.*(ma |la )?fiche|g[ée]n[èe]re?.*(ma |la )?fiche|ajouter?.*(un sympt[ôo]me|une question|une fiche)|bindal sama fiche|waajal sama xayma)\b/i;

/**
 * Message signalant la fin de la liste, dans le mode fiche : soit une clôture
 * explicite (« terminé », « c'est tout »), soit un nouvel appel direct à
 * générer la fiche.
 */
const FICHE_DONE_PATTERN =
  /^\s*(c'est (tout|bon|pr[êe]t)|termin[ée]e?|voil[àa]|c'est fini|rien d'autre|non merci|set na)\s*[.!]?\s*$|g[ée]n[èe]re?.*(ma |la )?fiche|defar.*fiche/i;

/** Topic (interne, non affiché) sous lequel les doutes/questions listés en mode fiche sont enregistrés. */
const FICHE_QUESTION_TOPIC = 'Fiche de consultation';

/**
 * Marqueur de signalement à la première personne : distingue « j'ai des
 * bouffées de chaleur » (un vécu réel, à trier) de « quels sont les
 * traitements pour les bouffées de chaleur » (une question informative qui
 * MENTIONNE le même mot sans le vivre). Utilisé comme problemSignal pour les
 * flux dont l'informationalGuard doit rester actif malgré la présence du mot
 * symptôme dans une question — sinon la simple mention du mot dans une
 * demande d'information suffit à désactiver le guard et à imposer, à tort, le
 * questionnaire local plutôt qu'une réponse conversationnelle directe.
 */
const FIRST_PERSON_SYMPTOM =
  /\b(j'ai|j'en\s+ai|je\s+ressens|je\s+souffre|je\s+n'?arrive\s+pas|ça\s+me|ca\s+me|depuis\s+que\s+j'ai|dama|am\s+naa|damay)\b/i;

/**
 * Tournures informatives génériques (FR + amorce wolof), communes à tous les
 * sujets : « qu'est-ce que... », « comment soulager... », « que faire si... »,
 * « existe-t-il... », « pourquoi... », etc. Base commune réutilisée par
 * l'informationalGuard de chaque flux — cf. buildInfoGuard.
 */
const GENERIC_INFO_PATTERNS =
  "c'est\\s*quoi|qu'est[- ]ce|quel(?:le)?s?\\s+(sont|est)|comment\\s+(soulager|g[ée]rer|faire|traiter|savoir|reconna[iî]tre|[ée]viter|pr[ée]venir|se\\s+passe)|que(?:l)?\\s*faire|qu[oe]i\\s+faire|existe[- ]t[- ]il|y\\s+a[- ]t[- ]il|peu[tx][- ](on|tu)|combien\\s+de\\s+temps|est[- ]ce\\s+que|est[- ]ce\\s+(dangereux|grave|normal)|pourquoi|expli(que|cation)|\\blan\\s*mooy\\b|\\bnaka\\s+la[a]?\\b";

/**
 * Construit l'informationalGuard d'un flux : la base générique ci-dessus,
 * plus des tournures propres au sujet (ex. « signes d'ovulation » pour la
 * fertilité). Toujours combiné à FIRST_PERSON_SYMPTOM comme problemSignal :
 * un vécu réel à la première personne prime toujours sur la question
 * informative, même si elle est formulée de façon interrogative.
 */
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
 * Détecte un changement de sujet en plein questionnaire : le message évoque
 * un AUTRE symptôme (« en fait j'ai aussi de la fièvre » pendant les
 * questions sur les pertes) et ne ressemble pas à une réponse à la question
 * en attente (son détecteur ne matche pas). Dans ce cas on ne doit pas
 * l'avaler comme réponse — on propose de changer de sujet ou de continuer.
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
 * Réponse dédiée au parcours conception : volontairement rassurante et graduée
 * dans le temps. Ne colle JAMAIS l'étiquette « infertilité » sur l'utilisatrice.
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
  /**
   * Réponse déjà rédigée de bout en bout (typiquement l'assistante générative,
   * qui gère elle-même le ton, la réassurance et la sensibilité) : on n'y colle
   * aucun préambule, on applique seulement les adaptations de vocabulaire.
   */
  skipPreamble?: boolean;
};

type FollowUpOption = { fr: string; wo: string };

const URGENT_KEYWORDS = [
  'urgence',
  'urgent',
  'hémorragie',
  'hemorragie',
  'saignement abondant',
  'beaucoup de sang',
  'douleur intense',
  'douleur insupportable',
  // Formes verbales et racines : « je me suis évanouie », « je saigne
  // énormément »... doivent déclencher autant que les formes nominales.
  'évanoui',
  'evanoui',
  'malaise',
  // "fièvre" seule n'est plus ici : elle a désormais son propre flux de
  // triage (SYMPTOM_FLOWS) qui pose 3 questions de calibrage avant de
  // conclure, plutôt que de traiter systématiquement toute fièvre — même
  // légère et isolée — comme une urgence immédiate.
  'je saigne beaucoup',
  'saigne énormément',
  'saigne enormement',
  'saigne trop',
  'perds beaucoup de sang',
  'perds connaissance',
  'perdu connaissance',
  // « viol », « agression », « violence » ne sont plus ici : les violences
  // basées sur le genre ont désormais leur propre parcours de crise dédié
  // (detectCrisisIntent), compatissant et orienté ressources, plutôt qu'un
  // message d'urgence générique.
  'impossible de respirer',
  'mal à respirer',
  'mal a respirer',
];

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

// Détection prioritaire de crise, en tête de tout le pipeline : les idées
// suicidaires et les violences basées sur le genre (VBG) ne doivent JAMAIS
// suivre le triage symptôme générique ni partir vers l'assistante distante.
// Réponse déterministe, compatissante, orientée sécurité.
type CrisisKind = 'suicide' | 'violence' | 'ambiguous';

// ⚠️ SÛRETÉ : un signal manqué (suicide/VBG) est bien plus grave qu'un faux
// positif (qui ne fait qu'afficher un message de soutien). On privilégie donc
// délibérément la SENSIBILITÉ (couvrir large, tournures indirectes, wolof) à la
// précision, et on N'AJOUTE PAS de suppression par négation.
// ⚠️ LEXIQUE WOLOF À FAIRE VALIDER par une locutrice native / experte SSR avant
// production : une traduction approximative peut créer des faux négatifs.
//
// Le texte est normalisé (minuscules, accents retirés) avant le test, pour
// que « bëgg naa dee » et « begg naa dee » (tapé sans accent, cas courant sur
// clavier basique) soient détectés de façon identique — les motifs ci-dessous
// sont donc écrits sans accent.
function normalizeCrisisText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

const SUICIDE_ALTERNATIVES = [
  'suicid\\w*',
  'me\\s*suicider',
  'me\\s*tuer',
  'me\\s*faire\\s*du\\s*mal',
  // "plus/pas envie de vivre", en tolérant quelques mots insérés
  // ("je n'ai plus tellement envie de vivre").
  '(?:plus|pu|pas)(?:\\s+\\w+){0,3}\\s*envie\\s*de\\s*vivre',
  'envie\\s*de\\s*mourir',
  'veux\\s*mourir',
  '(?:veux|voudrais)\\s*plus\\s*(?:vivre|etre\\s*la|me\\s*reveiller)',
  '(?:envie\\s*de|pense[r]?\\s*a)\\s*disparaitre',
  'plus\\s*rien\\s*n\'?a\\s*(?:de\\s*sens|d\'?importance)',
  '(?:ca|ce)\\s*serait\\s*plus\\s*simple\\s*si.{0,20}plus\\s*la\\b',
  'en\\s*finir',
  'mettre\\s*fin\\s*a\\s*(?:ma\\s*vie|mes\\s*jours)',
  'idees?\\s*noires?',
  'me\\s*supprimer',
  '(?:j\'?en\\s*)?peux\\s*plus',
  'bout\\s*de\\s*(?:nerfs?|forces?|rouleau)',
  'plus\\s*la\\s*force',
  'que\\s*ca\\s*(?:s\'?arrete|finisse)',
  'la\\s*vie\\s*ne\\s*(?:vaut|sert)',
  // Wolof
  'begg(?:uma|u\\s*ma)?\\s*dund',
  'begg\\s*naa\\s*dee',
].join('|');

const VIOLENCE_ALTERNATIVES = [
  'viole?es?',
  'm\'?a\\s*violee?',
  'me\\s*viole',
  'agressee?',
  'agression',
  'excision',
  'mutilation\\s*genitale',
  'mgf',
  'mariage\\s*forcee?',
  'il\\s*(?:me|m\'?)\\s*(?:frappe|bat|tape|force|oblige|maltraite|fait\\s*mal)',
  'on\\s*m\'?a\\s*forcee?',
  'me\\s*bat\\b',
  'me\\s*frappe',
  // Formes sans "il" — importantes pour la coercition conjugale/reproductive
  // ("mon mari me force à...") qui n'utilise pas forcément ce pronom.
  'me\\s*force\\b',
  'me\\s*tape\\b',
  'm\'?oblige\\b',
  'tabassee?',
  'battue?',
  'coups?\\b',
  'maltrait\\w*',
  'abusee?\\s*sexuel',
  'violences?',
  'victime',
  // Peur d'un proche : pas seulement le conjoint.
  'peur\\s*de\\s*(?:mon|ma)\\s*(?:mari|jekker|conjoint|pere|frere|belle[\\s-]famille|belle[\\s-]mere|beau[\\s-]pere)',
  // Coercition reproductive : empêcher/forcer sur la contraception ou une grossesse.
  '(?:refuse|veut\\s*pas|empeche\\w*|interdit\\w*).{0,20}(?:contraception|pilule|preservatif|me\\s*protege)',
  'cache\\w*\\s*mes\\s*pilules?',
  // Contrôle coercitif / menaces, sans coup nécessairement.
  'controle\\s*tout\\s*ce\\s*que\\s*je\\s*fais',
  'ai\\s*pas\\s*le\\s*droit\\s*de\\s*sortir',
  'menace\\s*de\\s*me\\s*quitter',
  'me\\s*surveille',
  // Wolof
  'jekker.{0,25}door',
  'danu\\s*ma\\s*door',
].join('|');

// Appels à l'aide très courts et non spécifiques ("SOS", "aidez-moi" seul)
// qui ne contiennent aucun mot-clé identifiable ci-dessus, mais méritent quand
// même une réponse orientée sécurité plutôt qu'un silence ou un renvoi vers
// Gemini. Volontairement ancré début/fin (^...$) pour ne pas se déclencher
// sur une phrase plus longue et non ambiguë du type "aide-moi à comprendre".
const BARE_SOS_PATTERN =
  /^[\s!.?]*(?:sos|aidez[\s-]?moi|aide[\s-]?moi|au\s*secours|help|ndimbal(?:\s*ma)?)[\s!.?]*$/i;

const CRISIS_PATTERNS: { kind: CrisisKind; pattern: RegExp }[] = [
  { kind: 'suicide', pattern: new RegExp(`\\b(?:${SUICIDE_ALTERNATIVES})\\b`, 'i') },
  { kind: 'violence', pattern: new RegExp(`\\b(?:${VIOLENCE_ALTERNATIVES})\\b`, 'i') },
];

const detectCrisisIntent = (text: string): CrisisKind | null => {
  const normalized = normalizeCrisisText(text);
  for (const { kind, pattern } of CRISIS_PATTERNS) {
    if (pattern.test(normalized)) {
      return kind;
    }
  }
  if (BARE_SOS_PATTERN.test(text.trim())) {
    return 'ambiguous';
  }
  return null;
};

const CRISIS_MESSAGES: Record<CrisisKind, { fr: string; wo: string }> = {
  suicide: {
    fr: `Merci de m'avoir confié ça — c'est courageux, et je veux que tu saches que ta vie compte. Ce que tu ressens en ce moment est très lourd, mais tu n'as pas à le porter seule, et cela peut s'apaiser avec de l'aide.\n\nSi tu penses à te faire du mal, parle à quelqu'un maintenant : une personne de confiance près de toi, ou un service d'aide.\n• SAMU (urgences médicales) : ${SENEGAL_EMERGENCY.samu}\n• Danger immédiat : ${SENEGAL_EMERGENCY.police} (police), ou va aux urgences les plus proches.\n\nJe reste là. Si tu veux, dis-moi ce qui pèse le plus en ce moment — sans jugement.`,
    wo: `Jërëjëf ci sa wóolu ma — fit la, te bëgg naa nga xam ne sa dund am na solo. Li ngay yëg léegi dafa diis lool, waaye doo ko yenu sa bopp, te man na dal ak ndimbal.\n\nSu fekkee dangay xalaat a def sa bopp lu bon, wax ak kenn léegi : nit ku la wóolu, walla benn service ndimbal.\n• SAMU (urgences) : ${SENEGAL_EMERGENCY.samu}\n• Su am risku bu tar : ${SENEGAL_EMERGENCY.police} (alkaati), walla dem urgences yi gën a jege.\n\nMaa ngi fi ak yow. Soo bëggee, wax ma lu la gën a diisal léegi — du ma la àtte.`,
  },
  violence: {
    fr: `Ce que tu vis n'est pas ta faute, et tu as le droit d'être protégée, soignée et écoutée. Merci de ta confiance — ici, c'est confidentiel.\n\nSi tu es en danger immédiat, mets-toi en lieu sûr et appelle le ${SENEGAL_EMERGENCY.police} (police) ou le ${SENEGAL_EMERGENCY.samu} (SAMU).\n\nPour être accompagnée — soins, écoute, tes droits — tu peux te tourner vers une structure de santé ou une association de soutien aux femmes. Je peux t'aider à trouver un lieu près de toi.\n\nTu n'as pas à tout décider maintenant, ni à tout raconter d'un coup. Dis-moi seulement comment je peux t'aider.`,
    wo: `Li ngay dund du sa tooñ, te am nga yelleef ci nga aar la, faj la te déglu la. Jërëjëf ci sa wóolu — fii, sutura la.\n\nSu fekkee am nga risku bu tar léegi, dem fu wóor te woo ${SENEGAL_EMERGENCY.police} (alkaati) walla ${SENEGAL_EMERGENCY.samu} (SAMU).\n\nNgir ñu dimbali la — faj, déglu, sa yelleef — man nga jëm ci benn ker wu jamm walla benn mbootaay bu dimbali jigéen. Man naa la dimbali gis fu jege ci yow.\n\nDoo war a dogal lépp léegi, doo war a wax lépp benn yoon. Wax ma rekk naka laa la mën a dimbali.`,
  },
  // Appel à l'aide trop bref pour savoir s'il s'agit d'une urgence médicale,
  // d'idées suicidaires ou de violences : on ne présume de rien, on reste
  // rassurante et on donne quand même les numéros, sans attendre d'en savoir
  // plus.
  ambiguous: {
    fr: `Je suis là. Dis-m'en un peu plus si tu peux, pour que je t'aide au mieux — il n'y a pas de mauvaise façon de le faire.\n\nSi c'est urgent maintenant : SAMU ${SENEGAL_EMERGENCY.samu}, Police ${SENEGAL_EMERGENCY.police}. Tu peux aussi te rapprocher d'une Bajenu Gox ou du centre de santé le plus proche.\n\nPrends le temps qu'il te faut, je reste avec toi.`,
    wo: `Maa ngi fi ak yow. Wax ma lu doy ci li ngay dund, ngir man naa la dimbali ci jamu — amul yoon bu bon ngir wax ko.\n\nSu fekkee urgence la léegi : SAMU ${SENEGAL_EMERGENCY.samu}, Alkaati ${SENEGAL_EMERGENCY.police}. Man nga jëm itam ci benn Bajenu Gox walla dëkk santé bi gën a jege.\n\nJël waxtu wi la soxla, maa ngi fi ak yow.`,
  },
};

// L'assistante générative (Gemini) peut elle-même juger une situation
// "urgence" (severity: 'urgence') sans que le filtre déterministe
// (detectCrisisIntent) ait rien détecté en amont — auquel cas son message
// n'est jamais garanti de contenir un vrai numéro d'urgence : le prompt lui
// interdit justement d'en inventer un. On complète donc systématiquement sa
// réponse avec les mêmes numéros que le parcours de crise déterministe,
// plutôt que de laisser la sévérité "urgence" purement cosmétique.
const EMERGENCY_ESCALATION_SUFFIX = {
  fr: `📞 Si c'est une urgence maintenant : SAMU ${SENEGAL_EMERGENCY.samu}, Police ${SENEGAL_EMERGENCY.police}. Tu peux aussi te rapprocher d'une Bajenu Gox ou du centre de santé le plus proche.`,
  wo: `📞 Su fekkee urgence la léegi : SAMU ${SENEGAL_EMERGENCY.samu}, Alkaati ${SENEGAL_EMERGENCY.police}. Man nga jëm itam ci benn Bajenu Gox walla dëkk santé bi gën a jege.`,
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
    wo: 'Contraception moo di tannal bu dal ci sa yaram. Pilule, implant, DIU, preservatif, methodes naturelles.',
  },
  2: {
    fr: "Un bon suivi prénatal, une alimentation équilibrée et un soutien émotionnel sont essentiels.",
    wo: 'Suivi prenatal bu baax, lekk bu sell ak ndimbal dagnuy am solo.',
  },
  3: {
    fr: "L'ovulation survient généralement 14 jours avant les règles. Glaire claire, légère douleur au bas-ventre.",
    wo: 'Ovulation dafay am ci fukk ak nent fan balaa regles yi.',
  },
  4: {
    fr: "Le dépistage régulier est essentiel : beaucoup d'IST sont silencieuses mais traitables.",
    wo: 'Depistage bu siiw am na solo : IST yu bari danyu siiw waaye men nanu ko faj.',
  },
  5: {
    fr: "L'endométriose touche environ 1 femme sur 10. Un diagnostic précoce permet une meilleure prise en charge.",
    wo: 'Endometriose dafay am ci 1 jigeen ci 10. Diagnostic bu gaaw dafay dimbali.',
  },
  6: {
    fr: "Le SMOP (nouveau nom du SOPK) peut provoquer des cycles irréguliers, de l'acné, et parfois une prise de poids. C'est traitable.",
    wo: 'SMOP (tur wu bees wu SOPK) men na def cycles yuy yees, acne, ak epp ci tolluwaayu yaram.',
  },
  7: {
    fr: "Les changements d'humeur, la fatigue et les défis de l'allaitement sont normaux. Prends soin de toi.",
    wo: 'Humeur buy soppi, nuul ak jafe-jafe ci allaitement dagnu normal.',
  },
  8: {
    fr: 'La ménopause est une transition naturelle. Des solutions existent pour chaque symptôme.',
    wo: 'Menopause mooy waxtu bu yaram bi di soppi, du feebar. Am na solution ci lepp.',
  },
  9: {
    fr: "L'infertilité touche femmes et hommes. La PMA offre des solutions.",
    wo: 'Infertilite dafa am ci jigeen ak goor. PMA am na solutions.',
  },
  10: {
    fr: 'Les maladies chroniques nécessitent un suivi spécifique pendant la vie reproductive.',
    wo: 'Feebar yu gudd soxla na suivi bu baax ci sa dund.',
  },
  11: {
    fr: 'Le cancer du col est presque entièrement évitable grâce au dépistage et à la vaccination HPV.',
    wo: 'Cancer col uterus men nanu ko jiitu ci depistage ak vaccination HPV.',
  },
  12: {
    fr: "L'autopalpation mensuelle et la mammographie régulière sauvent des vies.",
    wo: 'Autopalpation ci weer wu nekk ak mammographie dagnuy musal dund.',
  },
  13: {
    fr: 'Consulte rapidement si tu remarques des saignements inhabituels ou douleurs persistantes.',
    wo: 'Dem tabax bu gaaw bu gisee saignement wala douleur bu yagg.',
  },
};

const SYMPTOM_FLOWS: SymptomFlow[] = [
  // Les flux ci-dessous sont volontairement placés avant le flux générique
  // "douleur" quand ils partagent un mot-clé avec lui (ex. la dyspareunie
  // contient souvent "douleur") : SYMPTOM_FLOWS.find() retient le premier
  // flux qui matche, donc le cas le plus spécifique doit passer en premier.
  {
    id: 'fievre',
    labelFr: 'la fièvre',
    labelWo: 'fièvre bi',
    leadFr:
      "Je comprends, la fièvre peut inquiéter. C'est souvent le signe que ton corps combat quelque chose, et dans bien des cas ça reste bénin et passager. Pour t'orienter au mieux, j'ai juste besoin d'un repère :",
    leadWo:
      "Dégg naa la. Fièvre man na la jaaxal, waaye ci lu bari yaram wi mooy xeex feebar rekk te du lu réy. Ngir ma gëna la wër, damaa soxla benn repère rekk :",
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
      'Xam nga sa température ? Ndax dafa xóot (38°C walla ëpp) ?',
      'Am nga itam metit ci biir walla pertes yu bees ?',
      'Ndax yagg na fièvre bi ?',
    ],
    detectors: [
      /\b(3[7-9]|4[0-2])(?:[.,]\d)?\s*°?c?\b|fièvre\s*(légère|élevée|haute|forte)/i,
      /\b(bas-ventre|ventre|pertes?|douleurs?)\b/i,
      /\b(\d+\s*(jour|jours|heure|heures)|depuis|hier|aujourd'hui)\b/i,
    ],
    quickReplies: [
      [
        { fr: 'Oui, 38°C ou plus', wo: 'Waaw, 38°C walla ëpp' },
        { fr: 'Non, moins de 38°C', wo: 'Déedéet, dees 38°C' },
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
    labelWo: 'metit ci jëkkër',
    leadFr:
      "Merci de m'en parler, ce n'est pas toujours facile à aborder. Des douleurs pendant les rapports sont fréquentes et ont souvent une cause simple qu'on peut soulager. Pour mieux cerner :",
    leadWo:
      "Jërëjëf ci sa wax ji, du lu yomb a wax. Metit ci jëkkër dafa bari te ci lu bari am na lu ko waral lu yomb a faj. Ngir ma gëna xam :",
    trigger: /\b(dyspareunie|pénétration|penetration|rapports?.*douleur|douleur.*rapports?|mal.*pendant.*rapports?)\b/i,
    informationalGuard: buildInfoGuard("causes?\\s+d[eu']"),
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      "La douleur est-elle plutôt à l'entrée (brûlure) ou plus profonde ?",
      'As-tu aussi des pertes avec une odeur inhabituelle ou des démangeaisons ?',
      'As-tu des saignements après les rapports ?',
    ],
    questionsWo: [
      "Metit bi mu nekk ci ubbeeku (tàng) walla ci biir bu xóot ?",
      'Am nga itam pertes yu am semm bu bees walla yiir ?',
      'Am nga saignement ginnaaw jëkkër ?',
    ],
    detectors: [
      /\b(entrée|superficiel(?:le)?|brûlure|profond(?:e)?)\b/i,
      /\b(pertes?|odeurs?|démangeaisons?)\b/i,
      /\b(sang|saign\w*)\s*(après|apres)|pas\s*de\s*saignement|aucun\s*saignement/i,
    ],
    quickReplies: [
      [
        { fr: "À l'entrée (brûlure)", wo: 'Ci ubbeeku (tàng)' },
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
      "Bul tiit, dinanu ko xool ndaw. Su fekkee fàtte walla effets yu ngay yëg, li ngay def du benn. Wax ma rekk :",
    trigger: /\b(pilule|contraceptifs?|contraception)\b/i,
    // « Quelles sont les méthodes de contraception ? » est une demande
    // d'information, pas un problème à trier : sans signal de problème
    // (oubli, effets, douleur...), on laisse la bibliothèque répondre.
    // « quels? » (masculin) manquait à côté de « quelles? » (féminin) : une
    // question au masculin ("quels sont les moyens...") ne matchait pas.
    informationalGuard: /\b(quel(?:le)?s?|options?|méthodes?|choisir|comparer|comment\s*(ça\s*marche|choisir)|c'est\s*quoi|qu'est[- ]ce)\b/i,
    problemSignal: /\b(oubli\w*|fàtte|effets?|douleurs?|mal|saign\w*|vomi\w*|poitrine|jambe|retard|nausées?)\b/i,
    questionsFr: [
      'As-tu oublié ta pilule, ou ressens-tu des effets depuis que tu la prends ?',
      "Si c'est un oubli : combien d'heures ou de jours de retard, et as-tu eu un rapport non protégé depuis ?",
      "Si ce sont des effets : as-tu une douleur à la poitrine, un essoufflement, ou une douleur/gonflement d'une jambe ?",
    ],
    questionsWo: [
      'Ndax fàtte nga sa pilule, walla am nga effets bu ko jël ?',
      'Su fekkee fàtte : naata waxtu walla bés yagg, te am nga rapport bu amul protection ginnaaw ?',
      'Su fekkee effets : am nga metit ci dënn, ñàkk souffle, walla metit/yokk ci tànk ?',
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
        { fr: 'Oui (poitrine, souffle ou jambe)', wo: 'Waaw (dënn, souffle walla tànk)' },
        { fr: 'Non, aucun de ces signes', wo: 'Déedéet, kenn ci yii' },
      ],
    ],
    severePattern: /\b(poitrine|essoufflement|jambe|gonflement)\b|non\s*protégé|sans\s*protection/i,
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
      "Dégg naa ne dafa la sonal. Metit man na jóge ci say règles, ci ovulation, ci tension walla ci infection — ci lu bari day wéy rekk te du lu réy. Ngir ma la dimbal :",
    // \b...\b avec "s?" : sans le pluriel, "douleurs"/"crampes" (formes les
    // plus courantes à l'écrit) ne matchaient pas le mot singulier et le
    // message sautait tout le questionnaire de triage.
    // metti/metit/mettit : variantes d'orthographe wolof observées à l'écrit
    // (pas de graphie unique standardisée côté utilisatrices) pour « douleur ».
    trigger: /\b(douleurs?|mal|maux|crampes?|metti|metit|mettit|yoor)\b/i,
    // Trigger volontairement très large ("mal", "douleurs"...) : sans guard,
    // presque toute question générale sur les douleurs de règles ("qu'est-ce
    // qui cause...", "comment soulager...") tombait dans le questionnaire.
    informationalGuard: buildInfoGuard("causes?\\s+d[eu']|origine\\s+d[eu']"),
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      'Où ressens-tu cette douleur ? (bas-ventre, poitrine, dos, tête...)',
      'Depuis combien de temps as-tu ces douleurs ?',
      "Sur une échelle de 1 à 5, comment évaluerais-tu l'intensité ?",
    ],
    questionsWo: [
      'Fan la douleur bi nekk ? (biir, poitrine, ginnaaw, bopp...)',
      'Ndax yagg na la ?',
      'Ci 1 ba 5, naka la ?',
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
        { fr: 'Depuis quelques jours', wo: 'Ay fan la' },
        { fr: "Depuis plus d'une semaine", wo: 'Lu ëpp ayubés' },
        { fr: "Depuis plus d'un mois", wo: 'Lu ëpp weer' },
      ],
      [
        { fr: '1 sur 5 (légère)', wo: '1 ci 5 (woyof)' },
        { fr: '2 sur 5', wo: '2 ci 5' },
        { fr: '3 sur 5', wo: '3 ci 5' },
        { fr: '4 sur 5', wo: '4 ci 5' },
        { fr: '5 sur 5 (insupportable)', wo: '5 ci 5 (metti lool)' },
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
    labelWo: 'saignement yi',
    leadFr:
      "Merci de me le signaler. Un saignement peut être tout à fait normal (règles, ovulation) ou mériter un avis selon le moment où il survient et son abondance. Pour mieux comprendre :",
    leadWo:
      "Jërëjëf ci sa wax. Saignement man na doon normal (règles, ovulation) walla soxla xalaat, ci li mu tolloo ak kañ la ñëw. Ngir ma gëna xam :",
    // "perte(s)" retiré volontairement : seul, ce mot désigne le plus souvent
    // des pertes vaginales (démangeaison/odeur), pas un saignement — le flux
    // démangeaison/pertes plus bas le couvre déjà. Le garder ici faisait
    // gagner ce flux-ci sur tout message évoquant des pertes, même sans
    // aucun mot lié au sang.
    // deret : mot wolof pour « sang », déjà utilisé dans tout le contenu
    // éducatif de l'appli mais absent de ce trigger jusqu'ici.
    trigger: /\b(saignements?|saigne|saigner|sang|deret|hémorragies?|taches?|bleeding)\b/i,
    informationalGuard: buildInfoGuard("causes?\\s+d[eu']|normal(?:es?)?"),
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      'Est-ce que ce saignement est en dehors de tes règles habituelles ?',
      'Quelle est la couleur ? (rouge vif, brun, rose)',
      'Depuis combien de temps cela dure-t-il ?',
    ],
    questionsWo: [
      'Ndax saignement bi di nekk biir sa regles wala ci biti ?',
      'Ban couleur la ? (xonq, socolaat, rose)',
      'Yagg na naata bes ?',
    ],
    detectors: [
      /\b(pendant|hors|en\s*dehors|entre\s*les\s*règles|avant\s*les\s*règles|après\s*les\s*règles|règles)\b/i,
      /\b(rouge\s*vif|brun|marron|rose|noir|clair)\b/i,
      /\b(\d+\s*(jour|jours|semaine|semaines|heure|heures)|depuis)\b/i,
    ],
    quickReplies: [
      [
        { fr: 'Pendant mes règles', wo: 'Ci sama règles' },
        { fr: 'En dehors de mes règles', wo: 'Ci biti sama règles' },
      ],
      [
        { fr: 'Rouge vif', wo: 'Xonq bu leer' },
        { fr: 'Brun', wo: 'Socolaat' },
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
    labelWo: 'pertes walla yiir',
    leadFr:
      "C'est une gêne très courante, tu n'as pas à en avoir honte. Les pertes changent naturellement au fil du cycle, mais certaines (odeur, couleur inhabituelle, démangeaisons) méritent qu'on y prête attention. Précise-moi :",
    leadWo:
      "Lii dafa bari, bul ci rus. Pertes yi dañuy soppiku ci cycle bi, waaye yenn (semm, couleur bu bees, yiir) dañu soxla teg-yëg. Wax ma :",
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
      'Fan la ? (zone intime, vulve, vagin)',
      'Am nga pertes yu bees (couleur, semm) ?',
      'Ndax yagg na la ?',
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
    labelWo: 'retard u règles',
    leadFr:
      "Je comprends que l'attente soit stressante. Un retard de règles peut avoir plein de causes : stress, fatigue, voyage, changement de poids ou d'alimentation, ou une grossesse. Rien n'est sûr à ce stade. Pour t'aider :",
    leadWo:
      "Dégg naa ne xaar bi man na la jaaxal. Retard u règles man na am ay causes yu bari : stress, sonn, tukki, coppite ci poids walla lekk, walla ëmb. Dara wóorul ba leegi. Ngir ma la dimbal :",
    trigger: /\b(retards?|règles.*pas|ñàkk.*règles|pas.*règles|absences?|aménorrhée)\b/i,
    informationalGuard: buildInfoGuard("causes?\\s+d[eu']"),
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      'Depuis combien de temps as-tu ce retard de règles ?',
      'As-tu eu des rapports sexuels non protégés récemment ?',
      "Ressens-tu d'autres symptômes ? (nausées, fatigue, seins sensibles)",
    ],
    questionsWo: [
      'Naata weer la naakk regles ?',
      'Am nga rapports sexuels bu naakk protection ?',
      'Am na lu la di am ? (nausee, nuul, sein buy metti)',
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
    labelWo: 'xalaat u ëmb',
    // Couvre les tournures courantes du désir d'enfant : « j'essaie de tomber
    // enceinte », « on essaye d'avoir un bébé/enfant/doom », « je n'arrive pas
    // à tomber enceinte », « infertilité ». Le \b initial est retiré des
    // alternatives à « essa… » car il empêchait toute correspondance quand le
    // mot est collé à une apostrophe mal saisie (« jessaie »).
    trigger: /\b(?:infertilit[ée]|infertile)\b|essa(?:ie|ye)\w*.*(?:enceinte|b[ée]b[ée]|enfant|doom)|arrive\s+pas.*enceinte|tomber\s+enceinte/i,
    // Question purement informative (« comment tomber enceinte plus vite ? »,
    // « quels sont les signes d'ovulation ? ») → réponse directe. Un vécu
    // personnel (« j'essaie depuis X mois ») ne contient aucune de ces
    // tournures et reste donc traité par le questionnaire, sans dépendre de
    // FIRST_PERSON_SYMPTOM (qui ne couvre pas « j'essaie »).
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
      'Naata weer ngeen di jéem am doom ?',
      'Ndax say cycles yi dañuy regular ?',
      'Am nga mas am IST walla metit pelvienne ba tay ?',
    ],
    detectors: [
      /\b(\d+\s*(mois|an|ans))\b/i,
      /\b(réguliers?|irréguliers?|reguliers?|irreguliers?)\b/i,
      /\b(ist|douleurs?\s*pelvienne|jamais|aucun)\b/i,
    ],
    quickReplies: [
      null,
      [
        { fr: 'Cycles réguliers', wo: 'Cycles yu regular' },
        { fr: 'Cycles irréguliers', wo: 'Cycles yu dul regular' },
      ],
      null,
    ],
    severePattern: /12\s*mois|un\s*an|2\s*ans|plusieurs\s*années|\bist\b|douleurs?\s*pelviennes?/i,
    articleIds: [9],
    locationTags: ['Gynecologie'],
    // pathologyId 0 (aucune pathologie) : pour un projet récent, le plancher
    // de sévérité du chemin distant reste "information" plutôt que de forcer
    // une orientation. severePathologyId 24 ne s'applique qu'après 12 mois
    // (severePattern). La synthèse locale, elle, est gérée par
    // buildConceptionReply, qui ne dit jamais « infertilité ».
    pathologyId: 0,
    severePathologyId: 24,
  },
  {
    id: 'nausees',
    labelFr: 'les nausées',
    labelWo: 'nausées yi',
    leadFr:
      "Les nausées sont épuisantes, je comprends. Elles sont fréquentes en début de grossesse, mais aussi liées à la digestion, au stress ou à la fatigue. Pour t'orienter au mieux :",
    leadWo:
      "Nausées yi dañuy sonal, dégg naa la. Dañu bari ci njàlbéenu ëmb waaye it man nañu jóge ci digestion, stress walla sonn. Ngir ma gëna la wër :",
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
      'Ndax dangay xalaat ne dangaa ëmb, walla xam nga ko ?',
      'Mën nga naan ndox te dëkk ko, walla dangay tuuru lépp ?',
      'Wàññiku nga diggante bii walla ñàkk nga pisu ?',
    ],
    detectors: [
      /\b(enceinte|grossesse|test\s*positif)\b/i,
      /\b(boire|garder|vomis\s*tout|rien\s*ne\s*reste|arrive\s*à)\b/i,
      /\b(poids|urines?|pisse|peu)\b/i,
    ],
    quickReplies: [
      null,
      [
        { fr: "J'arrive à garder l'eau", wo: 'Mën naa dëkk ndox mi' },
        { fr: 'Je vomis tout', wo: 'Dama tuuru lépp' },
      ],
      null,
    ],
    severePattern: /vomis\s*tout|rien\s*ne\s*reste|perdu\s*du\s*poids|très\s*peu|\b(faible|étourdie)\b|tuuru\s*lépp/i,
    articleIds: [128],
    locationTags: ['Maternite', 'Gynecologie'],
    // Pas de pathologie nommée pour une nausée de grossesse ordinaire (id
    // volontairement absent de data/pathologyTriggers.ts) : getMatchedPathology
    // renvoie alors null et buildExplanationText utilise sa formule générique
    // plutôt que de coller le nom d'une pathologie sur un symptôme banal.
    pathologyId: 0,
    severePathologyId: 28,
  },
  {
    id: 'menopause',
    labelFr: 'la ménopause',
    labelWo: 'ménopause bi',
    leadFr:
      "Ces changements font partie d'une transition naturelle, tu n'as rien fait de mal. Et il existe des solutions concrètes pour chaque inconfort. Pour te conseiller au mieux :",
    leadWo:
      "Coppite yii ci yoonu jamono bu yaram bi la bokk, defoo dara bu bon. Te am na solutions yu wóor ci jafe-jafe bu nekk. Ngir ma la digal bu baax :",
    trigger: /\b(bouffées?|chaleurs?|sueurs?|insomnies?|sécheresses?|ménopause|50|45)\b/i,
    // Les questions purement informatives (« quels traitements ? », « comment
    // soulager ? », « que faire contre... ? »...) doivent recevoir une réponse
    // conversationnelle directe, pas dérouler un questionnaire de symptômes
    // qu'elle ne décrit pas vivre elle-même. L'ancienne version de ce guard ne
    // reconnaissait que « c'est quoi »/« qu'est-ce » : toute autre tournure
    // informative (la grande majorité des questions naturelles) tombait dans
    // le triage local à tort — c'est ce qui rendait le parcours ménopause
    // « déconnecté » d'une vraie conversation.
    informationalGuard:
      /c'est\s*quoi|qu'est[- ]ce|quelles?\s+sont|quels?\s+(sont|traitements?|rem[èe]des?|solutions?|conseils?)|comment\s+(soulager|g[ée]rer|faire|traiter)|que(?:l|)\s*faire|qu[oe]i\s+faire|existe[- ]t[- ]il|y\s+a[- ]t[- ]il|peu[tx][- ](on|tu)|combien\s+de\s+temps|est[- ]ce\s+(dangereux|grave|normal)|pourquoi|expli(que|cation)|\blan\s*mooy\b|\bnaka\s+la[a]?\b/i,
    // Le problemSignal exige un vécu à la première personne, pas la simple
    // présence du mot symptôme (qui apparaît aussi dans une question purement
    // informative sur ce même symptôme).
    problemSignal: FIRST_PERSON_SYMPTOM,
    questionsFr: [
      'Quel âge as-tu ? Ces symptômes sont-ils récents ?',
      'Combien de bouffées de chaleur as-tu par jour environ ?',
      "Comment cela affecte-t-il ton quotidien ? (sommeil, humeur, énergie)",
    ],
    questionsWo: [
      'Naata at ngaa am ? Ndax symptomes yi bees nanu ?',
      'Naata bouffees de chaleur ngay am ci bes bi ?',
      'Naka mu di soppee sa dund ? (nelaw, humeur, doole)',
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
];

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
    questionWo: 'Ngir ma gena la dimbali, waxal ma sa waxtu :',
    options: [
      { fr: 'Je découvre la contraception', wo: 'Mangi foog xam contraception', refineKeywords: ['contraception', 'pilule'] },
      { fr: 'Je veux changer de méthode', wo: 'Begg naa soppi methode', refineKeywords: ['implant', 'stérilet'] },
      { fr: 'Contraception après accouchement', wo: 'Contraception gannaaw doom', refineKeywords: ['post-partum', 'contraception'] },
      { fr: 'Planning familial / couple', wo: 'Planning familial / jekeur', refineKeywords: ['planning familial'] },
    ],
  },
  grossesse: {
    questionFr: 'À quel stade es-tu ?',
    questionWo: 'Fan ngay nekk ci gatt gi ?',
    options: [
      { fr: 'Je veux tomber enceinte', wo: 'Begg naa am doom', refineKeywords: ['fertilité', 'ovulation'] },
      { fr: 'Je suis enceinte', wo: 'Am naa gatt', refineKeywords: ['grossesse', 'prénatal'] },
      { fr: "Après l'accouchement", wo: 'Gannaaw doom bi', refineKeywords: ['post-partum', 'allaitement'] },
    ],
  },
  cancer: {
    questionFr: 'De quel cancer souhaites-tu en savoir plus ?',
    questionWo: 'Ban cancer ngay begg xam ?',
    options: [
      { fr: 'Cancer du sein', wo: 'Cancer sein', refineKeywords: ['cancer sein', 'mammographie'] },
      { fr: 'Cancer du col utérin / HPV', wo: 'Cancer col uterus / HPV', refineKeywords: ['cancer col', 'hpv'] },
      { fr: 'Dépistage en général', wo: 'Depistage bu epp', refineKeywords: ['dépistage'] },
    ],
  },
  ist: {
    questionFr: 'Que souhaites-tu savoir exactement ?',
    questionWo: 'Lu la begg xam ci IST ?',
    options: [
      { fr: 'Se protéger des IST', wo: 'Naakkati IST', refineKeywords: ['préservatif', 'ist'] },
      { fr: 'Je veux me faire dépister', wo: 'Begg naa depistage', refineKeywords: ['dépistage', 'ist'] },
      { fr: 'Symptômes et traitements', wo: 'Signes ak faj', refineKeywords: ['infection', 'ist'] },
    ],
  },
  cycle: {
    questionFr: "Qu'est-ce qui te préoccupe ?",
    questionWo: 'Lu la di xalaat ?',
    options: [
      { fr: 'Règles douloureuses', wo: 'Regles yuy metti', refineKeywords: ['endométriose', 'douleur'] },
      { fr: 'Cycles irréguliers', wo: 'Cycle buy yees', refineKeywords: ['smop', 'sopk', 'cycle irrégulier'] },
      { fr: 'Comprendre mon ovulation', wo: 'Xam sama ovulation', refineKeywords: ['ovulation', 'fertilité'] },
    ],
  },
  menopause: {
    questionFr: "Qu'est-ce qui te préoccupe le plus ?",
    questionWo: 'Lu la gena di xalaat ?',
    options: [
      { fr: 'Bouffées de chaleur', wo: 'Bouffees de chaleur', refineKeywords: ['ménopause', 'bouffées'] },
      { fr: "Changements d'humeur et sommeil", wo: 'Humeur ak nelaw', refineKeywords: ['ménopause', 'bien-être'] },
      { fr: 'Sécheresse et inconfort', wo: 'Secheresse ak jafe-jafe', refineKeywords: ['ménopause'] },
      { fr: 'Traitements et solutions', wo: 'Faj ak solution', refineKeywords: ['ménopause', 'hormones'] },
    ],
  },
};

const DEFINITIONS: Definition[] = [
  {
    keywords: ['libido', 'désir sexuel', 'désir'],
    fr: "La libido, c'est le désir sexuel. Elle varie selon les hormones, le stress, l'âge, la fatigue ou les émotions. C'est normal qu'elle fluctue.",
    wo: 'Libido mooy begg ci jef bu nit. Dafa soppi selon hormones, stress, at, nuul wala xalaat. Normal la bu am soppi.',
  },
  {
    keywords: ['utérus', 'uterus'],
    fr: "L'utérus est un organe situé dans le bas-ventre. C'est là que le bébé grandit pendant la grossesse.",
    wo: 'Uterus mooy organe bu nekk ci biir. Foofu la doom bi di mag ci gatt gi.',
  },
  {
    keywords: ['ovulation'],
    fr: "L'ovulation, c'est le moment où un ovule est libéré par l'ovaire. C'est la période la plus fertile.",
    wo: 'Ovulation mooy waxtu bu ovule bi di genn ci ovaire bi. Mooy waxtu bu gena am fertilite.',
  },
  {
    keywords: ['clitoris'],
    fr: 'Le clitoris est un organe situé au sommet de la vulve, dont la fonction principale est le plaisir.',
    wo: 'Clitoris mooy organe bu nekk ci kaw vulve bi, bu am fonction neex.',
  },
  {
    keywords: ['vagin', 'vulve'],
    fr: "Le vagin est le canal intérieur. La vulve, c'est la partie extérieure visible.",
    wo: 'Vagin mooy yoonu biir bi. Vulve mooy partie bu ci biti.',
  },
  {
    keywords: ['ménopause', 'menopause', 'préménopause'],
    fr: "La ménopause marque l'arrêt définitif des règles, généralement entre 45 et 55 ans.",
    wo: 'Menopause mooy jeex ci regles yi, ci 45 ba 55 at.',
  },
];

const CHIP_CATEGORIES: ChipCategory[] = [
  {
    labelFr: 'Symptômes',
    labelWo: 'Signes',
    icon: 'stethoscope',
    iconSet: 'mci',
    chips: [
      { fr: "J'ai des douleurs au bas-ventre", wo: 'Am naa douleur ci biir' },
      { fr: 'Mes règles sont très douloureuses', wo: 'Sama regles yi danyuy metti' },
      { fr: "J'ai des pertes inhabituelles", wo: 'Am naa pertes yu bees' },
      { fr: "J'ai un retard de règles", wo: 'Sama regles yi yaggul' },
    ],
  },
  {
    labelFr: 'Corps et cycles',
    labelWo: 'Yaram ak cycles',
    icon: 'moon-outline',
    iconSet: 'ion',
    chips: [
      { fr: 'Mon cycle est irrégulier', wo: 'Sama cycle buy yees' },
      { fr: "Signes d'ovulation", wo: 'Signes ci ovulation' },
      { fr: 'Bouffées de chaleur', wo: 'Bouffees de chaleur' },
      { fr: "Fatigue et changements d'humeur", wo: 'Nuul ak humeur buy soppi' },
    ],
  },
  {
    labelFr: 'Contraception',
    labelWo: 'Contraception',
    icon: 'shield-outline',
    iconSet: 'ion',
    chips: [
      { fr: 'Quelle contraception choisir ?', wo: 'Ban contraception maa tann ?' },
      { fr: 'Effets secondaires de la pilule', wo: 'Pilule bi ak effets secondaires' },
      { fr: 'Implant ou DIU ?', wo: 'Implant wala DIU ?' },
    ],
  },
  {
    labelFr: 'Grossesse',
    labelWo: 'Gatt',
    icon: 'baby-face-outline',
    iconSet: 'mci',
    chips: [
      { fr: 'Suivi de grossesse', wo: 'Suivi gatt' },
      { fr: 'Nutrition prénatale', wo: 'Lekk ci gatt' },
      { fr: 'Post-partum', wo: 'Apres doom' },
    ],
  },
  {
    labelFr: 'Dépistage',
    labelWo: 'Depistage',
    icon: 'ribbon',
    iconSet: 'mci',
    chips: [
      { fr: 'Quand faire une mammographie ?', wo: 'Kan la def mammographie ?' },
      { fr: 'Dépistage HPV', wo: 'Depistage HPV' },
      { fr: 'Je veux me faire dépister IST', wo: 'Begg naa depistage IST' },
    ],
  },
  {
    labelFr: 'Ménopause',
    labelWo: 'Menopause',
    icon: 'leaf',
    iconSet: 'mci',
    chips: [
      { fr: "Qu'est-ce que la ménopause ?", wo: 'Lan la menopause ?' },
      { fr: 'Solutions naturelles', wo: 'Solutions bu aada' },
      { fr: 'Sécheresse vaginale', wo: 'Secheresse vaginale' },
    ],
  },
  {
    labelFr: 'Comprendre',
    labelWo: 'Xam',
    icon: 'book-open-outline',
    iconSet: 'ion',
    chips: [
      { fr: "Qu'est-ce que la libido ?", wo: 'Lan la libido ?' },
      { fr: "Explique-moi l'ovulation", wo: 'Lan la ovulation ?' },
      { fr: "C'est quoi le clitoris ?", wo: 'Lan la clitoris ?' },
      { fr: "Qu'est-ce que l'utérus ?", wo: 'Lan la uterus ?' },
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

function hasUrgentSignal(text: string) {
  const lower = text.toLowerCase();
  return URGENT_KEYWORDS.some((keyword) => lower.includes(keyword));
}

// Le triage local reste le plancher de sévérité : la synthèse rédigée par
// l'assistant peut relever le palier, jamais l'abaisser.
const URGENCY_RANK: Record<UrgencyLevel, number> = {
  information: 0,
  prevention: 1,
  consultation: 2,
  prioritaire: 3,
  urgence: 4,
};

function maxUrgency(a: UrgencyLevel, b: UrgencyLevel): UrgencyLevel {
  return URGENCY_RANK[a] >= URGENCY_RANK[b] ? a : b;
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

function applySocialNorms(text: string, personalization: PersonalizationContext, wo: boolean): string {
  let adapted = text;

  if (personalization.socialNorms === 'conservative') {
    const replacements = wo
      ? [
          ['rapports sexuels', 'rapports intimes'],
          ['sexe', 'intimite'],
        ]
      : [
          ['rapports sexuels', 'rapports intimes'],
          ['rapport sexuel', 'rapport intime'],
          ['sexe', 'intimite'],
        ];

    replacements.forEach(([from, to]) => {
      adapted = adapted.replace(new RegExp(from, 'gi'), to);
    });
  }

  return adapted;
}

function adaptEducationLevel(text: string, personalization: PersonalizationContext, wo: boolean): string {
  let adapted = text;

  if (personalization.educationLevel === 'basic') {
    const replacements = wo
      ? [
          ['professionnel de sante', 'sage-femme walla docteur'],
          ['diagnostic', 'xam bu leer ci sa xaalis wergu-yaram'],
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
      ? '\n\nSu fekkee dangay soxla lu gën a leer, man naa joxe itam leeral bu gëna tekinik ci anatomi, hormones walla facteurs de risque.'
      : '\n\nSi tu le souhaites, je peux aussi détailler les mécanismes biologiques, les facteurs de risque et le vocabulaire médical précis.';
    adapted += detail;
  }

  return adapted;
}

function buildAdaptiveText(
  options: AdaptiveResponseOptions,
  personalization: PersonalizationContext,
  userProfile: UserProfile,
  discreteMode: boolean,
  sensitiveOrientation: SensitiveOrientationSession,
  wo: boolean
): string {
  const { text, topic = 'fallback', severity = 'information', skipPreamble } = options;
  const transform = (value: string) =>
    adaptEducationLevel(applySocialNorms(value, personalization, wo), personalization, wo);

  // L'accueil et les réponses déjà rédigées (assistante générative) ne reçoivent
  // aucun préambule : seules les adaptations de vocabulaire s'appliquent.
  if (topic === 'welcome' || skipPreamble) {
    return transform(text);
  }

  // Le préambule de réassurance ne doit apparaître que lorsqu'il APPORTE quelque
  // chose au contexte, sinon les mêmes phrases (« Merci pour ta confiance »,
  // « Tu n'es pas seule »...) se répètent à chaque message et sonnent faux.
  // - La réassurance forte est réservée aux situations sérieuses.
  // - Les lignes de soutien liées à l'orientation sensible restent cantonnées
  //   aux réponses d'orientation (elles sont déjà données à l'accueil).
  const lines: string[] = [];

  if ((severity === 'urgence' || severity === 'prioritaire') && topic !== 'definition') {
    lines.push(
      wo
        ? 'Li ngay yëgël am na solo, te doo ci nekk doomu-ream rekk.'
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
      pushUnique({ fr: 'Question sur ma grossesse', wo: 'Laaj ci sama gatt' });
      pushUnique({ fr: 'Signes qui doivent faire consulter', wo: 'Signes yu war a tax ma dem tabax' });
    } else if (stage === 'postpartum') {
      pushUnique({ fr: 'Fatigue après accouchement', wo: 'Fatigue gannaaw doom' });
      pushUnique({ fr: "Question sur l'allaitement", wo: "Laaj ci allaitement" });
    } else if (stage === 'menopause') {
      pushUnique({ fr: 'Bouffées de chaleur', wo: 'Bouffees de chaleur' });
      pushUnique({ fr: 'Sommeil et humeur', wo: 'Nelaw ak humeur' });
    } else if (stage === 'contraception') {
      pushUnique({ fr: 'Choisir une contraception', wo: 'Tannal contraception' });
      pushUnique({ fr: 'Effets secondaires', wo: 'Effets secondaires' });
    } else {
      pushUnique({ fr: "J'ai des symptômes à décrire", wo: 'Am naa signes begg naa wax' });
      pushUnique({ fr: 'J’ai une question de santé', wo: 'Am naa laaj ci wer' });
    }
    pushUnique({ fr: 'Trouver un centre de santé', wo: 'Seet ker wu jamm' });
  }

  if (topic === 'symptom') {
    pushUnique({ fr: 'Trouver un professionnel près de moi', wo: 'Seet tabax bu jege ci man' });
    if (personalization.needsSupport) {
      pushUnique({ fr: "J'ai besoin d'être rassurée", wo: 'Soxla naa ndimbal ak rassurance' });
    }
    if (personalization.privacyLevel === 'high' || personalization.privacyLevel === 'very-high') {
      pushUnique({ fr: 'Je préfère rester discrète', wo: 'Begg naa des ci sutura' });
    }
    pushUnique({ fr: "J'ai d'autres questions", wo: 'Am naa yeneen laaj' });
  }

  if (topic === 'definition') {
    pushUnique({ fr: "Explique-moi plus simplement", wo: 'Leeral ma ko bu gëna yomb' });
    if (personalization.educationLevel === 'advanced') {
      pushUnique({ fr: 'Donne-moi plus de détails médicaux', wo: 'Jox ma detalles medicaux' });
    }
    pushUnique({ fr: 'Trouver un professionnel', wo: 'Seet tabax' });
  }

  if (topic === 'orientation') {
    if (stage === 'contraception') {
      pushUnique({ fr: 'Comparer les méthodes', wo: 'Melooy méthodes yi' });
    }
    if (stage === 'pregnancy') {
      pushUnique({ fr: 'Suivi de grossesse', wo: 'Suivi gatt' });
    }
    if (stage === 'menopause') {
      pushUnique({ fr: 'Solutions pour la ménopause', wo: 'Solutions ci menopause' });
    }
    if (personalization.privacyLevel === 'high' || personalization.privacyLevel === 'very-high') {
      pushUnique({ fr: 'Conseils discrets', wo: 'Conseils yu sutura' });
    }
    pushUnique({ fr: "J'ai une autre question", wo: 'Am naa beneen laaj' });
  }

  if (topic === 'image') {
    pushUnique({ fr: "J'ai des douleurs", wo: 'Am naa douleur' });
    pushUnique({ fr: "J'ai des démangeaisons", wo: 'Am naa demangeaison' });
    if (personalization.privacyLevel !== 'low') {
      pushUnique({ fr: "Je préfère l'écrire discrètement", wo: 'Begg naa ko bind ci sutura' });
    }
    pushUnique({ fr: 'Consulter un professionnel', wo: 'Dem tabax' });
  }

  if (topic === 'fallback') {
    if (stage === 'adolescent') {
      pushUnique({ fr: 'Question sur mon cycle', wo: 'Laaj ci sama cycle' });
      pushUnique({ fr: 'Mon corps change', wo: 'Sama yaram day soppi' });
    } else if (stage === 'pregnancy') {
      pushUnique({ fr: 'Question sur ma grossesse', wo: 'Laaj ci sama gatt' });
      pushUnique({ fr: 'Je ne me sens pas bien', wo: 'Dama sonn' });
    } else if (stage === 'menopause') {
      pushUnique({ fr: 'Question sur la ménopause', wo: 'Laaj ci menopause' });
      pushUnique({ fr: 'Bouffées de chaleur', wo: 'Bouffees de chaleur' });
    } else {
      pushUnique({ fr: "J'ai des symptômes", wo: 'Am naa signes' });
      pushUnique({ fr: 'Question sur mon cycle', wo: 'Laaj ci sama cycle' });
    }
    pushUnique({ fr: 'Trouver un centre de santé', wo: 'Seet ker wu jamm' });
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
            ? (playing ? 'Taxaw message vocal bi' : 'Déglu message vocal bi')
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
  const {
    language,
    oralMode,
    toggleOralMode,
    userProfile,
    discreteMode,
    personalization,
    selectedGoals,
    lifeSituation,
    sensitiveOrientation,
  } = useApp();
  const wo = language === 'wo';
  const { declaredSymptoms, addDeclaredSymptom, savedQuestions, addQuestion } = useActionTracking();
  const lifeStage = inferLifeStage(personalization, lifeSituation, selectedGoals);
  const chipCategories = React.useMemo(
    () => getAdaptiveChipCategories(personalization, lifeStage, wo),
    [lifeStage, personalization, wo]
  );

  // Brouillon pré-rempli (ex. « Reformuler ma fiche de consultation » depuis
  // un article) : l'utilisatrice relit et ajuste avant d'envoyer.
  const rawParams = useLocalSearchParams<{ draft?: string }>();
  const initialDraft = typeof rawParams.draft === 'string' ? rawParams.draft.slice(0, 1200) : '';

  const [input, setInput] = useState(initialDraft);
  const [messages, setMessages] = useState<Message[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  // null = pas encore chargé ; false = à demander ; true = consentement donné.
  const [aiConsent, setAiConsent] = useState<boolean | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [showChips, setShowChips] = useState(true);
  const [isFicheDownloading, setIsFicheDownloading] = useState(false);
  const [activeChipCat, setActiveChipCat] = useState(0);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [pendingBotSpeechId, setPendingBotSpeechId] = useState<string | null>(null);
  // Mode appel : conversation mains libres façon téléphone (parler/écouter en
  // boucle), distincte du simple mode oral qui ne fait que lire les réponses.
  const [callModeActive, setCallModeActive] = useState(false);

  const messagesEndRef = useRef<ScrollView | null>(null);
  const messagesRef = useRef<Message[]>([]);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // refineOnce : le flux a déjà donné une réponse conversationnelle d'emblée
  // (amorce + une question facultative). La prochaine réponse de la cliente
  // sert uniquement à préciser, puis on conclut — on ne relance jamais
  // l'interrogatoire des autres questions.
  const symptomFlowRef = useRef<{
    flow: SymptomFlow;
    answers: (string | null)[];
    refineOnce?: boolean;
  } | null>(null);
  // Changement de sujet détecté en plein questionnaire : on garde l'état du
  // flux en cours ET le message qui a évoqué le nouveau sujet, le temps que
  // l'utilisatrice choisisse (via les puces) lequel traiter en premier.
  const pendingSwitchRef = useRef<{
    newFlow: SymptomFlow;
    sourceText: string;
    saved: { flow: SymptomFlow; answers: (string | null)[] };
  } | null>(null);
  const pendingTopicRef = useRef<string | null>(null);
  // Mode « fiche de consultation » : tant qu'actif, tout message qui n'est
  // ni un symptôme reconnu ni une clôture est mémorisé comme question/doute
  // à ajouter à la fiche. ficheFlowResumeRef mémorise qu'il faut relancer ce
  // mode juste après la fin d'un questionnaire de symptôme démarré pendant
  // l'écoute (le symptôme lui-même est capté séparément, via
  // addDeclaredSymptom, au moment où son questionnaire se termine).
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
          ? 'Soo bëggee, men nga wax ak baat yu gatt ngir nga des ci sutura.'
          : 'Si tu veux, tu peux parler de façon très discrète et avec peu de détails.'
        : wo
          ? 'Lu nekk siiw la fii.'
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
        userProfile,
        discreteMode,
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
      userProfile,
      discreteMode,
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
    userProfile,
    wo,
  ]);

  // Restaure la conversation précédente (secureStorage, comme les
  // rendez-vous) avant de proposer le message de bienvenue : sans ça,
  // quitter l'écran (retour, appel entrant, fermeture) effaçait tout
  // l'historique, y compris les conseils déjà donnés.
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
    if (aiConsent !== true || chatSessionIdRef.current) return;
    chatSessionIdRef.current = newInstanceId();
    trackEvent(
      'chat_session_started',
      { chatbot_version: CHATBOT_VERSION, remote_available: chatAssistantHasRemoteApi },
      { instanceId: chatSessionIdRef.current }
    );
  }, [aiConsent]);

  // Effacer la conversation : contrôle utilisateur sur ses données de santé
  // (l'historique est stocké sur l'appareil). Purge le stockage et l'état en
  // cours, puis repart sur le message d'accueil.
  const clearConversation = useCallback(async () => {
    const ok = await confirmAction({
      title: wo ? 'Far waxtaan wi' : 'Effacer la conversation',
      message: wo
        ? 'Waxtaan wi dana far ci telefon bi, du ñëwaat. Ndax danga ko bëgg ?'
        : 'Toute la conversation sera définitivement supprimée de cet appareil. Continuer ?',
      confirmLabel: wo ? 'Far' : 'Effacer',
      cancelLabel: wo ? 'Bàyyi' : 'Annuler',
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

  // Graduation en 5 paliers (data/pathologyTriggers.ts) plutôt qu'un simple
  // normal/urgent : on prend la pathologie de référence de la rubrique
  // (ou sa version plus grave si les réponses matchent severityKeywords).
  const getMatchedPathology = useCallback((flow: SymptomFlow, severe: boolean) => {
    const pathologyId = severe ? flow.severePathologyId : flow.pathologyId;
    return PATHOLOGY_TRIGGERS.find((item) => item.id === pathologyId) ?? null;
  }, []);

  // Ce que le profil sait déjà, avec certitude, n'a pas à être redemandé :
  // une utilisatrice dont le parcours dit « enceinte » ne doit pas se voir
  // demander si elle pense l'être. Le texte injecté mentionne le profil pour
  // que la synthèse finale reste transparente sur la provenance de l'info.
  //
  // Volontairement PAS de préremplissage par tranche d'âge pour le flux
  // ménopause : selectedAge est une fourchette large choisie une fois à
  // l'onboarding (ex. « 45+ »), commune à toutes les utilisatrices — s'en
  // servir aurait fait sauter la question d'âge pour absolument tout le
  // monde, alors que cette question demande aussi si les symptômes sont
  // récents, ce que la fourchette seule ne dit pas. Le prérempli doit
  // rester réservé aux signaux fiables et propres à un seul parcours.
  const getProfilePrefill = useCallback(
    (flow: SymptomFlow): (string | null)[] => {
      const base = flow.questionsFr.map(() => null as string | null);
      if (flow.id === 'nausees') {
        const pregnant =
          lifeSituation === 'pregnant' ||
          (userProfile.pregnancyStatus ?? '').toLowerCase().includes('enceinte');
        if (pregnant) {
          base[0] = wo ? 'Ëmb naa (ci sama profil)' : "Je suis enceinte (d'après mon profil)";
        }
      }
      return base;
    },
    [lifeSituation, userProfile.pregnancyStatus, wo]
  );

  // Toujours expliquer avant d'orienter : nommer ce que ça peut être, les
  // symptômes fréquents et les signaux à surveiller, avant d'inviter à
  // consulter - jamais juste "va voir un professionnel" sans contexte.
  const buildExplanationText = useCallback(
    (pathology: ReturnType<typeof getMatchedPathology>, tier: UrgencyLevel, isWo: boolean) => {
      if (!pathology) {
        return isWo
          ? 'Ci li ngay wax, bu baax nga wax ak professionnel de sante.'
          : "D'après ce que tu me décris, il serait utile d'en parler à une professionnelle de santé.";
      }

      const urgent = tier === 'urgence' || tier === 'prioritaire';

      const closing = isWo
        ? urgent
          ? 'Bu mel nii, baax na nga dem tabax bu gaaw.'
          : tier === 'consultation'
            ? 'Baax na nga wax ak professionnel de sante ngir am xalaat bu leer ci sa waxtu.'
            : 'Su symptomes yi di yees walla di gën a metti, waxal tabax.'
        : urgent
          ? 'Vu ce que tu décris, mieux vaut consulter rapidement une professionnelle de santé.'
          : tier === 'consultation'
            ? "Il serait rassurant d'en parler à une professionnelle de santé pour un avis adapté à ta situation."
            : "Si les symptômes persistent ou s'aggravent, n'hésite pas à consulter une professionnelle.";

      return isWo
        ? `Ci li ngay wax, mel na ni ${pathology.nameWo}.\n\nSymptômes yu bare : ${pathology.mainSymptomsWo}.\n\n${closing}\n\nSeetlu bu baax : ${pathology.alertSignalsWo}.\n\nXam-xam rekk lii, du diagnostic.`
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
      // Accent adapté à la langue effective DE CE MESSAGE (détectée depuis le
      // message de l'utilisatrice qui l'a déclenché) plutôt qu'au réglage
      // global, quand elle est connue — les messages plus anciens (sans
      // `lang`, ex. l'accueil) retombent sur le réglage de l'application.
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
      // Répond dans la langue détectée du message plutôt que d'imposer le
      // réglage global de l'application (cf. detectMessageLanguage, appelé
      // par appendUserMessage / le gestionnaire vocal) : cette ligne masque
      // volontairement le `wo` du composant pour le reste de la fonction —
      // toutes les branches ci-dessous en héritent sans autre changement.
      const wo = overrideWo;
      const adaptText = (
        text: string,
        options?: Omit<AdaptiveResponseOptions, 'text'>
      ) =>
        buildAdaptiveText(
          { text, ...options },
          personalization,
          userProfile,
          discreteMode,
          sensitiveOrientation,
          wo
        );

      const resolvedLocationTags = (tags: string[] | null | undefined) =>
        getSensitiveLocationTags(sensitiveOrientation, tags ?? []);

      // Sécurité clinique en priorité absolue : idées suicidaires et violences
      // basées sur le genre passent avant tout (urgence, questionnaire, sujet
      // en cours) et ne partent jamais vers l'assistante distante.
      const crisis = detectCrisisIntent(userText);
      if (crisis) {
        symptomFlowRef.current = null;
        pendingSwitchRef.current = null;
        pendingTopicRef.current = null;
        return {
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
            // Escalade humaine : mise en lien avec le réseau bajenu gox plutôt
            // qu'un simple numéro affiché — un lien de confiance, pas juste une
            // orientation abstraite.
            { fr: 'Être mise en lien avec une bajenu gox', wo: 'Jokkoo ak benn bajenu gox', route: '/bajenu-gox' },
            { fr: 'Trouver un lieu où je peux être aidée', wo: 'Seet fu ma mën a jotal ndimbal' },
            { fr: 'Rester et en parler', wo: 'Toog fi te waxtaan' },
          ],
        };
      }

      if (hasUrgentSignal(userText)) {
        // L'escalade urgente interrompt tout questionnaire en cours : sans ce
        // nettoyage, le prochain message (même sans rapport) serait avalé
        // comme réponse d'un flux devenu obsolète.
        symptomFlowRef.current = null;
        pendingSwitchRef.current = null;
        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(
            wo
              ? 'Li ngay wax dafay wone ne dafa wara jëfandikoo jàppale bu gaaw. Manuma def diagnostic, waaye li gëna am solo mooy nga seet professionnel de sante wala service d’urgence bu gaaw.'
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

      // Fiche de consultation : mode dédié pour lister symptômes et
      // questions/doutes à présenter au médecin, puis générer un PDF
      // téléchargeable. Toujours après la sécurité clinique (jamais
      // prioritaire dessus) et désactivé tant qu'un questionnaire de
      // symptôme est en cours, pour ne jamais lui couper la parole — cf.
      // finalizeSymptomFlowWithFicheResume plus bas, qui relance ce mode une
      // fois ce symptôme traité.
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
              ? `Sa fiche am na ${totalSymptoms} symptôme ak ${totalQuestions} laaj/doute.`
              : `Ta fiche contient ${totalSymptoms} symptôme(s) et ${totalQuestions} question(s)/doute(s).`
          );
          if (symptomLabels.length > 0) {
            parts.push(`${wo ? 'Symptômes' : 'Symptômes'} : ${symptomLabels.join(', ')}.`);
          }
        }
        parts.push(
          wo
            ? 'Man nga yokk beneen symptôme walla laaj, walla télécharger sa fiche léegi.'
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
                ? 'Waaw, dinaa la dimbali defar sa fiche. Wax ma sa laaj ak doute yu ngay bëgg wax doktoor bi, walla sa symptômes (dinaa la laaj ay detail ci kenn ki, kenn ci kenn). Bu nga paree, wax "terminé".'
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
            { fr: 'Ajouter un symptôme ou une question', wo: 'Yokk beneen symptôme walla laaj' },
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
          // Un symptôme précis est mieux traité par le questionnaire habituel
          // (durée, intensité...) : on sort du mode d'écoute et on laisse la
          // suite de la fonction matcher ce flux normalement plus bas — le
          // mode fiche sera relancé une fois ce symptôme traité.
          ficheFlowRef.current = false;
          ficheFlowResumeRef.current = true;
        } else {
          void addQuestion(userText.trim(), FICHE_QUESTION_TOPIC);
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(
              wo
                ? 'Noté ci sa fiche. Am nga beneen laaj walla doute ? Wax ma ko, walla wax "terminé" ngir ma defar sa fiche.'
                : 'Noté pour ta fiche. As-tu une autre question ou un doute à ajouter ? Dis-le-moi, ou dis « terminé » quand tu as fini.',
              { topic: 'symptom' }
            ),
            followUpOptions: [{ fr: 'Terminé, prépare ma fiche', wo: 'Set na, defar sama fiche' }],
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
                ? 'Baax na. Men nga wax ko ak ay kadu yu yomb te yu dal. Ci misaal: "damaa am metit ci suuf", "am naa xel mu dalul", walla "am naa benn doute". Dinaa la topp te du ma la àtte.'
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
                ? 'Men nga tambalee ak lii: "Salaam, soxla naa conseil ci benn mbir bu sutura. Am naa [symptome] depuis [duree]." Soo bëggee, man naa la dimbali nga ko soppi ci sa waxin.'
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
                ? 'Man nanu xool ndank ndank li nga mën a dogal sa bopp, li nga mën a laaj ci professionnel de sante, ak naka nga mën a ubbi waxtaan bi ci sutura.'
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
                ? 'Baax na. Dem nanu ndank ndank: 1. Ban mbir moo gëna la sonal leegi ? 2. Kañ la tambali ? 3. Ndax dafa metti lool walla man nga ko muñ ?'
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
              ? 'Maa ngi jox la ay options yu gëna yomb ak premier recours:'
              : 'Je te montre d abord des options souvent plus accessibles ou de premier recours :'
            : sensitiveIntent === 'nearby-location'
              ? wo
                ? 'Maa ngi jox la ay berab yu gëna jege ngir yombal deplacement bi:'
                : 'Je te montre d abord des lieux plus proches pour limiter le deplacement :'
              : wo
                ? 'Maa ngi jox la ay berab yu gëna sutura te jëm ci conseils:'
                : 'Je te montre d abord des lieux plus discrets et orientes conseil :';

        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(locationIntentText, { topic: 'orientation' }),
          showLocation: true,
          locationTags: resolvedLocationTags(locationIntentTags),
          followUpOptions: getAdaptiveFollowUpOptions(
            'orientation',
            personalization,
            lifeStage,
            sensitiveOrientation
          ),
        };
      }

      // Construit le message final (explication + orientation éventuelle)
      // une fois que toutes les questions du flux sont couvertes — que ce
      // soit après les avoir posées une à une, ou immédiatement si le
      // premier message les couvrait déjà toutes.
      const finalizeSymptomFlow = (flow: SymptomFlow, answers: (string | null)[]): Message => {
        // Capture pour la fiche de consultation : dès que le questionnaire
        // est complet, on mémorise le symptôme et ses réponses — quelle que
        // soit l'issue calculée plus bas, y compris rassurante — pour que
        // l'utilisatrice le retrouve dans sa fiche à présenter au médecin.
        const questionsForCapture = wo ? flow.questionsWo : flow.questionsFr;
        void addDeclaredSymptom({
          flowId: flow.id,
          label: wo ? flow.labelWo : flow.labelFr,
          qa: questionsForCapture.map((question, index) => ({ question, answer: answers[index] ?? '' })),
        });

        // Le parcours conception a sa propre synthèse, rassurante et graduée
        // dans le temps : la formule générique collerait « ressemble à
        // infertilité » même après 3 mois d'essais, ce qui est alarmiste et
        // faux. On ne passe donc jamais par getMatchedPathology ici.
        if (flow.id === 'conception') {
          const reply = buildConceptionReply(answers, wo);
          const conceptionArticles = ARTICLES.filter((article) => reply.articleIds.includes(article.id)).slice(0, 2);
          if (reply.referToProfessional) {
            return {
              id: `bot-${Date.now()}`,
              role: 'bot',
              text: adaptText(
                `${reply.text}\n\n${wo ? 'Men naa la wone ker wu jamm wu jege ci yow :' : 'Je peux te localiser un centre de santé près de toi :'}`,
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
        const urgencyLevel = matchedPathology?.baseUrgency ?? 'information';
        const explanation = buildExplanationText(matchedPathology, urgencyLevel, wo);
        const articles = ARTICLES.filter((article) => flow.articleIds.includes(article.id)).slice(0, 2);

        if (urgencyLevel === 'urgence' || urgencyLevel === 'prioritaire' || urgencyLevel === 'consultation') {
          return {
            id: `bot-${Date.now()}`,
            role: 'bot',
            text: adaptText(
              `${explanation}\n\n${
                wo ? 'Men naa la wone ker wu jamm wu jege ci yow :' : 'Je peux te localiser un centre de santé près de toi :'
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

      // Enrobe finalizeSymptomFlow : si ce symptôme a été décrit pendant le
      // mode « fiche de consultation » (ficheFlowResumeRef posé plus bas),
      // relance ce mode juste après la synthèse habituelle, pour que
      // l'utilisatrice puisse enchaîner sur un autre symptôme ou une autre
      // question sans avoir à redire « fiche ».
      const finalizeSymptomFlowWithFicheResume = (flow: SymptomFlow, answers: (string | null)[]): Message => {
        const message = finalizeSymptomFlow(flow, answers);
        if (!ficheFlowResumeRef.current) {
          return message;
        }
        ficheFlowResumeRef.current = false;
        ficheFlowRef.current = true;
        const invite = wo
          ? 'Am nga beneen symptôme walla laaj/doute ngir sa fiche ? Wax ma ko, walla wax "terminé" ngir ma defar sa fiche.'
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
                ? 'Baax na, dinaa bàyyi laaj yi. Wax ma lu la soxal, ci sa baat.'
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
                ? `Foog naa ne dangay wax itam ci ${switchFlow.labelWo}. Lan nga bëgg ?`
                : `On dirait que tu évoques aussi ${switchFlow.labelFr}. Tu préfères qu'on en parle maintenant, ou qu'on termine sur ${flow.labelFr} ?`,
              { topic: 'symptom' }
            ),
            followUpOptions: [
              { fr: `Parler de ${switchFlow.labelFr} maintenant`, wo: `Wax ci ${switchFlow.labelWo} tey` },
              { fr: `Continuer sur ${flow.labelFr}`, wo: `Sax ci ${flow.labelWo}` },
            ],
          };
        }

        // 3. Continuation normale.
        const updatedAnswers = advanceSymptomFlow(flow, answers, userText);
        const pendingIndex = nextPendingQuestionIndex(updatedAnswers);

        // En mode « affinage unique », une réponse utile a déjà été donnée
        // d'emblée : la réponse de la cliente sert à préciser, puis on conclut
        // directement, sans jamais rouvrir un interrogatoire sur les autres
        // questions restées facultatives.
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

      if (/\b(trouver.*professionnel|centre.*santé|tabax|médecin|gynéco|hôpital|seet.*kër|seet.*tabax)\b/i.test(userText)) {
        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(
            wo
              ? 'Mangi la wone ker wu jamm yi jege ci yow ci Senegaal :'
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
              // BRIEF_RESPONSES ne couvre qu'une partie des articles (ids
              // 1-13) : au-delà, on utilise la description de l'article
              // lui-même plutôt qu'un texte vide, pour ne jamais afficher un
              // message avec un trou visible entre les deux phrases fixes.
              const brief = BRIEF_RESPONSES[articles[0].id];
              const briefText = wo
                ? (brief?.wo ?? articles[0].descriptionWo)
                : (brief?.fr ?? articles[0].description);
              return {
                id: `bot-${Date.now()}`,
                role: 'bot',
                text: adaptText(
                  wo
                    ? `Mangi la jox xam-xam :\n\n${briefText}\n\nXoolal bii jangale ngir xam lu gena bari:`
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
        const refineLead = wo ? 'Ngir ma gëna la wër :' : 'Pour préciser, dis-moi :';

        // Réponse conversationnelle par défaut : au lieu d'enchaîner un
        // interrogatoire de trois questions avant la moindre aide, on répond
        // tout de suite de façon utile et rassurante (amorce), puis on propose
        // UNE précision facultative. La cliente est aidée dès son premier
        // message ; si elle veut être guidée plus finement, sa réponse (ou une
        // puce) suffit et on conclut, sans jamais rouvrir tout le questionnaire.
        symptomFlowRef.current = { flow: matchedFlow, answers: initialAnswers, refineOnce: true };

        // Le projet de grossesse a déjà une amorce dédiée, rassurante et
        // graduée dans le temps (buildConceptionReply) : on l'utilise telle
        // quelle plutôt qu'un cadrage générique.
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
              ? "Jerejef ci nataal bi. Mangi ko xool.\n\nManuma def diagnostic ci nataal rekk. Waaye men naa la orienter.\n\nMen nga wax ma lu ngay yoor ngir ma gena la dimbali ?"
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
        // BRIEF_RESPONSES ne couvre qu'une partie des articles (ids 1-13) :
        // au-delà, on utilise la description de l'article lui-même plutôt
        // qu'un texte vide, pour ne jamais afficher un message avec un trou
        // visible entre les deux phrases fixes.
        const brief = BRIEF_RESPONSES[articles[0].id];
        const briefText = wo
          ? (brief?.wo ?? articles[0].descriptionWo)
          : (brief?.fr ?? articles[0].description);
        return {
          id: `bot-${Date.now()}`,
          role: 'bot',
          text: adaptText(
            wo
              ? `Mangi la jox xam-xam bu nyekk:\n\n${briefText}\n\nXoolal ${articles.length > 1 ? 'yii' : 'bii'} jangale:`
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
              ? 'Men nga wut ker wu jamm wu jege ci yow :'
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
            ? "Ngir ma gena la dimbali, men nga :\n\n- Wax ma sa symptomes\n- Laaj ma ci contraception, grossesse, menopause\n- Yonni ma nataal"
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
      discreteMode,
      findRelevantArticles,
      getProfilePrefill,
      isSevere,
      getMatchedPathology,
      buildExplanationText,
      lifeStage,
      personalization,
      savedQuestions,
      sensitiveOrientation,
      userProfile,
      wo,
    ]
  );

  const buildRecentMessagesForAssistant = useCallback(
    (currentUserText: string, imageUri?: string) => {
      const recentMessages: { role: 'user' | 'assistant'; text: string }[] = messagesRef.current
        .slice(-11)
        .map((message) => {
          const role: 'user' | 'assistant' =
            message.role === 'bot' ? 'assistant' : 'user';

          if (message.audioUri) {
            return {
              role,
              text: message.text || (wo ? '[Wax bu jël]' : '[Message vocal]'),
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
        .filter((message) => message.text.trim().length > 0);

      recentMessages.push({
        role: 'user',
        text: imageUri
          ? `${currentUserText || (wo ? 'Nataal yonnee' : 'Photo envoyee')}\n${wo ? '[Nataal]' : '[Photo]'}`
          : currentUserText,
      });

      return recentMessages.slice(-12);
    },
    [wo]
  );

  const buildGenerativeMessage = useCallback(
    (
      reply: ChatAssistantReply,
      fallbackArticles: Article[],
      fallbackLocationTags: string[] | null,
      overrideWo: boolean = wo
    ): Message => {
      // cf. generateLocalResponse : langue détectée du message plutôt que le
      // réglage global.
      const wo = overrideWo;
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
          // L'assistante rédige déjà une réponse chaleureuse et complète : on
          // ne la préfixe pas d'un préambule fixe qui se répéterait à chaque
          // message.
          skipPreamble: true,
        },
        personalization,
        userProfile,
        discreteMode,
        sensitiveOrientation,
        wo
      );
      // Sévérité "urgence" détectée par Gemini lui-même : on garantit les
      // vrais numéros d'urgence, que sa réponse en contienne ou non (voir
      // EMERGENCY_ESCALATION_SUFFIX ci-dessus).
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
      };
    },
    [discreteMode, lifeStage, personalization, sensitiveOrientation, userProfile, wo]
  );

  const tryAssistantReply = useCallback(
    async (
      messageText: string,
      articleCandidates: Article[],
      imageUri?: string,
      overrideWo: boolean = wo
    ): Promise<ChatAssistantReply | null> => {
      try {
        const reply = await requestChatAssistantReply({
          message: messageText,
          language: overrideWo ? 'wo' : 'fr',
          lifeStage,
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
      buildRecentMessagesForAssistant,
      discreteMode,
      lifeStage,
      personalization,
      sensitiveOrientation,
      userProfile,
      wo,
    ]
  );

  // Variante streaming de tryAssistantReply : appelle onDelta au fil de l'eau
  // avec le texte cumulé, pour un affichage progressif côté bulle. Repli
  // silencieux (null) si le streaming échoue — l'appelant retente alors en
  // mode non-streamé, jamais d'erreur visible pour l'utilisatrice.
  const tryAssistantReplyStreaming = useCallback(
    async (
      messageText: string,
      articleCandidates: Article[],
      imageUri: string | undefined,
      onDelta: (text: string) => void,
      overrideWo: boolean = wo
    ): Promise<ChatAssistantReply | null> => {
      try {
        return await streamChatAssistantReply(
          {
            message: messageText,
            language: overrideWo ? 'wo' : 'fr',
            lifeStage,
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
      buildRecentMessagesForAssistant,
      discreteMode,
      lifeStage,
      personalization,
      sensitiveOrientation,
      userProfile,
      wo,
    ]
  );

  // Routage hybride : le triage déterministe garde la main sur tout ce qui
  // touche à la sécurité (signaux urgents, intentions sensibles, mots-clés de
  // gravité), l'assistant conversationnel prend le reste — y compris les
  // symptômes légers et la synthèse de fin de questionnaire — avec repli
  // systématique sur les réponses locales s'il est indisponible.
  //
  // onDelta (optionnel) : si fourni, les DEUX points d'appel à l'assistante
  // générative (synthèse de fin de questionnaire, réponse libre) tentent
  // d'abord le streaming, avec repli silencieux sur l'appel non-streamé puis
  // sur le triage local si le streaming échoue — jamais d'erreur visible.
  const generateResponse = useCallback(
    async (
      userText: string,
      imageUri?: string,
      onDelta?: (text: string) => void,
      overrideWo: boolean = wo
    ): Promise<Message> => {
      // cf. generateLocalResponse : masque le `wo` du composant pour que
      // toute cette fonction (et les appels qu'elle fait plus bas) réponde
      // dans la langue détectée du message plutôt que le réglage global.
      const wo = overrideWo;
      const sensitiveIntent = detectSensitiveChatIntent(userText);
      const matchedFlow = matchSymptomFlow(userText);
      const definition = findDefinition(userText);
      const isDirectLocationRequest =
        /\b(trouver.*professionnel|centre.*santé|tabax|médecin|gynéco|hôpital|seet.*kër|seet.*tabax)\b/i.test(
          userText
        );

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
        // En mode « affinage unique », la réponse de la cliente clôt l'échange :
        // on passe directement à la synthèse (assistante ou repli local) au
        // lieu de reposer les autres questions restées facultatives.
        if (!activeFlow.refineOnce && nextPendingQuestionIndex(updatedAnswers) !== -1) {
          return generateLocalResponse(userText, imageUri, wo);
        }

        // Toutes les questions sont couvertes : le palier local (pathologie
        // de référence + mots-clés de gravité) sert de plancher, l'assistant
        // rédige la synthèse chaleureuse à partir des réponses collectées.
        const completeAnswers = updatedAnswers.filter((answer): answer is string => answer !== null);
        const severe = isSevere(completeAnswers, activeFlow.flow);
        const matchedPathology = getMatchedPathology(activeFlow.flow, severe);
        const floorUrgency = matchedPathology?.baseUrgency ?? 'information';
        const flowArticles = ARTICLES.filter((article) =>
          activeFlow.flow.articleIds.includes(article.id)
        );
        const questions = wo ? activeFlow.flow.questionsWo : activeFlow.flow.questionsFr;
        const synthesisMessage = [
          wo
            ? 'Tontu naa laaj yi ci sama symptômes :'
            : 'Voici mes réponses aux questions sur mes symptômes :',
          ...questions.map(
            (question, index) => `- ${question} ${updatedAnswers[index] ?? ''}`
          ),
          wo
            ? 'Mën nga ma leeral lu mën a doon ak lu ma war a def ?'
            : "Peux-tu m'expliquer ce que ça peut être et ce que je devrais faire ?",
        ].join('\n');

        const reply = onDelta
          ? (await tryAssistantReplyStreaming(synthesisMessage, flowArticles, imageUri, onDelta, wo)) ??
            (await tryAssistantReply(synthesisMessage, flowArticles, imageUri, wo))
          : await tryAssistantReply(synthesisMessage, flowArticles, imageUri, wo);
        if (reply) {
          symptomFlowRef.current = null;
          // Capture pour la fiche de consultation, symétrique à
          // finalizeSymptomFlow côté local : uniquement ici (issue confirmée
          // via l'assistante), pas plus haut, pour ne jamais dupliquer
          // l'entrée si l'appel échoue et retombe sur generateLocalResponse
          // (qui capture alors lui-même via finalizeSymptomFlowWithFicheResume).
          void addDeclaredSymptom({
            flowId: activeFlow.flow.id,
            label: wo ? activeFlow.flow.labelWo : activeFlow.flow.labelFr,
            qa: questions.map((question, index) => ({ question, answer: updatedAnswers[index] ?? '' })),
          });
          const flooredSeverity = maxUrgency(floorUrgency, reply.severity);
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
            ? 'Am nga beneen symptôme walla laaj/doute ngir sa fiche ? Wax ma ko, walla wax "terminé" ngir ma defar sa fiche.'
            : 'As-tu un autre symptôme ou une autre question/doute pour ta fiche ? Dis-le-moi, ou dis « terminé » pour que je prépare ta fiche.';
          return { ...message, text: `${message.text}\n\n${invite}` };
        }

        return generateLocalResponse(userText, imageUri, wo);
      }

      if (matchedFlow) {
        // Qu'un signal de gravité soit présent ou non, un symptôme évoqué
        // pour la première fois doit d'abord passer par les questions de
        // calibrage locales (lieu, durée, intensité) avant toute évocation
        // d'une pathologie précise : laisser l'assistant "répondre
        // directement" ici revenait à citer des articles ciblés (ex.
        // endométriose) dès le premier message vague, sans avoir posé une
        // seule question — l'inverse de ce qu'un triage doit faire.
        return generateLocalResponse(userText, imageUri, wo);
      }

      const fallbackArticles = findRelevantArticles(userText);
      const fallbackLocationTags = detectLocationTags(userText);

      const reply = onDelta
        ? (await tryAssistantReplyStreaming(userText, fallbackArticles, imageUri, onDelta, wo)) ??
          (await tryAssistantReply(userText, fallbackArticles, imageUri, wo))
        : await tryAssistantReply(userText, fallbackArticles, imageUri, wo);
      if (reply) {
        return buildGenerativeMessage(reply, fallbackArticles, fallbackLocationTags, wo);
      }

      return generateLocalResponse(userText, imageUri, wo);
    },
    [
      addDeclaredSymptom,
      buildGenerativeMessage,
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
        text: text || (wo ? 'Nataal yonnee' : 'Photo envoyee'),
        imageUri,
      };
      // Répondre dans la langue employée par l'utilisatrice plutôt que
      // suivre uniquement le réglage global : detectMessageLanguage retombe
      // sur `wo` (langue de l'application) si le signal est trop faible.
      const turnWo = detectMessageLanguage(text) ?? wo;
      const sentAt = Date.now();

      setMessages((prev) => [...prev, userMessage]);
      setShowChips(false);
      setIsTyping(true);

      setTimeout(() => {
        void (async () => {
          // Bulle placeholder créée au premier fragment reçu (jamais avant :
          // tant qu'aucun delta n'arrive, les points de saisie restent affichés
          // exactement comme avant). Si le streaming échoue en cours de route,
          // generateResponse retombe sur l'appel non-streamé puis le triage
          // local ; la bulle placeholder est alors simplement remplacée par le
          // message final (même id), sans jamais laisser de bulle orpheline.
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
          const botMessage = relabelMessageForLanguage(rawBotMessage, turnWo, wo);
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
          wo ? 'Njumte' : 'Erreur',
          wo ? 'Mënula defar fiche bi.' : 'Impossible de générer la fiche pour le moment.'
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
      notify('Permission', wo ? 'Ñu ko bañ ci nataal.' : 'Autorisation photo refusée.');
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
      notify('Permission', wo ? 'Ñu ko bañ ci kamera.' : 'Autorisation caméra refusée.');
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
        notify('Permission', wo ? 'Ñu ko bañ ci micro.' : 'Autorisation micro refusee.');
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
      notify('Audio', wo ? "Mënuma denc ko." : "Impossible d'enregistrer.");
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
          text: wo ? 'Wax bu jël' : 'Message vocal',
          audioUri: uri,
          audioDuration: duration,
        };

        setMessages((prev) => [...prev, userVoiceMessage]);
        setShowChips(false);
        setIsTyping(true);

        // Transcription du vocal : la question orale devient du texte, qui
        // suit ensuite le pipeline normal (triage déterministe + assistante).
        // Une option "fiche écrite" est proposée pour que l'utilisatrice
        // reparte avec une version synthétique à présenter en consultation.
        void (async () => {
          const transcription = await transcribeAudio(uri, wo ? 'wo' : 'fr');

          if (transcription) {
            setMessages((prev) =>
              prev.map((message) =>
                message.id === voiceMessageId
                  ? { ...message, text: transcription }
                  : message
              )
            );

            const turnWo = detectMessageLanguage(transcription) ?? wo;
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
              turnWo,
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
                text: wo
                  ? 'Degg naa sa baat waaye mënuma ko jël leegi (réseau). Mën nga bind sa laaj wala jéemaat.'
                  : "J'ai bien reçu ton message vocal mais je n'ai pas pu le transcrire (réseau). Tu peux écrire ta question ou réessayer.",
                topic: 'fallback',
              },
              personalization,
              userProfile,
              discreteMode,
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
      notify('Audio', wo ? 'Probleme avec lenregistrement.' : "Problème avec l'enregistrement.");
    }
  }, [
    discreteMode,
    generateResponse,
    lifeStage,
    personalization,
    recordDuration,
    sensitiveOrientation,
    userProfile,
    wo,
  ]);

  // Mode appel : un seul bouton fait tout — parler, arrêter et envoyer, ou
  // couper la voix de l'assistante pour reprendre la parole (barge-in), un
  // peu comme un vrai appel téléphonique plutôt qu'un enregistrement figé.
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
        onRequestClose={() => router.back()}
      >
        <View style={styles.consentBackdrop}>
          <View style={styles.consentCard}>
            <View style={styles.consentIcon}>
              <MaterialCommunityIcons name="shield-lock-outline" size={22} color={C.deepGreen} />
            </View>
            <Text style={styles.consentTitle}>
              {wo ? 'Balaa nga tàmbali' : 'Avant de commencer'}
            </Text>
            <Text style={styles.consentBody}>
              {wo
                ? "Ngir tontu la, sunu serveur dafay yónnee Gemini, IA bu Google : sa laaj, waxtaan yi mujj (ak say tontu ci laaj yi assistant bi la laaj ci say metit) ak fan nga tollu ci sa dund (misaal biir, contraception, ménopause), ngir jubluji tontu bi. Sa journal, sa topp weer, sa profil bu mat ak laaj yu nëbbu yi duñu leen yónnee. Bataaxal yu baat yi, Whisper bu OpenAI moo leen di bind. Prestataire yooyu nekkuñu ci Senegaal. Bul bind sa tur, sa adres walla sa nimero. Assistant bi dafay jox xibaar rekk, du diagnostic, te du wuutu benn doktoor."
                : "Pour te répondre, nos serveurs envoient à Gemini, l'intelligence artificielle de Google : ta question, les derniers échanges (y compris tes réponses aux questions de l'assistant sur tes symptômes) et ton étape de vie (par exemple grossesse, contraception, ménopause), pour adapter la réponse. Ton journal, ton suivi de cycle, ton profil détaillé et le questionnaire d'orientation sensible ne sont pas envoyés. Les messages vocaux sont transcrits par Whisper (OpenAI). Ces prestataires sont situés hors du Sénégal. N'écris pas ton nom, ton adresse ou ton numéro. L'assistant donne des informations, jamais un diagnostic, et ne remplace pas une professionnelle de santé."}
            </Text>
            <Pressable style={styles.consentAccept} onPress={acceptAiConsent} accessibilityRole="button">
              <Text style={styles.consentAcceptText}>
                {wo ? 'Nangu naa, ma tàmbali' : "J'accepte, continuer"}
              </Text>
            </Pressable>
            <Pressable style={styles.consentDecline} onPress={() => router.back()} accessibilityRole="button">
              <Text style={styles.consentDeclineText}>{wo ? 'Nanguwuma, dellu ginnaaw' : 'Je refuse, retour'}</Text>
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
              {wo ? 'Wax ci telefon' : 'Conversation vocale'}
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
                ? (wo ? 'Maa ngi la degg...' : "Je t'écoute...")
                : callPhase === 'processing'
                ? (wo ? 'Maa ngi xalaat...' : 'Je réfléchis...')
                : callPhase === 'speaking'
                ? (wo ? 'Assistant bi mangi wax...' : "L'assistante parle...")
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
                  ? (wo ? 'Yónnee te taxaw wax' : 'Arrêter et envoyer')
                  : callPhase === 'speaking'
                  ? (wo ? 'Taxaw wax bi te wax' : 'Interrompre et parler')
                  : (wo ? 'Tàmbali wax' : 'Parler')
              }
            >
              <Ionicons name={callPhase === 'listening' ? 'stop' : 'mic'} size={26} color={C.beige} />
            </Pressable>

            <Pressable
              onPress={handleEndCall}
              style={styles.callEndButton}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Jeexal wax bi' : "Terminer l'appel"}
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
        <View style={styles.header}>
          <View style={styles.headerDecorationOuter} />
          <View style={styles.headerDecorationInner} />

          <View style={styles.headerRow}>
            <Pressable
              onPress={() => router.back()}
              style={styles.headerBackButton}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Dellu' : 'Retour'}
            >
              <Ionicons name="chevron-back" size={18} color={C.beige} />
            </Pressable>

            <View style={styles.headerAvatar}>
              <MaterialCommunityIcons name="star-four-points-outline" size={20} color={C.terracotta} />
              <View style={styles.headerStatusDot} />
            </View>

            <View style={styles.headerTextWrap}>
              <Text style={styles.headerTitle}>Assistant SaxalWér</Text>
              <Text style={styles.headerCaption}>
                {wo ? 'Information bu bari, du diagnostic' : 'Information, jamais un diagnostic'}
              </Text>
            </View>

            <Pressable
              onPress={() => setCallModeActive(true)}
              style={styles.headerCallButton}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Tàmbali wax ci telefon' : "Parler à l'assistant comme au téléphone"}
            >
              <Ionicons name="call-outline" size={15} color={C.beige} />
            </Pressable>

            <Pressable
              onPress={toggleOralMode}
              style={styles.headerClearButton}
              accessibilityRole="button"
              accessibilityState={{ selected: oralMode }}
              accessibilityLabel={
                wo
                  ? (oralMode ? 'Fongi mode oral' : 'Ubbil mode oral')
                  : (oralMode ? 'Désactiver la lecture vocale des réponses' : 'Activer la lecture vocale des réponses')
              }
            >
              <Ionicons
                name={oralMode ? 'volume-high-outline' : 'volume-mute-outline'}
                size={15}
                color={C.beige}
              />
            </Pressable>

            {playingMsgId ? (
              <Pressable
                onPress={stopTTS}
                style={styles.headerStopSpeechButton}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Taxaw wax bi' : 'Arrêter la lecture audio'}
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
              <Ionicons name="trash-outline" size={15} color={C.beige} />
            </Pressable>
          </View>
        </View>

        <View style={styles.disclaimer}>
          <Ionicons name="lock-closed-outline" size={11} color={C.terracotta} />
          <Text style={styles.disclaimerText}>
            {wo
              ? 'Assistant bii dafa jox xam-xam rekk, du diagnostic.'
              : "Cet espace est confidentiel. L'assistant fournit des informations, pas de diagnostic."}
          </Text>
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
                            ? (wo ? 'Taxaw baat bi' : 'Arrêter la lecture')
                            : (wo ? 'Dégglu baat bi' : 'Écouter le message')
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
                    <UrgencyBadge urgencyLevel={message.urgencyLevel} size="small" style={{ marginBottom: 6 }} />
                  ) : null}

                  {message.referToProfessional ? (
                    <View style={styles.referralCard}>
                      <MaterialCommunityIcons name="stethoscope" size={14} color={C.terracotta} />
                      <Text style={styles.referralText}>Consultation médicale recommandée</Text>
                    </View>
                  ) : null}

                  {message.consultationFiche ? (
                    <Pressable
                      style={[styles.ficheDownloadButton, isFicheDownloading && styles.ficheDownloadButtonDisabled]}
                      onPress={() => handleDownloadConsultationFiche(message)}
                      disabled={isFicheDownloading}
                      accessibilityRole="button"
                      accessibilityLabel={wo ? 'Télécharger sama fiche' : 'Télécharger ma fiche'}
                    >
                      <MaterialCommunityIcons
                        name={isFicheDownloading ? 'loading' : 'file-download-outline'}
                        size={18}
                        color={C.white}
                      />
                      <Text style={styles.ficheDownloadButtonText}>
                        {isFicheDownloading
                          ? (wo ? 'Ap defar...' : 'Génération...')
                          : (wo
                              ? `Télécharger sama fiche (${message.consultationFiche.symptomsCount + message.consultationFiche.questionsCount})`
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
                      <Text style={styles.sourcesLabel}>{wo ? 'Fu ko jële' : 'Sources'}</Text>
                      {message.sources.map((source, index) => (
                        <Pressable
                          key={`${message.id}-src-${index}`}
                          onPress={() => Linking.openURL(source.url).catch(() => {})}
                          style={styles.sourceRow}
                        >
                          <Ionicons name="link-outline" size={13} color={C.copper} />
                          <Text style={styles.sourceText} numberOfLines={1}>
                            {source.title}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}

                  {message.showLocation && message.locationTags ? (
                    <View style={styles.locationWrap}>
                      <LocationFinder language={language} filterTags={message.locationTags} compact />
                    </View>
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
                {wo ? 'Mode nëbbu dafa dox' : 'Mode discret active'}
              </Text>
            </View>
          ) : null}
        </View>

        {showChips ? (
          <View style={styles.chipsSection}>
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
                <Text style={styles.recordingTitle}>{wo ? 'Mangi enregistrer...' : 'Enregistrement...'}</Text>
                <Text style={styles.recordingTimer}>{formatDuration(recordDuration)}</Text>
              </View>
            </View>

            <RecordingWaveform />

            <View style={styles.recordingActions}>
              <Pressable
                onPress={() => void cancelRecording()}
                style={styles.recordingActionMuted}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Bàyyi enregistrement bi' : "Annuler l'enregistrement"}
              >
                <Ionicons name="mic-off" size={14} color={C.beige} />
              </Pressable>
              <Pressable
                onPress={() => void stopRecording()}
                style={styles.recordingActionSend}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Yónnee enregistrement bi' : "Envoyer l'enregistrement"}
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
              {wo ? 'Nataal bi settaati' : 'Photo prête à envoyer'}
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

        <View style={styles.inputWrap}>
          <View style={styles.inputBar}>
            <Pressable
              onPress={() => void handleTakePhoto()}
              style={styles.inputIconButton}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Bind nataal' : 'Prendre une photo'}
            >
              <Ionicons name="camera-outline" size={15} color="rgba(74,47,39,0.55)" />
            </Pressable>

            <Pressable
              onPress={() => void handlePickImage()}
              style={styles.inputIconButton}
              accessibilityRole="button"
              accessibilityLabel={wo ? 'Yokk nataal' : 'Ajouter une photo'}
            >
              <Ionicons name="images-outline" size={15} color="rgba(74,47,39,0.55)" />
            </Pressable>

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
              placeholder={wo ? 'Waxal sa symptomes fii...' : 'Décris tes symptômes ici...'}
              placeholderTextColor="rgba(74,47,39,0.42)"
              style={styles.input}
              multiline
            />

            {!isRecording ? (
              <Pressable
                onPress={() => void startRecording()}
                style={styles.inputIconButton}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Enregistrer benn baat' : 'Enregistrer un message vocal'}
              >
                <Ionicons name="mic-outline" size={15} color="rgba(74,47,39,0.65)" />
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
            >
              <Ionicons
                name="send"
                size={16}
                color={input.trim() || pendingImage ? C.beige : 'rgba(74,47,39,0.35)'}
              />
            </Pressable>
          </View>

          <View style={styles.footerHint}>
            <Ionicons name="lock-closed-outline" size={9} color="rgba(74,47,39,0.3)" />
            <Text style={styles.footerHintText}>
              {wo ? 'Sa wax yi dagnu siiw' : 'Tes echanges restent strictement confidentiels'}
            </Text>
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
    fontSize: 17,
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
    fontSize: 20,
    fontWeight: '700',
  },
  callHeaderSubtitle: {
    color: 'rgba(245,241,230,0.6)',
    fontSize: 13,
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
  header: {
    backgroundColor: C.deepGreen,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 14,
    overflow: 'hidden',
  },
  headerDecorationOuter: {
    position: 'absolute',
    right: -50,
    bottom: -70,
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  headerDecorationInner: {
    position: 'absolute',
    right: -20,
    bottom: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerBackButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerStatusDot: {
    position: 'absolute',
    right: 1,
    bottom: 1,
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: C.success,
    borderWidth: 1.5,
    borderColor: C.deepGreen,
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    color: C.beige,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  headerCaption: {
    color: 'rgba(245,241,230,0.5)',
    fontSize: 10,
    fontStyle: 'italic',
    marginTop: 2,
  },
  headerStopSpeechButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.terracotta,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 3,
  },
  headerClearButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(245,241,230,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCallButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(76,175,80,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(76,175,80,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(166,93,64,0.06)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(166,93,64,0.1)',
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  disclaimerText: {
    flex: 1,
    color: 'rgba(74,47,39,0.72)',
    fontSize: 10,
    lineHeight: 15,
    fontStyle: 'italic',
  },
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
    fontSize: 10,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    // La largeur max est portée par la LIGNE (dont le parent, la liste, a une
    // largeur définie), pas par la bulle : sinon la bulle et sa maxWidth « 82% »
    // se contraignent mutuellement et s'effondrent en une colonne d'un mot sur
    // le web (« bonj / our »).
    maxWidth: '82%',
  },
  messageRowBot: {
    alignSelf: 'flex-start',
  },
  messageRowUser: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  messageBubble: {
    // flexShrink dans une ligne déjà bornée à 82% : la bulle épouse son contenu
    // pour les messages courts et se replie proprement à la marge de la ligne
    // pour les longs, au lieu de forcer une largeur en pourcentage circulaire.
    flexShrink: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  messageBubbleBot: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.08)',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  messageBubbleUser: {
    backgroundColor: C.deepGreen,
    borderBottomRightRadius: 4,
    shadowColor: C.deepGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 3,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 23,
  },
  messageTextBot: {
    color: C.deepGreen,
  },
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
    fontSize: 11,
    fontWeight: '600',
  },
  ficheDownloadButton: {
    marginTop: 8,
    maxWidth: '90%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: C.copper,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  ficheDownloadButtonDisabled: {
    opacity: 0.6,
  },
  ficheDownloadButtonText: {
    color: C.white,
    fontSize: 13,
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
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  articleMeta: {
    color: 'rgba(74,47,39,0.72)',
    fontSize: 10,
    marginTop: 2,
  },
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
    fontSize: 11,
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
    fontSize: 12,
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
    fontSize: 11,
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
    fontSize: 12,
    fontWeight: '600',
  },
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
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(74,47,39,0.12)',
  },
  categoryChipActive: {
    backgroundColor: 'rgba(26,60,52,0.08)',
    borderColor: 'rgba(26,60,52,0.22)',
  },
  categoryChipText: {
    color: 'rgba(74,47,39,0.72)',
    fontSize: 10,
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
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  topicChipText: {
    color: C.deepGreen,
    fontSize: 11,
  },
  quickActionsScroll: {
    paddingHorizontal: 16,
    paddingTop: 6,
    gap: 7,
  },
  quickActionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(26,60,52,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.16)',
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  quickActionChipText: {
    color: C.deepGreen,
    fontSize: 11,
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
    fontSize: 12,
    fontWeight: '500',
  },
  recordingTimer: {
    color: 'rgba(245,241,230,0.7)',
    fontSize: 10,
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
    backgroundColor: C.terracotta,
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
    fontSize: 11,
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
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    backgroundColor: C.white,
    borderRadius: 99,
    paddingLeft: 14,
    paddingRight: 6,
    paddingTop: 8,
    paddingBottom: 8,
    shadowColor: C.deepGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 3,
  },
  inputIconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(181,98,42,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    maxHeight: 90,
    color: C.cocoa,
    fontSize: 14,
    lineHeight: 21,
    paddingVertical: 4,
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
  footerHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 8,
  },
  footerHintText: {
    color: 'rgba(74,47,39,0.72)',
    fontSize: 9,
    fontStyle: 'italic',
    letterSpacing: 0.2,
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
