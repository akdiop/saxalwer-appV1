// Conseils affichés quand on note un symptôme (suivi du cycle, suivi de
// grossesse) : un mot qui rassure, des gestes simples pour aller mieux, et
// quand consulter. Volontairement sans médicament : le même composant sert
// pendant la grossesse, où certains antidouleurs sont déconseillés.
// À faire valider par la relectrice médicale ; textes wolof à faire relire.
import type { SymptomId } from '../context/appcontext';

export interface SymptomTip {
  reassureFr: string;
  reassureWo: string;
  helpFr: string[];
  helpWo: string[];
  consultFr: string;
  consultWo: string;
}

export const SYMPTOM_TIPS: Record<SymptomId, SymptomTip> = {
  cramps: {
    reassureFr: 'Les crampes sont fréquentes autour des règles : l’utérus se contracte.',
    reassureWo: 'Metit biir yi dañuy bari ci jamonoy règles yi : biir bi (utérus) dafay ñoddu.',
    helpFr: [
      'De la chaleur sur le bas du ventre : bouillotte ou linge chaud.',
      'Marcher doucement ou s’étirer, plutôt que rester immobile.',
      'Boire de l’eau chaude ou une tisane.',
    ],
    helpWo: [
      'Tàngaay ci suufu biir bi : ndox mu tàng walla mbubb mu tàng.',
      'Dox ndànk walla yëngal sa yaram, bañ a toog rekk.',
      'Naan ndox mu tàng walla benn tisane.',
    ],
    consultFr:
      'Si la douleur t’empêche de vivre normalement, ne passe pas, ou s’accompagne de fièvre. Douleur d’un seul côté avec retard de règles, ou enceinte avec douleur forte ou saignement : consulte vite.',
    consultWo:
      'Su metit bi la tere dund ni nga miinee, du wàcc, walla am na tàngaay. Metit ci benn wet te weer gi yàgg, walla nga ëmb te am metit bu metti walla deret : demal gaaw ci doktoor.',
  },
  'back-pain': {
    reassureFr: 'Le bas du dos peut tirer pendant les règles ou la grossesse.',
    reassureWo: 'Suufu ndigg li mën na metti ci jamonoy règles walla biir.',
    helpFr: [
      'De la chaleur sur le bas du dos.',
      'S’allonger un moment, les jambes un peu surélevées.',
      'Des étirements doux et une bonne posture assise.',
    ],
    helpWo: [
      'Tàngaay ci suufu ndigg li.',
      'Tëdd tuuti, say tànk ci kaw tuuti.',
      'Yëngal sa yaram ndànk te toog bu baax.',
    ],
    consultFr: 'Si la douleur est intense, avec de la fièvre ou des brûlures en urinant. Enceinte : douleur qui revient par vagues avant 37 semaines, ou fièvre : consulte vite.',
    consultWo: 'Su metit bi metti lool, am tàngaay walla dafay lakk bu ngay saw. Su nga ëmb : metit buy dellu ni ay duus balaa 37 ayu-bés, walla tàngaay : demal gaaw.',
  },
  bloating: {
    reassureFr: 'Le ventre gonflé est courant avant les règles, à cause des hormones.',
    reassureWo: 'Biir buy fees dafa bari laata règles yi, ndax hormones yi.',
    helpFr: [
      'Des repas plus petits, en mangeant lentement.',
      'Moins de sel et de boissons gazeuses.',
      'Marcher un peu après le repas.',
    ],
    helpWo: [
      'Lekk lu néew, te lekk ndànk.',
      'Wàññi xorom ak naan yu am gaz.',
      'Dox tuuti ginnaaw reer.',
    ],
    consultFr: 'Si le ventre reste gonflé et dur plusieurs jours, ou si la douleur est forte.',
    consultWo: 'Su biir bi desee fees te dëgër ay fan, walla metit bi metti lool.',
  },
  'breast-pain': {
    reassureFr: 'Des seins sensibles avant les règles, c’est très fréquent.',
    reassureWo: 'Ween yu metti laata règles yi, lu bari la.',
    helpFr: [
      'Un soutien-gorge confortable, qui maintient bien.',
      'Une compresse tiède ou fraîche, selon ce qui te soulage.',
    ],
    helpWo: [
      'Benn soutien-gorge bu neex te téye bu baax.',
      'Mbubb mu tàng walla mu sedd, li la gën a dalal.',
    ],
    consultFr:
      'Si tu sens une boule, s’il y a un écoulement, une rougeur, ou une douleur d’un seul côté qui ne part pas.',
    consultWo:
      'Su nga yëgee benn ñatt, am na lu génn, xonq, walla metit ci benn wet bu dul wàcc.',
  },
  headache: {
    reassureFr: 'Les maux de tête peuvent suivre les variations d’hormones du cycle.',
    reassureWo: 'Metit bopp mën na topp coppite hormones yi ci weer wi.',
    helpFr: [
      'Boire de l’eau et manger à heures régulières.',
      'Se reposer au calme, dans une pièce sombre.',
      'Une compresse fraîche sur le front.',
    ],
    helpWo: [
      'Naan ndox te lekk ci waxtu yu wóor.',
      'Noppalu ci bérab bu dal, bu lëndëm.',
      'Mbubb mu sedd ci sa jë.',
    ],
    consultFr:
      'Mal de tête brutal et très fort, avec troubles de la vue, fièvre ou nuque raide : consulte vite. Enceinte, avec un gonflement du visage ou des mains : urgence.',
    consultWo:
      'Metit bopp bu gaaw te metti lool, ak gis gu sedd, tàngaay walla ndigg bu dëgër : demal seetlu gaaw. Su nga ëmb te sa kanam walla say loxo fees : jamp la.',
  },
  fatigue: {
    reassureFr: 'Se sentir plus fatiguée pendant les règles ou la grossesse est normal.',
    reassureWo: 'Sonn ci jamonoy règles walla biir, lu baax la.',
    helpFr: [
      'Dormir à heures régulières, et faire une courte sieste si besoin.',
      'Des aliments riches en fer : feuilles vertes, haricots, poisson, viande.',
      'Boire de l’eau tout au long de la journée.',
    ],
    helpWo: [
      'Nelaw ci waxtu yu wóor, te nelaw tuuti bëccëg su soxlaa.',
      'Lekk yu am fer : xob yu wert, ñebbe, jën, yàpp.',
      'Naan ndox bés bi yépp.',
    ],
    consultFr:
      'Si la fatigue dure, avec essoufflement ou vertiges, ou si tes règles sont très abondantes (risque d’anémie).',
    consultWo:
      'Su coona gi yàggee, ak xeex noyyi walla ñaq-ñaq, walla say règles bari lool (mën na doon anémie).',
  },
  nausea: {
    reassureFr: 'Les nausées sont fréquentes, surtout en début de grossesse.',
    reassureWo: 'Xel mu tëj (nausées) dafa bari, rawatina ci ndoorteelu biir.',
    helpFr: [
      'Des petits repas, plus souvent.',
      'Boire par petites gorgées ; le gingembre aide certaines femmes.',
      'Éviter les odeurs fortes et se lever doucement le matin.',
    ],
    helpWo: [
      'Lekk lu néew, te lekk lu bari yoon.',
      'Naan ndànk ndànk ; jinjeer dafay dimbali yenn jigéen.',
      'Moytu xeeñ yu metti te jóg ndànk suba.',
    ],
    consultFr: 'Si tu ne gardes rien, même l’eau : consulte le jour même. Consulte aussi si tu vomis souvent ou perds du poids.',
    consultWo: 'Su dara desul ci yow, doonte ndox : dem ci doktoor bés boobu. Dem itam su ngay waccu lu bari walla danga wàññeeku.',
  },
  acne: {
    reassureFr: 'Des boutons avant les règles, c’est lié aux hormones et très courant.',
    reassureWo: 'Butons laata règles yi, hormones yi la te dafa bari.',
    helpFr: [
      'Nettoyer doucement la peau matin et soir.',
      'Ne pas percer les boutons.',
      'Choisir des crèmes et maquillages non gras.',
    ],
    helpWo: [
      'Raxas sa der ndànk suba ak guddi.',
      'Bul tëf butons yi.',
      'Tànn krem ak make-up yu amul diw.',
    ],
    consultFr: 'Si l’acné est douloureuse, très étendue ou laisse des cicatrices.',
    consultWo: 'Su butons yi metti, bari lool walla dañuy bàyyi màndarga.',
  },
  cravings: {
    reassureFr: 'Avoir envie de sucré ou de salé avant les règles est fréquent.',
    reassureWo: 'Bëgg lu neex walla lu am xorom laata règles yi, lu bari la.',
    helpFr: [
      'Prévoir des collations : fruits, arachides, yaourt.',
      'Manger à heures régulières pour éviter les grosses faims.',
    ],
    helpWo: [
      'Waajal lu ngay lekk : doom garab, gerte, sow.',
      'Lekk ci waxtu yu wóor ngir moytu xiif bu metti.',
    ],
    consultFr: 'Si ces envies deviennent difficiles à gérer ou t’inquiètent, parles-en.',
    consultWo: 'Su bëgg-bëgg yooyu jafee téye walla ñu la jaaxal, waxal ko.',
  },
  insomnia: {
    reassureFr: 'Le sommeil peut être plus léger juste avant les règles.',
    reassureWo: 'Nelaw mën na yomb laata règles yi.',
    helpFr: [
      'Se coucher et se lever à heures régulières.',
      'Éviter écrans et café le soir.',
      'Respirer lentement, quelques minutes, une fois couchée.',
    ],
    helpWo: [
      'Tëdd te jóg ci waxtu yu wóor.',
      'Moytu ekraan ak kafe ci guddi.',
      'Noyyi ndànk ay simili, bu nga tëddee.',
    ],
    consultFr: 'Si tu dors mal depuis plusieurs semaines.',
    consultWo: 'Su nga nelawul bu baax ay ayu-bés.',
  },
  'mood-swings': {
    reassureFr: 'Les sautes d’humeur suivent souvent le cycle : tu n’y es pour rien.',
    reassureWo: 'Coppite xel dafay faral di topp weer wi : du sa tooñ.',
    helpFr: [
      'Bouger un peu, même une courte marche.',
      'En parler à une personne de confiance.',
      'Noter ce que tu ressens dans ton journal.',
    ],
    helpWo: [
      'Yëngu tuuti, doonte dox bu gatt.',
      'Waxal ko ak nit ku nga wóolu.',
      'Bind li nga yég ci sa journal.',
    ],
    consultFr:
      'Si la tristesse dure plus de deux semaines, ou si tu as des idées noires : parles-en sans attendre à une personne de confiance. Si tu penses à te faire du mal, appelle le SAMU (1515) ou va au centre de santé tout de suite.',
    consultWo:
      'Su naqar wi yàggee ñaari ayu-bés walla am nga xalaat yu ñuul : waxal ko léegi ak nit ku nga wóolu. Su nga xalaat di gaañu sa bopp, woo SAMU (1515) walla dem ci poste de santé léegi.',
  },
  irritability: {
    reassureFr: 'Être plus vite à bout avant les règles est courant.',
    reassureWo: 'Mer gaaw laata règles yi dafa bari.',
    helpFr: [
      'Faire une pause et respirer lentement.',
      'Une activité douce : marche, étirements.',
      'Repérer ce qui déclenche pour mieux t’en protéger.',
    ],
    helpWo: [
      'Taxaw tuuti te noyyi ndànk.',
      'Def lu yomb : dox, yëngal sa yaram.',
      'Xam li koy tax ngir gën a moytu ko.',
    ],
    consultFr: 'Si cela pèse sur ta vie ou tes relations, parles-en à une professionnelle.',
    consultWo: 'Su loolu dafa diis ci sa dund walla say jokkoo, waxal ko ak benn liggéeykat ci wér-gu-yaram.',
  },
};
