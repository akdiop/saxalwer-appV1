/**
 * Options du journal du jour (suivi du cycle), regroupées en catégories de
 * pastilles. Une option liée à un symptôme suivi (`symptomId`) alimente
 * l'analyse des symptômes et ses conseils ; les autres sont enregistrées
 * telles quelles dans `DailyLog.tags` (identifiant « catégorie:option »).
 *
 * Wolof non relu par une locutrice native : à valider.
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
  fr: 'Des pertes inhabituelles, surtout avec odeur, démangeaisons ou brûlures, peuvent signaler une infection : mieux vaut consulter.',
  wo: 'Ndox yu wuute, rawatina bu am xet, xaw walla tàng, mën nañu wone benn feebar : baax na nga seetlu ci doktoor.',
  articleId: 20,
};

export const DAY_LOG_SECTIONS: DayLogSection[] = [
  {
    id: 'flow',
    titleFr: 'Flux menstruel',
    titleWo: 'Sang bi',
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
      { id: 'mood:low', labelFr: 'Déprimée', labelWo: 'Xol bu tàyyi', icon: 'emoticon-frown-outline' },
      { id: 'mood:guilt', labelFr: 'Culpabilité', labelWo: 'Yaru', icon: 'emoticon-cry-outline' },
      { id: 'mood:no-energy', labelFr: 'Manque d’énergie', labelWo: 'Amul doole', icon: 'battery-low' },
      { id: 'mood:lost', labelFr: 'Perdue', labelWo: 'Réer', icon: 'help-circle-outline' },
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
    titleWo: 'Ndox yi',
    color: '#7B5EA7',
    options: [
      { id: 'discharge:none', labelFr: 'Pas de pertes', labelWo: 'Amul', icon: 'water-off-outline' },
      { id: 'discharge:creamy', labelFr: 'Crémeuses', labelWo: 'Niru krem', icon: 'water' },
      { id: 'discharge:watery', labelFr: 'Aqueuses', labelWo: 'Niru ndox', icon: 'water-outline' },
      { id: 'discharge:sticky', labelFr: 'Collantes', labelWo: 'Taqoo', icon: 'water-opacity' },
      { id: 'discharge:egg-white', labelFr: 'Blanc d’œuf', labelWo: 'Niru weexu nen', icon: 'egg-outline' },
      { id: 'discharge:spotting', labelFr: 'Spotting', labelWo: 'Tuuti deret', icon: 'water-alert-outline' },
      { id: 'discharge:unusual', labelFr: 'Inhabituelles', labelWo: 'Wuute', icon: 'alert-circle-outline', hint: INFECTION_HINT },
      { id: 'discharge:clumpy', labelFr: 'Blanches grumeleuses', labelWo: 'Weex te dëgër', icon: 'dots-hexagon', hint: { ...INFECTION_HINT, articleId: 122 } },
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
      { id: 'pregnancy-test:positive', labelFr: 'Positif', labelWo: 'Positif', icon: 'plus-circle-outline', hint: { fr: 'Un test positif mérite une consultation pour confirmer la grossesse et commencer le suivi.', wo: 'Test bu positif, baax na nga dem ci doktoor ngir wóor ko te tàmbali topp gi.', articleId: 18 } },
      { id: 'pregnancy-test:negative', labelFr: 'Négatif', labelWo: 'Négatif', icon: 'close-circle-outline' },
      { id: 'pregnancy-test:faint', labelFr: 'Ligne pâle', labelWo: 'Rëdd bu leeral', icon: 'circle-half-full', hint: { fr: 'Une ligne pâle peut être un début de grossesse : refais un test dans 2 à 3 jours, de préférence le matin.', wo: 'Rëdd bu leeral mën na nekk ndoortel biir : defaatal test ci 2 ba 3 fan, ci suba.', articleId: 18 } },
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
      { id: 'intimacy:unprotected', labelFr: 'Rapport non protégé', labelWo: 'Amul préservatif', icon: 'shield-off-outline', hint: { fr: 'Sans contraception et sans souhait de grossesse, la contraception d’urgence existe (à prendre au plus vite). Un dépistage des IST peut aussi être utile.', wo: 'Su amul contraception te bëggoo biir, contraception d’urgence am na (jël ko ci gaaw gaaw). Dépistage IST mën na am solo itam.', articleId: 219 } },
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
  labelWo: 'Deret bu dëgër',
  icon: 'blur',
  hint: {
    fr: 'De petits caillots sont fréquents. Des caillots plus gros qu’une pièce, souvent, avec un flux très abondant : parles-en à un professionnel.',
    wo: 'Deret bu dëgër bu ndaw dafay faral di am. Su ñu gën a mag ab xaalis, te sang bi bari lool : waxal ko ak doktoor.',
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
