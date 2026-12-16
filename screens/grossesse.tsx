import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import { ContractionTimer } from '../components/ContractionTimer';
import CycleCircle from '../components/CycleCircle';
import { HorizontalScroll } from '../components/HorizontalScroll';
import { KickCounter } from '../components/KickCounter';
import { SymptomLogger } from '../components/SymptomLogger';
import type { ContractionEntry, SymptomEntry } from '../context/appcontext';
import { useApp } from '../context/appcontext';
import { countChecklistItems, PREGNANCY_CHECKLISTS, type ChecklistDef } from '../data/pregnancyChecklists';
import ScreenHeader from '../components/ScreenHeader';

const BASE = {
  beige: '#F5F1E6',
  deepGreen: '#0F3D2E',
  terracotta: '#C26A3D',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  gold: '#D4AF37',
};

type PregnancyView = 'grossesse' | 'journal' | 'checklists';

const MOODS = [
  { id: 'joyful', label: 'Joyeuse', labelWo: 'Mbég', icon: 'sun', color: BASE.gold },
  { id: 'calm', label: 'Calme', labelWo: 'Dal', icon: 'moon', color: BASE.deepGreen },
  { id: 'neutral', label: 'Neutre', labelWo: 'Normal', icon: 'minus-circle', color: BASE.copper },
  { id: 'difficult', label: 'Difficile', labelWo: 'Metti na', icon: 'frown', color: BASE.terracotta },
];

const TOTAL_PREGNANCY_DAYS = 280; // 40 semaines, calcul standard depuis les dernières règles/le terme.

type WeekMilestone = {
  weekMax: number;
  sizeFr: string;
  sizeWo: string;
  titleFr: string;
  titleWo: string;
  textFr: string;
  textWo: string;
};

// Reperes par palier de semaines plutôt qu'un texte par semaine exacte : cela
// reste chaleureux et concret (taille du bébé, ce qui se joue) sans exiger un
// contenu médical unique pour chacune des 40 semaines.
const WEEK_MILESTONES: WeekMilestone[] = [
  {
    weekMax: 6,
    sizeFr: 'un grain de riz',
    sizeWo: 'aw peppu ceeb',
    titleFr: 'Les tout premiers battements',
    titleWo: 'Xol bi tàmbali na dóor',
    textFr:
      'Le cœur de ton bébé commence tout juste à battre. Certaines ne ressentent encore rien, d’autres sont déjà très fatiguées : chaque grossesse a son propre rythme.',
    textWo:
      'Xolu sa doom tàmbali na dóor. Am na ñu yëgagul dara, am na ñu sonn lool ba noppi : ëmb bu nekk am na boppam ni muy doxe.',
  },
  {
    weekMax: 10,
    sizeFr: 'une arachide',
    sizeWo: 'aw gerte',
    titleFr: 'Les organes se mettent en place',
    titleWo: 'Cér yi dañuy sosu',
    textFr:
      'Les organes principaux de bébé se forment. Les nausées sont fréquentes à ce stade : sois douce avec toi-même, ça ne dure pas toujours.',
    textWo: 'Cér yu mag yu sa doom dañuy sosu. Xel mu gaxx bari na ci jamono jii : lewetal sa bopp, du sax ba fàww.',
  },
  {
    weekMax: 13,
    sizeFr: 'un ditakh',
    sizeWo: 'benn ditax',
    titleFr: 'Fin du premier trimestre',
    titleWo: 'Mujjantal ñetti weer yu jëkk yi',
    textFr:
      'Le risque de fausse couche diminue nettement à partir de maintenant. Beaucoup de femmes trouvent cette étape rassurante.',
    textWo: 'Li ëmb bi mën a yàqu (ñàkk doom) wàññeeku na bu baax léegi. Jigéen ñu bare dañuy dal seen xel ci jamono jii.',
  },
  {
    weekMax: 17,
    sizeFr: 'un avocat',
    sizeWo: 'benn awokaa',
    titleFr: 'Le deuxième trimestre commence',
    titleWo: 'Ñetti weer yu ñaareel yi tàmbali nañu',
    textFr: 'Beaucoup ressentent un regain d’énergie et moins de nausées à ce stade. Profite de ce moment plus léger.',
    textWo: 'Ñu bare dañuy gën a am doole te xel mu gaxx wàññeeku ci jamono jii. Jariñool jamono ju woyof jii.',
  },
  {
    weekMax: 21,
    sizeFr: 'une banane',
    sizeWo: 'benn banaana',
    titleFr: 'Les premiers mouvements',
    titleWo: 'Yëngu-yëngu yu jëkk yi',
    textFr:
      'Tu pourrais commencer à sentir les premiers mouvements de ton bébé, comme de petits papillons. Un moment souvent très ému.',
    textWo: 'Mën nga tàmbali yëg yëngu-yëngu yu jëkk yu sa doom, mel ni ay lëppa-lëppa yu ndaw. Jamono ju yengal xol lool la.',
  },
  {
    weekMax: 27,
    sizeFr: 'une aubergine',
    sizeWo: 'benn batànse',
    titleFr: 'Bébé t’entend déjà',
    titleWo: 'Sa doom dégg na la ba noppi',
    textFr:
      'L’audition de bébé se développe. C’est le moment idéal pour lui parler, chanter, et le laisser reconnaître ta voix.',
    textWo: 'Sa doom mi ngi gën a dégg. Jamono ju baax la ngir waxtaan ak moom, woyal ko, te may ko mu xam sa baat.',
  },
  {
    weekMax: 31,
    sizeFr: 'une noix de coco',
    sizeWo: 'benn koko',
    titleFr: 'Le troisième trimestre commence',
    titleWo: 'Ñetti weer yu mujj yi tàmbali nañu',
    textFr:
      'Ton corps commence doucement à se préparer à l’accouchement. La fatigue peut revenir, écoute ce dont tu as besoin.',
    textWo: 'Sa yaram mi ngi waajal ndànk-ndànk wasin wi. Sonn mën na dellusi, déglul li nga soxla.',
  },
  {
    weekMax: 36,
    sizeFr: 'un ananas',
    sizeWo: 'benn ananaas',
    titleFr: 'Bébé grandit encore',
    titleWo: 'Sa doom mi ngi gën a mag',
    textFr:
      'Bébé prend du poids chaque semaine qui passe. Le repos devient de plus en plus important, autorise-toi à ralentir.',
    textWo: 'Sa doom mi ngi gën a diis ayubés bu nekk. Noflaay mi ngi gën a am solo : mayal sa bopp nga ndànkal.',
  },
  {
    weekMax: 40,
    sizeFr: 'une pastèque',
    sizeWo: 'benn xaal',
    titleFr: 'Tu arrives au terme',
    titleWo: 'Jot nga ci sa àpp',
    textFr:
      'Ton bébé est prêt à te rencontrer, à son propre rythme. Prends soin de toi et entoure-toi des personnes qui te rassurent.',
    textWo: 'Sa doom pare na ngir gis la, ci ni mu ko soobe. Toppatool sa bopp te wërlu ak ñi lay dalal.',
  },
];

function getMilestoneForWeek(week: number): WeekMilestone {
  return WEEK_MILESTONES.find((m) => week <= m.weekMax) ?? WEEK_MILESTONES[WEEK_MILESTONES.length - 1];
}

function getTrimester(week: number): 1 | 2 | 3 {
  if (week <= 13) return 1;
  if (week <= 27) return 2;
  return 3;
}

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

function formatMonthYear(date: Date) {
  return new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(date);
}

const TRIMESTER_OVERVIEW = [
  {
    id: 1,
    label: 'Premier trimestre',
    labelWo: 'Ñetti weer yu jëkk yi',
    days: 'Semaines 1-13',
    daysWo: 'Ayubés 1-13',
    icon: 'sunrise' as const,
    color: '#D4AF37',
    desc: 'La formation des organes principaux. Fatigue et nausées sont fréquentes : sois douce avec toi-même.',
    descWo: 'Cér yu mag yi dañuy sosu. Sonn ak xel mu gaxx bari nañu : lewetal sa bopp.',
  },
  {
    id: 2,
    label: 'Deuxième trimestre',
    labelWo: 'Ñetti weer yu ñaareel yi',
    days: 'Semaines 14-27',
    daysWo: 'Ayubés 14-27',
    icon: 'sun' as const,
    color: '#7A8C5A',
    desc: 'Souvent la période la plus confortable : plus d’énergie, premiers mouvements de bébé.',
    descWo: 'Lu ëpp jamono ju gën a neex la : gën a am doole, yëngu-yëngu yu jëkk yu sa doom.',
  },
  {
    id: 3,
    label: 'Troisième trimestre',
    labelWo: 'Ñetti weer yu mujj yi',
    days: 'Semaines 28-40',
    daysWo: 'Ayubés 28-40',
    icon: 'moon' as const,
    color: '#5C7C6B',
    desc: 'Le corps se prépare à l’accouchement. Repos, écoute de ton corps et derniers préparatifs.',
    descWo: 'Yaram bi mi ngi waajal wasin wi. Noflaay, déglul sa yaram te waajal li des.',
  },
];

type CalendarMonth = {
  id: number | 'naissance' | 'postpartum';
  labelFr: string;
  labelWo: string;
  icon: 'gift' | 'heart';
  itemsFr: string[];
  itemsWo: string[];
  detailFr: string;
  detailWo: string;
};

// Calendrier mois par mois inspiré des calendriers de grossesse classiques,
// adapté au contexte ouest-africain : consultations prénatales (CPN,
// terminologie courante en Afrique francophone) plutôt que les démarches
// administratives françaises (CPAM/CAF), en lien avec les checklists déjà
// présentes dans data/pregnancyChecklists.ts.
const PREGNANCY_CALENDAR: CalendarMonth[] = [
  {
    id: 1,
    labelFr: 'Mois 1',
    labelWo: 'Weer 1',
    icon: 'gift',
    itemsFr: [
      '1er rendez-vous de suivi de grossesse',
      "Démarrer l'acide folique si pas déjà commencé",
    ],
    itemsWo: [
      'Ndajeem bu jëkk ci toppatoo ëmb bi',
      "Tàmbali acide folique bu fekkee tàmbaliwoo ko",
    ],
    detailFr:
      "Ce premier rendez-vous confirme la grossesse et calcule ton terme prévu. La sage-femme ou le médecin vérifie tes antécédents médicaux, ta tension artérielle, ton poids, et prescrit un bilan sanguin initial (groupe sanguin, recherche d'anémie, VIH, syphilis, hépatite B). C'est aussi le moment de commencer l'acide folique si ce n'est pas déjà fait : il réduit fortement le risque de malformations du système nerveux du bébé. Ce rendez-vous n'est pas une formalité — il pose les bases de tout le suivi qui va suivre. La première échographie, réalisée entre 11 et 13 semaines, arrive un peu plus tard (voir Mois 3).",
    detailWo:
      "Ndajeem bu jëkk bii dafay wóoral ëmb bi te xayma bésub wasin bi. Fajkat bu jigéen bi (sage-femme) walla doktoor bi dafay seet sa jaar-jaari wér-gu-yaram, sa tansiyoŋ, sa diisaay, te bind ab bilaŋ deret bu jëkk (groupe sanguin, seet anémie, VIH, syphilis, hépatite B). Jamono la itam ngir tàmbali acide folique bu fekkee tàmbaliwoo ko : dafay wàññi bu baax li mën a yàq sosub siddit (système nerveux) bu doom ji. Ndajeem bii du dara rekk — moo tëral fondamaa toppatoo bi yépp. Échographie bu jëkk bi, ñu koy def diggante 11 ak 13 ayubés, dina ñëw ci kanam (xoolal Weer 3).",
  },
  {
    id: 2,
    labelFr: 'Mois 2',
    labelWo: 'Weer 2',
    icon: 'gift',
    itemsFr: [
      '2e consultation prénatale (CPN2)',
      'Vaccin antitétanique si nécessaire',
      'Bilan sanguin (groupe sanguin, VIH, syphilis, hépatite)',
    ],
    itemsWo: [
      'Ñaareelu seetu ëmb (CPN2)',
      'Pikiir u tetanos (antitétanique) bu soxlaa',
      'Bilaŋ deret (groupe sanguin, VIH, syphilis, hépatite)',
    ],
    detailFr:
      "Cette consultation vérifie que la grossesse évolue normalement : prise de poids, tension, présence de sucre ou de protéines dans les urines (signes précoces possibles de diabète gestationnel ou de pré-éclampsie). Le vaccin antitétanique protège la mère et le bébé du tétanos néonatal, un risque réel lors de l'accouchement si la mère n'est pas à jour — c'est un geste simple qui sauve des vies. Le bilan sanguin complet permet de dépister et traiter tôt une infection qui pourrait affecter la grossesse si elle passait inaperçue.",
    detailWo:
      "Seetu bii dafay wóoral ne ëmb bi mi ngi dox ni mu ware : diisaay, tansiyoŋ, sukar walla protéines ci saw (màndarga yu jëkk yu mën a wone diabète gestationnel walla pré-éclampsie). Pikiir u tetanos bi dafay aar yaay ji ak doom ji ci tétanos néonatal, loraange lu wóor ci wasin bu fekkee yaay ji jëlul pikiir yi — jëf ju yomb la ju muccal ay dund. Bilaŋ deret bu mat bi dafay may ñu gis te faj gaaw jàngoroy daan-daan (infection) bu mën a laal ëmb bi bu ñu ko gisul.",
  },
  {
    id: 3,
    labelFr: 'Mois 3',
    labelWo: 'Weer 3',
    icon: 'gift',
    itemsFr: [
      '3e consultation prénatale (CPN3)',
      '1ère échographie (11 à 13 semaines) : confirme le terme et le nombre de bébés',
      'Fin du premier trimestre : le risque de fausse couche diminue',
    ],
    itemsWo: [
      'Ñetteelu seetu ëmb (CPN3)',
      'Échographie bu jëkk (11 ba 13 ayubés) : dafay wóoral bésub wasin bi ak ñaata doom',
      'Mujjantal ñetti weer yu jëkk yi : li ëmb bi mën a yàqu wàññeeku na',
    ],
    detailFr:
      "La première échographie, réalisée entre 11 et 13 semaines, confirme le nombre de bébés, l'âge exact de la grossesse et permet un premier dépistage. À ce stade, le risque de fausse couche a par ailleurs fortement diminué, ce qui rassure beaucoup de femmes. La consultation prénatale poursuit la surveillance de routine : tension, poids, hauteur utérine, et souvent les premiers bruits du cœur du bébé au doppler — un moment souvent très émouvant. C'est aussi un bon moment pour poser toutes tes questions sur l'alimentation, le repos et les signes qui doivent alerter, pendant que le suivi est encore mensuel et que tu as du temps pour digérer les informations.",
    detailWo:
      "Échographie bu jëkk bi, ñu koy def diggante 11 ak 13 ayubés, dafay wóoral ñaata doom, at bu wóor bu ëmb bi te def seetu (dépistage) bu jëkk. Ci jamono jii, li ëmb bi mën a yàqu wàññeeku na lool, te loolu dafay dalal jigéen ñu bare. Seetu ëmb bi dafay wéy toppatoo bi ni mu daan : tansiyoŋ, diisaay, kawewaayu biir (hauteur utérine), te lu ëpp dinga dégg sa bopp xolu doom ji ci doppler — jamono ju yengal xol lool. Jamono ju baax la itam ngir laaj sa laaj yépp ci lekk, noflaay ak màndarga yi war a tax nga gaaw, ci jamono ji toppatoo bi di weer-weeru te am nga jamono ngir xalaat ci xibaar yi.",
  },
  {
    id: 4,
    labelFr: 'Mois 4',
    labelWo: 'Weer 4',
    icon: 'gift',
    itemsFr: [
      '4e consultation prénatale (CPN4)',
      'Suivi du poids et de la tension artérielle',
    ],
    itemsWo: [
      'Ñeenteelu seetu ëmb (CPN4)',
      'Toppatoo diisaay ak tansiyoŋ',
    ],
    detailFr:
      "Consultation de routine : la hauteur utérine et le rythme cardiaque fœtal confirment une croissance normale du bébé. La tension artérielle est surveillée de très près, car les premiers signes de pré-éclampsie (tension élevée, gonflements inhabituels) peuvent commencer à apparaître à partir de ce trimestre chez certaines femmes — les repérer tôt permet une prise en charge avant que la situation ne devienne dangereuse pour la mère ou le bébé.",
    detailWo:
      "Seetu bu ni mu daan : kawewaayu biir (hauteur utérine) ak dóoru xolu doom ji dañuy wóoral ne doom ji mi ngi mag ni mu ware. Tansiyoŋ bi dañu koy toppatoo bu jege lool, ndax màndarga yu jëkk yu pré-éclampsie (tansiyoŋ bu yéeg, newi yu doyadi) mën nañu tàmbali feeñ li dale ci ñetti weer yii ci yenn jigéen — gis leen gaaw dafay may ñu toppatoo balaa mbir mi di doon lu tooñ yaay ji walla doom ji.",
  },
  {
    id: 5,
    labelFr: 'Mois 5',
    labelWo: 'Weer 5',
    icon: 'gift',
    itemsFr: [
      'Échographie du 2e trimestre (autour de 22 semaines)',
      'Premiers mouvements du bébé souvent ressentis',
    ],
    itemsWo: [
      'Échographie u ñetti weer yu ñaareel yi (lu jege 22 ayubés)',
      'Yëngu-yëngu yu jëkk yu sa doom, lu ëpp dañu koy yëg',
    ],
    detailFr:
      "L'échographie du 2e trimestre (autour de 22 semaines) est l'une des plus importantes de toute la grossesse : elle vérifie la morphologie complète du bébé (cœur, cerveau, organes, membres), sa croissance, la position du placenta et la quantité de liquide amniotique. Elle permet de repérer précocement certaines anomalies qui, détectées tôt, peuvent parfois être suivies ou traitées. C'est aussi souvent le moment où l'on peut connaître le sexe du bébé, si tu le souhaites. Les premiers mouvements ressentis à ce stade sont un signe rassurant de bonne vitalité.",
    detailWo:
      "Échographie u ñetti weer yu ñaareel yi (lu jege 22 ayubés) benn la ci yi gën a am solo ci ëmb bi yépp : dafay seet melokaanu doom ji yépp (xol, yuur, cér yi, loxo ak tànk), ni muy mage, fu placenta bi nekk ak ndoxum biir (liquide amniotique) bi. Dafay may ñu gis gaaw yenn jafe-jafe yu, bu ñu leen gisee gaaw, ñu mën leen toppatoo walla faj. Jamono ji itam la ñu mën a xam ndax góor la walla jigéen, bu nga ko bëggee. Yëngu-yëngu yu jëkk yi ñu yëg ci jamono jii màndarga yu dalal xel lañu ci ne doom ji wér na.",
  },
  {
    id: 6,
    labelFr: 'Mois 6',
    labelWo: 'Weer 6',
    icon: 'gift',
    itemsFr: [
      'Consultation avec ta sage-femme ou ton gynécologue-obstétricien',
      'Test de dépistage du diabète gestationnel si recommandé',
    ],
    itemsWo: [
      'Seetu ak sa fajkat bu jigéen (sage-femme) walla sa doktoor bu ëmb ak wasin (gynécologue-obstétricien)',
      'Seetu diabète gestationnel bu ñu ko digalee',
    ],
    detailFr:
      "Le test de dépistage du diabète gestationnel est proposé à ce stade car le risque devient plus élevé au 3e trimestre. Un diabète gestationnel non dépisté peut entraîner un bébé anormalement gros à la naissance et des complications à l'accouchement (césarienne, difficultés lors de la sortie du bébé) — mais bien suivi et adapté par l'alimentation ou un traitement simple, il se gère très bien et n'empêche pas d'avoir une grossesse et un accouchement normaux.",
    detailWo:
      "Seetu diabète gestationnel bi dañu koy digale ci jamono jii ndax loraange li dafay gën a yokku ci ñetti weer yu mujj yi. Diabète gestationnel bu ñu seetul mën na tax doom ji réy lu bëre ci juddu gi te am jafe-jafe ci wasin wi (césarienne, jafe-jafe ci génnug doom ji) — waaye bu ñu ko toppatoo bu baax te jubbanti lekk walla jël garab bu yomb, ñu mën koo yor bu baax te du tere ëmb ak wasin bu dox ni mu ware.",
  },
  {
    id: 7,
    labelFr: 'Mois 7',
    labelWo: 'Weer 7',
    icon: 'gift',
    itemsFr: [
      'Consultation + échographie de contrôle',
      'Bon moment pour préparer ta valise de maternité (voir Checklists)',
    ],
    itemsWo: [
      'Seetu + échographie ngir wóoral',
      'Jamono ju baax ngir waajal sa saakub maternité (xoolal Checklists)',
    ],
    detailFr:
      "La consultation et l'échographie de contrôle vérifient la croissance du bébé, la quantité de liquide amniotique et la position du placenta. C'est un bon moment pour préparer ta valise de maternité (voir la checklist dédiée dans l'onglet Checklists) : mieux vaut l'avoir prête plusieurs semaines à l'avance, car le travail peut parfois commencer plus tôt que prévu. C'est aussi le moment de commencer à réfléchir à ton plan de naissance : tes souhaits, tes craintes, les personnes que tu veux à tes côtés.",
    detailWo:
      "Seetu bi ak échographie bi dañuy seet ni doom jiy mage, ndoxum biir (liquide amniotique) bi ak fu placenta bi nekk. Jamono ju baax la ngir waajal sa saakub maternité (xoolal checklist bi ci Checklists) : gën na nga waajal ko ay ayubés balaa, ndax wasin wi mën na tàmbali balaa jamono ji ñu xaaroon. Jamono la itam ngir tàmbali xalaat ci sa pexem wasin (plan de naissance) : sa bëgg-bëgg, sa ragal, ñi nga bëgg ci sa wet.",
  },
  {
    id: 8,
    labelFr: 'Mois 8',
    labelWo: 'Weer 8',
    icon: 'gift',
    itemsFr: [
      'Consultations plus rapprochées',
      'Discuter de ton plan de naissance avec ton équipe soignante',
    ],
    itemsWo: [
      'Seetu yu gën a jege',
      'Waxtaan ci sa pexem wasin (plan de naissance) ak say fajkat',
    ],
    detailFr:
      "Les consultations se rapprochent (souvent toutes les deux semaines) car le risque de complications augmente en fin de grossesse et nécessite une surveillance plus fine : tension, position du bébé, contractions éventuelles. C'est le moment de finaliser ton plan de naissance avec ta sage-femme ou ton gynécologue-obstétricien : qui t'accompagnera, où accoucher, tes souhaits pour l'accouchement (position, gestion de la douleur, présence d'un proche) — en discuter à l'avance évite bien des malentendus le jour J.",
    detailWo:
      "Seetu yi dañuy gën a jege (lu ëpp ñaari ayubés yu nekk) ndax loraange yi dañuy yokku ci mujjug ëmb bi te soxla na toppatoo bu gën a xóot : tansiyoŋ, ni doom ji tëdde, ay contractions bu amee. Jamono ji la ngir mottali sa pexem wasin ak sa fajkat bu jigéen (sage-femme) walla sa gynécologue-obstétricien : ku lay ànd, fan nga ciy wasin, li nga bëgg ci wasin wi (ni ngay tëdde, ni ñuy wàññi metit wi, teewaayu kenn ci say mbokk) — waxtaan ci ba noppi dafay moytu ay ñàkk-déggoo ci bés boobu.",
  },
  {
    id: 9,
    labelFr: 'Mois 9',
    labelWo: 'Weer 9',
    icon: 'gift',
    itemsFr: [
      'Dernière consultation avant l\'accouchement',
      'Repérer les signes du travail, prête à partir pour la maternité',
    ],
    itemsWo: [
      'Seetu bu mujj balaa wasin wi',
      'Xàmmee màndargay wasin, nekk pare ngir dem maternité',
    ],
    detailFr:
      "La dernière consultation avant l'accouchement vérifie la position du bébé, l'état du col si nécessaire, et confirme que tout est prêt. Apprends à reconnaître les signes du travail : contractions régulières et de plus en plus rapprochées et douloureuses, perte du bouchon muqueux, perte des eaux, ou saignement — et sache dans quels cas partir immédiatement pour la maternité plutôt que d'attendre. Garde le contact de ta sage-femme ou du service de maternité à portée de main.",
    detailWo:
      "Seetu bu mujj balaa wasin wi dafay seet ni doom ji tëdde, col bi bu soxlaa, te wóoral ne lépp pare na. Jàngal ni ngay xàmmee màndargay wasin : contractions yu sax yu gën di jege te gën di metti, génnug bouchon muqueux, toqu ndox (perte des eaux), walla deret — te xam kañ nga war a dem maternité ci saa si te bañ a xaar. Yoral nimerou sa fajkat bu jigéen (sage-femme) walla bu maternité bi ci sa wet.",
  },
  {
    id: 'naissance',
    labelFr: 'Naissance',
    labelWo: 'Juddu',
    icon: 'gift',
    itemsFr: [
      'Déclaration de naissance à faire dans les jours suivant l\'accouchement',
      'Premier examen du nouveau-né',
    ],
    itemsWo: [
      'Bind juddu gi ci état civil ci fan yi topp wasin wi',
      'Seetu bu jëkk bu liir bi',
    ],
    detailFr:
      "Dans les jours qui suivent la naissance, la déclaration de naissance doit être faite auprès de l'état civil pour que ton bébé ait une existence légale (acte de naissance, futur accès à l'école et aux soins) — ne la reporte pas, les démarches sont plus compliquées après le délai légal. Le nouveau-né bénéficie aussi d'un premier examen médical complet (poids, taille, réflexes, dépistages néonatals) avant la sortie de la maternité, pour s'assurer que tout va bien dès les premières heures de vie.",
    detailWo:
      "Ci fan yi topp juddu gi, war nañu bind juddu gi ci état civil ngir sa doom am kayitu juddu (acte de naissance, te ëllëg mën a dugg lekool ak faju) — bul ko yeexal, ndax yoon yi dañuy gën a jafe su jamono ji yoon tëral weesoo. Liir bi dina am itam seetu doktoor bu mat (diisaay, taxawaay, réflexes, seetu yu liir/dépistages néonatals) balaa ñuy génn maternité, ngir wóor ne lépp baax na li dale ci waxtu yu jëkk yi.",
  },
  {
    id: 'postpartum',
    labelFr: 'Post-accouchement',
    labelWo: 'Ginnaaw wasin',
    icon: 'heart',
    itemsFr: [
      'Visite post-natale 6 à 8 semaines après l\'accouchement',
      'Discuter de la contraception avec ta sage-femme',
    ],
    itemsWo: [
      'Seetu ginnaaw wasin 6 ba 8 ayubés ginnaaw wasin wi',
      'Waxtaan ci doxalinu fagaru ëmb (contraception) ak sa fajkat bu jigéen',
    ],
    detailFr:
      "La visite postnatale, 6 à 8 semaines après l'accouchement, vérifie ta récupération physique (cicatrisation, saignements, tonus du périnée) et ton état émotionnel (dépistage du baby blues ou d'une éventuelle dépression post-partum, qu'il ne faut jamais banaliser). C'est aussi le moment de discuter de la contraception adaptée à ta situation : la fertilité peut revenir avant le retour des règles, surtout si l'allaitement n'est pas exclusif, donc cette conversation ne doit pas être repoussée.",
    detailWo:
      "Seetu ginnaaw wasin, 6 ba 8 ayubés ginnaaw wasin wi, dafay seet ni sa yaram di wére (gaañu-gaañu yi di wér, deret, doole périnée) ak ni sa xel nekke (seet baby blues walla tiis bu xóot ginnaaw wasin/dépression post-partum, lu ñu warul mukk a yab). Jamono la itam ngir waxtaan ci doxalinu fagaru ëmb bu dëppoo ak sa nekkin : mën nga am ëmb balaa sa weer dellusi, rawatina bu fekkee nàmpal bi du nàmpal rekk, kon waxtaan bii warul yeex.",
  },
];

function getCurrentCalendarMonthId(week: number): CalendarMonth['id'] {
  const monthNumber = Math.min(9, Math.max(1, Math.ceil(week / (40 / 9))));
  return monthNumber;
}

export default function GrossesseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ view?: string }>();
  const { userProfile, updateUserProfile, pregnancyData, updatePregnancyData, language, discreteMode } = useApp();
  const wo = language === 'wo';

  const today = useMemo(() => {
    const next = new Date();
    next.setHours(0, 0, 0, 0);
    return next;
  }, []);

  const initialView: PregnancyView =
    params.view === 'journal' || params.view === 'checklists' ? params.view : 'grossesse';
  const [view, setView] = useState<PregnancyView>(initialView);

  useEffect(() => {
    if (params.view === 'journal' || params.view === 'checklists' || params.view === 'grossesse') {
      setView(params.view);
    }
  }, [params.view]);
  const [selectedDateKey, setSelectedDateKey] = useState(() => toDateKey(today));
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [showSymptomLogger, setShowSymptomLogger] = useState(false);
  const [showDueDateModal, setShowDueDateModal] = useState(false);
  const [dueDatePickerMonth, setDueDatePickerMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [dueDatePickerSelected, setDueDatePickerSelected] = useState<string | null>(null);
  const [activeChecklistId, setActiveChecklistId] = useState<ChecklistDef['id'] | null>(null);
  const [activeCalendarMonthId, setActiveCalendarMonthId] = useState<CalendarMonth['id'] | null>(null);
  const [showKickCounter, setShowKickCounter] = useState(false);
  const [showContractionTimer, setShowContractionTimer] = useState(false);
  const [showAlertSigns, setShowAlertSigns] = useState(false);
  const [weightInput, setWeightInput] = useState('');
  const [systolicInput, setSystolicInput] = useState('');
  const [diastolicInput, setDiastolicInput] = useState('');

  const dueDate = userProfile.pregnancyDueDate || pregnancyData.dueDate;
  const isConfigured = Boolean(dueDate);

  const daysRemaining = useMemo(() => {
    if (!dueDate) return null;
    const due = new Date(`${dueDate}T00:00:00`);
    return Math.ceil((due.getTime() - today.getTime()) / 86400000);
  }, [dueDate, today]);

  const currentWeek = useMemo(() => {
    if (daysRemaining === null) return null;
    const daysPregnant = TOTAL_PREGNANCY_DAYS - daysRemaining;
    return Math.min(42, Math.max(1, Math.floor(daysPregnant / 7) + 1));
  }, [daysRemaining]);

  const milestone = currentWeek !== null ? getMilestoneForWeek(currentWeek) : null;
  const trimester = currentWeek !== null ? getTrimester(currentWeek) : null;
  const trimesterInfo = trimester !== null ? TRIMESTER_OVERVIEW.find((t) => t.id === trimester) : null;
  const currentCalendarMonthId = currentWeek !== null ? getCurrentCalendarMonthId(currentWeek) : null;

  const dueDatePickerWeeks = useMemo(
    () => chunkIntoWeeks(getDaysForMonth(dueDatePickerMonth)),
    [dueDatePickerMonth],
  );

  const weekPills = useMemo(() => {
    const rows: { key: string; label: string; day: number }[] = [];
    const dayNames = wo ? ['Dib', 'Alt', 'Tal', 'Àll', 'Alx', 'Àjj', 'Gaa'] : ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000);
      rows.push({ key: toDateKey(d), day: d.getDate(), label: dayNames[d.getDay()] });
    }
    return rows;
  }, [today, wo]);

  const handleSelectJournalDate = (key: string) => {
    setSelectedDateKey(key);
    const existing = pregnancyData.dailyLogs?.[key];
    setSelectedMood(existing?.mood ?? null);
    setWeightInput(existing?.weightKg ? String(existing.weightKg) : '');
    setSystolicInput(existing?.bloodPressure ? String(existing.bloodPressure.systolic) : '');
    setDiastolicInput(existing?.bloodPressure ? String(existing.bloodPressure.diastolic) : '');
  };

  const saveVitals = () => {
    const weightKg = weightInput ? Number(weightInput.replace(',', '.')) : undefined;
    const systolic = systolicInput ? Number(systolicInput) : undefined;
    const diastolic = diastolicInput ? Number(diastolicInput) : undefined;
    const logs = { ...(pregnancyData.dailyLogs || {}) };
    logs[selectedDateKey] = {
      ...logs[selectedDateKey],
      weightKg: weightKg && Number.isFinite(weightKg) ? weightKg : undefined,
      bloodPressure:
        systolic && diastolic && Number.isFinite(systolic) && Number.isFinite(diastolic)
          ? { systolic, diastolic }
          : undefined,
    };
    updatePregnancyData({ dailyLogs: logs });
  };

  const saveKickSession = (session: { count: number; durationSec: number }) => {
    updatePregnancyData({
      kickSessions: [
        ...(pregnancyData.kickSessions || []),
        { id: `${Date.now()}`, date: selectedDateKey, startedAt: Date.now(), ...session },
      ],
    });
  };

  const addContraction = (entry: ContractionEntry) => {
    updatePregnancyData({ contractions: [...(pregnancyData.contractions || []), entry] });
  };

  useEffect(() => {
    const existing = pregnancyData.dailyLogs?.[selectedDateKey];
    const nextMood = selectedMood || undefined;
    if (existing?.mood === nextMood) {
      return;
    }
    if (nextMood === undefined && !existing) {
      return;
    }

    updatePregnancyData({
      dailyLogs: {
        ...(pregnancyData.dailyLogs || {}),
        [selectedDateKey]: {
          ...existing,
          mood: nextMood,
        },
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMood, selectedDateKey]);

  const onSymptomSave = (symptoms: SymptomEntry[], notes?: string) => {
    const logs = { ...(pregnancyData.dailyLogs || {}) };
    logs[selectedDateKey] = {
      ...logs[selectedDateKey],
      mood: selectedMood || undefined,
      symptoms,
      notes,
    };
    updatePregnancyData({ dailyLogs: logs });
    setShowSymptomLogger(false);
  };

  const openDueDateModal = () => {
    setDueDatePickerMonth(dueDate ? new Date(`${dueDate}T00:00:00`) : new Date(today.getFullYear(), today.getMonth(), 1));
    setDueDatePickerSelected(dueDate ?? null);
    setShowDueDateModal(true);
  };

  const saveDueDate = () => {
    if (!dueDatePickerSelected) return;
    updateUserProfile({ pregnancyStatus: 'pregnant', pregnancyDueDate: dueDatePickerSelected });
    updatePregnancyData({ dueDate: dueDatePickerSelected });
    setShowDueDateModal(false);
  };

  const toggleChecklistItem = (checklistId: string, itemId: string) => {
    const current = pregnancyData.checklists?.[checklistId] || [];
    const next = current.includes(itemId) ? current.filter((id) => id !== itemId) : [...current, itemId];
    updatePregnancyData({
      checklists: {
        ...(pregnancyData.checklists || {}),
        [checklistId]: next,
      },
    });
  };

  const activeChecklist = PREGNANCY_CHECKLISTS.find((def) => def.id === activeChecklistId) ?? null;
  const activeCalendarMonth = PREGNANCY_CALENDAR.find((m) => m.id === activeCalendarMonthId) ?? null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <ScreenHeader
            style={{ flex: 1 }}
            title={wo ? 'Wottu ëmb bi' : 'Ma grossesse'}
            subtitle={wo ? 'Sa yoon jëm ci doon yaay' : 'Ton chemin vers la maternité'}
          />
          <Pressable
            style={styles.settingsBtn}
            onPress={openDueDateModal}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Tëral bésub wasin bi' : 'Régler la date du terme'}
          >
            <Feather name="sliders" size={18} color={BASE.deepGreen} />
          </Pressable>
        </View>

        <View style={styles.segment}>
          {(['grossesse', 'journal', 'checklists'] as PregnancyView[]).map((v) => (
            <Pressable
              key={v}
              onPress={() => setView(v)}
              style={[styles.segmentBtn, view === v && styles.segmentBtnActive]}
            >
              <Text style={[styles.segmentText, view === v && styles.segmentTextActive]}>
                {v === 'grossesse' ? (wo ? 'Sama ëmb' : 'Ma grossesse') : v === 'journal' ? 'Journal' : wo ? 'Limi jëf (checklists)' : 'Checklists'}
              </Text>
            </Pressable>
          ))}
        </View>

        {view === 'grossesse' ? (
          <View style={{ gap: 14 }}>
            {isConfigured && currentWeek !== null ? (
              <View style={[styles.circleCard, discreteMode && styles.blurred]}>
                <CycleCircle
                  progress={Math.min(1, currentWeek / 40)}
                  ringColor={trimesterInfo?.color ?? BASE.terracotta}
                  eyebrow={wo ? 'AYUBÉS' : 'SEMAINE'}
                  value={String(currentWeek)}
                  subtitle={trimesterInfo ? (wo ? trimesterInfo.labelWo : trimesterInfo.label) : undefined}
                  footerNote={
                    daysRemaining !== null
                      ? daysRemaining >= 0
                        ? wo
                          ? `Des na ${daysRemaining} fan balaa bésub wasin bi ñu xaar (${dueDate})`
                          : `Il reste ${daysRemaining} jours avant le terme prévu (${dueDate})`
                        : wo
                          ? 'Jot nga bésub wasin bi ñu xaaroon. Sa doom mën na ñëw saa su nekk.'
                          : 'Tu as atteint le terme prévu. Ton bébé peut arriver à tout moment.'
                      : undefined
                  }
                  editLabel={wo ? 'Soppi' : 'Modifier'}
                  onPressEdit={openDueDateModal}
                />
              </View>
            ) : (
              <View style={[styles.promptCard, discreteMode && styles.blurred]}>
                <View style={styles.promptIconWrap}>
                  <Feather name="calendar" size={20} color={BASE.copper} />
                </View>
                <View style={styles.promptTextWrap}>
                  <Text style={styles.promptTitle}>
                    {wo ? 'Tëral sa toppatoo ëmb' : 'Configure ton suivi de grossesse'}
                  </Text>
                  <Text style={styles.promptDesc}>
                    {wo
                      ? 'Joxe bésub wasin bi ñu xaar ngir toppatoo bu dëppoo ak yaw, ayubés ak ayubés.'
                      : 'Indique la date prévue de ton terme pour un suivi personnalisé, semaine après semaine.'}
                  </Text>
                </View>
                <Pressable style={styles.promptButton} onPress={openDueDateModal}>
                  <Text style={styles.promptButtonText}>{wo ? 'Tànnal' : 'Choisir'}</Text>
                </Pressable>
              </View>
            )}

            {isConfigured && milestone ? (
              <View style={[styles.card, discreteMode && styles.blurred]}>
                <Text style={styles.cardTitle}>
                  {wo
                    ? `Sa doom léegi mi ngi tollu ni ${milestone.sizeWo}`
                    : `Ton bébé en ce moment : la taille ${milestone.sizeFr}`}
                </Text>
                <Text style={styles.milestoneSubtitle}>{wo ? milestone.titleWo : milestone.titleFr}</Text>
                <Text style={styles.milestoneText}>{wo ? milestone.textWo : milestone.textFr}</Text>
                {trimester ? (
                  <View style={styles.trimesterBadge}>
                    <Text style={styles.trimesterBadgeText}>
                      {wo ? `Ñetti weer yu ${trimester}` : `${trimester}${trimester === 1 ? 'er' : 'ème'} trimestre`}
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}

            <Pressable style={styles.journalShortcut} onPress={() => setView('journal')}>
              <View style={styles.journalShortcutIconWrap}>
                <Feather name="edit-3" size={18} color={BASE.deepGreen} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.journalShortcutTitle}>{wo ? 'Bind ci sama téere-bés' : 'Écrire dans mon journal'}</Text>
                <Text style={styles.journalShortcutDesc}>
                  {wo ? 'Sa nekkin ak màndarga yu tey' : "Humeur et symptômes du jour"}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={`${BASE.cocoa}55`} />
            </Pressable>

            {isConfigured ? (
              <View style={styles.toolsRow}>
                <Pressable style={styles.toolCard} onPress={() => setShowKickCounter(true)}>
                  <View style={styles.journalShortcutIconWrap}>
                    <Feather name="activity" size={18} color={BASE.deepGreen} />
                  </View>
                  <Text style={styles.toolCardTitle}>{wo ? 'Yëngu-yëngu' : 'Mouvements'}</Text>
                  <Text style={styles.toolCardDesc}>{wo ? 'Lim' : 'Compteur'}</Text>
                </Pressable>
                <Pressable style={styles.toolCard} onPress={() => setShowContractionTimer(true)}>
                  <View style={styles.journalShortcutIconWrap}>
                    <Feather name="clock" size={18} color={BASE.deepGreen} />
                  </View>
                  <Text style={styles.toolCardTitle}>{wo ? 'Contractions' : 'Contractions'}</Text>
                  <Text style={styles.toolCardDesc}>{wo ? 'Waxtu' : 'Minuteur'}</Text>
                </Pressable>
              </View>
            ) : null}

            <Pressable style={[styles.journalShortcut, styles.alertShortcut]} onPress={() => setShowAlertSigns(true)}>
              <View style={[styles.journalShortcutIconWrap, styles.alertIconWrap]}>
                <Feather name="alert-triangle" size={18} color="#B23A2E" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.journalShortcutTitle}>
                  {wo ? 'Kañ laa war a dem maternité' : 'Quand aller à la maternité'}
                </Text>
                <Text style={styles.journalShortcutDesc}>
                  {wo ? 'Màndarga yi war a tax nga gaaw' : 'Les signes qui doivent alerter'}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={`${BASE.cocoa}55`} />
            </Pressable>

            <View style={{ gap: 10 }}>
              <Text style={styles.sectionHeading}>{wo ? 'Ñetti xaaj yu ëmb bi' : 'Les trois trimestres'}</Text>
              <HorizontalScroll itemMinWidth={230} gap={12}>
                {TRIMESTER_OVERVIEW.map((t) => (
                  <View key={t.id} style={[styles.phaseCard, trimester === t.id && styles.phaseCardActive]}>
                    <View style={[styles.phaseIconWrap, { backgroundColor: `${t.color}18` }]}>
                      <Feather name={t.icon} size={20} color={t.color} />
                    </View>
                    <Text style={styles.phaseTitle}>{wo ? t.labelWo : t.label}</Text>
                    <Text style={styles.phaseDays}>{wo ? t.daysWo : t.days}</Text>
                    <Text style={styles.phaseDesc}>{wo ? t.descWo : t.desc}</Text>
                  </View>
                ))}
              </HorizontalScroll>
            </View>

            <View style={{ gap: 10 }}>
              <Text style={styles.sectionHeading}>{wo ? 'Arminaatu ëmb' : 'Calendrier de Grossesse'}</Text>
              <HorizontalScroll itemMinWidth={190} gap={10}>
                {PREGNANCY_CALENDAR.map((m) => {
                  const isActive = currentCalendarMonthId === m.id;
                  return (
                    <Pressable
                      key={m.id}
                      onPress={() => setActiveCalendarMonthId(m.id)}
                      style={[styles.calendarMonthCard, isActive && styles.calendarMonthCardActive]}
                    >
                      <View style={[styles.calendarMonthIconWrap, isActive && styles.calendarMonthIconWrapActive]}>
                        {typeof m.id === 'number' ? (
                          <Text style={[styles.calendarMonthNumber, isActive && styles.calendarMonthNumberActive]}>{m.id}</Text>
                        ) : (
                          <Feather name={m.icon} size={16} color={isActive ? '#fff' : BASE.copper} />
                        )}
                      </View>
                      <Text style={styles.calendarMonthLabel}>{wo ? m.labelWo : m.labelFr}</Text>
                      <View style={{ gap: 4 }}>
                        {(wo ? m.itemsWo : m.itemsFr).map((item, idx) => (
                          <View key={idx} style={styles.calendarMonthBulletRow}>
                            <View style={styles.calendarMonthBulletDot} />
                            <Text style={styles.calendarMonthBulletText}>{item}</Text>
                          </View>
                        ))}
                      </View>
                      <View style={styles.calendarMonthMoreRow}>
                        <Text style={styles.calendarMonthMoreText}>{wo ? 'Gën a xam' : 'En savoir plus'}</Text>
                        <Feather name="chevron-right" size={14} color={BASE.copper} />
                      </View>
                    </Pressable>
                  );
                })}
              </HorizontalScroll>
            </View>
          </View>
        ) : null}

        {view === 'journal' ? (
          <View style={[styles.card, discreteMode && styles.blurred]}>
            <Text style={styles.cardTitle}>{wo ? 'Téere-bésu tey' : 'Journal du jour'}</Text>

            <View style={styles.journalDayRow}>
              {weekPills.map((d) => {
                const isSelected = d.key === selectedDateKey;
                const hasLog = Boolean(pregnancyData.dailyLogs?.[d.key]);
                return (
                  <Pressable
                    key={d.key}
                    onPress={() => handleSelectJournalDate(d.key)}
                    style={[styles.journalDayCell, isSelected && styles.journalDayCellActive]}
                  >
                    <Text style={[styles.journalDayLabel, isSelected && styles.journalDayLabelActive]}>{d.label}</Text>
                    <Text style={[styles.journalDayNum, isSelected && styles.journalDayNumActive]}>{d.day}</Text>
                    {hasLog ? <View style={[styles.journalDayDot, isSelected && styles.journalDayDotActive]} /> : null}
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.dateLabel}>{selectedDateKey}</Text>

            <Text style={styles.sectionTitle}>{wo ? 'Sa nekkin' : 'Humeur'}</Text>
            <View style={styles.moodRow}>
              {MOODS.map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => setSelectedMood(m.id)}
                  style={[styles.moodBtn, selectedMood === m.id && { borderColor: m.color, backgroundColor: `${m.color}22` }]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: selectedMood === m.id }}
                >
                  <Feather name={m.icon as never} size={16} color={selectedMood === m.id ? m.color : BASE.cocoa} />
                  <Text style={[styles.moodText, selectedMood === m.id && { color: m.color }]}>{wo ? m.labelWo : m.label}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionTitle}>{wo ? 'Diisaay ak tansiyoŋ' : 'Poids & tension'}</Text>
            <View style={styles.vitalsRow}>
              <View style={styles.vitalsField}>
                <Text style={styles.vitalsLabel}>{wo ? 'Diisaay (kg)' : 'Poids (kg)'}</Text>
                <TextInput
                  style={styles.vitalsInput}
                  value={weightInput}
                  onChangeText={setWeightInput}
                  onBlur={saveVitals}
                  keyboardType="decimal-pad"
                  placeholder="—"
                  placeholderTextColor={`${BASE.cocoa}55`}
                />
              </View>
              <View style={styles.vitalsField}>
                <Text style={styles.vitalsLabel}>{wo ? 'Tansiyoŋ (mmHg)' : 'Tension (mmHg)'}</Text>
                <View style={styles.vitalsTensionRow}>
                  <TextInput
                    style={[styles.vitalsInput, { flex: 1 }]}
                    value={systolicInput}
                    onChangeText={setSystolicInput}
                    onBlur={saveVitals}
                    keyboardType="number-pad"
                    placeholder="12"
                    placeholderTextColor={`${BASE.cocoa}55`}
                  />
                  <Text style={styles.vitalsTensionSep}>/</Text>
                  <TextInput
                    style={[styles.vitalsInput, { flex: 1 }]}
                    value={diastolicInput}
                    onChangeText={setDiastolicInput}
                    onBlur={saveVitals}
                    keyboardType="number-pad"
                    placeholder="8"
                    placeholderTextColor={`${BASE.cocoa}55`}
                  />
                </View>
              </View>
            </View>
            {Number(systolicInput) >= 140 || Number(diastolicInput) >= 90 ? (
              <View style={styles.warningBox}>
                <Feather name="alert-triangle" size={16} color={BASE.copper} />
                <Text style={styles.warningBoxText}>
                  {wo
                    ? 'Tansiyoŋ bii dafa yéeg. Gën na nga wax ko sa fajkat ci saa si.'
                    : "Cette tension est élevée. Mieux vaut en parler rapidement à ton soignant."}
                </Text>
              </View>
            ) : null}

            <Pressable style={styles.primaryBtn} onPress={() => setShowSymptomLogger(true)}>
              <Feather name="check" size={16} color="#fff" />
              <Text style={styles.primaryText}>{wo ? 'Bind sama màndarga' : 'Noter mes symptômes'}</Text>
            </Pressable>
          </View>
        ) : null}

        {view === 'checklists' ? (
          <View style={{ gap: 12 }}>
            {PREGNANCY_CHECKLISTS.map((def) => {
              const total = countChecklistItems(def);
              const checked = (pregnancyData.checklists?.[def.id] || []).length;
              return (
                <Pressable
                  key={def.id}
                  style={[styles.card, discreteMode && styles.blurred]}
                  onPress={() => setActiveChecklistId(def.id)}
                >
                  <View style={styles.checklistCardRow}>
                    <View style={styles.checklistIconWrap}>
                      <Feather name={def.icon as never} size={20} color={BASE.copper} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>{wo ? def.titleWo : def.titleFr}</Text>
                      <Text style={styles.checklistSubtitle}>{wo ? def.subtitleWo : def.subtitleFr}</Text>
                    </View>
                    <Feather name="chevron-right" size={18} color={`${BASE.cocoa}55`} />
                  </View>
                  <View style={styles.checklistProgressTrack}>
                    <View
                      style={[
                        styles.checklistProgressFill,
                        { width: total > 0 ? `${Math.round((checked / total) * 100)}%` : '0%' },
                      ]}
                    />
                  </View>
                  <Text style={styles.checklistProgressLabel}>
                    {wo ? `${checked}/${total} def nañu` : `${checked}/${total} complétés`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </ScrollView>

      <Modal visible={showSymptomLogger} transparent animationType="slide" onRequestClose={() => setShowSymptomLogger(false)}>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <SymptomLogger
              date={selectedDateKey}
              onSave={onSymptomSave}
              onCancel={() => setShowSymptomLogger(false)}
              existingSymptoms={pregnancyData.dailyLogs?.[selectedDateKey]?.symptoms || []}
              existingNotes={pregnancyData.dailyLogs?.[selectedDateKey]?.notes}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={showKickCounter} transparent animationType="slide" onRequestClose={() => setShowKickCounter(false)}>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <KickCounter wo={wo} onSave={saveKickSession} onClose={() => setShowKickCounter(false)} />
          </View>
        </View>
      </Modal>

      <Modal
        visible={showContractionTimer}
        transparent
        animationType="slide"
        onRequestClose={() => setShowContractionTimer(false)}
      >
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <ContractionTimer
              wo={wo}
              recent={pregnancyData.contractions || []}
              onAdd={addContraction}
              onClose={() => setShowContractionTimer(false)}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={showAlertSigns} transparent animationType="slide" onRequestClose={() => setShowAlertSigns(false)}>
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, styles.alertModalCard]}>
            <View style={styles.alertHeader}>
              <Text style={styles.cardTitle}>{wo ? 'Kañ laa war a dem maternité' : 'Quand aller à la maternité'}</Text>
              <Pressable onPress={() => setShowAlertSigns(false)} accessibilityRole="button" accessibilityLabel={wo ? 'Tëj' : 'Fermer'}>
                <Feather name="x" size={20} color={BASE.cocoa} />
              </Pressable>
            </View>
            <Text style={styles.milestoneText}>
              {wo
                ? 'Bu nga gisee benn ci màndarga yii, woowal sa fajkat bu jigéen (sage-femme) walla dem maternité te bañ a xaar :'
                : 'Si tu remarques un de ces signes, contacte ta sage-femme ou rends-toi à la maternité sans attendre :'}
            </Text>
            <View style={{ gap: 10 }}>
              {(wo
                ? [
                    'Deret bu bare buy génn',
                    'Toqu ndox (ndox buy sotti)',
                    'Metit bu tar te sax ci biir',
                    'Yëngu-yëngu doom ji wàññeeku nañu lool walla amatul',
                    'Metitu bopp bu tar, gis gu lëndëm',
                    'Tàngoor bu kawe',
                    'Newi bu gaaw ci kanam walla ci loxo',
                    'Contractions yu sax balaa 37 ayubés',
                  ]
                : [
                    'Saignements abondants',
                    "Perte des eaux (liquide qui s'écoule)",
                    'Douleurs abdominales intenses et continues',
                    'Mouvements du bébé nettement diminués ou absents',
                    'Maux de tête violents, troubles de la vision',
                    'Fièvre élevée',
                    'Gonflement soudain du visage ou des mains',
                    'Contractions régulières avant 37 semaines',
                  ]
              ).map((item) => (
                <View key={item} style={styles.alertItemRow}>
                  <View style={styles.alertBullet} />
                  <Text style={styles.alertItemText}>{item}</Text>
                </View>
              ))}
            </View>
            <Pressable
              style={styles.primaryBtn}
              onPress={() => {
                setShowAlertSigns(false);
                router.push('/urgence' as never);
              }}
            >
              <Feather name="phone" size={16} color="#fff" />
              <Text style={styles.primaryText}>{wo ? "Xool nimeroy jamp" : "Voir les numéros d'urgence"}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={showDueDateModal} transparent animationType="fade" onRequestClose={() => setShowDueDateModal(false)}>
        <View style={styles.modalBg}>
          <View style={styles.periodCard}>
            <Text style={styles.cardTitle}>{wo ? 'Bésub wasin bi ñu xaar' : 'Date prévue du terme'}</Text>
            <View style={styles.monthPickerHeader}>
              <Pressable
                style={styles.monthNavBtn}
                onPress={() => setDueDatePickerMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Weer wi weesu' : 'Mois précédent'}
              >
                <Feather name="chevron-left" size={18} color={BASE.deepGreen} />
              </Pressable>
              <Text style={styles.monthPickerTitle}>{formatMonthYear(dueDatePickerMonth)}</Text>
              <Pressable
                style={styles.monthNavBtn}
                onPress={() => setDueDatePickerMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Weer wi ci topp' : 'Mois suivant'}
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
              {dueDatePickerWeeks.map((week, weekIndex) => (
                <View key={`week-${weekIndex}`} style={styles.periodWeekDataRow}>
                  {week.map((day, dayIndex) => {
                    if (!day) {
                      return <View key={`empty-${weekIndex}-${dayIndex}`} style={styles.periodEmptyCell} />;
                    }

                    const key = toDateKey(day);
                    const isSelected = key === dueDatePickerSelected;

                    return (
                      <Pressable
                        key={key}
                        style={[styles.periodDayCell, isSelected && styles.periodDayCellSelected]}
                        onPress={() => setDueDatePickerSelected(key)}
                      >
                        <Text style={[styles.periodDayText, isSelected && styles.periodDayTextSelected]}>{day.getDate()}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
            <Text style={styles.dateLabel}>{dueDatePickerSelected ?? (wo ? 'Tànnal ab bés' : 'Choisis une date')}</Text>
            <Pressable style={styles.primaryBtn} onPress={saveDueDate}>
              <Text style={styles.primaryText}>{wo ? 'Denc bés bii' : 'Enregistrer cette date'}</Text>
            </Pressable>
            <Pressable style={styles.ghostBtn} onPress={() => setShowDueDateModal(false)}>
              <Text style={styles.ghostText}>{wo ? 'Neenal' : 'Annuler'}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={Boolean(activeChecklist)}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveChecklistId(null)}
      >
        <View style={styles.modalBg}>
          <View style={styles.checklistModalCard}>
            <View style={styles.checklistModalHeader}>
              <Text style={styles.cardTitle}>{activeChecklist ? (wo ? activeChecklist.titleWo : activeChecklist.titleFr) : ''}</Text>
              <Pressable
                onPress={() => setActiveChecklistId(null)}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Tëj' : 'Fermer'}
              >
                <Feather name="x" size={20} color={BASE.cocoa} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
              {activeChecklist?.groups.map((group) => (
                <View key={group.id} style={{ marginBottom: 16 }}>
                  <Text style={styles.checklistGroupTitle}>{wo ? group.titleWo : group.titleFr}</Text>
                  <View style={{ gap: 8 }}>
                    {group.items.map((item) => {
                      const isChecked = (pregnancyData.checklists?.[activeChecklist.id] || []).includes(item.id);
                      return (
                        <Pressable
                          key={item.id}
                          style={styles.checklistItemRow}
                          onPress={() => toggleChecklistItem(activeChecklist.id, item.id)}
                        >
                          <Feather
                            name={isChecked ? 'check-square' : 'square'}
                            size={18}
                            color={isChecked ? BASE.deepGreen : `${BASE.cocoa}55`}
                          />
                          <Text style={[styles.checklistItemText, isChecked && styles.checklistItemTextChecked]}>
                            {wo ? item.wo : item.fr}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={Boolean(activeCalendarMonth)}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveCalendarMonthId(null)}
      >
        <View style={styles.modalBg}>
          <View style={styles.calendarDetailCard}>
            <View style={styles.calendarDetailHeader}>
              <Text style={styles.cardTitle}>
                {activeCalendarMonth ? (wo ? activeCalendarMonth.labelWo : activeCalendarMonth.labelFr) : ''}
              </Text>
              <Pressable
                onPress={() => setActiveCalendarMonthId(null)}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Tëj' : 'Fermer'}
              >
                <Feather name="x" size={20} color={BASE.cocoa} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
              <Text style={styles.calendarDetailSubheading}>{wo ? 'Li ñu waajal' : 'Ce qui est prévu'}</Text>
              <View style={{ gap: 6 }}>
                {(wo ? activeCalendarMonth?.itemsWo : activeCalendarMonth?.itemsFr)?.map((item, idx) => (
                  <View key={idx} style={styles.calendarMonthBulletRow}>
                    <View style={styles.calendarMonthBulletDot} />
                    <Text style={[styles.calendarMonthBulletText, { fontSize: 13, lineHeight: 19 }]}>{item}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.calendarDetailSubheading}>{wo ? 'Lu tax mu am solo' : 'Pourquoi c\'est important'}</Text>
              <Text style={styles.calendarDetailText}>
                {activeCalendarMonth ? (wo ? activeCalendarMonth.detailWo : activeCalendarMonth.detailFr) : ''}
              </Text>
            </ScrollView>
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
  milestoneSubtitle: { fontSize: 14, fontWeight: '700', color: BASE.copper },
  milestoneText: { fontSize: 13, lineHeight: 20, color: `${BASE.cocoa}CC` },
  trimesterBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: `${BASE.deepGreen}12`,
  },
  trimesterBadgeText: { fontSize: 11, fontWeight: '700', color: BASE.deepGreen, textTransform: 'uppercase', letterSpacing: 0.6 },
  dateLabel: { fontSize: 12, color: `${BASE.cocoa}99` },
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
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: { width: '100%', maxHeight: '90%' },
  checklistCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checklistIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${BASE.copper}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checklistSubtitle: {
    fontSize: 12,
    color: `${BASE.cocoa}88`,
    marginTop: 2,
    lineHeight: 17,
  },
  checklistProgressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: `${BASE.cocoa}12`,
    marginTop: 12,
    overflow: 'hidden',
  },
  checklistProgressFill: {
    height: 6,
    borderRadius: 3,
    backgroundColor: BASE.deepGreen,
  },
  checklistProgressLabel: {
    fontSize: 11,
    color: `${BASE.cocoa}88`,
    marginTop: 6,
    fontWeight: '600',
  },
  checklistModalCard: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
  },
  checklistModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  checklistGroupTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: BASE.copper,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  checklistItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  checklistItemText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: BASE.cocoa,
  },
  checklistItemTextChecked: {
    color: `${BASE.cocoa}66`,
    textDecorationLine: 'line-through',
  },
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
  periodDayText: {
    color: BASE.cocoa,
    fontSize: 13,
    fontWeight: '600',
  },
  periodDayTextSelected: {
    color: '#fff',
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
    backgroundColor: BASE.deepGreen,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  promptButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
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
  phaseCardActive: {
    borderColor: BASE.copper,
    borderWidth: 1.5,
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
  journalShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: `${BASE.cocoa}10`,
    padding: 14,
  },
  journalShortcutIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: `${BASE.deepGreen}12`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  journalShortcutTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  journalShortcutDesc: {
    fontSize: 12,
    color: `${BASE.cocoa}88`,
    marginTop: 2,
  },
  toolsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  toolCard: {
    flex: 1,
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: `${BASE.cocoa}10`,
    padding: 14,
  },
  toolCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  toolCardDesc: {
    fontSize: 12,
    color: `${BASE.cocoa}88`,
  },
  alertShortcut: {
    borderColor: 'rgba(178,58,46,0.18)',
    backgroundColor: 'rgba(178,58,46,0.05)',
  },
  alertIconWrap: {
    backgroundColor: 'rgba(178,58,46,0.12)',
  },
  vitalsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  vitalsField: {
    flex: 1,
    gap: 6,
  },
  vitalsLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: `${BASE.cocoa}99`,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  vitalsInput: {
    borderWidth: 1,
    borderColor: `${BASE.cocoa}20`,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    fontWeight: '600',
    color: BASE.deepGreen,
    backgroundColor: '#fff',
  },
  vitalsTensionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  vitalsTensionSep: {
    fontSize: 15,
    fontWeight: '700',
    color: `${BASE.cocoa}66`,
  },
  warningBox: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    backgroundColor: `${BASE.copper}18`,
    borderRadius: 14,
    padding: 12,
  },
  warningBoxText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: BASE.cocoa,
  },
  alertModalCard: {
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 20,
    gap: 14,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  alertItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  alertBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#B23A2E',
    marginTop: 6,
  },
  alertItemText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 20,
    color: BASE.cocoa,
  },
  calendarMonthCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: `${BASE.cocoa}10`,
    padding: 12,
    gap: 8,
  },
  calendarMonthCardActive: {
    borderColor: BASE.copper,
    borderWidth: 1.5,
    backgroundColor: '#FBF3E8',
  },
  calendarMonthIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: `${BASE.copper}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarMonthIconWrapActive: {
    backgroundColor: BASE.copper,
  },
  calendarMonthNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: BASE.copper,
  },
  calendarMonthNumberActive: {
    color: '#fff',
  },
  calendarMonthLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  calendarMonthBulletRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'flex-start',
  },
  calendarMonthBulletDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: BASE.copper,
    marginTop: 6,
  },
  calendarMonthBulletText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: `${BASE.cocoa}99`,
  },
  calendarMonthMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  calendarMonthMoreText: {
    fontSize: 11,
    fontWeight: '700',
    color: BASE.copper,
  },
  calendarDetailCard: {
    width: '100%',
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
  },
  calendarDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  calendarDetailText: {
    fontSize: 14,
    lineHeight: 21,
    color: `${BASE.cocoa}CC`,
  },
  calendarDetailSubheading: {
    fontSize: 12,
    fontWeight: '700',
    color: BASE.copper,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 14,
    marginBottom: 8,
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
