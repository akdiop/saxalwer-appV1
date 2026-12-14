// « Mon parcours ménopause » : module pour les femmes de 35-49 ans qui
// approchent de la ménopause et les 50 ans et plus. Repères tirés de la fiche
// OMS « Ménopause » (2024) et des recommandations de la Menopause Society
// (NAMS) et de la FSRH (contraception à la périménopause).
// Pas de nom de médicament : les traitements se discutent avec une
// professionnelle de santé. À faire valider par la relectrice médicale ;
// textes wolof à faire relire par une locutrice native.

import type { ParcoursSection } from '../components/ParcoursModule';

export const MENOPAUSE_SECTIONS: ParcoursSection[] = [
  {
    id: 'what',
    icon: 'white-balance-sunny',
    fr: "C'est quoi, la ménopause ?",
    wo: 'Lan mooy ménopause ?',
    pointsFr: [
      "C'est l'arrêt définitif des règles, parce que les ovaires ne libèrent plus d'ovule. On parle de ménopause après 12 mois de suite sans règles.",
      'Elle arrive le plus souvent entre 45 et 55 ans. Avant, pendant quelques années (la périménopause), les règles deviennent irrégulières.',
      "C'est une étape naturelle de la vie, pas une maladie. Beaucoup de femmes la vivent comme le début d'une nouvelle liberté.",
    ],
    pointsWo: [
      'Mooy bu règles yi taxawee ba fàww, ndax ovaire yi duñu génne nen (ovule) ba noppi. Ñu ngi koy wax ménopause ginnaaw 12 weer yu toftaloo te amul règles.',
      'Lu ëpp, dafay ñëw diggante 45 ak 55 at. Laata loolu, ay at (périménopause), règles yi duñu dox ci yoon bu wóor.',
      'Ab tappaat bu dëgg la ci dund gi, du feebar. Jigéen ñu bare dañu koy dund niki tàmbalibu benn ndogal bu bees.',
    ],
  },
  {
    id: 'signs',
    icon: 'thermometer',
    fr: 'Les changements possibles',
    wo: 'Coppite yi mën a am',
    pointsFr: [
      "Bouffées de chaleur et sueurs la nuit : une chaleur soudaine qui monte au visage et au cou, pendant quelques minutes.",
      "Sommeil plus léger, fatigue, humeur qui change plus vite, irritabilité ou tristesse.",
      'Sécheresse vaginale, gêne ou douleur pendant les rapports, envies d’uriner plus fréquentes.',
      'Douleurs aux articulations, peau plus sèche, prise de poids autour du ventre.',
      "Chaque femme est différente : certaines n'ont presque rien, d'autres sont très gênées. Si c'est ton cas, des traitements existent (hormonaux ou non) : parles-en à une professionnelle de santé.",
    ],
    pointsWo: [
      'Tàngaay buy yéeg ak tooy ci guddi : tàngaay buy ñëw ci saa si ci kanam ak ci baat, ay simili.',
      'Nelaw bu woyof, sonn, xel muy soppiku gaaw, mer walla naqar.',
      'Wow ci bunt bi (sécheresse vaginale), metit bu ñuy séy, soxla saw bu bare.',
      'Metit ci ay jant, der bu wow, yaram buy yokku ci biir.',
      'Jigéen ju nekk am na sa yoon : ñenn amuñu dara, ñeneen dañuy sonn lool. Su dee yaw, am na ay pexe (hormone walla yeneen) : waxal ak benn liggéeykat ci wér-gu-yaram.',
    ],
  },
  {
    id: 'daily',
    icon: 'leaf',
    fr: 'Au quotidien',
    wo: 'Bés bu nekk',
    pointsFr: [
      "Bouffées de chaleur : vêtements légers en plusieurs couches, un éventail, de l'eau fraîche. Note ce qui les déclenche (café, alcool, plats très épicés, stress) pour l'éviter.",
      'Bouger chaque jour : 30 minutes de marche rapide, la danse ou les travaux qui font bouger aident le sommeil, l’humeur, les os et le cœur.',
      'Sommeil : se coucher à heure fixe, chambre aérée, éviter les écrans et le café le soir.',
      "Sécheresse vaginale : un lubrifiant à base d'eau aide pendant les rapports. En parler avec ton partenaire rend les choses plus simples.",
      'Prendre du temps pour soi : la respiration lente, la prière ou la méditation calment le stress.',
    ],
    pointsWo: [
      'Tàngaay buy yéeg : solal yére yu woyof te bare, am benn éventail, naan ndox mu sedd. Bindal li koy indi (kafe, sangara, ñam yu bare piment, stress) ngir moytu ko.',
      'Yëngu bés bu nekk : 30 simili ci dox bu gaaw, fecc walla liggéey yuy yëngal yaram dañuy dimbali nelaw, xel, yax yi ak xol bi.',
      'Nelaw : tëdd ci benn waxtu, néeg bu am ngelaw, moytu ekraan ak kafe ci ngoon.',
      'Wow ci bunt bi : lubrifiant bu ñu def ak ndox dafay dimbali bu ñuy séy. Waxtaan ci ak sa jëkkër dafay yombal lépp.',
      'Jël sa jot : noyyi ndànk, julli walla méditation dañuy dalal stress.',
    ],
  },
  {
    id: 'bones-heart',
    icon: 'heart-pulse',
    fr: 'Prendre soin de ses os et de son cœur',
    wo: 'Topptoo sa yax ak sa xol',
    pointsFr: [
      "Après la ménopause, les os deviennent plus fragiles (ostéoporose) et le risque de maladies du cœur augmente.",
      'Calcium : lait, yaourt, fromage, petits poissons mangés avec les arêtes (sardines), légumes à feuilles vertes.',
      'Vitamine D : un peu de soleil sur les bras chaque jour.',
      'Marcher et porter des charges légères renforcent les os. Ne pas fumer protège le cœur et les os.',
      'Fais contrôler ta tension, ton sucre dans le sang (diabète) et ton cholestérol.',
    ],
    pointsWo: [
      'Ginnaaw ménopause, yax yi dañuy gën a yomb a toj (ostéoporose) te feebaru xol dafay gën a mën a am.',
      'Calcium : meew, soow, fromage, jën yu ndaw yu ñuy lekk ak seen yax (sardine), xob yu wert.',
      'Vitamine D : tuuti jant ci say loxo bés bu nekk.',
      'Dox ak yenu yëf yu woyof dañuy dëgëral yax yi. Bul tux, dafay aar xol bi ak yax yi.',
      'Natal sa tension, sukkar ci deret (diabète) ak sa cholestérol.',
    ],
  },
  {
    id: 'checkups',
    icon: 'clipboard-check-outline',
    fr: 'Les examens à faire',
    wo: 'Natt yi nga wara def',
    pointsFr: [
      "Dépistage du cancer du col de l'utérus (frottis ou test HPV), selon le calendrier proposé par ton centre de santé.",
      "Examen des seins chaque année par une professionnelle de santé, et une mammographie quand c'est possible. Continue l’autopalpation chaque mois.",
      'Tension artérielle, sucre dans le sang et cholestérol, au moins une fois par an.',
    ],
    pointsWo: [
      'Seet cancer bu col de l’utérus (frottis walla test HPV), ci kalendriye bi sa bérab faj di la jox.',
      'Natt ween yi at mu nekk ak benn liggéeykat ci wér-gu-yaram, ak mammographie su mënee am. Wéyal autopalpation weer wu nekk.',
      'Tension, sukkar ci deret ak cholestérol, benn yoon ci at mu nekk lu néew.',
    ],
    links: [
      { fr: 'Préparer ma consultation', wo: 'Waajal sama consultation', route: '/ma-consultation' },
      { fr: "Apprendre l'autopalpation", wo: 'Jàng autopalpation', route: '/bibliotheque/245' },
    ],
  },
  {
    id: 'contraception',
    icon: 'shield-check-outline',
    fr: 'Contraception : jusqu’à quand ?',
    wo: 'Contraception : ba kañ ?',
    pointsFr: [
      'Tant que les règles ne sont pas arrêtées depuis assez longtemps, une grossesse reste possible, même si elles sont irrégulières.',
      'Garde une contraception jusqu’à 12 mois sans règles après 50 ans, ou 24 mois sans règles avant 50 ans.',
      'Demande conseil : certaines méthodes masquent les règles, et une professionnelle t’aidera à savoir quand arrêter.',
    ],
    pointsWo: [
      'Su règles yi taxawul ba yàgg, biir mën na am, su règles yi doxul ci yoon bu wóor sax.',
      'Wéyal contraception ba 12 weer yu amul règles ginnaaw 50 at, walla 24 weer yu amul règles laata 50 at.',
      'Laajal : yenn pexe dañuy nëbb règles yi, te benn liggéeykat ci wér-gu-yaram dina la dimbali ngir xam kañ nga koy bàyyi.',
    ],
  },
  {
    id: 'consult',
    icon: 'stethoscope',
    alert: true,
    fr: 'Quand consulter ?',
    wo: 'Kañ laa wara dem seetlu ?',
    pointsFr: [
      "Un saignement après 12 mois sans règles : il faut toujours consulter, même s'il est léger.",
      'Des règles très abondantes, qui durent plus de 7 jours, ou des saignements entre les règles.',
      'Des bouffées de chaleur, un sommeil ou une humeur qui t’empêchent de vivre normalement.',
      "Une tristesse qui dure plus de 2 semaines, ou des idées noires : parles-en vite, tu n'es pas seule.",
      'Douleur dans la poitrine, essoufflement soudain, faiblesse d’un côté du corps : appelle les urgences.',
    ],
    pointsWo: [
      'Deret ginnaaw 12 weer yu amul règles : war nga dem seetlu saa su nekk, su dee tuuti sax.',
      'Règles yu bare lool, yuy weesu 7 fan, walla deret diggante règles yi.',
      'Tàngaay buy yéeg, nelaw walla xel mu la tere dund ni nga miin.',
      'Naqar bu weesu 2 ayubés, walla xalaat yu ñuul : waxal ko gaaw, du yaw kese.',
      'Metit ci dënn, noyyi bu jafe ci saa si, néew doole ci benn wet ci yaram : wooyal urgence.',
    ],
    links: [
      { fr: 'Trouver un lieu de santé', wo: 'Wut bérab faj', route: '/carte' },
      { fr: "Numéros d'urgence", wo: 'Nimero yu jamp', route: '/urgence' },
    ],
  },
  {
    id: 'talk',
    icon: 'account-heart-outline',
    fr: 'En parler',
    wo: 'Waxtaan ci',
    pointsFr: [
      "La ménopause n'est pas un sujet honteux. En parler avec ses sœurs, ses amies ou une Bajenu Gox aide à se sentir moins seule.",
      'Une sage-femme, une gynécologue ou un médecin peuvent t’accompagner et adapter les solutions à ta situation.',
      "Tu peux aussi poser tes questions à l'assistant SaxalWér, en toute discrétion.",
    ],
    pointsWo: [
      'Ménopause du lu gàcce. Waxtaan ci ak say jigéen, say xarit walla benn Bajenu Gox dafay tax nga gën a yegg ne do kenn.',
      'Sage-femme, gynécologue walla doktoor mën nañu la ànd te méngale pexe yi ak sa mbir.',
      'Mën nga itam laaj assistant SaxalWér bi say laaj, ci sutura.',
    ],
    links: [
      { fr: "Poser une question à l'assistant", wo: 'Laaj assistant bi', route: '/chat' },
      { fr: 'Lire : Sommeil, humeur et ménopause', wo: 'Jàng : Nelaw, xel ak ménopause', route: '/bibliotheque/21' },
    ],
  },
];
