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
    titleWo: 'Sa xëtu dalal',
    descFr: 'Ton espace adapté à ton âge et à ta situation : le parcours qui te correspond, des suggestions et tes accès rapides. En haut, le bouton FR / WO change la langue en un geste.',
    descWo: 'Sa bérab bu dëppoo ak sa at ak sa mbir : yoon wi la gën a jekk, ay xalaat ak say jot-gaaw. Ci kaw, butoŋ FR / WO bi day soppi làkk bi ci benn bës.',
    tipFr: 'Astuce : au début, l’accès rapide est vide. Touche « Choisis tes raccourcis maintenant » pour y mettre ce qui te sert le plus.',
    tipWo: 'Xelal : ci tàmbali gi, jot-gaaw yi dara nekku ci. Bësal « Tànnal say jot-gaaw léegi » ngir def ci li la gën a jariñ.',
    color: '#1A3C34',
  },
  {
    id: 'assistant',
    icon: 'chatbubble-ellipses-outline',
    titleFr: 'Assistant SaxalWér',
    titleWo: 'Assistant SaxalWér',
    descFr: 'Pose tes questions sur ta santé, par écrit ou à voix haute. L’assistant répond simplement, propose des articles et t’oriente vers une professionnelle si besoin. Il ne pose jamais de diagnostic.',
    descWo: 'Laajal say laaj ci sa wér-gu-yaram, ci mbind walla ci kàddu. Assistant bi day tontu ci anam gu yomb, di la digal ay article te di la jubbal ci ab liggéeykatu wér-gu-yaram su ko soxlaa. Du def diagnostic mukk.',
    tipFr: 'Le bouton téléphone en haut lance le mode appel : tu parles, il répond à voix haute.',
    tipWo: 'Butoŋu telefon bi ci kaw, day tàmbali mode woote : yaa ngi wax, mu tontu la ci kàddu.',
    color: '#2D4B42',
  },
  {
    id: 'parcours',
    icon: 'map-outline',
    titleFr: 'Mes parcours',
    titleWo: 'Samay yoon (parcours)',
    descFr: 'Un parcours pour chaque étape : premières règles, règles douloureuses, contraception, projet bébé, grossesse, post-partum, ménopause. L’essentiel, des conseils et un encadré « Quand consulter ».',
    descWo: 'Ab yoon ngir bépp tappu dund : weer yu njëkk, weer wu metti, contraception, yéeney doom, ëmb, ginnaaw wasin, ménopause. Li gën a am solo, ay digal ak ab wàll « Kañ la war a seeti doktoor ».',
    tipFr: 'Le parcours qui te correspond est proposé sur l’accueil. Les autres sont dans le menu, « Mes parcours ».',
    tipWo: 'Yoon wi la gën a jekk, ci xëtu dalal bi lañu ko joxe. Yeneen yi ci menu bi lañu nekk, ci « Mes parcours ».',
    color: '#B5622A',
  },
  {
    id: 'cycle',
    icon: 'pulse-outline',
    titleFr: 'Suivi de cycle',
    titleWo: 'Topp sa weer',
    descFr: 'Note tes règles, tes symptômes et ton humeur jour après jour. L’app estime tes phases (règles prévues, période fertile) et te donne des conseils selon les symptômes notés.',
    descWo: 'Bindal sa weer, say màndarga ak ni sa xol mel bés bu nekk. App bi day xayma say tappi weer (weer wi ñuy séentu, jamono ji nga man a ëmb) te di la digal aju ci màndarga yi nga bind.',
    tipFr: 'Plus tu notes, mieux tu connais ton rythme, et ces notes aident beaucoup en consultation.',
    tipWo: 'Lu nga gën a bind, ngay gën a xam sa yoon, te li nga bind day dimbali lool ci consultation.',
    color: '#A65D40',
  },
  {
    id: 'consultation',
    icon: 'clipboard-outline',
    titleFr: 'Ma consultation',
    titleWo: 'Sama consultation',
    descFr: 'Prépare tes questions avant un rendez-vous, note ce qui te retient d’y aller et garde tes notes après. Tout reste sur ton téléphone.',
    descWo: 'Waajal say laaj laata rendez-vous, bind li lay tere dem, te denc li ñu la wax ginnaaw. Lépp ci sa telefon lay des.',
    tipFr: 'Tu peux aussi enregistrer une note vocale si tu préfères parler qu’écrire.',
    tipWo: 'Mën nga itam denc ab bataaxalu kàddu soo gënee wax ba bind.',
    color: '#D4AF37',
  },
  {
    id: 'map',
    icon: 'location-outline',
    titleFr: 'Centres de santé & urgences',
    titleWo: 'Bérébi faju & lu jamp',
    descFr: 'Trouve les structures de santé proches de toi au Sénégal, filtre par service. L’écran Urgence réunit les numéros à appeler : SAMU 1515, pompiers 18, police 17, gendarmerie 123, Allô 116 pour les violences.',
    descWo: 'Gis bérébi faju yi la jege ci Senegaal, tànn ci service yi. Xëtu « Urgence » bi dajale na nimero yi ñuy woo : SAMU 1515, sapeur-pompiers 18, alkaati 17, gendarmerie 123, Allô 116 ngir fitna (violences).',
    tipFr: 'En cas de danger immédiat, appelle sans attendre : l’app ne remplace pas les secours.',
    tipWo: 'Su fekkee musiba la léegi, woo te bañ a xaar : app bi du wuutu ndimbalu urgence yi.',
    color: '#9C2F1F',
  },
  {
    id: 'library',
    icon: 'book-outline',
    titleFr: 'Bibliothèque & glossaire',
    titleWo: 'Bibliotek & glossaire',
    descFr: 'Des articles en français et en wolof, à lire ou à écouter : contraception, grossesse, ménopause, IST, fertilité… Et un glossaire de plus de 180 termes expliqués simplement.',
    descWo: 'Ay article ci faranse ak ci wolof, ngir jàng walla déglu : contraception, ëmb, ménopause, IST, fertilité… Ak ab glossaire bu am lu ëpp 180 baat yu ñu leeral ci anam gu yomb.',
    tipFr: 'Ajoute un article en favori pour le retrouver dans ton profil.',
    tipWo: 'Denc ab article ngir gis ko ci sa profil.',
    color: '#1A3C34',
  },
  {
    id: 'discrete-security',
    icon: 'eye-off-outline',
    titleFr: 'Discrétion & sécurité',
    titleWo: 'Sutura & kaaraange',
    descFr: 'Le bouton œil en bas à droite masque l’écran en un geste. Tes données restent sur ton téléphone. Dans les Paramètres, tu peux activer le mode discret et un code d’ouverture.',
    descWo: 'Butoŋu bët bi ci suuf ci ndijoor, day nëbb ekraan bi ci benn bës. Say xibaar ci sa telefon lañuy des. Ci Paramètres yi, mën nga ubbi mode nëbbu bi ak ab code ngir ubbi app bi.',
    tipFr: 'Avec le code, tu peux aussi utiliser Face ID ou ton empreinte si ton téléphone le permet.',
    tipWo: 'Ak code bi, mën nga itam jëfandikoo Face ID walla sa baaraam su sa telefon ko manee.',
    color: '#4A2F27',
  },
  {
    id: 'menu-navigation',
    icon: 'settings-outline',
    titleFr: 'Menu & Paramètres',
    titleWo: 'Menu & Paramètres',
    descFr: 'Le menu en haut à droite mène à toutes les rubriques. Sa roue dentée ouvre les Paramètres : langue, mode simplifié (grands boutons, micro), mode écoute, notifications, sauvegarde de tes données.',
    descWo: 'Menu bi ci kaw ci ndijoor, ci wàll yépp lay yóbbu. Mbege mi ci wetam day ubbi Paramètres yi : làkk, mode woyof (butoŋ yu mag, micro), mode déglu, yégle yi, denc say xibaar.',
    tipFr: 'Tu peux revoir ce tutoriel à tout moment depuis Paramètres › Aide.',
    tipWo: 'Mën nga xoolaat njàngale bii saa su la neexee ci Paramètres › Ndimbal.',
    color: '#2D4B42',
  },
];
