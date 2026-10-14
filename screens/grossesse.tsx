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
import { Fonts } from '../constants/theme';
import type { ContractionEntry, SymptomEntry } from '../context/appcontext';
import { useApp } from '../context/appcontext';
import { countChecklistItems, PREGNANCY_CHECKLISTS, type ChecklistDef } from '../data/pregnancyChecklists';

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
  { id: 'joyful', label: 'Joyeuse', labelWo: 'Neex', icon: 'sun', color: BASE.gold },
  { id: 'calm', label: 'Calme', labelWo: 'Dal', icon: 'moon', color: BASE.deepGreen },
  { id: 'neutral', label: 'Neutre', labelWo: 'Normal', icon: 'minus-circle', color: BASE.copper },
  { id: 'difficult', label: 'Difficile', labelWo: 'Metti', icon: 'frown', color: BASE.terracotta },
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
    sizeWo: 'benn dugub',
    titleFr: 'Les tout premiers battements',
    titleWo: 'Xol bi dafa tàmbali dogu',
    textFr:
      'Le cœur de ton bébé commence tout juste à battre. Certaines ne ressentent encore rien, d’autres sont déjà très fatiguées : chaque grossesse a son propre rythme.',
    textWo:
      'Xolu sa doom dafa tàmbali dogu. Yenn du yëg dara, yenn dañuy yëg tuuru: gatt gu nekk am na sa aw yoon.',
  },
  {
    weekMax: 10,
    sizeFr: 'une arachide',
    sizeWo: 'benn arachide',
    titleFr: 'Les organes se mettent en place',
    titleWo: 'Xeetu yaram yi dañuy sos',
    textFr:
      'Les organes principaux de bébé se forment. Les nausées sont fréquentes à ce stade : sois douce avec toi-même, ça ne dure pas toujours.',
    textWo: 'Xeetu yaram yu am solo yi dañuy sos. Xel mu daw ci suuf mës na am, jàppale sa bopp ci lu néew.',
  },
  {
    weekMax: 13,
    sizeFr: 'un ditakh',
    sizeWo: 'benn ditakh',
    titleFr: 'Fin du premier trimestre',
    titleWo: 'Mujj bu njëkk trimestre bi',
    textFr:
      'Le risque de fausse couche diminue nettement à partir de maintenant. Beaucoup de femmes trouvent cette étape rassurante.',
    textWo: 'Njàng bu ñàkk doom dafay wàññi léegi. Ñu bare dañuy yëg xel mu dal ci etap bii.',
  },
  {
    weekMax: 17,
    sizeFr: 'un avocat',
    sizeWo: 'benn avocat',
    titleFr: 'Le deuxième trimestre commence',
    titleWo: 'Ñaareelu trimestre bi tàmbali',
    textFr: 'Beaucoup ressentent un regain d’énergie et moins de nausées à ce stade. Profite de ce moment plus léger.',
    textWo: 'Ñu bare dañuy yëg doole bu bees ak néew xel mu daw. Bàyyi sa bopp ci waxtu wu woyof wii.',
  },
  {
    weekMax: 21,
    sizeFr: 'une banane',
    sizeWo: 'benn banaana',
    titleFr: 'Les premiers mouvements',
    titleWo: 'Jëkk yëngu-yëngu yi',
    textFr:
      'Tu pourrais commencer à sentir les premiers mouvements de ton bébé, comme de petits papillons. Un moment souvent très ému.',
    textWo: 'Mën nga tàmbali yëg jëkk yëngu-yëngu yu sa doom, ni ay xel yu néew. Waxtu wu bari xew a soppeeku xol.',
  },
  {
    weekMax: 27,
    sizeFr: 'une aubergine',
    sizeWo: 'benn aubergine',
    titleFr: 'Bébé t’entend déjà',
    titleWo: 'Sa doom dafay dégg la',
    textFr:
      'L’audition de bébé se développe. C’est le moment idéal pour lui parler, chanter, et le laisser reconnaître ta voix.',
    textWo: 'Dégg gu sa doom dafay yokku. Waxtu bu baax ngir wax ak moom, woy, te bàyyi mu xàm sa baat.',
  },
  {
    weekMax: 31,
    sizeFr: 'une noix de coco',
    sizeWo: 'benn kokoo',
    titleFr: 'Le troisième trimestre commence',
    titleWo: 'Ñetteelu trimestre bi tàmbali',
    textFr:
      'Ton corps commence doucement à se préparer à l’accouchement. La fatigue peut revenir, écoute ce dont tu as besoin.',
    textWo: 'Sa yaram dafay waajal ndànk-ndànk ci sori. Sonn si mën na dellusi, dégluko sa soxla.',
  },
  {
    weekMax: 36,
    sizeFr: 'un ananas',
    sizeWo: 'benn ananas',
    titleFr: 'Bébé grandit encore',
    titleWo: 'Sa doom dafay gën a mag',
    textFr:
      'Bébé prend du poids chaque semaine qui passe. Le repos devient de plus en plus important, autorise-toi à ralentir.',
    textWo: 'Sa doom dafay yokku diir ci semaine bu nekk. Noflaay dafa gën a am solo, may sa bopp ngir ralentiwaale.',
  },
  {
    weekMax: 40,
    sizeFr: 'une pastèque',
    sizeWo: 'benn xàll',
    titleFr: 'Tu arrives au terme',
    titleWo: 'Yaw nga egg ci bés bu muñ',
    textFr:
      'Ton bébé est prêt à te rencontrer, à son propre rythme. Prends soin de toi et entoure-toi des personnes qui te rassurent.',
    textWo: 'Sa doom dafa waajal wat sa kanam, ci sa aw yoon. Topp sa boppam te bokk ak ñi la dëgëral.',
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
    labelWo: 'Njëkk trimestre',
    days: 'Semaines 1-13',
    daysWo: 'Semaine 1-13',
    icon: 'sunrise' as const,
    color: '#D4AF37',
    desc: 'La formation des organes principaux. Fatigue et nausées sont fréquentes : sois douce avec toi-même.',
    descWo: 'Sos gu xeetu yaram yu am solo. Sonn ak xel mu daw ci suuf mës na am : jàppale sa bopp.',
  },
  {
    id: 2,
    label: 'Deuxième trimestre',
    labelWo: 'Ñaareelu trimestre',
    days: 'Semaines 14-27',
    daysWo: 'Semaine 14-27',
    icon: 'sun' as const,
    color: '#7A8C5A',
    desc: 'Souvent la période la plus confortable : plus d’énergie, premiers mouvements de bébé.',
    descWo: 'Ci lu bari mooy waxtu wu gën a neex : doole bu bees, jëkk yëngu-yëngu yu sa doom.',
  },
  {
    id: 3,
    label: 'Troisième trimestre',
    labelWo: 'Ñetteelu trimestre',
    days: 'Semaines 28-40',
    daysWo: 'Semaine 28-40',
    icon: 'moon' as const,
    color: '#5C7C6B',
    desc: 'Le corps se prépare à l’accouchement. Repos, écoute de ton corps et derniers préparatifs.',
    descWo: 'Yaram bi dafay waajal ci sori. Noflaay, dégluko sa yaram ak mujj waajal yi.',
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
      'Rendez-vous bu njëkk ci topptoo gàtt',
      "Tàmbali acide folique su nga ko tàmbaliwul",
    ],
    detailFr:
      "Ce premier rendez-vous confirme la grossesse et calcule ton terme prévu. La sage-femme ou le médecin vérifie tes antécédents médicaux, ta tension artérielle, ton poids, et prescrit un bilan sanguin initial (groupe sanguin, recherche d'anémie, VIH, syphilis, hépatite B). C'est aussi le moment de commencer l'acide folique si ce n'est pas déjà fait : il réduit fortement le risque de malformations du système nerveux du bébé. Ce rendez-vous n'est pas une formalité — il pose les bases de tout le suivi qui va suivre. La première échographie, réalisée entre 11 et 13 semaines, arrive un peu plus tard (voir Mois 3).",
    detailWo:
      "Rendez-vous bii bu njëkk mooy wóoral gàtt bi te lim bésu muñ bi. Sage-femme walla dokkeer dafay seetu say feebar yu jëkk, tension, peesu, te digal bilan deret bu njëkk (groupe sanguin, anémie, VIH, syphilis, hépatite B). Waxtu itam ngir tàmbali acide folique su nga ko tàmbaliwul : dafay wàññi lool risque malformations système nerveux doom ji. Rendez-vous bii du rekk formalité — moo di sos base bu topptoo bépp buy topp. Échographie bu njëkk, ñu koy def diggante 11 ba 13 weer, dana ñëw léegi (xool Weer 3).",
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
      'Ñaareelu consultation prénatale (CPN2)',
      'Vaccin antitétanique su soxla',
      'Bilan deret (groupe sanguin, VIH, syphilis, hépatite)',
    ],
    detailFr:
      "Cette consultation vérifie que la grossesse évolue normalement : prise de poids, tension, présence de sucre ou de protéines dans les urines (signes précoces possibles de diabète gestationnel ou de pré-éclampsie). Le vaccin antitétanique protège la mère et le bébé du tétanos néonatal, un risque réel lors de l'accouchement si la mère n'est pas à jour — c'est un geste simple qui sauve des vies. Le bilan sanguin complet permet de dépister et traiter tôt une infection qui pourrait affecter la grossesse si elle passait inaperçue.",
    detailWo:
      "Consultation bii dafay seetu ndax gàtt bi di jaar bu jub : yokku peesu, tension, sukër walla protéines ci saw (siin yu njëkk yu mën a wone diabète gestationnel walla pré-éclampsie). Vaccin antitétanique dafay aar ndëy ji ak doom ji ci tétanos néonatal, ab risque bu wóor ci wàll bi su ndëy ji àndul ci vaccin bi — ab jëf bu yomb buy musal dund. Bilan deret bu mat dafay tax ñu gis te faj gaaw feebar bu mën a laal gàtt bi su ñu ko gisul.",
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
      'Ñettelu consultation prénatale (CPN3)',
      'Échographie bu njëkk (11 ba 13 weer) : wóoral bésu muñ ak ñaata doom',
      'Mujj njëkk trimestre : risque fausse couche dafay wàññi',
    ],
    detailFr:
      "La première échographie, réalisée entre 11 et 13 semaines, confirme le nombre de bébés, l'âge exact de la grossesse et permet un premier dépistage. À ce stade, le risque de fausse couche a par ailleurs fortement diminué, ce qui rassure beaucoup de femmes. La consultation prénatale poursuit la surveillance de routine : tension, poids, hauteur utérine, et souvent les premiers bruits du cœur du bébé au doppler — un moment souvent très émouvant. C'est aussi un bon moment pour poser toutes tes questions sur l'alimentation, le repos et les signes qui doivent alerter, pendant que le suivi est encore mensuel et que tu as du temps pour digérer les informations.",
    detailWo:
      "Échographie bu njëkk, ñu koy def diggante 11 ba 13 weer, dafay wóoral ñaata doom, at bu wóor bu gàtt bi te def dépistage bu njëkk. Ci etap bii, risque fausse couche dafa wàññi lool, loolu dafay dalal jigéen yu bare. Consultation prénatale dafay wéy topptoo bu sax : tension, peesu, hauteur utérine, te lu bari xolu doom bi day feeñ ci doppler bu njëkk — waxtu buy soppeeku xol lool. Waxtu bu baax itam ngir laaj say laaj yépp ci lekk, noflaay ak siin yi war a jagléel, bu topptoo bi di sax mensuel te am nga jamono ngir dégg xibaar yi.",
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
      'Ñeenteelu consultation prénatale (CPN4)',
      'Topptoo peesu ak tension',
    ],
    detailFr:
      "Consultation de routine : la hauteur utérine et le rythme cardiaque fœtal confirment une croissance normale du bébé. La tension artérielle est surveillée de très près, car les premiers signes de pré-éclampsie (tension élevée, gonflements inhabituels) peuvent commencer à apparaître à partir de ce trimestre chez certaines femmes — les repérer tôt permet une prise en charge avant que la situation ne devienne dangereuse pour la mère ou le bébé.",
    detailWo:
      "Consultation bu routine : hauteur utérine ak rythme cardiaque fœtal dañuy wóoral ne doom ji dafay yokku bu jub. Tension dañu koy topptoo bu jege lool, ndax siin yu njëkk yu pré-éclampsie (tension buy yokku, newet buy ràññeeku) mën nañu tàmbali feeñ li dale trimestre bii ci yenn jigéen — gis leen gaaw dafay tax topptoo balaa mbir mi soxor ngir ndëy ji walla doom ji.",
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
      'Échographie ñaareelu trimestre (li tollu 22 weer)',
      'Jëkk yëngu-yëngu yu sa doom, lu bari yëg nañu ko',
    ],
    detailFr:
      "L'échographie du 2e trimestre (autour de 22 semaines) est l'une des plus importantes de toute la grossesse : elle vérifie la morphologie complète du bébé (cœur, cerveau, organes, membres), sa croissance, la position du placenta et la quantité de liquide amniotique. Elle permet de repérer précocement certaines anomalies qui, détectées tôt, peuvent parfois être suivies ou traitées. C'est aussi souvent le moment où l'on peut connaître le sexe du bébé, si tu le souhaites. Les premiers mouvements ressentis à ce stade sont un signe rassurant de bonne vitalité.",
    detailWo:
      "Échographie ñaareelu trimestre (li tollu 22 weer) mooy benn ci yi gëna am solo ci gàtt gi yépp : dafay seetu morphologie doom ji bu mat (xol, yuur, organes, loxo-tank), yokkuam, position placenta bi ak lim liquide amniotique bi. Dafay tax ñu gis gaaw yenn anomalies yu, su ñu leen gisee gaaw, mën nañu leen topptoo walla faj. Waxtu itam bu bari ñuy xam sexe doom ji, su nga ko bëggee. Jëkk yëngu-yëngu yu ñu yëg ci etap bii, siin bu dalal la ci vitalité bu baax.",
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
      'Consultation ak sa sage-femme walla sa gynécologue-obstétricien',
      'Test diabète gestationnel su ñu ko digal',
    ],
    detailFr:
      "Le test de dépistage du diabète gestationnel est proposé à ce stade car le risque devient plus élevé au 3e trimestre. Un diabète gestationnel non dépisté peut entraîner un bébé anormalement gros à la naissance et des complications à l'accouchement (césarienne, difficultés lors de la sortie du bébé) — mais bien suivi et adapté par l'alimentation ou un traitement simple, il se gère très bien et n'empêche pas d'avoir une grossesse et un accouchement normaux.",
    detailWo:
      "Test dépistage diabète gestationnel, ñu koy proposer ci etap bii ndax risque bi dafay yokku ci ñetteelu trimestre. Diabète gestationnel bu ñu gisul mën na jur doom ju réy lool ci fànnaan te jafe-jafe ci wàll bi (césarienne, jafe-jafe ci génn doom ji) — waaye su ñu ko toppee bu baax te jubbanti ko ak lekk walla garab bu yomb, dañu koy yóbbu bu baax te du tere am gàtt ak wàll bu normal.",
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
      'Consultation + échographie contrôle',
      'Waxtu bu baax ngir waajal sa valise maternité (xool Checklists)',
    ],
    detailFr:
      "La consultation et l'échographie de contrôle vérifient la croissance du bébé, la quantité de liquide amniotique et la position du placenta. C'est un bon moment pour préparer ta valise de maternité (voir la checklist dédiée dans l'onglet Checklists) : mieux vaut l'avoir prête plusieurs semaines à l'avance, car le travail peut parfois commencer plus tôt que prévu. C'est aussi le moment de commencer à réfléchir à ton plan de naissance : tes souhaits, tes craintes, les personnes que tu veux à tes côtés.",
    detailWo:
      "Consultation ak échographie contrôle dañuy seetu yokkuam doom ji, lim liquide amniotique ak position placenta bi. Waxtu bu baax ngir waajal sa valise maternité (xool checklist bi ci onglet Checklists) : gën na nga ko waajal ay weer balaa, ndax sori bi mën na tàmbali balaa waxtu bi ñu digal. Waxtu itam ngir tàmbali xalaat ci sa plan de naissance : say bëgg-bëgg, say ragal, ñi nga bëgg ci sa wet.",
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
      'Consultations yu gën a jege',
      'Waxtaane sa plan de naissance ak sa équipe soignante',
    ],
    detailFr:
      "Les consultations se rapprochent (souvent toutes les deux semaines) car le risque de complications augmente en fin de grossesse et nécessite une surveillance plus fine : tension, position du bébé, contractions éventuelles. C'est le moment de finaliser ton plan de naissance avec ta sage-femme ou ton gynécologue-obstétricien : qui t'accompagnera, où accoucher, tes souhaits pour l'accouchement (position, gestion de la douleur, présence d'un proche) — en discuter à l'avance évite bien des malentendus le jour J.",
    detailWo:
      "Consultations yi dañuy gën a jege (lu bari ci ñaari weer) ndax risque complications dafay yokku ci mujjug gàtt te laaj topptoo bu gën a jub : tension, position doom ji, contractions su amee. Waxtu ngir jeexal sa plan de naissance ak sa sage-femme walla sa gynécologue-obstétricien : ku lay ànd, fu nga wara wàll, say bëgg-bëgg ngir wàll bi (position, yóbbu metit, teewaayu ku la bokk) — waxtaane ko njëkk dafay moytu bare ñàkk-déggoo bés bi.",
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
      'Mujj consultation balaa fànnaan',
      'Xàmmee siin sori, waajal dem maternité',
    ],
    detailFr:
      "La dernière consultation avant l'accouchement vérifie la position du bébé, l'état du col si nécessaire, et confirme que tout est prêt. Apprends à reconnaître les signes du travail : contractions régulières et de plus en plus rapprochées et douloureuses, perte du bouchon muqueux, perte des eaux, ou saignement — et sache dans quels cas partir immédiatement pour la maternité plutôt que d'attendre. Garde le contact de ta sage-femme ou du service de maternité à portée de main.",
    detailWo:
      "Mujj consultation balaa fànnaan dafay seetu position doom ji, ëtatu col bi su soxla, te wóoral ne lépp waajal na. Jàngal xàmmee siin sori : contractions yu sax te di gën a jege te gën a metti, génn bouchon muqueux, génn ndox, walla deret — te xam ban jataay nga war a jëm gaaw maternité, du xaar. Denc lëkkalekaayu sa sage-femme walla service maternité bu jege sa loxo.",
  },
  {
    id: 'naissance',
    labelFr: 'Naissance',
    labelWo: 'Fànnaan',
    icon: 'gift',
    itemsFr: [
      'Déclaration de naissance à faire dans les jours suivant l\'accouchement',
      'Premier examen du nouveau-né',
    ],
    itemsWo: [
      'Déclaration fànnaan bu war a def ci bés yi topp wàll bi',
      'Seetukaay bu njëkk bu xale bu bees juddu',
    ],
    detailFr:
      "Dans les jours qui suivent la naissance, la déclaration de naissance doit être faite auprès de l'état civil pour que ton bébé ait une existence légale (acte de naissance, futur accès à l'école et aux soins) — ne la reporte pas, les démarches sont plus compliquées après le délai légal. Le nouveau-né bénéficie aussi d'un premier examen médical complet (poids, taille, réflexes, dépistages néonatals) avant la sortie de la maternité, pour s'assurer que tout va bien dès les premières heures de vie.",
    detailWo:
      "Ci bés yi topp wàll bi, déclaration fànnaan war na ñu ko def ci état civil ngir doom ji am existence légal (acte de naissance, ëllëg àgg jàngu ak faju) — bul ko yeexal, jëf yi dañuy gën a jafe ginnaaw délai légal bi. Xale bu bees juddu dañu koy def itam seetukaay médical bu mat (peesu, taille, réflexes, dépistages néonatals) balaa génn maternité, ngir wóor ne lépp baax na li dale waxtu yu njëkk yu dund.",
  },
  {
    id: 'postpartum',
    labelFr: 'Post-accouchement',
    labelWo: 'Ginnaaw wàll',
    icon: 'heart',
    itemsFr: [
      'Visite post-natale 6 à 8 semaines après l\'accouchement',
      'Discuter de la contraception avec ta sage-femme',
    ],
    itemsWo: [
      'Seetu post-natale 6 ba 8 weer ginnaaw wàll',
      'Waxtaane contraception ak sa sage-femme',
    ],
    detailFr:
      "La visite postnatale, 6 à 8 semaines après l'accouchement, vérifie ta récupération physique (cicatrisation, saignements, tonus du périnée) et ton état émotionnel (dépistage du baby blues ou d'une éventuelle dépression post-partum, qu'il ne faut jamais banaliser). C'est aussi le moment de discuter de la contraception adaptée à ta situation : la fertilité peut revenir avant le retour des règles, surtout si l'allaitement n'est pas exclusif, donc cette conversation ne doit pas être repoussée.",
    detailWo:
      "Seetu post-natale, 6 ba 8 weer ginnaaw wàll, dafay seetu récupération sa yaram (wersal, deret, tonus périnée) ak sa ëtatu xol (dépistage baby blues walla dépression post-partum bu mën a am, buñ waru bàyyi bu ñàkk solo). Waxtu itam ngir waxtaane contraception bu jub ci sa nekkin : fertilité bi mën na dellusi laata weer yi dellusi, rawatina su nàmpal bi doon bu mat, kon waxtaan bii warul yeex.",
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
    const dayNames = wo ? ['Dib', 'Alt', 'Tal', 'Ala', 'Alx', 'Ajj', 'Gaa'] : ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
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
          <Pressable
            style={styles.back}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Dellu' : 'Retour'}
          >
            <Feather name="chevron-left" size={20} color={BASE.deepGreen} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{wo ? 'Wottu Gatt Gi' : 'Suivi de Grossesse'}</Text>
            <Text style={styles.subtitle}>{wo ? 'Sa yoon jëm ci yaayoo' : 'Ton chemin vers la maternité'}</Text>
          </View>
          <Pressable
            style={styles.settingsBtn}
            onPress={openDueDateModal}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Bindal bés bu muñ' : 'Régler la date du terme'}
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
                {v === 'grossesse' ? (wo ? 'Sama gatt' : 'Ma grossesse') : v === 'journal' ? 'Journal' : wo ? 'Lëndëm' : 'Checklists'}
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
                  eyebrow={wo ? 'BÉS' : 'SEMAINE'}
                  value={String(currentWeek)}
                  subtitle={trimesterInfo ? (wo ? trimesterInfo.labelWo : trimesterInfo.label) : undefined}
                  footerNote={
                    daysRemaining !== null
                      ? daysRemaining >= 0
                        ? wo
                          ? `Des na ${daysRemaining} fan balaa bés bu muñ (${dueDate})`
                          : `Il reste ${daysRemaining} jours avant le terme prévu (${dueDate})`
                        : wo
                          ? 'Nga egg ci bés bu muñ. Sa doom mën na feeñ ci lu ne waxtu.'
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
                    {wo ? 'Waajal sa wottu gatt gi' : 'Configure ton suivi de grossesse'}
                  </Text>
                  <Text style={styles.promptDesc}>
                    {wo
                      ? 'Won bés bu muñ ngir suivi bu jëm ci yow, semaine ci semaine.'
                      : 'Indique la date prévue de ton terme pour un suivi personnalisé, semaine après semaine.'}
                  </Text>
                </View>
                <Pressable style={styles.promptButton} onPress={openDueDateModal}>
                  <Text style={styles.promptButtonText}>{wo ? 'Tannal' : 'Choisir'}</Text>
                </Pressable>
              </View>
            )}

            {isConfigured && milestone ? (
              <View style={[styles.card, discreteMode && styles.blurred]}>
                <Text style={styles.cardTitle}>
                  {wo
                    ? `Sa doom ci léegi : ${milestone.sizeWo}`
                    : `Ton bébé en ce moment : la taille ${milestone.sizeFr}`}
                </Text>
                <Text style={styles.milestoneSubtitle}>{wo ? milestone.titleWo : milestone.titleFr}</Text>
                <Text style={styles.milestoneText}>{wo ? milestone.textWo : milestone.textFr}</Text>
                {trimester ? (
                  <View style={styles.trimesterBadge}>
                    <Text style={styles.trimesterBadgeText}>
                      {wo ? `Trimestre ${trimester}` : `${trimester}${trimester === 1 ? 'er' : 'ème'} trimestre`}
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
                <Text style={styles.journalShortcutTitle}>{wo ? 'Bind ci sa journal' : 'Écrire dans mon journal'}</Text>
                <Text style={styles.journalShortcutDesc}>
                  {wo ? 'Humeur ak jangoro yu bés bi' : "Humeur et symptômes du jour"}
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
                  <Text style={styles.toolCardDesc}>{wo ? 'Xayma bi' : 'Compteur'}</Text>
                </Pressable>
                <Pressable style={styles.toolCard} onPress={() => setShowContractionTimer(true)}>
                  <View style={styles.journalShortcutIconWrap}>
                    <Feather name="clock" size={18} color={BASE.deepGreen} />
                  </View>
                  <Text style={styles.toolCardTitle}>{wo ? 'Contractions' : 'Contractions'}</Text>
                  <Text style={styles.toolCardDesc}>{wo ? 'Minuteur bi' : 'Minuteur'}</Text>
                </Pressable>
              </View>
            ) : null}

            <Pressable style={[styles.journalShortcut, styles.alertShortcut]} onPress={() => setShowAlertSigns(true)}>
              <View style={[styles.journalShortcutIconWrap, styles.alertIconWrap]}>
                <Feather name="alert-triangle" size={18} color="#B23A2E" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.journalShortcutTitle}>
                  {wo ? 'Kañ nga war a jëm tabax' : 'Quand aller à la maternité'}
                </Text>
                <Text style={styles.journalShortcutDesc}>
                  {wo ? 'Siin yu war a jaaxal' : 'Les signes qui doivent alerter'}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={`${BASE.cocoa}55`} />
            </Pressable>

            <View style={{ gap: 10 }}>
              <Text style={styles.sectionHeading}>{wo ? 'Ñetti trimestre yi' : 'Les trois trimestres'}</Text>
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
              <Text style={styles.sectionHeading}>{wo ? 'Calendrier bu Gàtt' : 'Calendrier de Grossesse'}</Text>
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
            <Text style={styles.cardTitle}>{wo ? 'Journal bés bi' : 'Journal du jour'}</Text>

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

            <Text style={styles.sectionTitle}>{wo ? 'Nekkin' : 'Humeur'}</Text>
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

            <Text style={styles.sectionTitle}>{wo ? 'Peesu ak tension' : 'Poids & tension'}</Text>
            <View style={styles.vitalsRow}>
              <View style={styles.vitalsField}>
                <Text style={styles.vitalsLabel}>{wo ? 'Peesu (kg)' : 'Poids (kg)'}</Text>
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
                <Text style={styles.vitalsLabel}>{wo ? 'Tension' : 'Tension (mmHg)'}</Text>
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
                    ? 'Tension bii dafa kawe. Waxal ko ak dokteur bi bu gaaw.'
                    : "Cette tension est élevée. Mieux vaut en parler rapidement à ton soignant."}
                </Text>
              </View>
            ) : null}

            <Pressable style={styles.primaryBtn} onPress={() => setShowSymptomLogger(true)}>
              <Feather name="check" size={16} color="#fff" />
              <Text style={styles.primaryText}>{wo ? 'Bindal jangoro yi' : 'Noter mes symptômes'}</Text>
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
                    {wo ? `${checked}/${total} jeexal` : `${checked}/${total} complétés`}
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
              <Text style={styles.cardTitle}>{wo ? 'Kañ nga war a jëm tabax' : 'Quand aller à la maternité'}</Text>
              <Pressable onPress={() => setShowAlertSigns(false)} accessibilityRole="button" accessibilityLabel={wo ? 'Tëj' : 'Fermer'}>
                <Feather name="x" size={20} color={BASE.cocoa} />
              </Pressable>
            </View>
            <Text style={styles.milestoneText}>
              {wo
                ? 'Su fekkee am nga benn ci siin yii, jëm gaaw tabax walla wax ak sa sage-femme :'
                : 'Si tu remarques un de ces signes, contacte ta sage-femme ou rends-toi à la maternité sans attendre :'}
            </Text>
            <View style={{ gap: 10 }}>
              {(wo
                ? [
                    'Deret bu bari buy génn ci sa wàll',
                    'Ndox buy génn (perte des eaux)',
                    'Metit bu tar te sax ci biir suuf',
                    'Yëngu-yëngu doom ji néew lool walla amul',
                    'Bopp buy metti lool, gis bu neex',
                    'Tangoor bu kawe',
                    'Newet buy feeñ gaaw ci kanam walla loxo',
                    'Contractions yu dëgëër te sax laata 37 semaine',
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
              <Text style={styles.primaryText}>{wo ? "Xool ndimbal bu gaaw" : "Voir les numéros d'urgence"}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={showDueDateModal} transparent animationType="fade" onRequestClose={() => setShowDueDateModal(false)}>
        <View style={styles.modalBg}>
          <View style={styles.periodCard}>
            <Text style={styles.cardTitle}>{wo ? 'Bés bu muñ' : 'Date prévue du terme'}</Text>
            <View style={styles.monthPickerHeader}>
              <Pressable
                style={styles.monthNavBtn}
                onPress={() => setDueDatePickerMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Weer bu weesu' : 'Mois précédent'}
              >
                <Feather name="chevron-left" size={18} color={BASE.deepGreen} />
              </Pressable>
              <Text style={styles.monthPickerTitle}>{formatMonthYear(dueDatePickerMonth)}</Text>
              <Pressable
                style={styles.monthNavBtn}
                onPress={() => setDueDatePickerMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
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
            <Text style={styles.dateLabel}>{dueDatePickerSelected ?? (wo ? 'Tannal bés bi' : 'Choisis une date')}</Text>
            <Pressable style={styles.primaryBtn} onPress={saveDueDate}>
              <Text style={styles.primaryText}>{wo ? 'Bindal bés bi' : 'Enregistrer cette date'}</Text>
            </Pressable>
            <Pressable style={styles.ghostBtn} onPress={() => setShowDueDateModal(false)}>
              <Text style={styles.ghostText}>{wo ? 'Bàyyi' : 'Annuler'}</Text>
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
                accessibilityLabel={wo ? 'Fermal' : 'Fermer'}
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
                accessibilityLabel={wo ? 'Fermal' : 'Fermer'}
              >
                <Feather name="x" size={20} color={BASE.cocoa} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
              <Text style={styles.calendarDetailSubheading}>{wo ? 'Lu war a def' : 'Ce qui est prévu'}</Text>
              <View style={{ gap: 6 }}>
                {(wo ? activeCalendarMonth?.itemsWo : activeCalendarMonth?.itemsFr)?.map((item, idx) => (
                  <View key={idx} style={styles.calendarMonthBulletRow}>
                    <View style={styles.calendarMonthBulletDot} />
                    <Text style={[styles.calendarMonthBulletText, { fontSize: 13, lineHeight: 19 }]}>{item}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.calendarDetailSubheading}>{wo ? 'Lu tax am solo' : 'Pourquoi c\'est important'}</Text>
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
  title: { color: BASE.deepGreen, fontSize: 22, fontWeight: '700', fontFamily: Fonts.serif },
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
  cardTitle: { fontSize: 18, fontWeight: '700', color: BASE.deepGreen },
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
  sectionHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: BASE.deepGreen,
    fontFamily: Fonts.serif,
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
