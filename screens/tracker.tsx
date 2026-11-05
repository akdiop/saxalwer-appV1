import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import CycleCircle from '../components/CycleCircle';
import { HorizontalScroll } from '../components/HorizontalScroll';
import { SymptomLogger, type DayLogExtras } from '../components/SymptomLogger';
import { CONTRACEPTION_METHODS } from '../constants/contraceptionMethods';
import type { SymptomEntry } from '../context/appcontext';
import { useApp } from '../context/appcontext';
import { ARTICLES } from '../data/articles';
import { MYTHS_REALITIES } from '../data/mythsRealities';
import { usePredictiveNotifications } from '../hooks/usepredictivenotification';
import { getNextPeriodDate, getPredictedOvulationDate, isOvulationDay as isOvulationDayShared } from '../utils/cyclePredictions';
import ScreenHeader from '../components/ScreenHeader';
import { useSoftWords } from '../hooks/useSoftWords';

const BASE = {
  beige: '#F5F1E6',
  deepGreen: '#0F3D2E',
  terracotta: '#C26A3D',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  gold: '#D4AF37',
};

type TrackerView = 'cycle' | 'journal' | 'pilule';

const MOODS = [
  { id: 'joyful', label: 'Joyeuse', labelWo: 'Neex', icon: 'sun', color: BASE.gold },
  { id: 'calm', label: 'Calme', labelWo: 'Dal', icon: 'moon', color: BASE.deepGreen },
  { id: 'neutral', label: 'Neutre', labelWo: 'Normal', icon: 'minus-circle', color: BASE.copper },
  { id: 'difficult', label: 'Difficile', labelWo: 'Metti', icon: 'frown', color: BASE.terracotta },
];

const FLOW = [
  { value: 0, fr: 'Aucun', wo: 'Amul' },
  { value: 1, fr: 'Léger', wo: 'Tuuti' },
  { value: 2, fr: 'Moyen', wo: 'Diggante' },
  { value: 3, fr: 'Abondant', wo: 'Bari' },
];

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getDaysForMonth(currentDate: Date) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  const days: (Date | null)[] = [];

  for (let i = 0; i < startingDayOfWeek; i += 1) {
    days.push(null);
  }

  for (let i = 1; i <= daysInMonth; i += 1) {
    days.push(new Date(year, month, i));
  }

  return days;
}

function formatMonthYear(date: Date) {
  return new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

// Regroupe la grille en semaines de 7 cases exactement : un flexWrap avec des
// largeurs en % et un gap dépasse 100% de conteneur (7 * 13.2% + 6 gaps), ce
// qui fait passer certaines lignes à 6 colonnes au lieu de 7 et désaligne le
// calendrier vis-à-vis de l'entête des jours de la semaine.
function chunkIntoWeeks(days: (Date | null)[]): (Date | null)[][] {
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  const lastWeek = weeks[weeks.length - 1];
  while (lastWeek && lastWeek.length < 7) {
    lastWeek.push(null);
  }
  return weeks;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

// Date complète pour les lecteurs d'écran (les cases n'affichent qu'une
// lettre et un numéro).
function formatDateKeyForA11y(key: string): string {
  return formatShortDate(new Date(`${key}T00:00:00`));
}

const WEEKDAY_LETTERS_MONDAY_FIRST = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const WEEKDAY_LETTERS_MONDAY_FIRST_WO = ['Alt', 'Tal', 'Ala', 'Alx', 'Ajj', 'Gaa', 'Dib'];

function getDaysForMonthMondayFirst(currentDate: Date) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = (firstDay.getDay() + 6) % 7;

  const days: (Date | null)[] = [];

  for (let i = 0; i < startingDayOfWeek; i += 1) {
    days.push(null);
  }

  for (let i = 1; i <= daysInMonth; i += 1) {
    days.push(new Date(year, month, i));
  }

  return days;
}

// Bornes de jours (inclusives) associees aux phases ci-dessous, utilisees
// pour deriver la phase courante a partir de cycleDay. Gardees separees du
// tableau CYCLE_PHASES (qui sert aussi a l'affichage "Les saisons de ton
// cycle") pour ne pas changer sa forme utilisee ailleurs.
const PHASE_DAY_RANGES: Record<string, [number, number]> = {
  menstruation: [1, 5],
  folliculaire: [6, 13],
  ovulation: [14, 16],
  luteale: [17, 28],
};

const CYCLE_PHASES = [
  {
    id: 'menstruation',
    label: 'Menstruation',
    labelWo: 'Weer gi',
    days: 'Jours 1-5',
    daysWo: 'Fan 1-5',
    icon: 'droplet' as const,
    iconSet: 'feather' as const,
    color: '#A65D40',
    desc: 'Période de repos. Ton corps se renouvelle. Écoute-le et ralentis.',
    descWo: 'Waxtu noflaay. Sa yaram dafay yeesal boppam. Déglul ko te noppalu.',
  },
  {
    id: 'folliculaire',
    label: 'Phase Folliculaire',
    labelWo: 'Waxtu Folliculaire',
    days: 'Jours 6-13',
    daysWo: 'Fan 6-13',
    icon: 'leaf' as const,
    iconSet: 'mci' as const,
    color: '#7A8C5A',
    desc: "L'énergie remonte. C'est le moment idéal pour commencer de nouveaux projets.",
    descWo: 'Sa doole dafay dellusi. Waxtu bu baax ngir tàmbali proyee yu bees.',
  },
  {
    id: 'ovulation',
    label: 'Ovulation',
    labelWo: 'Ovulation',
    days: 'Jours 14-16',
    daysWo: 'Fan 14-16',
    icon: 'white-balance-sunny' as const,
    iconSet: 'mci' as const,
    color: '#D4AF37',
    desc: "Pic d'énergie et de confiance. Le moment idéal pour socialiser et créer.",
    descWo: 'Doole ak wóolu sa bopp dañuy yokku. Jamono ju baax ngir gis nit ñi te sos.',
  },
  {
    id: 'luteale',
    label: 'Phase Lutéale',
    labelWo: 'Waxtu Lutéale',
    days: 'Jours 17-28',
    daysWo: 'Fan 17-28',
    icon: 'weather-night' as const,
    iconSet: 'mci' as const,
    color: '#5C7C6B',
    desc: 'Ton corps se prépare. Prends soin de toi et ralentis le rythme si besoin.',
    descWo: 'Sa yaram dafay waajal. Toppatool sa bopp te noppalu su ko soxla.',
  },
];

// Conseil bien-être par phase du cycle, non médical, avec un article de la
// bibliothèque. Remèdes traditionnels : renvoi vers l'article 129 (vérifié).
const PHASE_SUGGESTIONS: Record<string, { articleId: number; tipFr: string; tipWo: string }> = {
  menstruation: {
    articleId: 129,
    tipFr: "Chaleur sur le ventre, hydratation et repos aident à apaiser les crampes. Le kinkeliba en tisane est aussi utilisé traditionnellement pour se sentir mieux.",
    tipWo: 'Yoot ci biir, ame ndox bu bari te noflaay dinañu la dimbali ci mettit yi. Kinkeliba ci tisane, cosaan bu ñu jëfandikoo itam ngir gën a mën.',
  },
  folliculaire: {
    articleId: 25,
    tipFr: "Ton énergie remonte : bon moment pour une activité physique un peu plus intense et pour t'organiser.",
    tipWo: 'Sa doole dafay dellusi : waxtu bu baax ngir tàggat-yaram bu gën a dëgër te waajal sa yëngu-yëngu yi.',
  },
  ovulation: {
    articleId: 3,
    tipFr: 'Tu es dans ta fenêtre la plus fertile. Une bonne hydratation et une alimentation équilibrée soutiennent aussi cette phase.',
    tipWo: 'Yaw nga nekk ci sa waxtu bu gën a fertile. Ame ndox bu bari ak lekk bu baax dinañu la dimbali itam ci waxtu wii.',
  },
  luteale: {
    articleId: 25,
    tipFr: 'Ballonnements, sensibilité ou fatigue sont fréquents avant les règles. Le magnésium (banane, chocolat noir, oléagineux) peut aider, avec du repos.',
    tipWo: 'Biir buy foof, sensibilité walla tàyyeel dañuy faral di am balaa règles yi. Magnésium (banaana, chocolat noir, oléagineux) mën na dimbali, ak noflaay.',
  },
};

// « En fonction de ton cycle actuel » : lectures de la bibliothèque choisies
// pour chaque phase (après les règles : autopalpation, dépistage ; autour de
// l'ovulation : fertilité, pertes, contraception ; avant les règles :
// symptômes prémenstruels, émotions, douleurs, bien-être).
const PHASE_ARTICLE_IDS: Record<string, number[]> = {
  menstruation: [25, 101, 125, 19, 129],
  folliculaire: [245, 102, 236, 108],
  ovulation: [3, 102, 1, 218],
  luteale: [25, 135, 101, 108],
};

const CATEGORY_ICONS: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
  'Cycle & règles': 'water',
  'Douleurs gynécologiques': 'heart-pulse',
  'Maladies chroniques': 'heart-pulse',
  Fertilité: 'flower-outline',
  'Pertes vaginales': 'water-outline',
  Contraception: 'shield-check-outline',
  Grossesse: 'baby-carriage',
  'Bien-être & corps': 'spa-outline',
  'Bien-être': 'spa-outline',
  'Col & dépistage': 'magnify',
  'Cancers & SSR': 'ribbon',
  'Sexualité & rapports': 'heart-outline',
  'Savoirs traditionnels': 'leaf',
};

type MicroTipCategory = 'food' | 'activity' | 'soin';

interface MicroTip {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  category: MicroTipCategory;
  labelFr: string;
  labelWo: string;
}

// Suggestions concrètes par phase : aliments, boissons et activités locales,
// jamais de complément. Wolof non relu par une locutrice native : à valider.
const PHASE_MICRO_TIPS: Record<string, MicroTip[]> = {
  menstruation: [
    { icon: 'leaf', category: 'food', labelFr: 'Bissap (vitamine C)', labelWo: 'Bisaap' },
    { icon: 'sprout', category: 'food', labelFr: 'Niébé (riche en fer)', labelWo: 'Ñebbe' },
    { icon: 'fish', category: 'food', labelFr: 'Poisson', labelWo: 'Jën' },
    { icon: 'leaf', category: 'food', labelFr: 'Moringa (nébéday)', labelWo: 'Nebedaay' },
    { icon: 'fire', category: 'soin', labelFr: 'Chaleur sur le ventre', labelWo: 'Yoot ci biir' },
    { icon: 'cup-water', category: 'food', labelFr: 'Tisane de kinkeliba', labelWo: 'Kinkeliba' },
    { icon: 'walk', category: 'activity', labelFr: 'Marche légère', labelWo: 'Dox bu ndaw' },
    { icon: 'weather-night', category: 'soin', labelFr: 'Sommeil et repos', labelWo: 'Nelaw ak noflaay' },
  ],
  folliculaire: [
    { icon: 'food-variant', category: 'food', labelFr: 'Mil ou fonio', labelWo: 'Dugub walla fonio' },
    { icon: 'egg-outline', category: 'food', labelFr: 'Œufs', labelWo: 'Nen' },
    { icon: 'sprout', category: 'food', labelFr: 'Arachide', labelWo: 'Gerte' },
    { icon: 'food-apple', category: 'food', labelFr: 'Mangue ou orange', labelWo: 'Mango walla orange' },
    { icon: 'run', category: 'activity', labelFr: 'Marche dynamique ou danse', labelWo: 'Dox bu gaaw walla fecc' },
    { icon: 'weight-lifter', category: 'activity', labelFr: 'Sport un peu plus intense', labelWo: 'Sport bu gën a dëgër' },
    { icon: 'white-balance-sunny', category: 'soin', labelFr: 'Bon moment pour planifier', labelWo: 'Waxtu bu baax ngir waajal' },
    { icon: 'emoticon-happy-outline', category: 'activity', labelFr: 'Sortir, voir du monde', labelWo: 'Génn, seetsi say xarit' },
  ],
  ovulation: [
    { icon: 'water', category: 'food', labelFr: 'Bien s’hydrater', labelWo: 'Naan ndox bu bari' },
    { icon: 'cup-water', category: 'food', labelFr: 'Bissap non sucré', labelWo: 'Bisaap bu amul suukar' },
    { icon: 'food-apple', category: 'food', labelFr: 'Pastèque ou orange', labelWo: 'Xaal walla orange' },
    { icon: 'sprout', category: 'food', labelFr: 'Légumes verts (jaxatu…)', labelWo: 'Xob yu wert (jaxatu…)' },
    { icon: 'walk', category: 'activity', labelFr: 'Natation ou marche', labelWo: 'Féey walla dox' },
    { icon: 'white-balance-sunny', category: 'soin', labelFr: 'Prendre l’air', labelWo: 'Génn taxaw ci biti' },
    { icon: 'emoticon-happy-outline', category: 'activity', labelFr: 'Moment social', labelWo: 'Waxtu ak sa gaa yi' },
    { icon: 'heart-pulse', category: 'soin', labelFr: 'Écouter ton corps', labelWo: 'Déglu sa yaram' },
  ],
  luteale: [
    { icon: 'food-apple', category: 'food', labelFr: 'Banane (magnésium)', labelWo: 'Banaana' },
    { icon: 'food-variant', category: 'food', labelFr: 'Chocolat noir', labelWo: 'Chocolat noir' },
    { icon: 'sprout', category: 'food', labelFr: 'Arachide ou oléagineux', labelWo: 'Gerte' },
    { icon: 'leaf', category: 'food', labelFr: 'Gingembre (ballonnements)', labelWo: 'Gingembre' },
    { icon: 'silverware-fork-knife', category: 'food', labelFr: 'Moins de sel ajouté', labelWo: 'Wàññi xorom' },
    { icon: 'yoga', category: 'activity', labelFr: 'Étirements doux', labelWo: 'Tàggat bu woyof' },
    { icon: 'walk', category: 'activity', labelFr: 'Marche calme', labelWo: 'Dox bu dal' },
    { icon: 'weather-night', category: 'soin', labelFr: 'Prioriser le sommeil', labelWo: 'Jox nelaw bi solo' },
  ],
};

// Une seule méthode (la pilule) a un rituel quotidien qui justifie un
// streak ; les autres reçoivent un rappel adapté à leur propre rythme
// plutôt qu'un mécanisme "prise du jour" qui n'aurait pas de sens pour elles.
function getContraceptionMethodNote(methodId: string, wo: boolean): string {
  switch (methodId) {
    case 'implant':
      return wo
        ? "Xoolal ak sa doktoor waxtu wu implant bi war a soppeeku."
        : "Vérifie avec ta ou ton professionnel de santé la date de remplacement de ton implant.";
    case 'diu-cuivre':
    case 'diu-hormonal':
      return wo
        ? 'Xoolal ak sa doktoor waxtu wu DIU bi war a soppeeku.'
        : 'Vérifie avec ta ou ton professionnel de santé la date de changement de ton DIU.';
    case 'injection':
      return wo
        ? 'Booloo yeggal sa waxtu piqûre bi ëllëg, ngir bul ko fàtte.'
        : "Pense à programmer un rappel pour ta prochaine injection.";
    case 'preservatif':
      return wo
        ? 'Méthode bii war naa jëfandikoo ko ci ne rapport.'
        : "Cette méthode s'utilise à chaque rapport pour rester efficace.";
    case 'naturelle':
      return wo
        ? "Topp bu wóor sa cycle dina la dimbali ci méthode bii."
        : 'Un suivi précis de ton cycle rend cette méthode plus fiable.';
    default:
      return wo
        ? 'Su am xalaat walla ceet, wax ak sa doktoor.'
        : "En cas de doute ou de question, parles-en avec ta ou ton professionnel de santé.";
  }
}

// Fiche dédiée à chaque méthode, sinon la fiche générale. mythId seulement
// si un mythe propre à la méthode existe dans MYTHS_REALITIES.
const CONTRACEPTION_METHOD_CONTENT: Record<string, { articleId: number; mythId?: number }> = {
  pilule: { articleId: 202, mythId: 12 },
  implant: { articleId: 217 },
  'diu-cuivre': { articleId: 216, mythId: 5 },
  'diu-hormonal': { articleId: 216, mythId: 5 },
  injection: { articleId: 1 },
  preservatif: { articleId: 218 },
  naturelle: { articleId: 1 },
  autre: { articleId: 1 },
};

function PhaseIcon({ icon, iconSet, color, size = 20 }: { icon: string; iconSet: 'feather' | 'mci'; color: string; size?: number }) {
  if (iconSet === 'mci') {
    return <MaterialCommunityIcons name={icon as never} size={size} color={color} />;
  }
  return <Feather name={icon as never} size={size} color={color} />;
}

export default function TrackerScreen() {
  const router = useRouter();
  const soft = useSoftWords();
  const { cycleData, updateCycleData, language, discreteMode, lifeSituation, userProfile, updateUserProfile } =
    useApp();
  usePredictiveNotifications();

  const wo = language === 'wo';
  const today = useMemo(() => {
    const next = new Date();
    next.setHours(0, 0, 0, 0);
    return next;
  }, []);

  // Le suivi du cycle ne correspond pas au parcours d'une utilisatrice
  // enceinte, qui a son propre module dédié (semaines, terme, symptômes de
  // grossesse) : on la redirige plutôt que de lui montrer un calendrier de
  // règles hors-sujet.
  useEffect(() => {
    if (lifeSituation === 'pregnant') {
      router.replace('/grossesse' as never);
    }
  }, [lifeSituation, router]);

  const [view, setView] = useState<TrackerView>(() => (lifeSituation === 'contraception' ? 'pilule' : 'cycle'));
  const [selectedDateKey, setSelectedDateKey] = useState(() => toDateKey(today));
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedFlow, setSelectedFlow] = useState<number | null>(null);
  const [showSymptomLogger, setShowSymptomLogger] = useState(false);
  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [methodMythRevealed, setMethodMythRevealed] = useState(false);
  useEffect(() => {
    setMethodMythRevealed(false);
  }, [userProfile.contraceptionMethod]);
  const [periodPickerMonth, setPeriodPickerMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [periodSelectedDateKey, setPeriodSelectedDateKey] = useState<string | null>(null);
  const [viewMonth, setViewMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const cd = cycleData;

  const isCycleConfigured = Boolean(cd.lastPeriodDate);
  const cycleLengthValue = cd.cycleLength > 0 ? cd.cycleLength : 28;
  const cycleDay = useMemo(() => {
    if (!cd.lastPeriodDate) return 1;
    const lastPeriod = new Date(`${cd.lastPeriodDate}T00:00:00`);
    const daysSince = Math.floor((today.getTime() - lastPeriod.getTime()) / 86400000);
    if (daysSince < 0) return 1;
    return (daysSince % cycleLengthValue) + 1;
  }, [cd.lastPeriodDate, cycleLengthValue, today]);
  const currentPhase = useMemo(
    () =>
      CYCLE_PHASES.find((phase) => {
        const range = PHASE_DAY_RANGES[phase.id];
        return range ? cycleDay >= range[0] && cycleDay <= range[1] : false;
      }) ?? null,
    [cycleDay]
  );

  // Niveau de fécondité affiché dans la bulle circulaire (façon Flo) : dérivé
  const phaseArticles = useMemo(
    () =>
      (currentPhase ? PHASE_ARTICLE_IDS[currentPhase.id] ?? [] : [])
        .map((id) => ARTICLES.find((article) => article.id === id))
        .filter((article): article is (typeof ARTICLES)[number] => Boolean(article)),
    [currentPhase]
  );

  // de la même phase que la carte "Les saisons de ton cycle" plus bas, pour
  // ne jamais afficher deux informations contradictoires.
  const fertilityBadge = useMemo(() => {
    switch (currentPhase?.id) {
      case 'menstruation':
        return { label: wo ? 'Bésu règles' : soft('Règles'), color: BASE.terracotta };
      case 'ovulation':
        return { label: wo ? 'Fécondité bu gëna réy' : 'Fécondité élevée', color: BASE.gold };
      case 'folliculaire':
      case 'luteale':
        return { label: wo ? 'Fécondité néew' : 'Fécondité faible', color: BASE.cocoa };
      default:
        return null;
    }
  }, [currentPhase, wo, soft]);

  // Prévision des prochaines règles et de la fenêtre fertile : logique
  // partagée avec screens/calendrier.tsx (utils/cyclePredictions.ts) pour
  // que les deux écrans montrent toujours la même fenêtre fertile.
  const nextPeriodDate = useMemo(
    () => getNextPeriodDate(cd.lastPeriodDate, cycleLengthValue, today),
    [cd.lastPeriodDate, cycleLengthValue, today]
  );

  const daysUntilNextPeriod = useMemo(() => {
    if (!nextPeriodDate) return null;
    return Math.round((nextPeriodDate.getTime() - today.getTime()) / 86400000);
  }, [nextPeriodDate, today]);

  const isOvulationDay = useCallback(
    (date: Date) => isOvulationDayShared(date, cd.lastPeriodDate, cycleLengthValue),
    [cd.lastPeriodDate, cycleLengthValue]
  );

  // "Jour le plus fertile" prévu = milieu de la fenêtre d'ovulation, utilisé
  // pour la légende sous le calendrier plutôt qu'une bulle interactive.
  const predictedOvulationDateKey = useMemo(() => {
    const ovulationDate = getPredictedOvulationDate(cd.lastPeriodDate, cycleLengthValue, today);
    return ovulationDate ? toDateKey(ovulationDate) : null;
  }, [cd.lastPeriodDate, cycleLengthValue, today]);

  // Historique de régularité (façon "Mon cycle" de Flo) : dérivé des jours de
  // règles déjà enregistrés (cd.periodDates), regroupés en "runs" consécutifs
  // représentant chaque période.
  const cycleStats = useMemo(() => {
    const sorted = [...(cd.periodDates || [])].sort();
    const runs: string[][] = [];
    for (const dateKey of sorted) {
      const lastRun = runs[runs.length - 1];
      if (lastRun) {
        const prevDate = new Date(`${lastRun[lastRun.length - 1]}T00:00:00`);
        const currDate = new Date(`${dateKey}T00:00:00`);
        const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / 86400000);
        if (diffDays <= 1) {
          lastRun.push(dateKey);
          continue;
        }
      }
      runs.push([dateKey]);
    }

    if (runs.length === 0) return null;

    const periodLengths = runs.map((run) => run.length);
    const lastPeriodLength = periodLengths[periodLengths.length - 1];

    const cycleLengths: number[] = [];
    for (let i = 1; i < runs.length; i += 1) {
      const prevStart = new Date(`${runs[i - 1][0]}T00:00:00`);
      const currStart = new Date(`${runs[i][0]}T00:00:00`);
      cycleLengths.push(Math.round((currStart.getTime() - prevStart.getTime()) / 86400000));
    }

    if (cycleLengths.length === 0) {
      return { lastPeriodLength, lastCycleLength: null, cycleVariation: null };
    }

    const recentCycleLengths = cycleLengths.slice(-6);
    const lastCycleLength = recentCycleLengths[recentCycleLengths.length - 1];
    const cycleVariation = Math.max(...recentCycleLengths) - Math.min(...recentCycleLengths);

    return { lastPeriodLength, lastCycleLength, cycleVariation };
  }, [cd.periodDates]);

  // Clue/Flo montrent un vrai calendrier de phases à venir avec des dates,
  // pas seulement la phase du jour : on projette chaque phase du cycle en
  // cours sur des dates réelles à partir du dernier premier jour de règles.
  const upcomingPhases = useMemo(() => {
    if (!cd.lastPeriodDate) return [];
    const lastPeriod = new Date(`${cd.lastPeriodDate}T00:00:00`);
    return CYCLE_PHASES.map((phase) => {
      const range = PHASE_DAY_RANGES[phase.id];
      if (!range) return null;
      const start = addDays(lastPeriod, range[0] - 1);
      const end = addDays(lastPeriod, range[1] - 1);
      return {
        phase,
        start,
        end,
        isPast: end.getTime() < today.getTime(),
        isCurrent: today.getTime() >= start.getTime() && today.getTime() <= end.getTime(),
      };
    }).filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [cd.lastPeriodDate, today]);

  const handleSelectJournalDate = (key: string) => {
    setSelectedDateKey(key);
    const existing = cd.dailyLogs?.[key];
    setSelectedMood(existing?.mood ?? null);
    setSelectedFlow(existing?.flow ?? null);
  };

  // Sauvegarde l'humeur/le flux dès qu'ils sont choisis, plutôt que
  // d'attendre la fermeture du modal symptômes : sinon quitter/changer
  // d'onglet avant d'avoir terminé le symptomLogger perdait silencieusement
  // la sélection déjà faite.
  useEffect(() => {
    const existing = cd.dailyLogs?.[selectedDateKey];
    const nextMood = selectedMood || undefined;
    if (existing?.mood === nextMood && (existing?.flow ?? null) === selectedFlow) {
      return;
    }
    if (nextMood === undefined && selectedFlow === null && !existing) {
      return;
    }

    updateCycleData({
      dailyLogs: {
        ...(cd.dailyLogs || {}),
        [selectedDateKey]: {
          ...existing,
          mood: nextMood,
          flow: selectedFlow,
        },
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMood, selectedFlow, selectedDateKey]);

  const togglePeriodDate = (key: string) => {
    const nextDates = new Set(cd.periodDates || []);
    if (nextDates.has(key)) {
      nextDates.delete(key);
    } else {
      nextDates.add(key);
    }
    const sortedDates = Array.from(nextDates).sort();
    updateCycleData({
      periodDates: sortedDates,
      lastPeriodDate: sortedDates.length > 0 ? sortedDates[sortedDates.length - 1] : null,
    });
  };

  const pillStreak = useMemo(() => {
    let streak = 0;
    for (let i = 0; i < 30; i++) {
      const d = new Date(today.getTime() - i * 86400000);
      const key = toDateKey(d);
      if (cd.pillLogs?.[key]?.taken) streak += 1;
      else if (i > 0) break;
    }
    return streak;
  }, [cd.pillLogs, today]);

  const saveJournal = () => {
    setShowSymptomLogger(true);
  };

  const onSymptomSave = (symptoms: SymptomEntry[], notes: string | undefined, extras: DayLogExtras) => {
    const logs = { ...(cd.dailyLogs || {}) };
    logs[selectedDateKey] = {
      ...logs[selectedDateKey],
      mood: selectedMood || undefined,
      flow: extras.flow,
      tags: extras.tags.length ? extras.tags : undefined,
      symptoms,
      notes,
    };
    updateCycleData({ dailyLogs: logs });
    // Le flux choisi dans le journal remplace celui de la carte du jour.
    setSelectedFlow(extras.flow);
    setShowSymptomLogger(false);
  };

  const togglePill = (key: string) => {
    const logs = { ...(cd.pillLogs || {}) };
    if (logs[key]) {
      delete logs[key];
    } else {
      logs[key] = { taken: true, time: Date.now() };
    }
    updateCycleData({ pillLogs: logs });
  };

  const weekPills = useMemo(() => {
    const rows: { key: string; label: string; day: number }[] = [];
    const dayNames = wo ? ['Dib', 'Alt', 'Tal', 'Ala', 'Alx', 'Ajj', 'Gaa'] : ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000);
      rows.push({ key: toDateKey(d), day: d.getDate(), label: dayNames[d.getDay()] });
    }
    return rows;
  }, [today, wo]);

  const periodPickerWeeks = useMemo(
    () => chunkIntoWeeks(getDaysForMonth(periodPickerMonth)),
    [periodPickerMonth],
  );
  const viewMonthWeeks = useMemo(
    () => chunkIntoWeeks(getDaysForMonthMondayFirst(viewMonth)),
    [viewMonth],
  );
  const periodDatesSet = useMemo(() => new Set(cd.periodDates || []), [cd.periodDates]);

  // Onglet contraception toujours visible, sauf en ménopause ; son contenu
  // dépend d'un suivi confirmé (cd.pillTracking / contraceptionActive).
  const views: TrackerView[] =
    lifeSituation === 'menopause' ? ['cycle', 'journal'] : ['cycle', 'journal', 'pilule'];

  const contraceptionMethodLabel = useMemo(() => {
    const method = CONTRACEPTION_METHODS.find((item) => item.id === userProfile.contraceptionMethod);
    return method ? (wo ? method.wo : method.fr) : null;
  }, [userProfile.contraceptionMethod, wo]);

  // Article et mythe liés à la méthode choisie (voir CONTRACEPTION_METHOD_CONTENT) :
  // contenu réellement présent dans la bibliothèque, jamais généré à la volée.
  const methodContentArticle = useMemo(() => {
    const config = CONTRACEPTION_METHOD_CONTENT[userProfile.contraceptionMethod];
    if (!config) return null;
    return ARTICLES.find((a) => a.id === config.articleId) ?? null;
  }, [userProfile.contraceptionMethod]);
  const methodContentMyth = useMemo(() => {
    const config = CONTRACEPTION_METHOD_CONTENT[userProfile.contraceptionMethod];
    if (!config?.mythId) return null;
    return MYTHS_REALITIES.find((m) => m.id === config.mythId) ?? null;
  }, [userProfile.contraceptionMethod]);

  // Repère complémentaire sous la carte principale selon le parcours
  // (conception, contraception, ménopause, post-partum).
  const situationNote = useMemo(() => {
    if (!isCycleConfigured) return null;

    if (lifeSituation === 'trying') {
      if (currentPhase?.id === 'ovulation') {
        return wo
          ? 'Yaw nga nekk ci sa waxtu bu gën a fertile — jamono bu baax ngir seet am doom.'
          : 'Tu es dans ta fenêtre fertile — le moment le plus propice pour essayer de concevoir.';
      }
      return wo
        ? 'Toppatoo sa cycle ngir gën a xam kañ dina dellusi sa waxtu bu fertile.'
        : 'Continue à suivre ton cycle pour mieux repérer ta prochaine fenêtre fertile.';
    }

    if (lifeSituation === 'contraception') {
      return wo
        ? 'Wottu bii dina la dimbali ngir seetlu effets secondaires yu sa méthode contraceptive.'
        : 'Ce suivi t’aide à repérer d’éventuels effets secondaires de ta méthode contraceptive.';
    }

    if (lifeSituation === 'menopause') {
      return wo
        ? 'Ci ménopause, weer gi mën na soppeeku walla taxaw : normal la. Wottu bi dina la gën a dimbali ci xam say jangoro.'
        : 'En ménopause, les cycles peuvent devenir irréguliers ou s’arrêter : c’est normal. Ce suivi t’aide surtout à repérer tes symptômes.';
    }

    if (lifeSituation === 'postpartum') {
      return wo
        ? 'Ginnaaw wasin, sa règles mën na yàgg ba dellusi. Topp lu jëkk ni nga yëg.'
        : soft('Après l’accouchement, tes règles peuvent mettre plusieurs mois à revenir. Suis surtout comment tu te sens.');
    }

    return null;
  }, [lifeSituation, currentPhase, isCycleConfigured, wo, soft]);

  if (lifeSituation === 'pregnant') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.redirectingWrap}>
          <Text style={styles.redirectingText}>{wo ? 'Dellu ci wottu ëmb gi…' : 'Direction ton suivi de grossesse…'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <ScreenHeader
            style={{ flex: 1 }}
            title={wo ? 'Suivi cycle' : 'Mon cycle'}
            subtitle={wo ? 'Sa boussole bu biir' : 'Ta boussole intérieure'}
          />
          <Pressable
            style={styles.settingsBtn}
            hitSlop={4}
            onPress={() => router.push('/calendrier' as never)}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Wottu wér-gu-yaram, rendez-vous' : 'Suivi médical, rendez-vous'}
          >
            <Feather name="calendar" size={18} color={BASE.deepGreen} />
          </Pressable>
          <Pressable
            style={styles.settingsBtn}
            hitSlop={4}
            onPress={() => {
              setPeriodPickerMonth(new Date(today.getFullYear(), today.getMonth(), 1));
              setPeriodSelectedDateKey(cd.lastPeriodDate ?? toDateKey(today));
              setShowPeriodModal(true);
            }}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Réglages weer gi' : 'Réglages du cycle'}
          >
            <Feather name="sliders" size={18} color={BASE.deepGreen} />
          </Pressable>
        </View>

        <View style={styles.segment} accessibilityRole="tablist">
          {views.map((v) => (
            <Pressable
              key={v}
              onPress={() => setView(v)}
              style={[styles.segmentBtn, view === v && styles.segmentBtnActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: view === v }}
            >
              <Text style={[styles.segmentText, view === v && styles.segmentTextActive]}>
                {v === 'cycle'
                  ? wo
                    ? 'Sama cycle'
                    : 'Mon Cycle'
                  : v === 'journal'
                    ? 'Journal'
                    : (contraceptionMethodLabel ?? 'Contraception')}
              </Text>
            </Pressable>
          ))}
        </View>

        {situationNote ? (
          <View style={styles.situationNoteCard}>
            <Text style={styles.situationNoteText}>{situationNote}</Text>
          </View>
        ) : null}

        {view === 'cycle' ? (
          <View style={{ gap: 14 }}>
            {isCycleConfigured ? (
              <View style={[styles.circleCard, discreteMode && styles.blurred]}>
                <CycleCircle
                  progress={cycleDay / cycleLengthValue}
                  ringColor={currentPhase?.color ?? BASE.terracotta}
                  eyebrow={wo ? 'BÉS' : 'JOUR'}
                  value={String(cycleDay)}
                  subtitle={wo ? currentPhase?.labelWo : currentPhase?.label}
                  badge={fertilityBadge?.label}
                  badgeColor={fertilityBadge?.color}
                  footerNote={
                    nextPeriodDate && daysUntilNextPeriod !== null
                      ? daysUntilNextPeriod <= 0
                        ? wo
                          ? 'Règles yu ëllëg yi : tey'
                          : soft("Prochaines règles : aujourd'hui")
                        : daysUntilNextPeriod === 1
                          ? wo
                            ? 'Règles yu ëllëg yi : suba'
                            : soft('Prochaines règles : demain')
                          : wo
                            ? `Règles yu ëllëg yi : ci ${daysUntilNextPeriod} fan (${formatShortDate(nextPeriodDate)})`
                            : soft(`Prochaines règles : dans ${daysUntilNextPeriod} jours (${formatShortDate(nextPeriodDate)})`)
                      : undefined
                  }
                  editLabel={wo ? 'Soppi' : 'Modifier'}
                  onPressEdit={() => {
                    setPeriodPickerMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                    setPeriodSelectedDateKey(cd.lastPeriodDate ?? toDateKey(today));
                    setShowPeriodModal(true);
                  }}
                />
              </View>
            ) : null}

            {isCycleConfigured && currentPhase && PHASE_SUGGESTIONS[currentPhase.id] ? (
              <Pressable
                style={[styles.phaseSuggestionCard, discreteMode && styles.blurred]}
                onPress={() => router.push(`/${PHASE_SUGGESTIONS[currentPhase.id].articleId}` as never)}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Xool jàngale bi ci sa waxtu cycle' : 'Voir la suggestion pour ta phase de cycle'}
              >
                <View style={[styles.phaseSuggestionIconWrap, { backgroundColor: `${currentPhase.color}20` }]}>
                  <PhaseIcon icon={currentPhase.icon} iconSet={currentPhase.iconSet} color={currentPhase.color} size={18} />
                </View>
                <View style={styles.phaseSuggestionTextWrap}>
                  <Text style={styles.phaseSuggestionEyebrow}>
                    {wo
                      ? `Bés ${cycleDay} · ${currentPhase.labelWo}`
                      : `Jour ${cycleDay} · ${currentPhase.label}`}
                  </Text>
                  <Text style={styles.phaseSuggestionTip}>
                    {wo ? PHASE_SUGGESTIONS[currentPhase.id].tipWo : PHASE_SUGGESTIONS[currentPhase.id].tipFr}
                  </Text>
                  <Text style={styles.phaseSuggestionLink}>{wo ? 'Xool jàngale bi →' : 'Lire l’article →'}</Text>
                </View>
              </Pressable>
            ) : null}

            {isCycleConfigured && currentPhase && phaseArticles.length ? (
              <View style={[styles.phaseArticlesCard, discreteMode && styles.blurred]}>
                <Text style={styles.phaseArticlesTitle}>
                  {wo ? 'Ci sa waxtu cycle wii' : 'En fonction de ton cycle actuel'}
                </Text>
                <HorizontalScroll itemMinWidth={150} gap={12}>
                  {phaseArticles.map((article) => (
                    <Pressable
                      key={article.id}
                      style={styles.phaseArticle}
                      onPress={() => router.push(`/${article.id}` as never)}
                      accessibilityRole="link"
                      accessibilityLabel={wo ? article.titleWo : article.title}
                    >
                      <View style={[styles.phaseArticleTile, { backgroundColor: `${currentPhase.color}1F` }]}>
                        <MaterialCommunityIcons
                          name={CATEGORY_ICONS[article.category] ?? 'book-open-variant'}
                          size={34}
                          color={currentPhase.color}
                        />
                      </View>
                      <Text style={styles.phaseArticleText} numberOfLines={3}>
                        {wo ? article.titleWo : article.title}
                      </Text>
                      <Text style={styles.phaseArticleTime}>{article.readTime}</Text>
                    </Pressable>
                  ))}
                </HorizontalScroll>
                <Pressable
                  style={styles.phaseArticlesMore}
                  onPress={() => router.push('/bibliotheque' as never)}
                  accessibilityRole="link"
                >
                  <Text style={styles.phaseArticlesMoreText}>{wo ? 'Gis yeneen' : 'Voir plus'}</Text>
                </Pressable>
              </View>
            ) : null}

            {isCycleConfigured && currentPhase && PHASE_MICRO_TIPS[currentPhase.id] ? (
              <View style={[{ gap: 8 }, discreteMode && styles.blurred]}>
                <Text style={styles.microTipsHeading}>
                  {wo ? `Ngir waxtu wii : ${currentPhase.labelWo}` : `Pour cette phase : ${currentPhase.label}`}
                </Text>
                <HorizontalScroll itemMinWidth={92} gap={10}>
                  {PHASE_MICRO_TIPS[currentPhase.id].map((tip, index) => (
                    <View key={`${currentPhase.id}-${index}`} style={styles.microTipChip}>
                      <View style={[styles.microTipIconWrap, { backgroundColor: `${currentPhase.color}18` }]}>
                        <MaterialCommunityIcons name={tip.icon} size={18} color={currentPhase.color} />
                      </View>
                      <Text style={styles.microTipLabel} numberOfLines={2}>
                        {wo ? tip.labelWo : tip.labelFr}
                      </Text>
                    </View>
                  ))}
                </HorizontalScroll>
              </View>
            ) : null}

            {!isCycleConfigured ? (
              <View style={[styles.promptCard, discreteMode && styles.blurred]}>
                <View style={styles.promptIconWrap}>
                  <Feather name="calendar" size={20} color={BASE.copper} />
                </View>
                <View style={styles.promptTextWrap}>
                  <Text style={styles.promptTitle}>{wo ? 'Waajal sa cycle' : 'Configure ton cycle'}</Text>
                  <Text style={styles.promptDesc}>
                    {wo
                      ? 'Won bésu sa règles yu mujj ngir suivi bu jëm ci yow.'
                      : soft('Indique la date de tes dernières règles pour un suivi personnalisé.')}
                  </Text>
                </View>
                <Pressable
                  style={styles.promptButton}
                  onPress={() => {
                    setPeriodPickerMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                    setPeriodSelectedDateKey(cd.lastPeriodDate ?? toDateKey(today));
                    setShowPeriodModal(true);
                  }}
                >
                  <Text style={styles.promptButtonText}>{wo ? 'Tannal' : 'Choisir'}</Text>
                </Pressable>
              </View>
            ) : null}

            <View style={[styles.card, discreteMode && styles.blurred]}>
              <View style={styles.monthPickerHeader}>
                <Text style={styles.monthPickerTitle}>{formatMonthYear(viewMonth)}</Text>
                <View style={styles.monthNavRow}>
                  <Pressable
                    style={styles.monthNavBtn}
                    hitSlop={5}
                    onPress={() => setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}
                    accessibilityRole="button"
                    accessibilityLabel={wo ? 'Weer bu weesu' : 'Mois précédent'}
                  >
                    <Feather name="chevron-left" size={18} color={BASE.deepGreen} />
                  </Pressable>
                  <Pressable
                    style={styles.monthNavBtn}
                    hitSlop={5}
                    onPress={() => setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
                    accessibilityRole="button"
                    accessibilityLabel={wo ? 'Weer bu ëllëg' : 'Mois suivant'}
                  >
                    <Feather name="chevron-right" size={18} color={BASE.deepGreen} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.periodWeekRow}>
                {(wo ? WEEKDAY_LETTERS_MONDAY_FIRST_WO : WEEKDAY_LETTERS_MONDAY_FIRST).map((day, index) => (
                  <View key={`${day}-${index}`} style={styles.periodWeekCell}>
                    <Text style={styles.periodWeekText}>{day}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.periodDaysWrap}>
                {viewMonthWeeks.map((week, weekIndex) => (
                  <View key={`week-${weekIndex}`} style={styles.periodWeekDataRow}>
                    {week.map((day, dayIndex) => {
                      if (!day) {
                        return <View key={`empty-${weekIndex}-${dayIndex}`} style={styles.periodEmptyCell} />;
                      }

                      const key = toDateKey(day);
                      const isToday = key === toDateKey(today);
                      const isPeriodDay = periodDatesSet.has(key);
                      const isPredictedOvulation = key === predictedOvulationDateKey;
                      const isFertileDay = !isPeriodDay && (isPredictedOvulation || isOvulationDay(day));

                      return (
                        <Pressable
                          key={key}
                          onPress={() => togglePeriodDate(key)}
                          style={[
                            styles.periodDayCell,
                            isToday && !isPeriodDay && styles.periodDayCellToday,
                            isFertileDay && styles.periodDayCellFertile,
                            isPredictedOvulation && styles.periodDayCellOvulation,
                            isPeriodDay && styles.periodDayCellPeriod,
                          ]}
                          accessibilityRole="button"
                          accessibilityState={{ selected: isPeriodDay }}
                          accessibilityLabel={
                            // Mode discret : libellé neutre, rien sur les règles ni la fertilité.
                            // Chaînes wolof ci-dessous : à valider (localization-cultural-reviewer).
                            discreteMode
                              ? isPeriodDay || isPredictedOvulation || isFertileDay
                                ? wo
                                  ? `${day.getDate()}, bés bu ñu bind`
                                  : `${day.getDate()}, jour noté`
                                : String(day.getDate())
                              : isPeriodDay
                                ? wo
                                  ? `Dindi ${day.getDate()} ci bési règles yi`
                                  : soft(`Retirer le ${day.getDate()} des jours de règles`)
                                : isPredictedOvulation
                                  ? wo
                                    ? `${day.getDate()} : bés bi ovulation di am, ci prévision`
                                    : `${day.getDate()} : prévision du jour de l'ovulation`
                                  : isFertileDay
                                    ? wo
                                      ? `${day.getDate()} : bés ci fenêtre fertile bi, ci prévision`
                                      : `${day.getDate()} : jour prévu dans la fenêtre fertile`
                                    : wo
                                      ? `Bind ${day.getDate()} niki bésu règles`
                                      : soft(`Marquer le ${day.getDate()} comme jour de règles`)
                          }
                        >
                          <Text
                            style={[
                              styles.periodDayText,
                              isToday && !isPeriodDay && styles.periodDayTextToday,
                              isFertileDay && styles.periodDayTextFertile,
                              isPeriodDay && styles.periodDayTextSelected,
                            ]}
                          >
                            {day.getDate()}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </View>
              <Text style={styles.calendarHint}>
                {wo
                  ? 'Bësal benn bés ngir won walla wàññi bés yu règles.'
                  : soft('Touche un jour pour le marquer (ou le retirer) comme jour de règles.')}
              </Text>
              {isCycleConfigured && predictedOvulationDateKey ? (
                <View style={styles.ovulationLegendRow}>
                  <View style={styles.ovulationLegendDot} />
                  <Text style={styles.ovulationLegendText}>
                    {wo
                      ? `Waxtu bu gën a fertile, prévision ci ovulation bés bu ${formatShortDate(new Date(`${predictedOvulationDateKey}T00:00:00`))}`
                      : `Fenêtre fertile — prévision du jour de l'ovulation le ${formatShortDate(new Date(`${predictedOvulationDateKey}T00:00:00`))}`}
                  </Text>
                </View>
              ) : null}
            </View>

            {cycleStats ? (
              <View style={[styles.card, discreteMode && styles.blurred]}>
                <Text style={styles.cardTitle}>{wo ? 'Résumé bu sa cycle' : 'Résumé de ton cycle'}</Text>
                <View style={styles.statsList}>
                  <View style={styles.statsRow}>
                    <Text style={styles.statsLabel}>{wo ? 'Diirub règles yu mujj' : soft('Durée des dernières règles')}</Text>
                    <View style={styles.statsValueWrap}>
                      <Text style={styles.statsValue}>
                        {wo ? `${cycleStats.lastPeriodLength} bés` : `${cycleStats.lastPeriodLength} jours`}
                      </Text>
                      <View
                        style={[
                          styles.statsBadge,
                          cycleStats.lastPeriodLength >= 2 && cycleStats.lastPeriodLength <= 8
                            ? styles.statsBadgeGood
                            : styles.statsBadgeWarn,
                        ]}
                      >
                        <Text style={styles.statsBadgeText}>
                          {cycleStats.lastPeriodLength >= 2 && cycleStats.lastPeriodLength <= 8
                            ? wo
                              ? 'BU YEM'
                              : 'NORMAL'
                            : wo
                              ? 'XOOL KO'
                              : 'À SURVEILLER'}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {cycleStats.lastCycleLength !== null ? (
                    <View style={styles.statsRow}>
                      <Text style={styles.statsLabel}>{wo ? 'Diirub cycle bu mujj' : 'Durée du dernier cycle'}</Text>
                      <View style={styles.statsValueWrap}>
                        <Text style={styles.statsValue}>
                          {wo ? `${cycleStats.lastCycleLength} bés` : `${cycleStats.lastCycleLength} jours`}
                        </Text>
                        <View
                          style={[
                            styles.statsBadge,
                            cycleStats.lastCycleLength >= 21 && cycleStats.lastCycleLength <= 35
                              ? styles.statsBadgeGood
                              : styles.statsBadgeWarn,
                          ]}
                        >
                          <Text style={styles.statsBadgeText}>
                            {cycleStats.lastCycleLength >= 21 && cycleStats.lastCycleLength <= 35
                              ? 'NORMAL'
                              : wo
                                ? 'XOOL KO'
                                : 'À SURVEILLER'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ) : null}

                  {cycleStats.cycleVariation !== null ? (
                    <View style={styles.statsRow}>
                      <Text style={styles.statsLabel}>{wo ? 'Xewaate' : 'Régularité'}</Text>
                      <View style={styles.statsValueWrap}>
                        <Text style={styles.statsValue}>
                          {wo ? `+/- ${cycleStats.cycleVariation} bés` : `+/- ${cycleStats.cycleVariation} jours`}
                        </Text>
                        <View
                          style={[
                            styles.statsBadge,
                            cycleStats.cycleVariation <= 7 ? styles.statsBadgeGood : styles.statsBadgeWarn,
                          ]}
                        >
                          <Text style={styles.statsBadgeText}>
                            {cycleStats.cycleVariation <= 7
                              ? wo
                                ? 'DAFA SAX'
                                : 'RÉGULIER'
                              : wo
                                ? 'SAXUL'
                                : 'IRRÉGULIER'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ) : (
                    <Text style={styles.statsHint}>
                      {wo
                        ? 'Bindal ay règles yu ëpp ngir xam régularité bu sa cycle.'
                        : 'Enregistre encore quelques cycles pour connaître ta régularité.'}
                    </Text>
                  )}
                </View>
              </View>
            ) : null}

            {isCycleConfigured && upcomingPhases.length > 0 ? (
              <View style={{ gap: 10 }}>
                <Text style={styles.sectionHeading}>{wo ? 'Say jamono yiy ñëw' : 'Tes prochaines phases'}</Text>
                <View style={[styles.card, discreteMode && styles.blurred]}>
                  {upcomingPhases.map((entry, index) => (
                    <View
                      key={entry.phase.id}
                      style={[styles.timelineRow, index < upcomingPhases.length - 1 && styles.timelineRowBorder]}
                    >
                      <View style={[styles.timelineDot, { backgroundColor: entry.phase.color }]} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.timelineLabel}>
                          {wo ? entry.phase.labelWo : entry.phase.label}
                          {entry.isCurrent ? (wo ? ' · Tey' : ' · En cours') : entry.isPast ? (wo ? ' · Jeex' : ' · Passée') : ''}
                        </Text>
                        <Text style={styles.timelineDates}>
                          {formatShortDate(entry.start)} – {formatShortDate(entry.end)}
                        </Text>
                      </View>
                    </View>
                  ))}
                  {nextPeriodDate ? (
                    <View style={styles.timelineNextRow}>
                      <Feather name="calendar" size={14} color={BASE.terracotta} />
                      <Text style={styles.timelineNextText}>
                        {wo
                          ? `Règles yu ñëw : ${formatShortDate(nextPeriodDate)}`
                          : soft(`Prochaines règles prévues : ${formatShortDate(nextPeriodDate)}`)}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            ) : null}

            <View style={{ gap: 10 }}>
              <Text style={styles.sectionHeading}>{wo ? 'Waxtu yu sa cycle' : 'Les saisons de ton cycle'}</Text>
              <HorizontalScroll itemMinWidth={230} gap={12}>
                {CYCLE_PHASES.map((phase) => (
                  <View key={phase.id} style={styles.phaseCard}>
                    <View style={[styles.phaseIconWrap, { backgroundColor: `${phase.color}18` }]}>
                      <PhaseIcon icon={phase.icon} iconSet={phase.iconSet} color={phase.color} />
                    </View>
                    <Text style={styles.phaseTitle}>{wo ? phase.labelWo : phase.label}</Text>
                    <Text style={styles.phaseDays}>{wo ? phase.daysWo : phase.days}</Text>
                    <Text style={styles.phaseDesc}>{wo ? phase.descWo : phase.desc}</Text>
                  </View>
                ))}
              </HorizontalScroll>
            </View>
          </View>
        ) : null}

        {view === 'journal' ? (
          <View style={[styles.card, discreteMode && styles.blurred]}>
            <Text style={styles.cardTitle}>{wo ? 'Journal bés bi' : 'Journal du jour'}</Text>

            <View style={styles.journalDayRow}>
              {weekPills.map((d) => {
                const isSelected = d.key === selectedDateKey;
                const hasLog = Boolean(cd.dailyLogs?.[d.key]);
                return (
                  <Pressable
                    key={d.key}
                    onPress={() => handleSelectJournalDate(d.key)}
                    style={[styles.journalDayCell, isSelected && styles.journalDayCellActive]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={
                      hasLog
                        ? `${formatDateKeyForA11y(d.key)}, ${wo ? 'am na lu ñu bind' : 'journal rempli'}` // wo : à valider
                        : formatDateKeyForA11y(d.key)
                    }
                  >
                    <Text style={[styles.journalDayLabel, isSelected && styles.journalDayLabelActive]}>{d.label}</Text>
                    <Text style={[styles.journalDayNum, isSelected && styles.journalDayNumActive]}>{d.day}</Text>
                    {hasLog ? <View style={[styles.journalDayDot, isSelected && styles.journalDayDotActive]} /> : null}
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.dateLabel}>{selectedDateKey}</Text>

            <Text style={styles.sectionTitle}>{wo ? 'Nekkin' : 'Humeur'}</Text>
            <View style={styles.moodRow} accessibilityRole="radiogroup">
              {MOODS.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => setSelectedMood(m.id)}
                  style={[styles.moodBtn, selectedMood === m.id && { borderColor: m.color, backgroundColor: `${m.color}22` }]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selectedMood === m.id }}
                >
                  <Feather name={m.icon as never} size={16} color={selectedMood === m.id ? m.color : BASE.cocoa} />
                  <Text style={[styles.moodText, selectedMood === m.id && { color: m.color }]}>{wo ? m.labelWo : m.label}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionTitle}>{wo ? 'Sang bi' : 'Flux'}</Text>
            <View style={styles.flowRow} accessibilityRole="radiogroup">
              {FLOW.map((f) => (
                <Pressable
                  key={f.value}
                  onPress={() => setSelectedFlow(f.value)}
                  style={[styles.flowBtn, selectedFlow === f.value && styles.flowBtnActive]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selectedFlow === f.value }}
                >
                  <Text style={[styles.flowText, selectedFlow === f.value && styles.flowTextActive]}>{wo ? f.wo : f.fr}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable style={styles.primaryBtn} onPress={saveJournal}>
              <Feather name="check" size={16} color="#fff" />
              <Text style={styles.primaryText}>{wo ? 'Wéy ci symptômes yi' : 'Continuer vers symptômes'}</Text>
            </Pressable>
          </View>
        ) : null}

        {view === 'pilule' && !userProfile.contraceptionActive && !cd.pillTracking && !cd.contraceptionDeclined ? (
          <View style={[styles.card, discreteMode && styles.blurred]}>
            <Text style={styles.cardTitle}>{wo ? 'Suivi contraception' : 'Suivi contraception'}</Text>
            <Text style={styles.cardLine}>
              {wo
                ? 'Ndax dangay jëfandikoo benn moyen contraception ? Dinaa la dimbali ngir topp ko.'
                : "Utilises-tu un moyen de contraception ? On peut t'aider à ne pas l'oublier."}
            </Text>
            <Pressable
              style={styles.primaryBtn}
              onPress={() => {
                updateUserProfile({ contraceptionActive: true });
                updateCycleData({ pillTracking: true, contraceptionDeclined: false });
              }}
            >
              <Feather name="check" size={16} color="#fff" />
              <Text style={styles.primaryText}>{wo ? 'Waaw, konfigureel' : 'Oui, configurer mon suivi'}</Text>
            </Pressable>
            <Pressable
              style={styles.ghostBtn}
              onPress={() => {
                updateUserProfile({ contraceptionActive: false });
                updateCycleData({ contraceptionDeclined: true });
              }}
            >
              <Text style={styles.ghostText}>{wo ? 'Déet, bul ma laaj' : "Non, ça ne me concerne pas"}</Text>
            </Pressable>
          </View>
        ) : null}

        {view === 'pilule' && !userProfile.contraceptionActive && !cd.pillTracking && cd.contraceptionDeclined ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{wo ? 'Baax na' : 'C’est noté'}</Text>
            <Text style={styles.cardLine}>
              {wo
                ? 'Dinañu la bàyyi ak suivi contraception bi. Mën nga ko ubbi bu nekk.'
                : 'Pas de suivi contraception pour toi. Tu peux l’activer quand tu veux.'}
            </Text>
            <Pressable style={styles.ghostBtn} onPress={() => updateCycleData({ contraceptionDeclined: false })}>
              <Text style={styles.ghostText}>{wo ? 'Soppi sama xalaat' : 'J’ai changé d’avis'}</Text>
            </Pressable>
          </View>
        ) : null}

        {view === 'pilule' && (userProfile.contraceptionActive || cd.pillTracking) && !userProfile.contraceptionMethod ? (
          <View style={[styles.card, discreteMode && styles.blurred]}>
            <Text style={styles.cardTitle}>{wo ? 'Ban moyen nga jëfandikoo ?' : 'Quel moyen utilises-tu ?'}</Text>
            <View style={styles.chipsWrap}>
              {CONTRACEPTION_METHODS.map((item) => (
                <Pressable
                  key={item.id}
                  style={styles.methodChip}
                  onPress={() => updateUserProfile({ contraceptionMethod: item.id })}
                >
                  <Text style={styles.methodChipText}>{wo ? item.wo : item.fr}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {view === 'pilule' && (userProfile.contraceptionActive || cd.pillTracking) && userProfile.contraceptionMethod === 'pilule' ? (
          <View style={[styles.card, discreteMode && styles.blurred]}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>{wo ? 'Topp pilule bi' : 'Suivi pilule'}</Text>
              <Pressable onPress={() => updateUserProfile({ contraceptionMethod: '' })}>
                <Text style={styles.changeMethodText}>{wo ? 'Soppi' : 'Changer'}</Text>
              </Pressable>
            </View>
            <Text style={styles.cardLine}>{wo ? 'Bés yu sax' : 'Série actuelle'}: {pillStreak}</Text>

            <Pressable
              style={styles.todayPill}
              onPress={() => togglePill(toDateKey(today))}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: !!cd.pillLogs?.[toDateKey(today)]?.taken }}
            >
              <Feather name={cd.pillLogs?.[toDateKey(today)]?.taken ? 'check-circle' : 'circle'} size={20} color={BASE.deepGreen} />
              <Text style={styles.todayPillText}>
                {cd.pillLogs?.[toDateKey(today)]?.taken
                  ? (wo ? 'Pilule jël na tey' : 'Pilule prise aujourd\'hui')
                  : (wo ? 'Firmal pilule bi jël' : 'Marquer pilule prise')}
              </Text>
            </Pressable>

            <View style={styles.weekRow}>
              {weekPills.map((d) => {
                const taken = cd.pillLogs?.[d.key]?.taken;
                return (
                  <Pressable
                    key={d.key}
                    style={styles.weekDay}
                    onPress={() => togglePill(d.key)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: !!taken }}
                    accessibilityLabel={`${formatDateKeyForA11y(d.key)}, ${wo ? 'pilule' : 'pilule prise'}`} // wo : à valider
                  >
                    <Text style={styles.weekLabel}>{d.label}</Text>
                    <View style={[styles.weekDot, taken && styles.weekDotOn]} />
                    <Text style={styles.weekNum}>{d.day}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {view === 'pilule' &&
        (userProfile.contraceptionActive || cd.pillTracking) &&
        userProfile.contraceptionMethod &&
        userProfile.contraceptionMethod !== 'pilule' ? (
          <View style={[styles.card, discreteMode && styles.blurred]}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>{wo ? 'Sa methode' : 'Ta méthode'}</Text>
              <Pressable onPress={() => updateUserProfile({ contraceptionMethod: '' })}>
                <Text style={styles.changeMethodText}>{wo ? 'Soppi' : 'Changer'}</Text>
              </Pressable>
            </View>
            <Text style={styles.cardLine}>{contraceptionMethodLabel}</Text>
            <Text style={styles.methodNote}>
              {getContraceptionMethodNote(userProfile.contraceptionMethod, wo)}
            </Text>
          </View>
        ) : null}

        {view === 'pilule' &&
        (userProfile.contraceptionActive || cd.pillTracking) &&
        userProfile.contraceptionMethod &&
        methodContentArticle ? (
          <Pressable
            style={[styles.card, discreteMode && styles.blurred]}
            onPress={() => router.push(`/${methodContentArticle.id}` as never)}
          >
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>{wo ? 'Jáng ci sa methode' : 'À lire sur ta méthode'}</Text>
              <Feather name="arrow-right" size={18} color={BASE.copper} />
            </View>
            <Text style={styles.cardLine}>{wo ? methodContentArticle.titleWo : methodContentArticle.title}</Text>
            <Text style={styles.methodNote}>
              {wo ? methodContentArticle.descriptionWo : methodContentArticle.description}
            </Text>
          </Pressable>
        ) : null}

        {view === 'pilule' &&
        (userProfile.contraceptionActive || cd.pillTracking) &&
        userProfile.contraceptionMethod &&
        methodContentMyth ? (
          <Pressable
            style={[styles.card, discreteMode && styles.blurred]}
            onPress={() => setMethodMythRevealed(true)}
          >
            <Text style={styles.cardTitle}>{wo ? 'Dëgg walla njaaxum ?' : 'Vrai ou faux ?'}</Text>
            <Text style={styles.cardLine}>
              {wo ? methodContentMyth.statementWo : methodContentMyth.statementFr}
            </Text>
            {methodMythRevealed ? (
              <>
                <Text
                  style={[
                    styles.methodMythVerdict,
                    methodContentMyth.verdict === 'realite'
                      ? styles.methodMythVerdictTrue
                      : styles.methodMythVerdictFalse,
                  ]}
                >
                  {methodContentMyth.verdict === 'realite'
                    ? (wo ? 'DËGG' : 'RÉALITÉ')
                    : (wo ? 'NJAAXUM' : 'MYTHE')}
                </Text>
                <Text style={styles.methodNote}>
                  {wo ? methodContentMyth.explanationWo : methodContentMyth.explanationFr}
                </Text>
              </>
            ) : (
              <Text style={styles.changeMethodText}>{wo ? 'Bëjjal ngir xam' : 'Toucher pour révéler'}</Text>
            )}
          </Pressable>
        ) : null}
      </ScrollView>

      <Modal visible={showSymptomLogger} transparent animationType="slide" onRequestClose={() => setShowSymptomLogger(false)}>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <SymptomLogger
              date={selectedDateKey}
              cycleDay={selectedDateKey === toDateKey(today) && isCycleConfigured ? cycleDay : null}
              onSave={onSymptomSave}
              onCancel={() => setShowSymptomLogger(false)}
              existingSymptoms={cd.dailyLogs?.[selectedDateKey]?.symptoms || []}
              existingNotes={cd.dailyLogs?.[selectedDateKey]?.notes}
              existingFlow={selectedFlow}
              existingTags={cd.dailyLogs?.[selectedDateKey]?.tags || []}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={showPeriodModal} transparent animationType="fade" onRequestClose={() => setShowPeriodModal(false)}>
        <View style={styles.modalBg}>
          <View style={styles.periodCard}>
            <Text style={styles.cardTitle}>
              {wo ? 'Bésu tàmbali sa règles yu mujj' : soft('Date de début de tes dernières règles')}
            </Text>
            <View style={styles.monthPickerHeader}>
              <Pressable
                style={styles.monthNavBtn}
                hitSlop={5}
                onPress={() =>
                  setPeriodPickerMonth(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                  )
                }
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Weer bu weesu' : 'Mois précédent'}
              >
                <Feather name="chevron-left" size={18} color={BASE.deepGreen} />
              </Pressable>
              <Text style={styles.monthPickerTitle}>{formatMonthYear(periodPickerMonth)}</Text>
              <Pressable
                style={styles.monthNavBtn}
                hitSlop={5}
                onPress={() =>
                  setPeriodPickerMonth(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                  )
                }
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Weer bu ëllëg' : 'Mois suivant'}
              >
                <Feather name="chevron-right" size={18} color={BASE.deepGreen} />
              </Pressable>
            </View>
            <View style={styles.periodWeekRow}>
              {(wo ? ['Dim', 'Alt', 'Tal', 'Ala', 'Alx', 'Ajj', 'Gaa'] : ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']).map((day) => (
                <View key={day} style={styles.periodWeekCell}>
                  <Text style={styles.periodWeekText}>{day}</Text>
                </View>
              ))}
            </View>
            <View style={styles.periodDaysWrap}>
              {periodPickerWeeks.map((week, weekIndex) => (
                <View key={`week-${weekIndex}`} style={styles.periodWeekDataRow}>
                  {week.map((day, dayIndex) => {
                    if (!day) {
                      return <View key={`empty-${weekIndex}-${dayIndex}`} style={styles.periodEmptyCell} />;
                    }

                    const key = toDateKey(day);
                    const isSelected = key === periodSelectedDateKey;

                    return (
                      <Pressable
                        key={key}
                        style={[styles.periodDayCell, isSelected && styles.periodDayCellSelected]}
                        onPress={() => setPeriodSelectedDateKey(key)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        accessibilityLabel={formatDateKeyForA11y(key)}
                      >
                        <Text style={[styles.periodDayText, isSelected && styles.periodDayTextSelected]}>
                          {day.getDate()}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
            <Text style={styles.dateLabel}>{periodSelectedDateKey ?? selectedDateKey}</Text>
            <Pressable
              style={styles.primaryBtn}
              onPress={() => {
                const nextDateKey = periodSelectedDateKey ?? selectedDateKey;
                const effectivePeriodLength = cd.periodLength > 0 ? cd.periodLength : 5;
                // Marque toute la durée des règles à partir de la date de
                // début, pour que le calendrier reflète la période complète.
                const periodStart = new Date(`${nextDateKey}T00:00:00`);
                const markedDays = Array.from({ length: effectivePeriodLength }, (_, offset) =>
                  toDateKey(new Date(periodStart.getTime() + offset * 86400000))
                );
                updateCycleData({
                  lastPeriodDate: nextDateKey,
                  periodDates: Array.from(new Set([...(cd.periodDates || []), ...markedDays])),
                  cycleLength: cd.cycleLength > 0 ? cd.cycleLength : 28,
                  periodLength: effectivePeriodLength,
                });
                setShowPeriodModal(false);
              }}
            >
              <Text style={styles.primaryText}>{wo ? 'Denc bés bii' : 'Enregistrer cette date'}</Text>
            </Pressable>
            <Pressable style={styles.ghostBtn} onPress={() => setShowPeriodModal(false)}>
              <Text style={styles.ghostText}>{wo ? 'Bàyyi' : 'Annuler'}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BASE.beige },
  scroll: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24, gap: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  back: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: BASE.deepGreen, fontSize: 19, fontWeight: '700' },
  subtitle: { color: `${BASE.cocoa}AA`, fontSize: 12 },
  segment: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 4,
    flexDirection: 'row',
    marginTop: 10,
  },
  segmentBtn: { flex: 1, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  segmentBtnActive: { backgroundColor: BASE.deepGreen },
  segmentText: { color: `${BASE.cocoa}88`, fontWeight: '600', fontSize: 13 },
  segmentTextActive: { color: '#fff' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: `${BASE.copper}22`,
    gap: 10,
  },
  circleCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    paddingVertical: 20,
    borderWidth: 1,
    borderColor: `${BASE.copper}22`,
    alignItems: 'center',
  },
  blurred: { opacity: 0.06 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: BASE.deepGreen },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  changeMethodText: { fontSize: 13, fontWeight: '600', color: BASE.copper },
  cardLine: { fontSize: 14, color: BASE.cocoa },
  methodNote: { fontSize: 13, color: `${BASE.cocoa}CC`, lineHeight: 19 },
  methodMythVerdict: { fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
  methodMythVerdictTrue: { color: BASE.deepGreen },
  methodMythVerdictFalse: { color: BASE.terracotta },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  methodChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 99,
    backgroundColor: `${BASE.deepGreen}0D`,
    borderWidth: 1,
    borderColor: `${BASE.deepGreen}22`,
  },
  methodChipText: { fontSize: 13, fontWeight: '600', color: BASE.deepGreen },
  dateLabel: { fontSize: 12, color: `${BASE.cocoa}99` },
  calendarHint: {
    fontSize: 12,
    color: `${BASE.cocoa}88`,
    textAlign: 'center',
    marginTop: 6,
  },
  journalDayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 4,
    marginBottom: 4,
  },
  journalDayCell: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
    backgroundColor: `${BASE.cocoa}06`,
    borderRadius: 10,
    paddingVertical: 8,
  },
  journalDayCellActive: {
    backgroundColor: BASE.deepGreen,
  },
  journalDayLabel: { fontSize: 11, color: `${BASE.cocoa}88`, fontWeight: '600' },
  journalDayLabelActive: { color: '#FFFFFFCC' },
  journalDayNum: { fontSize: 13, color: BASE.cocoa, fontWeight: '700' },
  journalDayNumActive: { color: '#FFFFFF' },
  journalDayDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: BASE.terracotta,
  },
  journalDayDotActive: {
    backgroundColor: BASE.gold,
  },
  sectionTitle: { fontSize: 13, color: BASE.deepGreen, fontWeight: '700', marginTop: 8 },
  moodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moodBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: `${BASE.cocoa}22`,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
  },
  moodText: { color: BASE.cocoa, fontSize: 12, fontWeight: '600' },
  phaseArticlesCard: { backgroundColor: '#FDFAF5', borderRadius: 20, padding: 16, gap: 12 },
  phaseArticlesTitle: { fontSize: 18, fontWeight: '700', color: BASE.deepGreen },
  phaseArticle: { width: 150, gap: 6 },
  phaseArticleTile: { height: 120, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  phaseArticleText: { fontSize: 14, lineHeight: 19, fontWeight: '600', color: BASE.cocoa },
  phaseArticleTime: { fontSize: 12, color: `${BASE.cocoa}99` },
  phaseArticlesMore: {
    minHeight: 42,
    borderRadius: 21,
    backgroundColor: `${BASE.deepGreen}10`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseArticlesMoreText: { fontSize: 14, fontWeight: '700', color: BASE.deepGreen },
  flowRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  flowBtn: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: `${BASE.cocoa}22`,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  flowBtnActive: { backgroundColor: `${BASE.terracotta}22`, borderColor: BASE.terracotta },
  flowText: { color: BASE.cocoa, fontSize: 12, fontWeight: '600' },
  flowTextActive: { color: BASE.terracotta },
  primaryBtn: {
    marginTop: 8,
    backgroundColor: BASE.deepGreen,
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  primaryText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  todayPill: {
    borderRadius: 12,
    backgroundColor: `${BASE.deepGreen}10`,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  todayPillText: { color: BASE.deepGreen, fontWeight: '700', fontSize: 13 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6, marginTop: 8 },
  weekDay: { alignItems: 'center', gap: 6, flex: 1, backgroundColor: `${BASE.cocoa}06`, borderRadius: 10, paddingVertical: 8 },
  weekLabel: { fontSize: 11, color: `${BASE.cocoa}88`, fontWeight: '600' },
  weekDot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: `${BASE.cocoa}33` },
  weekDotOn: { backgroundColor: BASE.deepGreen, borderColor: BASE.deepGreen },
  weekNum: { fontSize: 12, color: BASE.cocoa },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: { width: '100%', maxHeight: '90%' },
  periodCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  monthPickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthNavBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${BASE.cocoa}08`,
  },
  monthPickerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: BASE.deepGreen,
    textTransform: 'capitalize',
  },
  monthNavRow: {
    flexDirection: 'row',
    gap: 8,
  },
  periodWeekRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  periodWeekCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  periodWeekText: {
    fontSize: 11,
    color: `${BASE.cocoa}88`,
    fontWeight: '600',
  },
  periodDaysWrap: {
    gap: 6,
  },
  periodWeekDataRow: {
    flexDirection: 'row',
    gap: 6,
  },
  periodEmptyCell: {
    flex: 1,
    aspectRatio: 1,
  },
  periodDayCell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${BASE.cocoa}06`,
  },
  periodDayCellSelected: {
    backgroundColor: BASE.deepGreen,
  },
  periodDayCellPeriod: {
    backgroundColor: BASE.terracotta,
  },
  periodDayCellToday: {
    borderWidth: 1.5,
    borderColor: BASE.deepGreen,
    backgroundColor: '#fff',
  },
  periodDayCellFertile: {
    backgroundColor: `${BASE.gold}33`,
  },
  periodDayCellOvulation: {
    borderWidth: 2,
    borderColor: BASE.gold,
  },
  periodDayText: {
    color: BASE.cocoa,
    fontSize: 13,
    fontWeight: '600',
  },
  periodDayTextSelected: {
    color: '#fff',
  },
  periodDayTextToday: {
    color: BASE.deepGreen,
    fontWeight: '800',
  },
  periodDayTextFertile: {
    color: '#7A5E12',
    fontWeight: '700',
  },
  ovulationLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  ovulationLegendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: `${BASE.gold}55`,
    borderWidth: 1.5,
    borderColor: BASE.gold,
  },
  ovulationLegendText: {
    flex: 1,
    fontSize: 11,
    color: `${BASE.cocoa}88`,
    lineHeight: 16,
  },
  statsList: {
    gap: 12,
  },
  statsRow: {
    gap: 4,
  },
  statsLabel: {
    fontSize: 12,
    color: `${BASE.cocoa}99`,
  },
  statsValueWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statsValue: {
    fontSize: 15,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  statsBadge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statsBadgeGood: {
    backgroundColor: `${BASE.deepGreen}12`,
  },
  statsBadgeWarn: {
    backgroundColor: `${BASE.terracotta}18`,
  },
  statsBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: BASE.deepGreen,
    letterSpacing: 0.4,
  },
  statsHint: {
    fontSize: 12,
    color: `${BASE.cocoa}88`,
    lineHeight: 18,
  },
  promptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FBF3E8',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: `${BASE.copper}30`,
    padding: 14,
  },
  promptIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${BASE.copper}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptTextWrap: {
    flex: 1,
    gap: 2,
  },
  promptTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  promptDesc: {
    fontSize: 12,
    color: `${BASE.cocoa}99`,
    lineHeight: 17,
  },
  promptButton: {
    backgroundColor: BASE.copper,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  promptButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  phaseSuggestionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.08)',
    padding: 14,
  },
  phaseSuggestionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseSuggestionTextWrap: {
    flex: 1,
    gap: 4,
  },
  phaseSuggestionEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    color: `${BASE.cocoa}80`,
  },
  phaseSuggestionTip: {
    fontSize: 13,
    lineHeight: 18,
    color: BASE.deepGreen,
  },
  phaseSuggestionLink: {
    fontSize: 12,
    fontWeight: '700',
    color: BASE.copper,
    marginTop: 2,
  },
  microTipsHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: BASE.deepGreen,
    paddingHorizontal: 2,
  },
  microTipChip: {
    width: 92,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: `${BASE.cocoa}10`,
    padding: 10,
    alignItems: 'center',
    gap: 6,
  },
  microTipIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  microTipLabel: {
    fontSize: 10.5,
    lineHeight: 13,
    color: BASE.cocoa,
    textAlign: 'center',
  },
  situationNoteCard: {
    borderRadius: 16,
    backgroundColor: `${BASE.deepGreen}0C`,
    borderWidth: 1,
    borderColor: `${BASE.deepGreen}20`,
    padding: 12,
  },
  situationNoteText: {
    fontSize: 13,
    lineHeight: 19,
    color: BASE.deepGreen,
  },
  redirectingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  redirectingText: {
    fontSize: 14,
    color: `${BASE.cocoa}99`,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  phaseCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: `${BASE.cocoa}10`,
    padding: 16,
    gap: 6,
  },
  phaseIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  phaseTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  phaseDays: {
    fontSize: 12,
    color: `${BASE.cocoa}70`,
    marginBottom: 2,
  },
  phaseDesc: {
    fontSize: 12,
    color: `${BASE.cocoa}99`,
    lineHeight: 17,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  timelineRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: `${BASE.cocoa}10`,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  timelineLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  timelineDates: {
    fontSize: 12,
    color: `${BASE.cocoa}80`,
    marginTop: 2,
  },
  timelineNextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: `${BASE.cocoa}10`,
  },
  timelineNextText: {
    fontSize: 13,
    fontWeight: '700',
    color: BASE.terracotta,
  },
  ghostBtn: {
    marginTop: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: `${BASE.cocoa}22`,
    paddingVertical: 10,
    alignItems: 'center',
  },
  ghostText: { color: BASE.cocoa, fontWeight: '600' },
});
