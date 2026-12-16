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
		pillWo: 'Weer gi & weer',
		subtitle: 'Les repères essentiels, sans jargon.',
		subtitleWo: 'Njariñ yu am solo, ci baat yu woyof.',
		intro:
			'Le cycle menstruel rythme la vie reproductive. Le connaître aide à repérer ce qui est habituel pour soi — et ce qui mérite attention.',
		introWo:
			'Weer gi day taxawal dund gu am doom. Xam ko dina la dimbali ngir gis lu bés-bu-nekk ci sa yaram — ak lu warul woon a am solo.',
		points: [
			{ icon: 'calendar-outline', text: 'Un cycle dure en moyenne 28 jours ; entre 21 et 35 jours reste courant.', textWo: 'Weer gi dafay yàgg 28 fan ci diggante ; ci diggante 21 ak 35 fan bés-bu-nekk la.' },
			{ icon: 'water-outline', text: 'Les règles durent généralement de 3 à 7 jours.', textWo: 'Weer yi dañuy yàgg 3 ba 7 fan ci itam.' },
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
		subtitleWo: "Xam màndarga yi wone endométriose.",
		intro:
			"Des douleurs de règles fortes ne sont pas toujours à minimiser. L'endométriose est fréquente et se soigne d'autant mieux qu'elle est repérée tôt.",
		introWo:
			"Metit yu réy ci weer warul a xasaw. Endométriose dafa bare te dafay faju gën-gën bu ñu ko gis bu jëkk.",
		points: [
			{ icon: 'alert-circle-outline', text: 'Douleurs de règles intenses qui perturbent le travail, le sommeil ou le quotidien.', textWo: 'Metit yu réy ci weer yu jur att ci liggéey, nelaw walla sa bés-bu-nekk.' },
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
			{ icon: 'medkit-outline', text: 'Beaucoup d’IST ne donnent aucun symptôme visible : seul un dépistage permet de savoir.', textWo: 'IST yu bare amul woon màndarga bu leer : seetlu rekk moo ko xam.' },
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
		pillWo: 'Ëmb',
		subtitle: 'Les gestes clés pour une grossesse sereine.',
		subtitleWo: 'Jëf yu am solo ngir benn gatt bu wóor.',
		intro:
			"Une grossesse bien suivie protège la mère et le bébé. Quelques repères simples permettent de vivre ces neuf mois avec plus de confiance.",
		introWo:
			"Gatt bu ñu wottu bu baax dafay aar yaay ji ak xale bi. Yenn njariñ yu woyof mën nañu la dimbali ngir dund juróom-ñeenti weer yooyu ak wóoraat.",
		points: [
			{ icon: 'calendar-outline', text: 'Au moins 4 consultations prénatales, la première dès le premier trimestre.', textWo: 'Ci suuf 4 consultation balaa juddu, bu jëkk bi dale ci jëkk trimestre bi.' },
			{ icon: 'nutrition-outline', text: 'Alimentation variée (fer, folates), hydratation, et supplémentation prescrite au centre de santé.', textWo: 'Lekk gu bare (fer, folates), naan ndox, ak garab yi doktoor bi joxe ci bérab wér-gu-yaram.' },
			{ icon: 'alert-circle-outline', text: "Saignements, maux de tête violents, fièvre ou perte de liquide : ce sont des signes d'alerte.", textWo: "Dénd, bopp muy metti bu réy, tàngoor walla ndox muy génn : màndarga yu am solo lañu." },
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
			"Ménopause mooy coppite gu dëggu, du jangoro. Xam màndarga yi dina la dimbali ngir ko dund ak wóoraat te xam kañ nga war a laaj ndimbal.",
		points: [
			{ icon: 'thermometer-outline', text: 'Bouffées de chaleur, sueurs nocturnes et troubles du sommeil sont les signes les plus fréquents.', textWo: 'Tàngoor buy dal ci ndaw, xasar guddi ak jafe-jafe ci nelaw mooy màndarga yi gën a bare.' },
			{ icon: 'heart-outline', text: "L'humeur peut fluctuer : ce n'est pas « dans la tête », c'est hormonal et ça se prend en charge.", textWo: "Sa xol mën na soppiku : du « ci bopp bi » rekk, hormone lay def te am na faju." },
			{ icon: 'fitness-outline', text: "Activité physique, calcium et vitamine D protègent les os après la ménopause.", textWo: "Jëf yu yaram, calcium ak vitamine D dañuy aar yax yi ginnaaw ménopause." },
		],
		retain: "La ménopause marque la fin des règles, pas celle de la vitalité, de la féminité ni de la vie intime.",
		retainWo: "Ménopause mooy mujj fajar, du mujj doole, jigéenu-jigéen walla dund gu séqoo.",
		consult:
			'Tout saignement APRÈS la ménopause doit faire consulter rapidement. Symptômes très gênants (sommeil, humeur) : des solutions existent, parles-en.',
		consultWo:
			'Dénd bu ne GINNAAW ménopause war naa doktoor gaaw. Màndarga yu metti (nelaw, xol) : am na fexe, wax ko.',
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
			{ icon: 'flame-outline', text: 'Brûlures en urinant, envies fréquentes et urgentes, urines troubles : signes typiques de cystite.', textWo: 'Lëkk bu tuuru, bëgg-bëgg bu bare te gaaw, tuuru bu duul : màndarga yu wóor ci cystite.' },
			{ icon: 'water-outline', text: "Boire beaucoup d'eau aide à éliminer les bactéries — n'attends pas d'avoir soif.", textWo: "Naan ndox bu bare dina dimbali génne bacteri yi — bul séentu marr." },
			{ icon: 'shield-checkmark-outline', text: "Uriner après les rapports et s'essuyer d'avant en arrière réduisent les récidives.", textWo: "Tuuru ginnaaw jaboot te fóot bu jëkk ba ginnaaw dina wàññi dellusi." },
		],
		retain: "Une cystite se traite vite et bien — le réflexe clé est de ne pas laisser traîner.",
		retainWo: "Cystite dafay faju gaaw te baax — jëf bu am solo mooy bu ko bañ a yàgg.",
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
			{ icon: 'hand-left-outline', text: 'Observer devant un miroir, puis palper chaque sein en cercles, sans oublier l’aisselle.', textWo: 'Xool ci kanam miroir, ginnaaw palpe ndaw yu ne ci ronde, bul fàtte tegu-loxo bi.' },
			{ icon: 'alert-circle-outline', text: 'Boule, rétraction, écoulement, changement de peau : à montrer sans tarder.', textWo: 'Bóol, dafa daldi dee, génn, coppite deret : wone ko bu gaaw.' },
		],
		retain: 'Détecté tôt, le cancer du sein se guérit dans la grande majorité des cas — tes mains sont ton premier outil de dépistage.',
		retainWo: 'Bu ñu ko gis bu jëkk, cancer bu ndaw dafay faju ci lu bare — say loxo mooy sa jumtukaay bu jëkk ci seetlu.',
		consult:
			'Toute boule ou changement durable du sein doit être montré à un professionnel rapidement — même sans douleur.',
		consultWo:
			'Bóol bu ne walla coppite buy yàgg ci ndaw war naa wone doktoor gaaw — su fekkee metit amul itam.',
	},
	{
		articleId: 129,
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
		retainWo: 'Aada ak doktoor mën nañu dox ci ndànk ndànk : wax ci consultation garab yi ngay jëfandikoo.',
		consult:
			"Si un symptôme persiste malgré un remède traditionnel, ou s'aggrave, consulte : le remède ne doit jamais retarder le soin.",
		consultWo:
			"Su màndarga bi desee fekk nga jëfandikoo woon garab wu aada, walla dafa gën a metti, dem ci doktoor : garab wi warul jur att ci faju bi.",
	},
	{
		articleId: 6,
		pill: 'SMOP (ex-SOPK)',
		pillWo: 'SMOP (ex-SOPK)',
		subtitle: 'Reconnaître et vivre avec le syndrome métabolique ovarien polyendocrinien.',
		subtitleWo: 'Xam te dund ak SMOP bi.',
		intro:
			"Le SMOP (nouveau nom du SOPK) touche environ une femme sur huit. Cycles irréguliers, acné, pilosité inhabituelle : des signes fréquents qui se gèrent bien une fois identifiés.",
		introWo:
			"SMOP (tur wu bees wu SOPK) dafay dëgg ci benn jigéen ci juróom-ñett. Weer yu wóoraatul, acné, kawar bu bees : màndarga yu bare yu ñu mën a fajal bu ñu ko xamee.",
		points: [
			{ icon: 'calendar-outline', text: 'Cycles irréguliers ou absents, parfois pendant des mois.', textWo: 'Weer yu wóoraatul walla amul, léegi-léegi diirub ay weer.' },
			{ icon: 'body-outline', text: "Acné, prise de poids ou pilosité inhabituelle liées aux hormones.", textWo: "Acné, yokk tolluwaay walla kawar bu bees, jóge ci hormones." },
			{ icon: 'heart-outline', text: "Peut compliquer la fertilité, sans jamais l'empêcher définitivement.", textWo: "Mën na jafeel am doom, waaye du ko tere ba fàww." },
		],
		retain: "Le SMOP se gère durablement par l'hygiène de vie et, si besoin, un traitement hormonal adapté.",
		retainWo: "SMOP dañu koy fajal ak dund gu baax ak, su ko soxlaa, ay garab hormon yu jubluji.",
		consult:
			"Cycles absents plusieurs mois, désir de grossesse qui n'aboutit pas, ou symptômes qui gênent le quotidien : consulte une gynécologue.",
		consultWo:
			"Weer yu amul diirub ay weer, bëgg am doom bu mëlnu, walla màndarga yu jur att ci sa bés-bu-nekk : seetu jiganaaw ju jigéen.",
	},
	{
		articleId: 9,
		pill: 'Infertilité',
		pillWo: 'Njafeel am doom',
		subtitle: 'Ne pas rester seule face aux difficultés à concevoir.',
		subtitleWo: 'Bul nekk sa bopp rekk ci njafeel am doom.',
		intro:
			"Ne pas obtenir de grossesse après un an d'essais concerne autant les hommes que les femmes. Des examens simples permettent souvent d'y voir clair.",
		introWo:
			"Bañ am doom ginnaaw benn at bu ngeen di jéem, dafa aju ci góor yi itam, waxuma jigéen ñi rekk. Ay seetlu yu woyof mën nañu leer mbir mi.",
		points: [
			{ icon: 'time-outline', text: "On parle d'infertilité après 12 mois d'essais sans grossesse (6 mois après 35 ans).", textWo: "Dañuy wax njafeel am doom ginnaaw 12 weer bu ngeen di jéem amul gatt (6 weer su la 35 at ëpp)." },
			{ icon: 'people-outline', text: "Les causes se partagent à peu près également entre les deux partenaires.", textWo: "Li ko waral bokk na ci ñaar ñi, jigéen ak góor." },
			{ icon: 'clipboard-outline', text: 'Des examens simples (bilan hormonal, spermogramme) orientent rapidement.', textWo: 'Ay seetlu yu woyof (bilan hormonal, spermogramme) dañuy jubluji gaaw.' },
		],
		retain: "L'infertilité n'est pas une fatalité : de nombreuses solutions existent, du simple accompagnement à la PMA.",
		retainWo: "Njafeel am doom du mujjug làkk : ay fexe yu bare am nañu, dale ko ci ndimbal woyof ba ci PMA.",
		consult:
			"Après 12 mois d'essais infructueux (ou 6 mois après 35 ans), consulte pour un bilan de fertilité en couple.",
		consultWo:
			"Ginnaaw 12 weer bu ngeen di jéem amul (walla 6 weer su la 35 at ëpp), seetu bilan fertilité ci ñaar ñi.",
	},
	{
		articleId: 11,
		pill: 'Cancer du sein',
		pillWo: 'Cancer nën yi',
		subtitle: "L'autopalpation et le dépistage sauvent des vies.",
		subtitleWo: 'Seetu sa bopp ak dépistage dañuy musal dund.',
		intro:
			"Le cancer du sein est le plus fréquent chez la femme, mais détecté tôt, il se soigne très bien. L'autopalpation régulière aide à repérer un changement.",
		introWo:
			"Cancer nën yi mooy gën a bare ci jigéen ñi, waaye su ñu ko gisee bu jëkk, dafay faju bu baax lool. Seetu sa bopp ci ay weer dina la dimbali ngir gis coppite.",
		points: [
			{ icon: 'hand-left-outline', text: "Autopalpation une fois par mois, quelques jours après les règles.", textWo: "Seetu sa bopp benn yoon ci weer, ay fan ginnaaw weer yi." },
			{ icon: 'alert-circle-outline', text: 'Grosseur, changement de forme, rétraction du mamelon : à surveiller.', textWo: 'Yokkute, coppite ci forme, mamelon buy dugg ci biir : xool ko.' },
			{ icon: 'calendar-outline', text: 'Mammographie de dépistage : tous les 2 ans entre 50 et 69 ans (OMS), plus tôt en cas d’antécédents familiaux.', textWo: 'Mammographie : 2 at yu nekk diggante 50 ak 69 at (OMS), balaa loolu su am antécédents ci njaboot.' },
		],
		retain: 'Un dépistage régulier, à tout âge, est le geste le plus protecteur qui existe.',
		retainWo: 'Dépistage bu dëgëër, ci at bu nekk, mooy jëf bi gën a aar.',
		consult:
			"Toute grosseur nouvelle, changement de forme ou de peau du sein, ou écoulement du mamelon doit être montré rapidement à une professionnelle.",
		consultWo:
			"Bépp yokkute bu bees, coppite ci forme walla der nën bi, walla lu génn ci mamelon, war naa ko wone doktoor gaaw.",
	},
	{
		articleId: 17,
		pill: "Contraception d'urgence",
		pillWo: 'Contraception bu gaaw',
		subtitle: "Un filet de sécurité, pas une méthode régulière.",
		subtitleWo: 'Kaaraange bu gaaw, du méthode bu bés-bu-nekk.',
		intro:
			"Oubli de pilule, préservatif rompu : la contraception d'urgence existe pour réduire le risque de grossesse non désirée. Plus elle est prise tôt, plus elle est efficace.",
		introWo:
			"Fàtte pilule, préservatif bu xott : contraception bu gaaw am na ngir wàññi risk gatt bu bëgguñu. Su ko jël gaaw, gën na baax.",
		points: [
			{ icon: 'time-outline', text: "Efficace jusqu'à 72-120h selon le produit, mais idéalement dans les 24h.", textWo: "Baax na ba 72-120h ci li ko waral, waaye gën na su ko def ci 24h yi ci njëkk." },
			{ icon: 'medkit-outline', text: 'Disponible en pharmacie, sans ordonnance dans de nombreux cas.', textWo: 'Am na ci pharmacie, du soxla ordonnance ci yenn cas.' },
			{ icon: 'refresh-outline', text: 'Ne remplace pas une contraception régulière et ne protège pas des IST.', textWo: 'Du wuutu contraception bu bés-bu-nekk te aaruwul ci IST yi.' },
		],
		retain: "La contraception d'urgence est un rattrapage exceptionnel : parles-en à une professionnelle pour choisir une méthode régulière adaptée.",
		retainWo: "Contraception bu gaaw mooy ndimbal bu bataaxal : wax ak doktoor ngir tànn benn méthode bu bés-bu-nekk bu jubluji.",
		consult:
			"Si tes règles n'arrivent pas dans les 3 semaines suivant la prise, ou en cas d'usage répété, consulte.",
		consultWo:
			"Su say weer ñëwuñu ci 3 ayubés ginnaaw bi nga ko jël, walla su ko jëfandikoo yëngëtaan, seetu.",
	},
	{
		articleId: 20,
		pill: 'Pertes vaginales',
		pillWo: 'Génn ndox',
		subtitle: 'Normales ou signe à surveiller : apprendre à faire la différence.',
		subtitleWo: 'Lu baax walla màndarga : xam wall bi.',
		intro:
			"Des pertes claires ou blanchâtres qui varient avec le cycle sont normales. Couleur, odeur ou démangeaison inhabituelles méritent un avis médical.",
		introWo:
			"Génn ndox mu set walla mu weex buy soppeeku ak weer gi, lu baax la. Couleur, xeetu bon walla xarañ bu bees, war na doktoor.",
		points: [
			{ icon: 'water-outline', text: "Quantité et texture varient normalement selon la phase du cycle.", textWo: "Ay ak texture dañuy soppeeku ci phase bu weer gi." },
			{ icon: 'alert-circle-outline', text: "Odeur forte, couleur jaune/verte ou démangeaisons : signes à surveiller.", textWo: "Xeetu bon, couleur jaune/vert walla xarañ : màndarga yu war a xool." },
			{ icon: 'shield-checkmark-outline', text: "Une toilette intime simple à l'eau suffit ; évite les produits parfumés.", textWo: "Set ci ndox rekk dafa doy ; moytu jumtukaay yu am xeetu." },
		],
		retain: 'Apprendre à connaître tes pertes habituelles aide à repérer vite un vrai changement.',
		retainWo: 'Xam say génn ndox yu bés-bu-nekk dina la dimbali ngir gis gaaw coppite bu dëgg.',
		consult:
			"Odeur inhabituelle, couleur jaune/verte, démangeaisons ou douleurs : consulte, ce sont des signes d'infection à traiter.",
		consultWo:
			"Xeetu bu bees, couleur jaune/vert, xarañ walla metit : seetu, màndarga yu jangoro lañu, war nañu faju.",
	},
	{
		articleId: 21,
		pill: 'Ménopause',
		pillWo: 'Ménopause',
		subtitle: "Sommeil et humeur : des changements réels, pas 'dans la tête'.",
		subtitleWo: "Nelaw ak xol : coppite yu dëgg, du 'ci bopp rekk'.",
		intro:
			"Bouffées de chaleur nocturnes, réveils fréquents, irritabilité : ces changements de la ménopause ont une cause hormonale claire et des solutions existent.",
		introWo:
			"Tàngoor guddi, yeewu yu bare, mer : coppite yii ci ménopause am nañu cause hormonale bu leer te am na fexe.",
		points: [
			{ icon: 'moon-outline', text: 'Les bouffées de chaleur perturbent souvent le sommeil profond.', textWo: 'Tàngoor yi dañuy jur att ci nelaw gu xóot.' },
			{ icon: 'happy-outline', text: "Irritabilité et tristesse passagère sont liées aux variations hormonales.", textWo: "Mer ak tiis buy wéy dañu aju ci coppite hormones yi." },
			{ icon: 'leaf-outline', text: "Activité physique régulière, routine de sommeil stable et parfois traitement hormonal : des leviers efficaces.", textWo: "Jëf yaram bu dëgëër, routine nelaw bu wóor ak léegi-léegi garab hormon : jumtukaay yu baax." },
		],
		retain: 'Ces symptômes sont réels et traitables — tu ne dois pas les subir en silence.',
		retainWo: 'Màndarga yii dëgg lañu te dañu leen fajal — waruloo leen muñ ci dee.',
		consult:
			"Si le sommeil ou l'humeur perturbent sérieusement ton quotidien, une consultation peut proposer des solutions adaptées.",
		consultWo:
			"Su nelaw walla xol jur att lool ci sa bés-bu-nekk, benn consultation mën na la jox fexe yu jubluji.",
	},
	{
		articleId: 24,
		pill: 'Fausse couche',
		pillWo: 'Sang bu génn',
		subtitle: "Comprendre, se soigner, se relever — ce n'est pas ta faute.",
		subtitleWo: 'Xam, faju, jóg — du sa tooñ.',
		intro:
			"Une fausse couche touche 1 grossesse sur 10, le plus souvent sans cause identifiable liée à ce que la femme a fait. Le corps et le cœur ont besoin de temps.",
		introWo:
			"Sang bu génn dafay dëgg ci 1 gatt ci 10, ci ëpp du am cause bu ñu xam bu aju ci lu jigéen bi def. Yaram ak xol soxla nañu jamono.",
		points: [
			{ icon: 'information-circle-outline', text: "Très fréquente : 1 grossesse connue sur 10, souvent liée à une anomalie chromosomique.", textWo: "Dafa bare lool : 1 gatt ci 10, ci ëpp aju ci anomalie chromosomique." },
			{ icon: 'body-outline', text: "N'est quasiment jamais causée par le sport, le stress ou les rapports.", textWo: "Du sport, stress walla séy moo koy jur, du ko mel." },
			{ icon: 'heart-outline', text: 'La récupération émotionnelle mérite autant de soin que la récupération physique.', textWo: 'Wér xol war na topp ni wér yaram.' },
		],
		retain: "Une fausse couche n'est jamais de la faute de la femme qui la vit ; en parler aide à traverser cette épreuve.",
		retainWo: "Sang bu génn du mës a doon tooñ jigéen bi ko dund ; wax ci dina la dimbali ngir jaar ci jafe-jafe bi.",
		consult:
			"Saignements abondants, fièvre ou douleurs intenses après une fausse couche doivent être vus rapidement par une professionnelle.",
		consultWo:
			"Deret bu bare, tàngoor yaram walla metit yu réy ginnaaw sang bu génn, war nañu doktoor gaaw.",
	},
	{
		articleId: 106,
		pill: 'Urgences gynécologiques',
		pillWo: 'Jamp gynécologique',
		subtitle: 'Reconnaître les signes qui ne peuvent pas attendre.',
		subtitleWo: 'Xam màndarga yu mënuñu a xaar.',
		intro:
			"Douleur pelvienne brutale et intense, saignement abondant, fièvre avec douleur : certains signes nécessitent une consultation en urgence, pas un simple rendez-vous.",
		introWo:
			"Metit ci biir bu tuuti te réy, deret bu bare, tàngoor yaram ak metit : yenn màndarga war nañu jamp, du rendez-vous bu bés-bu-nekk.",
		points: [
			{ icon: 'alert-outline', text: "Douleur pelvienne soudaine et intense, surtout d'un seul côté.", textWo: "Metit ci biir bu tuuti te réy, rawatina ci benn wetu." },
			{ icon: 'water-outline', text: 'Saignement très abondant (change de protection toutes les heures).', textWo: 'Deret bu bare lool (soppi protection ci waxtu bu nekk).' },
			{ icon: 'thermometer-outline', text: 'Fièvre associée à une douleur pelvienne ou des pertes inhabituelles.', textWo: 'Tàngoor yaram ak metit ci biir walla génn ndox bu bees.' },
		],
		retain: "En cas de doute face à ces signes, il vaut toujours mieux se rendre aux urgences que d'attendre.",
		retainWo: "Su nga am xel ñaar ci màndarga yii, gën na dem jamp ci wàllu xaar.",
		consult:
			"Ces signes demandent une prise en charge immédiate aux urgences, pas un rendez-vous classique.",
		consultWo:
			"Màndarga yii war nañu faju bu gaaw ci jamp, du rendez-vous bu bés-bu-nekk.",
	},
	{
		articleId: 109,
		pill: 'Post-partum',
		pillWo: 'Ginnaaw wasin',
		subtitle: 'Prendre soin de soi après la naissance, pas seulement du bébé.',
		subtitleWo: 'Topp sa bopp ginnaaw doom, du doom bi rekk.',
		intro:
			"Le corps met plusieurs semaines à récupérer après l'accouchement. Baby-blues passager ou dépression post-partum : savoir distinguer aide à demander de l'aide au bon moment.",
		introWo:
			"Yaram bi war na ay ayubés ngir dellu ginnaaw wuute. Baby-blues bu wéy walla dépression post-partum : xam wall bi dina la dimbali ngir laaj ndimbal ci waxtu wu jubluji.",
		points: [
			{ icon: 'time-outline', text: "La récupération physique (saignements, cicatrisation) dure environ 6 semaines.", textWo: "Dellu yaram (deret, wér plaie) dafay yàgg 6 ayubés." },
			{ icon: 'happy-outline', text: "Le baby-blues (tristesse passagère) touche la majorité des mères, et passe en quelques jours.", textWo: "Baby-blues (tiis bu wéy) dafay dëgg ci ëpp yaay yi, te dafay jóge ci ay fan." },
			{ icon: 'alert-circle-outline', text: "Une tristesse intense ou prolongée peut être une dépression post-partum : ce n'est pas une faiblesse.", textWo: "Tiis bu réy walla buy yàgg mën na doon dépression post-partum : du ndetteef." },
		],
		retain: 'Prendre soin de toi pendant le post-partum, ce n\'est pas de l\'égoïsme : c\'est essentiel pour toi et ton bébé.',
		retainWo: 'Topp sa bopp ci post-partum, du bopp rekk : am na solo ngir yow ak sa doom.',
		consult:
			"Si la tristesse persiste au-delà de deux semaines, ou devient intense, parles-en à une professionnelle sans attendre.",
		consultWo:
			"Su tiis bi desee ginnaaw ñaari ayubés, walla dafa gën a réy, wax ko doktoor te bul xaar.",
	},
	{
		articleId: 111,
		pill: 'HPV',
		pillWo: 'HPV',
		subtitle: 'Un virus très courant, qui se prévient et se surveille.',
		subtitleWo: 'Virus bu bare lool, buñu mën a jiitu te xool.',
		intro:
			"La plupart des femmes rencontrent le HPV au moins une fois dans leur vie. Le vaccin et le dépistage régulier du col protègent efficacement.",
		introWo:
			"Ëpp jigéen ñi dañu jàppantee HPV benn yoon ci seen dund. Vaccin bi ak dépistage col bu dëgëër dañuy aar bu baax.",
		points: [
			{ icon: 'shield-checkmark-outline', text: "Le vaccin HPV, recommandé tôt, réduit fortement le risque de cancer du col.", textWo: "Vaccin HPV, bu ñu digal gaaw, dafay wàññi lool risk cancer col bi." },
			{ icon: 'refresh-outline', text: "La plupart des infections HPV disparaissent seules en 1 à 2 ans.", textWo: "Ëpp jàppanteg HPV dañuy jóge seen bopp ci 1 ba 2 at." },
			{ icon: 'calendar-outline', text: "Le frottis (dépistage du col) régulier détecte les changements avant qu'ils ne deviennent graves.", textWo: "Frottis (dépistage col) bu dëgëër dafay gis coppite yi laata ñu gën a réy." },
		],
		retain: 'Vaccination et dépistage régulier restent la meilleure prévention contre le cancer du col.',
		retainWo: 'Vaccination ak dépistage bu dëgëër mooy fexe bi gën a baax ngir jiitu cancer col bi.',
		consult:
			"Si ton frottis revient anormal, ou si tu n'as jamais fait de dépistage du col, prends rendez-vous.",
		consultWo:
			"Su sa frottis wax ne baaxul, walla su musoo def dépistage col, jël rendez-vous.",
	},
	{
		articleId: 116,
		pill: 'Grossesse extra-utérine',
		pillWo: 'Gatt ci biti utérus',
		subtitle: 'Une urgence à reconnaître dès les premiers signes.',
		subtitleWo: 'Jamp buy war a xam ci njëkk màndarga yi.',
		intro:
			"Quand l'œuf se développe hors de l'utérus, c'est une urgence médicale réelle. Douleur d'un côté, saignement et vertiges en début de grossesse doivent alerter.",
		introWo:
			"Bu doom bi màgge ci biti utérus, jamp bu dëgg la. Metit ci benn wetu, deret ak wérwéerlu ci njëkk ëmb, war na la xalaat.",
		points: [
			{ icon: 'alert-outline', text: "Douleur pelvienne unilatérale intense en tout début de grossesse.", textWo: "Metit ci benn wetu bu réy ci njëkk ëmb bi." },
			{ icon: 'water-outline', text: 'Saignements anormaux associés à la douleur.', textWo: 'Deret bu bees jàppandiku ak metit mi.' },
			{ icon: 'body-outline', text: 'Vertiges ou malaise : signes que la situation devient grave.', textWo: 'Wérwéerlu walla feebar : màndarga ne mbir mi dafa gën a réy.' },
		],
		retain: "Toute douleur pelvienne intense en début de grossesse doit être vue en urgence, sans attendre.",
		retainWo: "Bépp metit ci biir bu réy ci njëkk ëmb, war naa ko wone ci jamp, bul xaar.",
		consult:
			"Douleur pelvienne intense associée à un retard de règles ou une grossesse débutante : consulte en urgence immédiatement.",
		consultWo:
			"Metit ci biir bu réy jàppandiku ak fajar bu yéex walla gatt gu tàmbali : seetu ci jamp léegi-léegi.",
	},
	{
		articleId: 117,
		pill: 'Vaginisme',
		pillWo: 'Vaginisme',
		subtitle: "Quand la pénétration fait mal ou devient impossible : ce n'est pas 'dans la tête'.",
		subtitleWo: "Bu dugg di indi metit walla mënatul a am : du 'ci bopp rekk'.",
		intro:
			"Le vaginisme est une contraction involontaire des muscles qui rend la pénétration douloureuse ou impossible. C'est fréquent, réel, et ça se soigne.",
		introWo:
			"Vaginisme mooy ndogal bu bopp bu muscle yi buy tax dugg bi jur metit walla mënatul a am. Dafa bare, dëgg la, te dañu koy fajal.",
		points: [
			{ icon: 'body-outline', text: "Une réaction musculaire involontaire, pas un manque de désir ou un refus.", textWo: "Ndogal bu muscle bu bopp, du ndetteef walla bañ." },
			{ icon: 'heart-outline', text: 'Peut toucher toute pénétration : rapport, tampon, examen gynécologique.', textWo: 'Mën na jàppandiku ci dugg bu nekk : séy, tampon, seetlu gynécologique.' },
			{ icon: 'medkit-outline', text: 'Kinésithérapie pelvienne et accompagnement spécialisé donnent de bons résultats.', textWo: 'Kinésithérapie ci biir ak ndimbal specialisé dañuy jox njariñ yu baax.' },
		],
		retain: 'Le vaginisme se soigne : consulter sans honte est la première étape vers un mieux-être.',
		retainWo: 'Vaginisme dañu koy fajal : seetu bu amul kersa mooy njëkk tàllibe jëm ci wér gu gën a baax.',
		consult:
			"Si toute pénétration est systématiquement douloureuse ou impossible, une consultation spécialisée peut aider.",
		consultWo:
			"Su dugg bu nekk di indi metit walla mënatul a am, benn consultation specialisé mën na dimbali.",
	},
	{
		articleId: 120,
		pill: 'Baisse du désir',
		pillWo: 'Wàññi bëgg-bëgg',
		subtitle: 'Normale, fréquente et souvent réversible.',
		subtitleWo: 'Lu bare la, te ci ëpp mën na dellu.',
		intro:
			"Le désir sexuel varie naturellement avec le stress, les hormones, la fatigue ou la relation. Une baisse n'est pas un échec personnel.",
		introWo:
			"Bëgg-bëgg dafay soppeeku ak stress, hormones, tàyyeel walla jokkoo. Wàññi du njuumte.",
		points: [
			{ icon: 'pulse-outline', text: 'Stress, fatigue, hormones (contraception, post-partum, ménopause) influencent le désir.', textWo: 'Stress, tàyyeel, hormones (contraception, post-partum, ménopause) dañuy jàppandiku ci bëgg-bëgg.' },
			{ icon: 'chatbubbles-outline', text: 'La qualité de la relation et la communication jouent un rôle central.', textWo: 'Jokkoo bu baax ak wax ci ñaar ñi am na solo bu réy.' },
			{ icon: 'refresh-outline', text: 'Dans la grande majorité des cas, la situation évolue favorablement avec le temps ou un accompagnement.', textWo: 'Ci ëpp cas yi, mbir mi dafay gën a baax ak jamono walla ndimbal.' },
		],
		retain: "Une baisse de désir n'est ni une faute ni une fatalité — c'est un signal à écouter.",
		retainWo: "Wàññi bëgg-bëgg du tooñ walla mujj làkk — màndarga la buy war a dégglu.",
		consult:
			"Si la baisse de désir persiste et te fait souffrir, une professionnelle peut t'aider à en identifier la cause.",
		consultWo:
			"Su wàññi bëgg-bëgg bi desee te sonn la, benn doktoor mën na la dimbali ngir xam li ko waral.",
	},
	{
		articleId: 121,
		pill: 'Excision (MGF)',
		pillWo: 'Excision (MGF)',
		subtitle: 'Comprendre, être écoutée, être soignée sans jugement.',
		subtitleWo: 'Xam, ñu dégglu la, ñu faju la bu amul jàppale.',
		intro:
			"L'excision peut avoir des conséquences durables sur la santé physique et intime. Des solutions de prise en charge et de réparation existent, dans le respect et sans jugement.",
		introWo:
			"Excision mën na am effets buy yàgg ci wér yaram ak séy. Ay fexe faju ak wutal am nañu, ci teraal te amul jàppale.",
		points: [
			{ icon: 'heart-outline', text: "Des douleurs, complications urinaires ou lors des rapports peuvent apparaître à long terme.", textWo: "Metit, jafe-jafe ci ndox walla ci séy mën nañu feeñ ci diirub yàgg." },
			{ icon: 'medkit-outline', text: 'Une prise en charge médicale et parfois chirurgicale (réparation) est possible.', textWo: 'Faju médical ak léegi-léegi opération (wutal) mën na am.' },
			{ icon: 'people-outline', text: "Un accompagnement psychologique aide autant que le soin physique.", textWo: "Ndimbal ci xel dina dimbali ni faju yaram." },
		],
		retain: "Tu as le droit d'être soignée et écoutée sans jugement, quel que soit ton vécu.",
		retainWo: "Am nga sañ-sañu ñu faju la te dégglu la bu amul jàppale, li mu doon sa dund.",
		consult:
			"Pour des douleurs, complications, ou simplement pour en parler, une professionnelle formée et bienveillante peut t'accompagner.",
		consultWo:
			"Ngir metit, jafe-jafe, walla ngir wax ci, benn doktoor bu xam te am yërmande mën na la topp.",
	},
	{
		articleId: 130,
		pill: 'PMA',
		pillWo: 'PMA',
		subtitle: 'Insémination, FIV : des solutions concrètes au Sénégal.',
		subtitleWo: 'Insémination, FIV : fexe yu dëgg ci Senegaal.',
		intro:
			"Face à l'infertilité, la procréation médicalement assistée (PMA) propose des solutions réelles, disponibles dans plusieurs centres au Sénégal.",
		introWo:
			"Ci kanam njafeel am doom, PMA dafay jox fexe yu dëgg, am nañu ci ay centres ci Senegaal.",
		points: [
			{ icon: 'medkit-outline', text: "Insémination artificielle et FIV sont proposées par des centres spécialisés au Sénégal.", textWo: "Insémination artificielle ak FIV, ay centres specialisé ci Senegaal dañu leen di jox." },
			{ icon: 'document-text-outline', text: 'Un cadre légal encadre la PMA ; un bilan de fertilité en couple est la première étape.', textWo: 'Yoon bu wóor moo jiite PMA ; bilan fertilité ci ñaar ñi mooy njëkk tàllibe.' },
			{ icon: 'cash-outline', text: "Le coût et l'accès varient selon les centres : se renseigner tôt aide à planifier.", textWo: "Coût bi ak jotaayu dañuy soppeeku ci centres yi : xam ko gaaw dina la dimbali ngir waajal." },
		],
		retain: "La PMA est un chemin parmi d'autres : un accompagnement médical adapté aide à avancer sereinement.",
		retainWo: "PMA benn yoon la ci yeneen : ndimbal médical bu jubluji dina la dimbali ngir dox ak jàmm.",
		consult:
			"Après un bilan de fertilité, une spécialiste en PMA peut orienter vers l'option la plus adaptée à ta situation.",
		consultWo:
			"Ginnaaw bilan fertilité, benn specialiste PMA mën na la jubluji ci option bi gën a jubluji sa mbir.",
	},
];

export const getFicheHighlight = (articleId: number) =>
	FICHE_HIGHLIGHTS.find((fiche) => fiche.articleId === articleId);
