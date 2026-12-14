// Modules « parcours » (même format que « Mes premières règles ») :
// post-partum, projet bébé, contraception, règles douloureuses.
// (La grossesse a déjà son suivi et sa carte « Quand aller à la maternité ».)
// Repères : OMS (soins postnatals 2022, contraception — Medical Eligibility
// Criteria 2015 et manuel de planification familiale 2022, soins
// préconceptionnels, endométriose 2023), ACOG (dysménorrhée).
// Pas de nom de médicament : les traitements se discutent avec une
// professionnelle de santé. À faire valider par la relectrice médicale ;
// textes wolof à faire relire par une locutrice native.

import type { ParcoursSection } from '../components/ParcoursModule';

export const POSTPARTUM_SECTIONS: ParcoursSection[] = [
  {
    id: 'body',
    icon: 'human-female',
    fr: 'Ton corps après la naissance',
    wo: 'Sa yaram ginnaaw wasin',
    pointsFr: [
      "Des saignements (les lochies) durent en général de 4 à 6 semaines. D'abord rouges et abondants, ils deviennent plus clairs et plus légers.",
      "L'utérus se contracte pour reprendre sa taille : des douleurs comme des crampes sont normales, surtout pendant les tétées.",
      'Le périnée et la cicatrice éventuelle (déchirure, épisiotomie, césarienne) ont besoin de quelques semaines pour guérir : garde-les propres et sèches.',
      'La fatigue est normale. Dors quand le bébé dort et accepte l’aide de ton entourage.',
    ],
    pointsWo: [
      'Deret (lochies) dafay yàgg 4 ba 6 ayubés lu ëpp. Ci njëlbéen dafa xonq te bare, ginnaaw dafay gën a leer te gën a woyof.',
      'Biir bi (utérus) dafay ñaxtu ngir delloo ni mu nekkoon : metit yu mel ni crampes baax nañu, rawatina bu ngay nàmpal.',
      'Périnée bi ak gaañu-gaañu bi su amee (xottiku, épisiotomie, césarienne) soxla nañu ay ayubés ngir wér : sàmmal leen ñu set te wow.',
      'Sonn baax na. Nelawal bu doom ji nelawee te nangul ndimbalu say mbokk.',
    ],
  },
  {
    id: 'visits',
    icon: 'calendar-check',
    fr: 'Les visites après l’accouchement',
    wo: 'Seetlu yi ginnaaw wasin',
    pointsFr: [
      "L'OMS recommande au moins 4 visites pour toi et ton bébé : dans les 24 premières heures, vers le 3e jour, entre le 7e et le 14e jour, et vers la 6e semaine.",
      'On vérifie ta tension, tes saignements, ta cicatrice, ton moral, l’allaitement, et on parle de contraception.',
      'Note tes questions à l’avance pour ne rien oublier.',
    ],
    pointsWo: [
      'OMS dafay digle 4 seetlu lu néew ngir yaw ak sa doom : ci 24 waxtu yu jëkk yi, ci 3eelu fan bi, diggante 7eelu ak 14eelu fan bi, ak ci 6eelu ayubés bi.',
      'Dañuy seet sa tension, sa deret, sa gaañu-gaañu, sa xel, nàmpal bi, te dañuy waxtaan ci contraception.',
      'Bindal say laaj laata ngir bañ a fàtte dara.',
    ],
    links: [{ fr: 'Préparer ma consultation', wo: 'Waajal sama consultation', route: '/ma-consultation' }],
  },
  {
    id: 'feeding',
    icon: 'baby-bottle-outline',
    fr: 'Allaitement',
    wo: 'Nàmpal',
    pointsFr: [
      "L'OMS recommande l'allaitement au sein seul pendant les 6 premiers mois, puis avec d'autres aliments jusqu'à 2 ans ou plus.",
      'Mets le bébé au sein dans l’heure qui suit la naissance, puis à la demande : 8 à 12 tétées par 24 heures, c’est normal.',
      'Un sein rouge, chaud et douloureux avec de la fièvre peut être une mastite : continue à allaiter et consulte.',
      "Si l'allaitement est difficile, une sage-femme ou une Bajenu Gox peut t'aider. Tu n'as pas échoué.",
    ],
    pointsWo: [
      'OMS dafay digle nàmpal rekk ci 6 weer yu jëkk yi, ginnaaw boobu nàmpal ak yeneen ñam ba 2 at walla lu ko ëpp.',
      'Nàmpalal doom ji ci waxtu bi topp wasin bi, ginnaaw boobu bu ko bëggee : 8 ba 12 yoon ci 24 waxtu, baax na.',
      'Ween bu xonq, bu tàng te di metti ak yaram wu tàng mën na nekk mastite : wéyal nàmpal te dem seetlu.',
      'Su nàmpal bi metee, sage-femme walla Bajenu Gox mën na la dimbali. Do kenn ku ñàkk.',
    ],
    links: [{ fr: "Lire : Allaitement, bien démarrer", wo: 'Jàng : Nàmpal, tàmbali bu baax', route: '/bibliotheque/23' }],
  },
  {
    id: 'mood',
    icon: 'heart-outline',
    fr: 'Ton moral',
    wo: 'Sa xel',
    pointsFr: [
      'Dans les jours qui suivent la naissance, beaucoup de femmes pleurent facilement et se sentent fragiles : c’est le baby blues. Il passe en général en moins de 2 semaines.',
      'Si la tristesse, l’angoisse ou le manque d’intérêt durent plus de 2 semaines, ce peut être une dépression du post-partum. Elle se soigne : parles-en.',
      "Si tu as des idées de te faire du mal ou de faire du mal à ton bébé, demande de l'aide tout de suite. Ce n'est pas ta faute.",
    ],
    pointsWo: [
      'Ci fan yi topp wasin bi, jigéen ñu bare dañuy jooy ci lu yomb te dañuy yegg ne dañu néew doole : mooy baby blues. Lu ëpp dafay wàcc laata 2 ayubés.',
      'Su naqar, tiit walla ñàkk bëgg dara weesoo 2 ayubés, mën na nekk dépression post-partum. Am na garab : waxal ko.',
      'Su la xalaat am ci gaañu sa bopp walla gaañu sa doom, laajal ndimbal léegi. Du sa tooñ.',
    ],
    links: [{ fr: 'Soutien et écoute', wo: 'Ndimbal ak déglu', route: '/soutien' }],
  },
  {
    id: 'contraception',
    icon: 'shield-check-outline',
    fr: 'Contraception et retour des règles',
    wo: 'Contraception ak dellusig règles',
    pointsFr: [
      'Une nouvelle grossesse est possible avant même le retour des règles.',
      "L'OMS conseille d'attendre au moins 2 ans avant une nouvelle grossesse, pour ta santé et celle du bébé.",
      "L'allaitement seul protège seulement si les 3 conditions sont réunies : bébé de moins de 6 mois, allaitement exclusif jour et nuit, pas de retour des règles.",
      'Plusieurs méthodes sont compatibles avec l’allaitement : parles-en lors de ta visite.',
    ],
    pointsWo: [
      'Beneen biir mën na am laata règles yi dellusi sax.',
      'OMS dafay digle nga xaar 2 at lu néew laata beneen biir, ngir sa wér ak wéru doom ji.',
      'Nàmpal rekk dafay aar su 3 sart yi ànd : doom ji amagul 6 weer, nàmpal rekk bëccëg ak guddi, règles yi dellusiwul.',
      'Ay pexe yu bare dañu dëppoo ak nàmpal : waxtaan ci bu ngay dem seetlu.',
    ],
    links: [{ fr: 'Mon parcours contraception', wo: 'Sama yoonu contraception', route: '/parcours-contraception' }],
  },
  {
    id: 'consult',
    icon: 'stethoscope',
    alert: true,
    fr: 'Signes d’alerte : consulte vite',
    wo: 'Màndarga yu jamp : demal seetlu gaaw',
    pointsFr: [
      'Saignement très abondant (une serviette trempée en moins d’une heure) ou gros caillots.',
      'Fièvre, frissons, ou pertes qui sentent mauvais.',
      'Maux de tête violents, vision trouble, convulsions, ou gonflement du visage et des mains.',
      'Douleur ou gonflement d’une jambe, douleur dans la poitrine ou essoufflement.',
      'Cicatrice rouge, chaude, qui coule ou qui s’ouvre.',
    ],
    pointsWo: [
      'Deret bu bare lool (benn serviette bu fees laata benn waxtu) walla deret yu dëgër yu mag.',
      'Yaram wu tàng, lox-lox, walla ndox yu xasaw.',
      'Bopp buy metti lool, gis gu lëndëm, sëgg-sëgg (convulsions), walla kanam ak loxo yu newi.',
      'Metit walla newi ci benn tànk, metit ci dënn walla noyyi bu jafe.',
      'Gaañu-gaañu bu xonq, bu tàng, buy wal walla buy ubbiku.',
    ],
    links: [
      { fr: "Numéros d'urgence", wo: 'Nimero yu jamp', route: '/urgence' },
      { fr: 'Trouver un lieu de santé', wo: 'Wut bérab faj', route: '/carte' },
    ],
  },
  {
    id: 'rest',
    icon: 'account-group-outline',
    fr: 'Repos et entourage',
    wo: 'Noppalu ak say mbokk',
    pointsFr: [
      'Les 40 jours de repos, quand ils sont possibles, aident à récupérer. Mange varié et bois beaucoup, surtout si tu allaites.',
      'Accepte l’aide pour le ménage, les repas et les aînés : ton rôle d’abord, c’est de te reposer et de t’occuper du bébé.',
      'Les exercices du périnée, quelques semaines après, aident à éviter les fuites urinaires.',
    ],
    pointsWo: [
      '40 fanu noppalu yi, su mënee am, dañuy dimbali yaram bi mu delloo doole. Lekkal lu bare te wuute te naan ndox bu bare, rawatina su ngay nàmpal.',
      'Nangul ndimbal ci liggéeyu kër, ñam ak mag yi : sa liggéey bu jëkk mooy noppalu ak topptoo doom ji.',
      'Yëngu yu périnée, ay ayubés ginnaaw, dañuy dimbali ngir moytu saw buy rot.',
    ],
    links: [{ fr: 'Lire : les 40 jours de repos', wo: 'Jàng : 40 fanu noppalu', route: '/bibliotheque/204' }],
  },
];

export const PROJET_BEBE_SECTIONS: ParcoursSection[] = [
  {
    id: 'prepare',
    icon: 'clipboard-text-outline',
    fr: 'Se préparer avant la grossesse',
    wo: 'Waajal laata biir',
    pointsFr: [
      "Commence l'acide folique (une vitamine) au moins 1 mois avant d'essayer : il protège le bébé de certaines malformations. Demande-le en centre de santé ou en pharmacie.",
      'Fais un bilan : vaccins (rubéole, tétanos), dépistages (VIH, syphilis, hépatite B), tension, diabète.',
      'Si tu as une maladie chronique ou un traitement au long cours, parles-en avant : certains doivent être adaptés.',
    ],
    pointsWo: [
      'Tàmbalil acide folique (benn vitamine) benn weer lu néew laata nga koy jéem : dafay aar doom ji ci yenn gàkkaay. Laaj ko ci bérab faj walla ci farmasi.',
      'Defal bilan : vaccin yi (rubéole, tétanos), seet yi (VIH, syphilis, hépatite B), tension, diabète.',
      'Su am nga feebar bu yàgg walla garab bu ngay jël bés bu nekk, waxal ko laata : yenn ci ñoom war nañu leen méngale.',
    ],
    links: [{ fr: 'Préparer ma consultation', wo: 'Waajal sama consultation', route: '/ma-consultation' }],
  },
  {
    id: 'fertile',
    icon: 'calendar-heart',
    fr: 'Ta période fertile',
    wo: 'Sa jamono bu mën a jur',
    pointsFr: [
      "L'ovulation a lieu environ 14 jours avant les règles suivantes. Les jours les plus fertiles sont les 5 jours avant et le jour de l'ovulation.",
      'Des rapports tous les 2 à 3 jours pendant le cycle suffisent : pas besoin de viser un jour précis.',
      'Note tes règles dans le suivi du cycle : l’app estime ta période fertile.',
    ],
    pointsWo: [
      'Ovulation dafay am lu tollu ci 14 fan laata règles yi topp. Fan yi gën a mën a jur mooy 5 fan yi ko jiitu ak bésu ovulation bi.',
      'Séy 2 ba 3 fan yu nekk ci weer wi doy na : soxlawul nga jublu benn bés.',
      'Bindal say règles ci wottu weer wi : app bi dafay xayma sa jamono bu mën a jur.',
    ],
    links: [{ fr: 'Ouvrir mon suivi du cycle', wo: 'Ubbi sama wottu weer', route: '/suivi' }],
  },
  {
    id: 'habits',
    icon: 'leaf',
    fr: 'Hygiène de vie',
    wo: 'Ni ngay dunde',
    pointsFr: [
      "Ne fume pas et évite l'alcool : ils diminuent la fertilité et sont dangereux pour le bébé.",
      'Mange varié, bouge régulièrement, et vise un poids qui te convient : trop ou pas assez de poids peut dérégler l’ovulation.',
      'Dors sous moustiquaire : le paludisme pendant la grossesse est dangereux.',
    ],
    pointsWo: [
      'Bul tux te moytul sangara : dañuy wàññi mën a jur te dañuy lor doom ji.',
      'Lekkal lu wuute, yëngal sa yaram, te am diis bu la jekk : diis bu ëpp walla bu néew mën na yàq ovulation.',
      'Nelawal ci biir moustiquaire : sibbiru ci biir dafa am njàqare.',
    ],
  },
  {
    id: 'partner',
    icon: 'account-multiple-outline',
    fr: 'Ton partenaire aussi',
    wo: 'Sa jëkkër itam',
    pointsFr: [
      "Les difficultés à concevoir viennent aussi souvent de l'homme que de la femme.",
      'Ton partenaire peut faire un bilan (spermogramme) : c’est simple et ce n’est pas une honte.',
      'Tabac, alcool, chaleur excessive et certaines infections diminuent aussi la fertilité masculine.',
    ],
    pointsWo: [
      'Jafe-jafe ci am doom mën na jóge ci góor gi ni mu mën a jóge ci jigéen ji.',
      'Sa jëkkër mën na def bilan (spermogramme) : yomb na te du gàcce.',
      'Tux, sangara, tàngaay bu ëpp ak yenn feebar dañuy wàññi itam mën a jur ci góor gi.',
    ],
  },
  {
    id: 'consult',
    icon: 'stethoscope',
    alert: true,
    fr: 'Quand consulter ?',
    wo: 'Kañ laa wara dem seetlu ?',
    pointsFr: [
      'Après 12 mois de rapports réguliers sans grossesse, ou après 6 mois si tu as 35 ans ou plus.',
      'Plus tôt si tes règles sont très irrégulières ou absentes, très douloureuses, ou si tu as eu une infection génitale.',
      'Si tu sais avoir un SMOP (ex-SOPK) ou une endométriose.',
      'Retard de règles avec douleur forte d’un côté du ventre ou saignement : consulte en urgence (grossesse extra-utérine possible).',
    ],
    pointsWo: [
      'Ginnaaw 12 weer yu ngay séy te amul biir, walla 6 weer su am nga 35 at walla lu ko ëpp.',
      'Laata loolu su say règles doxul ci yoon bu wóor walla amul, di metti lool, walla su amoon nga feebaru jur.',
      'Su xam nga ne am nga SMOP (ex-SOPK) walla endométriose.',
      'Règles yu yàgg ak metit bu bare ci benn wetu biir walla deret : demal urgence (biir bu génn ci biir bi mën na am).',
    ],
    links: [
      { fr: 'Lire : Infertilité, causes et solutions', wo: 'Jàng : Ñàkk doom, li ko waral', route: '/bibliotheque/9' },
      { fr: 'Trouver un lieu de santé', wo: 'Wut bérab faj', route: '/carte' },
    ],
  },
  {
    id: 'pregnant',
    icon: 'baby-face-outline',
    fr: 'Si tu es enceinte',
    wo: 'Su dee am nga biir',
    pointsFr: [
      'Retard de règles, seins sensibles, nausées : fais un test de grossesse.',
      'Va à ta première consultation prénatale tôt, idéalement avant 12 semaines.',
      'Tu peux suivre ta grossesse semaine après semaine dans l’app.',
    ],
    pointsWo: [
      'Règles yu yàgg, ween yuy metti, xel mu tàqaliku : defal test biir.',
      'Demal sa seetlu bu jëkk ci biir bi gaaw, bu baax laata 12 ayubés.',
      'Mën nga topp sa biir ayubés ci ayubés ci app bi.',
    ],
    links: [{ fr: 'Suivre ma grossesse', wo: 'Topp sama biir', route: '/grossesse' }],
  },
];

export const CONTRACEPTION_SECTIONS: ParcoursSection[] = [
  {
    id: 'methods',
    icon: 'format-list-bulleted',
    fr: 'Les méthodes',
    wo: 'Pexe yi',
    pointsFr: [
      'Longue durée, sans y penser : implant (3 à 5 ans), stérilet hormonal (3 à 8 ans) ou au cuivre (jusqu’à 10 ans), selon le modèle. Ce sont les plus efficaces.',
      'Courte durée : pilule (chaque jour), injection (tous les 2 ou 3 mois), anneau ou patch.',
      'Préservatif masculin ou féminin : le seul qui protège aussi des IST et du VIH.',
      'Méthodes naturelles (calcul des jours, retrait) : beaucoup moins fiables.',
    ],
    pointsWo: [
      'Yu yàgg, te soxlawoo cee xalaat : implant (3 ba 5 at), stérilet bu hormone (3 ba 8 at) walla bu cuivre (ba 10 at), mu aju ci modèle bi. Ñoo gën a wóor.',
      'Yu gàtt : pilule (bés bu nekk), piqûre (2 walla 3 weer yu nekk), anneau walla patch.',
      'Préservatif bu góor walla bu jigéen : moom rekk moo aar itam ci IST ak VIH.',
      'Pexe yu cosaan (waññ fan yi, génne) : wóoruñu lu bare.',
    ],
    links: [{ fr: 'Lire : Choisir sa méthode', wo: 'Jàng : Tànn sa pexe', route: '/bibliotheque/1' }],
  },
  {
    id: 'choose',
    icon: 'scale-balance',
    fr: 'Choisir ce qui te convient',
    wo: 'Tànn li la jekk',
    pointsFr: [
      'Pense à ce qui compte pour toi : ne pas y penser chaque jour, la discrétion, l’allaitement, tes règles, ton envie d’enfant plus tard.',
      'Une professionnelle vérifie avec toi ta santé (tension, maladies, traitements) pour éviter une méthode qui ne te convient pas.',
      "C'est ton choix, et tu as le droit d'en changer à tout moment.",
    ],
    pointsWo: [
      'Xalaatal li am solo ci yaw : bañ ci xalaat bés bu nekk, sutura, nàmpal, say règles, sa bëgg am doom ëllëg.',
      'Benn liggéeykat ci wér-gu-yaram dina seet ak yaw sa wér (tension, feebar, garab) ngir moytu pexe bu la jekkul.',
      'Sa tànn la, te am nga sañ-sañ soppi ko saa su la neexee.',
    ],
    links: [{ fr: 'Lire : Contraception et couple', wo: 'Jàng : Contraception ak séy', route: '/bibliotheque/208' }],
  },
  {
    id: 'pill',
    icon: 'pill',
    fr: 'Pilule : en cas d’oubli',
    wo: 'Pilule : su nga fàttee',
    pointsFr: [
      "Prends le comprimé oublié dès que tu y penses, même si tu en prends 2 le même jour, puis continue à l'heure habituelle.",
      'Selon ta pilule, au-delà d’un certain retard, elle ne protège plus : utilise un préservatif pendant 7 jours. Lis la notice ou demande en pharmacie.',
      'Si tu as eu un rapport dans les jours précédant l’oubli, pense à la contraception d’urgence.',
      'Un rappel quotidien t’aide à ne pas oublier.',
    ],
    pointsWo: [
      'Jëlal comprimé bi nga fàtte saa su la fàttaliku, su dee 2 nga jël ci benn bés sax, te wéyal ci sa waxtu bu miin.',
      'Ci sa pilule, su yàggee ba weesu, du aar ba noppi : jëfandikoo préservatif 7 fan. Jàngal notice bi walla laaj ci farmasi.',
      'Su séy nga ci fan yi jiitu fàtte bi, xalaatal ci contraception bu jamp.',
      'Fàttali bés bu nekk dafay dimbali ngir bañ a fàtte.',
    ],
    links: [
      { fr: 'Lire : La pilule', wo: 'Jàng : Pilule', route: '/bibliotheque/202' },
      { fr: 'Régler mes rappels', wo: 'Defar sama fàttali', route: '/parametres' },
    ],
  },
  {
    id: 'emergency',
    icon: 'clock-alert-outline',
    fr: 'Contraception d’urgence',
    wo: 'Contraception bu jamp',
    pointsFr: [
      "Après un rapport sans protection ou un accident (préservatif qui craque, oubli), la pilule d'urgence se prend le plus tôt possible : jusqu'à 3 à 5 jours selon le type.",
      "Le stérilet au cuivre posé dans les 5 jours est la méthode d'urgence la plus efficace.",
      "Elle se trouve en pharmacie ou en centre de santé. Ce n'est pas un avortement et elle ne rend pas stérile.",
    ],
    pointsWo: [
      'Ginnaaw séy bu amul aar walla jafe-jafe (préservatif bu xottiku, fàtte), pilule bu jamp dañu koy jël ci lu gën a gaaw : ba 3 ba 5 fan ci ni mu deme.',
      'Stérilet bu cuivre bu ñu def ci 5 fan yi moo gën a wóor ci pexe yu jamp yi.',
      'Mën nga ko am ci farmasi walla ci bérab faj. Du avortement te du tax nga ñàkk doom.',
    ],
    links: [{ fr: "Lire : Contraception d'urgence", wo: 'Jàng : Contraception bu jamp', route: '/bibliotheque/17' }],
  },
  {
    id: 'effects',
    icon: 'information-outline',
    fr: 'Effets possibles',
    wo: 'Li mën a am',
    pointsFr: [
      'Les premiers mois, des saignements irréguliers ou des règles qui changent sont fréquents, surtout avec l’implant, l’injection ou le stérilet hormonal.',
      'Cela ne veut pas dire que la méthode ne marche pas. Si cela te gêne, parles-en : une autre méthode peut mieux te convenir.',
    ],
    pointsWo: [
      'Ci weer yu jëkk yi, deret yu doxul ci yoon walla règles yuy soppiku dañu bare, rawatina ak implant, piqûre walla stérilet bu hormone.',
      'Loolu tekkiwul ne pexe bi doxul. Su la sonal, waxal ko : beneen pexe mën na la gën a jekk.',
    ],
  },
  {
    id: 'consult',
    icon: 'stethoscope',
    alert: true,
    fr: 'Quand consulter ?',
    wo: 'Kañ laa wara dem seetlu ?',
    pointsFr: [
      'Sous contraception hormonale : douleur ou gonflement d’une jambe, douleur dans la poitrine, essoufflement, maux de tête violents ou vision trouble.',
      'Après la pose d’un stérilet : douleur forte au ventre, fièvre ou pertes qui sentent mauvais.',
      'Retard de règles : fais un test de grossesse.',
      'Implant : douleur, rougeur au bras, ou tu ne le sens plus sous la peau.',
    ],
    pointsWo: [
      'Ak contraception bu hormone : metit walla newi ci benn tànk, metit ci dënn, noyyi bu jafe, bopp buy metti lool walla gis gu lëndëm.',
      'Ginnaaw bu ñu defee stérilet : metit bu bare ci biir, yaram wu tàng walla ndox yu xasaw.',
      'Règles yu yàgg : defal test biir.',
      'Implant : metit, xonq ci loxo bi, walla nga dul ko yegg ci suufu der bi.',
    ],
    links: [{ fr: 'Trouver un lieu de santé', wo: 'Wut bérab faj', route: '/carte' }],
  },
];

export const REGLES_DOULOUREUSES_SECTIONS: ParcoursSection[] = [
  {
    id: 'normal',
    icon: 'help-circle-outline',
    fr: 'Ce qui est normal, ce qui ne l’est pas',
    wo: 'Li baax ak li baaxul',
    pointsFr: [
      'Des crampes pendant 1 à 2 jours, qui passent avec la chaleur ou le repos : c’est fréquent.',
      "Une douleur qui t'empêche d'aller à l'école ou au travail, qui ne passe pas avec les gestes habituels ou qui s'aggrave avec les années : ce n'est pas normal.",
      'Douleur pendant les rapports, en allant aux toilettes pendant les règles, ou règles très abondantes : parles-en.',
      "Tu n'exagères pas : ta douleur compte.",
    ],
    pointsWo: [
      'Crampes 1 ba 2 fan, yuy wàcc ak tàngaay walla noppalu : dañu bare.',
      'Metit bu la tere dem lekkool walla liggéey, bu dul wàcc ak li nga miin def walla buy yokku at mu jot : baaxul.',
      'Metit bu ñuy séy, bu ngay dem wanag ci règles yi, walla règles yu bare lool : waxal ko.',
      'Do yokk : sa metit am na solo.',
    ],
  },
  {
    id: 'endometriosis',
    icon: 'flower-outline',
    fr: 'L’endométriose',
    wo: 'Endométriose',
    pointsFr: [
      "Un tissu qui ressemble à la paroi de l'utérus se trouve en dehors de l'utérus et provoque douleur et inflammation.",
      "Elle touche environ 1 femme sur 10 en âge d'avoir des enfants. Il faut souvent des années avant d’avoir le diagnostic.",
      'Elle peut rendre plus difficile d’avoir un enfant, mais beaucoup de femmes atteintes en ont.',
    ],
    pointsWo: [
      'Benn der bu mel ni der bu biir bi (utérus) dafa nekk ci biti biir bi te dafay indi metit ak newi.',
      'Dafay laal lu tollu ci benn jigéen ci fukk ci jigéen ñi mën a am doom. Lu ëpp, dafay yàgg ay at laata ñu koy xam.',
      'Mën na tax am doom gën a jafe, waaye jigéen ñu bare ñu am ko am nañu doom.',
    ],
    links: [{ fr: "Lire : L'endométriose", wo: 'Jàng : Endométriose', route: '/bibliotheque/125' }],
  },
  {
    id: 'smop',
    icon: 'sync-alert',
    fr: 'Le SMOP (ex-SOPK)',
    wo: 'SMOP (ex-SOPK)',
    pointsFr: [
      'Signes possibles : règles irrégulières ou absentes, poils en excès, acné, prise de poids, difficulté à avoir un enfant.',
      'Le diagnostic se fait avec un examen, une prise de sang et parfois une échographie.',
      'Bouger et bien manger aident beaucoup, et des traitements existent selon tes besoins.',
    ],
    pointsWo: [
      'Màndarga yi mën a am : règles yu doxul ci yoon walla amul, kawar yu bare, bouton, yaram buy yokku, jafe-jafe ci am doom.',
      'Dañu koy xam ak benn natt, seetu deret ak yenn saa échographie.',
      'Yëngu ak lekk bu baax dañuy dimbali lu bare, te am na ay garab ci li nga soxla.',
    ],
    links: [{ fr: 'Lire : Le SMOP', wo: 'Jàng : SMOP', route: '/bibliotheque/124' }],
  },
  {
    id: 'relief',
    icon: 'leaf',
    fr: 'Se soulager',
    wo: 'Wàññi metit bi',
    pointsFr: [
      'Chaleur sur le bas du ventre (bouillotte, serviette chaude), bain chaud.',
      'Activité douce : marche, étirements, respiration lente.',
      "Repos quand c'est possible, et une alimentation variée.",
      "Des traitements contre la douleur et des traitements hormonaux existent : demande conseil plutôt que d'attendre.",
    ],
    pointsWo: [
      'Tàngaay ci suufu biir bi (bouillotte, serviette bu tàng), sangu ak ndox mu tàng.',
      'Yëngu yu woyof : dox, tàlli yaram, noyyi ndànk.',
      'Noppalu su mënee am, ak lekk bu wuute.',
      'Am na garab yu wàññi metit ak garab yu hormone : laajal ndigal te bul xaar.',
    ],
  },
  {
    id: 'journal',
    icon: 'notebook-edit-outline',
    fr: 'Noter sa douleur',
    wo: 'Bind sa metit',
    pointsFr: [
      'Chaque jour de règles, note ta douleur de 0 à 10, son endroit, l’abondance des règles et ce qu’elle t’empêche de faire.',
      'Ces notes aident beaucoup la professionnelle de santé à comprendre et à décider des examens.',
      'Examens possibles : examen gynécologique, échographie pelvienne, prise de sang, parfois IRM.',
    ],
    pointsWo: [
      'Bés bu nekk ci règles yi, bindal sa metit ci 0 ba 10, fu mu nekk, ni règles yi bare ak li mu la tere def.',
      'Bind yii dañuy dimbali lu bare liggéeykat ci wér-gu-yaram ngir mu xam te tànn natt yi.',
      'Natt yi mën a am : natt jigéen, échographie, seetu deret, yenn saa IRM.',
    ],
    links: [
      { fr: 'Noter dans mon suivi du cycle', wo: 'Bind ci sama wottu weer', route: '/suivi' },
      { fr: 'Préparer ma consultation', wo: 'Waajal sama consultation', route: '/ma-consultation' },
    ],
  },
  {
    id: 'consult',
    icon: 'stethoscope',
    alert: true,
    fr: 'Consulte en urgence si',
    wo: 'Demal urgence su',
    pointsFr: [
      'Douleur au ventre brutale et très forte, avec malaise ou évanouissement.',
      'Douleur avec fièvre ou pertes qui sentent mauvais.',
      'Douleur d’un côté du ventre avec un retard de règles : une grossesse extra-utérine est possible, c’est une urgence.',
      'Saignement si abondant que tu changes de protection toutes les heures, ou avec étourdissements.',
    ],
    pointsWo: [
      'Metit ci biir bu ñëw ci saa si te bare lool, ak xel mu dem walla daanu.',
      'Metit ak yaram wu tàng walla ndox yu xasaw.',
      'Metit ci benn wetu biir ak règles yu yàgg : biir bu génn ci biir bi mën na am, jamp la.',
      'Deret bu bare ba ngay soppi sa aar waxtu bu nekk, walla ak ñaq-ñaq.',
    ],
    links: [
      { fr: "Numéros d'urgence", wo: 'Nimero yu jamp', route: '/urgence' },
      { fr: 'Lire : la grossesse extra-utérine', wo: 'Jàng : biir bu génn ci biir bi', route: '/bibliotheque/116' },
    ],
  },
];

export const PARCOURS_SECTIONS = {
  postpartum: POSTPARTUM_SECTIONS,
  projetBebe: PROJET_BEBE_SECTIONS,
  contraception: CONTRACEPTION_SECTIONS,
  reglesDouloureuses: REGLES_DOULOUREUSES_SECTIONS,
};
