import type { UrgencyLevel } from '../constants/urgency';
import type { LifeSituation } from '../context/appcontext';

export interface ArticleSection {
	type: 'heading' | 'text' | 'list' | 'quote' | 'warning' | 'tip';
	content?: string;
	items?: string[];
	fr?: string;
	wo?: string;
	itemsFr?: string[];
	itemsWo?: string[];
}

export interface Article {
	id: number;
	category: string;
	categoryWo: string;
	lifeStage: string;
	lifeStageWo: string;
	lifeSituations: LifeSituation[];
	ageRange: string;
	title: string;
	titleWo: string;
	description: string;
	descriptionWo: string;
	stage: 'young' | 'pregnant' | 'mature';
	audio: boolean;
	readTime: string;
	author: string;
	authorWo: string;
	rating: number;
	readers: number;
	featured: boolean;
	tags: string[];
	tagsWo: string[];
	content: ArticleSection[];
	verified?: boolean;
	urgencyLevel?: UrgencyLevel;
}

const BASE_ARTICLES: Article[] = [
	{
		id: 1,
		category: 'Contraception',
		categoryWo: 'Contraception',
		lifeStage: 'Protection',
		lifeStageWo: 'Jafe',
		lifeSituations: ['contraception', 'curious', 'cycles', 'general'],
		ageRange: 'all',
		title: 'Choisir sa méthode contraceptive',
		titleWo: 'Tànnal sa méthode contraception',
		description:
			"Guide complet des méthodes disponibles en Afrique de l'Ouest : pilule, implant, DIU, préservatif et méthodes naturelles.",
		descriptionWo:
			"Guide bu mat ci méthodes yi am ci Afrique de l'Ouest : pilule, implant, DIU, préservatif ak méthodes naturelles.",
		stage: 'young',
		audio: true,
		readTime: '10 min',
		author: 'Dr. Fatou Diallo, Gynécologue',
		authorWo: 'Dr. Fatou Diallo, Gynécologue',
		rating: 4.9,
		readers: 3421,
		featured: true,
		tags: ['Contraception', 'Planning Familial', 'Prévention', 'Santé Sexuelle'],
		tagsWo: ['Contraception', 'Planning Familial', 'Prévention', 'Santé Sexuelle'],
		content: [
			{
				type: 'heading',
				fr: 'Pourquoi la contraception ?',
				wo: 'Lu tax contraception ?',
			},
			{
				type: 'text',
				fr: "La contraception permet de choisir le moment d'avoir des enfants, de protéger sa santé et de vivre sa sexualité sereinement. C'est un droit fondamental pour toute femme.",
				wo: 'Contraception bi dafa jox la ci tànnal temps ci am doom, saxal sa yaram te vivre sa sexualité ci jàmm. Droit bu njëkk la ci yëpp jigéen.',
			},
		],
	},
	{
		id: 2,
		category: 'Grossesse',
		categoryWo: 'Gàtt',
		lifeStage: 'Maternité',
		lifeStageWo: 'Yaayam',
		lifeSituations: ['pregnant', 'trying'],
		ageRange: 'all',
		title: "Vivre une grossesse saine en Afrique de l'Ouest",
		titleWo: "Am gàtt bu saf ci Afrique de l'Ouest",
		description:
			"Alimentation, suivi médical, signes d'alerte et préparation à l'accouchement. Tout pour une grossesse sereine.",
		descriptionWo:
			"Lekk, suivi médical, signes d'alerte ak préparation fànnaan. Lépp ngir am gàtt bu jàmm.",
		stage: 'pregnant',
		audio: true,
		readTime: '12 min',
		author: 'Sage-femme Aminata Ndiaye',
		authorWo: 'Sage-femme Aminata Ndiaye',
		rating: 4.9,
		readers: 2845,
		featured: true,
		tags: ['Grossesse', 'Maternité', 'Nutrition', 'Suivi prénatal'],
		tagsWo: ['Gàtt', 'Yaayam', 'Lekk', 'Suivi prénatal'],
		content: [
			{
				type: 'heading',
				fr: 'Les 9 mois : un voyage sacré',
				wo: '9 mois yi : voyage bu njëkk',
			},
			{
				type: 'text',
				fr: "La grossesse est une période de transformation profonde. Ton corps travaille chaque jour pour créer la vie. Voici comment l'accompagner avec douceur.",
				wo: 'Gàtt bi dafa am transformation bu rafet. Sa yaram dafa liggéey bésnéew ngir jaar vie. Men la nu ko ëpp ak douceur.',
			},
		],
	},
	{
		id: 3,
		category: 'Fertilité',
		categoryWo: 'Fertilité',
		lifeStage: 'Conception',
		lifeStageWo: 'Conception',
		lifeSituations: ['trying', 'cycles', 'general'],
		ageRange: '18-44',
		title: 'Comprendre sa fertilité et optimiser ses chances',
		titleWo: 'Xam sa fertilité te optimiser sa chances',
		description:
			"Le cycle menstruel, la fenêtre de fertilité, les signes d'ovulation et conseils pour augmenter ses chances de conception.",
		descriptionWo:
			'Cycle menstruel bi, temps bi nga mën gàtt, signes ovulation ak conseils ngir yàgg sa chances ci conception.',
		stage: 'young',
		audio: true,
		readTime: '9 min',
		author: 'Dr. Mariama Sow, Spécialiste fertilité',
		authorWo: 'Dr. Mariama Sow, Spécialiste fertilité',
		rating: 4.7,
		readers: 1892,
		featured: false,
		tags: ['Fertilité', 'Ovulation', 'Conception', 'Cycle menstruel'],
		tagsWo: ['Fertilité', 'Ovulation', 'Conception', 'Cycle menstruel'],
		content: [
			{
				type: 'heading',
				fr: 'Le cycle menstruel : la carte de ta fertilité',
				wo: 'Cycle menstruel bi : carte sa fertilité',
			},
			{
				type: 'text',
				fr: "Un cycle dure en moyenne 28 jours, mais il peut varier de 21 à 35 jours. Connaître ton cycle t'aide à mieux repérer ta fenêtre de fertilité et à comprendre les signes que ton corps t'envoie.",
				wo: 'Cycle bi dafa mën a tollu 28 jours ci moyenne, waaye mën na soppeeku diggante 21 ak 35 jours. Xam sa cycle dafa la dimbali nga gën a xam sa fenêtre de fertilité ak signes yi sa yaram di la jox.',
			},
			{
				type: 'heading',
				fr: 'La fenêtre de fertilité',
				wo: 'Fenêtre de fertilité bi',
			},
			{
				type: 'text',
				fr: "Tu es fertile environ 5 jours avant l'ovulation et le jour de l'ovulation. L'ovulation survient généralement 14 jours avant les prochaines règles, mais cela peut varier d'une femme à l'autre.",
				wo: 'Danga mën a am doom lu mat 5 jours bala ovulation ak bésu ovulation bi. Ovulation bi dafa faral di am lu mat 14 jours bala règles yu bees yi, waaye mën na soppeeku ci jigéen bu nekk.',
			},
			{
				type: 'heading',
				fr: "Signes d'ovulation",
				wo: 'Signes ovulation',
			},
			{
				type: 'list',
				itemsFr: [
					'Glaire cervicale claire et élastique',
					'Légère hausse de température corporelle',
					'Augmentation de la libido',
					"Douleur légère d'un côté du bas-ventre",
					'Léger spotting, plus rare',
				],
				itemsWo: [
					'Glaire cervicale bu leer te mën a yoor',
					'Thermomètre buy wone yaram bi gën a tàng tuuti',
					'Libido bi yokku',
					'Mettit bu ndaw ci benn wetu biir bi',
					'Spotting bu ndaw, lu weesu',
				],
			},
			{
				type: 'tip',
				fr: "Conseil pratique : note chaque jour la qualité de ta glaire cervicale. C'est souvent l'un des signes les plus utiles pour repérer l'ovulation, même sans technologie.",
				wo: 'Pexe bu am solo: bindal bés bu nekk ni glaire cervicale bi mel. Loolu mooy benn ci signes yi gën a jariñ ngir xam ovulation, doonte amul technologie.',
			},
			{
				type: 'warning',
				fr: "Si tes cycles sont très irréguliers, très douloureux ou si tu essaies de concevoir depuis plusieurs mois sans résultat, un avis médical peut t'aider à y voir plus clair.",
				wo: 'Bu sa cycle yi baree soppeeku, walla metti lool, walla ngay jéema am doom te dara amul ay weer yu bari, avis medical mën na la dimbali nga gën a leeral xaalis bi.',
			},
		],
	},
	{
		id: 4,
		category: 'IST & Prévention',
		categoryWo: 'IST & Prévention',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'contraception', 'cycles'],
		ageRange: 'all',
		title: 'Infections Sexuellement Transmissibles : prévenir et traiter',
		titleWo: 'Infections Sexuellement Transmissibles : jiit te wër',
		description:
			'VIH/SIDA, hépatites, chlamydia, gonorrhée, syphilis, HPV : symptômes, dépistage et traitement.',
		descriptionWo:
			'VIH/SIDA, hépatites, chlamydia, gonorrhée, syphilis, HPV : symptômes, dépistage te wër.',
		stage: 'young',
		audio: true,
		readTime: '11 min',
		author: 'Dr. Cheikh Diop, Infectiologue',
		authorWo: 'Dr. Cheikh Diop, Infectiologue',
		rating: 4.8,
		readers: 4123,
		featured: true,
		tags: ['IST', 'Prévention', 'Dépistage', 'Santé Sexuelle', 'VIH'],
		tagsWo: ['IST', 'Prévention', 'Dépistage', 'Santé Sexuelle', 'VIH'],
		content: [
			{
				type: 'heading',
				fr: "Qu'est-ce qu'une IST ?",
				wo: 'Lu IST ?',
			},
			{
				type: 'text',
				fr: "Une IST est une infection transmise lors de rapports intimes non protégés, mais aussi parfois par le sang ou de la mère à l'enfant. Beaucoup d'IST sont silencieuses au début.",
				wo: "IST mooy infection buy jële ci rapports intimes bu dul aar, waaye yenn mën nañu jële itam ci deret walla ci yaay jëm ci doom. Bëri IST duñu won seen bopp ci njàlbéen.",
			},
			{
				type: 'heading',
				fr: 'Signes possibles',
				wo: 'Signes yi mën a am',
			},
			{
				type: 'list',
				itemsFr: [
					'Brûlures en urinant',
					'Pertes inhabituelles ou malodorantes',
					'Démangeaisons ou plaies au niveau intime',
					'Douleurs pendant les rapports',
					'Fièvre ou ganglions dans certains cas',
				],
				itemsWo: [
					'Brûlures bu ngay suuxat',
					'Pertes yu bees walla yu sàmm',
					'Démangeaisons walla ay gaañu ci wàllu intime',
					'Mettit ci rapports intimes',
					'Fievre walla ganglions ci yenn xaalis',
				],
			},
			{
				type: 'heading',
				fr: 'Comment se protéger ?',
				wo: 'Naka ngay aar sa bopp ?',
			},
			{
				type: 'list',
				itemsFr: [
					'Utiliser correctement un préservatif à chaque rapport',
					'Faire un dépistage régulier si tu as un nouveau partenaire',
					'Consulter rapidement si un symptôme apparaît',
					'Éviter de prendre des médicaments sans avis médical',
				],
				itemsWo: [
					'Jëfandikoo préservatif bu baax ci bépp rapport',
					'Def dépistage bu siiw su fekkee am nga partenaire bu bees',
					'Dem tabax bu gaaw su signe feeñee',
					'Bul faj sa bopp rekk su amul avis médical',
				],
			},
			{
				type: 'tip',
				fr: "Le dépistage est souvent simple et rapide. Se faire tester tôt permet de traiter plus vite et de protéger son ou sa partenaire.",
				wo: 'Dépistage bi lu bari yomb na te gaaw na. Def test bu gaaw dafay may mujjal faj bu gaaw te aar sa partenaire.',
			},
			{
				type: 'warning',
				fr: "En cas de douleurs importantes, de fièvre, de saignement inhabituel ou si tu es enceinte, consulte sans attendre.",
				wo: 'Su amee mettit bu tar, fievre, deret bu dul normal walla nga am gàtt, dem tabax bu gaaw.',
			},
		],
	},
	{
		id: 5,
		category: 'Maladies chroniques',
		categoryWo: 'Maladies chroniques',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['cycles', 'general', 'trying'],
		ageRange: '18-49',
		title: 'Endométriose : comprendre et gérer la douleur',
		titleWo: 'Endométriose : xam te gérer douleur bi',
		description: 'Maladie chronique touchant 1 femme sur 10. Symptômes, diagnostic et traitements disponibles.',
		descriptionWo: 'Maladie chronique bu am ci 1 jigéen ci 10. Symptômes, diagnostic ak traitements yi am.',
		stage: 'young',
		audio: true,
		readTime: '10 min',
		author: 'Dr. Aïssatou Ba, Gynécologue',
		authorWo: 'Dr. Aïssatou Ba, Gynécologue',
		rating: 4.6,
		readers: 982,
		featured: false,
		tags: ['Endométriose', 'Douleurs menstruelles', 'Maladies chroniques', 'Fertilité'],
		tagsWo: ['Endométriose', 'Douleurs règles', 'Maladies chroniques', 'Fertilité'],
		content: [
			{ type: 'heading', fr: "Qu'est-ce que l'endométriose ?", wo: 'Lu endométriose ?' },
			{
				type: 'text',
				fr: "L'endométriose survient lorsque du tissu proche de l'endomètre se développe en dehors de l'utérus. Cela peut provoquer une inflammation chronique et des douleurs importantes.",
				wo: 'Endométriose dafay am su tissu bu jege endomètre bi di mag ci biti utérus bi. Loolu mën na jur inflammation buy yàgg ak mettit bu tar.',
			},
			{ type: 'heading', fr: 'Symptômes fréquents', wo: 'Symptômes yi ñu baree gis' },
			{
				type: 'list',
				itemsFr: [
					'Règles très douloureuses',
					'Douleurs pelviennes en dehors des règles',
					'Douleurs pendant les rapports',
					'Fatigue importante',
					'Difficultés à concevoir chez certaines femmes',
				],
				itemsWo: [
					'Règles yu metti lool',
					'Mettit pelvienne ci biti règles yi',
					'Mettit ci rapports intimes',
					'Fatigue bu bare',
					'Jafe-jafe ngir am doom ci yenn jigéen',
				],
			},
			{ type: 'heading', fr: 'Prise en charge', wo: 'Ni ñuy ko topptoo' },
			{
				type: 'text',
				fr: "Le diagnostic peut demander du temps. La prise en charge repose sur l'écoute, le soulagement de la douleur, parfois des traitements hormonaux, et un suivi adapté au projet de vie de la femme.",
				wo: 'Diagnostic bi mën na yàgg. Topptoo bi mi ngi aju ci déglu, dindi mettit bi, yenn saa yi ci traitements hormonaux, ak suivi bu méngook dund ak bëgg-bëggu jigéen ji.',
			},
			{
				type: 'tip',
				fr: "Noter les jours de douleur, leur intensité et leur lien avec le cycle peut aider la consultation.",
				wo: 'Bind bés yi mettit di am, ni mu tar ak ni mu jappandikoo ak cycle bi mën na dimbali ci consultation.',
			},
			{
				type: 'warning',
				fr: "Si la douleur t'empêche d'aller à l'école, au travail ou de dormir, il ne faut pas la banaliser.",
				wo: 'Bu mettit bi la tere nga dem ekool, liggéey walla nelaw, warul nga ko jàppe lu yomb rekk.',
			},
		],
	},
	{
		id: 6,
		category: 'Maladies chroniques',
		categoryWo: 'Maladies chroniques',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['cycles', 'trying', 'general'],
		ageRange: '18-44',
		title: 'SOPK : Syndrome des Ovaires Polykystiques',
		titleWo: 'SOPK : Syndrome Ovaires Polykystiques',
		description: 'Troubles hormonaux, cycles irréguliers, fertilité : comprendre et vivre avec le SOPK.',
		descriptionWo: 'Troubles hormonaux, cycles irréguliers, fertilité : xam te vivre ak SOPK.',
		stage: 'young',
		audio: true,
		readTime: '9 min',
		author: 'Dr. Mariama Sow, Endocrinologue',
		authorWo: 'Dr. Mariama Sow, Endocrinologue',
		rating: 4.7,
		readers: 1234,
		featured: false,
		tags: ['SOPK', 'Hormones', 'Fertilité', 'Cycle irrégulier'],
		tagsWo: ['SOPK', 'Hormones', 'Fertilité', 'Cycle irrégulier'],
		content: [
			{ type: 'heading', fr: "Qu'est-ce que le SOPK ?", wo: 'Lu SOPK ?' },
			{
				type: 'text',
				fr: "Le SOPK est un trouble hormonal fréquent. Il peut affecter l'ovulation, le cycle menstruel, la peau, le poids et parfois la fertilité.",
				wo: 'SOPK mooy trouble hormonal bu bari. Mën na jàpp ovulation, cycle menstruel, der, tolluwaay ak yenn saa yi fertilité.',
			},
			{ type: 'heading', fr: 'Ce que tu peux remarquer', wo: 'Li nga mën a gis' },
			{
				type: 'list',
				itemsFr: [
					'Cycles très espacés ou irréguliers',
					'Acné ou peau plus grasse',
					'Pilosité plus marquée chez certaines femmes',
					'Prise de poids ou difficulté à en perdre',
					'Signes d’ovulation moins clairs',
				],
				itemsWo: [
					'Cycles yu sori lool walla yu soppeeku',
					'Acné walla der buy taw',
					'Kaw kawar buy gën a feeñ ci yenn jigéen',
					'Tolluwaay buy yokku walla jafe-jafe ngir wàññi ko',
					'Signes ovulation yu dul leer',
				],
			},
			{ type: 'heading', fr: 'Vivre avec le SOPK', wo: 'Dund ak SOPK' },
			{
				type: 'text',
				fr: "Un suivi médical aide à comprendre ce qui se passe et à choisir les options adaptées : hygiène de vie, traitement hormonal, suivi de l'ovulation ou accompagnement si un projet de grossesse existe.",
				wo: 'Suivi médical dafay dimbali nga xam li ngay dund ak tànnal options yi la méngool : dund gu sell, traitement hormonal, topptoo ovulation walla ndimbal su fekkee am nga projet gàtt.',
			},
			{
				type: 'tip',
				fr: "Le SOPK ne veut pas dire stérilité. Beaucoup de femmes avec un SOPK peuvent concevoir avec un bon accompagnement.",
				wo: 'SOPK du tekki ne doo mën a am doom. Jigéen yu bari am nañu doom ak SOPK bu ñu amee ndimbal bu baax.',
			},
		],
	},
	{
		id: 7,
		category: 'Post-partum',
		categoryWo: 'Après doom',
		lifeStage: 'Maternité',
		lifeStageWo: 'Yaayam',
		lifeSituations: ['postpartum'],
		ageRange: 'all',
		title: "Le post-partum : prendre soin de soi après l'accouchement",
		titleWo: 'Après doom bi : saxal sa boppam après fànnaan',
		description:
			'Récupération physique, allaitement, baby blues, sexualité : tout sur les 40 jours et au-delà.',
		descriptionWo: 'Récupération physique, allaitement, baby blues, sexualité : lépp ci 40 jours yi te ngir ba ci kanam.',
		stage: 'pregnant',
		audio: true,
		readTime: '13 min',
		author: 'Sage-femme Aminata Ndiaye',
		authorWo: 'Sage-femme Aminata Ndiaye',
		rating: 4.9,
		readers: 2156,
		featured: false,
		tags: ['Post-partum', 'Allaitement', 'Récupération', 'Baby blues'],
		tagsWo: ['Après doom', 'Allaitement', 'Récupération', 'Baby blues'],
		content: [
			{ type: 'heading', fr: 'Les 40 jours : un temps sacré', wo: '40 jours yi : temps bu njëkk' },
			{
				type: 'text',
				fr: "Le post-partum est une période de récupération physique, émotionnelle et sociale. Le corps a besoin de repos, de soins et de soutien.",
				wo: 'Post-partum mooy waxtu bu yaram, xel ak dund di dellu ci seen ndànk-ndànk. Yaram bi soxla noppalu, soins ak ndimbal.',
			},
			{ type: 'heading', fr: 'Ce qui est fréquent', wo: 'Li ñu baree gis' },
			{
				type: 'list',
				itemsFr: [
					'Fatigue importante les premières semaines',
					'Saignements progressifs puis diminution',
					'Montée de lait et adaptation à l’allaitement',
					'Vulnérabilité émotionnelle ou baby blues',
				],
				itemsWo: [
					'Fatigue bu bare ci ay semaine yu njëkk',
					'Deret buy ndànk-ndànk wàññiku',
					'Meew buy tàmbali ak njàngum allaitement',
					'Xol buy gën a yëngu walla baby blues',
				],
			},
			{ type: 'heading', fr: 'Prendre soin de soi', wo: 'Naka ngay saxal sa bopp' },
			{
				type: 'list',
				itemsFr: [
					'Boire, manger et dormir dès que possible',
					'Demander de l’aide autour de soi',
					'Consulter si la douleur ou le saignement inquiète',
					'Parler de son humeur sans honte',
				],
				itemsWo: [
					'Naan, lekk ak nelaw saa su mënée am',
					'Laaj ndimbal ci nit ñi nga wër',
					'Dem tabax su mettit walla deret bi la jàq',
					'Wax ci sa humeur te amul rus',
				],
			},
			{
				type: 'warning',
				fr: "Consulte rapidement en cas de fièvre, de saignement abondant, de douleur intense, ou si la tristesse devient envahissante.",
				wo: 'Dem tabax bu gaaw su amee fievre, deret bu bari, mettit bu tar, walla nakharlu bu la gëna di jàpp.',
			},
		],
	},
	{
		id: 8,
		category: 'Ménopause',
		categoryWo: 'Ménopause',
		lifeStage: 'Plénitude',
		lifeStageWo: 'Plénitude',
		lifeSituations: ['menopause', 'general'],
		ageRange: '45+',
		title: 'Ménopause : une nouvelle étape de vie',
		titleWo: 'Ménopause : yoon bu bees ci vie',
		description: 'Symptômes, traitements naturels et hormonaux, bien-être et sagesse de cette transition.',
		descriptionWo: 'Symptômes, traitements naturels ak hormonaux, jàmm ak xam-xam ci transition bi.',
		stage: 'mature',
		audio: true,
		readTime: '11 min',
		author: 'Dr. Mariama Sow, Gynécologue',
		authorWo: 'Dr. Mariama Sow, Gynécologue',
		rating: 4.8,
		readers: 1567,
		featured: false,
		tags: ['Ménopause', 'Hormones', 'Bouffées de chaleur', 'Bien-être'],
		tagsWo: ['Ménopause', 'Hormones', 'Bouffées chaleur', 'Jàmm'],
		content: [
			{ type: 'heading', fr: "Qu'est-ce que la ménopause ?", wo: 'Lu ménopause ?' },
			{
				type: 'text',
				fr: "La ménopause correspond à l'arrêt définitif des règles. C'est une transition normale, mais les symptômes et le vécu varient beaucoup d'une femme à l'autre.",
				wo: 'Ménopause mooy jeexital gu mat gu règles yi. Transition bu normal la, waaye symptômes ak ni jigéen ji koy dunde mën na soppeeku.',
			},
			{ type: 'heading', fr: 'Symptômes possibles', wo: 'Symptômes yi mën a am' },
			{
				type: 'list',
				itemsFr: [
					'Bouffées de chaleur',
					'Troubles du sommeil',
					'Variations d’humeur',
					'Sécheresse vaginale',
					'Cycles irréguliers en préménopause',
				],
				itemsWo: [
					'Bouffées de chaleur',
					'Jafe-jafe ci nelaw',
					'Humeur buy soppeeku',
					'Secheresse vaginale',
					'Cycles yu soppeeku ci préménopause',
				],
			},
			{
				type: 'text',
				fr: "Le confort passe par une bonne information, l'activité physique, l'alimentation, et parfois un accompagnement médical ou psychologique.",
				wo: 'Jàmm ji dafay jaar ci xam-xam bu baax, movement, lekk wu sell, ak yenn saa yi ndimbal médical walla psychologique.',
			},
			{
				type: 'tip',
				fr: "Parler de la ménopause avec une professionnelle de santé peut aider à trouver des solutions adaptées à tes symptômes.",
				wo: 'Wax ci ménopause ak professionnelle santé mën na dimbali nga gis solutions yu méngook sa symptômes.',
			},
		],
	},
	{
		id: 9,
		category: 'Infertilité',
		categoryWo: 'Infertilité',
		lifeStage: 'Conception',
		lifeStageWo: 'Conception',
		lifeSituations: ['trying', 'general'],
		ageRange: '18-49',
		title: 'Infertilité : causes, examens et solutions',
		titleWo: 'Infertilité : causes, examens ak solutions',
		description: 'Quand consulter, bilans de fertilité, PMA et adoption. Briser le tabou avec empathie.',
		descriptionWo: 'Kañ consultez, bilans fertilité, PMA ak adoption. Fessal tabou bi ak empathie.',
		stage: 'young',
		audio: true,
		readTime: '12 min',
		author: 'Dr. Aïssatou Ba, Spécialiste fertilité',
		authorWo: 'Dr. Aïssatou Ba, Spécialiste fertilité',
		rating: 4.7,
		readers: 1423,
		featured: false,
		tags: ['Infertilité', 'PMA', 'Fertilité', 'Conception'],
		tagsWo: ['Infertilité', 'PMA', 'Fertilité', 'Conception'],
		content: [
			{ type: 'heading', fr: "Qu'est-ce que l'infertilité ?", wo: 'Lu infertilité ?' },
			{
				type: 'text',
				fr: "On parle d'infertilité lorsqu'une grossesse ne survient pas après plusieurs mois de rapports réguliers sans contraception. Cela concerne les femmes comme les hommes.",
				wo: 'Ñuy wax infertilité su gàtt amul ginnaaw ay weer yu bari ci rapports yu siiw te amul contraception. Loolu jàpp jigéen ak góor.',
			},
			{ type: 'heading', fr: 'Causes possibles', wo: 'Causes yi mën a am' },
			{
				type: 'list',
				itemsFr: [
					'Troubles de l’ovulation',
					'Problèmes de trompes ou d’utérus',
					'IST anciennes non traitées',
					'Facteurs masculins liés au sperme',
					'Âge et certaines maladies chroniques',
				],
				itemsWo: [
					'Jafe-jafe ci ovulation',
					'Jafe-jafe ci trompes walla utérus',
					'IST yu mag yu ñu dul faj',
					'Facteurs yu jëm ci góor ak sperme',
					'At ak yenn maladies chroniques',
				],
			},
			{ type: 'heading', fr: 'Premiers examens', wo: 'Examens yu njëkk' },
			{
				type: 'text',
				fr: "Le bilan peut inclure des questions sur le cycle, des tests hormonaux, une échographie, une évaluation du sperme, ou d'autres examens selon la situation.",
				wo: 'Bilan bi mën na boole laaj ci cycle, tests hormonaux, échographie, xool ni sperme bi mel, walla yeneen examens selon xaalis bi.',
			},
			{
				type: 'tip',
				fr: "Chercher de l'aide tôt permet d'identifier plus vite les solutions. L'infertilité n'est pas une faute ni une honte.",
				wo: 'Seet ndimbal bu gaaw dafay may nga gën a gaaw gis solutions yi. Infertilité du bàkkaar te du rus.',
			},
		],
	},
	{
		id: 10,
		category: 'Maladies chroniques',
		categoryWo: 'Maladies chroniques',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'cycles'],
		ageRange: 'all',
		title: 'Maladies chroniques et santé reproductive',
		titleWo: 'Maladies chroniques ak santé reproductive',
		description: 'Diabète, hypertension, drépanocytose : impact sur le cycle, la grossesse et la fertilité.',
		descriptionWo: 'Diabète, hypertension, drépanocytose : impact ci cycle, gàtt ak fertilité.',
		stage: 'young',
		audio: true,
		readTime: '10 min',
		author: 'Dr. Cheikh Diop, Médecin généraliste',
		authorWo: 'Dr. Cheikh Diop, Médecin généraliste',
		rating: 4.6,
		readers: 892,
		featured: false,
		tags: ['Maladies chroniques', 'Diabète', 'Hypertension', 'Drépanocytose'],
		tagsWo: ['Maladies chroniques', 'Diabète', 'Hypertension', 'Drépanocytose'],
		content: [
			{ type: 'heading', fr: 'Vivre avec une maladie chronique', wo: 'Vivre ak maladie chronique' },
			{
				type: 'text',
				fr: "Le diabète, l'hypertension ou la drépanocytose peuvent influencer le cycle, la fertilité, la grossesse ou le choix d'une contraception. Un suivi régulier change beaucoup les choses.",
				wo: 'Diabète, hypertension walla drépanocytose mën nañu jàpp cycle, fertilité, gàtt walla ni ñuy tànne contraception. Suivi bu siiw dafay soppi lu bari.',
			},
			{ type: 'heading', fr: 'Points de vigilance', wo: 'Li war a tax nga moytu' },
			{
				type: 'list',
				itemsFr: [
					'Vérifier si les traitements sont compatibles avec un projet de grossesse',
					'Signaler toute maladie chronique pendant une consultation SSR',
					'Surveiller la tension, la glycémie ou la fatigue selon le cas',
					'Ne pas arrêter un traitement sans avis médical',
				],
				itemsWo: [
					'Xool ndax traitements yi méngoo nañu ak projet gàtt',
					'Waxal sa maladie chronique bu nekk ci consultation SSR',
					'Topptoo tension, sucre walla fatigue selon xaalis bi',
					'Bul taxawal traitement bu amul avis médical',
				],
			},
			{
				type: 'tip',
				fr: "Préparer sa grossesse avec son médecin améliore souvent la sécurité de la mère et du bébé.",
				wo: 'Waajal sa gàtt ak sa médecin dafay gën a aar yaay bi ak doom bi.',
			},
		],
	},
	{
		id: 11,
		category: 'Cancers & SSR',
		categoryWo: 'Cancers & Wér wi',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'cycles', 'menopause', 'curious'],
		ageRange: 'all',
		title: "Cancer du col de l'utérus : prévenir, dépister, agir",
		titleWo: 'Cancer col utérus : jiitu, dépister, jëf',
		description:
			'Premier cancer gynécologique en Afrique de l\'Ouest. HPV, vaccination, dépistage par frottis et IVA, et traitements disponibles.',
		descriptionWo:
			'Cancer gynécologique bu njëkk ci Afrique de l\'Ouest. HPV, vaccination, dépistage frottis ak IVA, ak traitements yi am.',
		stage: 'young',
		audio: true,
		readTime: '14 min',
		author: 'Dr. Awa Cissé, Oncologue gynécologue',
		authorWo: 'Dr. Awa Cissé, Oncologue gynécologue',
		rating: 4.9,
		readers: 3245,
		featured: true,
		tags: ['Cancer', 'Col utérus', 'HPV', 'Vaccination', 'Dépistage', 'Prévention'],
		tagsWo: ['Cancer', 'Col utérus', 'HPV', 'Vaccination', 'Dépistage', 'Jiitu'],
		content: [
			{ type: 'heading', fr: 'Un cancer évitable : comprendre le cancer du col', wo: 'Cancer bu mën jiitu : xam cancer col bi' },
			{
				type: 'text',
				fr: "Le cancer du col de l'utérus est souvent lié à une infection persistante par certains types de HPV. Dépisté tôt, il peut être évité ou traité plus efficacement.",
				wo: 'Cancer col utérus bi lu bari dafay aju ci infection HPV buy yàgg. Su ñu ko dépistee gaaw, mën nañu ko jiitu walla faj ko gën a baax.',
			},
			{ type: 'heading', fr: 'Prévenir', wo: 'Jiitul ko' },
			{
				type: 'list',
				itemsFr: [
					'Vaccination contre le HPV quand elle est disponible',
					'Dépistage régulier par frottis, IVA ou autre méthode locale',
					'Consultation si saignement après rapport ou pertes inhabituelles',
				],
				itemsWo: [
					'Vaccination HPV su amee',
					'Dépistage bu siiw ak frottis, IVA walla beneen méthode bu nekk ci bërab bi',
					'Consultation su deret feeñee gannaaw rapport walla am pertes yu bees',
				],
			},
			{
				type: 'warning',
				fr: "Des saignements après les rapports, des douleurs persistantes ou des pertes anormales doivent faire consulter.",
				wo: 'Deret gannaaw rapports, mettit buy yàgg walla pertes bu dul normal war nañu tax nga dem consultation.',
			},
		],
	},
	{
		id: 12,
		category: 'Cancers & SSR',
		categoryWo: 'Cancers & Wér wi',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'menopause', 'cycles', 'postpartum'],
		ageRange: 'all',
		title: 'Cancer du sein : autopalpation, dépistage et traitements',
		titleWo: 'Cancer sein bi : autopalpation, dépistage ak traitements',
		description:
			"Apprendre l'autopalpation, connaître les facteurs de risque, le dépistage précoce et les options de traitement en Afrique de l'Ouest.",
		descriptionWo:
			"Jàng autopalpation, xam facteurs risque, dépistage bu gàw ak options traitement ci Afrique de l'Ouest.",
		stage: 'mature',
		audio: true,
		readTime: '15 min',
		author: 'Dr. Ndèye Fatou Kane, Oncologue sénologue',
		authorWo: 'Dr. Ndèye Fatou Kane, Oncologue sénologue',
		rating: 4.9,
		readers: 4567,
		featured: true,
		tags: ['Cancer du sein', 'Autopalpation', 'Dépistage', 'Mammographie', 'Prévention'],
		tagsWo: ['Cancer sein', 'Autopalpation', 'Dépistage', 'Mammographie', 'Jiitu'],
		content: [
			{ type: 'heading', fr: "Le cancer du sein en Afrique de l'Ouest", wo: "Cancer sein bi ci Afrique de l'Ouest" },
			{
				type: 'text',
				fr: "Le cancer du sein peut toucher des femmes de différents âges. Un repérage précoce améliore les chances de traitement et d'accompagnement.",
				wo: 'Cancer sein bi mën na jàpp jigéen yu at yu bare. Su ñu ko gis gaaw, chancesu traitement ak topptoo yi dinañu gën a baax.',
			},
			{ type: 'heading', fr: 'Surveiller ses seins', wo: 'Topptoo sa ween yi' },
			{
				type: 'list',
				itemsFr: [
					'Boule inhabituelle',
					'Changement de taille ou de forme',
					'Écoulement au mamelon',
					'Peau qui se rétracte ou devient épaisse',
					'Douleur persistante localisée',
				],
				itemsWo: [
					'Boule bu dul normal',
					'Soppi ci tollu walla melokaanu ween wi',
					'Liquide buy génne ci mamelon bi',
					'Der buy tàq walla gën a dëgër',
					'Mettit buy yàgg ci benn bërab',
				],
			},
			{
				type: 'tip',
				fr: "L'autopalpation aide à mieux connaître ses seins, mais elle ne remplace pas la mammographie ou l'avis médical.",
				wo: 'Autopalpation dafay dimbali nga xam sa ween yi, waaye du remplacer mammographie walla avis médical.',
			},
		],
	},
	{
		id: 13,
		category: 'Cancers & SSR',
		categoryWo: 'Cancers & Wér wi',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'menopause', 'cycles'],
		ageRange: 'all',
		title: 'Cancers gynécologiques : ovaires, endomètre et vulve',
		titleWo: 'Cancers gynécologiques : ovaires, endomètre ak vulve',
		description:
			"Symptômes souvent silencieux, facteurs de risque et prise en charge des cancers de l'ovaire, de l'endomètre et de la vulve.",
		descriptionWo:
			'Symptômes yu gën a nëbb, facteurs risque ak prise en charge cancers ovaire, endomètre ak vulve.',
		stage: 'mature',
		audio: true,
		readTime: '16 min',
		author: 'Dr. Awa Cissé, Oncologue gynécologue',
		authorWo: 'Dr. Awa Cissé, Oncologue gynécologue',
		rating: 4.8,
		readers: 1876,
		featured: false,
		tags: ['Cancer ovaire', 'Cancer endomètre', 'Cancer vulve', 'Gynécologie', 'Dépistage'],
		tagsWo: ['Cancer ovaire', 'Cancer endomètre', 'Cancer vulve', 'Gynécologie', 'Dépistage'],
		content: [
			{ type: 'heading', fr: 'Les cancers gynécologiques : des ennemis silencieux', wo: 'Cancers gynécologiques : mbokk ennemi bu nëbb' },
			{
				type: 'text',
				fr: "Les cancers de l'ovaire, de l'endomètre ou de la vulve peuvent donner des signes discrets. Une écoute attentive du corps est importante, surtout si un symptôme persiste.",
				wo: 'Cancers ovaire, endomètre walla vulve mën nañu jox signes yu sutura. Déglu sa yaram am na solo, rawatina bu signe benn buy yàgg.',
			},
			{ type: 'heading', fr: 'Signes à ne pas négliger', wo: 'Signes yu warul nga rawati' },
			{
				type: 'list',
				itemsFr: [
					'Ballonnements persistants',
					'Saignements après la ménopause',
					'Douleurs pelviennes qui reviennent',
					'Lésion ou démangeaison vulvaire persistante',
				],
				itemsWo: [
					'Boppu biir buy yàgg',
					'Deret gannaaw ménopause',
					'Mettit pelvienne buy dellusi',
					'Gaañu walla démangeaison ci vulve buy yàgg',
				],
			},
			{
				type: 'warning',
				fr: "Quand un symptôme dure plusieurs semaines, mieux vaut demander un avis professionnel que d'attendre.",
				wo: 'Bu signe benn yàggee ay semaine, gën na nga laaj avis professionnel lu dul nga muñ rekk.',
			},
		],
	},
	{
		id: 14,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'contraception', 'pregnant'],
		ageRange: 'all',
		title: 'Islam et santé reproductive',
		titleWo: 'Islam ak wér wi',
		description: 'Contraception, planification familiale et soins de santé selon les enseignements islamiques.',
		descriptionWo: 'Contraception, planification familiale ak soins wér yi selon enseignements islamiques.',
		stage: 'young',
		audio: true,
		readTime: '12 min',
		author: 'Aïcha Ndiaye, Conseillère',
		authorWo: 'Aïcha Ndiaye, Conseillère',
		rating: 4.8,
		readers: 2156,
		featured: false,
		tags: ['Islam', 'Foi', 'Contraception', 'Religion', 'SSR'],
		tagsWo: ['Islam', 'Dëgg-dëgg', 'Contraception', 'Dëgg-dëgg', 'SSR'],
		content: [
			{
				type: 'heading',
				fr: 'Foi, santé et responsabilité',
				wo: 'Ngëm, wér ak responsabilité',
			},
			{
				type: 'text',
				fr: "L'islam reconnaît le droit des femmes à prendre soin de leur santé reproductive.",
				wo: 'Islam bi dafa xam droit jigéen yi ci saxal seen wér wi.',
			},
			{
				type: 'text',
				fr: "Dans de nombreuses familles musulmanes, la planification familiale est discutée sous l'angle de la responsabilité, du bien-être du couple et de la protection de la mère.",
				wo: 'Ci ëpp familles musulmanes, planification familiale bi dañuy wax ci niñu wara yëgle responsabilité, jàmmu jëkkër ak jabar, ak aaru yaay bi.',
			},
			{
				type: 'tip',
				fr: "Une conversation respectueuse avec un soignant de confiance ou une personne ressource de la communauté peut aider à concilier foi et santé.",
				wo: 'Waxtaan bu ànd ak respect ak soignant bu la wóor walla nit ku am xam-xam ci communauté bi mën na dimbali nga méngale ngëm ak wér.',
			},
		],
	},
	{
		id: 15,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'contraception', 'pregnant'],
		ageRange: 'all',
		title: 'Christianisme et santé reproductive',
		titleWo: 'Christianisme ak wér wi',
		description: 'Perspectives chrétiennes sur la planification familiale et le respect du corps.',
		descriptionWo: 'Perspectives chrétiennes ci planification familiale ak respect yaram bi.',
		stage: 'young',
		audio: true,
		readTime: '11 min',
		author: 'Marie-Claire Sène',
		authorWo: 'Marie-Claire Sène',
		rating: 4.7,
		readers: 1843,
		featured: false,
		tags: ['Christianisme', 'Foi', 'Contraception', 'Religion', 'SSR'],
		tagsWo: ['Christianisme', 'Dëgg-dëgg', 'Contraception', 'Dëgg-dëgg', 'SSR'],
		content: [
			{
				type: 'heading',
				fr: 'Le corps, la dignité et le discernement',
				wo: 'Yaram bi, dignité ak xalaat bu sell',
			},
			{
				type: 'text',
				fr: 'Le christianisme valorise la vie, la famille et le respect du corps.',
				wo: 'Christianisme bi dafa valorise vie bi, waa kër ak respect yaram bi.',
			},
			{
				type: 'text',
				fr: "Dans de nombreuses communautés chrétiennes, la santé reproductive peut être abordée avec prudence, bienveillance et sens des responsabilités envers soi-même et sa famille.",
				wo: 'Ci ëpp communautés chrétiennes, santé reproductive mën nañu ko wax ak moytul, yërmandé ak responsabilité ci bopp ak ci njaboot.',
			},
			{
				type: 'tip',
				fr: "Quand un sujet semble sensible, s'appuyer sur un professionnel de santé de confiance peut faciliter le dialogue.",
				wo: 'Bu sujet benn yëngoo, wéeru ci professionnel santé bu la wóor mën na yombal waxtaan bi.',
			},
		],
	},
	{
		id: 16,
		category: 'SSR',
		categoryWo: 'Wér Sexuelle',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'contraception', 'cycles'],
		ageRange: 'all',
		title: 'Comprendre la Santé Sexuelle et Reproductive',
		titleWo: 'Fàtte Wér Sexuelle ak Reproductive',
		description: "Tout ce qu'il faut savoir sur tes droits, ton corps et ta santé reproductive.",
		descriptionWo: 'Lépp bu nga war a xam ci sa droits, sa yaram ak sa wér reproductive.',
		stage: 'young',
		audio: true,
		readTime: '14 min',
		author: 'Dr. Aminata Ba',
		authorWo: 'Dr. Aminata Ba',
		rating: 4.9,
		readers: 4521,
		featured: false,
		tags: ['SSR', 'Droits', 'Santé Sexuelle', 'Éducation'],
		tagsWo: ['SSR', 'Droits', 'Wér Sexuelle', 'Jàngale'],
		content: [
			{
				type: 'heading',
				fr: 'La SSR au quotidien',
				wo: 'SSR ci dund gu bés bu nekk',
			},
			{
				type: 'text',
				fr: 'La Santé Sexuelle et Reproductive concerne tous les aspects de ta santé liés à ton système reproductif.',
				wo: 'Wér Sexuelle ak Reproductive daf concerné yépp aspects sa wér yi liés ci sa système reproductif.',
			},
			{
				type: 'list',
				itemsFr: [
					'Comprendre son corps et son cycle',
					'Prévenir les grossesses non souhaitées',
					'Se protéger contre les IST',
					'Accéder au suivi de grossesse et à l’accouchement sécurisé',
					'Faire respecter ses droits et son consentement',
				],
				itemsWo: [
					'Xam sa yaram ak sa cycle',
					'Jiit gàtt gu ñu bëggul',
					'Aar sa bopp ci IST',
					'Am suivi gàtt ak fànnaan bu aar',
					'Saxal sa droits ak sa consentement',
				],
			},
			{
				type: 'tip',
				fr: "La SSR ne concerne pas seulement la maladie. Elle parle aussi de bien-être, d'information, de choix et de dignité.",
				wo: 'SSR du ci feebar rekk. Dafay itam wax ci jàmm, xam-xam, tànn ak dignité.',
			},
		],
	},
	{
		id: 17,
		category: 'Contraception',
		categoryWo: 'Contraception',
		lifeStage: 'Protection',
		lifeStageWo: 'Jafe',
		lifeSituations: ['contraception', 'general', 'curious'],
		ageRange: 'all',
		title: "Contraception d'urgence : quand et comment l'utiliser",
		titleWo: "Contraception d'urgence : kañ ak naka ñuy ko jëfandikoo",
		description:
			"Pilule d'urgence, délai d'utilisation, efficacité et idées reçues à connaître après un rapport non protégé.",
		descriptionWo:
			"Pilule d'urgence, waxtu jëfandikoo, efficacité ak xalaat yu wrong yu war a xam ginnaaw rapport bu amul aar.",
		stage: 'young',
		audio: true,
		readTime: '8 min',
		author: 'Dr. Fatou Diallo, Gynécologue',
		authorWo: 'Dr. Fatou Diallo, Gynécologue',
		rating: 4.8,
		readers: 1986,
		featured: false,
		tags: ['Contraception', 'Urgence', 'Pilule du lendemain', 'Prévention'],
		tagsWo: ['Contraception', 'Urgence', 'Pilule du lendemain', 'Prévention'],
		content: [
			{ type: 'heading', fr: "A quoi sert la contraception d'urgence ?", wo: "Lu tax ñuy jëfandikoo contraception d'urgence ?" },
			{
				type: 'text',
				fr: "La contraception d'urgence peut réduire le risque de grossesse après un rapport non protégé ou en cas d'oubli de méthode. Elle doit être utilisée le plus tôt possible.",
				wo: "Contraception d'urgence mën na wàññi risque gàtt ginnaaw rapport bu amul aar walla bu amee oubli ci méthode bi. War naa ñu ko jëfandikoo bu gaaw."
			},
			{
				type: 'list',
				itemsFr: [
					'Elle ne remplace pas une méthode régulière.',
					'Elle ne protège pas contre les IST.',
					'Plus elle est prise tôt, plus elle a de chances d’être utile.',
					'En cas de vomissement rapide après la prise, demande conseil sans tarder.',
				],
				itemsWo: [
					'Du wuutu méthode bu siiw.',
					'Du aar ci IST.',
					'Bu ñu ko jëlee bu gaaw, moo gën a mën a dimbali.',
					'Su vomissement amee bu gaaw ginnaaw prise bi, laajal digalante bu gaaw.',
				],
			},
		],
	},
	{
		id: 18,
		category: 'Grossesse',
		categoryWo: 'Gàtt',
		lifeStage: 'Maternité',
		lifeStageWo: 'Yaayam',
		lifeSituations: ['pregnant', 'trying', 'general'],
		ageRange: 'all',
		title: "Premiers signes de grossesse : ce qu'ils veulent dire",
		titleWo: "Signes yu njëkk ci gàtt : lan lañuy tekki",
		description:
			"Retard de règles, nausées, fatigue, seins sensibles : comment reconnaître les premiers changements et quand faire un test.",
		descriptionWo:
			"Retard règles, nausées, fatigue, ween yuy metti : naka ngay xame soppi yu njëkk ak kañ nga wara def test.",
		stage: 'pregnant',
		audio: true,
		readTime: '8 min',
		author: 'Sage-femme Aminata Ndiaye',
		authorWo: 'Sage-femme Aminata Ndiaye',
		rating: 4.8,
		readers: 1764,
		featured: false,
		tags: ['Grossesse', 'Test de grossesse', 'Retard de règles', 'Symptômes'],
		tagsWo: ['Gàtt', 'Test gàtt', 'Retard règles', 'Symptômes'],
		content: [
			{ type: 'heading', fr: 'Reconnaître les premiers signes', wo: 'Xam signs yu njëkk yi' },
			{
				type: 'list',
				itemsFr: [
					'Retard de règles',
					'Fatigue inhabituelle',
					'Nausées ou dégoûts alimentaires',
					'Seins plus sensibles',
					'Envie fréquente d’uriner chez certaines femmes',
				],
				itemsWo: [
					'Retard règles',
					'Fatigue bu bees',
					'Nausées walla bëggul yenn lekk',
					'Ween yi gën a metti',
					'Suuxat buy bari ci yenn jigéen',
				],
			},
			{
				type: 'text',
				fr: "Ces signes ne suffisent pas toujours à confirmer une grossesse. Un test de grossesse ou une consultation permet d'y voir plus clair.",
				wo: "Signes yii duñu doy ngir firndeel gàtt ci yeneen xaalis. Test gàtt walla consultation mën na leeral xaalis bi."
			},
		],
	},
	{
		id: 19,
		category: 'Maladies chroniques',
		categoryWo: 'Maladies chroniques',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['cycles', 'general', 'menopause'],
		ageRange: '25+',
		title: 'Fibromes utérins : saignements, douleurs et options',
		titleWo: 'Fibromes utérins : deret, mettit ak options',
		description:
			"Comprendre les fibromes, leurs signes fréquents et les solutions possibles selon les symptômes et le projet de vie.",
		descriptionWo:
			"Xam fibromes yi, seen signes yu bari ak solutions yi mën a am selon symptômes ak projet de vie.",
		stage: 'mature',
		audio: true,
		readTime: '10 min',
		author: 'Dr. Aïssatou Ba, Gynécologue',
		authorWo: 'Dr. Aïssatou Ba, Gynécologue',
		rating: 4.7,
		readers: 1322,
		featured: false,
		tags: ['Fibrome', 'Saignements', 'Douleurs pelviennes', 'Utérus'],
		tagsWo: ['Fibrome', 'Deret', 'Mettit pelvienne', 'Utérus'],
		content: [
			{ type: 'heading', fr: 'Que sont les fibromes ?', wo: 'Lan la fibromes yi ?' },
			{
				type: 'text',
				fr: "Les fibromes sont des masses bénignes de l'utérus. Certaines femmes n'ont aucun symptôme, d'autres ont des règles abondantes, une sensation de pesanteur ou des douleurs.",
				wo: "Fibromes yi ay masses yu baax lañu ci utérus bi. Yenn jigéen amuñu benn symptôme, yeneen am règles yu bari, biir buy diis walla mettit."
			},
			{
				type: 'warning',
				fr: "Des saignements très abondants, une anémie, un ventre qui grossit ou des douleurs persistantes méritent une consultation.",
				wo: "Deret bu bari lool, anémie, biir buy rëy walla mettit buy yàgg war naa tax consultation."
			},
		],
	},
	{
		id: 20,
		category: 'IST & Prévention',
		categoryWo: 'IST & Prévention',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'contraception', 'curious'],
		ageRange: 'all',
		title: 'Pertes vaginales : normales ou signe d’alerte ?',
		titleWo: 'Pertes vaginales : normal walla signe d’alerte ?',
		description:
			"Couleur, odeur, démangeaisons, douleur : apprendre à distinguer ce qui est habituel de ce qui doit faire consulter.",
		descriptionWo:
			"Melo, xet, démangeaisons, mettit : jàng ni nga man a xam li normal ak li wara tax consultation.",
		stage: 'young',
		audio: true,
		readTime: '9 min',
		author: 'Dr. Cheikh Diop, Infectiologue',
		authorWo: 'Dr. Cheikh Diop, Infectiologue',
		rating: 4.7,
		readers: 2107,
		featured: false,
		tags: ['Pertes vaginales', 'Infection', 'Prévention', 'Consultation'],
		tagsWo: ['Pertes vaginales', 'Infection', 'Prévention', 'Consultation'],
		content: [
			{ type: 'heading', fr: 'Ce qui peut être habituel', wo: 'Li mën a nekk lu siiw' },
			{
				type: 'text',
				fr: "Les pertes vaginales peuvent varier selon le cycle. Elles peuvent devenir plus transparentes ou plus abondantes autour de l'ovulation sans être anormales.",
				wo: "Pertes vaginales yi mën nañu soppeeku selon cycle bi. Mën nañu gën a leer walla bari ci waxtu ovulation te du lu dul normal."
			},
			{
				type: 'list',
				itemsFr: [
					'Odeur forte inhabituelle',
					'Démangeaisons',
					'Brûlure ou douleur',
					'Couleur verdâtre, grisâtre ou présence de sang hors règles',
				],
				itemsWo: [
					'Xet bu tar bu dul siiw',
					'Démangeaisons',
					'Brûlure walla mettit',
					'Melo bu vert, gris walla deret ci biti règles',
				],
			},
		],
	},
	{
		id: 21,
		category: 'Ménopause',
		categoryWo: 'Ménopause',
		lifeStage: 'Plénitude',
		lifeStageWo: 'Plénitude',
		lifeSituations: ['menopause', 'general'],
		ageRange: '45+',
		title: 'Sommeil, humeur et ménopause',
		titleWo: 'Nelaw, humeur ak ménopause',
		description:
			"Pourquoi le sommeil et l’humeur changent pendant la transition hormonale, et quels repères peuvent aider au quotidien.",
		descriptionWo:
			"Lu tax nelaw ak humeur di soppeeku ci waxtu transition hormonale, ak repères yi mën a dimbali ci dund gu bés bu nekk.",
		stage: 'mature',
		audio: true,
		readTime: '9 min',
		author: 'Dr. Mariama Sow, Gynécologue',
		authorWo: 'Dr. Mariama Sow, Gynécologue',
		rating: 4.8,
		readers: 1189,
		featured: false,
		tags: ['Ménopause', 'Sommeil', 'Humeur', 'Bien-être'],
		tagsWo: ['Ménopause', 'Nelaw', 'Humeur', 'Jàmm'],
		content: [
			{ type: 'heading', fr: 'Des changements fréquents', wo: 'Soppi yu bari' },
			{
				type: 'text',
				fr: "Pendant la ménopause, certaines femmes dorment moins bien, se réveillent la nuit ou se sentent plus irritables. Ces changements sont réels et méritent d'être pris au sérieux.",
				wo: "Ci ménopause, yenn jigéen dafa leen jafe ci nelaw, ñu di yeewu guddi walla ñu gën a mer. Soppi yii dëgg lañu te war naa ñu leen jàppe ci solo."
			},
			{
				type: 'tip',
				fr: "Parler du sommeil, de l'anxiété ou de l'humeur en consultation peut ouvrir la porte à des solutions simples et utiles.",
				wo: "Wax ci nelaw, anxiété walla humeur ci consultation mën na ubbi bunt bi ci solutions yu yomb te jariñ."
			},
		],
	},
	{
		id: 22,
		category: 'SSR',
		categoryWo: 'Wér Sexuelle',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'contraception'],
		ageRange: 'all',
		title: 'Consentement, respect et vie intime',
		titleWo: 'Consentement, respect ak dund gu intime',
		description:
			"Comprendre le consentement, les limites, le respect dans le couple et les signes de violence ou de pression.",
		descriptionWo:
			"Xam consentement, limites, respect ci couple bi ak signes violence walla pression.",
		stage: 'young',
		audio: true,
		readTime: '9 min',
		author: 'Aïcha Ndiaye, Conseillère',
		authorWo: 'Aïcha Ndiaye, Conseillère',
		rating: 4.9,
		readers: 1675,
		featured: false,
		tags: ['Consentement', 'Violence', 'Droits', 'SSR'],
		tagsWo: ['Consentement', 'Violence', 'Droits', 'SSR'],
		content: [
			{ type: 'heading', fr: 'Le consentement doit être clair', wo: 'Consentement bi war naa leer' },
			{
				type: 'text',
				fr: "Le consentement veut dire un accord libre, éclairé et réversible. Le silence, la peur ou la pression ne sont pas un oui.",
				wo: "Consentement mooy ndigël bu libre, bu leer te mën a soppeeku. Noppalu, tiit walla pression du waaw."
			},
			{
				type: 'warning',
				fr: "Si tu te sens forcée, menacée ou empêchée de décider pour ton corps, cela mérite du soutien et une aide adaptée.",
				wo: "Su fekkee dangay yëg ne ñu la force, la threats walla la tere nga tànn ci sa yaram, loolu war naa ndimbal ak jàppale bu méngoo."
			},
		],
	},
	{
		id: 23,
		category: 'Post-partum',
		categoryWo: 'Après doom',
		lifeStage: 'Maternité',
		lifeStageWo: 'Yaayam',
		lifeSituations: ['postpartum', 'pregnant'],
		ageRange: 'all',
		title: 'Allaitement : bien démarrer et gérer les difficultés',
		titleWo: 'Allaitement : tàmbali ko bu baax ak gérer jafe-jafe yi',
		description:
			"Position, fréquence, douleurs, crevasses et signes qui justifient de demander de l’aide pendant l’allaitement.",
		descriptionWo:
			"Position, fréquence, mettit, crevasses ak signes yi wara tax nga laaj ndimbal ci allaitement.",
		stage: 'pregnant',
		audio: true,
		readTime: '10 min',
		author: 'Sage-femme Aminata Ndiaye',
		authorWo: 'Sage-femme Aminata Ndiaye',
		rating: 4.8,
		readers: 1438,
		featured: false,
		tags: ['Allaitement', 'Post-partum', 'Maternité', 'Douleurs'],
		tagsWo: ['Allaitement', 'Après doom', 'Maternité', 'Mettit'],
		content: [
			{ type: 'heading', fr: 'Les premiers jours comptent', wo: 'Fan yu njëkk yi am nañu solo' },
			{
				type: 'text',
				fr: "L'allaitement peut demander de l'apprentissage. Une bonne position et une prise correcte du sein peuvent réduire la douleur et aider le bébé à bien téter.",
				wo: "Allaitement bi mën naa soxla njàng. Position bu baax ak ni doom bi di jàpp ween wi mën naa wàññi mettit te dimbali doom bi mu naan bu baax."
			},
			{
				type: 'list',
				itemsFr: [
					'Douleur persistante au mamelon',
					'Fièvre',
					'Sein rouge et très douloureux',
					'Bébé qui ne prend pas bien le sein ou qui urine très peu',
				],
				itemsWo: [
					'Mettit buy yàgg ci mamelon',
					'Fievre',
					'Ween wu xonq te metti lool',
					'Doom buy jàpp ween wi lu bon walla buy suuxat lu néew lool',
				],
			},
		],
	},
	{
		id: 24,
		category: 'Fertilité',
		categoryWo: 'Fertilité',
		lifeStage: 'Conception',
		lifeStageWo: 'Conception',
		lifeSituations: ['trying', 'general', 'cycles'],
		ageRange: '18-44',
		title: 'Fausse couche : comprendre, se soigner, se relever',
		titleWo: 'Fausse couche : xam, faj boppam, jógat',
		description:
			"Repères sur la fausse couche, signes fréquents, récupération physique et émotionnelle, et moments où consulter rapidement.",
		descriptionWo:
			"Repères ci fausse couche, signes yu bari, récupération physique ak émotionnelle, ak waxtu yi wara tax consultation bu gaaw.",
		stage: 'young',
		audio: true,
		readTime: '10 min',
		author: 'Dr. Aïssatou Ba, Gynécologue',
		authorWo: 'Dr. Aïssatou Ba, Gynécologue',
		rating: 4.8,
		readers: 1094,
		featured: false,
		tags: ['Fausse couche', 'Grossesse', 'Douleur', 'Soutien émotionnel'],
		tagsWo: ['Fausse couche', 'Gàtt', 'Mettit', 'Ndimbal xol'],
		content: [
			{ type: 'heading', fr: 'Une épreuve qui demande du soutien', wo: 'Nattu bu soxla ndimbal' },
			{
				type: 'text',
				fr: "Une fausse couche est une expérience physique et émotionnelle difficile. Elle n'est pas causée par une faute de la femme dans la grande majorité des cas.",
				wo: "Faussse couche mooy expérience bu metti ci yaram ak ci xol. Lu bari du aju ci bàkkaaru jigéen ji."
			},
			{
				type: 'warning',
				fr: "En cas de saignement très abondant, de fièvre, de malaise ou de douleur intense, une consultation rapide est nécessaire.",
				wo: "Su amee deret bu bari lool, fievre, malaise walla mettit bu tar, consultation bu gaaw war na am."
			},
		],
	},
	{
		id: 25,
		category: 'Cycle & règles',
		categoryWo: 'Cycle ak règles',
		lifeStage: 'Découverte',
		lifeStageWo: 'Xam-xam',
		lifeSituations: ['cycles', 'general', 'curious'],
		ageRange: 'all',
		title: 'Cycle & règles : comprendre son rythme',
		titleWo: 'Cycle ak règles : xam sa rythme',
		description:
			'Un repère simple pour comprendre les phases du cycle, ce qui est fréquent pendant les règles et les signes qui demandent une consultation.',
		descriptionWo:
			'Repère bu yomb ngir xam phases yu cycle bi, li mën a nekk lu siiw ci règles ak signes yi wara tax consultation.',
		stage: 'young',
		audio: true,
		readTime: '8 min',
		author: 'Sage-femme Aminata Ndiaye',
		authorWo: 'Sage-femme Aminata Ndiaye',
		rating: 4.8,
		readers: 1786,
		featured: false,
		tags: ['Cycle menstruel', 'Règles', 'Douleurs', 'Ovulation', 'Suivi du cycle'],
		tagsWo: ['Cycle menstruel', 'Règles', 'Mettit', 'Ovulation', 'Topptoo cycle'],
		content: [
			{
				type: 'heading',
				fr: 'Le cycle menstruel, c’est quoi ?',
				wo: 'Lan mooy cycle menstruel bi ?',
			},
			{
				type: 'text',
				fr: "Le cycle menstruel correspond à l'ensemble des changements hormonaux et physiques qui préparent le corps à une éventuelle grossesse. Il commence au premier jour des règles et se termine la veille des règles suivantes. Beaucoup de cycles durent autour de 28 jours, mais un rythme entre 21 et 35 jours peut aussi être normal.",
				wo: "Cycle menstruel bi mooy lépp li hormones ak yaram di def ngir waajal yaram bi su fekkee am na gàtt. Dafay tambalee bés bu njëkk bu règles yi te jeex balaa règles yiy ñëw. Lu bari cycles yi dafa tollu ci 28 fan, waaye 21 ba 35 fan itam mën na nekk lu normal.",
			},
			{
				type: 'heading',
				fr: 'Les grandes phases du cycle',
				wo: 'Phases yu mag yi ci cycle bi',
			},
			{
				type: 'list',
				itemsFr: [
					'Les règles : la muqueuse de l’utérus s’élimine, ce qui provoque le saignement.',
					'La phase folliculaire : après les règles, le corps prépare un ovule et certaines personnes se sentent plus stables ou plus énergiques.',
					'L’ovulation : l’ovule est libéré, souvent au milieu du cycle, mais pas toujours au même jour pour tout le monde.',
					'La phase lutéale : le corps se prépare à une grossesse et certaines personnes remarquent plus de sensibilité, de fatigue ou de variations d’humeur.',
				],
				itemsWo: [
					'Règles yi : muqueuse bu utérus bi di génn, loolu moo tax deret bi di ñëw.',
					'Phase folliculaire bi : ginnaaw règles yi, yaram bi di waajal ovule te yenn nit ñi di yëg seen bopp gën a dal walla gën a am doole.',
					'Ovulation bi : ovule bi génn na, lu bari ci diggante cycle bi, waaye du bés bu benn ci nit ñépp.',
					'Phase lutéale bi : yaram bi di waajal gàtt te yenn nit ñi di gis sensibilité, fatigue walla soppeeku ci humeur.',
				],
			},
			{
				type: 'heading',
				fr: 'Pendant les règles, qu’est-ce qui peut être fréquent ?',
				wo: 'Bu règles yi agsee, lan moo mën a nekk lu siiw ?',
			},
			{
				type: 'list',
				itemsFr: [
					'Des crampes modérées dans le bas-ventre ou le bas du dos.',
					'Un flux plus abondant les premiers jours puis plus léger ensuite.',
					'Une sensation de fatigue, un appétit différent ou une plus grande sensibilité émotionnelle.',
					'Des pertes qui changent d’aspect au cours du cycle, surtout autour de l’ovulation.',
				],
				itemsWo: [
					'Mettit bu moy ci suufu biir walla ci ginnaaw.',
					'Deret bu gën a bari ci fan yu njëkk yi, ginnaaw loolu mu wàññi.',
					'Fatigue, lekk buy soppeeku walla xol buy gën a yëngu.',
					'Pertes yiy soppeeku ci diggante cycle bi, rawatina ci waxtu ovulation.',
				],
			},
			{
				type: 'tip',
				fr: "Chaque corps a son rythme. Noter la date de début des règles, la durée, l'intensité du flux et les douleurs peut t'aider à mieux te connaître et à expliquer clairement ce que tu vis en consultation.",
				wo: "Yaram bu nekk am na sa rythme. Bind bésu règles yi tambalee, ni ñuy yàgge, ni deret bi bari ak mettit bi mën na la dimbali nga gën a xam sa bopp te wax li ngay dund ci consultation.",
			},
			{
				type: 'heading',
				fr: 'Quand est-ce utile de consulter ?',
				wo: 'Kañ la consultation di am solo ?',
			},
			{
				type: 'list',
				itemsFr: [
					'Si la douleur t’empêche d’aller à l’école, de travailler, de marcher normalement ou de dormir.',
					'Si les règles sont très abondantes, avec caillots répétés, vertiges ou grande fatigue.',
					'Si tes cycles deviennent très irréguliers, s’arrêtent plusieurs mois hors grossesse, post-partum ou contraception, ou changent brutalement.',
					'Si tu saignes entre les règles, après un rapport, ou si tu as de la fièvre, une mauvaise odeur ou un malaise.',
				],
				itemsWo: [
					'Su mettit bi la tere dem ekool, liggéey, dox bu baax walla nelaw.',
					'Su règles yi bari lool, am caillots yu bari, yëngu-yëngu walla fatigue bu tar.',
					'Su sa cycles yi tàmbalee soppeeku lool, taxaw ay weer ci biti gàtt, post-partum walla contraception, walla soppeeku ci gaaw.',
					'Su nga di deret ci diggante règles yi, ginnaaw rapport, walla am fievre, xet bu bon walla malaise.',
				],
			},
			{
				type: 'warning',
				fr: "Une douleur très intense, un saignement qui trempe rapidement plusieurs protections, un malaise ou un retard de règles avec douleur importante méritent une consultation sans tarder.",
				wo: "Mettit bu tar lool, deret buy noy protections yu bari ci gaaw, malaise walla retard règles ak mettit bu tar war na tax consultation bu gaaw.",
			},
		],
	},
	{
		id: 26,
		category: 'SSR',
		categoryWo: 'Wér Sexuelle',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'cycles', 'contraception', 'trying', 'pregnant', 'menopause'],
		ageRange: 'all',
		title: 'Préparer sa consultation : quoi dire et quoi demander',
		titleWo: 'Waajal sa consultation : lu ngay wax ak lu ngay laaj',
		description:
			'Un guide simple pour arriver en consultation avec des repères clairs, des mots utiles et des questions importantes.',
		descriptionWo:
			'Pexe bu yomb ngir ñëw ci consultation ak repères yu leer, wax yu jariñ ak laaj yu am solo.',
		stage: 'young',
		audio: true,
		readTime: '9 min',
		author: 'Sage-femme Aminata Ndiaye',
		authorWo: 'Sage-femme Aminata Ndiaye',
		rating: 4.9,
		readers: 1528,
		featured: false,
		tags: ['Consultation', 'Symptômes', 'Questions', 'Diagnostic', 'Ordonnance'],
		tagsWo: ['Consultation', 'Symptômes', 'Laaj', 'Diagnostic', 'Ordonnance'],
		content: [
			{
				type: 'heading',
				fr: 'Avant le rendez-vous',
				wo: 'Bala rendez-vous bi',
			},
			{
				type: 'text',
				fr: "Préparer une consultation ne veut pas dire tout savoir à l'avance. Le plus utile est d'arriver avec quelques repères simples pour expliquer tes symptômes, ton vécu et ce qui t'inquiète le plus, même avec des mots très ordinaires.",
				wo: 'Waajal consultation du tekki ne dangaa wara xam lépp bala ko. Li gëna jariñ mooy nga ñëw ak ay repères yu yomb ngir wax sa symptômes, li nga dund ak li la gëna sonal, doonte ak ay wax yu yomb.',
			},
			{
				type: 'list',
				itemsFr: [
					'Note depuis quand le problème a commencé et ce qui a changé.',
					'Repère les symptômes qui te gênent le plus : douleur, saignement, retard de règles, pertes, fatigue, fièvre ou autre.',
					'Si tu peux, note la date de tes dernières règles, les traitements déjà essayés et la contraception utilisée.',
					'Pense à signaler tes antécédents importants : maladies chroniques, opérations, allergies, grossesses passées ou traitements en cours.',
				],
				itemsWo: [
					'Bindal kañ la jafe-jafe bi tàmbali ak li soppeeku.',
					'Xam symptômes yi la gëna jafe-jafe : mettit, deret, retard règles, pertes, fatigue, fievre walla leneen.',
					'Su mënée, bind bésu sa règles yu mujj, traitements yi nga mas a jëfandikoo ak contraception bi nga jëfandikoo.',
					'Fàttalikul wax sa antécédents yu am solo : maladies chroniques, opérations, allergies, gàtt yu weesu walla traitements yi ngay jëfandikoo.',
				],
			},
			{
				type: 'heading',
				fr: 'Comment parler simplement',
				wo: 'Naka ngay wax ko ci lu yomb',
			},
			{
				type: 'list',
				itemsFr: [
					'“Ce qui me gêne le plus, c’est…”',
					'“Mes symptômes ont commencé il y a…”',
					'“La douleur arrive surtout quand…”',
					'“J’ai essayé tel traitement, mais…”',
					'“J’aimerais comprendre ce que vous pensez et quel diagnostic vous évoquez.”',
				],
				itemsWo: [
					'“Li ma gëna sonal mooy…”',
					'“Sama symptômes tàmbali nañu am…”',
					'“Mettit bi di ñëw rawatina su…”',
					'“Jéem naa jëfandikoo lii, waaye…”',
					'“Bëgg naa xam li ngeen xalaat ak ban diagnostic ngeen di xool.”',
				],
			},
			{
				type: 'heading',
				fr: 'Questions utiles à poser',
				wo: 'Laaj yu am solo',
			},
			{
				type: 'list',
				itemsFr: [
					'Qu’est-ce qui peut expliquer ce que je ressens ?',
					'Quels signes doivent me faire revenir rapidement ou consulter en urgence ?',
					'Est-ce qu’un examen, une échographie ou un autre test est utile dans ma situation ?',
					'Quel traitement proposez-vous, pendant combien de temps, et quels effets dois-je surveiller ?',
					'Pouvez-vous m’écrire les consignes importantes sur une ordonnance ou un papier simple ?',
				],
				itemsWo: [
					'Lu mën a tax li may yëg ?',
					'Ban signes war nañu tax ma dellu bu gaaw walla dem urgence ?',
					'Ndax examen, échographie walla beneen test am na solo ci sama xaalis ?',
					'Ban traitement ngeen di digal, ngir ñaata fan walla weer, te ban effets laa wara xool ?',
					'Mën nga bind ma consignes yu am solo ci ordonnance walla ci këyit bu yomb ?',
				],
			},
			{
				type: 'tip',
				fr: "Tu as le droit de demander qu'on répète, qu'on reformule ou qu'on explique un mot difficile. Une bonne consultation, c'est aussi une consultation que tu comprends.",
				wo: 'Am nga sañ-sañu laaj ñu waxaat, ñu wax ko ci beneen niro wala ñu leeral baat bu metti. Consultation bu baax mooy itam consultation bu nga dégg.',
			},
			{
				type: 'warning',
				fr: "Si tu te sens jugée, brusquée ou si tu ne comprends pas les consignes données, cherche à demander des explications ou un autre avis si c'est possible.",
				wo: 'Su fekkee dangay yëg ne ñu lay àtte, lay gaawloo walla nga déggul consignes yi ñu la wax, jéemal laaj leeral walla beneen avis su mënée am.',
			},
		],
	},
	{
		id: 101,
		category: 'Douleurs gynécologiques',
		categoryWo: 'Metit yu jigéen',
		lifeStage: 'Symptômes',
		lifeStageWo: 'Firnde',
		lifeSituations: ['general', 'curious'],
		ageRange: 'all',
		title: 'Comprendre les douleurs pelviennes',
		titleWo: 'Xam metit yu biir bi',
		description:
			"Douleurs de règles, douleurs pendant les rapports ou douleurs au bas-ventre : ce qui est courant, et les signaux qui doivent amener à consulter.",
		descriptionWo:
			"Metitu weer, metit ci jëkkër walla metit ci suuf biir : lu xew bu baax, ak firnde yi war la indil ci jël konsultation.",
		stage: 'young',
		audio: false,
		readTime: '6 min',
		author: 'Équipe SaxalWér — revu par une sage-femme',
		authorWo: 'Ekib SaxalWér — sage-femme moo ko seetlu',
		rating: 4.8,
		readers: 0,
		featured: false,
		tags: ['Douleurs', 'Règles', 'Bas-ventre', 'Consultation'],
		tagsWo: ['Metit', 'Weer', 'Biir', 'Konsultation'],
		content: [
			{ type: 'heading', fr: 'Une douleur n\u2019est pas toujours « normale »', wo: 'Metit du dañu ci yemale' },
			{
				type: 'text',
				fr: "Des douleurs légères pendant les règles sont fréquentes. Mais une douleur intense, qui t\u2019empêche d\u2019aller à l\u2019école ou au travail, qui revient en dehors des règles ou pendant les rapports, mérite l\u2019avis d\u2019une professionnelle de santé. Ce n\u2019est pas « dans la tête » et ce n\u2019est pas une fatalité.",
				wo: "Metit bu woyof ci weer dafa bare. Waaye metit bu metti, bu lay tere dem ekool walla liggéey, bu di dellusi ci biti weer walla ci jëkkër, war na am avis u jiganaaw wér-gi-yaram. Du « ci xel » te du yoon bu àndul ak saxal.",
			},
			{
				type: 'text',
				fr: "Les causes possibles sont nombreuses (règles douloureuses, infections, kystes, endométriose…). Seule une consultation permet d\u2019en identifier l\u2019origine. En attendant, repos, chaleur sur le bas-ventre et hydratation peuvent soulager.",
				wo: "Lu mën a indi metit bare na (weer wu metti, feebar, kist, endométriose…). Konsultation rekk mooy mën a xam lu ko waral. Ci diggante bi, noflaay, tàngoor ci suuf biir ak ndox mën nañu la dimbali.",
			},
		],
	},
	{
		id: 102,
		category: 'Pertes vaginales',
		categoryWo: 'Setu jigéen',
		lifeStage: 'Corps',
		lifeStageWo: 'Yaram',
		lifeSituations: ['general', 'curious'],
		ageRange: 'all',
		title: 'Les pertes vaginales : ce qui est normal',
		titleWo: 'Setu jigéen : lu baax',
		description:
			"Les pertes changent au fil du cycle. Apprends à distinguer ce qui est habituel des signes d\u2019une possible infection.",
		descriptionWo:
			"Setu jigéen dafay soppiku ci weer bi. Jàngal ràññee lu baax ak firnde u feebar bu mën am.",
		stage: 'young',
		audio: false,
		readTime: '5 min',
		author: 'Équipe SaxalWér — revu par une sage-femme',
		authorWo: 'Ekib SaxalWér — sage-femme moo ko seetlu',
		rating: 4.7,
		readers: 0,
		featured: false,
		tags: ['Pertes', 'Hygiène intime', 'Infections', 'Cycle'],
		tagsWo: ['Set', 'Setal yaram', 'Feebar', 'Weer'],
		content: [
			{ type: 'heading', fr: 'Des pertes, c\u2019est sain', wo: 'Set, dafa wér' },
			{
				type: 'text',
				fr: "Le vagin se nettoie naturellement : des pertes claires ou blanchâtres, sans forte odeur, sont normales et varient pendant le cycle. Elles protègent ta santé intime.",
				wo: "Vagin dafay setal boppam : set bu leer walla bu weex, bu amul xeeñ bu metti, dafa baax te dafay soppiku ci weer bi. Dañuy aar sa wér-gi-yaram intime.",
			},
			{
				type: 'text',
				fr: "Consulte si les pertes changent nettement : odeur forte, couleur jaune/verte, démangeaisons, brûlures ou douleurs. Ce sont des signes possibles d\u2019infection, qui se soigne bien quand on consulte tôt. Évite les douches vaginales et les savons agressifs.",
				wo: "Konsulte su set bi soppikoo bu baax : xeeñ bu metti, melo mu mboq/wert, xasaw, lakk walla metit. Firnde u feebar lañu, bu ñu ko faj bu baax su nga konsulte ci njëkk. Bañal duuj vagin ak savon yu metti.",
			},
		],
	},
	{
		id: 103,
		category: 'Sexualité & rapports',
		categoryWo: 'Séy ak jëkkër',
		lifeStage: 'Intimité',
		lifeStageWo: 'Intimite',
		lifeSituations: ['general', 'curious'],
		ageRange: 'all',
		title: 'Sexualité : confort, consentement et santé',
		titleWo: 'Séy : neexal, ndigal ak wér-gi-yaram',
		description:
			"Consentement, confort et protection : les bases d\u2019une sexualité vécue sereinement et en bonne santé.",
		descriptionWo:
			"Ndigal, neexal ak aar : pexe yu mag ci séy bu jàmm ak wér-gi-yaram.",
		stage: 'young',
		audio: false,
		readTime: '6 min',
		author: 'Équipe SaxalWér — revu par une professionnelle de santé',
		authorWo: 'Ekib SaxalWér — jiganaaw wér-gi-yaram moo ko seetlu',
		rating: 4.8,
		readers: 0,
		featured: false,
		tags: ['Sexualité', 'Consentement', 'Protection', 'IST'],
		tagsWo: ['Séy', 'Ndigal', 'Aar', 'IST'],
		content: [
			{ type: 'heading', fr: 'Le consentement d\u2019abord', wo: 'Ndigal ci njëkk' },
			{
				type: 'text',
				fr: "Une relation se vit librement, sans contrainte ni pression. Tu as le droit de dire non à tout moment. Le consentement se donne, se retire, et se respecte des deux côtés.",
				wo: "Séy dafa wara am ci coobareek bopp, amul forse walla pexpe. Am nga sañ-sañu wax déedéet ci saa su nekk. Ndigal dañu koy jox, dañu koy delloo, te dañu koy faaydaal ñaari wëtt yi.",
			},
			{
				type: 'text',
				fr: "La douleur pendant les rapports n\u2019est pas normale : sécheresse, infection ou autre cause peuvent l\u2019expliquer, et une professionnelle peut aider. Le préservatif reste le seul moyen de se protéger à la fois d\u2019une grossesse non désirée et des IST.",
				wo: "Metit ci jëkkër dafa baaxul : wow, feebar walla leneen mën koo waral, te jiganaaw mën na dimbali. Préservatif mooy rekk doole bu lay aar ci ëmb bu nga bëggul ak IST yi.",
			},
		],
	},
	{
		id: 104,
		category: 'Col & dépistage',
		categoryWo: 'Bopp matrice ak saytu',
		lifeStage: 'Prévention',
		lifeStageWo: 'Aar',
		lifeSituations: ['general', 'curious'],
		ageRange: 'all',
		title: 'Santé du col de l\u2019utérus et dépistage',
		titleWo: 'Wér-gi-yaram bopp matrice ak saytu',
		description:
			"Le cancer du col se prévient et se dépiste. Comprendre le rôle du HPV, du vaccin et du frottis pour se protéger tôt.",
		descriptionWo:
			"Cancer bopp matrice mën nañu ko fagaru te saytu ko. Xam HPV, vaksen ak frottis ngir aar sa bopp ci njëkk.",
		stage: 'mature',
		audio: false,
		readTime: '7 min',
		author: 'Équipe SaxalWér — revu par une gynécologue',
		authorWo: 'Ekib SaxalWér — gynécologue moo ko seetlu',
		rating: 4.9,
		readers: 0,
		featured: false,
		tags: ['Col', 'Dépistage', 'HPV', 'Prévention'],
		tagsWo: ['Bopp matrice', 'Saytu', 'HPV', 'Aar'],
		content: [
			{ type: 'heading', fr: 'Un cancer qu\u2019on peut prévenir', wo: 'Cancer bu ñu mën a fagaru' },
			{
				type: 'text',
				fr: "Le cancer du col de l\u2019utérus est l\u2019un des plus fréquents chez la femme, mais aussi l\u2019un des plus évitables. Il est lié à un virus courant, le HPV, qui se transmet par contact intime.",
				wo: "Cancer bopp matrice mooy benn ci yi gën a bare ci jigéen, waaye it benn ci yi gën a yomb a moytu. Dafa jëm ak virus bu bare, HPV, biy wàllu ci laqu intime.",
			},
			{
				type: 'text',
				fr: "Deux gestes protègent : le vaccin contre le HPV (recommandé chez les jeunes filles) et le dépistage régulier (frottis ou test HPV) à partir de l\u2019âge conseillé par une professionnelle. Détecté tôt, il se soigne très bien.",
				wo: "Ñaari mbir ñoo lay aar : vaksen HPV (ñu koy digal ci janq yi) ak saytu bu sax (frottis walla test HPV) li dale ci àtte bu jiganaaw digal. Su ñu ko gis ci njëkk, dañu koy faj bu baax lool.",
			},
		],
	},
	{
		id: 105,
		category: 'Vulve & santé intime',
		categoryWo: 'Vulve ak setal yaram',
		lifeStage: 'Corps',
		lifeStageWo: 'Yaram',
		lifeSituations: ['general', 'curious'],
		ageRange: 'all',
		title: 'Vulve et hygiène intime',
		titleWo: 'Vulve ak setal yaram intime',
		description:
			"Mieux connaître son corps et adopter une hygiène intime douce, sans gestes agressifs qui fragilisent.",
		descriptionWo:
			"Gën a xam sa yaram te jëfandikoo setal yaram bu woyof, bañ jëf yu metti yiy yàq.",
		stage: 'young',
		audio: false,
		readTime: '5 min',
		author: 'Équipe SaxalWér — revu par une sage-femme',
		authorWo: 'Ekib SaxalWér — sage-femme moo ko seetlu',
		rating: 4.7,
		readers: 0,
		featured: false,
		tags: ['Vulve', 'Hygiène intime', 'Corps', 'Bien-être'],
		tagsWo: ['Vulve', 'Setal yaram', 'Yaram', 'Jàmm'],
		content: [
			{ type: 'heading', fr: 'La douceur avant tout', wo: 'Woyof ci lu jëkk' },
			{
				type: 'text',
				fr: "La vulve a un équilibre naturel qui la protège. Pour en prendre soin, l\u2019eau et un nettoyage externe doux suffisent : pas de douche vaginale interne, pas de savon parfumé ou agressif, qui déséquilibrent et favorisent les infections.",
				wo: "Vulve am na ndaje bu am ci boppam biy ko aar. Ngir toppatoo ko, ndox ak setal bu woyof ci biti doy na : bañ duuj ci biir, bañ savon bu xeeñ walla bu metti, yiy yàq ndaje bi te indi feebar.",
			},
			{
				type: 'text',
				fr: "Consulte en cas de rougeurs, démangeaisons persistantes, gonflement ou douleur. Ce sont des signes courants et qui se soignent — il n\u2019y a aucune honte à en parler à une professionnelle.",
				wo: "Konsulte su amee xonq, xasaw bu sax, newet walla metit. Firnde yu bare lañu te ñu koy faj — amul gàcce ci wax ko jiganaaw.",
			},
		],
	},
	{
		id: 106,
		category: 'Urgences gynécologiques',
		categoryWo: 'Aajo yu jigéen',
		lifeStage: 'Urgence',
		lifeStageWo: 'Aajo',
		lifeSituations: ['general', 'curious'],
		ageRange: 'all',
		title: 'Reconnaître une urgence gynécologique',
		titleWo: 'Ràññee aajo bu jigéen',
		description:
			"Certains signes imposent de consulter sans attendre. Savoir les reconnaître et qui appeler au Sénégal.",
		descriptionWo:
			"Am na firnde yu lay tax konsulte ci saa si. Xam leen ak ku ngay woo ci Senegaal.",
		stage: 'mature',
		audio: false,
		readTime: '5 min',
		author: 'Équipe SaxalWér — revu par une professionnelle de santé',
		authorWo: 'Ekib SaxalWér — jiganaaw wér-gi-yaram moo ko seetlu',
		rating: 4.9,
		readers: 0,
		featured: false,
		tags: ['Urgence', 'Saignement', 'Douleur intense', 'SAMU'],
		tagsWo: ['Aajo', 'Deret', 'Metit bu metti', 'SAMU'],
		content: [
			{ type: 'heading', fr: 'Ne pas attendre', wo: 'Bañ a xaar' },
			{
				type: 'warning',
				fr: "Consulte en urgence en cas de : douleur abdominale brutale et intense, saignement abondant qui ne s\u2019arrête pas, fièvre élevée avec douleurs du bas-ventre, malaise ou perte de connaissance, ou douleur intense en étant peut-être enceinte.",
				wo: "Konsulte ci aajo su amee : metit bu biir bu jaadu te metti, deret bu bare bu taxawul, tàngoor bu kawe ak metit suuf biir, mer-mer walla ngëlén, walla metit bu metti su mën nga di ëmb.",
			},
			{
				type: 'text',
				fr: "Au Sénégal, en cas d\u2019urgence : SAMU 1515, Pompiers 18, Police 17. N\u2019hésite pas à te faire accompagner et à te rendre dans l\u2019établissement de santé le plus proche.",
				wo: "Ci Senegaal, su amee aajo : SAMU 1515, Sapër-pompier 18, Polis 17. Bul ñàkk ñu ànd ak yaw te dem fu gën a jege u loppitaan.",
			},
		],
	},
	{
		id: 107,
		category: 'Prévention & dépistage',
		categoryWo: 'Fagaru ak saytu',
		lifeStage: 'Prévention',
		lifeStageWo: 'Fagaru',
		lifeSituations: ['general', 'curious'],
		ageRange: 'all',
		title: 'Prévention et dépistages essentiels',
		titleWo: 'Fagaru ak saytu yu am solo',
		description:
			"Visites régulières, vaccins et dépistages : les rendez-vous qui protègent ta santé sur le long terme.",
		descriptionWo:
			"Visit yu sax, vaksen ak saytu : ndaje yiy aar sa wér-gi-yaram ci àdduna bu gudd.",
		stage: 'mature',
		audio: false,
		readTime: '6 min',
		author: 'Équipe SaxalWér — revu par une professionnelle de santé',
		authorWo: 'Ekib SaxalWér — jiganaaw wér-gi-yaram moo ko seetlu',
		rating: 4.8,
		readers: 0,
		featured: false,
		tags: ['Prévention', 'Dépistage', 'Vaccins', 'Suivi'],
		tagsWo: ['Fagaru', 'Saytu', 'Vaksen', 'Toppatoo'],
		content: [
			{ type: 'heading', fr: 'Prévenir, c\u2019est se protéger', wo: 'Fagaru, mooy aar sa bopp' },
			{
				type: 'text',
				fr: "La prévention ne sert pas qu\u2019aux malades : un suivi régulier permet de repérer tôt et d\u2019éviter beaucoup de problèmes. Selon ton âge, une professionnelle peut te conseiller des dépistages adaptés.",
				wo: "Fagaru du ngir ñiy feebar rekk : toppatoo bu sax dafay tax ñu gis ci njëkk te moytu jafe-jafe yu bare. Ci sa at, jiganaaw mën na la digal saytu yu jaadu.",
			},
			{
				type: 'text',
				fr: "Quelques repères utiles : vaccins recommandés (HPV, hépatite B), dépistage des IST en cas de besoin, attention à sa poitrine et au col selon l\u2019âge. Une seule règle : en parler avec une professionnelle de confiance.",
				wo: "Ay firnde yu am njariñ : vaksen yu ñu digal (HPV, hépatite B), saytu IST su soxla, gëstu sa wën ak bopp matrice ci sa at. Benn yoon rekk : waxal ko ak jiganaaw bu nga wóolu.",
			},
		],
	},
	{
		id: 108,
		category: 'Bien-être & corps',
		categoryWo: 'Jàmm ak yaram',
		lifeStage: 'Bien-être',
		lifeStageWo: 'Jàmm',
		lifeSituations: ['general', 'curious'],
		ageRange: 'all',
		title: 'Bien-être, corps et estime de soi',
		titleWo: 'Jàmm, yaram ak xam-sa-bopp',
		description:
			"Connaître son corps, prendre soin de son sommeil, de son alimentation et de son moral : le bien-être au quotidien.",
		descriptionWo:
			"Xam sa yaram, toppatoo sa nelaw, sa lekk ak sa xel : jàmm ci bés bu nekk.",
		stage: 'young',
		audio: false,
		readTime: '6 min',
		author: 'Équipe SaxalWér',
		authorWo: 'Ekib SaxalWér',
		rating: 4.7,
		readers: 0,
		featured: false,
		tags: ['Bien-être', 'Corps', 'Sommeil', 'Estime de soi'],
		tagsWo: ['Jàmm', 'Yaram', 'Nelaw', 'Xam-sa-bopp'],
		content: [
			{ type: 'heading', fr: 'Ton corps mérite de l\u2019attention', wo: 'Sa yaram yelloo na ngeen koy topptoo' },
			{
				type: 'text',
				fr: "Connaître son corps, c\u2019est déjà en prendre soin. Un sommeil suffisant, une alimentation variée, un peu d\u2019activité et des moments de repos aident le corps et l\u2019esprit à tenir.",
				wo: "Xam sa yaram, mooy toppatoo ko. Nelaw bu doy, lekk bu wuute, tuuti tàggat-yaram ak jamono u noflaay dañuy dimbali yaram ak xel ngir ñu sax.",
			},
			{
				type: 'text',
				fr: "Le bien-être, c\u2019est aussi le moral : se sentir triste, stressée ou dépassée arrive à tout le monde. En parler à une personne de confiance ou à une professionnelle n\u2019est pas une faiblesse, c\u2019est prendre soin de soi.",
				wo: "Jàmm, mooy itam xel : yëg naqar, tiis walla coono dafay dal ñépp. Wax ko nit ku nga wóolu walla jiganaaw du néew-doole, mooy toppatoo sa bopp.",
			},
		],
	},

  {
    id: 109,
    category: 'Post-partum',
    categoryWo: 'Ci gannaaw wàll',
    lifeStage: 'Maternité',
    lifeStageWo: 'Ndëyu',
    lifeSituations: ['general', 'curious'],
    ageRange: '18-44',
    title: 'Le post-partum : prendre soin de soi après la naissance',
    titleWo: 'Ci gannaaw wàll : toppatoo sa bopp bu xale bi juddoo',
    description:
      "Le corps et le cœur changent après l'accouchement. Ce qui est normal, ce qui doit alerter, et comment être bien entourée.",
    descriptionWo:
      "Yaram ak xol dañuy soppiku bu nga wàllee. Lu baax, lu war a jagléel, ak nan ngay am mbokk yu baax.",
    stage: 'pregnant',
    audio: false,
    readTime: '7 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.8,
    readers: 0,
    featured: true,
    tags: ['Post-partum', 'Récupération', 'Allaitement', 'Baby blues'],
    tagsWo: ['Ci gannaaw wàll', 'Faju', 'Nàmpal', 'Tiisu ndëy'],
    content: [
      { type: 'heading', fr: 'Une période de grands changements', wo: 'Jamono ju am coppite yu réy' },
      {
        type: 'text',
        fr: "Les semaines qui suivent l'accouchement sont un moment de récupération. Le corps se remet doucement, les émotions sont fortes, et chaque femme vit cela à son rythme. Se reposer, se faire aider et se ménager ne sont pas un luxe : c'est ce qui permet de récupérer.",
        wo: "Ayubés yi ci gannaaw wàll ay jamono yu faju la. Yaram dafay dellu ndànk, xel dafa tàng, te jigéen ju nekk dafay ko dund ci sa yoon. Noppalu, am ndimbal ak muñ sa bopp du lu yombul : mooy li lay may faju.",
      },
      { type: 'heading', fr: 'Le corps après la naissance', wo: 'Yaram ci gannaaw wàll' },
      {
        type: 'text',
        fr: "Des saignements (les lochies) durent souvent plusieurs semaines et diminuent peu à peu. La zone du périnée ou la cicatrice de césarienne peut être sensible. Les seins se préparent à l'allaitement. Bois beaucoup, mange varié, et bouge doucement quand tu te sens prête.",
        wo: "Deret (lochies yi) dañuy sax ayubés yu bare te ñuy wàññiku ndànk. Bérab bi (périnée) walla xel-xelu césarienne bi mën na metti. Wéñ yi dañuy waajal nàmpal. Naanal lu bare, lekkal lu wuute, te dox ndànk bu nga yëgee ne yaram bi jàpp na.",
      },
      { type: 'heading', fr: 'Le cœur aussi : le baby blues', wo: 'Xol bi itam : tiisu ndëy' },
      {
        type: 'text',
        fr: "Se sentir fatiguée, à fleur de peau ou triste dans les premiers jours est très fréquent : c'est le « baby blues ». Mais si la tristesse est profonde, dure plus de deux semaines, ou t'empêche de t'occuper de toi ou du bébé, il peut s'agir d'une dépression post-partum. Ce n'est pas une faiblesse et cela se soigne : parles-en.",
        wo: "Yëg tàyyeel, gaaw a mer walla naqar ci bés yu njëkk yi lu bare la : mooy « tiisu ndëy ». Waaye su naqar bi xóote, weesu ñaari ayubés, walla teree la topptoo sa bopp walla xale bi, mën na doon dépression post-partum. Du néew-doole te mën nañu ko faj : wax ko.",
      },
      {
        type: 'warning',
        fr: "Consulte rapidement en cas de : saignements très abondants (qui trempent une serviette en moins d'une heure), fièvre, douleur intense, mauvaise odeur, sein rouge et douloureux, ou pensées très sombres. Ce sont des signes à ne pas ignorer.",
        wo: "Gaaw a seetu bu am : deret bu bare lool (bu fees serviette ci lu néew ci benn waxtu), tàngoor, metit bu réy, xob bu bon, wéñ bu xonq te metti, walla xalaat yu ñaaw lool. Yooyu ay kàddu yu war a jagléel.",
      },
      {
        type: 'tip',
        fr: "N'oublie pas la consultation post-natale et parle de la contraception : la fertilité peut revenir avant le retour des règles. Ta professionnelle t'aidera à choisir ce qui te convient.",
        wo: "Bul fàtte seetu gu ci gannaaw wàll te wax ci faju-biir : mën nga xàjjeeti laata sa weer dellusi. Sa jiganaaw dina la dimbali ngir tànn lu la war.",
      },
    ],
  },
  {
    id: 110,
    category: 'Maladies chroniques',
    categoryWo: 'Feebar yu yàgg',
    lifeStage: 'Corps',
    lifeStageWo: 'Yaram',
    lifeSituations: ['general', 'curious'],
    ageRange: 'all',
    title: 'Maladies chroniques et santé des femmes',
    titleWo: 'Feebar yu yàgg ak wérgu-yaramu jigéen',
    description:
      "Diabète, hypertension, drépanocytose… Comment ces maladies touchent le cycle, la contraception et la grossesse, et pourquoi le suivi est essentiel.",
    descriptionWo:
      "Sukkar, tension, drépanocytose… Nan la feebar yii di laalee weer, faju-biir ak biir, te lu tax topptoo am solo.",
    stage: 'mature',
    audio: false,
    readTime: '6 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.6,
    readers: 0,
    featured: false,
    tags: ['Maladies chroniques', 'Diabète', 'Hypertension', 'Suivi'],
    tagsWo: ['Feebar yu yàgg', 'Sukkar', 'Tension', 'Topptoo'],
    content: [
      { type: 'heading', fr: 'Vivre avec une maladie au long cours', wo: 'Dund ak feebar bu yàgg' },
      {
        type: 'text',
        fr: "Une maladie chronique (diabète, hypertension, drépanocytose, maladie de la thyroïde, etc.) accompagne la vie sur la durée. Bien suivie, elle n'empêche pas d'avoir une vie affective et une famille. Le plus important est un suivi régulier avec ta professionnelle.",
        wo: "Feebar bu yàgg (sukkar, tension, drépanocytose, feebaru thyroïde, ak yeneen) dafay ànd ak dund ci lu yàgg. Su ñu ko toppee bu baax, du la teree am dund ak njaboot. Lu gën a am solo mooy topptoo bu sax ak sa jiganaaw.",
      },
      { type: 'heading', fr: 'Cycle et contraception', wo: 'Weer ak faju-biir' },
      {
        type: 'text',
        fr: "Certaines maladies ou certains traitements peuvent modifier le cycle. Ils influencent aussi le choix de la contraception : toutes les méthodes ne conviennent pas à toutes les situations. Dis toujours à la personne qui te conseille les maladies que tu as et les médicaments que tu prends.",
        wo: "Ay feebar walla ay garab mën nañu soppi weer. Ñu ngi laal itam tànnu faju-biir : du ñépp la yépp jaxaan. Wax sa jiganaaw feebar yi nga am ak garab yi ngay jël.",
      },
      { type: 'heading', fr: 'Avant et pendant une grossesse', wo: 'Laata biir ak ci biir bi' },
      {
        type: 'text',
        fr: "Une grossesse avec une maladie chronique est possible, mais elle se prépare. Idéalement, parles-en avant d'être enceinte pour équilibrer la maladie et adapter les traitements. Un suivi rapproché protège la maman et le bébé.",
        wo: "Am biir ak feebar bu yàgg mën na am, waaye dafay waajal. Lu gën, wax ko laata nga ëmb ngir dëppale feebar bi te jubbanti garab yi. Topptoo bu jege dafay aar ndëy ak xale bi.",
      },
      {
        type: 'tip',
        fr: "Ne stoppe jamais un traitement de toi-même, même si tu te sens mieux. Prépare tes questions avant chaque rendez-vous, et garde une liste à jour de tes médicaments.",
        wo: "Bul dëddu benn garab sa bopp, doonte yaram bi dafa gën. Waajal sa laaj yi laata benn nJël, te denc lëkkalekaay bu sa garab yi.",
      },
    ],
  },
  {
    id: 111,
    category: 'Col & dépistage',
    categoryWo: 'Baŋ ak seetu',
    lifeStage: 'Prévention',
    lifeStageWo: 'Aar',
    lifeSituations: ['general', 'curious'],
    ageRange: '18-49',
    title: 'Le HPV (papillomavirus) : comprendre et se protéger',
    titleWo: 'HPV (papillomavirus) : xam ko te aar sa bopp',
    description:
      "Le HPV est un virus très fréquent. Le plus souvent il disparaît seul, mais certaines formes peuvent abîmer le col. Vaccin et dépistage protègent.",
    descriptionWo:
      "HPV benn doomu-jàngoro bu bare la. Ci ëpp li dafay ne mës, waaye ay xeet mën nañu yàq baŋ bi. Ñaq ak seetu dañuy aar.",
    stage: 'young',
    audio: false,
    readTime: '6 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.7,
    readers: 0,
    featured: false,
    tags: ['HPV', 'Papillomavirus', 'Vaccin', 'Dépistage'],
    tagsWo: ['HPV', 'Papillomavirus', 'Ñaq', 'Seetu'],
    content: [
      { type: 'heading', fr: "Qu'est-ce que le HPV ?", wo: 'Lan mooy HPV ?' },
      {
        type: 'text',
        fr: "Le papillomavirus humain (HPV) est un virus très courant qui se transmet par contact intime, peau à peau. La plupart des femmes le rencontrent un jour dans leur vie, souvent sans le savoir. Dans la grande majorité des cas, le corps l'élimine tout seul en un à deux ans.",
        wo: "Papillomavirus (HPV) benn doomu-jàngoro bu bare la bu jàll ci laal bu jege, der ci der. Bare ci jigéen ñi dañu koy dajeel ci seen dund, te du xam ko. Ci li ëpp, yaram dafay génne ko boppam ci benn ba ñaari at.",
      },
      { type: 'heading', fr: 'Pourquoi en parler ?', wo: 'Lu tax ñuy wax ci ?' },
      {
        type: 'text',
        fr: "Certaines formes de HPV provoquent des verrues, et quelques formes « à haut risque » peuvent, si elles persistent longtemps, abîmer le col de l'utérus et, avec les années, favoriser un cancer. C'est pour cela qu'on protège et qu'on dépiste, sans paniquer : avoir un HPV ne veut pas dire avoir un cancer.",
        wo: "Ay xeetu HPV dañuy joxe ay verrues, te ay xeet yu 'am ay bàyyi' mën nañu, su ñu saxee lu yàgg, yàq baŋ bi te, ci at yi, indi cancer. Looloo tax ñuy aar te seetu, te bumu la jaaxal : am HPV du tekki ne am nga cancer.",
      },
      { type: 'heading', fr: 'Se protéger : vaccin et frottis', wo: 'Aar sa bopp : ñaq ak frottis' },
      {
        type: 'text',
        fr: "Le vaccin contre le HPV protège le mieux quand il est fait tôt, avant les premiers rapports (souvent chez les jeunes filles). Après, le frottis (ou test HPV) réalisé régulièrement permet de repérer très tôt les anomalies du col et de les traiter avant qu'elles ne deviennent graves. Les préservatifs réduisent le risque sans l'annuler totalement.",
        wo: "Ñaqu HPV dafay gën a aar bu ñu ko defee bu yàgg, laata rapports yi njëkk (ci janq yi). Gannaaw ga, frottis (walla test HPV) bu ñu def bu sax dafay tax ñu gis gaaw coppite yu baŋ bi te faj leen laata ñu doon lu réy. Kaas yi dañuy wàññi bayyi waaye du ko faŋ fu mat sëkk.",
      },
      {
        type: 'tip',
        fr: "Renseigne-toi sur le vaccin pour toi ou tes filles, et demande à partir de quel âge faire un frottis régulier. Ta professionnelle ou l'annuaire des spécialistes peuvent t'orienter.",
        wo: "Laajal ci ñaq bi ngir yaw walla sa doom yu jigéen, te laaj ci ban at ngay tàmbali frottis bu sax. Sa jiganaaw walla lëkkalekaayu boroom-xam-xam yi mën nañu la jubbanti.",
      },
    ],
  },
  {
    id: 112,
    category: 'Col & dépistage',
    categoryWo: 'Baŋ ak seetu',
    lifeStage: 'Prévention',
    lifeStageWo: 'Aar',
    lifeSituations: ['general', 'curious'],
    ageRange: '25+',
    title: 'Le cancer du col de l\'utérus : un cancer que l\'on peut prévenir',
    titleWo: 'Cancer bu baŋ bi : cancer bu ñu mën a faŋ',
    description:
      "C'est l'un des cancers les plus fréquents chez la femme en Afrique. Bonne nouvelle : dépisté tôt, il se prévient et se soigne très bien.",
    descriptionWo:
      "Mooy benn ci cancer yi gën a bare ci jigéen ci Afrig. Xibaar bu baax : su ñu ko gis bu yàgg, mën nañu ko faŋ te faj ko bu baax.",
    stage: 'mature',
    audio: false,
    readTime: '7 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.8,
    readers: 0,
    featured: true,
    tags: ['Cancer du col', 'Dépistage', 'Frottis', 'Prévention'],
    tagsWo: ['Cancer bu baŋ', 'Seetu', 'Frottis', 'Aar'],
    content: [
      { type: 'heading', fr: 'Comprendre ce cancer', wo: 'Xam cancer bii' },
      {
        type: 'text',
        fr: "Le cancer du col de l'utérus se développe le plus souvent à partir d'un HPV « à haut risque » qui reste longtemps sur le col. Il met généralement des années à apparaître, en passant d'abord par des lésions que l'on peut repérer et traiter avant qu'elles ne deviennent un cancer.",
        wo: "Cancer bu baŋ bi ci ëpp li dafay juddoo ci HPV bu 'am ay bàyyi' bu sax lu yàgg ci baŋ bi. Ci ëpp li dafay am ay at laata muy feeñ, di jaar ci ay gaañu-gaañu yu ñu mën a gis te faj leen laata ñu doon cancer.",
      },
      { type: 'heading', fr: 'Le dépistage, la meilleure protection', wo: 'Seetu, mooy aar bi gën' },
      {
        type: 'text',
        fr: "Au début, ce cancer ne donne souvent aucun signe. C'est pour cela que le dépistage régulier (frottis ou test HPV) est si précieux : il permet de trouver et de soigner les lésions très tôt. Associé au vaccin HPV, il peut éviter la grande majorité de ces cancers.",
        wo: "Ci njëlbéen, cancer bii du joxe ay kàddu. Looloo tax seetu bu sax (frottis walla test HPV) am solo lool : dafay tax ñu gis te faj gaañu-gaañu yi bu yàgg. Su ànd ak ñaqu HPV, mën na fañ li ëpp ci cancer yii.",
      },
      { type: 'heading', fr: 'Les signes à connaître', wo: 'Kàddu yi nga war a xam' },
      {
        type: 'text',
        fr: "Certains signes doivent amener à consulter : des saignements en dehors des règles, après les rapports ou après la ménopause, des pertes inhabituelles ou malodorantes, une douleur pendant les rapports. Ils ne signifient pas forcément un cancer, mais ils méritent un avis médical.",
        wo: "Ay kàddu dañu la war a yóbbu ci seetu : deret bu génn ci weer bi, ci gannaaw rapports walla gannaaw ménopause, ay pertes yu ràññeeku walla yu am xob bu bon, metit ci rapports yi. Du tekki ne cancer la, waaye war nañu ko wax ak fajkat.",
      },
      {
        type: 'warning',
        fr: "Des saignements après les rapports ou après la ménopause ne sont jamais « normaux » : ils doivent toujours être montrés à une professionnelle, même s'ils sont légers.",
        wo: "Deret bu génn ci gannaaw rapports walla gannaaw ménopause du mës a doon 'lu baax' : war nga ko wone jiganaaw ju jigéen, doonte dafa néew.",
      },
      {
        type: 'tip',
        fr: "Demande où faire un frottis près de chez toi et à quelle fréquence. Beaucoup de centres proposent aussi le test HPV. L'annuaire de l'application peut t'aider à trouver une spécialiste.",
        wo: "Laaj fu ngay def frottis ci sa wetu dëkk ak ñaata yoon. Bare ci centre yi dañuy jox itam test HPV. Lëkkalekaayu app bi mën na la dimbali ngir gis boroom-xam-xam.",
      },
    ],
  },
  {
    id: 113,
    category: 'Maladies chroniques',
    categoryWo: 'Feebar yu yàgg',
    lifeStage: 'Corps',
    lifeStageWo: 'Yaram',
    lifeSituations: ['general', 'curious'],
    ageRange: '18-49',
    title: 'La thyroïde et la santé sexuelle',
    titleWo: 'Thyroïde ak wérgu-yaramu séy',
    description:
      "Cette petite glande influence l'énergie, l'humeur, le cycle, la fertilité et le désir. Quand consulter et pourquoi un simple bilan peut tout changer.",
    descriptionWo:
      "Glande bu tuuti bii dafay laal doole, xel, weer, xàjjeeti ak bëgg-bëg. Kañ ngay seetu te lu tax benn bilan mën na soppi lu bare.",
    stage: 'young',
    audio: false,
    readTime: '6 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.6,
    readers: 0,
    featured: false,
    tags: ['Thyroïde', 'Hormones', 'Fatigue', 'Fertilité'],
    tagsWo: ['Thyroïde', 'Hormones', 'Tàyyeel', 'Xàjjeeti'],
    content: [
      { type: 'heading', fr: 'Une petite glande, un grand rôle', wo: 'Glande bu tuuti, liggéey bu réy' },
      {
        type: 'text',
        fr: "La thyroïde est une petite glande située à la base du cou. Elle règle l'énergie du corps. Quand elle fonctionne trop peu (hypothyroïdie) ou trop (hyperthyroïdie), tout le corps le ressent, y compris la sphère intime.",
        wo: "Thyroïde benn glande bu tuuti la bu nekk ci suufu baat bi. Dafay ycombal dooleu yaram bi. Su liggéeyul lu doy (hypothyroïdie) walla mu liggéey lu ëpp (hyperthyroïdie), yaram bi yépp dafay ko yëg, ba ci wàllu séy.",
      },
      { type: 'heading', fr: 'Les signes possibles', wo: 'Kàddu yi mën a am' },
      {
        type: 'text',
        fr: "Une thyroïde déréglée peut donner : une grande fatigue, des changements de poids, une humeur en dents de scie, des règles irrégulières, une baisse du désir, ou des difficultés à tomber enceinte. Ces signes sont fréquents et pas toujours dus à la thyroïde, mais ils justifient un bilan.",
        wo: "Thyroïde bu jubadi mën na joxe : tàyyeel bu réy, coppiteu yoon-wi, xel bu tembadi, weer yu jubadi, wàññiku bëgg-bëg, walla jafe-jafe ci ëmb. Kàddu yii dañu bare te du thyroïde rekk moo leen di indi, waaye war nañu def bilan.",
      },
      { type: 'heading', fr: 'Un bilan simple, un vrai soulagement', wo: 'Bilan bu yomb, dalal bu wóor' },
      {
        type: 'text',
        fr: "Un simple bilan sanguin permet de vérifier la thyroïde. Si elle est en cause, un traitement adapté rétablit souvent l'énergie, le cycle et le désir. C'est particulièrement important quand on souhaite un enfant.",
        wo: "Benn bilanu deret dafay tax ñu seet thyroïde bi. Su mooy jur, garab bu jaxaan dafay delloosi doole, weer ak bëgg-bëg. Am na solo lool bu nga bëgg xale.",
      },
      {
        type: 'tip',
        fr: "Si tu enchaînes fatigue, cycles irréguliers et baisse de désir sans explication, parle de la thyroïde à ta professionnelle : un seul examen peut éclairer beaucoup de choses.",
        wo: "Su tàyyeel, weer yu jubadi ak wàññiku bëgg-bëg di la topp te xamuloo lu tax, wax thyroïde sa jiganaaw : benn seetukaay mën na leeral lu bare.",
      },
    ],
  },
  {
    id: 114,
    category: 'SSR',
    categoryWo: 'Wérgu-yaramu séy ak jur',
    lifeStage: 'Protection',
    lifeStageWo: 'Aar',
    lifeSituations: ['general', 'curious'],
    ageRange: 'all',
    title: 'Violences basées sur le genre : tu n\'es pas seule',
    titleWo: 'Fitna yu aju ci séy : doo la kenn',
    description:
      "Reconnaître les violences, comprendre qu'elles ne sont jamais ta faute, protéger ta santé et savoir vers qui te tourner.",
    descriptionWo:
      "Xàmmee fitna yi, xam ne du mës a doon sa njort, aar sa wérgu-yaram te xam kan ngay jublu.",
    stage: 'young',
    audio: false,
    readTime: '7 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.9,
    readers: 0,
    featured: false,
    tags: ['VBG', 'Sécurité', 'Soutien', 'Droits'],
    tagsWo: ['Fitna', 'Kaaraange', 'Ndimbal', 'Sañ-sañ'],
    content: [
      { type: 'heading', fr: 'Ce que sont les violences de genre', wo: 'Lu fitnay séy di' },
      {
        type: 'text',
        fr: "Les violences basées sur le genre prennent plusieurs formes : coups et blessures, violences sexuelles, mots qui rabaissent ou menacent, contrôle et isolement, privation d'argent. Toutes sont graves, même celles qui ne laissent pas de marques visibles.",
        wo: "Fitna yu aju ci séy am nañu ay xeet yu bare : dóor ak gaañu, fitnay séy, baat yu suufeel walla ragal, moom-boppam ak tàggoo, teree am xaalis. Ñoom ñépp dañu réy, ba sax yi baña bàyyi tomb bu feeñ.",
      },
      { type: 'heading', fr: 'Ce n\'est jamais ta faute', wo: 'Du mës a doon sa njort' },
      {
        type: 'text',
        fr: "Quoi qu'on ait pu te dire, la responsabilité de la violence est toujours celle de la personne qui la commet, jamais la tienne. Ressentir de la peur, de la honte ou de la confusion est normal. Tu mérites d'être en sécurité et respectée.",
        wo: "Lu ñu la mën a wax, kuy def fitna moo ci yelloo, du yaw mukk. Yëg tiitange, rus walla jaaxle lu baax la. Yaa yelloo nga am kaaraange te ñu teral la.",
      },
      { type: 'heading', fr: 'Protéger ta santé', wo: 'Aar sa wérgu-yaram' },
      {
        type: 'text',
        fr: "Après une violence, surtout sexuelle, consulter rapidement un centre de santé est important : pour être soignée, pour prévenir une grossesse ou une infection, et parce que certaines prises en charge sont plus efficaces dans les premières heures. Le personnel de santé est là pour t'aider, pas pour te juger.",
        wo: "Ci gannaaw fitna, rawatina bu séy, seetu gaaw ci centre bu wér am na solo : ngir ñu faj la, fañ biir walla feebar, te ndax ay pare dañuy gën a jariñ ci waxtu yi njëkk. Liggéeykat yu wérgu-yaram ñu ngi fi ngir dimbali la, du àtte la.",
      },
      {
        type: 'warning',
        fr: "Si tu es en danger immédiat, mets-toi à l'abri et cherche de l'aide auprès d'une personne de confiance, d'un centre de santé ou d'une structure de soutien. Tu n'as pas à affronter cela seule.",
        wo: "Su nga nekkee ci ay bu jamono, wuutu te seet ndimbal ci nit ku nga wóolu, centre bu wér walla mbootaayu ndimbal. Warloo koy jànkoonteel sa doom.",
      },
      {
        type: 'tip',
        fr: "L'espace « Soutien » de l'application regroupe des repères et des contacts d'aide. Parler à quelqu'un — une amie, une professionnelle, une ligne d'écoute — est un premier pas courageux.",
        wo: "Bërëbu « Ndimbal » ci app bi dafa boole ay jubbanti ak ay lëkkalekaay. Wax ak kenn — sa xarit, jiganaaw, walla ligne d'écoute — mooy tànk bu njëkk bu am fit.",
      },
    ],
  },
  {
    id: 115,
    category: 'Urgences gynécologiques',
    categoryWo: 'Aajo yu gynéco',
    lifeStage: 'Urgence',
    lifeStageWo: 'Aajo',
    lifeSituations: ['general', 'curious'],
    ageRange: '18-44',
    title: 'Avortement à risque : reconnaître les complications et se protéger',
    titleWo: 'Génnee biir bu am ay bàyyi : xàmmee jafe-jafe yi te aar sa bopp',
    description:
      "Un avortement pratiqué hors d'un cadre médical peut être dangereux. Cet article informe sur les signes de complication et l'importance des soins, sans jugement.",
    descriptionWo:
      "Génnee biir bu ñu def ci biti wàllu fajkat mën na am ay bàyyi. Xët bii dafay xamal ci kàddu yu jafe-jafe ak solos faj, te àtteul kenn.",
    stage: 'young',
    audio: false,
    readTime: '7 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.7,
    readers: 0,
    featured: false,
    tags: ['Avortement', 'Complications', 'Urgence', 'Prévention'],
    tagsWo: ['Génnee biir', 'Jafe-jafe', 'Aajo', 'Aar'],
    content: [
      { type: 'heading', fr: 'Un sujet difficile, une information qui protège', wo: 'Wàll bu jafe, xibaar bu aar' },
      {
        type: 'text',
        fr: "Parler d'avortement peut être délicat, mais l'information peut sauver des vies. Dans le monde, les avortements pratiqués dans de mauvaises conditions sont une cause majeure et évitable de complications graves chez les femmes. Le but ici n'est pas de juger, mais de protéger ta santé.",
        wo: "Wax ci génnee biir mën na jafe, waaye xibaar mën na musal dund. Ci àddina si, génnee biir yu ñu def ci anam yu bon ñooy benn ci li gën a indi jafe-jafe yu réy ci jigéen, te mën na ñu ko fañ. Lëñuy fi du àtte, mooy aar sa wérgu-yaram.",
      },
      { type: 'heading', fr: 'Pourquoi c\'est dangereux', wo: 'Lu tax mu am ay bàyyi' },
      {
        type: 'text',
        fr: "Un avortement réalisé sans encadrement médical (produits inconnus, gestes non stériles, personnes non formées) expose à des hémorragies, à des infections graves, à des lésions de l'utérus, à l'infertilité et, parfois, à un danger de mort. C'est pour cela qu'aucune femme ne devrait rester seule avec cela.",
        wo: "Génnee biir bu ñu def bu amul topptoo fajkat (garab yu ñu xamul, jëf yu setul, nit ñu ñu jàngalul) dafay indi deret bu bare, feebar yu réy, gaañu-gaañu ci biir bi, tereel jur, te, léegi-léegi, aajoy dee. Looloo tax benn jigéen waru koo ànd sa doom ak loolu.",
      },
      { type: 'heading', fr: 'Les signes qui imposent d\'aller aux urgences', wo: 'Kàddu yi la war a yóbbu ci aajo' },
      {
        type: 'text',
        fr: "Après tout avortement ou toute perte, il faut consulter d'urgence en cas de : saignements très abondants ou prolongés, fièvre ou frissons, douleur intense au ventre, pertes malodorantes, malaise, évanouissement. Ces signes peuvent indiquer une hémorragie ou une infection qui doivent être soignées vite.",
        wo: "Ci gannaaw génnee biir walla ñàkk biir bu mu mën a doon, war ngaa seetu ci aajo bu am : deret bu bare lool walla bu yàgg, tàngoor walla sedd, metit bu réy ci biir, pertes yu am xob bu bon, ndoxe-ndoxe, walla dànu. Kàddu yii mën nañu wone deret walla feebar bu war a faju gaaw.",
      },
      {
        type: 'warning',
        fr: "Les soins après un avortement (soins post-avortement) visent à te sauver, pas à te punir. En cas de complication, va au centre de santé sans attendre et sans peur : ta vie passe avant tout. Tu peux demander la confidentialité.",
        wo: "Faj yu ci gannaaw génnee biir (soins post-avortement) ñu ngi ci ngir musal la, du ngir mbugal la. Bu am jafe-jafe, dem ci centre bu wér te bul xaar walla ragal : sa dund moo jiitu lépp. Mën nga laaj kumpa.",
      },
      {
        type: 'tip',
        fr: "Pour éviter une grossesse non désirée, une contraception adaptée existe pour chaque situation. Une professionnelle ou l'annuaire de l'application peut te conseiller en toute discrétion.",
        wo: "Ngir fañ biir bu nga bëggul, am na faju-biir bu jaxaan ngir jataay bu nekk. Jiganaaw walla lëkkalekaayu app bi mën na la jubbanti ci kumpa gu mat.",
      },
    ],
  },
  {
    id: 116,
    category: 'Urgences gynécologiques',
    categoryWo: 'Aajo yu gynéco',
    lifeStage: 'Urgence',
    lifeStageWo: 'Aajo',
    lifeSituations: ['general', 'curious'],
    ageRange: '18-44',
    title: 'La grossesse extra-utérine : une urgence à connaître',
    titleWo: 'Biir bu génn utérus bi : aajo bu ngeen war a xam',
    description:
      "Quand l'œuf s'implante en dehors de l'utérus, c'est une urgence médicale. Reconnaître les signes tôt peut sauver la vie et la fertilité.",
    descriptionWo:
      "Bu nen bi takkoo ci biti utérus bi, aajoy fajkat la. Xàmmee kàddu yi bu yàgg mën na musal dund ak xàjjeeti.",
    stage: 'pregnant',
    audio: false,
    readTime: '6 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.8,
    readers: 0,
    featured: false,
    tags: ['Grossesse extra-utérine', 'Urgence', 'Douleur', 'Signes'],
    tagsWo: ['Biir bu génn utérus', 'Aajo', 'Metit', 'Kàddu'],
    content: [
      { type: 'heading', fr: 'De quoi s\'agit-il ?', wo: 'Lan la ?' },
      {
        type: 'text',
        fr: "Normalement, après la fécondation, l'œuf s'installe dans l'utérus. Dans une grossesse extra-utérine, il s'implante ailleurs, le plus souvent dans une trompe. Cette grossesse ne peut pas se poursuivre normalement et, si elle n'est pas prise en charge, elle peut mettre la vie en danger.",
        wo: "Ci anam bu jub, gannaaw fécondation, nen bi dafay dëkk ci utérus bi. Ci biir bu génn utérus, dafay takku fu dul foofu, ci ëpp li ci benn trompe. Biir bii mënul a jàll ci anam bu jub te, su ñu ko topptoowul, mën na indi aajoy dund.",
      },
      { type: 'heading', fr: 'Les signes qui doivent alerter', wo: 'Kàddu yi war a jagléel' },
      {
        type: 'text',
        fr: "Chez une femme qui pourrait être enceinte (règles en retard, test positif), certains signes doivent alerter : une douleur d'un seul côté du bas-ventre, des saignements anormaux, une douleur à l'épaule, des vertiges ou un malaise. La douleur peut être vive ou sourde et s'aggraver.",
        wo: "Ci jigéen ju mën a ëmb (weer bu yàgg, test bu positif), ay kàddu dañu war a jagléel : metit ci benn wàll rekk ci suufu biir, deret bu jubadi, metit ci mbagg, jaaxle walla ndoxe-ndoxe. Metit bi mën na tar walla mu ëmbeeku te di gën a metti.",
      },
      { type: 'heading', fr: 'Agir vite', wo: 'Jëf gaaw' },
      {
        type: 'text',
        fr: "Une grossesse extra-utérine est une urgence : plus elle est repérée tôt, plus le traitement est simple et protège la trompe et la fertilité future. Si elle se rompt, elle provoque un saignement interne grave. Il ne faut jamais attendre que la douleur passe « toute seule ».",
        wo: "Biir bu génn utérus aajo la : bu ñu ko gis bu gën a yàgg, faj bi gën a yomb te aar trompe bi ak xàjjeeti bu ëllëg. Su tàqee, dafay indi deret bu bare ci biir. Waru ñoo xaar ba metit bi ne mës boppam.",
      },
      {
        type: 'warning',
        fr: "Retard de règles + douleur d'un côté + malaise ou vertige = va aux urgences immédiatement, surtout après une infection pelvienne passée ou un antécédent de grossesse extra-utérine. Chaque heure compte.",
        wo: "Weer bu yàgg + metit ci benn wàll + ndoxe-ndoxe walla jaaxle = dem ci aajo léegi, rawatina su nga amoon feebaru biir walla amoon biir bu génn utérus bu jàll. Waxtu wu nekk am na solo.",
      },
      {
        type: 'tip',
        fr: "En cas de doute, ne reste pas seule : contacte un centre de santé ou une spécialiste via l'annuaire. Mieux vaut un examen rassurant qu'une urgence négligée.",
        wo: "Bu nga am werante, bul toog sa doom : jokkoo ak centre bu wér walla boroom-xam-xam ci lëkkalekaay bi. Seetukaay bu dalal moo gën aajo bu ñu bàyyi.",
      },
    ],
  },
  {
    id: 117,
    category: 'Sexualité & rapports',
    categoryWo: 'Séy ak jokkoo',
    lifeStage: 'Intimité',
    lifeStageWo: 'Séy',
    lifeSituations: ['general', 'curious'],
    ageRange: '18-44',
    title: 'Le vaginisme : quand la pénétration fait mal ou devient impossible',
    titleWo: 'Vaginisme : bu dugg-dugg di metti walla mënatul a am',
    description:
      "Le vaginisme est une contraction involontaire des muscles. Ce n'est ni dans la tête, ni une fatalité : cela s'explique et se soigne très bien.",
    descriptionWo:
      "Vaginisme mooy jaŋ gu yaram bu ñu koy jariñ boppam. Nekkul ci bopp rekk, te du dogal : mën nañu ko leeral te faj ko bu baax.",
    stage: 'young',
    audio: false,
    readTime: '6 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.8,
    readers: 0,
    featured: false,
    tags: ['Vaginisme', 'Douleur', 'Intimité', 'Muscles'],
    tagsWo: ['Vaginisme', 'Metit', 'Séy', 'Jaŋ'],
    content: [
      { type: 'heading', fr: 'Comprendre le vaginisme', wo: 'Xam vaginisme' },
      {
        type: 'text',
        fr: "Le vaginisme, c'est quand les muscles autour de l'entrée du vagin se contractent tout seuls, sans qu'on le décide, ce qui rend la pénétration douloureuse, difficile ou impossible. Le corps se protège malgré toi. Ce n'est pas de la mauvaise volonté, et cela n'a rien d'anormal chez toi en tant que personne.",
        wo: "Vaginisme mooy bu jaŋ yi wër buntu vagin bi jaŋ seen bopp, te dara la ko waral, loolu tax dugg-dugg di metti, jafe walla mënatul a am. Yaram dafay aar boppam. Du coobareedi, te du dara lu jubadi ci yaw.",
      },
      { type: 'heading', fr: 'Pourquoi cela arrive', wo: 'Lu ko waral' },
      {
        type: 'text',
        fr: "Les causes sont variées : peur d'avoir mal, manque d'information, éducation où le sujet était tabou, premières expériences douloureuses, infection non traitée, ou un souvenir difficile. Souvent, plusieurs facteurs se mélangent. Le comprendre aide déjà à sortir du cercle de la peur.",
        wo: "Li ko waral bare na : ragal metit, ñàkk xam-xam, njàng gu tabu, xew-xew yu njëkk yu metti, feebar bu ñu fajul, walla fàttaliku bu jafe. Ci ëpp, ay mbir yu bare ñoo boole. Xam ko dafay dimbali génn ci ragal.",
      },
      { type: 'heading', fr: 'La bonne nouvelle : cela se soigne', wo: 'Xibaar bu baax : mën nañu ko faj' },
      {
        type: 'text',
        fr: "Le vaginisme se traite très bien, souvent sans médicament. Des exercices de relâchement du plancher pelvien, une progression douce à ton rythme, parfois l'aide d'une sage-femme, d'une kinésithérapeute spécialisée ou d'une psychologue, permettent à la grande majorité des femmes de retrouver une vie intime sereine.",
        wo: "Vaginisme mën nañu ko faj bu baax, te du garab ci ëpp. Ay tàggat ngir jaŋ yi noflaay, dox ndànk ci sa yoon, léegi-léegi ndimbalu jiganaaw, kiné bu ci jàng walla psychologue, dañuy tax jigéen yu bare delloosi séy bu jàmm.",
      },
      {
        type: 'tip',
        fr: "Tu n'as pas à endurer la douleur en silence ni à te forcer. En parler à une professionnelle bienveillante est le premier pas. L'annuaire peut t'aider à trouver une sage-femme ou une spécialiste.",
        wo: "Warloo muñ metit ci lu ñuul walla sonal sa bopp. Wax ko jiganaaw ju baax mooy tànk bu njëkk. Lëkkalekaay bi mën na la dimbali gis jiganaaw walla boroom-xam-xam.",
      },
    ],
  },
  {
    id: 118,
    category: 'Douleurs gynécologiques',
    categoryWo: 'Metit yu gynéco',
    lifeStage: 'Symptômes',
    lifeStageWo: 'Kàddu',
    lifeSituations: ['general', 'curious'],
    ageRange: '18-49',
    title: 'Douleurs pendant les rapports : en parler, c\'est déjà se soigner',
    titleWo: 'Metit ci jamonoy séy : wax ko, mooy tàmbali faj',
    description:
      "Avoir mal pendant les rapports n'est jamais « normal » à subir. Les causes sont nombreuses et, presque toujours, il existe une solution.",
    descriptionWo:
      "Metit ci jamonoy séy du mës a doon lu ñu war a muñ. Li ko waral bare na te, ci ëpp, am na saafara.",
    stage: 'young',
    audio: false,
    readTime: '6 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.7,
    readers: 0,
    featured: false,
    tags: ['Dyspareunie', 'Douleur', 'Rapports', 'Intimité'],
    tagsWo: ['Metit séy', 'Metit', 'Jokkoo', 'Séy'],
    content: [
      { type: 'heading', fr: 'Ce n\'est pas « à supporter »', wo: 'Du lu ñu war a muñ' },
      {
        type: 'text',
        fr: "La douleur pendant les rapports (dyspareunie) touche beaucoup de femmes à un moment de leur vie. On croit souvent qu'il faut l'accepter en silence : c'est faux. La douleur est un signal du corps, et elle mérite d'être écoutée et comprise.",
        wo: "Metit ci jamonoy séy (dyspareunie) dafay laal jigéen yu bare ci seen dund. Ñu bare dañuy foog ne war nañu ko nangu ci lu ñuul : loolu du dëgg. Metit mooy kàddu gu yaram, war nañu ko déglu te xam ko.",
      },
      { type: 'heading', fr: 'Des causes très différentes', wo: 'Li ko waral wuute na lool' },
      {
        type: 'text',
        fr: "Les raisons possibles incluent : un manque de lubrification, une infection (mycose, IST), une sécheresse liée aux hormones, le vaginisme, l'endométriose, des suites d'accouchement, ou une excision. Selon l'origine, la douleur est superficielle (à l'entrée) ou profonde. C'est ce qui guide la prise en charge.",
        wo: "Li ko mën a waral : ñàkk lubrification, feebar (mycose, IST), noyy bu jóge ci hormones, vaginisme, endométriose, li ci gannaaw wàll, walla xarafal. Ci li ko jur, metit bi mën na nekk ci kaw (ci bunt bi) walla ci biir. Loolu mooy jubbanti faj bi.",
      },
      { type: 'heading', fr: 'Quand consulter', wo: 'Kañ ngay seetu' },
      {
        type: 'text',
        fr: "Consulte si la douleur revient, s'aggrave, s'accompagne de saignements, de pertes inhabituelles, de fièvre, ou si elle t'empêche d'avoir la vie intime que tu souhaites. Une professionnelle cherchera la cause précise, sans jugement, pour te proposer la bonne solution.",
        wo: "Seetu su metit bi di dellusi, di gën a metti, ànd ak deret, pertes yu ràññeeku, tàngoor, walla su la teree am séy bu nga bëgg. Jiganaaw dina seet li ko waral, te àtteul la, ngir jox la saafara bu jub.",
      },
      {
        type: 'tip',
        fr: "Note quand la douleur survient (à l'entrée, en profondeur, toujours ou parfois) : ces détails aident beaucoup la professionnelle à trouver la cause plus vite.",
        wo: "Bindal kañ la metit bi di am (ci bunt, ci biir, saa su nekk walla léegi-léegi) : xibaar yii dañuy dimbali jiganaaw ji gis li ko waral gaaw.",
      },
    ],
  },
  {
    id: 119,
    category: 'Vulve & santé intime',
    categoryWo: 'Vulve ak wérgu séy',
    lifeStage: 'Corps',
    lifeStageWo: 'Yaram',
    lifeSituations: ['general', 'curious'],
    ageRange: 'all',
    title: 'La sécheresse vaginale : fréquente et souvent facile à soulager',
    titleWo: 'Noyyu vagin : dafa bare te ci ëpp yomb a dalal',
    description:
      "La sécheresse intime n'est pas réservée à la ménopause. Elle a de nombreuses causes et des solutions simples existent.",
    descriptionWo:
      "Noyyu séy du ménopause rekk moo koy jur. Li ko waral bare na te am na saafara yu yomb.",
    stage: 'mature',
    audio: false,
    readTime: '5 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.6,
    readers: 0,
    featured: false,
    tags: ['Sécheresse', 'Lubrification', 'Hormones', 'Confort'],
    tagsWo: ['Noyy', 'Lubrification', 'Hormones', 'Yomb'],
    content: [
      { type: 'heading', fr: 'Un inconfort fréquent', wo: 'Coono bu bare' },
      {
        type: 'text',
        fr: "La sécheresse vaginale peut provoquer des tiraillements, des démangeaisons ou une gêne pendant les rapports. Elle est très courante et n'a rien de honteux. Elle ne concerne pas que les femmes ménopausées.",
        wo: "Noyyu vagin mën na indi tàkk, xasan walla coono ci jamonoy séy. Dafa bare lool te amul kersa. Du jigéen yu ménopause rekk moo ko am.",
      },
      { type: 'heading', fr: 'Les causes possibles', wo: 'Li ko mën a waral' },
      {
        type: 'text',
        fr: "Parmi les causes : les variations d'hormones (allaitement, certaines contraceptions, ménopause), le stress et la fatigue, un temps de préliminaires trop court, certains savons irritants, ou des médicaments. Parfois, plusieurs raisons se combinent.",
        wo: "Ci li ko waral : coppiteu hormones (nàmpal, ay faju-biir, ménopause), tiis ak tàyyeel, jamono ju gàtt laata séy bi, ay saabu yu metti, walla ay garab. Léegi-léegi, ay mbir yu bare ñoo boole.",
      },
      { type: 'heading', fr: 'Des solutions simples', wo: 'Saafara yu yomb' },
      {
        type: 'text',
        fr: "Un lubrifiant à base d'eau, plus de douceur et de temps, éviter les savons agressifs, et traiter la cause (hormonale par exemple) suffisent souvent. Si la gêne persiste, une professionnelle peut proposer un soin adapté.",
        wo: "Lubrifiant bu ndox, gën a noyyi te am jamono, bàyyi saabu yu metti, ak faj li ko waral (hormones ci misaal) dañuy doy ci ëpp. Su coono bi saxee, jiganaaw mën na jox faj bu jaxaan.",
      },
      {
        type: 'tip',
        fr: "Évite le savon parfumé à l'intérieur : le vagin se nettoie tout seul. De l'eau tiède à l'extérieur suffit. Un lubrifiant n'est pas un « aveu » : c'est un geste de confort tout simple.",
        wo: "Bàyyi saabu bu am xet ci biir : vagin dafay setal boppam. Ndox mu tàng ndànk ci biti mooy doy. Lubrifiant du gàcce : jëf ju yomb la ngir yomb.",
      },
    ],
  },
  {
    id: 120,
    category: 'Sexualité & rapports',
    categoryWo: 'Séy ak jokkoo',
    lifeStage: 'Intimité',
    lifeStageWo: 'Séy',
    lifeSituations: ['general', 'curious'],
    ageRange: '18-49',
    title: 'La baisse du désir : normale, fréquente, et souvent réversible',
    titleWo: 'Wàññiku bëgg-bëg : lu jub, lu bare, te ci ëpp mën a dellu',
    description:
      "Le désir change avec la vie, la fatigue, les émotions et la relation. Comprendre ce qui l'influence aide à retrouver un équilibre.",
    descriptionWo:
      "Bëgg-bëg dafay soppiku ak dund, tàyyeel, xel ak jokkoo. Xam li koy laal dafay dimbali delloosi natt.",
    stage: 'mature',
    audio: false,
    readTime: '5 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.6,
    readers: 0,
    featured: false,
    tags: ['Désir', 'Libido', 'Couple', 'Bien-être'],
    tagsWo: ['Bëgg-bëg', 'Libido', 'Ñoom-ñaar', 'Jàmm'],
    content: [
      { type: 'heading', fr: 'Le désir n\'est pas une ligne droite', wo: 'Bëgg-bëg du yoon wu jub' },
      {
        type: 'text',
        fr: "Il est normal que le désir monte et descende au fil de la vie. La fatigue, le stress, la charge du quotidien, la grossesse, l'allaitement, les hormones ou l'état de la relation jouent tous un rôle. Une baisse passagère n'a rien d'inquiétant.",
        wo: "Lu jub la bëgg-bëg di yéeg te di wàcc ci dund. Tàyyeel, tiis, coono bu bés bu nekk, biir, nàmpal, hormones walla jokkoo bi ñépp am nañu wàll. Wàññiku bu jàll amul benn tiitange.",
      },
      { type: 'heading', fr: 'Quand y prêter attention', wo: 'Kañ nga koy topptoo' },
      {
        type: 'text',
        fr: "Si la baisse dure, te pèse, ou s'accompagne de douleurs, de sécheresse, d'une grande fatigue ou d'une tristesse, il vaut la peine d'en chercher la cause : parfois hormonale (thyroïde par exemple), parfois liée au stress ou à la relation.",
        wo: "Su wàññiku bi yàggee, di la sonal, walla ànd ak metit, noyy, tàyyeel bu réy walla naqar, war nga seet li ko waral : léegi-léegi hormones (thyroïde ci misaal), léegi-léegi tiis walla jokkoo.",
      },
      {
        type: 'tip',
        fr: "Le désir se nourrit aussi de repos, de complicité et de communication. En parler sans culpabilité, avec ton/ta partenaire ou une professionnelle, fait souvent une vraie différence.",
        wo: "Bëgg-bëg dafay dund itam ci noflaay, xariteef ak wax. Wax ko te bul am tooñ, ak sa àndandoo walla jiganaaw, dafay soppi lu bare.",
      },
    ],
  },
  {
    id: 121,
    category: 'Vulve & santé intime',
    categoryWo: 'Vulve ak wérgu séy',
    lifeStage: 'Corps',
    lifeStageWo: 'Yaram',
    lifeSituations: ['general', 'curious'],
    ageRange: 'all',
    title: 'Excision (MGF) et santé : comprendre, être écoutée, être soignée',
    titleWo: 'Xarafal (MGF) ak wérgu-yaram : xam, ñu la déglu, ñu la faj',
    description:
      "Les mutilations génitales féminines peuvent avoir des conséquences sur la santé et l'intimité. Un accompagnement existe, sans jugement.",
    descriptionWo:
      "Xarafal jigéen mën na am ay njeexital ci wérgu-yaram ak séy. Am na ndimbal, te àtteul kenn.",
    stage: 'young',
    audio: false,
    readTime: '6 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.8,
    readers: 0,
    featured: false,
    tags: ['Excision', 'MGF', 'Santé', 'Soutien'],
    tagsWo: ['Xarafal', 'MGF', 'Wérgu-yaram', 'Ndimbal'],
    content: [
      { type: 'heading', fr: 'De quoi parle-t-on', wo: 'Lan lañuy wax' },
      {
        type: 'text',
        fr: "Les mutilations génitales féminines (MGF), ou excision, désignent des atteintes aux organes génitaux externes sans raison médicale. De nombreuses femmes en Afrique de l'Ouest y ont été soumises, souvent enfants, sans l'avoir choisi. Si cela te concerne, sache que tu n'es pas seule et que ta santé mérite attention et respect.",
        wo: "Xarafal jigéen (MGF) mooy gaañu organes génitaux yu biti te amul benn ngériñu fajkat. Jigéen yu bare ci Afrig bu sowu-jant dañu leen ko def, ci ëpp bu ñu doon xale, te tànnuñu ko. Su la laal, xamal ne doo la kenn te sa wérgu-yaram yelloo na topptoo ak yég.",
      },
      { type: 'heading', fr: 'Les conséquences possibles sur la santé', wo: 'Njeexital yi mën a am ci wérgu-yaram' },
      {
        type: 'text',
        fr: "Selon le type et l'histoire de chacune, il peut y avoir des douleurs, des infections à répétition, des difficultés urinaires ou menstruelles, des douleurs pendant les rapports, des complications à l'accouchement, ainsi qu'un vécu émotionnel difficile. Chacune de ces situations peut être écoutée et soulagée.",
        wo: "Ci li mu doon ak taariixu ku nekk, mën na am metit, feebar yu dellusi, jafe-jafe ci saw walla weer, metit ci séy, jafe-jafe ci wàll, ak xel bu metti. Bépp jataay ci yii mën nañu ko déglu te dalal ko.",
      },
      { type: 'heading', fr: 'Un accompagnement existe', wo: 'Am na ndimbal' },
      {
        type: 'text',
        fr: "Des professionnelles formées peuvent soulager les douleurs, traiter les complications, accompagner la grossesse, et — dans certains cas — proposer des soins ou une chirurgie réparatrice. Un soutien psychologique est aussi possible. Demander de l'aide n'est jamais une honte.",
        wo: "Jiganaaw yu jàng mën nañu dalal metit yi, faj jafe-jafe yi, ànd ak biir bi, te — ci ay jataay — jox ay faj walla opération bu delloosi. Ndimbalu xel itam mën na am. Laaj ndimbal du mës a doon kersa.",
      },
      {
        type: 'tip',
        fr: "Si tu ressens des douleurs, une gêne ou simplement le besoin d'en parler, une sage-femme ou un centre de santé peut t'orienter avec discrétion. L'annuaire de l'application peut t'aider à trouver la bonne personne.",
        wo: "Su nga yëg metit, coono walla soxla wax ko rekk, jiganaaw walla centre bu wér mën na la jubbanti ci kumpa. Lëkkalekaayu app bi mën na la dimbali gis nit ku jaxaan.",
      },
    ],
  },
  {
    id: 122,
    category: 'Pertes vaginales',
    categoryWo: 'Pertes yu vagin',
    lifeStage: 'Symptômes',
    lifeStageWo: 'Kàddu',
    lifeSituations: ['general', 'curious'],
    ageRange: '18-49',
    title: 'Mycoses vaginales : fréquentes, gênantes, mais bénignes',
    titleWo: 'Mycose yu vagin : yu bare, yu coono, waaye yu woyof',
    description:
      "Démangeaisons, pertes blanches épaisses… La mycose est très courante. Comment la reconnaître, la soulager et éviter les récidives.",
    descriptionWo:
      "Xasan, pertes yu weex yu diis… Mycose dafa bare lool. Nan ngay ko xàmmee, dalal ko te fañ mu dellusi.",
    stage: 'young',
    audio: false,
    readTime: '5 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.6,
    readers: 0,
    featured: false,
    tags: ['Mycose', 'Candidose', 'Démangeaisons', 'Pertes'],
    tagsWo: ['Mycose', 'Candidose', 'Xasan', 'Pertes'],
    content: [
      { type: 'heading', fr: 'Reconnaître une mycose', wo: 'Xàmmee mycose' },
      {
        type: 'text',
        fr: "La mycose vaginale (candidose) donne souvent des démangeaisons, des rougeurs, une gêne en urinant ou pendant les rapports, et des pertes blanches épaisses, comme du lait caillé, en général sans mauvaise odeur. C'est un déséquilibre très fréquent, pas une IST.",
        wo: "Mycose vagin (candidose) dafay joxe xasan, xonqal, coono ci saw walla ci séy, ak pertes yu weex yu diis, mel ni meew mu dëgër, te ci ëpp amul xob bu bon. Jubadi bu bare la, du IST.",
      },
      { type: 'heading', fr: 'Ce qui la favorise', wo: 'Li koy jur' },
      {
        type: 'text',
        fr: "Chaleur et humidité, sous-vêtements serrés ou synthétiques, savons irritants, douches vaginales, antibiotiques récents, ou une baisse d'immunité peuvent la déclencher. Le vagin a son propre équilibre : le perturber favorise les mycoses.",
        wo: "Tàngaay ak toolu, yère yu ñep walla yu synthétique, saabu yu metti, raxasu biir vagin, antibiotiques yu jóge, walla wàññiku immunité mën nañu ko jur. Vagin am na natt bu boppam : yàq ko dafay jur mycose.",
      },
      { type: 'heading', fr: 'Soulager et prévenir', wo: 'Dalal te fañ' },
      {
        type: 'text',
        fr: "Un traitement antifongique (ovule ou crème) soulage vite. Éviter les savons parfumés, les douches internes et les sous-vêtements synthétiques aide à prévenir les récidives. Si les épisodes se répètent souvent, parles-en à une professionnelle.",
        wo: "Garab antifongique (ovule walla crème) dafay dalal gaaw. Bàyyi saabu yu am xet, raxasu biir ak yère synthétique dafay dimbali fañ mu dellusi. Su di dellusi bu bare, wax ko jiganaaw.",
      },
      {
        type: 'warning',
        fr: "Si les pertes sont jaunes/vertes, malodorantes, mousseuses, ou s'accompagnent de fièvre ou de douleurs au ventre, ce n'est probablement pas une simple mycose : consulte, car cela peut être une infection à traiter différemment.",
        wo: "Su pertes yi doon yu mboq/wert, am xob bu bon, am mousse, walla ànd ak tàngoor walla metitu biir, du mucc mycose rekk : seetu, ndax mën na doon feebar bu ñu war a faj ci beneen anam.",
      },
    ],
  },
  {
    id: 123,
    category: 'Douleurs gynécologiques',
    categoryWo: 'Metit yu gynéco',
    lifeStage: 'Symptômes',
    lifeStageWo: 'Kàddu',
    lifeSituations: ['general', 'curious'],
    ageRange: 'all',
    title: 'Les infections urinaires : reconnaître et réagir vite',
    titleWo: 'Feebaru saw : xàmmee ko te jëf gaaw',
    description:
      "Brûlure en urinant, envies fréquentes… La cystite est courante. Comment la soulager, quand consulter et comment l'éviter.",
    descriptionWo:
      "Lakk ci saw, bëgg saw bu bare… Cystite dafa bare. Nan ngay ko dalal, kañ ngay seetu te nan ngay ko fañ.",
    stage: 'young',
    audio: false,
    readTime: '5 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.6,
    readers: 0,
    featured: false,
    tags: ['Infection urinaire', 'Cystite', 'Brûlure', 'Prévention'],
    tagsWo: ['Feebaru saw', 'Cystite', 'Lakk', 'Aar'],
    content: [
      { type: 'heading', fr: 'Les signes de la cystite', wo: 'Kàddu yu cystite' },
      {
        type: 'text',
        fr: "L'infection urinaire (cystite) provoque une brûlure en urinant, une envie fréquente et pressante d'uriner, parfois pour peu d'urine, et une gêne dans le bas-ventre. Les urines peuvent être troubles ou avoir une odeur forte. C'est très fréquent chez les femmes.",
        wo: "Feebaru saw (cystite) dafay joxe lakk ci saw, bëgg saw bu bare te bu gaaw, léegi-léegi ndax tuuti ndox, ak coono ci suufu biir. Saw mën na jeex walla am xet bu tar. Dafa bare lool ci jigéen.",
      },
      { type: 'heading', fr: 'Réagir et prévenir', wo: 'Jëf te fañ' },
      {
        type: 'text',
        fr: "Boire beaucoup d'eau aide dès les premiers signes. Un traitement (souvent un antibiotique) est en général nécessaire : demande conseil rapidement. Pour prévenir : bien s'hydrater, uriner après les rapports, et s'essuyer d'avant en arrière.",
        wo: "Naan ndox mu bare dafay dimbali ci kàddu yu njëkk. Garab (ci ëpp antibiotique) dafay soxla ci ëpp : laaj ndimbal gaaw. Ngir fañ ko : naan ndox, saw ci gannaaw séy, te fóot jëme kanam ba gannaaw.",
      },
      {
        type: 'warning',
        fr: "Consulte sans attendre si apparaissent : fièvre, frissons, douleur dans le dos ou les reins, sang dans les urines, ou vomissements. Cela peut signaler une infection remontée aux reins, qui doit être traitée vite.",
        wo: "Seetu te bul xaar su am : tàngoor, sedd, metit ci gannaaw walla ci reen yi, deret ci saw, walla waccu. Loolu mën na wone feebar bu yéeg ci reen yi, bu ñu war a faj gaaw.",
      },
      {
        type: 'tip',
        fr: "Ne garde pas une envie d'uriner trop longtemps et bois régulièrement dans la journée : ce sont des gestes simples qui réduisent beaucoup le risque.",
        wo: "Bul téye bëgg saw lu yàgg te naanal ndox ci bés bi : ay jëf yu yomb yu ñuy wàññi bayyi bu bare.",
      },
    ],
  },
  {
    id: 124,
    category: 'Cycle & règles',
    categoryWo: 'Weer ak coobareedi',
    lifeStage: 'Corps',
    lifeStageWo: 'Yaram',
    lifeSituations: ['general', 'curious'],
    ageRange: '18-44',
    title: 'Le syndrome des ovaires polykystiques (SOPK)',
    titleWo: 'Feebaru ovaires polykystiques (SOPK)',
    description:
      "Règles irrégulières, pilosité, acné, difficultés à concevoir… Le SOPK est fréquent et se gère bien avec un suivi adapté.",
    descriptionWo:
      "Weer yu jubadi, karaw, acné, jafe-jafe ci ëmb… SOPK dafa bare te mën nañu ko yóbbu bu baax ak topptoo bu jaxaan.",
    stage: 'young',
    audio: false,
    readTime: '6 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.6,
    readers: 0,
    featured: false,
    tags: ['SOPK', 'Cycle', 'Hormones', 'Fertilité'],
    tagsWo: ['SOPK', 'Weer', 'Hormones', 'Xàjjeeti'],
    content: [
      { type: 'heading', fr: 'Qu\'est-ce que le SOPK ?', wo: 'Lan mooy SOPK ?' },
      {
        type: 'text',
        fr: "Le syndrome des ovaires polykystiques est un déséquilibre hormonal fréquent. Il peut se manifester par des règles irrégulières ou absentes, une pilosité plus marquée, de l'acné, une prise de poids, ou des difficultés à tomber enceinte. Chaque femme le vit différemment.",
        wo: "Feebaru ovaires polykystiques mooy jubadi bu hormones bu bare. Mën na feeñ ci weer yu jubadi walla yu ñàkk, karaw bu ëpp, acné, yokku peesu, walla jafe-jafe ci ëmb. Jigéen ju nekk dafay ko dund ci beneen anam.",
      },
      { type: 'heading', fr: 'Pourquoi consulter', wo: 'Lu tax ngay seetu' },
      {
        type: 'text',
        fr: "Un diagnostic (examen, prise de sang, parfois échographie) permet de mieux comprendre et d'agir. Bien suivi, le SOPK se gère : les cycles, la peau et la fertilité peuvent s'améliorer. Il est aussi lié, à long terme, à d'autres risques (comme le diabète) qu'un suivi permet de prévenir.",
        wo: "Xam feebar bi (seetukaay, jël deret, léegi-léegi échographie) dafay tax ñu gën koo xam te jëf. Su ñu ko toppee bu baax, SOPK mën nañu ko yóbbu : weer yi, der bi ak xàjjeeti mën nañu gën. Ñu ngi ko boole itam, ci lu yàgg, ak yeneen bàyyi (mel ni sukkar) yu topptoo di fañ.",
      },
      {
        type: 'tip',
        fr: "Une alimentation équilibrée, un peu d'activité physique et un suivi régulier font une vraie différence. Si tu enchaînes cycles irréguliers et autres signes, parles-en : le SOPK est fréquent et bien connu des professionnelles.",
        wo: "Lekk bu natt, tuuti tàggat-yaram ak topptoo bu sax dañuy soppi lu bare. Su weer yu jubadi ak yeneen kàddu di la topp, wax ko : SOPK dafa bare te jiganaaw yi xam nañu ko bu baax.",
      },
    ],
  },
  {
    id: 125,
    category: 'Douleurs gynécologiques',
    categoryWo: 'Metit yu gynéco',
    lifeStage: 'Symptômes',
    lifeStageWo: 'Kàddu',
    lifeSituations: ['general', 'curious'],
    ageRange: '18-44',
    title: 'L\'endométriose : quand les règles font vraiment trop mal',
    titleWo: 'Endométriose : bu weer di metti lu ëpp xayma',
    description:
      "Des douleurs de règles très fortes ne sont pas « normales ». L'endométriose est fréquente, longtemps sous-diagnostiquée, et mérite une écoute.",
    descriptionWo:
      "Metitu weer bu tar lool du 'lu jub'. Endométriose dafa bare, ñu daa ko xamul lu yàgg, te yelloo na déglu.",
    stage: 'young',
    audio: false,
    readTime: '6 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.7,
    readers: 0,
    featured: false,
    tags: ['Endométriose', 'Règles douloureuses', 'Douleur', 'Fertilité'],
    tagsWo: ['Endométriose', 'Weer bu metti', 'Metit', 'Xàjjeeti'],
    content: [
      { type: 'heading', fr: 'Une douleur qu\'on ne devrait pas banaliser', wo: 'Metit bu ñu waru bàyyi' },
      {
        type: 'text',
        fr: "Avoir un peu mal pendant les règles est courant. Mais des douleurs si fortes qu'elles t'empêchent d'aller à l'école, au travail, ou de vivre normalement ne sont pas « normales ». L'endométriose est l'une des causes possibles, et elle est plus fréquente qu'on ne le croit.",
        wo: "Am tuuti metit ci weer dafa bare. Waaye metit bu tar ba tax nga mënul dem daara, liggéey, walla dund bu jub, du 'lu jub'. Endométriose mooy benn ci li ko mën a waral, te dafa gën a bare ci li ñu koy foog.",
      },
      { type: 'heading', fr: 'Comment cela se manifeste', wo: 'Nan la feeñ' },
      {
        type: 'text',
        fr: "L'endométriose, c'est du tissu semblable à celui de l'utérus qui se développe ailleurs et réagit aux règles, provoquant douleurs et inflammation. Elle peut donner des règles très douloureuses, des douleurs pendant les rapports, des troubles digestifs au moment des règles, et parfois des difficultés à concevoir.",
        wo: "Endométriose mooy xef bu mel ni bu utérus bu sax fu dul foofu te di jëf ci weer, di indi metit ak inflammation. Mën na joxe weer yu metti lool, metit ci séy, jafe-jafe ci lekk ci jamonoy weer, te léegi-léegi jafe-jafe ci ëmb.",
      },
      { type: 'heading', fr: 'Se faire entendre', wo: 'Ñu la déglu' },
      {
        type: 'text',
        fr: "Le diagnostic prend parfois du temps, alors il est important d'insister si tu n'es pas écoutée. Il existe des traitements pour soulager la douleur et un accompagnement pour la fertilité. Tu as le droit d'être prise au sérieux.",
        wo: "Xam feebar bi léegi-léegi dafay yàgg, kon am na solo nga sax ci su ñu la déglul. Am na garab ngir dalal metit ak ndimbal ngir xàjjeeti. Am nga sañ-sañ ñu jàppe la bu wóor.",
      },
      {
        type: 'tip',
        fr: "Note l'intensité de tes douleurs et leur impact sur ta vie (jours manqués, antidouleurs pris) : ce carnet aide beaucoup la professionnelle à te croire et à agir.",
        wo: "Bindal na sa metit tar ak nan mu la sonalee (bés yu nga ñàkk, garab yu nga jël) : téere bii dafay dimbali jiganaaw ji gëm la te jëf.",
      },
    ],
  },
  {
    id: 126,
    category: 'Vulve & santé intime',
    categoryWo: 'Vulve ak wérgu séy',
    lifeStage: 'Prévention',
    lifeStageWo: 'Aar',
    lifeSituations: ['general', 'curious'],
    ageRange: 'all',
    title: 'Hygiène intime : le vagin se nettoie tout seul',
    titleWo: 'Setalu séy : vagin dafay setal boppam',
    description:
      "Trop d'hygiène peut faire plus de mal que de bien. Les gestes simples qui protègent, et les habitudes à éviter.",
    descriptionWo:
      "Setal bu ëpp mën na yàq gën li mu jariñ. Jëf yu yomb yu aar, ak aada yu ñu war a bàyyi.",
    stage: 'young',
    audio: false,
    readTime: '5 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekib SaxalWér',
    rating: 4.6,
    readers: 0,
    featured: false,
    tags: ['Hygiène intime', 'Vulve', 'Prévention', 'Équilibre'],
    tagsWo: ['Setalu séy', 'Vulve', 'Aar', 'Natt'],
    content: [
      { type: 'heading', fr: 'Un équilibre à respecter', wo: 'Natt bu ñu war a topp' },
      {
        type: 'text',
        fr: "Le vagin possède son propre système de nettoyage et un équilibre naturel qui le protège. La vulve (l'extérieur) a juste besoin d'eau tiède, éventuellement d'un savon doux au pH neutre. Ni plus, ni moins.",
        wo: "Vagin am na anamu setal bu boppam ak natt bu ndaje bu koy aar. Vulve (biti bi) dafa soxla ndox mu tàng rekk, walla saabu bu neex bu am pH neutre. Du lu ëpp, du lu néew.",
      },
      { type: 'heading', fr: 'Les gestes à éviter', wo: 'Jëf yu ñu war a bàyyi' },
      {
        type: 'text',
        fr: "Les douches vaginales (nettoyer l'intérieur), les savons parfumés ou antiseptiques, les produits « pour resserrer » ou parfumer perturbent l'équilibre et favorisent infections, sécheresse et irritations. Ce qui est vendu comme « plus propre » est souvent plus agressif.",
        wo: "Raxasu biir vagin, saabu yu am xet walla antiseptique, produits yu 'ñeewal' walla xetal dañuy yàq natt bi te jur feebar, noyy ak metit. Li ñuy jaay ni 'mu gën a set' dafa gën a metti ci ëpp.",
      },
      {
        type: 'tip',
        fr: "Sous-vêtements en coton, changement régulier des protections pendant les règles, s'essuyer d'avant en arrière, et laisser le vagin faire son travail : c'est cela, une bonne hygiène intime.",
        wo: "Yère yu coton, soppi protection yi bu sax ci weer, fóot jëme kanam ba gannaaw, te bàyyi vagin bi def liggéeyam : loolu mooy setalu séy bu baax.",
      },
      {
        type: 'text',
        fr: "Si une odeur forte, des démangeaisons ou des pertes inhabituelles apparaissent, ce n'est pas un manque d'hygiène : c'est un signal à montrer à une professionnelle plutôt qu'à masquer avec des produits.",
        wo: "Su xet bu tar, xasan walla pertes yu ràññeeku feeñ, du ñàkk setal : kàddu la ngay wone jiganaaw, du nga koy nëbb ak produits.",
      },
    ],
  },
];

function heading(fr: string, wo: string): ArticleSection {
	return { type: 'heading', fr, wo };
}

function text(fr: string, wo: string): ArticleSection {
	return { type: 'text', fr, wo };
}

function list(itemsFr: string[], itemsWo: string[]): ArticleSection {
	return { type: 'list', itemsFr, itemsWo };
}

function tip(fr: string, wo: string): ArticleSection {
	return { type: 'tip', fr, wo };
}

function warning(fr: string, wo: string): ArticleSection {
	return { type: 'warning', fr, wo };
}

function buildCenterSections(article: Article): ArticleSection[] {
	return [
		heading('Trouver un centre ou une professionnelle', 'Gis centre walla professionnelle'),
		text(
			`Si tu veux un conseil personnalisé, un examen, un dépistage ou un suivi, tu peux chercher un centre adapté à ce sujet directement depuis SaxalWér.`,
			'Su fekkee bëgg nga am digalante bu méngoo ak yow, examen, dépistage walla suivi, mën nga seet centre bu méngoo ak sujet bii ci biir SaxalWér.'
		),
		tip(
			`Avant d'y aller, prépare si possible la date de tes dernières règles, tes symptômes, les traitements déjà essayés et les questions que tu veux poser.`,
			'Bala ngay dem, waajal su mënée bésu sa règles yu mujj, sa symptômes, traitements yi nga mas a jëfandikoo ak laaj yi nga bëgg a laaj.'
		),
	];
}

function buildArticleExtras(article: Article): ArticleSection[] {
	switch (article.id) {
		case 1:
			return [
				heading('Les méthodes disponibles', 'Méthodes yi am'),
				list(
					[
						'Préservatif masculin : gaine fine portée sur le pénis à chaque rapport. Il protège à la fois contre la grossesse et contre les IST.',
						'Préservatif féminin : gaine souple placée dans le vagin avant le rapport. Il protège aussi contre la grossesse et les IST.',
						'Pilule : comprimé pris régulièrement, souvent chaque jour à heure fixe. Elle empêche surtout l’ovulation selon le type de pilule.',
						'Injectable : contraception administrée par injection toutes les quelques semaines ou tous les trois mois selon le produit.',
						'Implant : petit bâtonnet placé sous la peau du bras par un soignant. Il protège pendant plusieurs années.',
						'DIU au cuivre : petit dispositif placé dans l’utérus. Il agit sans hormones et protège plusieurs années.',
						'DIU hormonal : petit dispositif placé dans l’utérus qui libère une hormone locale. Il protège longtemps et peut réduire les règles abondantes chez certaines femmes.',
						'Méthodes naturelles : observation du cycle, abstinence périodique ou retrait. Elles demandent beaucoup de rigueur et sont moins fiables si elles sont mal utilisées.',
						'Contraception d’urgence : pilule à prendre rapidement après un rapport non protégé. Elle ne remplace pas une méthode régulière.',
					],
					[
						'Préservatif bu góor : gaine bu ñu sol ci pénis bi ci bépp rapport. Moo gën a aar ci gàtt ak IST.',
						'Préservatif bu jigéen : gaine bu nooy bu ñuy teg ci biir vagin bala rapport. Mu ngi itam aar ci gàtt ak IST.',
						'Pilule : comprimé bu ñuy naan bu siiw, lu bari bés bu nekk ci waxtu wu féete. Moom dafay tax ovulation bi bañ a am ci yenn pilules.',
						'Injectable : contraception bu ñuy joxe ak injection ay semaine walla weer yu bari selon produit bi.',
						'Implant : bant bu tuuti bu ñuy teg ci suufu deru loxo bi ci ndimbal soignant. Dafay aar ay at.',
						'DIU cuivre : jumtukaay bu tuuti bu ñuy teg ci utérus bi. Hormones amul te dafay aar ay at.',
						'DIU hormonal : jumtukaay bu tuuti bu ñuy teg ci utérus bi te mu di génne hormone bu ndaw ci bërab bi. Dafay aar lu yàgg te mën na wàññi règles yu bari ci yenn jigéen.',
						'Méthodes naturelles : xool cycle bi, moytu rapports ci yenn fan walla retrait. Soxla na yëngu-yëngu bu baax te wóor gu mat amul su ñu ko jëfandikoo lu bon.',
						'Contraception d’urgence : pilule bu ñuy naan bu gaaw ginnaaw rapport bu amul aar. Du wuutu méthode bu siiw.',
					]
				),
				heading('Comment choisir ?', 'Naka ngay tànne ?'),
				list(
					[
						'Demande-toi si tu veux une méthode courte durée ou longue durée.',
						'Réfléchis à ce que tu peux utiliser facilement sans oublier.',
						'Vérifie si tu veux aussi une protection contre les IST : dans ce cas, le préservatif reste essentiel.',
						'Parle de tes antécédents de santé : hypertension, migraines, tabac, allaitement, diabète ou saignements abondants peuvent orienter le choix.',
						'Choisis une méthode que tu comprends bien et que tu te sens capable d’utiliser correctement.',
					],
					[
						'Laajal sa bopp ndax bëgg nga méthode bu gàtt walla bu yàgg.',
						'Xalaatal li nga mën a jëfandikoo bu yomb te doo fàtte ko.',
						'Xoolal ndax soxla nga itam aar ci IST : su ko defee, préservatif bi war naa am solo.',
						'Waxal sa antécédents de santé : hypertension, migraines, taba, allaitement, diabète walla saignements yu bari mën nañu jëme tànn bi.',
						'Tànnal méthode bu nga dégg bu baax te nga mën a jëfandikoo ni mu ware.',
					]
				),
				warning(
					'Une méthode qui convient à une autre femme ne sera pas toujours la meilleure pour toi. En cas de doute, demande un avis professionnel avant de commencer ou de changer.',
					'Méthode bu baax ci beneen jigéen du war a tekki ne mooy gën ci yaw. Su amee duda, laajal avis professionnel bala ngay tàmbali walla soppi.'
				),
				...buildCenterSections(article),
			];
		case 2:
			return [
				heading('Les bases d’une grossesse suivie', 'Li war a nekk ci gàtt bu ñu topp'),
				list(
					[
						'Commencer tôt les consultations prénatales permet de surveiller la tension, le poids, la croissance du bébé et les analyses importantes.',
						'Manger varié, boire assez et prendre les compléments prescrits aide le corps à mieux soutenir la grossesse.',
						'Le repos compte aussi : fatigue, vertiges et essoufflement doivent être signalés s’ils deviennent importants.',
					],
					[
						'Tàmbali consultations prénatales bu gaaw dafay may ñu topp tension, tolluwaay, ni doom bi di mag ak analyses yu am solo.',
						'Lekk lu bari te wu mel ni mu ware, naan ndox te naan compléments yi ñu bindal la dimbal na yaram bi topp gàtt bi.',
						'Noppalu itam am na solo : fatigue, vertiges ak jafe-jafe ci noflaay war nañu ko wax su ñu bari.',
					]
				),
				heading("Quand consulter sans attendre", 'Kañ nga wara dem bu gaaw'),
				list(
					[
						'Saignement vaginal',
						'Forte douleur abdominale',
						'Fièvre',
						'Maux de tête intenses, gonflement soudain ou vision trouble',
						'Diminution des mouvements du bébé quand ils étaient déjà bien ressentis',
					],
					[
						'Deret ci vagin',
						'Mettit bu tar ci biir',
						'Fievre',
						'Bopp buy metti lool, yaram buy rëy gaaw walla gis-gis bu leerul',
						'Yëngu-yëngu doom bi buy wàññi ginnaaw nga doon ko xam bu baax',
					]
				),
				...buildCenterSections(article),
			];
		case 3:
			return [
				heading('Ce qui peut améliorer tes chances', 'Li mën a yokk sa chances'),
				list(
					[
						'Avoir des rapports réguliers dans la période fertile sans se mettre une pression excessive.',
						'Noter les cycles pendant plusieurs mois aide à mieux repérer le rythme du corps.',
						'Éviter le tabac, l’alcool excessif et certains produits non prescrits peut protéger la fertilité.',
						'Un bilan concerne souvent les deux partenaires, pas seulement la femme.',
					],
					[
						'Am rapports yu siiw ci waxtu fertilité bi te bul tooñ sa bopp ak pression.',
						'Bind cycle yi ay weer yu bari dafay dimbali nga gën a xam rythme yaram bi.',
						'Moytu taba, alcool bu bari ak yenn garab yu ñu la bindul mën na aar fertilité bi.',
						'Bilan bi lu bari dafay jàpp ñaar ñépp, du jigéen ji rekk.',
					]
				),
				...buildCenterSections(article),
			];
		case 4:
			return [
				heading('Dépistage et traitement', 'Dépistage ak faj'),
				list(
					[
						'Certaines IST se traitent avec des médicaments adaptés, d’autres se contrôlent dans la durée.',
						'Le ou la partenaire peut aussi avoir besoin d’un traitement pour éviter les réinfections.',
						'Ne partage pas un antibiotique ou un traitement conseillé à quelqu’un d’autre.',
					],
					[
						'Yenn IST mën nañu ko faj ak ay garab yu méngoo, yeneen dafay soxla topptoo buy yàgg.',
						'Partenaire bi itam mën na soxla traitement ngir infection bi bañ a dellu.',
						'Bul sédd antibiotique walla traitement bu ñu waxal woon kenn ku bees.',
					]
				),
				...buildCenterSections(article),
			];
		case 5:
			return [
				heading('Ce qui aide au quotidien', 'Li dimbali ci dund gu bés bu nekk'),
				list(
					[
						'Suivre la douleur dans un carnet peut aider à repérer les périodes les plus difficiles.',
						'La chaleur locale, le repos, l’activité douce ou des traitements prescrits peuvent soulager selon les cas.',
						'La douleur chronique n’est pas “dans ta tête” et mérite une vraie écoute.',
					],
					[
						'Topptoo mettit bi ci carnet mën na dimbali nga xam fan yi gën a metti.',
						'Tàngoor bu nekk ci bërab bi, noppalu, mouvement bu ndaw walla traitements yu ñu la bind mën nañu wàññi mettit bi selon xaalis bi.',
						'Mettit buy yàgg du lu nekk ci sa xel rekk te war naa am déglu bu baax.',
					]
				),
				...buildCenterSections(article),
			];
		case 6:
			return [
				heading('Les objectifs du suivi', 'Jubluwaayu suivi bi'),
				list(
					[
						'Rendre les cycles plus compréhensibles.',
						'Diminuer les symptômes qui gênent la vie quotidienne.',
						'Préparer un projet de grossesse si tu en as un.',
						'Prévenir les effets à long terme sur le métabolisme.',
					],
					[
						'Def ba cycle yi gën a leer.',
						'Wàññi symptômes yi di jafe-jafe ci dund gu bés bu nekk.',
						'Waajal projet gàtt su amee.',
						'Jiit effets yu yàgg ci métabolisme bi.',
					]
				),
				...buildCenterSections(article),
			];
		case 7:
			return [
				heading('Demander de l’aide est normal', 'Laaj ndimbal lu normal la'),
				list(
					[
						'Le post-partum peut être intense même si le bébé va bien.',
						'Le soutien du partenaire, de la famille ou d’une sage-femme peut alléger la charge.',
						'Une tristesse qui dure, l’angoisse ou le sentiment de rejet du bébé doivent être pris au sérieux.',
					],
					[
						'Post-partum bi mën na tar doonte doom bi dafay dem bu baax.',
						'Ndimbal jëkkër, njaboot walla sage-femme mën na wàññi yombal.',
						'Nakharlu buy yàgg, tiit walla xel mu bëggul doom bi war naa ñu jàppe ko ci solo.',
					]
				),
				...buildCenterSections(article),
			];
		case 8:
			return [
				heading('Pré, péri et post-ménopause', 'Pré, péri ak post-ménopause'),
				list(
					[
						'Préménopause : les cycles sont encore présents mais peuvent commencer à changer.',
						'Périménopause : période de transition avec règles irrégulières et symptômes variables.',
						'Post-ménopause : phase après 12 mois sans règles.',
					],
					[
						'Préménopause : règles yi angi am waaye mën nañu tàmbali soppeeku.',
						'Périménopause : waxtu jall bi ak règles yu soppeeku ak symptômes yu bari.',
						'Post-ménopause : xàll wi ginnaaw 12 weer yu amul règles.',
					]
				),
				heading('Solutions possibles', 'Solutions yi mën a am'),
				list(
					[
						'Adapter les vêtements, l’aération et l’hydratation peut aider pour les bouffées de chaleur.',
						'Le sommeil, l’activité physique et la santé intime méritent d’être discutés en consultation.',
						'Certaines femmes bénéficient de traitements hormonaux ou non hormonaux, selon leur histoire médicale.',
					],
					[
						'Soppi col, air bi ak naan ndox mën na dimbali ci bouffées de chaleur.',
						'Nelaw, activité physique ak santé intime war nañu ñu wax ci consultation.',
						'Yenn jigéen mën nañu gën a jariñ ci traitements hormonaux walla yu dul hormonaux, selon seen histoire médicale.',
					]
				),
				...buildCenterSections(article),
			];
		case 9:
			return [
				heading('Quand demander un bilan', 'Kañ nga wara laaj bilan'),
				list(
					[
						'Après plusieurs mois d’essais sans grossesse, selon l’âge et le contexte.',
						'Plus tôt si les cycles sont très irréguliers, s’il y a une douleur importante, une chirurgie passée ou une infection connue.',
						'Le bilan se fait idéalement en couple quand cela est possible.',
					],
					[
						'Ginnaaw ay weer yu bari te gàtt amul, selon at ak xaalis bi.',
						'Lu gën a gaaw su cycles yi bari soppeeku, su mettit bi tar, su amoon opération walla infection bu ñu xam.',
						'Bilan bi gën na def ko ci couple bi su mënée am.',
					]
				),
				...buildCenterSections(article),
			];
		case 10:
			return [
				heading('Contraception, grossesse et maladie chronique', 'Contraception, gàtt ak maladie chronique'),
				list(
					[
						'Le choix contraceptif dépend parfois du traitement en cours et du risque cardiovasculaire.',
						'Un projet de grossesse se prépare idéalement avant la conception pour ajuster les médicaments si besoin.',
						'Les rendez-vous réguliers réduisent souvent les complications évitables.',
					],
					[
						'Tànnu contraception bi mën naa aju ci traitement bi ngay jëfandikoo ak risque cardiovasculaire.',
						'Projet gàtt bi gën naa waajal ko bala conception ngir soppi yenn garab su am soxla.',
						'Rendez-vous yu siiw lu bari dañuy wàññi complications yu mën a ñëw te ñu mën a jiitu.',
					]
				),
				...buildCenterSections(article),
			];
		case 11:
			return [
				heading('Qui peut bénéficier du dépistage ?', 'Kan mën a jariñ ci dépistage bi ?'),
				text(
					'La réponse dépend de l’âge, des recommandations locales et des antécédents. Un centre ou une sage-femme peut te dire quand commencer et à quelle fréquence.',
					'Li nga wara def mi ngi aju ci at, recommandations bërab bi ak antécédents yi. Centre walla sage-femme mën na la wax kañ nga wara tàmbali ak ni ñu koy faral.'
				),
				...buildCenterSections(article),
			];
		case 12:
			return [
				heading('Quand faire contrôler un changement', 'Kañ nga wara xoolal soppi bi'),
				list(
					[
						'Si une boule persiste après les règles.',
						'Si un changement apparaît d’un seul côté.',
						'Si la peau, le mamelon ou la forme du sein changent clairement.',
					],
					[
						'Su boule bi yàggee ginnaaw règles yi.',
						'Su soppi bi feeñee ci benn wetu rekk.',
						'Su der, mamelon walla melokaanu ween wi soppeekoo bu leer.',
					]
				),
				...buildCenterSections(article),
			];
		case 13:
			return [
				heading('Pourquoi consulter tôt', 'Lu tax consultation bu gaaw am solo'),
				text(
					'Les symptômes de ces cancers peuvent sembler banals. Un avis précoce peut aider à écarter un problème grave ou à commencer une prise en charge plus vite.',
					'Symptômes yi mën nañu mel ni lu yomb. Avis bu gaaw mën na dimbali ñu dindi xel ci lu tar walla tàmbali topptoo bu gaaw.'
				),
				...buildCenterSections(article),
			];
		case 14:
			return [
				heading('Questions utiles à poser', 'Laaj yu am solo'),
				list(
					[
						'Quelle méthode ou quel soin est compatible avec ma situation de santé ?',
						'Comment parler de ce sujet dans mon couple ou ma famille ?',
						'Vers qui me tourner si je veux un avis médical et un cadre respectueux de ma foi ?',
					],
					[
						'Ban méthode walla ban soin moo méngoo ak sama xaalis wér ?',
						'Naka laa man a wax mbir mii ci sama couple walla sama njaboot ?',
						'Kan laa wara jëm ci moom su bëggée avis médical ak bërab bu respect sama ngëm ?',
					]
				),
				...buildCenterSections(article),
			];
		case 15:
			return [
				heading('Avancer avec discernement', 'Dem ak xalaat bu sell'),
				text(
					'Quand les avis de l’entourage sont différents, il peut être utile de s’appuyer sur une information médicale claire et sur un dialogue apaisé.',
					'Bu avis yu nekk ci sa wet differ, mën na jariñ nga wéeru ci xibaarkat médical bu leer ak waxtaan bu dal.'
				),
				...buildCenterSections(article),
			];
		case 16:
			return [
				heading('Tes droits en pratique', 'Sa droits ci jëf'),
				list(
					[
						'Poser des questions et demander des explications simples.',
						'Recevoir des soins sans violence ni humiliation.',
						'Choisir librement une méthode ou accepter ou refuser un examen après explication.',
						'Demander la confidentialité sur les informations partagées.',
					],
					[
						'Laaj ak laaj ay leeral yu yomb.',
						'Am soins yu amul fitna walla toroxte.',
						'Tànnal librement méthode walla nangoo walla bañ examen bu ñu ko la leeral.',
						'Laaj sutura ci xibaarkat yi nga sédd.',
					]
				),
				...buildCenterSections(article),
			];
		default:
			return buildCenterSections(article);
	}
}

function getUrgencyByCategory(category: string): UrgencyLevel {
	// Map categories to urgency levels
	const urgencyMap: Record<string, UrgencyLevel> = {
		'Urgence': 'urgence',
		'Symptômes graves': 'prioritaire',
		'Infections': 'prioritaire',
		'Douleurs': 'consultation',
		'Contraception': 'prevention',
		'Cycle': 'information',
		'Santé': 'prevention',
		'Bien-être': 'information',
		'Éducation': 'information',
	};
	
	// Check for matches (case-insensitive partial match)
	for (const [key, level] of Object.entries(urgencyMap)) {
		if (category.toLowerCase().includes(key.toLowerCase())) {
			return level;
		}
	}
	
	return 'information';
}

function enrichArticle(article: Article): Article {
	const extraSections = buildArticleExtras(article);
	const extraReadTime = Math.max(2, Math.ceil(extraSections.length / 2));

	return {
		...article,
		readTime: `${parseInt(article.readTime, 10) + extraReadTime} min`,
		content: [...article.content, ...extraSections],
		verified: true,
		urgencyLevel: getUrgencyByCategory(article.category),
	};
}

export const ARTICLES: Article[] = BASE_ARTICLES.map(enrichArticle);
