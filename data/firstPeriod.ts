// « Mes premières règles » : module pour les 15-17 ans (et celles qui les
// attendent encore). Repères tirés des recommandations OMS et ACOG sur les
// règles à l'adolescence (ACOG, Committee Opinion 651, « Menstruation in Girls
// and Adolescents: Using the Menstrual Cycle as a Vital Sign »).
// À faire valider par la relectrice médicale ; textes wolof à faire relire
// par une locutrice native.

import type { ParcoursSection } from '../components/ParcoursModule';

export type FirstPeriodSection = ParcoursSection;

export const FIRST_PERIOD_SECTIONS: FirstPeriodSection[] = [
  {
    id: 'what',
    icon: 'water-outline',
    fr: "C'est quoi, les règles ?",
    wo: 'Lan mooy règles ?',
    pointsFr: [
      "Chaque mois, l'utérus prépare une couche de tissu au cas où une grossesse commencerait. Sans grossesse, ce tissu s'en va avec un peu de sang : ce sont les règles.",
      "C'est un signe que ton corps grandit et fonctionne bien. Ce n'est ni sale, ni une maladie, ni une honte.",
      'Le sang peut être rouge vif, foncé ou brun, avec parfois de petits caillots : tout cela est normal.',
    ],
    pointsWo: [
      'Weer wu nekk, biir bi (utérus) dafay waajal ab der ngir su biir dooree. Su amul biir, der boobu dafay génn ak tuuti deret : loolu mooy règles.',
      'Màndarga la ne sa yaram mu ngi màgg te mu ngi dox bu baax. Du lu tilim, du feebar, du gàcce.',
      'Deret ji mën na nekk xonq, ñuul-ñuul walla soox, te yenn saa yi am na ay deret yu dëgër : loolu lépp baax na.',
    ],
  },
  {
    id: 'when',
    icon: 'calendar-heart',
    fr: 'Quand arrivent-elles ?',
    wo: 'Kañ lañuy ñëw ?',
    pointsFr: [
      "Le plus souvent entre 9 et 15 ans. Chaque corps a son rythme : ni trop tôt, ni trop tard si c'est dans cette période.",
      "Signes qu'elles approchent : la poitrine se développe (environ 2 ans avant), des poils apparaissent, et des pertes blanches ou transparentes dans la culotte quelques mois avant.",
      'Dès que le corps libère un ovule, parfois juste avant les toutes premières règles, une grossesse devient possible en cas de rapport sexuel sans protection.',
    ],
    pointsWo: [
      'Lu ëpp, diggante 9 ak 15 at. Yaram bu nekk am na ay yoonam : du yàgg, du gaaw su nekkee ci diggante boobu.',
      'Màndarga yi : ween yi dañuy màgg (lu tollu ci 2 at laata), ay kawar dañuy feeñ, te ay ndox yu weex walla yu leer ci tubay bi ay weer laata.',
      'Bu yaram bi génnee benn nen (ovule), yenn saa yi laata règles yu jëkk yi, biir mën na am su amee séy bu amul aar.',
    ],
  },
  {
    id: 'rhythm',
    icon: 'sync',
    links: [{ fr: 'Noter dans mon calendrier', wo: 'Bind ci sama kalendriye', route: '/calendrier' }],
    fr: 'Durée et rythme',
    wo: 'Diir ak ni muy dellusi',
    pointsFr: [
      'Les règles durent en général de 2 à 7 jours.',
      "Les premières années, le cycle est souvent irrégulier : de 21 à 45 jours entre le premier jour des règles et le premier jour des suivantes, c'est normal.",
      'Note la date du premier jour dans ton calendrier : tu verras peu à peu ton propre rythme, et ce sera utile si tu consultes.',
    ],
    pointsWo: [
      'Règles yi dañuy yàgg 2 ba 7 fan lu ëpp.',
      'Ci at yu jëkk yi, weer wi du jaar ci yoon bu wóor : 21 ba 45 fan diggante bés bu jëkk bi ak bés bu jëkk bu ci topp, baax na.',
      'Bindal bés bu jëkk bi ci sa kalendriye : dinga gis sa yoon, te dina la jariñ su nga demee seetlu.',
    ],
  },
  {
    id: 'protection',
    icon: 'shield-check-outline',
    fr: 'Quelle protection choisir ?',
    wo: 'Ban aar laa wara tànn ?',
    pointsFr: [
      'Serviette jetable : la plus simple pour commencer. À changer toutes les 4 à 6 heures, ou plus tôt si elle est pleine.',
      "Serviette lavable en tissu : à laver à l'eau froide puis au savon, et à faire sécher au soleil.",
      "Tampon : à changer au moins toutes les 4 à 8 heures, jamais plus de 8 heures, pour éviter une infection rare mais grave (le syndrome du choc toxique).",
      "Culotte menstruelle ou coupe : réutilisables. Lis bien la notice pour savoir combien de temps les garder.",
    ],
    pointsWo: [
      'Serviette bu ñuy sànni : moo gën a yomb ngir tàmbali. Soppil ko 4 ba 6 waxtu, walla laata bu fees.',
      'Serviette bu ñuy fóot : fóotal ko ak ndox mu sedd, ba noppi ak saabu, te wow ko ci jant bi.',
      'Tampon : soppil ko 4 ba 8 waxtu, mukk bu weesu 8 waxtu, ngir moytu benn feebar bu jafe te barewul (syndrome du choc toxique).',
      'Culotte menstruelle walla coupe : ñu ngi leen di jëfandikoo ay yoon. Jàngal notice bi ngir xam ñaata waxtu.',
    ],
  },
  {
    id: 'pain',
    icon: 'heart-pulse',
    fr: 'Douleurs et inconfort',
    wo: 'Metit ak jur att',
    pointsFr: [
      'Des crampes dans le bas du ventre ou le dos, une fatigue, des seins sensibles : c’est fréquent les premiers jours.',
      'Ce qui soulage souvent : une bouillotte ou un linge chaud sur le ventre, marcher un peu, boire de l’eau, se reposer.',
      "Un antidouleur peut aider : demande à un adulte de confiance ou à la pharmacie, et respecte la dose écrite sur la notice.",
      'Avoir mal au point de manquer l’école n’est pas normal : parles-en et consulte.',
    ],
    pointsWo: [
      'Metit ci suufu biir bi walla ci ndigg li, coona, ween yu metti : lu bari la ci fan yu jëkk yi.',
      'Li koy yombal : ndox mu tàng walla mbubb mu tàng ci biir bi, dox tuuti, naan ndox, noppalu.',
      'Garab bu metit mën na la dimbali : laajal mag bu nga wóolu walla farmasi bi, te topp dose bi ñu bind ci notice bi.',
      'Metit bu la tere dem lekkool baaxul : waxal ko te demal seetlu.',
    ],
  },
  {
    id: 'hygiene',
    icon: 'shower-head',
    fr: 'Hygiène',
    wo: 'Set',
    pointsFr: [
      'Tu peux te laver normalement pendant tes règles, et même plus souvent si tu le souhaites.',
      "Lave seulement l'extérieur (la vulve) à l'eau claire, éventuellement avec un savon doux. Pas de douche vaginale, de parfum ni de produit à l'intérieur : le vagin se nettoie tout seul.",
      'Lave-toi les mains avant et après avoir changé ta protection.',
    ],
    pointsWo: [
      'Mën nga sangu ni nga koy defe bés bu nekk ci say règles, walla lu ëpp su la neexee.',
      'Fóotal biti bi rekk (vulve) ak ndox mu set, walla ak saabu bu yomb. Bul sotti ndox ci biir, bul def latkoloñ walla dara ci biir : vagin bi dafay setal boppam.',
      'Raxasal say loxo laata ak ginnaaw bu nga soppee sa aar.',
    ],
  },
  {
    id: 'myths',
    icon: 'help-circle-outline',
    fr: 'Vrai ou faux ?',
    wo: 'Dëgg walla fen ?',
    pointsFr: [
      'Faux : on ne peut pas faire de sport. Bouger peut même soulager les douleurs.',
      "Faux : il ne faut pas se laver ou se mouiller les cheveux. L'hygiène est importante pendant les règles.",
      "Faux : une fille qui a ses règles est sale ou malade. C'est un fonctionnement normal du corps.",
      "Vrai : on peut aller à l'école normalement. Un petit kit dans ton sac aide à être tranquille.",
    ],
    pointsWo: [
      'Fen : duñu mën a def espor. Yëngu mën na wàññi metit yi.',
      'Fen : warul a sangu walla tooy kawar yi. Set am na solo ci jamonoy règles.',
      'Fen : janq bu am règles dafa tilim walla dafa feebar. Yaram bi la ci dox ni mu ware.',
      'Dëgg : mën nga dem lekkool ni mu ware. Benn kit bu ndaw ci sa saaku dina la dalal.',
    ],
  },
  {
    id: 'kit',
    icon: 'bag-personal-outline',
    fr: 'Mon petit kit',
    wo: 'Sama kit bu ndaw',
    pointsFr: [
      '2 ou 3 serviettes (ou ta protection habituelle).',
      'Une culotte de rechange et un petit sachet pour ranger ce qui est sale.',
      'Des mouchoirs ou du papier, et de quoi te laver les mains.',
    ],
    pointsWo: [
      '2 walla 3 serviette (walla sa aar bu nga miin).',
      'Benn tubay bu nga soppee ak benn saachet bu ndaw ngir denc li tilim.',
      'Ay mouchoir walla kayit, ak lu nga raxase say loxo.',
    ],
  },
  {
    id: 'consult',
    icon: 'stethoscope',
    links: [{ fr: 'Trouver un lieu de santé', wo: 'Wut bérab faj', route: '/carte' }],
    alert: true,
    fr: 'Quand consulter ?',
    wo: 'Kañ laa wara dem seetlu ?',
    pointsFr: [
      "Tu n'as pas encore eu tes règles à 15 ans, ou 3 ans après que ta poitrine a commencé à se développer.",
      'Tes règles durent plus de 7 jours.',
      'Tu dois changer de protection toutes les 1 à 2 heures, ou tu te sens très fatiguée, essoufflée ou étourdie.',
      'Moins de 21 jours ou plus de 45 jours entre deux règles, ou plus de 3 mois sans règles après qu’elles sont devenues régulières.',
      'Des douleurs qui ne passent pas avec les gestes habituels ou qui t’empêchent d’aller à l’école.',
    ],
    pointsWo: [
      'Amaguloo règles ba 15 at, walla 3 at ginnaaw bu say ween tàmbalee màgg.',
      'Say règles dañuy weesu 7 fan.',
      'Danga wara soppi sa aar 1 ba 2 waxtu bu nekk, walla danga sonn lool, di xeexi sa noyyi walla di ñaq-ñaq.',
      'Lu yées 21 fan walla lu ëpp 45 fan diggante ñaari règles, walla lu ëpp 3 weer te amoo règles ginnaaw bu ñu toppandoo.',
      'Metit bu dul wàcc ak li nga miin def walla bu la tere dem lekkool.',
    ],
  },
  {
    id: 'talk',
    icon: 'account-heart-outline',
    links: [{ fr: "Poser une question à l'assistant", wo: 'Laaj assistant bi', route: '/chat' }],
    fr: 'À qui en parler ?',
    wo: 'Ak kan laa ciy waxtaan ?',
    pointsFr: [
      'Ta mère, une tante, une grande sœur, une cousine : beaucoup de femmes sont heureuses d’aider.',
      "Une enseignante, l'infirmière scolaire, une sage-femme ou une Bajenu Gox.",
      "Tu peux aussi poser tes questions à l'assistant SaxalWér, en toute discrétion.",
    ],
    pointsWo: [
      'Sa yaay, sa bajjen, sa mag ju jigéen, sa doomu nijaay : jigéen ñu bare dañuy bëgg a dimbali.',
      'Jàngalekat ju jigéen, infirmière bu lekkool bi, sage-femme walla Bajenu Gox.',
      'Mën nga itam laaj assistant SaxalWér bi say laaj, ci sutura.',
    ],
  },
];
