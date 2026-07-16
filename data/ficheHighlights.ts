import type { Ionicons } from '@expo/vector-icons';

export interface FicheHighlight {
	articleId: number;
	pill: string;
	pillWo?: string;
	subtitle: string;
	subtitleWo?: string;
	intro: string;
	introWo?: string;
	points: { icon: keyof typeof Ionicons.glyphMap; text: string; textWo?: string }[];
	retain: string;
	retainWo?: string;
	consult: string;
	consultWo?: string;
}

// Fiches structurées pour un premier lot d'articles prioritaires (rubriques
// Cycle & règles, Douleurs gynécologiques, IST, Contraception — cf.
// 01_Rubriques dans l'architecture de contenu). À étendre progressivement
// aux autres articles plutôt que de dupliquer un système de contenu parallèle.
export const FICHE_HIGHLIGHTS: FicheHighlight[] = [
	{
		articleId: 25,
		pill: 'Cycle & règles',
		pillWo: 'Weer gi & fajar',
		subtitle: 'Les repères essentiels, sans jargon.',
		subtitleWo: 'Njariñ yu am solo, ci baat yu woyof.',
		intro:
			'Le cycle menstruel rythme la vie reproductive. Le connaître aide à repérer ce qui est habituel pour soi — et ce qui mérite attention.',
		introWo:
			'Weer gi day taxawal dund gu am doom. Xam ko dina la dimbali ngir gis lu bés-bu-nekk ci sa yaram — ak lu warul woon a am solo.',
		points: [
			{ icon: 'calendar-outline', text: 'Un cycle dure en moyenne 28 jours ; entre 21 et 35 jours reste courant.', textWo: 'Weer gi dafay yagg 28 fan ci diggante ; ci diggante 21 ak 35 fan bés-bu-nekk la.' },
			{ icon: 'water-outline', text: 'Les règles durent généralement de 3 à 7 jours.', textWo: 'Fajar yi dañuy yagg 3 ba 7 fan ci itam.' },
			{ icon: 'heart-outline', text: "Chaque corps a son rythme : la régularité compte plus que la durée exacte.", textWo: "Yaram bu ne am na sa aw yoon : wóoraat mooy lu am solo, waxuma yagg-yagg bi." },
		],
		retain: "Suivre ton cycle t'aide à mieux te connaître et à préparer un échange avec une professionnelle.",
		retainWo: "Wottu sa weer dina la dimbali ngir gën a xam sa bopp te waajal waxtaan ak benn doktoor.",
		consult:
			'Cycles très irréguliers, douleurs intenses, saignements très abondants ou inhabituels : parles-en à une professionnelle de santé.',
		consultWo:
			'Weer yu wóoraatul, metit yu metti, dénd yu bare walla yu bees : wax ko ak benn doktoor.',
	},
	{
		articleId: 5,
		pill: 'Douleurs gynécologiques',
		pillWo: 'Metit ci ndox mu jigéen',
		subtitle: "Reconnaître les signes de l'endométriose.",
		subtitleWo: "Xam xàmmiukaay yi wone endométriose.",
		intro:
			"Des douleurs de règles fortes ne sont pas toujours à minimiser. L'endométriose est fréquente et se soigne d'autant mieux qu'elle est repérée tôt.",
		introWo:
			"Metit yu réy ci fajar warul a xasaw. Endométriose dafa bare te dafay faju gën-gën bu ñu ko gis bu jëkk.",
		points: [
			{ icon: 'alert-circle-outline', text: 'Douleurs de règles intenses qui perturbent le travail, le sommeil ou le quotidien.', textWo: 'Metit yu réy ci fajar yu jur att ci liggéey, nelaw walla sa bés-bu-nekk.' },
			{ icon: 'body-outline', text: 'Douleurs pendant ou après les rapports, ou douleurs pelviennes en dehors des règles.', textWo: 'Metit ci diggante walla ginnaaw jaboot, walla metit ci suuf ndox bi te fajar amul.' },
			{ icon: 'time-outline', text: "Douleurs qui reviennent cycle après cycle, sans amélioration avec le temps.", textWo: "Metit yiy dellusi weer bu ne, te baaxaguñu ak jamono." },
		],
		retain:
			"Une douleur qui t'empêche de vivre normalement n'est jamais \"normale à supporter\" — elle mérite d'être évaluée.",
		retainWo:
			"Metit bu la bañal a dund ci wóoraat du \"lu warul muñ\" mukk — war na ñu ko xool.",
		consult:
			'Douleur qui bloque tes activités, malaise, vomissements associés, ou difficulté à concevoir : consulte une professionnelle de santé.',
		consultWo:
			'Metit buy tere say jëf, wéyaay, dëj walla jafe-jafe ci am doom : dem ci benn doktoor.',
	},
	{
		articleId: 4,
		pill: 'Infections & IST',
		pillWo: 'Jangoro & IST',
		subtitle: 'Se protéger et se faire dépister sans peur.',
		subtitleWo: 'Aar sa bopp te seetlu ci kanam ragal.',
		intro:
			'Les infections sexuellement transmissibles sont fréquentes et, dépistées tôt, se traitent bien. En parler et se faire tester est un geste de santé, pas une honte.',
		introWo:
			'Jangoro yu jaar ci jaboot dañu bare te, bu ñu leen gis bu jëkk, dañuy faju bu baax. Wax ko te seetlu mooy jëf bu wér-gu-yaram, du njuumte.',
		points: [
			{ icon: 'shield-checkmark-outline', text: 'Le préservatif reste la meilleure protection contre la plupart des IST.', textWo: 'Préservatif mooy aar bu gën a baax ci IST yu bare.' },
			{ icon: 'medkit-outline', text: 'Beaucoup d’IST ne donnent aucun symptôme visible : seul un dépistage permet de savoir.', textWo: 'IST yu bare amul woon xàmmiukaay bu leer : seetlu rekk moo ko xam.' },
			{ icon: 'people-outline', text: 'En cas d’IST confirmée, le ou la partenaire doit aussi être informé·e et dépisté·e.', textWo: 'Bu am IST bu wóor, sa partner war naa xam ko te seetlu itam.' },
		],
		retain: 'Un dépistage régulier, surtout après un nouveau partenaire, est un réflexe de santé normal et responsable.',
		retainWo: 'Seetlu bu wóoraat, rawatina ginnaaw partner bu bees, mooy jëf bu wér-gu-yaram bu wóor te am ndigël.',
		consult:
			'Brûlures, pertes inhabituelles, démangeaisons, fièvre ou douleur pelvienne : consulte rapidement pour un dépistage et un traitement adapté.',
		consultWo:
			'Lëkk, dénd yu bees, xosat, tàngoor walla metit ci suuf ndox bi : dem ci doktoor bu gaaw ngir seetlu ak faju.',
	},
	{
		articleId: 1,
		pill: 'Contraception',
		pillWo: 'Contraception',
		subtitle: 'Choisir une méthode qui te correspond.',
		subtitleWo: 'Tànnal benn fexe bu la jubluji.',
		intro:
			'Il existe plusieurs méthodes contraceptives efficaces. Le bon choix dépend de ta situation, de ta santé et de ce que tu préfères au quotidien — il n’y a pas une seule bonne réponse.',
		introWo:
			'Am na fexe yu bare yu contraception yu am njariñ. Tànneef bu baax dafay temewoo sa xew-xew, sa wér-gu-yaram ak la nga bëgg — amul benn tontu rekk bu baax.',
		points: [
			{ icon: 'time-outline', text: 'Pilule et préservatif demandent une action régulière ; implant et DIU sont posés une fois pour plusieurs années.', textWo: 'Pilule ak préservatif dañu laaj jëf bu wóoraat ; implant ak DIU ñu leen def benn yoon ngir at yu bare.' },
			{ icon: 'medkit-outline', text: 'Certaines méthodes conviennent moins bien selon des antécédents médicaux : une consultation permet de vérifier.', textWo: 'Yenn fexe du leen jubluji bu wér-gu-yaram wi ame woon jafe-jafe : consultation moo ko wóoral.' },
			{ icon: 'swap-horizontal-outline', text: 'Tu peux changer de méthode à tout moment si elle ne te convient plus.', textWo: 'Mën nga soppi fexe bi bés bu ne, su ko baña.' },
		],
		retain: "Le meilleur contraceptif est celui que tu comprends, que tu acceptes d'utiliser régulièrement, et qui te convient.",
		retainWo: "Contraceptif bu gën a baax mooy bi nga xam, bi nga nangu jëfandikoo bu wóoraat, te la jubluji.",
		consult:
			'Effets secondaires marqués, doute sur une méthode, ou pilule oubliée avec rapport à risque : une professionnelle peut t’aider rapidement.',
		consultWo:
			'Njariñ yu bon yu réy, xel ñaar ci fexe bi, walla pilule bu ñu fàtte ak jaboot bu am risk : benn doktoor mën na la dimbali gaaw.',
	},
	{
		articleId: 2,
		pill: 'Grossesse',
		pillWo: 'Gatt',
		subtitle: 'Les gestes clés pour une grossesse sereine.',
		subtitleWo: 'Jëf yu am solo ngir benn gatt bu wóor.',
		intro:
			"Une grossesse bien suivie protège la mère et le bébé. Quelques repères simples permettent de vivre ces neuf mois avec plus de confiance.",
		introWo:
			"Gatt bu ñu wottu bu baax dafay aar yaay ji ak xale bi. Yenn njariñ yu woyof mën nañu la dimbali ngir dund juróom-ñeenti weer yooyu ak wóoraat.",
		points: [
			{ icon: 'calendar-outline', text: 'Au moins 4 consultations prénatales, la première dès le premier trimestre.', textWo: 'Ci suuf 4 consultation balaa juddu, bu jëkk bi dale ci jëkk trimestre bi.' },
			{ icon: 'nutrition-outline', text: 'Alimentation variée (fer, folates), hydratation, et supplémentation prescrite au centre de santé.', textWo: 'Lekk gu bare (fer, folates), naan ndox, ak garab yi doktoor bi joxe ci bérab wér-gu-yaram.' },
			{ icon: 'alert-circle-outline', text: "Saignements, maux de tête violents, fièvre ou perte de liquide : ce sont des signes d'alerte.", textWo: "Dénd, bopp muy metti bu réy, tàngoor walla ndox muy génn : xàmmiukaay yu am solo lañu." },
		],
		retain: 'Le suivi prénatal régulier est le meilleur cadeau que tu puisses faire à ton bébé — et à toi-même.',
		retainWo: 'Wottu balaa juddu bu wóoraat mooy kado bu gën a rafet bu nga mën a jox sa xale — ak sa bopp.',
		consult:
			"Tout saignement, douleur abdominale intense, fièvre élevée ou diminution des mouvements du bébé : consulte immédiatement, sans attendre le prochain rendez-vous.",
		consultWo:
			"Dénd bu ne, metit ci biir bu réy, tàngoor bu réy walla xale bi dafa desatal jeggale : dem ci doktoor léegi léegi, bu ñu séentul rendez-vous bi ëllëg.",
	},
	{
		articleId: 8,
		pill: 'Ménopause',
		pillWo: 'Ménopause',
		subtitle: 'Traverser cette étape avec des repères clairs.',
		subtitleWo: 'Jaar ci etap bii ak njariñ yu leer.',
		intro:
			"La ménopause est une transition naturelle, pas une maladie. Connaître ses signes aide à la vivre plus sereinement et à savoir quand demander de l'aide.",
		introWo:
			"Ménopause mooy coppite gu dëggu, du jangoro. Xam xàmmiukaay yi dina la dimbali ngir ko dund ak wóoraat te xam kañ nga war a laaj ndimbal.",
		points: [
			{ icon: 'thermometer-outline', text: 'Bouffées de chaleur, sueurs nocturnes et troubles du sommeil sont les signes les plus fréquents.', textWo: 'Tàngoor buy dal ci ndaw, xasar guddi ak jafe-jafe ci nelaw mooy xàmmiukaay yi gën a bare.' },
			{ icon: 'heart-outline', text: "L'humeur peut fluctuer : ce n'est pas « dans la tête », c'est hormonal et ça se prend en charge.", textWo: "Sa xol mën na soppiku : du « ci bopp bi » rekk, hormone lay def te am na faju." },
			{ icon: 'fitness-outline', text: "Activité physique, calcium et vitamine D protègent les os après la ménopause.", textWo: "Jëf yu yaram, calcium ak vitamine D dañuy aar yax yi ginnaaw ménopause." },
		],
		retain: "La ménopause marque la fin des règles, pas celle de la vitalité, de la féminité ni de la vie intime.",
		retainWo: "Ménopause mooy mujj fajar, du mujj doole, jigéenu-jigéen walla dund gu séqoo.",
		consult:
			'Tout saignement APRÈS la ménopause doit faire consulter rapidement. Symptômes très gênants (sommeil, humeur) : des solutions existent, parles-en.',
		consultWo:
			'Dénd bu ne GINNAAW ménopause war naa doktoor gaaw. Xàmmiukaay yu metti (nelaw, xol) : am na fexe, wax ko.',
	},
	{
		articleId: 122,
		pill: 'Pertes & infections',
		pillWo: 'Dénd & jangoro',
		subtitle: 'Reconnaître une mycose et bien réagir.',
		subtitleWo: 'Xàmmi mycose te jëf bu baax.',
		intro:
			'Les mycoses vaginales sont très fréquentes et bénignes, mais inconfortables. Savoir les reconnaître évite les mauvais réflexes qui aggravent l’irritation.',
		introWo:
			'Mycose yu ndox mu jigéen dañu bare te ñàkkuñu solo, waaye dañu jur att. Xam nan ñuy xàmmi leen dina moy jëf yu bon yiy gën a metital xosat bi.',
		points: [
			{ icon: 'water-outline', text: 'Pertes blanches épaisses (aspect « lait caillé ») avec démangeaisons : mycose probable.', textWo: 'Dénd yu weex yu suur (mel ni « meew mu tàkk ») ak xosat : mycose bay am.' },
			{ icon: 'close-circle-outline', text: 'Pas de douches vaginales ni de savons parfumés : ils aggravent le déséquilibre.', textWo: 'Bul raxas ci biir walla jëfandikoo saabu bu am xeetal : dañuy gën a metital wuute bi.' },
			{ icon: 'medkit-outline', text: 'Un traitement antifongique simple (ovule, crème) suffit le plus souvent.', textWo: 'Garab bu woyof (ovule, crème) day dox ci lu bare.' },
		],
		retain: 'Une mycose n’est ni une IST ni un manque d’hygiène — et se laver « plus fort » aggrave les choses.',
		retainWo: 'Mycose du IST te du ñàkk-set — te raxas « bu metti » dafay gën a metital.',
		consult:
			'Mycoses qui reviennent souvent (4+/an), pertes colorées ou malodorantes, fièvre ou douleur pelvienne : consulte pour vérifier le diagnostic.',
		consultWo:
			'Mycose buy dellusi bare (4+/at), dénd yu am xeetal walla bon a suuf, tàngoor walla metit ci suuf ndox bi : dem ci doktoor ngir wóoral.',
	},
	{
		articleId: 123,
		pill: 'Infections urinaires',
		pillWo: 'Jangoro ci tuuru',
		subtitle: 'Reconnaître une cystite et agir vite.',
		subtitleWo: 'Xàmmi cystite te jëf gaaw.',
		intro:
			"Les infections urinaires sont très fréquentes chez les femmes. Traitées tôt, elles restent bénignes ; négligées, elles peuvent atteindre les reins.",
		introWo:
			"Jangoro ci tuuru dañu bare lool ci jigéen ñi. Bu ñu leen faju bu jëkk, ñàkkuñu solo ; bu ñu leen bàyyi, mën nañu jur ay reen.",
		points: [
			{ icon: 'flame-outline', text: 'Brûlures en urinant, envies fréquentes et urgentes, urines troubles : signes typiques de cystite.', textWo: 'Lëkk bu tuuru, bëgg-bëgg bu bare te gaaw, tuuru bu duul : xàmmiukaay yu wóor ci cystite.' },
			{ icon: 'water-outline', text: "Boire beaucoup d'eau aide à éliminer les bactéries — n'attends pas d'avoir soif.", textWo: "Naan ndox bu bare dina dimbali génne bacteri yi — bul séentu marr." },
			{ icon: 'shield-checkmark-outline', text: "Uriner après les rapports et s'essuyer d'avant en arrière réduisent les récidives.", textWo: "Tuuru ginnaaw jaboot te fóot bu jëkk ba ginnaaw dina wàññi dellusi." },
		],
		retain: "Une cystite se traite vite et bien — le réflexe clé est de ne pas laisser traîner.",
		retainWo: "Cystite dafay faju gaaw te baax — jëf bu am solo mooy bu ko bañ a yagg.",
		consult:
			'Fièvre, frissons, douleur dans le dos ou le flanc, sang dans les urines, ou grossesse en cours : consulte le jour même.',
		consultWo:
			'Tàngoor, sedd-sedd, metit ci ginnaaw walla wetu biir, dénd ci tuuru, walla gatt : dem ci doktoor bés bi la ko gis.',
	},
	{
		articleId: 12,
		pill: 'Dépistage',
		pillWo: 'Seetlu',
		subtitle: "L'autopalpation des seins en 3 gestes.",
		subtitleWo: "Palpe say ndaw ci 3 jëf.",
		intro:
			"Se connaître, c'est se protéger : l'autopalpation mensuelle permet de repérer tôt un changement et d'agir vite. Ce n'est pas un diagnostic, c'est une vigilance.",
		introWo:
			"Xam sa bopp mooy aar sa bopp : palpe bu weer wu ne dina la dimbali ngir gis coppite bu jëkk te jëf gaaw. Du diagnostic, xool-xool la.",
		points: [
			{ icon: 'calendar-outline', text: 'Une fois par mois, 5 à 7 jours après la fin des règles (ou à date fixe si ménopausée).', textWo: 'Benn yoon ci weer wu ne, 5 ba 7 fan ginnaaw mujj fajar (walla ci bés bu wóor su ménopause).' },
			{ icon: 'hand-left-outline', text: 'Observer devant un miroir, puis palper chaque sein en cercles, sans oublier l’aisselle.', textWo: 'Xool ci kanam miroir, gannaaw palpe ndaw yu ne ci ronde, bul fàtte tegu-loxo bi.' },
			{ icon: 'alert-circle-outline', text: 'Boule, rétraction, écoulement, changement de peau : à montrer sans tarder.', textWo: 'Bóol, dafa daldi dee, génn, coppite deret : wone ko bu gaaw.' },
		],
		retain: 'Détecté tôt, le cancer du sein se guérit dans la grande majorité des cas — tes mains sont ton premier outil de dépistage.',
		retainWo: 'Bu ñu ko gis bu jëkk, cancer bu ndaw dafay faju ci lu bare — say loxo mooy sa jumtukaay bu jëkk ci seetlu.',
		consult:
			'Toute boule ou changement durable du sein doit être montré à un professionnel rapidement — même sans douleur.',
		consultWo:
			'Bóol bu ne walla coppite buy yagg ci ndaw war naa wone doktoor gaaw — su fekkee metit amul itam.',
	},
	{
		articleId: 127,
		pill: 'Savoirs traditionnels',
		pillWo: 'Xam-xam yu maam yi',
		subtitle: 'Remèdes de chez nous : ce qui aide, ce qui est à éviter.',
		subtitleWo: 'Garab yu sunu wér : lu dimbali, lu war a moytu.',
		intro:
			"Kinkeliba, gingembre, karité... Les savoirs transmis méritent respect et discernement : certains apportent un vrai confort, d'autres sont à éviter.",
		introWo:
			"Kinkeliba, gingembre, karité... Xam-xam yu ñu wàrale war nañu teraal ak xam-xam bu leer : yenn dañuy dimbali dëgg-dëgg, yeneen war nañu leen moytu.",
		points: [
			{ icon: 'leaf-outline', text: 'Chaleur sur le ventre, gingembre et kinkeliba : des alliés reconnus contre l’inconfort des règles.', textWo: 'Tàngoor ci biir, gingembre ak kinkeliba : jumtukaay yu wóor ngir metit fajar.' },
			{ icon: 'warning-outline', text: 'Pendant la grossesse, aucune décoction sans avis de la sage-femme ou du médecin.', textWo: 'Ci diggante gatt, bul naan garab bu la doktoor walla sage-femme waxul.' },
			{ icon: 'close-circle-outline', text: 'Vapeurs intimes, herbes dans le vagin, produits « resserrants » : à éviter absolument.', textWo: 'Wusaal ci biir, garab ci ndox mu jigéen, jumtukaay « yu wecc » : moytu leen bu wóor.' },
		],
		retain: 'Tradition et médecine peuvent avancer ensemble : cite toujours en consultation les remèdes que tu utilises.',
		retainWo: 'Aada ak doktoor mën nañu dox ci ndank ndank : wax ci consultation garab yi ngay jëfandikoo.',
		consult:
			"Si un symptôme persiste malgré un remède traditionnel, ou s'aggrave, consulte : le remède ne doit jamais retarder le soin.",
		consultWo:
			"Su xàmmiukaay bi desee fekk nga jëfandikoo woon garab wu aada, walla dafa gën a metti, dem ci doktoor : garab wi warul jur att ci faju bi.",
	},
];

export const getFicheHighlight = (articleId: number) =>
	FICHE_HIGHLIGHTS.find((fiche) => fiche.articleId === articleId);
