/**
 * Options du journal du jour (suivi du cycle), regroupées en catégories de
 * pastilles. Une option liée à un symptôme suivi (`symptomId`) alimente
 * l'analyse des symptômes et ses conseils ; les autres sont enregistrées
 * telles quelles dans `DailyLog.tags` (identifiant « catégorie:option »).
 *
 * Wolof non relu par une locutrice native : à valider (relecture du 5 nov. 2026 :
 * mots manifestement faux corrigés, propositions encore à confirmer).
 *
 * Repères santé : textes revus d'après l'OMS et le NHS, en attente de
 * relecture par un professionnel de santé.
 */
import type { MaterialCommunityIcons } from '@expo/vector-icons';

import type { SymptomId } from '../context/appcontext';

export type DayLogSectionId =
  | 'flow'
  | 'mood'
  | 'symptoms'
  | 'discharge'
  | 'digestion'
  | 'pregnancy-test'
  | 'ovulation-test'
  | 'intimacy'
  | 'libido';

export interface DayLogOption {
  /** Identifiant enregistré dans DailyLog.tags (sauf flux et symptômes suivis). */
  id: string;
  labelFr: string;
  labelWo: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  /** Symptôme suivi : enregistré dans DailyLog.symptoms (conseils, analyse). */
  symptomId?: SymptomId;
  /** Valeur de DailyLog.flow (section flux). */
  flowValue?: number;
  /** Petit repère affiché quand l'option est choisie, avec un article. */
  hint?: { fr: string; wo: string; articleId: number };
}

export interface DayLogSection {
  id: DayLogSectionId;
  titleFr: string;
  titleWo: string;
  subtitleFr?: string;
  subtitleWo?: string;
  /** Une seule option à la fois (sinon plusieurs). */
  single?: boolean;
  /** Masquée en mode discret. */
  private?: boolean;
  color: string;
  options: DayLogOption[];
}

const INFECTION_HINT = {
  fr: 'Des pertes inhabituelles, surtout avec odeur, démangeaisons ou brûlures, peuvent signaler une infection : consulte une sage-femme ou un médecin. Avec fièvre, douleur du bas-ventre ou saignement en dehors des règles : consulte rapidement.',
  wo: 'Ndox yu wuute, rawatina bu am xet, xaw walla lakk, mën nañu wone ab jàngoro : dem ci sage-femme walla doktoor. Su ànd ak yaram wu tàng, metit ci suufu biir walla deret bu génnee ci biti weer gi : demal gaaw.',
  articleId: 20,
};

export const DAY_LOG_SECTIONS: DayLogSection[] = [
  {
    id: 'flow',
    titleFr: 'Flux menstruel',
    titleWo: 'Deretu weer gi',
    subtitleFr: 'Estime ton flux moyen de la journée',
    subtitleWo: 'Natt naka la sang bi tollu tey',
    single: true,
    color: '#C26A3D',
    options: [
      { id: 'flow:light', labelFr: 'Léger', labelWo: 'Tuuti', icon: 'water-outline', flowValue: 1 },
      { id: 'flow:medium', labelFr: 'Moyen', labelWo: 'Diggante', icon: 'water', flowValue: 2 },
      { id: 'flow:heavy', labelFr: 'Abondant', labelWo: 'Bare', icon: 'water-plus', flowValue: 3 },
    ],
  },
  {
    id: 'mood',
    titleFr: 'Humeur',
    titleWo: 'Sa nekkin',
    color: '#B8862B',
    options: [
      { id: 'mood:calm', labelFr: 'Calme', labelWo: 'Dal', icon: 'emoticon-neutral-outline' },
      { id: 'mood:happy', labelFr: 'Heureuse', labelWo: 'Bég', icon: 'emoticon-happy-outline' },
      { id: 'mood:energetic', labelFr: 'Énergique', labelWo: 'Am doole', icon: 'lightning-bolt-outline' },
      { id: 'mood:swings', labelFr: 'Sautes d’humeur', labelWo: 'Nekkin buy soppeeku', icon: 'swap-horizontal', symptomId: 'mood-swings' },
      { id: 'mood:irritable', labelFr: 'Irritable', labelWo: 'Mer bu gaaw', icon: 'emoticon-angry-outline', symptomId: 'irritability' },
      { id: 'mood:sad', labelFr: 'Triste', labelWo: 'Naqarlu', icon: 'emoticon-sad-outline' },
      { id: 'mood:anxious', labelFr: 'Angoissée', labelWo: 'Am njàqare', icon: 'emoticon-confused-outline' },
      { id: 'mood:low', labelFr: 'Moral bas', labelWo: 'Xol bu tiis', icon: 'emoticon-frown-outline' },
      { id: 'mood:guilt', labelFr: 'Coupable', labelWo: 'Xol bu diis', icon: 'emoticon-cry-outline' },
      { id: 'mood:no-energy', labelFr: 'Manque d’énergie', labelWo: 'Amul doole', icon: 'battery-low' },
      { id: 'mood:lost', labelFr: 'Perdue', labelWo: 'Dama jaaxle', icon: 'help-circle-outline' },
    ],
  },
  {
    id: 'symptoms',
    titleFr: 'Symptômes',
    titleWo: 'Symptômes',
    color: '#0F3D2E',
    options: [
      { id: 'symptom:fine', labelFr: 'Tout va bien', labelWo: 'Lépp baax na', icon: 'thumb-up-outline' },
      { id: 'symptom:cramps', labelFr: 'Crampes', labelWo: 'Metitu biir', icon: 'stomach', symptomId: 'cramps' },
      { id: 'symptom:breasts', labelFr: 'Seins sensibles', labelWo: 'Ween yu metti', icon: 'heart-outline', symptomId: 'breast-pain' },
      { id: 'symptom:headache', labelFr: 'Mal de tête', labelWo: 'Metit bu bopp', icon: 'head-outline', symptomId: 'headache' },
      { id: 'symptom:acne', labelFr: 'Acné', labelWo: 'Buttons', icon: 'face-woman-outline', symptomId: 'acne' },
      { id: 'symptom:back', labelFr: 'Mal de dos', labelWo: 'Metitu ginnaaw', icon: 'human', symptomId: 'back-pain' },
      { id: 'symptom:fatigue', labelFr: 'Fatigue', labelWo: 'Sonn', icon: 'sleep', symptomId: 'fatigue' },
      { id: 'symptom:cravings', labelFr: 'Fringales', labelWo: 'Bëgg lekk', icon: 'food-apple-outline', symptomId: 'cravings' },
      { id: 'symptom:insomnia', labelFr: 'Insomnie', labelWo: 'Mënul a nelaw', icon: 'weather-night', symptomId: 'insomnia' },
      { id: 'symptom:abdominal', labelFr: 'Douleur abdominale', labelWo: 'Metit ci biir', icon: 'circle-slice-8' },
      { id: 'symptom:itching', labelFr: 'Démangeaisons intimes', labelWo: 'Xaw ci sutura', icon: 'flower-outline', hint: { ...INFECTION_HINT, articleId: 122 } },
    ],
  },
  {
    id: 'discharge',
    titleFr: 'Pertes vaginales',
    titleWo: 'Ndox yiy génn (pertes)',
    color: '#7B5EA7',
    options: [
      { id: 'discharge:none', labelFr: 'Pas de pertes', labelWo: 'Amul', icon: 'water-off-outline' },
      { id: 'discharge:creamy', labelFr: 'Crémeuses', labelWo: 'Niru krem', icon: 'water' },
      { id: 'discharge:watery', labelFr: 'Aqueuses', labelWo: 'Niru ndox', icon: 'water-outline' },
      { id: 'discharge:sticky', labelFr: 'Collantes', labelWo: 'Taqoo', icon: 'water-opacity' },
      { id: 'discharge:egg-white', labelFr: 'Blanc d’œuf', labelWo: 'Niru weexu nen', icon: 'egg-outline' },
      { id: 'discharge:spotting', labelFr: 'Petites taches de sang', labelWo: 'Tuuti deret', icon: 'water-alert-outline' },
      { id: 'discharge:unusual', labelFr: 'Inhabituelles', labelWo: 'Wuute', icon: 'alert-circle-outline', hint: INFECTION_HINT },
      { id: 'discharge:clumpy', labelFr: 'Blanches grumeleuses', labelWo: 'Weex, niru soow', icon: 'dots-hexagon', hint: { ...INFECTION_HINT, articleId: 122 } },
      { id: 'discharge:grey', labelFr: 'Grises', labelWo: 'Niru suux', icon: 'water-minus-outline', hint: INFECTION_HINT },
    ],
  },
  {
    id: 'digestion',
    titleFr: 'Digestion et selles',
    titleWo: 'Biir ak génn',
    color: '#5C7C6B',
    options: [
      { id: 'digestion:nausea', labelFr: 'Nausées', labelWo: 'Xel buy wëndéelu', icon: 'waves', symptomId: 'nausea' },
      { id: 'digestion:bloating', labelFr: 'Ballonnements', labelWo: 'Biir buy fuuf', icon: 'balloon', symptomId: 'bloating' },
      { id: 'digestion:constipation', labelFr: 'Constipation', labelWo: 'Biir bu dëgër', icon: 'lock-outline' },
      { id: 'digestion:diarrhea', labelFr: 'Diarrhée', labelWo: 'Biir buy daw', icon: 'water-sync' },
    ],
  },
  {
    id: 'pregnancy-test',
    titleFr: 'Test de grossesse',
    titleWo: 'Test biir',
    single: true,
    color: '#C26A3D',
    options: [
      { id: 'pregnancy-test:none', labelFr: 'Aucun test', labelWo: 'Amul test', icon: 'minus-circle-outline' },
      { id: 'pregnancy-test:positive', labelFr: 'Positif', labelWo: 'Positif', icon: 'plus-circle-outline', hint: { fr: 'Un test positif mérite une consultation pour confirmer la grossesse et commencer le suivi. Avec saignement, douleur d’un côté du ventre, douleur à l’épaule ou malaise : va tout de suite au centre de santé ou appelle le 1515.', wo: 'Test bu positif, baax na nga dem ci doktoor ngir wóor ko te tàmbali topp gi. Su ànd ak deret, metit ci benn wetu biir, metit ci mbagg walla xiif-xiif : demal léegi ci poste de santé walla woo 1515.', articleId: 18 } },
      { id: 'pregnancy-test:negative', labelFr: 'Négatif', labelWo: 'Négatif', icon: 'close-circle-outline' },
      { id: 'pregnancy-test:faint', labelFr: 'Ligne pâle', labelWo: 'Rëdd bu néew', icon: 'circle-half-full', hint: { fr: 'Une ligne pâle peut être un début de grossesse : refais un test dans 2 à 3 jours, avec les premières urines du matin. Avec saignement, douleur d’un côté du ventre, douleur à l’épaule ou malaise : va tout de suite au centre de santé ou appelle le 1515.', wo: 'Rëdd bu néew mën na nekk ndoortel ëmb : defaatal test ci 2 ba 3 fan, ak saw bu njëkk ci suba. Su ànd ak deret, metit ci benn wetu biir, metit ci mbagg walla xiif-xiif : demal léegi ci poste de santé walla woo 1515.', articleId: 18 } },
    ],
  },
  {
    id: 'ovulation-test',
    titleFr: 'Test d’ovulation',
    titleWo: 'Test ovulation',
    single: true,
    color: '#B8862B',
    options: [
      { id: 'ovulation-test:none', labelFr: 'Aucun test', labelWo: 'Amul test', icon: 'minus-circle-outline' },
      { id: 'ovulation-test:positive', labelFr: 'Positif', labelWo: 'Positif', icon: 'plus-circle-outline' },
      { id: 'ovulation-test:negative', labelFr: 'Négatif', labelWo: 'Négatif', icon: 'close-circle-outline' },
    ],
  },
  {
    id: 'intimacy',
    titleFr: 'Intimité',
    titleWo: 'Sutura',
    single: true,
    private: true,
    color: '#A65D40',
    options: [
      { id: 'intimacy:none', labelFr: 'Pas de rapport', labelWo: 'Amul', icon: 'heart-off-outline' },
      { id: 'intimacy:protected', labelFr: 'Rapport protégé', labelWo: 'Ak préservatif', icon: 'shield-check-outline' },
      { id: 'intimacy:unprotected', labelFr: 'Rapport non protégé', labelWo: 'Amul préservatif', icon: 'shield-off-outline', hint: { fr: 'Sans contraception et sans souhait de grossesse, la contraception d’urgence existe : au mieux dans les 3 jours, et jusqu’à 5 jours. Un dépistage des IST peut aussi être utile. Si le rapport t’a été imposé, va dans un centre de santé dans les 72 heures : un traitement peut aussi prévenir le VIH.', wo: 'Su amul contraception te bëggoo ëmb, contraception d’urgence am na : li gën mooy ci 3 fan yi, te mën na ba 5 fan. Dépistage IST mën na am solo itam. Su ñu la ko def ci doole, demal ci poste de santé ci 72 waxtu yi : am na garab buy aar VIH.', articleId: 219 } },
    ],
  },
  {
    id: 'libido',
    titleFr: 'Libido',
    titleWo: 'Bëgg-bëgg',
    single: true,
    private: true,
    color: '#A65D40',
    options: [
      { id: 'libido:high', labelFr: 'Forte', labelWo: 'Bari', icon: 'heart' },
      { id: 'libido:neutral', labelFr: 'Neutre', labelWo: 'Diggante', icon: 'heart-half-full' },
      { id: 'libido:low', labelFr: 'Faible', labelWo: 'Tuuti', icon: 'heart-outline' },
    ],
  },
];

/** Option « caillots » de la section flux : étiquette en plus du niveau de flux. */
export const FLOW_CLOTS_OPTION: DayLogOption = {
  id: 'flow:clots',
  labelFr: 'Caillots',
  labelWo: 'Deret bu bëccoo',
  icon: 'blur',
  hint: {
    fr: 'De petits caillots sont fréquents. Des caillots de plus de 2,5 cm, ou une protection trempée en 1 à 2 heures : consulte. Avec vertiges ou malaise : consulte tout de suite.',
    wo: 'Deret bu bëccoo bu ndaw dafay faral di am. Su ñu ëppee 2,5 cm, walla nga soppi sa protection ci 1 ba 2 waxtu : dem ci doktoor. Su ànd ak bopp buy wëndéelu walla xiif-xiif : demal léegi.',
    articleId: 25,
  },
};

const ALL_OPTIONS = [...DAY_LOG_SECTIONS.flatMap((s) => s.options), FLOW_CLOTS_OPTION];

export const DAY_LOG_OPTION_BY_ID: Record<string, DayLogOption> = Object.fromEntries(
  ALL_OPTIONS.map((option) => [option.id, option]),
);

/** Normalise pour la recherche (minuscules, sans accents). */
export function normalizeSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}
