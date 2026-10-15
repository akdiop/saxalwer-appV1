import { Ionicons } from '@expo/vector-icons';

export type TutorialStep = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  titleFr: string;
  titleWo: string;
  descFr: string;
  descWo: string;
  tipFr: string;
  tipWo: string;
  color: string;
};

export const tutorialSteps: TutorialStep[] = [
  {
    id: 'dashboard',
    icon: 'home-outline',
    titleFr: 'Ton accueil',
    titleWo: 'Sa xët wu njëkk',
    descFr: 'Ton espace adapté à ton âge et à ta situation : le parcours qui te correspond, des suggestions et tes accès rapides. En haut, le bouton FR / WO change la langue en un geste.',
    descWo: 'Sa bérab bu méngoo ak sa at ak sa mbir : yoon wi la jekk, ay xalaat ak say jotu gaaw. Ci kaw, bouton FR / WO bi dafay soppi làkk bi ci benn yoon.',
    tipFr: 'Astuce : au début, l’accès rapide est vide. Touche « Choisis tes raccourcis maintenant » pour y mettre ce qui te sert le plus.',
    tipWo: 'Astuce : ci njëlbéen, jotu gaaw yi amul dara. Bësal « Tànnal sa jotu gaaw léegi » ngir def fa li la gëna jariñ.',
    color: '#1A3C34',
  },
  {
    id: 'assistant',
    icon: 'chatbubble-ellipses-outline',
    titleFr: 'Assistant SaxalWér',
    titleWo: 'Jàppale SaxalWér',
    descFr: 'Pose tes questions sur ta santé, par écrit ou à voix haute. L’assistant répond simplement, propose des articles et t’oriente vers une professionnelle si besoin. Il ne pose jamais de diagnostic.',
    descWo: 'Laajal say laaj ci sa wér-gu-yaram, ci bind walla ci baat. Assistant bi dafay tontu ci lu leer, jox la ay jàngale te jubbanti la ci benn liggéeykat su soxlaa. Du def diagnostic.',
    tipFr: 'Le bouton téléphone en haut lance le mode appel : tu parles, il répond à voix haute.',
    tipWo: 'Bouton telefon bi ci kaw dafay tàmbali mode woote : yaw ngay wax, mu tontu la ci baat.',
    color: '#2D4B42',
  },
  {
    id: 'parcours',
    icon: 'map-outline',
    titleFr: 'Mes parcours',
    titleWo: 'Sama yoon yi',
    descFr: 'Un parcours pour chaque étape : premières règles, règles douloureuses, contraception, projet bébé, grossesse, post-partum, ménopause. L’essentiel, des conseils et un encadré « Quand consulter ».',
    descWo: 'Benn yoon ci jamono ju nekk : règles yu jëkk, règles yuy metti, contraception, yéene am doom, biir, ginnaaw wasin, ménopause. Li am solo, ay digal ak « Kañ laa wara dem seetlu ».',
    tipFr: 'Le parcours qui te correspond est proposé sur l’accueil. Les autres sont dans le menu, « Mes parcours ».',
    tipWo: 'Yoon wi la jekk mu ngi ci sa xët wu njëkk. Yeneen yi ñu ngi ci menu bi, « Sama yoon yi ».',
    color: '#B5622A',
  },
  {
    id: 'cycle',
    icon: 'pulse-outline',
    titleFr: 'Suivi de cycle',
    titleWo: 'Topp weer wi',
    descFr: 'Note tes règles, tes symptômes et ton humeur jour après jour. L’app estime tes phases (règles prévues, période fertile) et te donne des conseils selon les symptômes notés.',
    descWo: 'Bindal say règles, say symptômes ak ni nga tollu bés bu nekk. App bi dafay xayma say jamono (règles yu ñëw, jamono bu mën a jur) te dafay jox ay digal ci say symptômes.',
    tipFr: 'Plus tu notes, mieux tu connais ton rythme, et ces notes aident beaucoup en consultation.',
    tipWo: 'Lu nga gëna bind, ngay gëna xam sa yoon, te bind yooyu dañuy dimbali lu bare ci xayma.',
    color: '#A65D40',
  },
  {
    id: 'consultation',
    icon: 'clipboard-outline',
    titleFr: 'Ma consultation',
    titleWo: 'Sama xayma',
    descFr: 'Prépare tes questions avant un rendez-vous, note ce qui te retient d’y aller et garde tes notes après. Tout reste sur ton téléphone.',
    descWo: 'Waajal say laaj laata rendez-vous, bind li la tere dem te denc say bind ginnaaw. Lépp dafay des ci sa telefon.',
    tipFr: 'Tu peux aussi enregistrer une note vocale si tu préfères parler qu’écrire.',
    tipWo: 'Mën nga itam bind ci baat su la gëna neex wax ba bind.',
    color: '#D4AF37',
  },
  {
    id: 'map',
    icon: 'location-outline',
    titleFr: 'Centres de santé & urgences',
    titleWo: 'Bérab faj yi & jamp',
    descFr: 'Trouve les structures de santé proches de toi au Sénégal, filtre par service. L’écran Urgence réunit les numéros à appeler : SAMU 1515, pompiers 18, police 17, gendarmerie 123, Allô 116 pour les violences.',
    descWo: 'Wut bérab faj yi jege la ci Senegaal, tànn ci service yi. Xëtu Jamp bi dafa dajale limu woote yi : SAMU 1515, sapëur-pompier 18, police 17, gendarmerie 123, Allô 116 ngir fitna.',
    tipFr: 'En cas de danger immédiat, appelle sans attendre : l’app ne remplace pas les secours.',
    tipWo: 'Su am njàqare ci saa si, woo bu dul xaar : app bi du wuutu ndimbal yu jamp yi.',
    color: '#9C2F1F',
  },
  {
    id: 'library',
    icon: 'book-outline',
    titleFr: 'Bibliothèque & glossaire',
    titleWo: 'Bibliothèque & baatujaŋ',
    descFr: 'Des articles en français et en wolof, à lire ou à écouter : contraception, grossesse, ménopause, IST, fertilité… Et un glossaire de plus de 180 termes expliqués simplement.',
    descWo: 'Ay jàngale ci français ak ci wolof, ngir jàng walla déglu : contraception, biir, ménopause, IST, fertilité… Ak baatujaŋ bu ëpp 180 baat yu ñu leeral.',
    tipFr: 'Ajoute un article en favori pour le retrouver dans ton profil.',
    tipWo: 'Defal benn jàngale ci say bànneex ngir gis ko ci sa profil.',
    color: '#1A3C34',
  },
  {
    id: 'discrete-security',
    icon: 'eye-off-outline',
    titleFr: 'Discrétion & sécurité',
    titleWo: 'Sutura & kaaraange',
    descFr: 'Le bouton œil en bas à droite masque l’écran en un geste. Tes données restent sur ton téléphone. Dans les Paramètres, tu peux activer le mode discret et un code d’ouverture.',
    descWo: 'Bouton bët bi ci suuf ci ndijoor dafay nëbb ekraan bi ci benn yoon. Say xibaar dañuy des ci sa telefon. Ci Paramètres yi, mën nga taal mode nëbbu ak ab code ngir ubbi.',
    tipFr: 'Avec le code, tu peux aussi utiliser Face ID ou ton empreinte si ton téléphone le permet.',
    tipWo: 'Ak code bi, mën nga itam jëfandikoo Face ID walla sa bët-baaraam su sa telefon mënee.',
    color: '#4A2F27',
  },
  {
    id: 'menu-navigation',
    icon: 'settings-outline',
    titleFr: 'Menu & Paramètres',
    titleWo: 'Menu & Paramètres',
    descFr: 'Le menu en haut à droite mène à toutes les rubriques. Sa roue dentée ouvre les Paramètres : langue, mode simplifié (grands boutons, micro), mode écoute, notifications, sauvegarde de tes données.',
    descWo: 'Menu bi ci kaw ci ndijoor dafay yóbbu ci lépp. Roue bi ci moom dafay ubbi Paramètres yi : làkk, mode woyof (bouton yu mag, micro), mode déglu, xibaar, denc say xibaar.',
    tipFr: 'Tu peux revoir ce tutoriel à tout moment depuis Paramètres › Aide.',
    tipWo: 'Mën nga xoolaat njàngale bii saa su la neexee ci Paramètres › Ndimbal.',
    color: '#2D4B42',
  },
];
