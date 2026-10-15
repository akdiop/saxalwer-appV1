import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';
import { LifeStagePoster } from '../components/article/LifeStagePoster';
import AwarenessBanner from '../components/AwarenessBanner';
import InstallHint from '../components/InstallHint';
import ScienceInviteCard from '../components/ScienceInviteCard';
import HamburgerMenu from '../components/HamburgerMenu';
import SimplifiedHome from '../components/SimplifiedHome';
import { HorizontalScroll } from '../components/HorizontalScroll';
import NextStep from '../components/NextStep';
import { recommendedParcours } from '../data/parcoursCatalog';
import SensitiveContent from '../components/SensitiveContent';
import { useApp, type QuickAccessId } from '../context/appcontext';
import { ARTICLES } from '../data/articles';
import { HEALTH_CENTERS } from '../data/healthcenters';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { DOCTORS } from './providers-module';
import { dayOfYear, pickFeaturedArticle } from '../utils/featuredArticle';
import { GLOSSARY } from '../data/glossary';
import { setPendingGlossaryTerm } from '../utils/pendingGlossaryTerm';
import { getSituationTheme } from '../utils/situationAdaptation';
import { getContextualMessage } from '../utils/situationMessages';
import { speak as speakFluent, stopSpeech } from '../utils/speech';

const BASE = {
  beige: '#F5F1E6',
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  gold: '#D4AF37',
  card: '#FFFFFF',
  border: '#E6DBCA',
  muted: '#6B5147',
} as const;

type QuickAccessDef = {
  id: QuickAccessId;
  fr: string;
  wo: string;
  route: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
};

const QUICK_ACCESS_CATALOG: QuickAccessDef[] = [
  { id: 'bibliotheque', fr: 'Bibliothèque', wo: 'Kàttan yi', route: '/bibliotheque', icon: 'bookshelf' },
  { id: 'suivi', fr: 'Mon cycle', wo: 'Topptoo', route: '/suivi', icon: 'clipboard-pulse-outline' },
  { id: 'carte', fr: 'Carte locale', wo: 'Kàrt', route: '/carte', icon: 'map-marker-radius-outline' },
  { id: 'about', fr: 'À propos', wo: 'Ci biir', route: '/about', icon: 'information-outline' },
  { id: 'orientation', fr: 'Orientation', wo: 'Jubanti', route: '/orientation', icon: 'compass-outline' },
  { id: 'mon-contexte', fr: 'Mon contexte', wo: 'Sama xaalis', route: '/mon-contexte', icon: 'account-question-outline' },
  { id: 'orientation-sensible', fr: 'Orientation sensible', wo: 'Jubanti bu sell', route: '/orientation-sensible', icon: 'shield-outline' },
  { id: 'chat', fr: 'Chat', wo: 'Wax ak AI', route: '/chat', icon: 'message-processing-outline' },
  { id: 'medecins', fr: 'Médecins', wo: 'Doktoor', route: '/medecins', icon: 'stethoscope' },
  { id: 'journal', fr: 'Journal', wo: 'Téere bés', route: '/journal', icon: 'book-edit-outline' },
  { id: 'faq', fr: 'FAQ', wo: 'Laaj yu bari', route: '/faq', icon: 'help-circle-outline' },
  { id: 'glossaire', fr: 'Glossaire', wo: 'Waxi-kàddu', route: '/glossaire', icon: 'alphabetical-variant' },
  { id: 'communaute', fr: 'Communauté', wo: 'Mbootaay', route: '/communaute', icon: 'account-group-outline' },
  { id: 'urgence', fr: 'Urgence', wo: 'Gaaw', route: '/urgence', icon: 'alert-circle-outline' },
  { id: 'stats-sante', fr: 'Statistiques', wo: 'Limu yaram', route: '/suivi', icon: 'chart-line' },
  { id: 'calendrier', fr: 'Calendrier', wo: 'Kalendriye', route: '/calendrier', icon: 'calendar-month-outline' },
  { id: 'premieres-regles', fr: 'Premières règles', wo: 'Règles yu jëkk', route: '/premieres-regles', icon: 'flower-outline' },
  { id: 'parcours-menopause', fr: 'Ménopause', wo: 'Ménopause', route: '/parcours-menopause', icon: 'white-balance-sunny' },
  { id: 'mes-parcours', fr: 'Mes parcours', wo: 'Sama yoon yi', route: '/mes-parcours', icon: 'map-marker-path' },
];

// Les tuiles pointant vers le suivi du cycle doivent renvoyer vers le suivi
// de grossesse dédié une fois enceinte : suivre ses règles n'a plus de sens
// à ce stade du parcours.
function resolveQuickAccessDisplay(item: QuickAccessDef, lifeSituation: string | null, wo: boolean) {
  if ((item.id === 'suivi' || item.id === 'stats-sante') && lifeSituation === 'pregnant') {
    return {
      route: '/grossesse',
      label: item.id === 'suivi' ? (wo ? 'Wottu Gatt gi' : 'Suivi grossesse') : wo ? item.wo : item.fr,
    };
  }
  return { route: item.route, label: wo ? item.wo : item.fr };
}

const DEFAULT_QUICK_ACCESS: QuickAccessId[] = [
  'bibliotheque',
  'suivi',
  'chat',
  'about',
  'orientation',
  'mon-contexte',
  'carte',
  'urgence',
];

// Raccourcis par situation de vie déclarée à l'onboarding. Les autres
// situations ('general', 'prefer-not-say'…) utilisent DEFAULT_QUICK_ACCESS.
const LIFE_SITUATION_QUICK_ACCESS: Partial<Record<string, QuickAccessId[]>> = {
  curious: ['bibliotheque', 'chat', 'faq', 'glossaire'],
  cycles: ['bibliotheque', 'chat', 'suivi', 'journal'],
  contraception: ['bibliotheque', 'chat', 'mon-contexte', 'medecins'],
  pregnant: ['bibliotheque', 'chat', 'suivi', 'urgence', 'medecins'],
  trying: ['bibliotheque', 'chat', 'suivi', 'medecins'],
  postpartum: ['bibliotheque', 'chat', 'journal', 'urgence', 'medecins'],
  menopause: ['bibliotheque', 'chat', 'journal', 'medecins'],
  general: ['bibliotheque', 'chat', 'orientation', 'urgence'],
};

function getDefaultQuickAccess(lifeSituation: string | null): QuickAccessId[] {
  if (lifeSituation) {
    const situationDefault = LIFE_SITUATION_QUICK_ACCESS[lifeSituation];
    if (situationDefault) {
      return situationDefault;
    }
  }
  return DEFAULT_QUICK_ACCESS;
}

type SuggestionItem = {
  key: string;
  title: string;
  titleWo: string;
  subtitle: string;
  subtitleWo: string;
  route: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  tone: string;
};

const FALLBACK_SUGGESTIONS: SuggestionItem[] = [
  {
    key: 'fallback-cycle',
    title: 'Comprendre mon cycle',
    titleWo: 'Xam sama cycle',
    subtitle: 'Un guide clair pour relier symptômes et périodes du cycle.',
    subtitleWo: 'Ab guide bu leer ngir jokkoo say siin ak waxtu yu cycle bi.',
    route: '/bibliotheque/25',
    icon: 'moon-waning-crescent',
    tone: '#E9D4C5',
  },
  {
    key: 'fallback-consultation',
    title: 'Parler sans gêne en consultation',
    titleWo: 'Wax bu leer ci consultation',
    subtitle: 'Prépare tes mots-clés avant de voir un professionnel.',
    subtitleWo: 'Waajal say baat yu am solo balaa nga gis doktoor bi.',
    route: '/ressources?focus=consultation',
    icon: 'account-voice',
    tone: '#DCE8DF',
  },
  {
    key: 'fallback-suivi',
    title: 'Suivi rapide aujourd’hui',
    titleWo: 'Topptoo bu gaaw tey',
    subtitle: 'Enregistre humeur, douleurs et énergie en moins d’une minute.',
    subtitleWo: 'Bind sa xel, metit ak doole ci lu néew ci benn diggante.',
    route: '/suivi',
    icon: 'heart-pulse',
    tone: '#F0E8CB',
  },
];

// Suggestions génériques qui tournent chaque jour dans « Suggestions pour aujourd'hui ».
function buildRotatingSuggestionPool(profileIncomplete: boolean): SuggestionItem[] {
  const pool: SuggestionItem[] = [
    FALLBACK_SUGGESTIONS[2], // suivre son cycle aujourd'hui
    FALLBACK_SUGGESTIONS[1], // préparer une consultation
    {
      key: 'pool-rdv',
      title: 'Prendre rendez-vous',
      titleWo: 'Jël rendez-vous',
      subtitle: 'Trouve un médecin ou une sage-femme près de toi et appelle directement.',
      subtitleWo: 'Wut ab doktoor walla ab bajenu gox ci sa wet te woote ko direkt.',
      route: '/medecins',
      icon: 'calendar-check-outline',
      tone: '#DCE8DF',
    },
    {
      key: 'pool-myth',
      title: 'Mythe ou réalité ?',
      titleWo: 'Mythe walla dëgg ?',
      subtitle: 'Teste tes connaissances sur une idée reçue en santé.',
      subtitleWo: 'Seetlu sa xam-xam ci ab xalaat bu ñu wax ci wér-gi-yaram.',
      route: '/mythe-ou-realite',
      icon: 'help-circle-outline',
      tone: '#F0E8CB',
    },
    {
      key: 'pool-glossaire',
      title: 'Comprendre les mots de santé',
      titleWo: 'Xam baat yu wér-gi-yaram',
      subtitle: 'Des définitions claires pour les termes médicaux courants.',
      subtitleWo: 'Firi yu leer ngir baat yu doktoor yi gëna jëfandikoo.',
      route: '/glossaire',
      icon: 'alphabetical-variant',
      tone: '#E9D4C5',
    },
    {
      key: 'pool-article',
      title: 'Lire un article',
      titleWo: 'Jàng ab xibaar',
      subtitle: 'Explore la bibliothèque, avec des fiches adaptées à ta situation.',
      subtitleWo: 'Seetlu bibliothèque bi, ak fiche yu jëm ci say soxla.',
      route: '/bibliotheque',
      icon: 'book-open-page-variant-outline',
      tone: '#DCE8DF',
    },
  ];

  if (profileIncomplete) {
    pool.push({
      key: 'pool-profile',
      title: 'Compléter mon profil',
      titleWo: 'Feesal sama profil',
      subtitle: 'Pour des suggestions encore plus adaptées à ta situation.',
      subtitleWo: 'Ngir am njariñ yu gëna jëm ci yow.',
      route: '/edit-profile',
      icon: 'account-edit-outline',
      tone: '#F0E8CB',
    });
  }

  return pool;
}

// Fait glisser d'une position chaque jour la paire retenue dans le
// réservoir, en écartant la destination déjà couverte par la carte
// principale pour ne jamais répéter deux fois le même lien.
function pickDailyPair(pool: SuggestionItem[], primaryRoute: string, seed: number): SuggestionItem[] {
  const candidates = pool.filter((item) => item.route !== primaryRoute);
  if (candidates.length === 0) {
    return [];
  }
  const offset = seed % candidates.length;
  const rotated = [...candidates.slice(offset), ...candidates.slice(0, offset)];
  return rotated.slice(0, 2);
}

// Première carte : situation de vie, besoins et objectif de l'orientation.
// Les deux suivantes changent chaque jour (buildRotatingSuggestionPool).
function getPersonalizedSuggestions(
  lifeSituation: string | null,
  selectedNeeds: string[],
  orientationGoal: string | null | undefined,
  pregnancyStatus?: string | null,
  profileIncomplete = false,
  now: Date = new Date(),
): SuggestionItem[] {
  // "Difficultés à concevoir" est enregistré dans pregnancyStatus mais retombe
  // sur lifeSituation 'trying' : après (parfois) longtemps à essayer, la carte
  // enjouée "Optimiser tes chances" peut blesser. On propose plutôt un pas
  // concret et déculpabilisant (causes, examens, bilan à deux).
  const strugglingToConceive = lifeSituation === 'trying' && pregnancyStatus === 'difficulty';

  let primary: SuggestionItem;

  if (strugglingToConceive && orientationGoal !== 'consult' && orientationGoal !== 'prevent') {
    primary = {
      key: 'life-difficulty',
      title: 'Comprendre les causes et les examens',
      titleWo: 'Xam lu ko waraale ak seetlu yi',
      subtitle: 'Après un certain temps, un bilan aide à y voir clair — pour toi et pour ton partenaire.',
      subtitleWo: 'Su amee diirub yàggu, ab bilan dina la dimbali nga leer — yow ak sa jëkkër.',
      route: '/bibliotheque/9',
      icon: 'clipboard-search-outline',
      tone: '#DCE8DF',
    };
  } else if (orientationGoal === 'consult') {
    primary = {
      key: 'goal-consult',
      title: 'Trouver un centre près de toi',
      titleWo: 'Wut ab biir ci sa wet',
      subtitle: 'Localise les structures de santé les plus proches, avec filtres utiles.',
      subtitleWo: 'Seetlu biir yu wér-gi-yaram yu gëna jege, ak filtre yu am njariñ.',
      route: '/carte',
      icon: 'map-marker-radius-outline',
      tone: '#DCE8DF',
    };
  } else if (orientationGoal === 'prevent') {
    primary = {
      key: 'goal-prevent',
      title: 'Mieux te prémunir',
      titleWo: 'Moytu bu gëna baax',
      subtitle: 'Dépistage, contraception et gestes de prévention essentiels.',
      subtitleWo: 'Dépistage, contraception ak jëf yu moytu yu am solo.',
      route: '/bibliotheque?tag=Prévention',
      icon: 'shield-check-outline',
      tone: '#E9D4C5',
    };
  } else if (lifeSituation === 'trying') {
    primary = {
      key: 'life-trying',
      title: 'Optimiser tes chances de conception',
      titleWo: 'Gëna sa chance conception',
      subtitle: 'Repères sur la fenêtre fertile et le suivi de l’ovulation.',
      subtitleWo: 'Xam-xam ci waxtu bu gëna am chance ak topptoo ovulation bi.',
      route: '/bibliotheque?tag=Fertilité',
      icon: 'creation',
      tone: '#E9D4C5',
    };
  } else if (lifeSituation === 'pregnant' || selectedNeeds.includes('Suivi de grossesse')) {
    primary = {
      key: 'life-pregnant',
      title: 'Suivre ma grossesse semaine après semaine',
      titleWo: 'Topptoo sama gatt ci ayubés yépp',
      subtitle: 'Étapes clés, rendez-vous à prévoir, signes à surveiller.',
      subtitleWo: 'Étape yu am solo, rendez-vous yu war a def, siin yu war a xool.',
      route: lifeSituation === 'pregnant' ? '/grossesse' : '/bibliotheque?tag=Grossesse',
      icon: 'baby-face-outline',
      tone: '#E9D4C5',
    };
  } else if (lifeSituation === 'menopause') {
    primary = {
      key: 'life-menopause',
      title: 'Vivre sereinement la ménopause',
      titleWo: 'Dund ménopause bi ak jàmm',
      subtitle: 'Bouffées de chaleur, sommeil, humeur : ce qui aide vraiment.',
      subtitleWo: 'Tàng gu gaaw, nelaw, xel : lu ko dimbali dëgg-dëgg.',
      route: '/bibliotheque?tag=Ménopause',
      icon: 'white-balance-sunny',
      tone: '#E9D4C5',
    };
  } else if (lifeSituation === 'contraception') {
    primary = {
      key: 'life-contraception',
      title: 'Comparer les méthodes de contraception',
      titleWo: 'Comparé méthode contraception yi',
      subtitle: 'Efficacité, effets secondaires, ce qui convient à ta situation.',
      subtitleWo: 'Efficacité, effet segondeer, lu jëm ci say soxla.',
      // Route direct vers le guide des méthodes plutôt qu'une recherche par tag :
      // "Contraception" en tag remonte aussi des fiches Foi & Santé (Islam,
      // Christianisme), hors-sujet pour qui veut comparer des méthodes.
      route: '/bibliotheque/1',
      icon: 'shield-outline',
      tone: '#E9D4C5',
    };
  } else {
    primary = FALLBACK_SUGGESTIONS[0];
  }

  const pool = buildRotatingSuggestionPool(profileIncomplete);
  const pair = pickDailyPair(pool, primary.route, dayOfYear(now));

  return [primary, ...pair].slice(0, 3);
}

// Témoignages anonymisés : pas de prénom ni d'initiale identifiante, seulement
// un rôle générique + âge + ville. L'ordre est mélangé à chaque montée de
// l'écran (voir shuffledTestimonials) pour ne pas toujours mettre le même
// témoignage en avant.
const TESTIMONIALS = [
  {
    id: 'cycle-symptomes',
    quote: 'Avant, je savais juste que j’avais mal, sans pouvoir l’expliquer. Avec SaxalWér, j’ai appris à observer mon cycle et à mettre des mots sur mes symptômes avant ma consultation.',
    quoteWo: 'Balaa, xamoon naa rekk ne dama’y metit, waaye mënuma ko leeral. Ak SaxalWér, jàng naa xool sama cycle ak wax sama symptôme yi bu baax balaa consultation bi.',
    role: 'Étudiante',
    roleWo: 'Jàngkat',
    age: '24 ans',
    ageWo: '24 at',
    location: 'Dakar',
  },
  {
    id: 'mode-discret',
    quote: 'Le mode discret m’a beaucoup aidée pour consulter des sujets sensibles sans attirer l’attention, même quand je n’avais que quelques minutes seule.',
    quoteWo: 'Mode nëbbu bi dimbali na ma lool ngir xool sujet yu sell te bañ a jàppandi, doonte dama amoon ay simili minit rekk sama bopp.',
    role: 'Mère de famille',
    roleWo: 'Yaay',
    age: '31 ans',
    ageWo: '31 at',
    location: 'Thiès',
  },
  {
    id: 'menopause',
    quote: 'Quand la ménopause a commencé, j’étais perdue. SaxalWér m’a montré que c’est une transition, pas une fin. Les métaphores de la nature m’apaisent.',
    quoteWo: 'Bi ménopause tàmbalee, jaaxle naa. SaxalWér won na ma ne mooy transition, du muj. Léeral yu nature yi dana ma dal.',
    role: 'Commerçante',
    roleWo: 'Jaaykat',
    age: '42 ans',
    ageWo: '42 at',
    location: 'Kaolack',
  },
];

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Mode simplifié : aperçu court plutôt que la citation complète, avec un
// bouton "Écouter" pour entendre le témoignage en entier sans le lire.
function truncateQuote(text: string, maxLength = 72): string {
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength).trimEnd()}…`;
}

function firstName(fullName: string) {
  const trimmed = fullName.trim();
  if (!trimmed) {
    return '';
  }
  return trimmed.split(/\s+/)[0] ?? '';
}

// Certains messages visent explicitement à décomplexer la parole autour de
// la santé intime — un frein culturel courant, distinct du simple ton
// apaisant des messages d'origine.
const SERENITY_MESSAGES: { fr: string; wo: string }[] = [
  { fr: 'Le vent porte la sérénité', wo: 'Ngelaw li yóbbu jàmm' },
  { fr: 'Un pas à la fois, à ton rythme', wo: 'Tàllibe bu nekk, ci sa rythme' },
  { fr: 'Ton corps mérite douceur et écoute', wo: 'Sa yaram am na solo, deggluko' },
  { fr: 'Parler de son corps n’est jamais une honte', wo: 'Wax ci sa yaram du kersa' },
  { fr: 'Poser une question, c’est déjà prendre soin de soi', wo: 'Laaj mooy njëkk taxawaay ngir sa bopp' },
  { fr: 'Aucun sujet n’est tabou quand il s’agit de ta santé', wo: 'Amul sujet bu war a nëbb ci wàllu sa wér-gu-yaram' },
];

function getSerenityMessage(): { fr: string; wo: string } {
  const dayIndex = new Date().getDate() % SERENITY_MESSAGES.length;
  return SERENITY_MESSAGES[dayIndex];
}

type LifeStageKey = 'young' | 'autonomie' | 'fertilite' | 'pregnant' | 'postpartum' | 'mature';

// Ménopause affichée seulement si l'âge la rend plausible.
const MENOPAUSE_IMPLAUSIBLE_AGES = new Set(['15-17', '18-24', '25-34']);

// Même garde-fou d'âge que getSituationTheme et getLifeStageKey, pour que
// raccourcis et suggestions restent cohérents avec le badge et le poster.
function getEffectiveLifeSituation(lifeSituation: string | null, selectedAge: string | null): string | null {
  if (lifeSituation === 'menopause' && selectedAge && MENOPAUSE_IMPLAUSIBLE_AGES.has(selectedAge)) {
    return 'general';
  }
  return lifeSituation;
}

function getLifeStageKey(selectedAge: string | null, lifeSituation: string | null): LifeStageKey {
  // Un poster par étape maternelle : pas de contenu prénatal pour un projet
  // bébé ni pour le post-partum.
  if (lifeSituation === 'trying') {
    return 'fertilite';
  }
  if (lifeSituation === 'pregnant') {
    return 'pregnant';
  }
  if (lifeSituation === 'postpartum') {
    return 'postpartum';
  }
  const menopausePlausible = !selectedAge || !MENOPAUSE_IMPLAUSIBLE_AGES.has(selectedAge);
  if ((lifeSituation === 'menopause' && menopausePlausible) || selectedAge === '50+') {
    return 'mature';
  }
  if (selectedAge === '15-17') {
    return 'young';
  }
  return 'autonomie';
}

const LIFE_STAGE_LABELS: Record<LifeStageKey, string> = {
  young: 'Découverte',
  autonomie: 'Autonomie',
  fertilite: 'Projet bébé',
  pregnant: 'Maternité',
  postpartum: 'Post-partum',
  mature: 'Plénitude',
};

// « Adapté à tes besoins » doit l'être vraiment : les raccourcis suivent la
// situation de vie choisie à l'onboarding (une femme en projet bébé ne doit
// pas être renvoyée vers la contraception).
function getNeedsShortcuts(lifeSituation: string | null, pregnancyStatus?: string | null, wo = false) {
  switch (lifeSituation) {
    case 'trying':
      // Difficultés à concevoir : bilan et soutien plutôt que conseils d'optimisation.
      if (pregnancyStatus === 'difficulty') {
        return [
          { key: 'infertilite', label: wo ? 'Xam lu waral jur gi tardé' : 'Comprendre l’infertilité', icon: 'clipboard-search-outline' as const, route: '/bibliotheque/9' },
          { key: 'pma', label: wo ? 'PMA ak pexe yu doktoor' : 'PMA & options médicales', icon: 'hospital-box-outline' as const, route: '/bibliotheque/130' },
          { key: 'soutien', label: wo ? 'Gis ndimbal' : 'Trouver du soutien', icon: 'hand-heart-outline' as const, route: '/soutien' },
        ];
      }
      return [
        { key: 'fertilite', label: wo ? 'Xam sama fertilité' : 'Comprendre ma fertilité', icon: 'creation' as const, route: '/bibliotheque/3' },
        { key: 'ovulation', label: wo ? 'Topp sama ovulation' : 'Suivre mon ovulation', icon: 'moon-waning-crescent' as const, route: '/suivi' },
        { key: 'pma', label: wo ? 'PMA ak pexe yu doktoor' : 'PMA & options médicales', icon: 'hospital-box-outline' as const, route: '/bibliotheque/130' },
      ];
    case 'pregnant':
      return [
        { key: 'grossesse', label: wo ? 'Topp sama ëmb' : 'Suivre ma grossesse', icon: 'baby-face-outline' as const, route: '/grossesse' },
        { key: 'journal-grossesse', label: wo ? 'Bind ci sama journal' : 'Écrire dans mon journal', icon: 'notebook-edit-outline' as const, route: '/grossesse?view=journal' },
        { key: 'plan', label: wo ? 'Sama plan wasin' : 'Mon plan de naissance', icon: 'clipboard-text-outline' as const, route: '/bibliotheque/132' },
      ];
    case 'postpartum':
      return [
        { key: 'soutien', label: wo ? 'Ndimbal ginnaaw wasin' : 'Soutien post-partum', icon: 'hand-heart-outline' as const, route: '/parcours-postpartum' },
        { key: 'allaitement', label: wo ? 'Nàmpal' : 'Allaitement', icon: 'baby-bottle-outline' as const, route: '/bibliotheque/23' },
      ];
    case 'menopause':
      return [
        { key: 'menopause', label: wo ? 'Sama yoonu ménopause' : 'Mon parcours ménopause', icon: 'white-balance-sunny' as const, route: '/parcours-menopause' },
        { key: 'sommeil', label: wo ? 'Nelaw ak xel' : 'Sommeil & humeur', icon: 'weather-night' as const, route: '/bibliotheque/21' },
      ];
    case 'cycles':
      return [
        { key: 'cycle', label: wo ? 'Xam sama cycle' : 'Comprendre mon cycle', icon: 'moon-waning-crescent' as const, route: '/bibliotheque/25' },
        // Recherche par tag "Douleurs" trop large (remonte allaitement,
        // fibromes...) : renvoie directement vers la fiche dédiée aux
        // douleurs de règles/pelviennes.
        { key: 'douleurs', label: wo ? 'Metit yu weer' : 'Douleurs de règles', icon: 'lightning-bolt-outline' as const, route: '/parcours-regles-douloureuses' },
      ];
    case 'contraception':
      return [
        { key: 'methodes', label: wo ? 'Xool pexe yi' : 'Explorer les méthodes', icon: 'shield-outline' as const, route: '/bibliotheque/1' },
        { key: 'urgence', label: wo ? 'Contraception bu jamp' : "Contraception d'urgence", icon: 'clock-alert-outline' as const, route: '/bibliotheque/17' },
      ];
    case 'curious':
      // Découverte : comprendre son corps et son cycle, se protéger — pas de
      // raccourci "Fertilité & ovulation", hors-sujet pour qui explore.
      return [
        { key: 'cycle', label: wo ? 'Xam sama cycle' : 'Comprendre mon cycle', icon: 'moon-waning-crescent' as const, route: '/bibliotheque/25' },
        { key: 'corps', label: wo ? 'Déglu sama yaram' : 'Écoute de mon corps', icon: 'heart-outline' as const, route: '/bibliotheque/135' },
        { key: 'prevention', label: wo ? 'Moytu ak IST' : 'Prévention & IST', icon: 'shield-outline' as const, route: '/bibliotheque/4' },
      ];
    default:
      return [
        { key: 'methodes', label: wo ? 'Xool pexe yi' : 'Explorer les méthodes', icon: 'shield-outline' as const, route: '/bibliotheque/1' },
        // Renvoie vers la fiche fertilité dédiée (3) plutôt qu'une recherche
        // par tag, cohérent avec les autres raccourcis ciblés.
        { key: 'fertilite', label: wo ? 'Xam sama fertilité' : 'Comprendre ma fertilité', icon: 'creation' as const, route: '/bibliotheque/3' },
      ];
  }
}

export default function HomeMainScreen() {
    // --- Ajout hooks et logique recherche ---
    const [searchValue, setSearchValue] = useState('');
    const [searchError, setSearchError] = useState('');
    const [searchFocused, setSearchFocused] = useState(false);
    const searchBlurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Sur web, le blur précède le clic sur une suggestion : fermeture retardée
    // (comme dans screens/library.tsx).
    const handleSearchBlur = () => {
      searchBlurTimer.current = setTimeout(() => setSearchFocused(false), 150);
    };
    useEffect(() => () => {
      if (searchBlurTimer.current) {
        clearTimeout(searchBlurTimer.current);
      }
    }, []);

    function normalize(str: string) {
      return (
        str
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/['’`-]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .toLowerCase()
      );
    }

    function handleSearch() {
      setSearchError('');
      const query = normalize(searchValue);
      if (!query) return;

      // Recherche dans les articles (titre/tags)
      const foundArticle = ARTICLES.find(
        (a) => normalize(a.title).includes(query) || (a.tags && a.tags.some((t) => normalize(t).includes(query)))
      );
      if (foundArticle) {
        router.push(`/bibliotheque/${foundArticle.id}` as never);
        return;
      }

      // Recherche dans le glossaire (terme) : transmis en mémoire plutôt
      // que par l'URL, pour ne pas laisser une recherche santé dans
      // l'historique du navigateur sur le build web.
      const foundTerm = Object.keys(GLOSSARY).find((term) => normalize(term).includes(query));
      if (foundTerm) {
        setPendingGlossaryTerm(foundTerm);
        router.push('/glossaire' as never);
        return;
      }

      // Recherche aussi dans le répertoire médecins (nom, spécialité, lieu).
      const foundDoctor = DOCTORS.find(
        (d) =>
          normalize(d.name).includes(query) ||
          normalize(d.specialty).includes(query) ||
          normalize(d.location).includes(query)
      );
      if (foundDoctor) {
        router.push(`/medecins?q=${encodeURIComponent(searchValue.trim())}` as never);
        return;
      }

      // Recherche dans la carte des centres de santé (nom/ville/tags).
      const foundCenter = HEALTH_CENTERS.find(
        (c) =>
          normalize(c.name).includes(query) ||
          normalize(c.city).includes(query) ||
          c.tags.some((t) => normalize(t).includes(query))
      );
      if (foundCenter) {
        router.push(`/carte?q=${encodeURIComponent(searchValue.trim())}` as never);
        return;
      }

      setSearchError('Aucun résultat trouvé.');
    }
  const router = useRouter();
  const {
    userProfile,
    selectedAge,
    lifeSituation,
    selectedNeeds,
    language,
    setLanguage,
    unreadCount,
    quickAccessItems,
    setQuickAccessItems,
    oralMode,
    discreteMode,
    toggleOralMode,
    toggleDiscreteMode,
    experienceMode,
    orientationSession,
    sensitiveOrientation,
    dismissedSuggestionCards,
    dismissSuggestionCard,
    personalization,
    appLockEnabled,
  } = useApp();

  const voiceInput = useVoiceInput(language === 'wo');

  // Micro de recherche (Mode Simplifié) : on lance la recherche directement
  // avec le texte transcrit, pour éviter une étape de relecture/validation
  // supplémentaire à une utilisatrice qui a justement choisi le mode simple.
  async function handleVoiceSearch() {
    if (voiceInput.isRecording) {
      const transcription = await voiceInput.stop();
      if (transcription && transcription.trim()) {
        setSearchValue(transcription.trim());
        setSearchError('');
        setTimeout(handleSearch, 0);
      }
      return;
    }
    await voiceInput.start();
  }

  // Suggestions de saisie automatique : des 2 lettres, propose des articles
  // (avec leur theme/categorie) et des termes du glossaire correspondants,
  // pour eviter d'attendre la validation "Rechercher" avant tout retour.
  const searchSuggestions = useMemo(() => {
    const query = normalize(searchValue);
    if (query.length < 2) return [];

    const articleMatches = ARTICLES.filter(
      (a) => normalize(a.title).includes(query) || (a.tags && a.tags.some((t) => normalize(t).includes(query)))
    )
      .slice(0, 4)
      .map((a) => ({
        key: `article-${a.id}`,
        kind: 'article' as const,
        id: a.id,
        title: language === 'wo' ? a.titleWo : a.title,
        theme: language === 'wo' ? a.categoryWo : a.category,
      }));

    const glossaryMatches = Object.keys(GLOSSARY)
      .filter((term) => normalize(term).includes(query))
      .slice(0, 2)
      .map((term) => ({
        key: `glossary-${term}`,
        kind: 'glossary' as const,
        term,
        title: term,
        theme: language === 'wo' ? 'Baat yu leer' : 'Glossaire',
      }));

    return [...articleMatches, ...glossaryMatches].slice(0, 5);
  }, [searchValue, language]);

  const handleSuggestionPress = (
    suggestion: { kind: 'article'; id: number } | { kind: 'glossary'; term: string }
  ) => {
    if (searchBlurTimer.current) {
      clearTimeout(searchBlurTimer.current);
    }
    setSearchFocused(false);
    if (suggestion.kind === 'article') {
      router.push(`/bibliotheque/${suggestion.id}` as never);
    } else {
      setPendingGlossaryTerm(suggestion.term);
      router.push('/glossaire' as never);
    }
  };

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editingQuickAccess, setEditingQuickAccess] = useState<QuickAccessId[]>(quickAccessItems);

  // Situation retenue après garde-fou d'âge (ex. ménopause à 25-34 → général) :
  // sert de source unique pour le badge, le poster, les raccourcis et les
  // suggestions, afin qu'ils ne se contredisent jamais entre eux.
  const effectiveLifeSituation = useMemo(
    () => getEffectiveLifeSituation(lifeSituation, selectedAge),
    [lifeSituation, selectedAge],
  );

  const situationTheme = useMemo(
    () => getSituationTheme(lifeSituation, selectedAge),
    [lifeSituation, selectedAge],
  );

  const contextualMessage = useMemo(
    () => getContextualMessage(selectedAge, lifeSituation, language),
    [language, lifeSituation, selectedAge],
  );

  // Mode simplifié : mêmes rubriques, éléments agrandis, sections redondantes
  // avec l'accès rapide masquées.
  const guided = experienceMode === 'guide';

  // Accès rapide vide tant que l'utilisatrice n'a rien choisi : une carte
  // l'invite à choisir ses raccourcis. Le mode simplifié garde des raccourcis
  // par défaut, car il masque les sections qui feraient doublon.
  const visibleQuickAccess =
    quickAccessItems.length > 0
      ? quickAccessItems
      : guided
        ? getDefaultQuickAccess(effectiveLifeSituation)
        : [];

  const recommendedModule = recommendedParcours(effectiveLifeSituation, selectedAge, userProfile.pregnancyStatus);

  const greetingName = firstName(userProfile.name);
  const greetingPrefix =
    language === 'wo'
      ? situationTheme?.greeting.wo ?? 'Nanga def,'
      : situationTheme?.greeting.fr ?? 'Bonjour,';
  const greetingSubtitle =
    language === 'wo'
      ? situationTheme?.subgreeting.wo ?? 'SaxalWér ngi fi ngir sa jàmm.'
      : situationTheme?.subgreeting.fr ?? 'Cet espace est tien. Explore librement.';

  const serenityMessage = useMemo(() => getSerenityMessage(), []);
  const lifeStage = useMemo(
    () => getLifeStageKey(selectedAge, effectiveLifeSituation),
    [selectedAge, effectiveLifeSituation],
  );
  const lifeStageLabel = LIFE_STAGE_LABELS[lifeStage];

  // Mélangé une seule fois par arrivée sur l'écran (pas à chaque re-render),
  // pour ne pas toujours mettre le même témoignage en avant.
  const visibleTestimonials = useMemo(() => shuffled(TESTIMONIALS), []);

  // Lecture de l'accueil en mode simplifié, seulement si l'audio a été activé
  // (oralMode). Coupée en quittant l'écran.
  useEffect(() => {
    if (!guided || !oralMode) {
      return;
    }
    speakFluent(`${greetingPrefix} ${greetingName}`.trim(), { wo: language === 'wo' });
    return () => stopSpeech();
  }, [guided, oralMode, greetingPrefix, greetingName, language]);

  // Suggestions volontaires : jamais bloquantes, jamais répétées une fois
  // fermées. On ne les propose que si l'étape correspondante n'est ni
  // faite ni déjà écartée par l'utilisatrice.
  const isProfileEmpty =
    !userProfile.name &&
    !userProfile.religiousFaith &&
    !userProfile.aboutMe &&
    userProfile.healthConditions.length === 0;

  const isPersonalizationEmpty =
    !personalization.livingContext &&
    !personalization.privacyLevel &&
    !personalization.preferredTone &&
    !personalization.audioPreference;

  const profileHints = useMemo(() => {
    const hints: {
      id: string;
      icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
      title: string;
      titleWo: string;
      subtitle: string;
      subtitleWo: string;
      route: string;
    }[] = [];

    // Le code d'ouverture est rangé dans le profil, peu visible : on le
    // propose ici en premier, tant qu'il n'est pas activé.
    if (!appLockEnabled) {
      hints.push({
        id: 'app-lock',
        icon: 'lock-outline',
        title: 'Souhaites-tu mettre un code pour ouvrir ton application ?',
        titleWo: 'Bëgg nga def ab code ngir ubbi sa application ?',
        subtitle: 'Personne d’autre ne pourra l’ouvrir sur ton téléphone. Optionnel.',
        subtitleWo: 'Kenn du ko mana ubbi ci sa telefon. Du fardo.',
        route: '/parametres?code=1',
      });
    }

    // L'onboarding ne demande que l'âge et les besoins : le reste du
    // questionnaire (contexte, ton, audio…) se fait ici, quand elle veut.
    if (isPersonalizationEmpty) {
      hints.push({
        id: 'personnaliser-espace',
        icon: 'tune-variant',
        title: 'Personnalise ton espace',
        titleWo: 'Méngale sa bérab',
        subtitle: 'Quelques questions rapides pour adapter le ton, l’audio et la discrétion. Optionnel.',
        subtitleWo: 'Ay laaj yu gaaw ngir méngale wax ji, baat bi ak sutura. Du fardo.',
        route: '/onboarding/personnalisation',
      });
    }
    if (isProfileEmpty) {
      hints.push({
        id: 'fill-profile',
        icon: 'account-edit-outline',
        title: 'Souhaites-tu remplir ton profil ?',
        titleWo: 'Bëgg nga feesal sa profil ?',
        subtitle: 'Pour des suggestions plus adaptées à ta situation. Optionnel.',
        subtitleWo: 'Ngir am njariñ yu gëna jëm ci yow. Du fardo.',
        route: '/edit-profile',
      });
    }
    if (!orientationSession?.completedAt) {
      hints.push({
        id: 'orientation-sante',
        icon: 'compass-outline',
        title: "Souhaites-tu faire ton orientation santé ?",
        titleWo: 'Bëgg nga def sa orientation wér ?',
        subtitle: '5 questions rapides pour un bilan personnalisé. Optionnel.',
        subtitleWo: '5 laaj yu gaaw ngir am bilan bu jëm ci yow. Du fardo.',
        route: '/orientation',
      });
    }
    if (!sensitiveOrientation?.completedAt) {
      hints.push({
        id: 'orientation-sensible',
        icon: 'shield-outline',
        title: 'Souhaites-tu compléter ton orientation sensible ?',
        titleWo: 'Bëgg nga jeexal sa orientation bu sell ?',
        subtitle: 'Pour des recommandations plus discrètes si besoin. Optionnel.',
        subtitleWo: 'Ngir njëriñ yu gëna sutura su ko soxlaa. Du fardo.',
        route: '/orientation-sensible',
      });
    }
    // Deux suggestions à la fois au plus, pour ne pas surcharger l'accueil.
    return hints.filter((hint) => !dismissedSuggestionCards.includes(hint.id)).slice(0, 2);
  }, [
    appLockEnabled,
    isPersonalizationEmpty,
    isProfileEmpty,
    orientationSession?.completedAt,
    sensitiveOrientation?.completedAt,
    dismissedSuggestionCards,
  ]);

  const orientationGoal = orientationSession?.completedAt ? orientationSession.answers?.['goal'] : null;
  const personalizedSuggestions = useMemo(
    () =>
      getPersonalizedSuggestions(
        effectiveLifeSituation,
        selectedNeeds,
        orientationGoal,
        userProfile.pregnancyStatus,
        isProfileEmpty,
      ),
    [effectiveLifeSituation, selectedNeeds, orientationGoal, userProfile.pregnancyStatus, isProfileEmpty],
  );

  // Lecture du jour, filtrée par parcours et tranche d'âge (même logique que la bibliothèque).
  const dailyArticle = useMemo(
    () => pickFeaturedArticle(ARTICLES, lifeSituation, selectedAge),
    [lifeSituation, selectedAge],
  );

  const addQuickAccess = (id: QuickAccessId) => {
    setEditingQuickAccess((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const removeQuickAccess = (id: QuickAccessId) => {
    setEditingQuickAccess((prev) => prev.filter((item) => item !== id));
  };

  const moveQuickAccess = (id: QuickAccessId, direction: -1 | 1) => {
    setEditingQuickAccess((prev) => {
      const index = prev.indexOf(id);
      if (index < 0) {
        return prev;
      }
      const target = index + direction;
      if (target < 0 || target >= prev.length) {
        return prev;
      }
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const saveQuickAccess = () => {
    setQuickAccessItems(editingQuickAccess.slice(0, 8));
    setSettingsOpen(false);
  };

  const openQuickAccessSettings = () => {
    setEditingQuickAccess(visibleQuickAccess);
    setSettingsOpen(true);
  };

  // Les raccourcis conseillés pour la situation de vie viennent en premier.
  const suggestedQuickAccess = getDefaultQuickAccess(effectiveLifeSituation);
  // /?raccourcis=1 (depuis Paramètres › Mes raccourcis) ouvre l'éditeur.
  const { raccourcis } = useLocalSearchParams<{ raccourcis?: string }>();
  useEffect(() => {
    if (raccourcis === '1') {
      openQuickAccessSettings();
      router.setParams({ raccourcis: undefined } as never);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raccourcis]);

  const unusedQuickAccess = QUICK_ACCESS_CATALOG.filter(
    (item) => !editingQuickAccess.includes(item.id),
  ).sort(
    (a, b) =>
      Number(!suggestedQuickAccess.includes(a.id)) - Number(!suggestedQuickAccess.includes(b.id)),
  );

  const headerRow = (
    <View style={styles.headerRow}>
      <View style={styles.logoWrap}>
        <Text style={styles.logoMain}>Saxal</Text>
        <Text style={styles.logoAccent}>Wér</Text>
      </View>

      <View style={styles.headerActions}>
        <Pressable
          onPress={() => setLanguage(language === 'fr' ? 'wo' : 'fr')}
          style={({ pressed }) => [styles.languageButton, pressed && styles.headerPressed]}
          accessibilityRole="button"
          accessibilityLabel={
            language === 'fr'
              ? 'Passer l application en Wolof'
              : "Passer l application en Français"
          }
        >
          <MaterialCommunityIcons name="translate" size={16} color={BASE.deepGreen} />
          <Text style={styles.languageButtonText}>
            {language === 'fr' ? 'FR' : 'WO'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/notifications' as never)}
          style={({ pressed }) => [styles.headerIconButton, pressed && styles.headerPressed]}
          accessibilityRole="button"
          accessibilityLabel={language === 'wo' ? 'Ubbi xibaar yi' : 'Ouvrir les notifications'}
        >
          <MaterialCommunityIcons name="bell-outline" size={20} color={BASE.deepGreen} />
          {unreadCount > 0 ? (
            <View style={styles.badgeCounter}>
              <Text style={styles.badgeCounterText}>{Math.min(99, unreadCount)}</Text>
            </View>
          ) : null}
        </Pressable>

        {!guided ? (
        <Pressable
          onPress={openQuickAccessSettings}
          style={({ pressed }) => [styles.headerIconButton, pressed && styles.headerPressed]}
          accessibilityRole="button"
          accessibilityLabel={language === 'wo' ? 'Ubbi réglages yu xët wu njëkk' : 'Ouvrir les réglages du tableau de bord'}
        >
          <MaterialCommunityIcons name="tune-variant" size={20} color={BASE.deepGreen} />
        </Pressable>
        ) : null}

        <Pressable
          onPress={() => setMenuOpen(true)}
          style={({ pressed }) => [styles.headerIconButton, pressed && styles.headerPressed]}
          accessibilityRole="button"
          accessibilityLabel={language === 'wo' ? 'Ubbi menu bi' : 'Ouvrir le menu'}
        >
          <MaterialCommunityIcons name="menu" size={22} color={BASE.deepGreen} />
        </Pressable>
      </View>
    </View>
  );

  const menuModal = (
    <Modal visible={menuOpen} animationType="fade" transparent onRequestClose={() => setMenuOpen(false)}>
      <HamburgerMenu
        onClose={() => setMenuOpen(false)}
        onNavigate={(route) => {
          setMenuOpen(false);
          router.push(route as never);
        }}
        experienceMode={experienceMode}
        language={language}
        lifeSituation={lifeSituation}
      />
    </Modal>
  );

  // Mode simplifié : un micro, 6 grandes tuiles et l'urgence (components/SimplifiedHome).
  if (guided) {
    return (
      <SafeAreaView style={styles.safe}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
          {headerRow}
          <SimplifiedHome
            greetingPrefix={greetingPrefix}
            greetingName={greetingName}
            lifeSituation={effectiveLifeSituation}
            showLockHint={!appLockEnabled && !dismissedSuggestionCards.includes('app-lock')}
            onDismissLockHint={() => dismissSuggestionCard('app-lock')}
          />
        </ScrollView>
        {menuModal}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        {headerRow}

        {!guided ? (
          <View
            style={styles.serenityTicker}
            accessibilityLabel={language === 'wo' ? serenityMessage.wo : serenityMessage.fr}
          >
            <MaterialCommunityIcons name="weather-night" size={16} color={BASE.deepGreen} />
            <Text style={styles.serenityTickerText} numberOfLines={1}>
              {language === 'wo' ? serenityMessage.wo : serenityMessage.fr}
            </Text>
          </View>
        ) : null}

        <View style={styles.lifeStageBadge}>
          <MaterialCommunityIcons name="compass-outline" size={13} color={BASE.deepGreen} />
          <Text style={styles.lifeStageBadgeText}>
            {selectedAge ? `${selectedAge} ANS · ${lifeStageLabel.toUpperCase()}` : lifeStageLabel.toUpperCase()}
          </Text>
        </View>

        {oralMode ? (
          <View style={styles.modeBanner}>
            <MaterialCommunityIcons name="volume-high" size={18} color={BASE.deepGreen} />
            <Text style={styles.modeBannerText}>
              {language === 'wo' ? 'Mod oral aktife na.' : 'Mode oral activé pour une lecture guidée.'}
            </Text>
          </View>
        ) : null}

        {discreteMode ? (
          <View style={[styles.modeBanner, styles.modeBannerDiscrete]}>
            <MaterialCommunityIcons name="shield-lock-outline" size={18} color={BASE.cocoa} />
            <Text style={[styles.modeBannerText, { color: BASE.cocoa }]}>
              {language === 'wo'
                ? 'Mode discret aktife na: lim yi fees du leer.'
                : 'Mode discret activé: les contenus sensibles sont atténués.'}
            </Text>
          </View>
        ) : null}

        {contextualMessage?.show ? (
          <SensitiveContent masked={discreteMode} label="Message masqué" style={styles.sensitiveBlock}>
            <View style={styles.contextCard}>
              <MaterialCommunityIcons
                name={contextualMessage.type === 'support' ? 'heart-outline' : 'information-outline'}
                size={18}
                color={BASE.deepGreen}
              />
              <Text style={styles.contextCardText}>{contextualMessage.message}</Text>
            </View>
          </SensitiveContent>
        ) : null}

        <SensitiveContent masked={discreteMode} label="Accueil masqué" style={styles.sensitiveBlock}>
          <View style={styles.greetingBlock}>
            <Text style={styles.greetingTitle}>
              {greetingPrefix} {greetingName}
            </Text>
            <Text style={styles.greetingSubtitle}>{greetingSubtitle}</Text>
            {/* Le badge doit rester lisible sur la carte vert foncé quel que soit
                le parcours : certains accents de thème (ex. deepGreen pour
                'cycles'/'general') sont trop proches du fond et deviennent
                illisibles. On garde donc une teinte blanche fixe ici, comme le
                titre et le sous-titre juste au-dessus. */}
            <View style={styles.badgePill}>
              <MaterialCommunityIcons name="star-outline" size={14} color="#FFFFFF" />
              <Text style={styles.badgePillText}>
                {language === 'wo'
                  ? situationTheme?.heroBadge.wo ?? 'Jàmm'
                  : situationTheme?.heroBadge.fr ?? 'Bien-être'}
              </Text>
            </View>
          </View>
        </SensitiveContent>

        {/* Campagne du mois (Octobre rose…) juste sous « Bonjour » : masquée
            en mode discret. */}
        {!discreteMode ? <AwarenessBanner wo={language === 'wo'} /> : null}

        {/* À propos : une tuile sous « Bonjour », plutôt qu'un écran de plus
            avant l'accueil. */}
        <Pressable
          onPress={() => router.push('/about' as never)}
          style={styles.communityBanner}
          accessibilityRole="button"
        >
          <View style={styles.communityBannerIcon}>
            <MaterialCommunityIcons name="account-group-outline" size={22} color={BASE.deepGreen} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.communityBannerTitle}>
              {language === 'wo' ? 'Ci mbir SaxalWér' : 'À propos de SaxalWér'}
            </Text>
            <Text style={styles.communityBannerText}>
              {language === 'wo'
                ? 'Ñu defar ko ak askan wi, ngir askan wi.'
                : 'Conçue avec et pour nos communautés.'}
            </Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={22} color={BASE.copper} />
        </Pressable>

        <InstallHint wo={language === 'wo'} />

        {/* Parcours recommandé selon l'âge et la situation (premières règles, ménopause…). */}
        {recommendedModule && !discreteMode ? (
          <Pressable
            onPress={() => router.push(recommendedModule.route as never)}
            style={styles.communityBanner}
            accessibilityRole="button"
          >
            <View style={styles.communityBannerIcon}>
              <MaterialCommunityIcons name={recommendedModule.icon as never} size={22} color={BASE.deepGreen} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.communityBannerTitle}>
                {language === 'wo' ? recommendedModule.wo : recommendedModule.fr}
              </Text>
              <Text style={styles.communityBannerText}>
                {language === 'wo' ? recommendedModule.descWo : recommendedModule.descFr}
              </Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color={BASE.copper} />
          </Pressable>
        ) : null}

        {profileHints.length > 0 ? (
          <View style={{ gap: 10 }}>
            {profileHints.map((hint) => (
              <View key={hint.id} style={styles.hintCard}>
                <View style={styles.hintCardIcon}>
                  <MaterialCommunityIcons name={hint.icon} size={20} color={BASE.copper} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.hintCardTitle}>
                    {language === 'wo' ? hint.titleWo : hint.title}
                  </Text>
                  <Text style={styles.hintCardSubtitle}>
                    {language === 'wo' ? hint.subtitleWo : hint.subtitle}
                  </Text>
                  <Pressable
                    onPress={() => router.push(hint.route as never)}
                    style={styles.hintCardCta}
                  >
                    <Text style={styles.hintCardCtaText}>
                      {language === 'wo' ? 'Waaw, dem foofu' : 'Oui, allons-y'}
                    </Text>
                    <MaterialCommunityIcons name="arrow-right" size={14} color={BASE.copper} />
                  </Pressable>
                </View>
                <Pressable
                  onPress={() => dismissSuggestionCard(hint.id)}
                  style={styles.hintCardClose}
                  accessibilityRole="button"
                  accessibilityLabel={language === 'wo' ? 'Tëj' : 'Fermer'}
                >
                  <MaterialCommunityIcons name="close" size={16} color={BASE.muted} />
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}

        {!discreteMode ? <ScienceInviteCard wo={language === 'wo'} /> : null}

        {!guided ? (
          <>
            <Text style={styles.sectionTitle}>
              {language === 'wo' ? 'Yeek sa soxla yi' : 'Adapté à tes besoins'}
            </Text>
            <View style={styles.needsPillRow}>
              {getNeedsShortcuts(effectiveLifeSituation, userProfile.pregnancyStatus, language === 'wo').map((item) => (
                <Pressable
                  key={item.key}
                  onPress={() => router.push(item.route as never)}
                  style={({ pressed }) => [styles.needsPill, pressed && styles.cardPressed]}
                >
                  <View style={styles.needsPillIcon}>
                    <MaterialCommunityIcons name={item.icon} size={18} color={BASE.deepGreen} />
                  </View>
                  <Text style={styles.needsPillLabel}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        <NextStep
          wo={language === 'wo'}
          onPress={() => router.push((lifeSituation === 'pregnant' ? '/grossesse' : '/suivi') as never)}
        />

        {!guided ? (
          <>
            <Text style={styles.sectionTitle}>
              {language === 'wo' ? 'Yebbi bu tey' : 'Suggestions pour aujourd’hui'}
            </Text>
            <HorizontalScroll itemMinWidth={270} gap={14}>
              {personalizedSuggestions.map((item) => (
                <Pressable
                  key={item.key}
                  onPress={() =>
                    router.push((item.route === '/suivi' && lifeSituation === 'pregnant' ? '/grossesse' : item.route) as never)
                  }
                  style={({ pressed }) => [
                    styles.suggestionCard,
                    { backgroundColor: item.tone },
                    pressed && styles.cardPressed,
                    discreteMode && styles.discreteMask,
                  ]}
                >
                  <View style={styles.suggestionIconWrap}>
                    <MaterialCommunityIcons name={item.icon as never} size={20} color={BASE.deepGreen} />
                  </View>
                  <Text style={styles.suggestionTitle}>{language === 'wo' ? item.titleWo : item.title}</Text>
                  <Text style={styles.suggestionSubtitle}>{language === 'wo' ? item.subtitleWo : item.subtitle}</Text>
                </Pressable>
              ))}
            </HorizontalScroll>

            {dailyArticle ? (
              <Pressable
                onPress={() => router.push(`/bibliotheque/${dailyArticle.id}` as never)}
                style={({ pressed }) => [styles.dailyArticleCard, pressed && styles.cardPressed]}
              >
                <Text style={styles.dailyArticleEyebrow}>
                  {language === 'wo' ? 'Jàngale bu tey' : 'Suggestion de lecture du jour'}
                </Text>
                <Text style={styles.dailyArticleTitle}>
                  {language === 'wo' ? dailyArticle.titleWo : dailyArticle.title}
                </Text>
                <Text style={styles.dailyArticleDesc} numberOfLines={2}>
                  {language === 'wo' ? dailyArticle.descriptionWo : dailyArticle.description}
                </Text>
                <View style={styles.dailyArticleMetaRow}>
                  <Text style={styles.dailyArticleMetaText}>{dailyArticle.readTime}</Text>
                  <MaterialCommunityIcons name="arrow-right" size={16} color={BASE.copper} />
                </View>
              </Pressable>
            ) : null}
          </>
        ) : null}

        {/* Champ de recherche intelligent */}
        <View style={[styles.searchBar, guided && styles.searchBarGuided, searchFocused && styles.searchBarFocused]}>
          <MaterialCommunityIcons name="magnify" size={20} color={BASE.deepGreen} />
          <TextInput
            style={[
              styles.searchInput,
              guided && styles.searchInputGuided,
              Platform.OS === 'web' && ({ outlineStyle: 'none' } as never),
            ]}
            placeholder={language === 'wo' ? 'Ab xalaat, ab mbir…' : 'Un conseil, un sujet…'}
            placeholderTextColor="#8E766A"
            value={searchValue}
            onChangeText={setSearchValue}
            onSubmitEditing={handleSearch}
            onFocus={() => setSearchFocused(true)}
            onBlur={handleSearchBlur}
            returnKeyType="search"
            accessibilityLabel={language === 'wo' ? 'Barab bi seet ci mbir walla baat' : 'Champ de recherche de sujet ou terme'}
          />
          {guided ? (
            <Pressable
              onPress={handleVoiceSearch}
              style={[styles.voiceSearchBtn, voiceInput.isRecording && styles.voiceSearchBtnActive]}
              accessibilityRole="button"
              accessibilityLabel={
                language === 'wo'
                  ? voiceInput.isRecording
                    ? 'Jeexal wax bi'
                    : 'Waxal ngir seet'
                  : voiceInput.isRecording
                    ? "Arrêter l'enregistrement"
                    : 'Chercher à la voix'
              }
            >
              {voiceInput.isTranscribing ? (
                <ActivityIndicator size="small" color={voiceInput.isRecording ? '#fff' : BASE.deepGreen} />
              ) : (
                <MaterialCommunityIcons
                  name={voiceInput.isRecording ? 'stop' : 'microphone'}
                  size={18}
                  color={voiceInput.isRecording ? '#fff' : BASE.deepGreen}
                />
              )}
            </Pressable>
          ) : null}
          <Pressable
            onPress={handleSearch}
            style={styles.searchButton}
            accessibilityLabel={language === 'wo' ? 'Konfirme seet bi' : 'Valider la recherche'}
          >
            <MaterialCommunityIcons name="arrow-right" size={18} color="#FFFFFF" />
          </Pressable>
        </View>

        {searchFocused && searchSuggestions.length > 0 ? (
          <View style={styles.searchSuggestionsBox}>
            {searchSuggestions.map((suggestion) => (
              <Pressable
                key={suggestion.key}
                style={styles.searchSuggestionRow}
                onPress={() => handleSuggestionPress(suggestion)}
              >
                <MaterialCommunityIcons
                  name={suggestion.kind === 'article' ? 'text-box-outline' : 'book-alphabet'}
                  size={15}
                  color={BASE.copper}
                />
                <Text style={styles.searchSuggestionText} numberOfLines={1}>
                  {suggestion.title}
                </Text>
                <View style={styles.searchSuggestionThemeBubble}>
                  <Text style={styles.searchSuggestionThemeText} numberOfLines={1}>
                    {suggestion.theme}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        ) : null}
        {searchError ? (
          <Text style={styles.searchError}>{searchError}</Text>
        ) : null}

        <View style={styles.sectionTitleRow}>
          <Text style={[styles.sectionTitle, guided && styles.sectionTitleGuided]}>
            {language === 'wo' ? 'Jotu gaaw' : 'Accès rapide'}
          </Text>
          <Pressable
            onPress={openQuickAccessSettings}
            style={({ pressed }) => [styles.customizeButton, pressed && styles.headerPressed]}
            accessibilityRole="button"
            accessibilityLabel={language === 'wo' ? 'Soppi jotu gaaw yi' : 'Personnaliser les accès rapides'}
          >
            <MaterialCommunityIcons name="pencil-outline" size={16} color={BASE.deepGreen} />
            <Text style={styles.customizeButtonText}>
              {language === 'wo' ? 'Soppi' : 'Personnaliser'}
            </Text>
          </Pressable>
        </View>
        {visibleQuickAccess.length === 0 ? (
          <Pressable
            onPress={openQuickAccessSettings}
            style={({ pressed }) => [styles.quickEmptyCard, pressed && styles.cardPressed]}
            accessibilityRole="button"
          >
            <View style={styles.quickCardIconWrap}>
              <MaterialCommunityIcons name="view-grid-plus-outline" size={20} color={BASE.deepGreen} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.quickEmptyTitle}>
                {language === 'wo' ? 'Tànnal sa jotu gaaw léegi' : 'Choisis tes raccourcis maintenant'}
              </Text>
              <Text style={styles.quickEmptySubtitle}>
                {language === 'wo'
                  ? 'Yi la gëna jariñ, ngir am leen ci sa xët wu njëkk.'
                  : 'Les rubriques qui te servent le plus, à portée de main sur ton accueil.'}
              </Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color={BASE.copper} />
          </Pressable>
        ) : (
          <Text style={styles.sectionHint}>
            {language === 'wo'
              ? 'Bësal te yàgg ci benn carte ngir soppi sa dashboard.'
              : 'Appui long sur une carte pour réorganiser ton tableau de bord.'}
          </Text>
        )}
        <View style={styles.quickGrid}>
          {visibleQuickAccess
            .map((id) => QUICK_ACCESS_CATALOG.find((item) => item.id === id))
            .filter((item): item is QuickAccessDef => Boolean(item))
            .map((item) => {
              const display = resolveQuickAccessDisplay(item, lifeSituation, language === 'wo');
              return (
                <Pressable
                  key={item.id}
                  onPress={() => router.push(display.route as never)}
                  onLongPress={openQuickAccessSettings}
                  delayLongPress={420}
                  style={({ pressed }) => [
                    styles.quickCard,
                    guided && styles.quickCardGuided,
                    pressed && styles.cardPressed,
                    (discreteMode && item.id === 'journal') || item.id === 'orientation-sensible'
                      ? styles.discreteMask
                      : null,
                  ]}
                >
                  <View style={[styles.quickCardIconWrap, guided && styles.quickCardIconWrapGuided]}>
                    <MaterialCommunityIcons name={item.icon} size={guided ? 26 : 20} color={BASE.deepGreen} />
                  </View>
                  <Text style={[styles.quickCardLabel, guided && styles.quickCardLabelGuided]}>{display.label}</Text>
                </Pressable>
              );
            })}
        </View>

        <Text style={[styles.sectionTitle, guided && styles.sectionTitleGuided]}>
          {language === 'wo' ? 'Yoon ak jumtukaay yi' : 'Parcours & ressources'}
        </Text>
        <HorizontalScroll itemMinWidth={guided ? 300 : 292} gap={14}>
          <Pressable onPress={() => router.push(`/etape/${lifeStage}` as never)}>
            <LifeStagePoster
              title={language === 'wo' ? 'Xam sama gëstu' : 'Découvrir mon rythme'}
              stage={lifeStage}
              height={guided ? 320 : 280}
            />
          </Pressable>
          <Pressable onPress={() => router.push('/ressources?focus=consultation' as never)}>
            <LifeStagePoster
              title={language === 'wo' ? 'Waajal sama xayma' : 'Préparer ma consultation'}
              stage="young"
              label={language === 'wo' ? 'Jumtukaay' : 'Ressource'}
              height={guided ? 320 : 280}
            />
          </Pressable>
          <Pressable onPress={() => router.push('/ressources-de-faith' as never)}>
            <LifeStagePoster
              title={language === 'wo' ? 'Yaram, ngëm ak jàmm' : 'Corps, foi et équilibre'}
              stage="mature"
              label={language === 'wo' ? 'Jumtukaay' : 'Ressource'}
              height={guided ? 320 : 280}
            />
          </Pressable>
        </HorizontalScroll>

        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, guided && styles.sectionTitleGuided]}>
            {language === 'wo' ? 'Baatu mbootaay gi' : 'Voix de la communauté'}
          </Text>
          <View style={styles.paginationDots}>
            <View style={[styles.paginationDot, { backgroundColor: BASE.deepGreen }]} />
            <View style={[styles.paginationDot, { backgroundColor: BASE.deepGreen }]} />
            <View style={[styles.paginationDot, styles.paginationDotActive]} />
          </View>
        </View>
        <HorizontalScroll itemMinWidth={286} gap={14}>
          {visibleTestimonials.map((item) => {
            const fullQuote = language === 'wo' ? item.quoteWo : item.quote;
            return (
              <View key={item.id} style={[styles.testimonialCard, discreteMode && styles.discreteMask]}>
                <Text style={[styles.testimonialQuote, guided && styles.testimonialQuoteGuided]}>
                  &quot;{guided ? truncateQuote(fullQuote) : fullQuote}&quot;
                </Text>
                {guided ? (
                  <Pressable
                    onPress={() => speakFluent(fullQuote, { wo: language === 'wo' })}
                    style={styles.testimonialListen}
                    accessibilityRole="button"
                    accessibilityLabel={language === 'wo' ? 'Déglu seede bi' : 'Écouter le témoignage'}
                  >
                    <MaterialCommunityIcons name="volume-high" size={16} color={BASE.deepGreen} />
                    <Text style={styles.testimonialListenText}>
                      {language === 'wo' ? 'Déglu' : 'Écouter'}
                    </Text>
                  </Pressable>
                ) : null}
                <View style={styles.testimonialFooter}>
                  <View style={styles.testimonialAvatar}>
                    <MaterialCommunityIcons name="account-outline" size={18} color="#FFFFFF" />
                  </View>
                  <View>
                    <Text style={[styles.testimonialAuthor, guided && styles.testimonialAuthorGuided]}>
                      {language === 'wo' ? item.roleWo : item.role}
                    </Text>
                    <Text style={styles.testimonialMeta}>
                      {language === 'wo' ? item.ageWo : item.age} · {item.location}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
        </HorizontalScroll>

        <Pressable
          onPress={() => router.push('/feedback?type=temoignage' as never)}
          style={({ pressed }) => [styles.shareTestimonialButton, pressed && styles.cardPressed]}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="comment-quote-outline" size={18} color={BASE.deepGreen} />
          <Text style={styles.shareTestimonialText}>
            {language === 'wo' ? 'Séddoo sa seede' : 'Partager mon témoignage'}
          </Text>
        </Pressable>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <Modal visible={settingsOpen} animationType="slide" transparent onRequestClose={() => setSettingsOpen(false)}>
        <View style={styles.sheetBackdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>
              {language === 'wo' ? 'Aaru dashboard bi' : 'Réglages du dashboard'}
            </Text>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>{language === 'wo' ? 'Mode wax' : 'Mode oral'}</Text>
              <Switch
                value={oralMode}
                onValueChange={toggleOralMode}
                trackColor={{ false: '#D7CBB9', true: '#A7C2B6' }}
                thumbColor={oralMode ? BASE.deepGreen : '#FFFFFF'}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>{language === 'wo' ? 'Mode nëbbu' : 'Mode discret'}</Text>
              <Switch
                value={discreteMode}
                onValueChange={toggleDiscreteMode}
                trackColor={{ false: '#D7CBB9', true: '#D9BBAE' }}
                thumbColor={discreteMode ? BASE.terracotta : '#FFFFFF'}
              />
            </View>

            <Text style={styles.sheetSubTitle}>
              {language === 'wo' ? 'Xël ci jotu gaaw yi' : 'Ordre des accès rapides'}
            </Text>
            <Text style={styles.sheetSubHint}>
              {language === 'wo'
                ? 'Fles yi soppi xël bi, croix bi wàddi.'
                : 'Les flèches changent la position, la croix retire la carte.'}
            </Text>
            <ScrollView style={styles.quickEditList} contentContainerStyle={{ gap: 10 }}>
              {editingQuickAccess.map((id, index) => {
                const item = QUICK_ACCESS_CATALOG.find((entry) => entry.id === id);
                if (!item) {
                  return null;
                }

                return (
                  <View key={id} style={styles.quickEditRow}>
                    <View style={styles.quickEditPositionBadge}>
                      <Text style={styles.quickEditPositionText}>{index + 1}</Text>
                    </View>
                    <View style={styles.quickEditInfo}>
                      <MaterialCommunityIcons name={item.icon} size={18} color={BASE.deepGreen} />
                      <Text style={styles.quickEditLabel}>{language === 'wo' ? item.wo : item.fr}</Text>
                    </View>

                    <View style={styles.quickEditActions}>
                      <View style={styles.reorderStepper}>
                        <Pressable
                          onPress={() => moveQuickAccess(id, -1)}
                          disabled={index === 0}
                          style={({ pressed }) => [
                            styles.stepperBtn,
                            (pressed || index === 0) && styles.tinyActionDisabled,
                          ]}
                          accessibilityRole="button"
                          accessibilityLabel={language === 'wo' ? 'Yóbbu ci kaw' : 'Déplacer vers le haut'}
                        >
                          <MaterialCommunityIcons name="chevron-up" size={16} color={BASE.deepGreen} />
                        </Pressable>
                        <View style={styles.stepperDivider} />
                        <Pressable
                          onPress={() => moveQuickAccess(id, 1)}
                          disabled={index === editingQuickAccess.length - 1}
                          style={({ pressed }) => [
                            styles.stepperBtn,
                            (pressed || index === editingQuickAccess.length - 1) && styles.tinyActionDisabled,
                          ]}
                          accessibilityRole="button"
                          accessibilityLabel={language === 'wo' ? 'Yóbbu ci suuf' : 'Déplacer vers le bas'}
                        >
                          <MaterialCommunityIcons name="chevron-down" size={16} color={BASE.deepGreen} />
                        </Pressable>
                      </View>
                      <Pressable
                        onPress={() => removeQuickAccess(id)}
                        style={({ pressed }) => [styles.tinyActionDanger, pressed && { opacity: 0.7 }]}
                        accessibilityRole="button"
                        accessibilityLabel={
                          language === 'wo'
                            ? `Wàddi ${item.wo}`
                            : `Retirer ${item.fr}`
                        }
                      >
                        <MaterialCommunityIcons name="close" size={18} color="#8F3529" />
                      </Pressable>
                    </View>
                  </View>
                );
              })}

              {unusedQuickAccess.length > 0 ? (
                <View style={styles.availableBlock}>
                  <View style={styles.availableTitleRow}>
                    <MaterialCommunityIcons name="plus-circle-outline" size={16} color={BASE.deepGreen} />
                    <Text style={styles.availableTitle}>
                      {language === 'wo' ? 'Yokk benn jotu' : 'Ajouter un accès'}
                    </Text>
                  </View>
                  <View style={styles.availableWrap}>
                    {unusedQuickAccess.map((item) => (
                      <Pressable key={item.id} onPress={() => addQuickAccess(item.id)} style={styles.availableChip}>
                        <Text style={styles.availableChipText}>+ {language === 'wo' ? item.wo : item.fr}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}
            </ScrollView>

            <View style={styles.sheetActions}>
              <Pressable onPress={() => setSettingsOpen(false)} style={styles.sheetSecondaryButton}>
                <Text style={styles.sheetSecondaryText}>{language === 'wo' ? 'Bàyyi' : 'Annuler'}</Text>
              </Pressable>
              <Pressable
                onPress={saveQuickAccess}
                style={styles.sheetPrimaryButton}
                accessibilityRole="button"
                accessibilityLabel={language === 'wo' ? 'Bind' : 'Enregistrer'}
              >
                <MaterialCommunityIcons name="content-save-outline" size={18} color="#FFFFFF" />
                <Text style={styles.sheetPrimaryText}>{language === 'wo' ? 'Bind' : 'Enregistrer'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {menuModal}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  searchInput: {
    flex: 1,
    // Permet à l'input de rétrécir sur web sans repousser le bouton hors de l'écran.
    minWidth: 0,
    fontSize: 15,
    color: BASE.deepGreen,
    paddingVertical: 0,
    paddingHorizontal: 6,
    backgroundColor: 'transparent',
  },
  searchInputGuided: {
    fontSize: 16,
  },
  // Bouton rond plutôt qu'un libellé : laisse toute la largeur au texte saisi.
  searchButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: BASE.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceSearchBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 2,
    backgroundColor: 'rgba(45,106,79,0.08)',
  },
  voiceSearchBtnActive: {
    backgroundColor: BASE.terracotta,
  },
  searchError: {
    color: BASE.terracotta,
    fontSize: 14,
    marginTop: 4,
    marginLeft: 8,
  },
  searchBarFocused: {
    borderColor: BASE.terracotta,
    borderWidth: 1.5,
  },
  searchSuggestionsBox: {
    backgroundColor: BASE.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BASE.border,
    marginTop: 8,
    overflow: 'hidden',
  },
  searchSuggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: BASE.border,
  },
  searchSuggestionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: BASE.cocoa,
  },
  searchSuggestionThemeBubble: {
    backgroundColor: 'rgba(181,98,42,0.12)',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
    maxWidth: 110,
  },
  searchSuggestionThemeText: {
    fontSize: 12,
    fontWeight: '700',
    color: BASE.copper,
  },
  safe: {
    flex: 1,
    backgroundColor: BASE.beige,
  },
  contentContainer: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 40,
    gap: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
  },
  logoMain: {
    fontSize: 31,
    fontWeight: '700',
    color: BASE.deepGreen,
    letterSpacing: 0.7,
  },
  logoAccent: {
    fontSize: 31,
    fontWeight: '700',
    color: BASE.terracotta,
    letterSpacing: 0.7,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  languageButton: {
    minHeight: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: BASE.border,
    backgroundColor: '#FFF9F1',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  languageButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  headerIconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: BASE.border,
    backgroundColor: '#FFF9F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerPressed: {
    transform: [{ scale: 0.95 }],
  },
  badgeCounter: {
    position: 'absolute',
    top: -4,
    right: -5,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: BASE.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeCounterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  modeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#C9DED4',
    backgroundColor: '#EBF6F1',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  modeBannerDiscrete: {
    borderColor: '#DEC8BA',
    backgroundColor: '#F4E6DD',
  },
  modeBannerText: {
    color: BASE.deepGreen,
    fontSize: 15,
    flex: 1,
    lineHeight: 21,
  },
  contextCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BASE.border,
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: 'row',
    gap: 8,
  },
  contextCardText: {
    flex: 1,
    fontSize: 15,
    color: BASE.cocoa,
    lineHeight: 22,
  },
  sensitiveBlock: {
    position: 'relative',
  },
  greetingBlock: {
    gap: 9,
    padding: 24,
    borderRadius: 30,
    backgroundColor: '#173A32',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.1,
    shadowRadius: 22,
    elevation: 6,
  },
  greetingTitle: {
    fontSize: 36,
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 0.5,
    fontFamily: Platform.OS === 'ios' ? 'CormorantGaramond-Bold' : 'serif',
  },
  greetingSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.76)',
    lineHeight: 26,
  },
  badgePill: {
    marginTop: 8,
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  badgePillText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  serenityTicker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BASE.border,
    backgroundColor: '#FBF6EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  serenityTickerText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: BASE.deepGreen,
  },
  lifeStageBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: BASE.border,
    backgroundColor: '#F0EAD9',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  lifeStageBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
    color: BASE.deepGreen,
  },
  hintCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: 20,
    padding: 16,
    backgroundColor: BASE.card,
    borderWidth: 1,
    borderColor: BASE.border,
  },
  hintCardIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(181,98,42,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintCardTitle: {
    color: BASE.deepGreen,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  hintCardSubtitle: {
    color: BASE.muted,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
  },
  hintCardCta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
  },
  hintCardCtaText: {
    color: BASE.copper,
    fontSize: 15,
    fontWeight: '700',
  },
  hintCardClose: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  communityBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 24,
    padding: 18,
    backgroundColor: '#FFF8EF',
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.12)',
  },
  communityBannerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(26,60,52,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  communityBannerTitle: {
    color: BASE.deepGreen,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  communityBannerText: {
    color: BASE.cocoa,
    fontSize: 15,
    lineHeight: 21,
  },
  needsPillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  needsPill: {
    // Deux cartes par ligne ; un élément seul occupe toute la ligne.
    flexGrow: 1,
    flexBasis: '46%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BASE.border,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  needsPillIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F0EAD9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  needsPillLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  personalizeButton: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: BASE.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#FFFFFF',
  },
  personalizeButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  paginationDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  paginationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    opacity: 0.3,
  },
  paginationDotActive: {
    width: 16,
    opacity: 1,
    backgroundColor: BASE.copper,
  },
  sectionTitle: {
    fontSize: 28,
    color: BASE.deepGreen,
    fontWeight: '700',
    marginTop: 4,
    fontFamily: Platform.OS === 'ios' ? 'CormorantGaramond-Bold' : 'serif',
  },
  sectionTitleGuided: {
    fontSize: 32,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionHint: {
    fontSize: 14,
    color: '#8E766A',
    marginTop: 2,
  },
  customizeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: BASE.border,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 9,
    minHeight: 40,
  },
  customizeButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: BASE.deepGreen,
  },
  suggestionCard: {
    borderRadius: 24,
    padding: 16,
    minHeight: 164,
    borderWidth: 1,
    borderColor: '#FFFFFF99',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 18,
    elevation: 3,
  },
  suggestionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFFAA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  suggestionTitle: {
    fontSize: 15,
    color: BASE.deepGreen,
    fontWeight: '700',
    marginBottom: 6,
  },
  suggestionSubtitle: {
    fontSize: 15,
    color: BASE.cocoa,
    lineHeight: 21,
  },
  // Lecture du jour mise en avant : fond terracotta clair et liseré cuivre.
  dailyArticleCard: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: '#FBEEE4',
    borderWidth: 1.5,
    borderColor: BASE.copper,
    marginBottom: 4,
  },
  dailyArticleEyebrow: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: BASE.copper,
    marginBottom: 6,
  },
  dailyArticleTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: BASE.deepGreen,
    marginBottom: 4,
  },
  dailyArticleDesc: {
    fontSize: 15,
    color: BASE.muted,
    lineHeight: 21,
  },
  dailyArticleMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  dailyArticleMetaText: {
    fontSize: 14,
    color: BASE.muted,
    fontWeight: '600',
  },
  searchBar: {
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BASE.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.04,
    shadowRadius: 18,
    elevation: 3,
  },
  searchBarGuided: {
    paddingVertical: 18,
    borderWidth: 1.5,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickCard: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BASE.border,
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 3,
  },
  quickEmptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: BASE.border,
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  quickEmptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: BASE.deepGreen,
    marginBottom: 2,
  },
  quickEmptySubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: BASE.muted,
  },
  quickCardGuided: {
    paddingVertical: 20,
    borderWidth: 1.5,
  },
  quickCardIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0EAD9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickCardIconWrapGuided: {
    width: 46,
    height: 46,
    borderRadius: 23,
  },
  quickCardLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: BASE.deepGreen,
  },
  quickCardLabelGuided: {
    fontSize: 16,
  },
  testimonialCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E3D9CA',
    backgroundColor: '#FFFDF8',
    padding: 18,
    minHeight: 190,
    justifyContent: 'space-between',
    gap: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.04,
    shadowRadius: 18,
    elevation: 3,
  },
  testimonialQuote: {
    fontSize: 16,
    lineHeight: 24,
    color: BASE.cocoa,
    fontStyle: 'italic',
  },
  testimonialQuoteGuided: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '600',
    fontStyle: 'normal',
  },
  testimonialListen: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(26,60,52,0.08)',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  testimonialListenText: {
    fontSize: 15,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  testimonialFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  testimonialAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: BASE.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  testimonialAuthor: {
    fontSize: 15,
    color: BASE.deepGreen,
    fontWeight: '700',
  },
  testimonialAuthorGuided: {
    fontSize: 15,
  },
  testimonialMeta: {
    fontSize: 14,
    color: BASE.muted,
    marginTop: 2,
  },
  discreteMask: {
    opacity: 0.06,
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  shareTestimonialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: BASE.border,
    backgroundColor: '#FFFFFF',
    paddingVertical: 13,
    paddingHorizontal: 18,
  },
  shareTestimonialText: {
    fontSize: 16,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  bottomSpacer: {
    height: 38,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: '#00000044',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFF9F2',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 26,
    maxHeight: '80%',
  },
  sheetTitle: {
    fontSize: 19,
    color: BASE.deepGreen,
    fontWeight: '700',
    marginBottom: 12,
  },
  sheetSubTitle: {
    marginTop: 10,
    marginBottom: 2,
    fontSize: 16,
    color: BASE.cocoa,
    fontWeight: '700',
  },
  sheetSubHint: {
    marginBottom: 10,
    fontSize: 14,
    color: BASE.muted,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  switchLabel: {
    fontSize: 16,
    color: BASE.deepGreen,
    fontWeight: '600',
  },
  quickEditList: {
    maxHeight: 300,
  },
  quickEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BASE.border,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  quickEditPositionBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#F0E6D6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  quickEditPositionText: {
    fontSize: 13,
    fontWeight: '800',
    color: BASE.cocoa,
  },
  quickEditInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  quickEditLabel: {
    color: BASE.deepGreen,
    fontSize: 15,
    fontWeight: '600',
  },
  quickEditActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reorderStepper: {
    borderRadius: 12,
    backgroundColor: '#F7EFE4',
    overflow: 'hidden',
  },
  stepperBtn: {
    width: 34,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperDivider: {
    height: 1,
    backgroundColor: 'rgba(74,47,39,0.12)',
  },
  tinyActionDisabled: {
    opacity: 0.35,
  },
  tinyActionDanger: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5DFD6',
  },
  availableBlock: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E6D8C4',
  },
  availableTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  availableTitle: {
    fontSize: 15,
    color: BASE.cocoa,
    fontWeight: '600',
  },
  availableWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  availableChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#D6C8B5',
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 40,
    justifyContent: 'center',
    backgroundColor: '#FFFDF8',
  },
  availableChipText: {
    color: BASE.deepGreen,
    fontSize: 14,
  },
  sheetActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 14,
  },
  sheetSecondaryButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D4C4AF',
  },
  sheetSecondaryText: {
    color: BASE.cocoa,
    fontWeight: '600',
  },
  sheetPrimaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: BASE.deepGreen,
  },
  sheetPrimaryText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: '#00000033',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 72,
    paddingRight: 12,
  },
  menuCard: {
    width: 220,
    backgroundColor: '#FFF9F2',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E3D4C0',
    padding: 10,
    gap: 4,
  },
  menuItem: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  menuItemText: {
    color: BASE.deepGreen,
    fontSize: 16,
    fontWeight: '600',
  },
  });
