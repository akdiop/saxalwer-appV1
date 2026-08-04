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
		readTime: '19 min',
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
				fr: "La contraception permet de choisir le moment d'avoir des enfants, de protéger sa santé et de vivre sa sexualité sereinement, sans peur constante d'une grossesse non désirée. C'est un droit fondamental pour toute femme, quel que soit son âge ou sa situation matrimoniale. Choisir sa méthode est une décision personnelle : ce qui convient à une amie ne te conviendra pas forcément, et il est normal de tester puis de changer de méthode si nécessaire.",
				wo: "Contraception bi dafay may sa bopp tànnal temps bi nga bëgg am doom, saxal sa yaram te dund sa sexualité ci jàmm, te bañ a ragal gàtt bu ñu bëgguñu. Droit bu njëkk la ci yëpp jigéen, doonte at yaan walla sa situation matrimoniale. Tànnal sa méthode mooy décision bu sa bopp : li dëppóo ak sa xarit du forcément dëppóo ak yaw, te normal la nga seetlu te soppi méthode su ko soxlaa.",
			},
			{
				type: 'heading',
				fr: 'Les méthodes hormonales',
				wo: 'Méthodes hormonales yi',
			},
			{
				type: 'heading',
				fr: '1. La pilule contraceptive',
				wo: '1. Pilule bi',
			},
			{
				type: 'text',
				fr: "À prendre chaque jour à heure fixe, la pilule est efficace à plus de 99 % si elle est bien utilisée (environ 91 % en usage courant, car les oublis sont fréquents). Elle régularise souvent le cycle et peut réduire les douleurs de règles. Effets secondaires possibles : nausées légères, sensibilité des seins ou petits saignements les premiers mois — ils disparaissent généralement après 2-3 cycles d'adaptation. Elle est disponible gratuitement ou à faible coût dans les centres de santé.",
				wo: "À jël bés bu nekk ci same heure, pilule bi efficace na 99% su ko jëfandikoo bu baax (ci 91% ci jëfandikoo bu bés bu nekk, ndax fàtte dafa bari). Dafay souvent régulariser cycle bi te wàññi mettit règles yi. Effets secondaires yu mën am : xel du dal bu woyof, sein yu yëgël walla deret bu ndaw ci njëkk weer yi — dañuy jeex ginnaaw 2-3 cycles bu adaptation. Am na ci gratuit walla coûts yu ndaw ci centres de santé.",
			},
			{
				type: 'heading',
				fr: "2. L'implant contraceptif",
				wo: "2. Implant bi",
			},
			{
				type: 'text',
				fr: "Petit bâtonnet flexible inséré sous la peau du bras par un·e professionnel·le, en quelques minutes seulement. Il dure 3 à 5 ans selon le modèle, est très efficace (plus de 99 %) et discret — personne ne le voit ni ne le sent au toucher léger. Il peut provoquer des règles irrégulières, plus légères ou absentes chez certaines femmes, ce qui n'est pas dangereux mais peut surprendre au début. Le retrait, tout comme la pose, se fait facilement en consultation.",
				wo: "Bâtonnet bu ndaw te flexible, ñu koy indi ci suf loxo bi ak benn professionnel, ci ay simili rekk. Dafay dëkk 3 ba 5 at ci lu dëppóo ak modèle bi, dafa efficace lool (ëpp 99%) te sutura — kenn du ko gis walla yëg ko su tàbb tuuti. Mën na indi règles yu dul sax, yu gën a woyof walla yu amul ci yenn jigéen, loolu du jamp waaye mën na jaaxal ci njëkk. Génne bi, ni ni indi bi, dafa yomb ci consultation.",
			},
			{
				type: 'heading',
				fr: '3. Le stérilet (DIU)',
				wo: '3. Stérilet (DIU)',
			},
			{
				type: 'text',
				fr: "Placé dans l'utérus par un·e professionnel·le, le stérilet existe en version hormonale (dure 3-5 ans) ou au cuivre, sans hormones (dure 5-10 ans). Très fiable (plus de 99 %), il convient aussi bien aux femmes qui ont déjà eu des enfants qu'à celles qui n'en ont pas encore, contrairement à une idée reçue répandue. Le stérilet au cuivre peut augmenter légèrement le flux des règles ; le stérilet hormonal a tendance à les réduire, voire à les faire disparaître.",
				wo: "Ñu koy dugal ci utérus bi ak benn professionnel, stérilet am na version hormonal (dëkk 3-5 at) walla cuivre, bu amul hormones (dëkk 5-10 at). Dafa fiable lool (ëpp 99%), dafay dëppóo ak jigéen yu am doom yi ak yu amuñu ko, ci lu wuute ak njuumte bu siiw. Stérilet cuivre mën na yokku tuuti deret règles, stérilet hormonal dafay wàññi ko, mën ba ñàkk.",
			},
			{
				type: 'heading',
				fr: '4. Injection contraceptive',
				wo: '4. Injection bi',
			},
			{
				type: 'text',
				fr: "Une piqûre tous les 3 mois, réalisée dans un centre de santé. Efficace et pratique pour celles qui ne veulent pas y penser au quotidien, mais le retour de la fertilité après l'arrêt peut être un peu plus long (parfois plusieurs mois) qu'avec d'autres méthodes — à prendre en compte si un désir de grossesse est prévu à court terme.",
				wo: "Piqûre bu ñuy def ci 3 weer, ci benn centre de santé. Efficace te pratique ngir ñu bëgguñu xalaat ko bés bu nekk, waaye dellusi bu fertilité ginnaaw taxaw bi mën na yàgg tuuti (yenn yoon ay weer) ci lu wuute ak yeneen méthodes — xalaat ko su nga bëgg am doom ci diir bu gàtt.",
			},
			{
				type: 'heading',
				fr: 'Les méthodes barrières et naturelles',
				wo: 'Méthodes barrières ak naturelles yi',
			},
			{
				type: 'heading',
				fr: '5. Le préservatif (masculin et féminin)',
				wo: '5. Préservatif bi (bu góor ak bu jigéen)',
			},
			{
				type: 'text',
				fr: "C'est la seule méthode qui protège aussi contre les infections sexuellement transmissibles (IST), y compris le VIH — c'est pourquoi il reste recommandé même en complément d'une autre méthode contraceptive. Disponible partout (pharmacies, boutiques, centres de santé) et peu coûteux, il demande une utilisation correcte à chaque rapport pour être pleinement efficace (environ 98 % en utilisation parfaite, 85 % en usage courant).",
				wo: "Mooy récku méthode bu jafe itam ak IST yi, boole ci VIH — looloo tax ñu digal ko doonte ngay jëfandikoo beneen méthode contraceptive. Am na ci bépp (pharmacies, boutiques, centres de santé) te du jafe fay, waaye laaj nga ko jëfandikoo bu baax ci jëfu sexuel bu nekk ngir am pleine efficacité (ci 98% su ko jëfandikoo bu mat, 85% ci jëfandikoo bu bés bu nekk).",
			},
			{
				type: 'heading',
				fr: '6. Les méthodes naturelles (calendrier, symptothermie)',
				wo: '6. Méthodes naturelles yi (calendrier, symptothermie)',
			},
			{
				type: 'text',
				fr: "Ces méthodes reposent sur le suivi du cycle (température, glaire cervicale, calendrier) pour identifier les jours fertiles à éviter. Elles demandent une bonne connaissance de son cycle, de la rigueur, et sont moins fiables en usage courant (autour de 75-88 % selon la méthode) que les méthodes hormonales ou le DIU — elles ne conviennent pas à toutes les situations, notamment en cas de cycles irréguliers.",
				wo: "Méthodes yii dañuy aju ci wottu cycle bi (température, glaire cervicale, calendrier) ngir xam bés yu fertile yi war a moytu. Dañuy laaj xam bu baax sa cycle, rigueur, te du fiable lool ci jëfandikoo bu bés bu nekk (ci 75-88% ci lu dëppóo ak méthode bi) ni méthodes hormonales walla DIU — duñu dëppóo ak lépp situation, rawatina su sa cycles dul sax.",
			},
			{
				type: 'heading',
				fr: 'Astuces pratiques pour bien choisir',
				wo: 'Njariñ ngir gën a tànn',
			},
			{
				type: 'list',
				itemsFr: [
					'Réfléchis à ton rythme de vie : une pilule quotidienne demande de la discipline, un implant ou un DIU conviennent mieux si tu préfères « oublier » ta contraception',
					'Parle ouvertement des effets secondaires possibles avec le/la professionnel·le : chaque corps réagit différemment',
					'Si tu allaites, certaines méthodes (progestatifs seuls) sont recommandées plutôt que d\'autres — demande conseil',
					'Garde toujours des préservatifs disponibles, même avec une autre méthode, pour te protéger des IST',
					'N\'aie pas peur de changer de méthode si celle en cours ne te convient pas — ce n\'est jamais un échec personnel',
				],
				itemsWo: [
					'Xalaat sa rythme bu dund : pilule bu bés bu nekk dafay laaj discipline, implant walla DIU dañuy gën a dëppóo su bëggee « fàtte » sa contraception',
					'Wax ak professionnel bi ci effets secondaires yu mën am : yaram bu nekk dafay réagir ci lu wuute',
					'Su nga allaiter, yenn méthodes (progestatifs rekk) lañu digal ci lu weesu yeneen — laaj conseil',
					'Denc toujours préservatifs, doonte ngay jëfandikoo beneen méthode, ngir moytu IST',
					'Bul ragal soppi méthode su bi nga jëfandikoo dëppóowul ak yaw — du échec bu sa bopp mukk',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Njuumte : dëgg walla fen ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « La pilule ou l'implant rendent infertile sur le long terme. » ✅ Réalité : la fertilité revient normalement dès l'arrêt de la méthode (parfois avec un léger délai pour l'injection).\n\n❌ Mythe : « Le DIU ne convient qu'aux femmes qui ont déjà accouché. » ✅ Réalité : il peut être proposé à toute femme, y compris sans enfant, après avis médical.\n\n❌ Mythe : « On peut arrêter la contraception dès qu'on a des rapports rares. » ✅ Réalité : une seule fois suffit pour tomber enceinte ; seule une méthode utilisée correctement et en continu protège efficacement.\n\n❌ Mythe : « La contraception, c'est uniquement l'affaire des femmes. » ✅ Réalité : le préservatif masculin et, à terme, la vasectomie sont des options pour l'homme — la contraception se décide idéalement en couple.",
				wo: "❌ Njuumte : « Pilule walla implant dañuy tax nga infertile ci diir bu yàgg. » ✅ Dëgg : fertilité dafay dellusi normal ndeem taxaw nga jëfandikoo méthode bi (yenn yoon ak retard bu ndaw ngir injection).\n\n❌ Njuumte : « DIU dafay dëppóo rekk ak jigéen yu am doom lañu. » ✅ Dëgg : mën nañu ko digal ci yëpp jigéen, boole ci ñu amul doom, ginnaaw avis médical.\n\n❌ Njuumte : « Mën nga taxaw contraception su fekkee jëfu sexuel du bari. » ✅ Dëgg : benn yoon rekk doy na ngir am gàtt ; méthode bu ñu jëfandikoo bu baax te sax rekk moo mën a saxal.\n\n❌ Njuumte : « Contraception mooy rekk jafe-jafe bu jigéen. » ✅ Dëgg : préservatif góor ak, ci lu yàgg, vasectomie mooy options ngir góor gi — contraception war na ñu ko digale ci ñaar.",
			},
			{
				type: 'heading',
				fr: 'Où se rendre et qui consulter',
				wo: 'Foofu dem ak kan nga wara laaj',
			},
			{
				type: 'list',
				itemsFr: [
					'Centres de Planning Familial (gratuit ou très peu cher, conseil personnalisé)',
					'Centres de Santé de quartier',
					'Hôpitaux régionaux et maternités',
					'Pharmacies (pour pilule et préservatifs, sans ordonnance pour les préservatifs)',
				],
				itemsWo: [
					'Centres de Planning Familial (gratuit walla coûts yu ndaw, conseil bu personnalisé)',
					'Centres de Santé ci quartier',
					'Hôpitaux régionaux ak maternités',
					'Pharmacies (ngir pilule ak préservatifs, amul ordonnance ngir préservatifs)',
				],
			},
			{
				type: 'tip',
				fr: "Conseil : parles-en avec une professionnelle de santé pour trouver la méthode la plus adaptée à ta situation, ton corps et tes besoins. Une bonne consultation prend le temps d'écouter tes questions, pas seulement de prescrire.",
				wo: "Conseil : wax ak professionnelle de santé ngir gis méthode bu am solo ak sa situation, sa yaram ak sa besoins. Consultation bu baax dafay jël jamono ngir dégluko say laaj, du rekk prescrire.",
			},
			{
				type: 'warning',
				fr: "La contraception (hors préservatif) n'empêche PAS les IST. Pour une protection complète, combine préservatif + autre méthode si tu n'es pas en couple stable et mutuellement testé.",
				wo: "Contraception bi (bu amul préservatif) jiitu du IST yi. Ngir protection bu mat, rafetal préservatif + beneen méthode su nekkoo ci couple bu sax te ñu ñaar test.",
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
		readTime: '18 min',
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
				fr: "La grossesse est une période de transformation profonde, physique et émotionnelle. Ton corps travaille chaque jour, souvent en silence, pour créer la vie. Il est normal de ressentir à la fois de la joie, de la fatigue, de l'excitation et parfois de l'inquiétude — tout cela fait partie du voyage, et tu n'as pas à le vivre parfaitement. Cet article rassemble tout ce qu'il faut savoir : alimentation, suivi médical, petits maux du quotidien, idées reçues à écarter et lieux où trouver de l'aide au Sénégal.",
				wo: "Gàtt bi mooy waxtu bu am coppite bu xóot, ci yaram ak ci xel. Sa yaram dafay liggéey bés bu nekk, ci ndëndal, ngir sos dund. Loolu du njuumte su nga yëgee bég, tàyyeel, contentement walla jaaxle — lépp loolu bokk na ci yoon wi, te warulóo ko dund ci lu mat. Xët bii dafa dajale lu la war a xam : lekk, suivi médical, jangoro yu ndaw yu bés bu nekk, njuumte yu war a fóogu ak bérab yu mën a dimbali ci Senegaal.",
			},
			{
				type: 'heading',
				fr: 'Comprendre les trois trimestres',
				wo: 'Xam ñetti trimestre yi',
			},
			{
				type: 'text',
				fr: "Le premier trimestre (semaines 1 à 13) est celui de la formation : le cœur du bébé commence à battre, ses organes se mettent en place. C'est souvent la période des nausées, de la fatigue intense et parfois de l'anxiété — le corps produit énormément d'hormones en peu de temps. Le deuxième trimestre (semaines 14 à 27) est en général le plus confortable : l'énergie revient, le ventre s'arrondit, et tu sens les premiers mouvements du bébé, souvent décrits comme des petits papillons. Le troisième trimestre (semaines 28 à l'accouchement) demande plus de repos : le bébé grossit vite, le corps se prépare à l'accouchement, et les consultations se rapprochent. Chaque trimestre a son propre rythme — le tien peut différer légèrement de celui d'une autre femme, et c'est tout à fait normal.",
				wo: "Njëkk trimestre bi (semaine 1 ba 13) mooy waxtu bu sos: xolu doom bi dafa tàmbali dogu, xeetu yaram yi dañuy sos. Ci lu bari mooy waxtu bu xel du dal, tàyyeel bu bari ak yenn yoon jaaxle — yaram bi dafay sos hormones yu bari ci diir bu gàtt. Ñaareelu trimestre bi (semaine 14 ba 27) mooy bu gën a neex : doole dafay dellusi, biir bi dafay yokku, te dangay yëg jëkk yëngu-yëngu yu doom bi, ñu koy wax ni ay xel yu néew. Ñetteelu trimestre bi (semaine 28 ba wasin bi) dafa laaj noflaay bu gën a bari : doom bi dafay yokku bu gaaw, yaram bi dafay waajal ci sori, te consultations yi dañuy gën a jege. Trimestre bu nekk am na sa aw yoon — sa boppu mën na wuute tuuti ak beneen jigéen, te loolu normal la.",
			},
			{
				type: 'heading',
				fr: 'Alimentation pendant la grossesse',
				wo: 'Lekk ci temps bi nga gàtt',
			},
			{
				type: 'text',
				fr: "Manger pour deux ne veut pas dire manger deux fois plus, mais manger un peu plus et surtout mieux. Privilégie des repas variés, riches en fer (pour éviter l'anémie, très fréquente pendant la grossesse), en calcium (pour les os de bébé) et en acide folique (pour son système nerveux). Bois beaucoup d'eau — au moins 1,5 litre par jour — et limite le café et le thé très fort, qui peuvent réduire l'absorption du fer. Aliments traditionnels bénéfiques :",
				wo: "Lekk ngir ñaar du tekki lekk ñaar yoon ëpp, waaye lekk tuuti ëpp te gën a baax. Jël ay lekk yu wuute, yu am fer (ngir moytu anémie, bu bari ci gàtt gi), calcium (ngir yax doom bi) ak acide folique (ngir système nerveux bi). Naan ndox bu bari — la ko wóor 1,5 litre ci bés — te wàññi kafe ak ataaya bu tàng, ndax dañuy wàññi absorption bu fer bi. Lekk bi traditional bu baax :",
			},
			{
				type: 'list',
				itemsFr: [
					'Mafé (arachides pour protéines et fer)',
					'Poisson braisé (oméga-3 pour le cerveau de bébé)',
					'Thiéboudienne (riz et légumes complets)',
					'Lait caillé (calcium et probiotiques)',
					'Feuilles de bissap, manioc (fer et vitamines)',
					'Mangues, papayes (vitamine C, favorise l\'absorption du fer)',
					'Céréales locales : mil, fonio, maïs (fibres et énergie durable)',
					'Œufs et légumineuses (niébé, arachide) : protéines accessibles et peu coûteuses',
				],
				itemsWo: [
					'Mafé (tigadège pour protéines ak fer)',
					'Jën bu sàcc (oméga-3 pour bop doom bi)',
					'Thiéboudienne (ris ak légumes bu mat)',
					'Lakh sow (calcium ak probiotiques)',
					'Ndambe bissap, manioc (fer ak vitamines)',
					'Mango, papaye (vitamine C, dafay dimbali absorption bu fer bi)',
					'Céréales local : sanyo, fonio, mburu (fibres ak doole bu yàgg)',
					'Nen ak niébé, arachide : protéines yu yomb a am te yomb a fay',
				],
			},
			{
				type: 'heading',
				fr: 'Repos, activité physique et bien-être émotionnel',
				wo: 'Noflaay, jëf yaram ak xel mu dal',
			},
			{
				type: 'text',
				fr: "Le repos n'est pas un luxe pendant la grossesse : c'est une nécessité. Écoute les signaux de fatigue et accorde-toi des siestes si besoin, surtout au premier et au troisième trimestre. Une activité physique douce (marche, natation, étirements) reste bénéfique la plupart du temps, sauf avis contraire de ton soignant — elle aide à mieux dormir, à réduire les douleurs de dos et à préparer le corps à l'accouchement. Sur le plan émotionnel, les sautes d'humeur sont fréquentes à cause des changements hormonaux : parler de ce que tu ressens, à une proche, une sage-femme ou une association de soutien, n'est jamais un signe de faiblesse.",
				wo: "Noflaay du benn confort ci gàtt gi : dafa am solo lool. Dégluko sa tàyyeel te jël nelaw bu gàtt su ko soxlaa, léegi ci njëkk ak ñetteelu trimestre bi. Jëf yaram bu woyof (dox, féey ci ndox, tàggat-yaram) baax na ci lu bari, su fekkéegul sa doktoor jàppul ko lu bon — dafay dimbali nelaw bu baax, wàññi mettit gannaaw gi te waajal yaram bi ci sori. Ci wàllu xel, coppite yaram (humeur) dafa bari ndax hormones yi — wax li nga yëg, ak benn xarit, sage-femme walla association ndimbal, du benn muur.",
			},
			{
				type: 'heading',
				fr: 'Suivi médical essentiel',
				wo: 'Suivi médical bu important',
			},
			{
				type: 'text',
				fr: "Un suivi médical régulier permet de détecter tôt d'éventuelles complications et de rassurer sur la bonne évolution de la grossesse. Voici le rythme recommandé :",
				wo: "Suivi médical bu sax mooy dimbali ngir gis njiit bu jekk complications yu mën a am te dëgëral ci evolution bu baax bu gàtt gi. Nii la rythme bi ñu digal mel :",
			},
			{
				type: 'list',
				itemsFr: [
					'1ère consultation avant 12 semaines (confirme la grossesse, date le terme, bilan sanguin)',
					'Consultations mensuelles jusqu\'à 7 mois',
					'Consultations toutes les 2 semaines après 7 mois, puis chaque semaine en fin de grossesse',
					'Tests de laboratoire : groupe sanguin, HIV, hépatite B, glycémie',
					'Vaccinations : tétanos (selon le calendrier vaccinal)',
					'Échographies (au moins 3 : datation, morphologique vers 22 semaines, croissance en fin de grossesse)',
				],
				itemsWo: [
					'Consultation bu njëkk ci anvan 12 semaines (wóorale gàtt gi, dat bés bu muñ, bilan sanguin)',
					'Consultations bu bésnéew ba 7 mois',
					'Consultations tous les 2 semaines gannaaw 7 mois, ba mujj bés bu nekk ci mujjug gàtt gi',
					'Tests laboratoire : groupe sanguin, HIV, hépatite B, glycémie',
					'Vaccins : tétanos (ci calendrier vaccinal bi)',
					'Échographies (au moins 3 : dat bi, morphologique ci 22 semaine, croissance ci mujj gàtt gi)',
				],
			},
			{
				type: 'text',
				fr: "Chaque consultation est aussi l'occasion de poser tes questions, même celles qui te semblent « bêtes » — aucune question ne l'est vraiment quand il s'agit de ta santé et de celle de ton bébé. N'hésite pas à noter tes questions à l'avance sur ton téléphone ou un carnet pour ne rien oublier sur le moment.",
				wo: "Consultation bu nekk mooy itam waxtu ngir laaj say laaj, hay yi nga xalaat ne bon nañu — amul benn laaj bu bon bu dëppóo ak sa wér-gu-yaram ak wu doom bi. Bindal say laaj balaa nga dem, ci sa téléphone walla ci benn carnet, ngir bañ a fàtte dara.",
			},
			{
				type: 'heading',
				fr: 'Astuces pratiques au quotidien',
				wo: 'Njariñ yu bés bu nekk',
			},
			{
				type: 'list',
				itemsFr: [
					'Contre les nausées : le kinkeliba en infusion ou le gingembre frais (en tisane ou râpé dans un plat) aident beaucoup de femmes',
					'Mange en petites quantités mais plus souvent, surtout le matin, pour éviter l\'estomac vide',
					'Pour les jambes lourdes : surélève tes pieds le soir et évite de rester debout trop longtemps',
					'Pour dormir : allonge-toi sur le côté gauche à partir du 2e trimestre, un coussin entre les genoux aide le confort',
					'Porte des vêtements amples et des chaussures confortables, surtout en fin de grossesse',
					'Prépare un petit sac avec tes documents importants (carnet de grossesse, pièce d\'identité) dès le 7e mois',
				],
				itemsWo: [
					'Ngir wayé nausées : kinkeliba ci infusion walla gingembre bu bees (ci tisane walla ci ndar ci ceeb) dafay dimbali ñu bari',
					'Lekk tuuti waaye ëpp yoon, léegi ci suba, ngir moytu biir bu neen',
					'Ngir tank yu diis : yékkati sa tank ci guddi te moytu taxaw lu yàgg',
					'Ngir nelaw : làng ci càmm gauche gannaaw ñaareelu trimestre bi, benn oreiller ci diggante genou yi dafay dimbali confort bi',
					'Sol yère yu yaatu ak dàll yu neex, léegi ci mujjug gàtt gi',
					'Waajal benn sac bu ndaw ak say papier yu am solo (carnet gàtt, pièce identité) li dale ci 7e mois',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Njuumte : dëgg walla fen ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Il faut manger deux fois plus pendant la grossesse. » ✅ Réalité : les besoins caloriques n'augmentent que légèrement (environ 300 kcal/jour de plus au 2e et 3e trimestre) — c'est surtout la qualité de l'alimentation qui compte.\n\n❌ Mythe : « Lever les bras au-dessus de la tête étrangle le bébé avec le cordon. » ✅ Réalité : ce geste n'a aucun lien scientifique avec la position du cordon ombilical, tu peux te coiffer et t'étirer sans crainte.\n\n❌ Mythe : « La forme du ventre indique le sexe du bébé. » ✅ Réalité : la forme dépend de la morphologie de la mère et de la position du bébé, pas de son sexe — seule une échographie peut le confirmer.\n\n❌ Mythe : « Les rapports sexuels sont dangereux pendant toute la grossesse. » ✅ Réalité : sauf avis médical contraire (grossesse à risque, placenta bas...), les rapports sont sans danger pour le bébé.",
				wo: "❌ Njuumte : « Dangay lekk ñaar yoon ëpp ci gàtt gi. » ✅ Dëgg : soxla calorie yi duñu yokku lu bari (ci 300 kcal ci bés ci ñaareelu ak ñetteelu trimestre) — qualité bu lekk bi mooy am solo lool.\n\n❌ Njuumte : « Yékkati loxo ci kaw bopp dafay lëkkale cordon bi ci baat doom bi. » ✅ Dëgg : jëf bii amul lëkkalekaay ak position bu cordon ombilical bi, mën nga defar sa kawar te yékkati sa yaram te amul kersa.\n\n❌ Njuumte : « Forme bu biir bi dafay wone sexe bu doom bi. » ✅ Dëgg : forme bi dafa aju ci morphologie bu yaay ji ak position bu doom bi, du sexe bi — échographie rekk mën na ko wóorale.\n\n❌ Njuumte : « Jëfu sexuel dafa jamp ci lépp gàtt gi. » ✅ Dëgg : su doktoor bi waxul lu ko wuutu (gàtt bu risque, placenta bu suuf...), jëfu sexuel amul jamp ci doom bi.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Kañ nga wara dem ak kan nga wara laaj',
			},
			{
				type: 'text',
				fr: "Une sage-femme assure le suivi de la plupart des grossesses sans complication et reste la première personne à contacter pour tes questions du quotidien. Un·e gynécologue-obstétricien·ne intervient en cas de grossesse à risque (diabète gestationnel, hypertension, grossesse multiple...) ou pour l'accouchement si une césarienne est envisagée. Pour trouver un centre de santé ou une maternité proche de toi, utilise la carte des centres de santé disponible dans l'application ; pour identifier un·e professionnel·le, le répertoire médecins recense sage-femmes, gynécologues et pédiatres par zone. En cas de doute urgent, n'attends jamais ta prochaine consultation prévue.",
				wo: "Sage-femme mooy topp li bari ci gàtt yi amul complications te mooy kenn ku nga wara laaj say laaj bu bés bu nekk. Gynécologue-obstétricien dafay dugg su gàtt gi amee risque (diabète gestationnel, tension bu kawe, gàtt bu bari doom...) walla ngir wasin bi su césarienne war a am. Ngir gis benn centre santé walla maternité bu jege, jëfandikoo carte bu centres santé yi nekk ci application bi ; ngir gis benn professionnel, répertoire médecins bi dafa lim sage-femmes, gynécologues ak pédiatres ci zone yi. Su am doute bu gaaw, bul xaar sa consultation bu ëllëg.",
			},
			{
				type: 'warning',
				fr: "Signes d'alerte — consulte immédiatement une structure de santé :\n• Saignements vaginaux\n• Maux de tête violents et persistants\n• Vision floue ou taches devant les yeux\n• Douleurs abdominales intenses\n• Fièvre élevée\n• Perte de liquide (eau)\n• Diminution nette des mouvements du bébé\n• Gonflement soudain du visage, des mains ou des pieds",
				wo: "Signes d'alerte — dem leegi leegi ci benn structure santé :\n• Saignements vaginaux\n• Tëj bu rafet lool te bu sax\n• Vision floue walla tache ci kanam bët\n• Douleurs abdominales bu rafet\n• Fièvre bu gëna bees\n• Perte de liquide (ndox)\n• Wàññi bu leer ci yëngu-yëngu bu doom bi\n• Yokkute bu gaaw ci kanam, loxo walla tank",
			},
			{
				type: 'tip',
				fr: "Astuce locale : le kinkeliba en infusion aide à réduire les nausées matinales, tout comme le gingembre frais râpé dans une tisane. Une grossesse ne se vit pas seule — entoure-toi, accepte l'aide qu'on te propose, et souviens-toi que chaque étape franchie, même les plus difficiles, te rapproche de la rencontre avec ton bébé.",
				wo: "Astuce local : kinkeliba ci infusion dafay dimbali wayé nausées bi, itam gingembre bu bees ci tisane. Gàtt gi duñu ko dund sa bopp rekk — bokk ak ñi la wër, nangu ndimbal googu ñuy jox la, te fàttalikoo ne etap bu nekk nga jaar, hay yu jafe itam, dafay la gëna jegeel sa doom bi.",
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
		readTime: '16 min',
		author: 'Dr. Mariama Sow, Spécialiste fertilité',
		authorWo: 'Dr. Mariama Sow, Spécialiste fertilité',
		rating: 4.7,
		readers: 1892,
		featured: true,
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
				fr: "Vouloir tomber enceinte est un moment particulier, souvent mêlé d'espoir, d'impatience et parfois d'incertitude. Comprendre comment fonctionne ta fertilité est le premier pas pour avancer avec plus de sérénité. Un cycle dure en moyenne 28 jours, mais il peut varier de 21 à 35 jours sans que ce soit anormal. Connaître ton cycle t'aide à mieux repérer ta fenêtre de fertilité et à comprendre les signes que ton corps t'envoie chaque mois.",
				wo: "Bëgg am doom mooy waxtu bu am solo, ci lu bari dafa bokk ak yaakaar, ndamu ak yenn yoon jaaxle. Xam ni sa fertilité di dox mooy njëkk tàllima ngir dox ak xel mu dal. Cycle bi dafa mën a tollu 28 fan ci moyenne, waaye mën na soppeeku diggante 21 ak 35 fan te du njuumte. Xam sa cycle dafa la dimbali nga gën a xam sa fenêtre de fertilité ak signes yi sa yaram di la jox weer bu nekk.",
			},
			{
				type: 'heading',
				fr: 'La fenêtre de fertilité',
				wo: 'Fenêtre de fertilité bi',
			},
			{
				type: 'text',
				fr: "Tu es fertile environ 5 jours avant l'ovulation et le jour de l'ovulation elle-même — soit une fenêtre d'environ 6 jours par cycle. Cela s'explique par la durée de vie des spermatozoïdes (jusqu'à 5 jours dans les voies génitales) et celle de l'ovule (12 à 24 heures après sa libération). L'ovulation survient généralement 14 jours avant les prochaines règles, mais cela peut varier d'une femme à l'autre et d'un cycle à l'autre, surtout si tes cycles sont irréguliers. Avoir des rapports réguliers (tous les 2 à 3 jours) sur l'ensemble du cycle, sans se focaliser uniquement sur le « jour J », augmente les chances de conception tout en réduisant la pression psychologique.",
				wo: "Danga mën a am doom lu mat 5 fan balaa ovulation ak bésu ovulation bi. Loolu dafa aju ci diirub dund bu spermatozoïdes yi (ba 5 fan ci biir yaram bi) ak bu ovule bi (12 ba 24 waxtu ginnaaw mu génn). Ovulation bi dafa faral di am lu mat 14 fan balaa règles yu bees yi, waaye mën na soppeeku ci jigéen bu nekk ak ci cycle bu nekk, rawatina su sa cycles dul sax. Am jëfu sexuel bu sax (ci 2 ba 3 fan) ci mbooleem cycle bi, te bañ a xool rekk « bés bi », dafay yokku chances yu conception te wàññi tension bu xel.",
			},
			{
				type: 'heading',
				fr: "Signes d'ovulation à repérer",
				wo: 'Signes ovulation yu war a xam',
			},
			{
				type: 'list',
				itemsFr: [
					'Glaire cervicale claire, élastique et abondante, comme du blanc d\'œuf cru',
					'Légère hausse de la température corporelle au réveil (0,3 à 0,5°C)',
					'Augmentation de la libido',
					"Douleur légère et brève d'un côté du bas-ventre (« mittelschmerz »)",
					'Léger spotting, plus rare',
					'Seins parfois plus sensibles',
				],
				itemsWo: [
					'Glaire cervicale bu leer, buy yoor te bari, ni blanc d\'œuf bu bees',
					'Yaram bi gën a tàng tuuti ci njël (0,3 ba 0,5°C)',
					'Libido bi yokku',
					'Mettit bu ndaw te gàtt ci benn wetu biir bi',
					'Spotting bu ndaw, lu weesu',
					'Sein yi mën a gën a yëgël',
				],
			},
			{
				type: 'heading',
				fr: 'Astuces pour optimiser ses chances',
				wo: 'Njariñ ngir yokku sa chances',
			},
			{
				type: 'list',
				itemsFr: [
					'Note chaque jour la qualité de ta glaire cervicale — c\'est souvent le signe le plus fiable, même sans technologie',
					'Une alimentation équilibrée (fer, acide folique, oméga-3) et un poids stable favorisent l\'équilibre hormonal',
					'Limite le tabac et l\'alcool : ils réduisent la fertilité chez les deux partenaires',
					'Gère ton stress : la méditation, la marche ou toute activité apaisante peut aider, le stress chronique perturbant l\'ovulation',
					'Prends de l\'acide folique dès le désir de grossesse (avant la conception si possible) pour réduire les risques de malformation',
					'Implique ton partenaire : la fertilité masculine compte pour environ la moitié des cas de difficulté à concevoir',
				],
				itemsWo: [
					'Bindal bés bu nekk ni glaire cervicale bi mel — mooy signe bi gën a wóor, doonte amul technologie',
					'Lekk bu dëppóo (fer, acide folique, oméga-3) ak tolluwaay bu sax dafay dimbali équilibre hormonal',
					'Wàññi tabac ak alcool : dañuy wàññi fertilité ci ñaari doom yi',
					'Toppatoo sa stress : méditation, dox walla jëf buy dal xel mën na dimbali, ndax stress buy sax dafay yàq ovulation',
					'Jël acide folique li dale ci bëgg gàtt (balaa conception su mënée) ngir wàññi risque malformation',
					'Boole sa jëkker/sa partenaire ci jaar-jaar bi : fertilité góor mooy tollu ci génn-wàll ci jafe-jafe yu conception',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Njuumte : dëgg walla fen ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Si ça ne marche pas au bout d'un mois ou deux, c'est qu'il y a un problème. » ✅ Réalité : à 30 ans, il faut en moyenne 4 à 6 mois d'essais réguliers pour concevoir ; on ne parle d'infertilité qu'après 12 mois sans succès (6 mois après 35 ans).\n\n❌ Mythe : « Rester allongée après un rapport augmente les chances. » ✅ Réalité : aucune étude ne confirme cet effet, même si cela ne fait pas de mal de se reposer un peu.\n\n❌ Mythe : « La fertilité ne dépend que de la femme. » ✅ Réalité : dans environ 40 % des cas de difficulté à concevoir, un facteur masculin est identifié — un bilan des deux partenaires est toujours recommandé.\n\n❌ Mythe : « On peut calculer son ovulation au jour près facilement. » ✅ Réalité : même avec un cycle régulier, l'ovulation peut varier de quelques jours d'un mois à l'autre — d'où l'intérêt de repérer plusieurs signes plutôt qu'un seul calcul.",
				wo: "❌ Njuumte : « Su mëndul ci benn walla ñaari weer, dafa am jafe-jafe. » ✅ Dëgg : ci 30 at, dafa laaj ci moyenne 4 ba 6 weer bu jëf sax ngir am doom ; ñu wax na infertilité rekk ginnaaw 12 weer bu amul njeexital (6 weer ginnaaw 35 at).\n\n❌ Njuumte : « Làng ginnaaw rapport dafay yokku chances yi. » ✅ Dëgg : amul étude bu wóorale effet bii, doonte du lor nga noflaay tuuti.\n\n❌ Njuumte : « Fertilité aju rekk ci jigéen ji. » ✅ Dëgg : ci 40% ci jafe-jafe yu conception, facteur góor am na — bilan bu ñaari doom yi war na am ci lu ne waxtu.\n\n❌ Njuumte : « Mën nga xayma sa ovulation ci bés bu wóor. » ✅ Dëgg : doonte sa cycle dafa sax, ovulation bi mën na soppeeku ay fan ci weer bu nekk — looloo tax war nga xool bari signes, du benn calcul rekk.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Kañ nga wara dem ak kan nga wara laaj',
			},
			{
				type: 'text',
				fr: "Un bilan de fertilité initial peut être fait par un médecin généraliste ou une sage-femme, qui orientera vers un·e gynécologue ou un centre spécialisé si besoin. Il est recommandé de consulter en couple après 12 mois d'essais réguliers sans grossesse (6 mois si tu as plus de 35 ans, ou plus tôt en cas de cycles très irréguliers, douleurs importantes ou antécédents connus). Le répertoire médecins de l'application aide à identifier les spécialistes de la fertilité disponibles près de chez toi.",
				wo: "Bilan bu fertilité bu njëkk mën na ko def médecin généraliste walla sage-femme, ku dina la yóbbu ci gynécologue walla centre spécialisé su ko soxlaa. Ñu digal nga dem ci ñaar (yaw ak sa partenaire) ginnaaw 12 weer bu jëf sax te amul gàtt (6 weer su fekkee dangaa ëpp 35 at, walla gën bu gaaw su sa cycles yi dul sax lool, mettit yu tar walla antécédents yu ñu xam). Répertoire médecins bu application bi dafay dimbali gis specialistes fertilité yu nekk ci sa wet.",
			},
			{
				type: 'warning',
				fr: "Si tes cycles sont très irréguliers, très douloureux, ou si tu essaies de concevoir depuis plus de 12 mois sans résultat (6 mois après 35 ans), un avis médical peut t'aider à y voir plus clair — plus tôt un éventuel obstacle est identifié, plus les solutions sont simples.",
				wo: "Bu sa cycle yi baree soppeeku, walla metti lool, walla ngay jéema am doom te dara amul ay 12 weer (6 weer ginnaaw 35 at), avis medical mën na la dimbali nga gën a leeral xaalis bi — su gën gaawe gis jafe-jafe bi, la gën a yomb solution yi.",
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
		readTime: '18 min',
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
				fr: 'Qu\'est-ce qu\'une IST ?',
				wo: 'Lu IST ?',
			},
			{
				type: 'text',
				fr: "Les Infections Sexuellement Transmissibles (IST) se transmettent lors de rapports sexuels non protégés — vaginaux, anaux ou oraux. Elles touchent les femmes comme les hommes, quel que soit l'âge ou le statut marital. La bonne nouvelle : la plupart sont curables avec un traitement simple, et les autres se gèrent très bien avec un suivi médical. Le vrai danger, c'est le silence : beaucoup d'IST n'ont aucun symptôme visible pendant des mois, et non traitées, elles peuvent causer infertilité, complications de grossesse ou cancers. Se dépister régulièrement n'est pas un aveu, c'est un réflexe de santé.",
				wo: "Infections Sexuellement Transmissibles (IST) yi dañuy jaar ci jaxaan bu amul aar — vaginal, anal walla oral. Dañuy laal jigéen ni góor, du feetal at walla takk. Xibaar bu baax bi : lu bari ci ñoom mën nañu leen faj ak garab bu yomb, te yi ci des mën nañu leen yóbbu bu baax ak topptoo médical. Lu wóor di lor mooy ne dara : IST yu bari amul benn siin bu feeñ diirub ay weer, te su ñu leen fajul, mën nañu jur ñàkk doom, jafe-jafe gàtt walla cancers. Seet sa bopp bu sax du benn aveu, ab tegtal wér-gu-yaram la.",
			},
			{
				type: 'heading',
				fr: 'IST courantes en Afrique de l\'Ouest',
				wo: 'IST yi gën a am ci Afrique de l\'Ouest',
			},
			{
				type: 'heading',
				fr: '1. VIH/SIDA',
				wo: '1. VIH/SIDA',
			},
			{
				type: 'list',
				itemsFr: [
					'Virus qui affaiblit le système immunitaire',
					'Se transmet par : sexe non protégé, sang, mère-enfant',
					'Traitement : ARV (antirétroviraux) gratuits dans centres de santé',
					'Prévention : préservatif + dépistage régulier',
				],
				itemsWo: [
					'Virus bu gën a dëgg système immunitaire',
					'Dañu ko transmission par : sexe bu amul protection, deret, yaay-doom',
					'Traitement : ARV (antirétroviraux) gratuits ci centres de santé',
					'Prévention : préservatif + dépistage régulier',
				],
			},
			{
				type: 'heading',
				fr: '2. Chlamydia et Gonorrhée',
				wo: '2. Chlamydia ak Gonorrhée',
			},
			{
				type: 'list',
				itemsFr: [
					'Très courantes mais souvent sans symptômes',
					'Peuvent causer l\'infertilité si non traitées',
					'Symptômes : pertes anormales, brûlures en urinant, douleurs pelviennes',
					'Traitement : antibiotiques (curative à 100%)',
				],
				itemsWo: [
					'Gën a am waaye souvent amul symptômes',
					'Mën nañu jaar infertilité su ñu wërul',
					'Symptômes : pertes anormales, brûlures ci uriner, douleurs pelviennes',
					'Traitement : antibiotiques (curative 100%)',
				],
			},
			{
				type: 'heading',
				fr: '3. Hépatite B',
				wo: '3. Hépatite B',
			},
			{
				type: 'list',
				itemsFr: [
					'Affecte le foie',
					'Transmission : sexe, sang, mère-enfant',
					'Prévention : vaccin disponible (très efficace)',
					'Traitement : antiviraux pour formes chroniques',
				],
				itemsWo: [
					'Dañu ko dëgg foie bi',
					'Transmission : sexe, deret, yaay-doom',
					'Prévention : vaccin am (très efficace)',
					'Traitement : antiviraux pour formes chroniques',
				],
			},
			{
				type: 'heading',
				fr: '4. HPV (Papillomavirus)',
				wo: '4. HPV (Papillomavirus)',
			},
			{
				type: 'list',
				itemsFr: [
					'Cause des verrues génitales et cancer du col de l\'utérus',
					'Très courant (70-80% des femmes l\'attraperont)',
					'Prévention : vaccin HPV (jeunes filles 9-14 ans)',
					'Dépistage : frottis cervical',
				],
				itemsWo: [
					'Dañu ko jaar verrues génitales ak cancer col utérus',
					'Très courant (70-80% jigéen yi dañu ko am)',
					'Prévention : vaccin HPV (doom jigéen 9-14 at)',
					'Dépistage : frottis cervical',
				],
			},
			{
				type: 'heading',
				fr: '5. Syphilis et trichomonase',
				wo: '5. Syphilis ak trichomonase',
			},
			{
				type: 'list',
				itemsFr: [
					'Syphilis : commence par un petit bouton indolore (chancre), se soigne très bien aux antibiotiques si détectée tôt',
					'Non traitée, la syphilis peut toucher le cœur et le cerveau des années plus tard, et se transmettre au bébé pendant la grossesse',
					'Trichomonase : pertes abondantes et malodorantes, démangeaisons — se soigne en une prise d\'antibiotique',
					'Le dépistage de la syphilis fait partie du bilan prénatal systématique : ne le saute pas',
				],
				itemsWo: [
					'Syphilis : dafay tàmbali ak ndaw boyoyoy bu metti-wul (chancre), dañu koy faj bu baax ak antibiotiques su ñu ko gisee gaaw',
					'Su ñu ko fajul, syphilis mën na laal xol ak yuur ay at ci kanam, te jaar ci doom ji ci diirub gàtt',
					'Trichomonase : pertes yu bari te xasan, ñaxtu — dañu koy faj ak benn prise antibiotique',
					'Dépistage syphilis bokk na ci bilan prénatal : bul ko weesu',
				],
			},
			{
				type: 'heading',
				fr: 'Comment bien se protéger',
				wo: 'Naka nga war a aar sa bopp',
			},
			{
				type: 'list',
				itemsFr: [
					'Le préservatif (masculin ou féminin) est la seule méthode qui protège à la fois des IST et des grossesses non désirées',
					'Utilise-le à chaque rapport, du début à la fin, y compris pour les rapports oraux avec un nouveau partenaire',
					'Fais un dépistage complet avec ton/ta partenaire avant d\'abandonner le préservatif dans une relation stable',
					'Vaccins disponibles : hépatite B (dès la naissance) et HPV (idéalement entre 9 et 14 ans, possible après)',
					'En cas de rapport à risque, un traitement post-exposition contre le VIH existe : consulte dans les 48-72 heures maximum',
				],
				itemsWo: [
					'Préservatif (bu góor walla bu jigéen) mooy wàll bi kenn buy aar ci IST ak gàtt bu ñu bëggul',
					'Jëfandikoo ko ci jaxaan bu nekk, ci njëkk ba jeex, boole ci jaxaan oral ak àndandoo bu bees',
					'Def dépistage bu mat ak sa àndandoo balaa ngeen bàyyi préservatif ci relation bu sax',
					'Vaccins yi am : hépatite B (li dale juddu) ak HPV (li gëna baax diggante 9 ak 14 at, mën na am ginnaaw)',
					'Su amee jaxaan bu am risque, traitement post-exposition ci VIH am na : woolu ci 48-72 waxtu lu ëpp',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « On voit sur une personne si elle a une IST. »\n✅ Réalité : La grande majorité des IST sont invisibles, même pour la personne infectée. Une personne en parfaite santé apparente peut transmettre une IST sans le savoir.\n\n❌ Mythe : « Les IST ne touchent que les personnes qui ont beaucoup de partenaires. »\n✅ Réalité : Un seul rapport non protégé suffit. Être marié(e) ou fidèle ne protège pas si le partenaire a été exposé avant ou pendant la relation.\n\n❌ Mythe : « Se laver après le rapport protège des IST. »\n✅ Réalité : Aucune toilette, même intime, n'élimine le risque de transmission. Seul le préservatif protège pendant le rapport.\n\n❌ Mythe : « Le VIH, c'est une condamnation à mort. »\n✅ Réalité : Avec les traitements ARV actuels (gratuits au Sénégal), une personne vivant avec le VIH a une espérance de vie quasi normale, et un traitement efficace rend le virus intransmissible (indétectable = intransmissible).",
				wo: "❌ Fen : « Dañuy gis ci nit ku am IST. »\n✅ Dëgg : Lu bari lool ci IST yi duñu feeñ, doonte ci ki ko am. Nit ku feeñ wér mën na jaar IST te xamul.\n\n❌ Fen : « IST yi dañuy laal rekk ñi am bare àndandoo. »\n✅ Dëgg : Benn jaxaan bu amul aar doy na. Takk walla sax du aar su sa àndandoo jaaroon ci risque njëkk walla ci diirub relation bi.\n\n❌ Fen : « Sang ginnaaw jaxaan dafay aar ci IST. »\n✅ Dëgg : Benn sang, doonte bu biir, du dindi risque transmission. Préservatif rekk mooy aar ci diirub jaxaan bi.\n\n❌ Fen : « VIH, dee la. »\n✅ Dëgg : Ak garab ARV yu léegi (gratuit ci Senegaal), nit ku dund ak VIH am na yaakaaru dund lu tollook ku ko amul, te traitement bu baax day tax virus bi du jaar (indétectable = intransmissible).",
			},
			{
				type: 'heading',
				fr: 'Où se faire dépister et qui consulter',
				wo: 'Fu nga war seet sa bopp ak kan nga war di woolu',
			},
			{
				type: 'list',
				itemsFr: [
					'Centres de Dépistage Volontaire et Anonyme : gratuit, confidentiel, sans jugement',
					'Centres de Santé de quartier et postes de santé',
					'Hôpitaux régionaux et services de maladies infectieuses',
					'ONG spécialisées dans la santé sexuelle',
					'La carte des centres de santé de l\'application t\'aide à trouver la structure la plus proche',
				],
				itemsWo: [
					'Centres de Dépistage Volontaire et Anonyme : gratuit, sekk, bu ñàkk atte',
					'Centres de Santé ci quartier ak postes de santé',
					'Hôpitaux régionaux ak services maladies infectieuses',
					'ONG yu spécialisé ci wér-gu-yaram jaxaan',
					'Carte bu centres de santé ci application bi dana la dimbali gis structure bi gëna jege',
				],
			},
			{
				type: 'text',
				fr: "Si un test revient positif, pas de panique : la plupart des IST se soignent facilement, et toutes se gèrent. L'important est de suivre le traitement jusqu'au bout, de prévenir ton ou tes partenaires récents pour qu'ils se fassent dépister aussi (le soignant peut t'aider à le faire), et de refaire un test de contrôle si le médecin le recommande. La confidentialité médicale est un droit : personne d'autre n'a à être informé.",
				wo: "Su test bi wóoree positif, bul tiit : lu bari ci IST yi dañuy faj bu yomb, te yépp mën nañu leen yóbbu. Lu am solo mooy topp garab bi ba jeex, xibaar sa àndandoo yu mujj ngir ñu seet seen bopp itam (dokkeer bi mën na la dimbali def ko), te defaat test contrôle su dokkeer bi digal ko. Sekk médical ab droit la : kenn ku ci des warul xam.",
			},
			{
				type: 'warning',
				fr: 'Important : La plupart des IST n\'ont PAS de symptômes visibles. Le seul moyen de savoir, c\'est le dépistage. Fais-le au moins 1 fois par an si tu es sexuellement active, et à chaque changement de partenaire.',
				wo: 'Important : Lu bari ci IST yi AMUL siin bu feeñ. Genn yoon wu xam mooy dépistage. Def ko lu mat benn yoon ci at su nga am jaxaan, ak saa su nga soppee àndandoo.',
			},
			{
				type: 'tip',
				fr: 'Avoir des préservatifs sur soi ou en parler avec son partenaire n\'est pas un manque de confiance : c\'est une preuve de respect mutuel et de maturité. Ta santé vaut bien une conversation parfois gênante.',
				wo: 'Yor préservatifs walla wax ko ak sa àndandoo du ñàkk kóolute : ab firnde weg sa moroom ak mag la. Sa wér-gu-yaram yeyoo na waxtaan bu léegi jafe.',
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
		readTime: '16 min',
		author: 'Dr. Aïssatou Ba, Gynécologue',
		authorWo: 'Dr. Aïssatou Ba, Gynécologue',
		rating: 4.6,
		readers: 982,
		featured: false,
		tags: ['Endométriose', 'Douleurs menstruelles', 'Maladies chroniques', 'Fertilité'],
		tagsWo: ['Endométriose', 'Douleurs règles', 'Maladies chroniques', 'Fertilité'],
		content: [
			{
				type: 'heading',
				fr: 'Qu\'est-ce que l\'endométriose ?',
				wo: 'Lan mooy endométriose ?',
			},
			{
				type: 'text',
				fr: "L'endométriose survient quand du tissu semblable à l'endomètre (la paroi intérieure de l'utérus) se développe en dehors de l'utérus : sur les ovaires, les trompes, les intestins, la vessie. À chaque cycle, ce tissu réagit aux hormones comme l'endomètre : il gonfle et saigne, mais sans pouvoir s'évacuer, ce qui provoque inflammation, douleurs et parfois des adhérences entre les organes. Elle touche environ 1 femme sur 10 en âge de procréer, mais reste sous-diagnostiquée : en moyenne, il s'écoule 7 ans entre les premiers symptômes et le diagnostic, souvent parce que les douleurs sont banalisées — par l'entourage, et parfois par les soignants eux-mêmes.",
				wo: "Endométriose dafay am bu tissu bu niroo ak endomètre (biir utérus bi) di sax ci biti utérus bi : ci ovaires, trompes, intestins, vessie. Ci cycle bu nekk, tissu boobu dafay jëflante ak hormones ni endomètre : dafay fees te di génne deret, waaye mënul génn, loolu mooy jur inflammation, mettit ak léegi adhérences ci diggante organes yi. Dafay laal li tollu benn jigéen ci 10 ci at yu am doom, waaye xam-xamam dafa des néew : ci li ëpp, 7 at ñooy jaar diggante siin yu njëkk yi ak diagnostic bi, lu bari ndax mettit yi dañu leen yab — ci njaboot, te léegi ci soignants yi sax.",
			},
			{
				type: 'heading',
				fr: 'Symptômes',
				wo: 'Siin yi',
			},
			{
				type: 'list',
				itemsFr: [
					'Douleurs menstruelles très intenses (dysménorrhée), résistantes aux antalgiques simples',
					'Douleurs pendant ou après les rapports sexuels (dyspareunie)',
					'Douleurs en urinant ou en allant à la selle, surtout pendant les règles',
					'Fatigue chronique',
					'Saignements abondants ou spotting entre les règles',
					'Difficultés à tomber enceinte (30-40% des femmes atteintes)',
					'Chez certaines : troubles digestifs cycliques, douleurs lombaires irradiant dans la jambe',
				],
				itemsWo: [
					'Mettit règles yu tar lool (dysménorrhée), yu garab yu yomb mënul dakkal',
					'Mettit ci diirub walla ginnaaw jaxaan (dyspareunie)',
					'Mettit ci saw walla ci dem wanag, rawatina ci diirub règles yi',
					'Sonn bu sax',
					'Deret ju bari walla spotting ci diggante règles yi',
					'Jafe-jafe ci am doom (30-40% jigéen ñi ko am)',
					'Ci yenn : jafe-jafe digestif yuy delluwaat ak cycle bi, mettit ci ginnaaw yuy wàcc ci tank',
				],
			},
			{
				type: 'warning',
				fr: 'Les règles très douloureuses NE SONT PAS normales. Si tes douleurs t\'empêchent d\'aller à l\'école, au travail ou de vivre normalement, consulte : ce n\'est ni de la faiblesse ni « dans ta tête ».',
				wo: 'Règles yu metti lool DU normal. Su say mettit di la tere dem jàngu, liggéey walla dund bu baax, woolu : du néew-doole te du « ci sa bopp ».',
			},
			{
				type: 'heading',
				fr: 'Diagnostic',
				wo: 'Diagnostic',
			},
			{
				type: 'list',
				itemsFr: [
					'Examen clinique et interrogatoire détaillé sur les douleurs (leur rythme cyclique est un indice clé)',
					'Échographie pelvienne, par un praticien formé à la recherche d\'endométriose',
					'IRM pelvienne pour cartographier les lésions profondes',
					'Cœlioscopie (chirurgie exploratoire) : parfois nécessaire pour confirmer, mais le traitement peut souvent commencer sans elle',
				],
				itemsWo: [
					'Seetukaay clinique ak laaj bu leer ci mettit yi (seen delluwaat ak cycle bi ab siin bu am solo la)',
					'Échographie pelvienne, ci fajkat bu jàng seet endométriose',
					'IRM pelvienne ngir gis lésions yu xóot yi',
					'Cœlioscopie (opération seet) : léegi soxla na ngir wóoral, waaye garab bi mën na tàmbali bu ñàkk moom',
				],
			},
			{
				type: 'heading',
				fr: 'Traitements',
				wo: 'Garab yi',
			},
			{
				type: 'list',
				itemsFr: [
					'Anti-inflammatoires pour les crises douloureuses',
					'Contraception hormonale en continu (pilule, implant, DIU hormonal) : supprime les règles et freine l\'évolution des lésions',
					'Chirurgie pour retirer les lésions, en cas de douleurs résistantes ou d\'infertilité',
					'Accompagnement de la fertilité (stimulation, FIV) si un projet de grossesse est difficile',
					'Approches complémentaires utiles : activité physique adaptée, kinésithérapie, gestion de la douleur',
				],
				itemsWo: [
					'Anti-inflammatoires ngir jamono yu mettit yi',
					'Contraception hormonale bu sax (pilule, implant, DIU hormonal) : dafay dindi règles yi te yeexal lésions yi',
					'Opération ngir dindi lésions yi, su mettit yi dëkkee walla ñàkk doom',
					'Ndimbal fertilité (stimulation, FIV) su projet gàtt jafee',
					'Wàll yu ci topp yu jariñ : jëf yaram bu méngoo, kinésithérapie, yóbbu mettit',
				],
			},
			{
				type: 'heading',
				fr: 'Astuces pour gérer la douleur au quotidien',
				wo: 'Ay digal ngir yóbbu mettit bi bés bu nekk',
			},
			{
				type: 'list',
				itemsFr: [
					'Bouillotte chaude sur le ventre ou le bas du dos pendant les crises',
					'Infusions de gingembre, connues pour leur effet anti-inflammatoire doux',
					'Exercices doux (yoga, étirements, marche) en dehors des crises : ils réduisent l\'inflammation sur la durée',
					'Repos suffisant et sommeil régulier — la fatigue amplifie la perception de la douleur',
					'Tiens un journal des douleurs (dates, intensité, déclencheurs) : il sera précieux pour le diagnostic et le suivi',
					'Rejoins une communauté ou association de patientes : partager avec celles qui comprennent change beaucoup',
				],
				itemsWo: [
					'Bouillotte bu tàng ci biir walla ci suufu ginnaaw ci jamono yu mettit yi',
					'Ndox gingembre, xam nañu seen njariñ anti-inflammatoire bu woyof',
					'Exercices yu woyof (yoga, tallal, dox) ci biti jamono yu mettit : dañuy wàññi inflammation ci lu yàgg',
					'Noflaay bu doy ak nelaw bu sax — sonn dafay yokk yëg mettit',
					'Yorleen journal mettit (bés, dooleem, li koy jur) : dana am solo lool ci diagnostic ak topptoo',
					'Duggal ci communauté walla association jigéen ñi ko am : séddoo ak ñi ko dégg dafay soppi lu bari',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Souffrir pendant ses règles, c'est le lot normal de toutes les femmes. »\n✅ Réalité : Une gêne légère est courante, mais une douleur qui empêche de vivre normalement est un signal médical. La banalisation des douleurs est la première cause du retard de diagnostic de l'endométriose.\n\n❌ Mythe : « L'endométriose rend forcément stérile. »\n✅ Réalité : La majorité des femmes atteintes peuvent avoir des enfants, spontanément ou avec une aide médicale. Un diagnostic précoce améliore les options.\n\n❌ Mythe : « La grossesse guérit l'endométriose. »\n✅ Réalité : La grossesse peut suspendre temporairement les symptômes, mais elle ne guérit pas la maladie — et elle ne doit jamais être « prescrite » comme traitement.\n\n❌ Mythe : « C'est psychologique, il suffit de se détendre. »\n✅ Réalité : L'endométriose est une maladie inflammatoire chronique documentée par l'imagerie et la chirurgie. Le stress peut moduler la douleur, mais il n'en est pas la cause.",
				wo: "❌ Fen : « Metti ci règles, mooy dundu jigéen yépp. »\n✅ Dëgg : Jafe-jafe bu néew dafa bari, waaye mettit buy tere dund bu baax ab siin médical la. Yab mettit yi mooy siin bu njëkk bu yeex diagnostic endométriose.\n\n❌ Fen : « Endométriose dafay tere am doom bu wóor. »\n✅ Dëgg : Ëpp ci jigéen ñi ko am mën nañu am doom, ci seen bopp walla ak ndimbal médical. Diagnostic bu gaaw dafay gën a baaxal wàll yi.\n\n❌ Fen : « Gàtt dafay faj endométriose. »\n✅ Dëgg : Gàtt mën na dakkal siin yi ci jamono, waaye du faj feebar bi — te warul mukk ñu « digal » ko ni garab.\n\n❌ Fen : « Lu xel la, doy na nga noppalu. »\n✅ Dëgg : Endométriose ab feebar inflammatoire bu sax la buñ wóoral ci imagerie ak opération. Stress mën na yokk mettit bi, waaye du ko jur.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Commence par une sage-femme ou un médecin généraliste en décrivant précisément tes douleurs (le journal de l'application peut servir de support). Si l'endométriose est suspectée, demande une orientation vers un(e) gynécologue, idéalement sensibilisé(e) à cette maladie. En cas de projet de grossesse difficile, un centre de fertilité peut prendre le relais. N'accepte jamais qu'on te renvoie avec un simple « c'est normal d'avoir mal » : tu as le droit à une exploration sérieuse. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation.",
				wo: "Tàmbalil ak sage-femme walla médecin généraliste te wax leen bu leer say mettit (journal bu application bi mën na jariñ). Su ñu njortee endométriose, laajal ndimbal jëm ci gynécologue, li gëna baax ku xam feebar bi. Su projet gàtt jafee, centre fertilité mën na jël coppite bi. Bul nangu mukk ñu delloo la ak « normal la nga metti » rekk : am nga droit ci seet bu dëggu. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation.",
			},
			{
				type: 'tip',
				fr: 'Soulagement naturel : bouillotte chaude sur le ventre, infusions de gingembre, exercices doux (yoga), repos suffisant. Et souviens-toi : demander un deuxième avis médical est toujours ton droit.',
				wo: 'Dalal bu naturel : bouillotte bu tàng ci biir, ndox gingembre, exercices yu woyof (yoga), noflaay bu doy. Te fàttalikul : laaj beneen xalaat médical, sa droit la saa su ne.',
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
		readTime: '15 min',
		author: 'Dr. Mariama Sow, Endocrinologue',
		authorWo: 'Dr. Mariama Sow, Endocrinologue',
		rating: 4.7,
		readers: 1234,
		featured: false,
		tags: ['SOPK', 'Hormones', 'Fertilité', 'Cycle irrégulier'],
		tagsWo: ['SOPK', 'Hormones', 'Fertilité', 'Cycle irrégulier'],
		content: [
			{
				type: 'heading',
				fr: 'Qu\'est-ce que le SOPK ?',
				wo: 'Lan mooy SOPK ?',
			},
			{
				type: 'text',
				fr: "Le Syndrome des Ovaires Polykystiques (SOPK) est un trouble hormonal fréquent, touchant 5 à 10% des femmes en âge de procréer. Il vient d'une production excessive d'hormones masculines (androgènes) par les ovaires, ce qui perturbe l'ovulation régulière. Le nom peut inquiéter, mais il ne s'agit pas de « kystes » dangereux : ce sont de petits follicules immatures visibles à l'échographie, pas des tumeurs. C'est une maladie chronique qui se gère très bien une fois diagnostiquée, mais qui reste souvent méconnue — beaucoup de femmes vivent des années avec des cycles irréguliers sans savoir pourquoi.",
				wo: "Syndrome Ovaires Polykystiques (SOPK) dafa trouble hormonal bu bari, buy laal li tollu benn jigéen ci 10 ci at yu am doom. Dafay bawoo ci production bu ëpp bu hormones góor (androgènes) ci ovaires yi, loolu day jaxase ovulation bi. Tur wi mën na tiit, waaye du kyste yu am doole : follicules yu ndaw yu ñàkk mat lañu, ñu ñu gis ci échographie, du tumeurs. Ab maladie chronique la buñ mëna yóbbu bu baax bu ñu ko diagnostiqué, waaye dafa des xam-xamam néew — jigéen yu bari dañuy dund ay at ak cycles yu jubadi bu ñàkk xam lu tax.",
			},
			{
				type: 'heading',
				fr: 'Symptômes du SOPK',
				wo: 'Siin yu SOPK',
			},
			{
				type: 'list',
				itemsFr: [
					'Cycles menstruels irréguliers ou absents',
					'Pilosité excessive (visage, poitrine, ventre)',
					'Acné persistante, souvent au menton et à la mâchoire',
					'Prise de poids ou difficulté à maigrir',
					'Difficulté à tomber enceinte',
					'Perte de cheveux sur le crâne (alopécie androgénique)',
					'Chez certaines : taches sombres et épaissies sur la peau (nuque, aisselles) liées à la résistance à l\'insuline',
				],
				itemsWo: [
					'Cycles menstruels yu jubadi walla yu amul',
					'Pilosité bu ëpp (kanam, poitrine, biir)',
					'Acné buy dëkk, lu bari ci wéñ ak ci mbaam-yiw',
					'Yokku peesu walla jafe-jafe ci wàññi',
					'Jafe-jafe ci am doom',
					'Perte cheveux ci bopp (alopécie androgénique)',
					'Ci yenn : tache yu ñuul te yu tas ci der bi (baat, suf loxo) yu aju ci résistance insuline',
				],
			},
			{
				type: 'heading',
				fr: 'Diagnostic',
				wo: 'Diagnostic',
			},
			{
				type: 'text',
				fr: 'Le médecin vérifie au moins 2 critères sur 3 : (1) cycles irréguliers ou absence d\'ovulation, (2) signes d\'excès d\'androgènes (pilosité, acné) confirmés par examen ou prise de sang, (3) ovaires polykystiques à l\'échographie. Une prise de sang complète (hormones, glycémie, bilan lipidique) est souvent demandée en complément, car le SOPK est lié à un risque accru de diabète de type 2 et de troubles cardiovasculaires à long terme — une bonne raison de plus de se faire suivre régulièrement.',
				wo: 'Dokkeer bi dafay wut au moins 2 critères ci 3 : (1) cycles yu jubadi walla ñàkk ovulation, (2) siin excès androgènes (pilosité, acné) wóoral ci seetukaay walla jël deret, (3) ovaires polykystiques ci échographie. Jël deret bu mat (hormones, glycémie, bilan lipidique) dañu ko faral laaj itam, ndax SOPK dafa aju ci risque bu yokku ci sukkar type 2 ak feebar xol ci lu yàgg — ab njariñ bu ci gën ngir ñu topptoo bu sax.',
			},
			{
				type: 'heading',
				fr: 'Gestion et traitement',
				wo: 'Yóbbu ak garab',
			},
			{
				type: 'heading',
				fr: 'Hygiène de vie',
				wo: 'Dundin bu sell',
			},
			{
				type: 'list',
				itemsFr: [
					'Alimentation équilibrée : réduire les sucres rapides et les aliments transformés',
					'Activité physique régulière : même 30 min/jour aide à réguler les hormones et le poids',
					'Gestion du stress : sommeil suffisant, respiration, activités apaisantes',
				],
				itemsWo: [
					'Lekk bu équilibré : wàññi sucres rapides ak aliments transformés',
					'Jëf yaram bu sax : doonte 30 min/bés dafay dimbali réguler hormones ak peesu',
					'Yóbbu stress : nelaw bu doy, noyyi, jëf yu dal',
				],
			},
			{
				type: 'heading',
				fr: 'Traitements médicaux',
				wo: 'Garab médical yi',
			},
			{
				type: 'list',
				itemsFr: [
					'Pilule contraceptive : régularise les cycles et réduit acné et pilosité',
					'Metformine : proposée en cas de résistance à l\'insuline associée',
					'Clomifène ou autres traitements de fertilité : si un désir de grossesse ne se réalise pas naturellement',
				],
				itemsWo: [
					'Pilule contraceptive : dafay réguler cycles yi te wàññi acné ak pilosité',
					'Metformine : ñu koy digal su résistance insuline bi am na',
					'Clomifène walla yeneen garab fertilité : su bëgg gàtt bi amul ci anam naturel',
				],
			},
			{
				type: 'heading',
				fr: 'Astuces pour mieux vivre avec le SOPK',
				wo: 'Ay digal ngir dund bu baax ak SOPK',
			},
			{
				type: 'list',
				itemsFr: [
					'Tiens un suivi de tes cycles (dans l\'app SaxalWér) : cela facilite le dialogue avec ta professionnelle',
					'Ne culpabilise pas sur ton poids : le SOPK complique la perte de poids, ce n\'est pas un manque de volonté',
					'Sois patiente : les changements d\'hygiène de vie prennent plusieurs mois avant de montrer des effets',
					'Si un projet de grossesse est difficile, parles-en tôt : de nombreuses femmes avec un SOPK conçoivent, parfois avec une aide simple',
					'Entoure-toi de soutien : parler de l\'impact du SOPK sur l\'estime de soi (acné, pilosité, poids) aide à mieux le vivre',
				],
				itemsWo: [
					'Topptoo say cycles (ci app SaxalWér) : loolu dafay yombal waxtaan ak sa jiganaaw',
					'Bul jàppe sa bopp bàkkaar ci sa peesu : SOPK dafay soxorlu wàññi peesu, du ñàkk volonté',
					'Muñal sa bopp : coppite dundin dafay laaj ay weer laata ñu gis effet',
					'Su projet gàtt jafee, waxal ko gaaw : jigéen yu bari yu am SOPK dañuy am doom, léegi ak ndimbal bu yomb',
					'Wërale sa bopp ak ndimbal : wax impact SOPK ci estime de soi (acné, pilosité, peesu) dafay dimbali ko gën a dund',
				],
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Le SOPK signifie qu'on ne peut jamais avoir d'enfant. »\n✅ Réalité : C'est une cause fréquente d'infertilité mais aussi l'une des plus traitables — beaucoup de femmes avec un SOPK ont des grossesses, naturellement ou avec une aide médicale simple.\n\n❌ Mythe : « C'est juste être en surpoids, perdre du poids suffit à le guérir. »\n✅ Réalité : Toutes les femmes atteintes n'ont pas de surpoids, et le SOPK est avant tout hormonal — perdre du poids améliore les symptômes mais ne « guérit » pas la condition.\n\n❌ Mythe : « Des cycles irréguliers, ce n'est pas grave, ça ne veut pas forcément dire SOPK. »\n✅ Réalité : C'est vrai que plusieurs causes existent, mais des cycles irréguliers persistants méritent toujours une consultation pour en identifier la cause.",
				wo: "❌ Fen : « SOPK day wone doo mëna am doom mukk. »\n✅ Dëgg : Siin bu bari ci ñàkk doom la waaye itam benn ci yi gëna mëna faj — jigéen yu bari yu am SOPK dañuy am doom, ci anam naturel walla ak ndimbal médical bu yomb.\n\n❌ Fen : « Mooy rekk am peesu bu ëpp, wàññi peesu doy na ngir faj ko. »\n✅ Dëgg : Du jigéen yépp yu am SOPK yu am peesu bu ëpp, te SOPK mooy njëkk hormonal — wàññi peesu dafay yombal siin yi waaye du « faj » condition bi.\n\n❌ Fen : « Cycles yu jubadi, amul solo, du wóor ne SOPK la. »\n✅ Dëgg : Dëgg la ne siin yu bare mën, waaye cycles yu jubadi yuy dëkk yelloo nañu benn consultation ngir xam siin bi.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Une sage-femme ou un médecin généraliste peut faire un premier bilan si tu remarques des cycles irréguliers, de l'acné inhabituelle ou une pilosité qui augmente. Pour un diagnostic complet et un suivi adapté (notamment en cas de projet de grossesse ou de résistance à l'insuline), une consultation avec un(e) gynécologue ou un(e) endocrinologue est recommandée. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une professionnelle formée au suivi du SOPK près de chez toi.",
				wo: "Sage-femme walla médecin généraliste mën na def bilan bu njëkk su nga gisee cycles yu jubadi, acné bu bees walla pilosité buy yokku. Ngir diagnostic bu mat ak topptoo bu jub (rawatina su am projet gàtt walla résistance insuline), consultation ak gynécologue walla endocrinologue lañu digal. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis professionnel bu xam SOPK jege sa kër.",
			},
			{
				type: 'tip',
				fr: 'Alimentation SOPK : privilégie céréales complètes (fonio, mil), légumineuses, poissons, légumes verts. Limite le sucre et les aliments transformés. Une amélioration du mode de vie fait une vraie différence, même sans perte de poids importante.',
				wo: 'Lekk SOPK : tànnal céréales complètes (fonio, sanyo), légumineuses, jën, légumes verts. Limit sucre ak aliments transformés. Coppite dundin dafay soppi lu bare, doonte bu ñàkk wàññi peesu bu réy.',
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
		readTime: '19 min',
		author: 'Sage-femme Aminata Ndiaye',
		authorWo: 'Sage-femme Aminata Ndiaye',
		rating: 4.9,
		readers: 2156,
		featured: true,
		tags: ['Post-partum', 'Allaitement', 'Récupération', 'Baby blues'],
		tagsWo: ['Après doom', 'Allaitement', 'Récupération', 'Baby blues'],
		content: [
			{
				type: 'heading',
				fr: 'Les 40 jours : un temps sacré',
				wo: '40 jours yi : ab jamono bu sell',
			},
			{
				type: 'text',
				fr: "Dans nos traditions ouest-africaines, les 40 jours après l'accouchement (souvent appelés « ngénte » ou période de quarantaine selon les régions) sont une période de repos, de protection et de récupération pour la nouvelle maman. Ce n'est pas une simple coutume : le corps a besoin de temps pour cicatriser, l'utérus pour reprendre sa taille normale, et l'esprit pour digérer un événement aussi intense que la naissance. Pendant cette période, entourage et famille prennent traditionnellement le relais pour les tâches ménagères, la cuisine et la garde des autres enfants, afin que la maman puisse se concentrer sur elle-même et sur son bébé. N'hésite pas à accepter cette aide : ce n'est pas de la faiblesse, c'est une sagesse transmise depuis des générations.",
				wo: "Ci sunuy aada bu Afrik sowu jant, 40 fan yi topp fànnaan bi (ñu koy woowe ngénte walla jamonoy quarantaine ci ay gox) dañu ab jamono bu dalal, bu aar te bu récupération ngir jigéen ju bees jur. Du kese aada : yaram bi soxla na jamono ngir wersal, utérus bi ngir delusi ci mbaaxam, ak xel mi ngir jàppale këf gu am doole ni fànnaan bi. Ci jamono jii, njaboot ak waa kër dañuy jël coppite mbir yu kër gi, togg gi, ak topptoo doom yi ci kanam, ngir mag ji man na fàttaliku boppam ak doomam. Bul werante ci nangu ndimbal boobu : du barele, ay xam-xam yu jaar ci generation yu bari.",
			},
			{
				type: 'heading',
				fr: 'Récupération physique : ce qui est normal',
				wo: 'Récupération physique : lu normal',
			},
			{
				type: 'text',
				fr: "Le corps traverse d'énormes changements après l'accouchement, qu'il ait été par voie basse ou par césarienne. Comprendre ce qui est normal aide à ne pas paniquer, tout en sachant reconnaître les signaux qui doivent alerter.",
				wo: "Yaram bi day jaar ci coppite yu réy bu bari ci ginnaaw fànnaan bi, muy fànnaan bu voie basse walla césarienne. Xamante lu normal dafa dimbali nga bu ñàkk ragal, waaye it xam nangu xibaar yi warul yaakaar.",
			},
			{
				type: 'list',
				itemsFr: [
					'Lochies : saignements normaux pendant 4-6 semaines, d\'abord rouges puis de plus en plus clairs',
					'Tranchées : crampes utérines normales, surtout pendant les tétées (l\'utérus se contracte pour reprendre sa taille)',
					'Périnée ou cicatrice de césarienne : prends le temps de guérir, applique des soins locaux si prescrits, évite les efforts intenses',
					'Fatigue intense : normale, surtout les premières semaines ! Repose-toi dès que bébé dort, même en journée',
					'Transpiration et gonflement : le corps évacue l\'eau accumulée pendant la grossesse, c\'est passager',
					'Alimentation : privilégie des repas chauds et nutritifs (bouillons, thiébou, mafé, légumineuses) pour reconstituer tes réserves',
					'Retour de couches : les règles reviennent en général 6 à 8 semaines après (plus tard si allaitement exclusif), mais l\'ovulation peut revenir avant — une contraception est déjà utile',
				],
				itemsWo: [
					'Lochies : saignements yu normal ci 4-6 semaines, ci njëkk yu khonq, gannaaw yi ñuy weesu wecc',
					'Tranchées : crampes utérines yu normal, rawatina bi doom biy nàmp (utérus bi day contracter ngir delusi ci mbaaxam)',
					'Périnée walla cicatrice césarienne : jël sa jamono ngir wersal, sàmm soins yi ñu la digël, moytul jafe-jafe yu doy',
					'Sonn bu réy : normal na, rawatina ci ayubés yu njëkk yi ! Dalal bu doom bi nelaw, doonte ci bëccëg',
					'Sey ak weer : yaram bi day génne ndox mi mu am ci gàtt bi, dana jóge',
					'Lekk : tànnal ñam yu tàng te yu dooleel (bouillons, thiébou, mafé, légumineuses) ngir delloosi sa doole',
					'Delloo weer yi : weer yi dana delloosi 6 ba 8 weer ginnaaw fànnaan (yagg su nga nàmp doom bi rekk), waaye ovulation bi mën na delloosi ba mu jëkk — contraception dafa jariñu ba tey',
				],
			},
			{
				type: 'heading',
				fr: 'Allaitement : bienfaits',
				wo: 'Nàmp : njariñam',
			},
			{
				type: 'list',
				itemsFr: [
					'Parfait pour bébé : contient tous les nutriments et anticorps dont il a besoin',
					'Protège bébé contre les infections, diarrhées et maladies respiratoires',
					'Aide l\'utérus à se recontracter plus vite et réduit les saignements',
					'Gratuit, toujours disponible, à la bonne température',
					'Renforce le lien affectif entre toi et ton bébé',
				],
				itemsWo: [
					'Baax na lool pour doom : am na nutriments ak anticorps yi mu soxla',
					'Aar doom bi ci infections, wann ak jangoro respiratoire yi',
					'Dimbali utérus bi mu contracter gaawa te wàññi saignements yi',
					'Gratis la, am na waxtu wu ne, ci dérëtu bu baax',
					'Dooleel lien yi ci sa diggante ak sa doom',
				],
			},
			{
				type: 'heading',
				fr: 'Allaitement : conseils et difficultés fréquentes',
				wo: 'Nàmp : ay digal ak jafe-jafe yu bari',
			},
			{
				type: 'list',
				itemsFr: [
					'Bois beaucoup d\'eau et mange suffisamment (environ 500 calories de plus par jour)',
					'Repose-toi autant que possible, l\'allaitement fatigue plus qu\'on ne pense',
					'Crevasses aux mamelons : vérifie la position du bébé, applique un peu de ton propre lait après la tétée',
					'Engorgement (seins durs et douloureux) : tète plus souvent, masse doucement, applique du chaud avant et du froid après',
					'Si tu as l\'impression de manquer de lait, ne stoppe pas trop vite : tète plus fréquemment stimule la production',
					'Demande de l\'aide à une sage-femme ou une conseillère en lactation si les douleurs ou difficultés persistent',
				],
				itemsWo: [
					'Naan ndox bu bari te lekk bu baax (li mëna 500 calories ci kanam bés bu nekk)',
					'Dalal lu ëpp, nàmp dafay sonn lu ëpp lu ñu foog',
					'Crevasses ci suuf yi : xool position doom bi, def tuuti sa meew ci suuf bi ginnaaw nàmp',
					'Engorgement (suuf yu wow te metti) : nàmpal léegi léegi, massal ndànk, def tàngal njëkk te sedd ginnaaw',
					'Su nga fàttaliku ne meew mi dafa néew, bul dakkal gaaw : nàmpal bu bari day dooleel meew mi',
					'Laajal ndimbal ci sage-femme walla conseillère lactation su douleurs walla jafe-jafe yi dëkkook',
				],
			},
			{
				type: 'heading',
				fr: 'Baby blues et dépression post-partum',
				wo: 'Baby blues ak dépression post-partum',
			},
			{
				type: 'text',
				fr: "Après la naissance, il est tout à fait normal de vivre des montagnes russes émotionnelles : les hormones chutent brutalement, le manque de sommeil s'accumule, et le rôle de mère peut sembler écrasant. Il est important de distinguer le « baby blues », passager et bénin, de la dépression post-partum, qui nécessite un accompagnement.",
				wo: "Ginnaaw fànnaan bi, dafa normal nga jàng yeneen xalaat yu bari : hormones yi dañuy wàcc gaaw, ñàkk nelaw dafay yokku, te doxalinu yaay dafa mën fees ak coow. Am solo lool nga xàmmee diggante « baby blues » bi, buy weesu ci bu gàtt, ak dépression post-partum bi, buy soxla ndimbal.",
			},
			{
				type: 'heading',
				fr: 'Baby blues (touche 50 à 80% des femmes)',
				wo: 'Baby blues (dafa laal 50 ba 80% jigéen yi)',
			},
			{
				type: 'list',
				itemsFr: [
					'Survient dans les 3 à 5 jours suivant l\'accouchement',
					'Pleurs faciles, sautes d\'humeur, anxiété, irritabilité',
					'Passager : disparaît en général en 1 à 2 semaines sans traitement particulier',
					'Le soutien de l\'entourage et le repos suffisent en général',
				],
				itemsWo: [
					'Dafay am ci 3 ba 5 fan ginnaaw fànnaan bi',
					'Jooy bu yomb, coppite xalaat, tiitaange, mer gu yomb',
					'Dafay weesu : dana jóge ci 1 ba 2 weer su amul soxla traitement',
					'Ndimbalu njaboot ak dalal dana doy ci li ëpp',
				],
			},
			{
				type: 'heading',
				fr: 'Dépression post-partum (touche 10 à 15% des femmes)',
				wo: 'Dépression post-partum (dafa laal 10 ba 15% jigéen yi)',
			},
			{
				type: 'list',
				itemsFr: [
					'Tristesse intense, durable (plus de 2 semaines), qui ne s\'améliore pas',
					'Perte d\'intérêt pour le bébé, sentiment de ne pas être une bonne mère',
					'Difficultés à dormir même quand bébé dort, perte ou excès d\'appétit',
					'Pensées noires ou envahissantes : ce n\'est jamais un signe de faiblesse ou un échec personnel',
					'IMPORTANT : consulte un professionnel de santé sans attendre — la dépression post-partum se soigne bien avec un accompagnement adapté',
				],
				itemsWo: [
					'Tristesse bu réy, buy dëkk (ëpp 2 weer), buñ gëna baaxul',
					'Perte intérêt ci doom bi, nekk ak xalaat ne du yaay ju baax',
					'Jafe-jafe ci nelaw doonte doom bi dafa nelaw, wàññi walla yokku appétit',
					'Xalaat yu ñuul walla yuy dugg bu bari : du benn siin ci ndàggal walla ci defay bakkanu',
					'AM SOLO : woolu dokkeer bu xam-xam bu gaaw — dépression post-partum dana faj bu baax ak ndimbal bu jub',
				],
			},
			{
				type: 'heading',
				fr: 'Astuces pratiques pour bien vivre le post-partum',
				wo: 'Ay digal pour dund bu baax gàtt bi topp fànnaan',
			},
			{
				type: 'list',
				itemsFr: [
					'Accepte toute l\'aide proposée (famille, voisines) : cuisine, ménage, garde des autres enfants',
					'Dors quand bébé dort, même en journée, plutôt que de « profiter » du calme pour faire autre chose',
					'Prépare à l\'avance des repas faciles à réchauffer pour les premières semaines',
					'Parle de ce que tu ressens à une amie, ta mère, une sage-femme : garder tout pour toi est plus lourd',
					'Sors prendre l\'air dès que tu te sens prête, même une courte marche fait du bien au moral',
					'Ne compare pas ton accouchement, ton allaitement ou ton corps à celui d\'une autre femme : chaque post-partum est différent',
				],
				itemsWo: [
					'Nangul ndimbal yi ñu la may (njaboot, way-jiko) : togg, setal kër, topptoo doom yi ci kanam',
					'Nelaw bu doom bi nelaw, doonte ci bëccëg, du wut « jariñu » jàmm ji ngir def yeneen',
					'Waajal njëkk ñam yu yomb tàngal ngir ayubés yu njëkk yi',
					'Wax li nga dégg ak xarit, sa yaay, sage-femme bu la : mucc lépp ci sa biir dafa gëna diis',
					'Génn nga naaj su nga defe waar, doonte tukki bu gàtt dana baax sa xol',
					'Bul comparé sa fànnaan, sa nàmp walla sa yaram ak ku ci bok : gàtt gu nekk am na xellam',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Une bonne mère ne se plaint jamais et supporte tout en silence. »\n✅ Réalité : Demander de l'aide et exprimer sa fatigue ou sa tristesse n'est pas un échec, c'est un signe de bonne santé mentale. Se faire aider rend plus disponible pour son bébé.\n\n❌ Mythe : « Si tu allaites, tu ne peux pas retomber enceinte. »\n✅ Réalité : L'allaitement exclusif retarde le retour des règles mais n'est pas une contraception fiable à 100%. L'ovulation peut revenir avant que les règles ne réapparaissent.\n\n❌ Mythe : « Le baby blues ou la tristesse après l'accouchement, c'est dans la tête, ça passera tout seul si on n'en parle pas. »\n✅ Réalité : Le baby blues passe seul en général, mais la dépression post-partum, elle, nécessite un vrai accompagnement. En parler tôt à un professionnel évite qu'elle ne s'aggrave.\n\n❌ Mythe : « Il faut immédiatement reprendre une activité intense pour retrouver son corps d'avant. »\n✅ Réalité : Le corps a besoin d'au moins 6 à 8 semaines pour cicatriser avant une reprise sportive, et la rééducation périnéale est souvent nécessaire avant tout effort intense.",
				wo: "❌ Fen : « Yaay ju baax du woy mukk te day muñ lépp ci lëndëm. »\n✅ Dëgg : Laaj ndimbal ak wax sa sonn walla sa naqar du benn defay bakkanu, dafa siin bu am wér-gu-yaram bu xel bu baax. Am ndimbal dana la gëna am jamono pour sa doom.\n\n❌ Fen : « Su nga nàmp, mën-uloo dellusi am gàtt. »\n✅ Dëgg : Nàmp bu mat dana yagg weer yi delluwaat waaye du contraception bu wóor 100%. Ovulation bi mën na delluwaat balaa weer yi delluwaat.\n\n❌ Fen : « Baby blues walla naqar bi topp fànnaan, dafa ci bopp rekk, dana jóge boppam su ñu ko waxul. »\n✅ Dëgg : Baby blues dana jóge boppam ci li ëpp, waaye dépression post-partum, moom dafa soxla ndimbal bu wóor. Wax ko gaaw ak dokkeer dana aar mu gën a soxor.\n\n❌ Fen : « Dafa war nga delluwaat gaaw ci sport bu doole ngir am sa yaram bu jëkk. »\n✅ Dëgg : Yaram bi soxla na li mëna 6 ba 8 weer ngir wersal balaa nga delluwaat ci sport, te rééducation périnéale dafa ci li ëpp am solo balaa doole yu réy.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "La sage-femme reste ton interlocutrice privilégiée pendant les premières semaines : elle assure la visite postnatale (idéalement dans les 6 à 8 semaines après l'accouchement), vérifie la cicatrisation, discute contraception et répond à toutes tes questions sur l'allaitement. En cas de signe d'infection, de saignement anormal ou de douleur intense, rends-toi rapidement dans un centre de santé ou une maternité. Pour un soutien psychologique face au baby blues persistant ou à des pensées noires, n'hésite pas à en parler à ta sage-femme, ton médecin généraliste, ou à consulter un professionnel de santé mentale — c'est disponible et ça se soigne bien. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver rapidement une sage-femme ou un centre proche de chez toi, sans attendre que la situation s'aggrave.",
				wo: "Sage-femme mooy sa moroom bu gëna am solo ci ayubés yu njëkk yi : moo di def visite postnatale bi (baax na ci 6 ba 8 weer ginnaaw fànnaan), xool wersal bi, wax ci contraception te tontu sa laaj yépp ci nàmp. Su am siin infection, saignement bu bon walla metit bu réy, jëm gaaw ci centre de santé walla maternité. Ngir ndimbal xel ci kanam baby blues buy dëkk walla xalaat yu ñuul, bul werante ci wax ko sa sage-femme, sa dokkeer généraliste, walla woolu dokkeer bu xam-xam wér-gu-yaram xel — am na te dana faj bu baax. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis gaaw sage-femme walla centre bu jege sa kër, bu ñàkk yaakaar mu soxor.",
			},
			{
				type: 'warning',
				fr: 'Urgence médicale : fièvre élevée, saignements abondants (plus d\'une serviette par heure), douleurs abdominales intenses, seins rouges et chauds, douleur ou gonflement inhabituel dans une jambe (risque de phlébite), pensées de te faire du mal ou de faire du mal à ton bébé → consulte immédiatement, n\'attends pas.',
				wo: 'Urgence médicale : fièvre bu gëna bees, saignements bu bari (ëpp benn serviette ci waxtu), metit abdominal bu rafet, suuf yu khonq te tanq, metit walla weer bu bon ci loxo tank (risque phlébite), xalaat di lay dëgëral walla dëgëral sa doom → woolu leegi leegi, bul yaakaar.',
			},
			{
				type: 'tip',
				fr: 'Tradition locale : le massage post-partum avec du beurre de karité chaud, souvent réalisé par une matrone ou une aînée, aide à la récupération, apaise les tensions et renforce le lien avec le corps qui vient de traverser un si grand événement. Prends aussi le temps de célébrer ce que ton corps vient d\'accomplir : il a créé la vie, mérite douceur et patience.',
				wo: 'Aada bu réew mi : massage post-partum ak beurre de karité bu tàng, ñuy def ko ci loxoy matrone walla mag ju jigéen, dafa dimbali récupération, sedd tension yi te dooleel diggante ak yaram bi meneen jaar ci këf gu réy. Jël itam sa jamono ngir màggal li sa yaram def : moo sàkk dund, war a am neex ak muñ.',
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
		readTime: '17 min',
		author: 'Dr. Mariama Sow, Gynécologue',
		authorWo: 'Dr. Mariama Sow, Gynécologue',
		rating: 4.8,
		readers: 1567,
		featured: true,
		tags: ['Ménopause', 'Hormones', 'Bouffées de chaleur', 'Bien-être'],
		tagsWo: ['Ménopause', 'Hormones', 'Bouffées chaleur', 'Jàmm'],
		content: [
			{
				type: 'heading',
				fr: 'Qu\'est-ce que la ménopause ?',
				wo: 'Lan mooy ménopause ?',
			},
			{
				type: 'text',
				fr: "La ménopause marque la fin des cycles menstruels, généralement entre 45 et 55 ans. C'est une transition naturelle de la vie, pas une maladie : les ovaires cessent progressivement de produire œstrogènes et progestérone, et les règles s'arrêtent définitivement. On parle de ménopause confirmée après 12 mois consécutifs sans menstruations. Cette transition ne se fait pas du jour au lendemain : elle est précédée d'une période appelée périménopause, qui peut durer 2 à 8 ans, pendant laquelle les cycles deviennent irréguliers et les premiers symptômes apparaissent. Chaque femme la vit différemment — certaines la traversent presque sans s'en apercevoir, d'autres ont des symptômes qui méritent un vrai accompagnement.",
				wo: "Ménopause mooy jeexitalu cycles menstruels yi, li ëpp diggante 45 ak 55 at. Ab transition naturel la ci dund, du feebar : ovaires yi dañuy dakkal ndànk-ndànk production œstrogènes ak progestérone, te règles yi dañuy taxaw ba fàww. Dañuy wax ménopause bu wóor ginnaaw 12 weer yu toftalu bu amul règles. Transition bii du am ci benn bés : am na jamono ju ko jiitu ñu koy woowe périménopause, mën na sax 2 ba 8 at, te ci diirub jamono jooju cycles yi dañuy jubadi te siin yu njëkk yi di feeñ. Jigéen ju nekk dafay ko dund ci anam bu wuute — yenn dañuy jaar ci lu ñu yëgul sax, yeneen am nañu siin yu yeyoo ndimbal bu wóor.",
			},
			{
				type: 'heading',
				fr: 'Symptômes courants',
				wo: 'Siin yi gëna bari',
			},
			{
				type: 'list',
				itemsFr: [
					'Bouffées de chaleur (70-80% des femmes) : sensation soudaine de chaleur intense, souvent au visage et au cou',
					'Troubles du sommeil et sueurs nocturnes',
					'Sécheresse vaginale, parfois inconfort pendant les rapports',
					'Troubles de l\'humeur : irritabilité, tristesse, anxiété',
					'Troubles de concentration et de mémoire (« brouillard mental »)',
					'Douleurs articulaires et musculaires',
					'Prise de poids, surtout autour du ventre',
					'Baisse de libido chez certaines femmes',
				],
				itemsWo: [
					'Bouffées de chaleur (70-80% jigéen yi) : tàngal bu bett, lu bari ci kanam ak baat',
					'Jafe-jafe ci nelaw ak ñaq ci guddi',
					'Wow vagin, léegi jafe-jafe ci diirub jaxaan',
					'Coppite xol : mer gu yomb, naqar, tiitaange',
					'Jafe-jafe ci concentration ak fàttaliku (« brouillard xel »)',
					'Mettit ci articulations ak sidit yi',
					'Yokku peesu, rawatina ci biir',
					'Wàññiku bëgg-bëgg ci yenn jigéen',
				],
			},
			{
				type: 'heading',
				fr: 'Solutions naturelles et hygiène de vie',
				wo: 'Wàll yu naturel ak dundin bu sell',
			},
			{
				type: 'list',
				itemsFr: [
					'Phytoestrogènes : soja, graines de lin, fenugrec — peuvent atténuer les bouffées légères',
					'Yoga, méditation, respiration profonde : réduisent stress et fréquence des bouffées',
					'Exercice régulier (30 min/jour) : protège les os, le cœur et le moral',
					'Hydratation : 2L d\'eau par jour, limite café, thé fort et alcool qui aggravent les bouffées',
					'Fraîcheur : vêtements légers en coton, ventilateur, s\'habiller en couches faciles à retirer',
					'Calcium et vitamine D : lait caillé, poissons avec arêtes, exposition raisonnable au soleil — pour prévenir l\'ostéoporose',
				],
				itemsWo: [
					'Phytoestrogènes : soja, graines de lin, fenugrec — mën nañu wàññi bouffées yu néew',
					'Yoga, méditation, noyyi bu xóot : dañuy wàññi stress ak baraayu bouffées yi',
					'Jëf yaram bu sax (30 min/bés) : dafay aar yax yi, xol bi ak xel mi',
					'Naan ndox : 2L ci bés, wàññi kafe, attaaya bu tar ak sangara yuy soxorlu bouffées yi',
					'Sedd : yére yu woyof ci coton, ventilateur, sol ay couches yu yomb summi',
					'Calcium ak vitamine D : soow, jën ak yaxam, jant bu doy — ngir fagaru ostéoporose',
				],
			},
			{
				type: 'heading',
				fr: 'Traitement hormonal (THS) et autres options médicales',
				wo: 'Traitement hormonal (THS) ak yeneen wàll médical',
			},
			{
				type: 'text',
				fr: "Le Traitement Hormonal Substitutif peut vraiment soulager les symptômes intenses (bouffées invalidantes, troubles du sommeil sévères, sécheresse importante). Il se discute au cas par cas avec ton médecin, car il existe des contre-indications (antécédents de cancer du sein, de thrombose, maladies cardiovasculaires). D'autres options existent si le THS n'est pas possible : traitements locaux pour la sécheresse vaginale (ovules, gels hydratants), certains antidépresseurs à faible dose efficaces contre les bouffées, et un suivi du squelette (densitométrie osseuse) si un risque d'ostéoporose est identifié. Ne pas traiter est aussi un choix valable quand les symptômes sont supportables — l'important est que ce soit TON choix, éclairé.",
				wo: "Traitement Hormonal Substitutif mën na wóor soulager siin yu tar yi (bouffées yuy tere liggéey, jafe-jafe nelaw yu réy, wow bu bari). Dañu koy waxtaane benn-benn ak sa dokkeer, ndax am na contre-indications (cancer sein bu jëkk, thrombose, feebar xol). Yeneen wàll am nañu su THS mënul : garab locaux ngir wow vagin (ovules, gels), yenn antidépresseurs ci dose bu néew yu am solo ci bouffées yi, ak topptoo yax yi (densitométrie) su risque ostéoporose feeñee. Bañ a jël garab itam ab tànn bu baax la su siin yi muñeeku — lu am solo mooy SA tànn la, ak xam-xam.",
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « La ménopause, c'est la fin de la féminité et de la vie sexuelle. »\n✅ Réalité : Beaucoup de femmes décrivent au contraire une liberté nouvelle — plus de règles, plus de crainte de grossesse. La sécheresse vaginale se traite très bien, et la vie intime peut rester épanouie à tout âge.\n\n❌ Mythe : « Il faut juste serrer les dents, ça passera. »\n✅ Réalité : Les symptômes peuvent durer plusieurs années et des solutions efficaces existent. Souffrir en silence n'est ni une obligation ni une preuve de force.\n\n❌ Mythe : « Le traitement hormonal est dangereux pour toutes les femmes. »\n✅ Réalité : Le THS a des contre-indications réelles, mais pour beaucoup de femmes sans facteur de risque, ses bénéfices dépassent les risques quand il est bien encadré et réévalué régulièrement.\n\n❌ Mythe : « Après la ménopause, plus besoin de gynécologue. »\n✅ Réalité : Le suivi reste essentiel : dépistage des cancers du sein et du col, surveillance des os et du cœur. Tout saignement après la ménopause doit d'ailleurs être exploré rapidement.",
				wo: "❌ Fen : « Ménopause, mooy jeexitalu jigéenu ak dundu jaxaan. »\n✅ Dëgg : Jigéen yu bari dañuy wax safaan — ab yamoo bu bees, amatul règles, amatul ragal gàtt. Wow vagin dañu koy faj bu baax, te dundu biir mën na wéy di neex ci at mu ne.\n\n❌ Fen : « War nga muñ rekk, dana jàll. »\n✅ Dëgg : Siin yi mën nañu sax ay at te wàll yu am solo am nañu. Muñ ci lëndëm du warug te du firnde doole.\n\n❌ Fen : « Traitement hormonal dafa aay ci jigéen yépp. »\n✅ Dëgg : THS am na contre-indications yu wóor, waaye ci jigéen yu bari yu amul facteur risque, njariñam dafa ëpp risques yi su ñu ko toppee bu baax te di ko saytu bu sax.\n\n❌ Fen : « Ginnaaw ménopause, soxlaatuloo gynécologue. »\n✅ Dëgg : Topptoo bi dafa des lu am solo : dépistage cancers sein ak col, topptoo yax yi ak xol bi. Te deret ju ne ginnaaw ménopause war nañu ko saytu bu gaaw.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Ton médecin généraliste ou ta gynécologue peut évaluer tes symptômes, écarter d'autres causes (thyroïde par exemple) et discuter des options de traitement avec toi. N'hésite pas à consulter dès que les symptômes affectent ton sommeil, ton travail ou ton moral — il n'y a pas de seuil de gravité à atteindre pour « mériter » une aide. Le suivi gynécologique de routine (frottis, examen des seins, mammographie selon l'âge) continue après la ménopause. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
				wo: "Sa dokkeer généraliste walla sa gynécologue mën na saytu say siin, seetal yeneen siin (thyroïde ci misaal) te waxtaane ak yaw wàll yu garab yi. Bul werante ci woolu su siin yi laalee sa nelaw, sa liggéey walla sa xel — amul benn dayo bu tar bu nga war a àgg ngir « yeyoo » ndimbal. Topptoo gynécologique bu sax (frottis, seetu wéñ, mammographie ci at) dafay wéy ginnaaw ménopause. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
			},
			{
				type: 'warning',
				fr: "Tout saignement vaginal survenant après la ménopause confirmée (12 mois sans règles) doit faire consulter rapidement : c'est le plus souvent bénin, mais il faut écarter une cause sérieuse.",
				wo: "Deret ju ne ci vagin ginnaaw ménopause bu wóor (12 weer bu amul règles) war na tax nga woolu bu gaaw : li ëpp du dara, waaye war nañu seetal siin bu réy.",
			},
			{
				type: 'tip',
				fr: 'Sagesse locale : nos grand-mères disent que la ménopause libère la femme. C\'est le temps de ta sagesse, de transmettre ton savoir, et de prendre soin de toi avec la même attention que tu as donnée aux autres.',
				wo: 'Xam-xamu réew mi : sunuy maam yu jigéen dañuy wax ne ménopause dafay goreel jigéen ji. Jamonoy sa xam-xam la, jamonoy jottali sa xam, ak saxal sa bopp ak coobare bi nga mayoon ñeneen.',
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
		readTime: '17 min',
		author: 'Dr. Aïssatou Ba, Spécialiste fertilité',
		authorWo: 'Dr. Aïssatou Ba, Spécialiste fertilité',
		rating: 4.7,
		readers: 1423,
		featured: true,
		tags: ['Infertilité', 'PMA', 'Fertilité', 'Conception'],
		tagsWo: ['Infertilité', 'PMA', 'Fertilité', 'Conception'],
		content: [
			{
				type: 'heading',
				fr: 'Qu\'est-ce que l\'infertilité ?',
				wo: 'Lan mooy infertilité ?',
			},
			{
				type: 'text',
				fr: "L'infertilité est l'incapacité de concevoir après 12 mois de rapports sexuels réguliers non protégés (ou 6 mois si la femme a plus de 35 ans). Elle touche environ 1 couple sur 6 dans le monde — ce n'est ni rare, ni une fatalité, et surtout jamais une honte ou une faute personnelle. Beaucoup de femmes vivent ce chemin en silence par peur du jugement social ; pourtant en parler, se faire accompagner et comprendre les causes possibles est souvent la première étape vers une solution.",
				wo: "Infertilité mooy jafe-jafe ngir am doom ginnaaw 12 weer ci jëfu sexuel bu sax te amul protection (walla 6 weer su jigéen ji ëpp 35 at). Dafay laal ci 1 couple ci 6 ci àddina bi — du lu bari, du fatalité, te tey tey du ress walla njuumte bu sa bopp. Ñu bare jigéen dañuy dund yoon wii ci ndëndal ndax ragal ñu leen jàppale — waaye wax ci mbir mi, jël ndimbal ak xam causes yi mën a am mooy ci lu bari njëkk tàllima jëm ci solution.",
			},
			{
				type: 'heading',
				fr: 'Causes principales',
				wo: 'Causes yu mag yi',
			},
			{
				type: 'text',
				fr: "L'infertilité peut avoir des causes multiples, et il est important de comprendre qu'elle concerne les deux partenaires à parts presque égales : c'est pourquoi un bilan de couple est toujours recommandé plutôt que de faire porter l'examen — et le poids psychologique — uniquement sur la femme.",
				wo: "Infertilité am na ay causes yu bari, te dafa am solo nga xam ne dafay laal ñaari partenaire yi ci lu tolloo lu ëpp — looloo tax bilan bu couple mooy li ñu digal, du wàcce sunu examen — ak sunu tension bu xel — rekk ci jigéen ji.",
			},
			{
				type: 'heading',
				fr: 'Chez la femme (35-40 % des cas)',
				wo: 'Ci jigéen ji (35-40% ci cas yi)',
			},
			{
				type: 'list',
				itemsFr: [
					'Troubles de l\'ovulation (SOPK, ménopause précoce, dérèglements hormonaux)',
					'Trompes bouchées (souvent liées à des infections non traitées ou à l\'endométriose)',
					'Anomalies utérines (fibromes, malformations)',
					'Âge : la fertilité diminue progressivement après 35 ans, plus nettement après 40 ans',
				],
				itemsWo: [
					'Jafe-jafe ci ovulation (SOPK, ménopause bu jëkk, coppite hormonal)',
					'Trompes yu tëju (ci lu bari dafa aju ci infections yu ñu faju leetul walla endométriose)',
					'Anomalies utérines (fibromes, malformations)',
					'At : fertilité dafay wàññi ndànk-ndànk gannaaw 35 at, gën na leer gannaaw 40 at',
				],
			},
			{
				type: 'heading',
				fr: 'Chez l\'homme (35-40 % des cas)',
				wo: 'Ci góor gi (35-40% ci cas yi)',
			},
			{
				type: 'list',
				itemsFr: [
					'Qualité du sperme (quantité, mobilité ou forme des spermatozoïdes insuffisantes)',
					'Varicocèle (dilatation des veines du testicule)',
					'Infections génitales non traitées',
					'Facteurs liés au mode de vie : tabac, alcool, chaleur excessive, stress',
				],
				itemsWo: [
					'Qualité bu sperme (quantité, mobilité walla forme bu spermatozoïdes yi doyul)',
					'Varicocèle (yokku bu veines yu testicule)',
					'Infections génitales yu ñu faju leetul',
					'Facteurs yu aju ci mode de vie : tabac, alcool, tàngoor bu bari, stress',
				],
			},
			{
				type: 'text',
				fr: "Dans 20 à 30 % des cas, les causes sont mixtes (les deux partenaires) ou restent inexpliquées malgré des bilans complets — cela ne veut pas dire qu'il n'existe pas de solution, mais que les traitements se concentrent alors sur l'accompagnement de la conception plutôt que sur la cause précise.",
				wo: "Ci 20 ba 30% ci cas yi, causes yi dañuy bokk (ñaari partenaire yi) walla ñu leer ñu ko xamul doonte bilan yu mat. Loolu du tekki ne amul solution, waaye traitements yi dañuy jubbanti ci ndimbal conception bi, du ci cause bi wóor.",
			},
			{
				type: 'heading',
				fr: 'Les examens de fertilité',
				wo: 'Examens fertilité yi',
			},
			{
				type: 'text',
				fr: "Pour la femme, le bilan comprend généralement :",
				wo: "Ngir jigéen ji, bilan bi dafay bokk ci lu bari :",
			},
			{
				type: 'list',
				itemsFr: [
					'Bilan hormonal (FSH, LH, AMH pour évaluer la réserve ovarienne)',
					'Échographie pelvienne (utérus, ovaires)',
					'Hystérosalpingographie (radio pour vérifier que les trompes ne sont pas bouchées)',
					'Suivi de la courbe de température ou de l\'ovulation sur quelques cycles',
				],
				itemsWo: [
					'Bilan hormonal (FSH, LH, AMH ngir xool réserve ovarienne)',
					'Échographie pelvienne (utérus, ovaires)',
					'Hystérosalpingographie (radio ngir xool trompes yi tëjuwuñu)',
					'Wottu température bi walla ovulation ci diirub yenn cycles',
				],
			},
			{
				type: 'text',
				fr: "Pour l'homme, l'examen principal est le spermogramme (analyse de la quantité, de la mobilité et de la forme des spermatozoïdes) — un examen simple, rapide et non invasif qu'il ne faut jamais négliger de faire par gêne ou pudeur.",
				wo: "Ngir góor gi, examen bu njëkk mooy spermogramme (xayma bu quantité, mobilité ak forme bu spermatozoïdes yi) — examen bu yomb, bu gaaw te du metti, warulóo ko bàyyi ndax kersa.",
			},
			{
				type: 'heading',
				fr: 'Solutions et procréation médicalement assistée (PMA)',
				wo: 'Solutions ak PMA (Procréation Médicalement Assistée)',
			},
			{
				type: 'text',
				fr: "Selon la cause identifiée, plusieurs pistes existent, du plus simple au plus spécialisé : stimulation ovarienne par médicaments, chirurgie (pour déboucher des trompes ou retirer des fibromes), insémination artificielle (dépôt de spermatozoïdes préparés dans l'utérus), ou fécondation in vitro (FIV, quand l'ovule et le spermatozoïde sont mis en contact en laboratoire avant d'être replacés dans l'utérus). Ces techniques sont accessibles à Dakar et dans plusieurs capitales de la sous-région (Abidjan, Cotonou), même si les coûts et l'accès restent un frein réel pour beaucoup de couples — se renseigner sur les aides existantes et comparer les structures est un vrai travail à part entière.",
				wo: "Ci lu dëppóo ak cause bi ñu gis, ay pexe am nañu, li dale ci lu yomb ba lu gën a spécialisé : stimulation ovarienne ak garab, chirurgie (ngir ubbi trompes walla génne fibromes), insémination artificielle (dugal spermatozoïdes yu waajal ci utérus bi), walla fécondation in vitro (FIV, bu ovule bi ak spermatozoïde bi dajee ci laboratoire balaa ñu dellusi leen ci utérus bi). Techniques yii am nañu ci Dakar ak ci yeneen capitale yu sous-région bi (Abidjan, Cotonou), doonte coûts yi ak dugg ci mooy jafe-jafe bu wóor ngir ñu bare couples — laaj xibaar ci ndimbal yi am ak comparer structures yi mooy liggéey bu am solo ci boppam.",
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Njuumte : dëgg walla fen ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « L'infertilité est toujours de la faute de la femme. » ✅ Réalité : les causes se répartissent presque également entre les deux partenaires (35-40 % chacun) et 20-30 % sont mixtes ou inexpliquées.\n\n❌ Mythe : « Adopter des remèdes traditionnels avant de consulter ne peut pas faire de mal. » ✅ Réalité : certains retards de traitement peuvent réduire les chances de succès des traitements médicaux — un bilan précoce n'empêche pas d'associer d'autres approches, mais ne doit pas être repoussé trop longtemps.\n\n❌ Mythe : « La PMA garantit toujours une grossesse. » ✅ Réalité : les taux de succès varient selon l'âge et la cause (souvent entre 20 et 40 % par tentative de FIV) — plusieurs cycles sont parfois nécessaires, ce qui demande patience et soutien émotionnel.\n\n❌ Mythe : « Si on n'a pas d'enfant, c'est qu'on ne priait pas assez ou qu'on est puni. » ✅ Réalité : l'infertilité est une réalité médicale, pas une punition — ce discours culpabilisant fait souvent plus de mal que la difficulté elle-même.",
				wo: "❌ Njuumte : « Infertilité mooy toujours njuumte bu jigéen ji. » ✅ Dëgg : causes yi dañuy bokk ci lu tolloo ci ñaari partenaire yi (35-40% ku nekk) te 20-30% dañuy bokk walla ñu leer ñu ko xamul.\n\n❌ Njuumte : « Jëfandikoo garab yu cosaan balaa consultation du am solo. » ✅ Dëgg : yenn retard ci traitement mën na wàññi chances yu réussite bu traitements médicaux — bilan bu gaaw du tere nga boole ak yeneen pexe, waaye warula ko yàgg bu bari.\n\n❌ Njuumte : « PMA dafay wóorale gàtt toujours. » ✅ Dëgg : taux de réussite yi dañuy soppeeku ci at ak cause bi (ci lu bari 20 ba 40% ci njeksante FIV) — yenn yoon dafa laaj bari cycles, loolu laaj muñ ak ndimbal xel.\n\n❌ Njuumte : « Su amuñu doom, mooy ndax duñu ñaan lu doy walla ñu peccu nañu. » ✅ Dëgg : infertilité mooy réalité médicale, du peccu — wax jii buy indi ku bon ci sa bopp dafa gën a metti ci jafe-jafe bi.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Kañ nga wara dem ak kan nga wara laaj',
			},
			{
				type: 'text',
				fr: "Un premier bilan peut être initié par un médecin généraliste ou une sage-femme, qui orientera ensuite vers un·e gynécologue ou un centre spécialisé en PMA si nécessaire. Des centres de procréation médicalement assistée existent à Dakar ainsi que dans plusieurs capitales d'Afrique de l'Ouest (Abidjan, Cotonou). Le répertoire médecins de l'application aide à identifier les spécialistes disponibles. L'infertilité peut aussi être émotionnellement lourde à porter : un soutien psychologique, seul·e ou en couple, et le partage avec d'autres personnes vivant la même situation (groupes de parole, associations) sont des ressources précieuses, pas un aveu de faiblesse.",
				wo: "Bilan bu njëkk mën na ko def médecin généraliste walla sage-femme, ku dina la yóbbu ci gynécologue walla centre spécialisé ci PMA su ko soxlaa. Centre yu PMA am nañu ci Dakar ak ci yeneen capitale yu Afrique de l'Ouest (Abidjan, Cotonou). Répertoire médecins bu application bi dafay dimbali gis specialistes yi nekk. Infertilité mën na dëgg lool ci xel : ndimbal psychologique, sa bopp walla ci ñaar, ak séddoo ak ñeneen ñuy dund melo mu nekk (groupes de parole, associations) mooy ressources yu am solo, du wone ne dangaa néew doole.",
			},
			{
				type: 'quote',
				fr: '"L\'infertilité n\'est pas une honte. C\'est une réalité médicale qui mérite respect, empathie et accompagnement."',
				wo: '"Infertilité dëkk na ress. Dafa réalité médicale bu am droit ci respect, empathie ak accompagnement."',
			},
			{
				type: 'tip',
				fr: "Soutien psychologique : l'infertilité peut être émotionnellement difficile, pour toi comme pour ton couple. N'hésite pas à rejoindre des groupes de parole ou à consulter un·e psychologue — en parler n'aggrave jamais la situation, au contraire.",
				wo: "Soutien psychologique : infertilité mën na dëgg ci xel, ngir yaw ak sa couple. Bul tiit boole ak groupes de parole walla laaj psychologue — wax ci mbir mi du gën a yàq xaalis bi, dafa koy gën a woyofal.",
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
		readTime: '16 min',
		author: 'Dr. Cheikh Diop, Médecin généraliste',
		authorWo: 'Dr. Cheikh Diop, Médecin généraliste',
		rating: 4.6,
		readers: 892,
		featured: true,
		tags: ['Maladies chroniques', 'Diabète', 'Hypertension', 'Drépanocytose'],
		tagsWo: ['Maladies chroniques', 'Diabète', 'Hypertension', 'Drépanocytose'],
		content: [
			{
				type: 'heading',
				fr: 'Vivre avec une maladie chronique',
				wo: 'Dund ak maladie chronique',
			},
			{
				type: 'text',
				fr: "Une maladie chronique (diabète, hypertension, drépanocytose, maladie thyroïdienne...) ne t'empêche pas d'avoir une vie reproductive saine. Avec un suivi adapté et un dialogue régulier avec ton médecin, tu peux gérer ton cycle, ta contraception, ta fertilité et même une grossesse en toute sécurité. La clé est l'anticipation : plus une maladie chronique est bien équilibrée avant une grossesse, moins les risques sont élevés pour toi et pour le bébé.",
				wo: "Maladie chronique (diabète, hypertension, drépanocytose, feebaru thyroïde...) du la tere am vie reproductive bu saf. Ak suivi bu am solo ak waxtaan bu sax ak sa dokkeer, mën nga gérer sa cycle, sa contraception, sa fertilité te wax gàtt ci sécurité. Caabi bi mooy waajal njëkk : su maladie chronique bi ëqu bu baax balaa gàtt, risques yi gën nañu a néew ngir yaw ak doom ji.",
			},
			{
				type: 'heading',
				fr: 'Diabète et santé reproductive',
				wo: 'Diabète ak santé reproductive',
			},
			{
				type: 'list',
				itemsFr: [
					'Cycles menstruels parfois irréguliers si le diabète est mal équilibré',
					'Infections vaginales fréquentes (candidoses), favorisées par un excès de sucre',
					'Risque accru pendant la grossesse (diabète gestationnel, bébé de poids élevé)',
					'Gestion : contrôler la glycémie régulièrement, alimentation équilibrée, consultation pré-conceptionnelle si projet bébé pour ajuster le traitement avant de concevoir',
				],
				itemsWo: [
					'Cycles menstruels léegi jubadi su diabète bi ëquwul bu baax',
					'Infections vaginales yu gën a am (candidoses), yu excès sucre di yombal',
					'Risque bu yokku ci diirub gàtt (diabète gestationnel, doom ju am peesu bu réy)',
					'Gestion : contrôler glycémie bu sax, lekk bu équilibré, consultation pré-conceptionnelle su bëgg doom ngir jubbanti garab bi balaa ëmb',
				],
			},
			{
				type: 'heading',
				fr: 'Hypertension artérielle',
				wo: 'Hypertension artérielle',
			},
			{
				type: 'list',
				itemsFr: [
					'Certaines pilules contraceptives (œstrogènes) sont contre-indiquées et doivent être remplacées par des alternatives sans risque',
					'Risque de pré-éclampsie pendant la grossesse, à surveiller de près',
					'Gestion : préférer implant, DIU ou méthodes sans œstrogènes, suivi médical rapproché en cas de grossesse, contrôle régulier de la tension',
				],
				itemsWo: [
					'Yenn pilules contraceptives (œstrogènes) contre-indiquées lañu te dañu leen war a wuutu ak alternatives yu ñàkk risque',
					'Risque pré-éclampsie ci diirub gàtt, war nañu ko saytu bu jege',
					'Gestion : tànnal implant, DIU walla méthodes yu ñàkk œstrogènes, suivi médical bu jege su gàtt, contrôler tension bu sax',
				],
			},
			{
				type: 'heading',
				fr: 'Drépanocytose',
				wo: 'Drépanocytose',
			},
			{
				type: 'text',
				fr: "La drépanocytose est particulièrement courante en Afrique de l'Ouest (le trait drépanocytaire touche 10 à 40% de la population selon les régions). Elle peut rendre les cycles plus douloureux et rendre la grossesse plus à risque (crises vaso-occlusives, anémie sévère). Le dépistage du partenaire avant une grossesse est essentiel : si les deux parents sont porteurs du trait, le risque que l'enfant soit atteint de la maladie existe et mérite un conseil génétique.",
				wo: "Drépanocytose dafa bari lool ci Afrik sowu jant (trait drépanocytaire dafay laal 10 ba 40% population bi ci ay gox). Mën na tax cycles yi gën a metti te gàtt bi gën a am risque (crises vaso-occlusives, anémie bu tar). Dépistage àndandoo balaa gàtt am na solo lool : su ñaari waajur yi am trait bi, risque doom ji am feebar bi am na te yelloo na conseil génétique.",
			},
			{
				type: 'list',
				itemsFr: [
					'Hydratation maximale, surtout en saison chaude',
					'Éviter les déclencheurs de crises (froid intense, effort violent, déshydratation)',
					'Suivi spécialisé pendant la grossesse, en lien avec un centre référent',
					'Conseil génétique avant conception si les deux partenaires sont porteurs',
				],
				itemsWo: [
					'Naan ndox bu bari, rawatina ci jamono tàng',
					'Moytul déclencheurs crises (sedd bu tar, jëf bu doole, ñàkk ndox)',
					'Suivi spécialisé ci diirub gàtt, ak centre référent',
					'Conseil génétique balaa conception su ñaari àndandoo am trait bi',
				],
			},
			{
				type: 'heading',
				fr: 'Astuces pour bien gérer sa maladie chronique',
				wo: 'Ay digal ngir yóbbu bu baax sa maladie chronique',
			},
			{
				type: 'list',
				itemsFr: [
					'Garde une liste à jour de tes traitements et montre-la à chaque nouveau soignant',
					'Ne stoppe jamais un traitement de toi-même, même si tu te sens mieux',
					'Prépare tes questions avant chaque rendez-vous : elles sont trop vite oubliées sur le moment',
					'Si tu envisages une grossesse, parles-en des mois à l\'avance à ton médecin — pas après le test positif',
					'Implique ton entourage : savoir reconnaître les signes d\'une crise peut sauver du temps précieux',
				],
				itemsWo: [
					'Denc lëkkalekaay bu sa garab yi te won ko ci soignant bu bees bu nekk',
					'Bul dëddu benn garab sa bopp, doonte yaram bi dafa gën',
					'Waajal sa laaj balaa rendez-vous bu nekk : dañuy fàtte gaaw ci waxtu bi',
					'Su nga di xalaat ci gàtt, waxal ko ay weer balaa ak sa dokkeer — du ginnaaw test bi positif',
					'Boole sa waa kër : xam xàmmee siin crise bu am solo mën na musal jamono bu jariñ',
				],
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Une maladie chronique empêche d'avoir des enfants. »\n✅ Réalité : La grande majorité des femmes avec une maladie chronique bien suivie ont des grossesses qui se déroulent normalement. La clé est la préparation, pas le renoncement.\n\n❌ Mythe : « Il faut arrêter tous ses médicaments dès qu'on veut être enceinte. »\n✅ Réalité : Certains traitements doivent être ajustés (jamais arrêtés seule), et cela se prépare avec le médecin avant la conception, pas de manière brutale.\n\n❌ Mythe : « Le trait drépanocytaire, c'est la même chose que la maladie. »\n✅ Réalité : Être porteur du trait ne signifie pas être malade — mais il est important de le savoir avant une grossesse pour évaluer le risque pour l'enfant.",
				wo: "❌ Fen : « Maladie chronique dafay tere am doom. »\n✅ Dëgg : Lu bari lool ci jigéen ñi am maladie chronique bu ñu toppee bu baax dañuy am gàtt buy jaar bu normal. Caabi bi mooy waajal, du bàyyi.\n\n❌ Fen : « War nga dakkal say garab yépp bu nga bëggee am gàtt. »\n✅ Dëgg : Yenn garab dañu war a jubbanti (du dakkal sa bopp mukk), te loolu dañu koy waajal ak dokkeer balaa conception, du ci coobare.\n\n❌ Fen : « Trait drépanocytaire, moom la ak feebar bi. »\n✅ Dëgg : Am trait bi du tekki nga feebar : waaye am na solo xam ko balaa gàtt ngir saytu risque doom ji.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Ton médecin généraliste assure le suivi de routine de ta maladie chronique et peut t'orienter vers un spécialiste (diabétologue, cardiologue, hématologue) si besoin. Avant tout projet de grossesse, une consultation pré-conceptionnelle dédiée est essentielle pour ajuster les traitements et évaluer les risques. Pendant la grossesse, un suivi conjoint avec ta sage-femme ou ta gynécologue permet une prise en charge coordonnée. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver les bons interlocuteurs près de chez toi.",
				wo: "Sa dokkeer généraliste moo di def suivi routine bu sa maladie chronique te mën na la yóbbu ci spécialiste (diabétologue, cardiologue, hématologue) su soxla. Balaa projet gàtt, consultation pré-conceptionnelle am na solo lool ngir jubbanti garab yi te saytu risques yi. Ci diirub gàtt, suivi ak sa sage-femme walla sa gynécologue dafay tax topptoo bu jub. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis moroom yu jub jege sa kër.",
			},
			{
				type: 'warning',
				fr: "Important : Si tu as une maladie chronique et veux tomber enceinte, consulte AVANT d'essayer. Certains médicaments doivent être ajustés, et un bilan de départ protège ta santé et celle du bébé.",
				wo: 'Important : Su am nga maladie chronique te bëgg nga gàtt, consultez CI ANVAN essayer. Yenn médicaments dañu war ajuster, te bilan bu njëkk dafay aar sa wér ak wéru doom ji.',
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
		readTime: '18 min',
		author: 'Dr. Awa Cissé, Oncologue gynécologue',
		authorWo: 'Dr. Awa Cissé, Oncologue gynécologue',
		rating: 4.9,
		readers: 3245,
		featured: true,
		tags: ['Cancer', 'Col utérus', 'HPV', 'Vaccination', 'Dépistage', 'Prévention'],
		tagsWo: ['Cancer', 'Col utérus', 'HPV', 'Vaccination', 'Dépistage', 'Jiitu'],
		content: [
			{
				type: 'heading',
				fr: 'Un cancer évitable : comprendre le cancer du col',
				wo: 'Cancer bu mën jiitu : xam cancer col bi',
			},
			{
				type: 'text',
				fr: 'Le cancer du col de l\'utérus est le cancer le plus fréquent chez les femmes en Afrique subsaharienne. Chaque année, plus de 100 000 nouveaux cas sont diagnostiqués sur le continent. Pourtant, c\'est l\'un des rares cancers qui peut être presque entièrement évité grâce à la vaccination et au dépistage.',
				wo: 'Cancer col utérus bi mooy cancer bu gën a am ci jigéen yi ci Afrique subsaharienne. Bénn at, gën ci 100 000 cas yu bees dañu ko diagnostiquer ci continent bi. Waaye, mooy benn ci cancer yi mën presque yëpp jiitu ndax vaccination ak dépistage.',
			},
			{
				type: 'heading',
				fr: 'Le HPV : la cause principale',
				wo: 'HPV bi : cause bu njëkk',
			},
			{
				type: 'text',
				fr: 'Le Papillomavirus Humain (HPV) est un virus très courant transmis par contact sexuel. 70 à 80% des femmes seront en contact avec le HPV au cours de leur vie. Dans la plupart des cas, le corps élimine le virus naturellement. Mais certains types de HPV (16 et 18 surtout) peuvent provoquer des lésions qui, sans traitement, évoluent en cancer en 10-20 ans.',
				wo: 'Papillomavirus Humain (HPV) dafa virus bu gën a am bu transmission par contact sexuel. 70 ba 80% jigéen yi dañu am ci contact ak HPV ci seen vie. Ci plupart cas yi, yaram bi dafa éliminer virus bi naturellement. Waaye yenn types HPV (16 ak 18 surtout) mën nañu jaar lésions yi, su amul traitement, dañu évoluer ci cancer ci 10-20 at.',
			},
			{
				type: 'warning',
				fr: 'Le HPV est souvent silencieux : on peut être porteuse du virus pendant des années sans aucun symptôme. C\'est pourquoi le dépistage régulier est vital.',
				wo: 'HPV bi gën na dëgg ci nëbb : mën nga am virus bi ci at yu bari te amul aucun symptôme. Mooy tax dépistage régulier bu am solo lool.',
			},
			{
				type: 'heading',
				fr: 'La vaccination HPV : la meilleure protection',
				wo: 'Vaccination HPV : protection bu gën a baax',
			},
			{
				type: 'text',
				fr: 'Le vaccin HPV est l\'arme la plus efficace. Il protège contre les types de HPV responsables de 70% des cancers du col.',
				wo: 'Vaccin HPV mooy arme bu gën a efficace. Dafa jafe ci types HPV yi responsables 70% cancers col.',
			},
			{
				type: 'heading',
				fr: 'Qui peut se faire vacciner ?',
				wo: 'Kan mën na vaccination ?',
			},
			{
				type: 'list',
				itemsFr: [
					'Idéalement : filles de 9-14 ans (avant le premier rapport sexuel)',
					'Possible jusqu\'à 26 ans (bénéfice même si déjà active sexuellement)',
					'2 doses suffisent chez les 9-14 ans',
				],
				itemsWo: [
					'Idéalement : doom jigéen 9-14 at (ci anvan premier rapport sexuel)',
					'Possible ba 26 at (bénéfice waaye su active sexuellement)',
					'2 doses suffisent ci 9-14 at',
				],
			},
			{
				type: 'heading',
				fr: 'Où se faire vacciner au Sénégal et en Afrique de l\'Ouest ?',
				wo: 'Foofu vaccination ci Sénégal ak Afrique de l\'Ouest ?',
			},
			{
				type: 'list',
				itemsFr: [
					'Centres de santé de quartier',
					'Programmes nationaux de vaccination (souvent gratuit)',
					'Campagnes de vaccination en milieu scolaire',
				],
				itemsWo: [
					'Centres de santé ci quartier',
					'Programmes nationaux vaccination (souvent gratuit)',
					'Campagnes vaccination ci écoles yi',
				],
			},
			{
				type: 'heading',
				fr: 'Le dépistage : ton filet de sécurité',
				wo: 'Dépistage bi : sa filet sécurité',
			},
			{
				type: 'text',
				fr: 'Même vaccinée, le dépistage régulier reste important. Il existe plusieurs méthodes :',
				wo: 'Waaye su vaccination, dépistage régulier dafa am solo. Am na plusieurs méthodes :',
			},
			{
				type: 'list',
				itemsFr: [
					'Frottis cervico-vaginal (test Pap) : prélèvement de cellules du col, examinées au microscope. Recommandé tous les 3 ans dès 25 ans.',
					'Test HPV : recherche directe du virus. Plus sensible que le frottis. Tous les 5 ans.',
					'IVA (Inspection Visuelle à l\'Acide acétique) : méthode simple utilisée en Afrique de l\'Ouest. Le professionnel applique du vinaigre sur le col et observe les réactions. Résultat immédiat. Disponible dans les centres de santé de base.',
					'Colposcopie : examen approfondi si le dépistage est positif.',
				],
				itemsWo: [
					'Frottis cervico-vaginal (test Pap) : jël cellules col bi, gis ci microscope. Recommandé tous les 3 at dès 25 at.',
					'Test HPV : wut virus bi directement. Gën a sensible ci frottis. Tous les 5 at.',
					'IVA (Inspection Visuelle Acide acétique) : méthode bu simple bu jëfandiku ci Afrique de l\'Ouest. Professionnel bi dafa jox vinaigre ci col bi te gis réactions yi. Résultat leegi leegi. Am na ci centres de santé.',
					'Colposcopie : examen bu jege su dépistage bi positif.',
				],
			},
			{
				type: 'heading',
				fr: 'Signes d\'alerte à ne pas ignorer',
				wo: 'Signes d\'alerte bu waroo nëbb',
			},
			{
				type: 'list',
				itemsFr: [
					'Saignements entre les règles ou après les rapports sexuels',
					'Pertes vaginales anormales (odeur forte, couleur inhabituelle)',
					'Douleurs pelviennes persistantes',
					'Douleurs pendant les rapports sexuels',
					'Saignements après la ménopause',
					'Pertes de sang ou de liquide malodorant',
				],
				itemsWo: [
					'Saignements ci diggante règles walla après rapports sexuels',
					'Pertes vaginales anormales (odeur bu rafet, couleur bu am benn)',
					'Douleurs pelviennes bu dëkk',
					'Douleurs ci temps rapports sexuels',
					'Saignements après ménopause',
					'Pertes deret walla liquide bu sèn',
				],
			},
			{
				type: 'heading',
				fr: 'Traitement : plus tôt, mieux c\'est',
				wo: 'Traitement : su gën a gàw, gën na baax',
			},
			{
				type: 'heading',
				fr: 'Lésions précancéreuses (avant le cancer)',
				wo: 'Lésions précancéreuses (ci anvan cancer)',
			},
			{
				type: 'list',
				itemsFr: [
					'Cryothérapie (traitement par le froid) — disponible dans les centres de santé',
					'LEEP (excision électrique) — en hôpital',
					'Taux de guérison : presque 100% si traité tôt',
				],
				itemsWo: [
					'Cryothérapie (traitement par sedd) — am na ci centres de santé',
					'LEEP (excision électrique) — ci hôpital',
					'Taux guérison : presque 100% su traité gàw',
				],
			},
			{
				type: 'heading',
				fr: 'Cancer déclaré',
				wo: 'Cancer bu ànd',
			},
			{
				type: 'list',
				itemsFr: [
					'Chirurgie (hystérectomie)',
					'Radiothérapie',
					'Chimiothérapie',
					'Survie à 5 ans : 90% au stade 1, 60% au stade 2',
				],
				itemsWo: [
					'Chirurgie (hystérectomie)',
					'Radiothérapie',
					'Chimiothérapie',
					'Survie 5 at : 90% ci stade 1, 60% ci stade 2',
				],
			},
			{
				type: 'heading',
				fr: 'Centres de traitement en Afrique de l\'Ouest',
				wo: 'Centres traitement ci Afrique de l\'Ouest',
			},
			{
				type: 'list',
				itemsFr: [
					'CHU Aristide Le Dantec & Hôpital Dalal Jamm (Dakar)',
					'CHU Yalgado Ouédraogo (Ouagadougou)',
					'CHU de Treichville (Abidjan)',
				],
				itemsWo: [
					'CHU Aristide Le Dantec & Hôpital Dalal Jamm (Dakar)',
					'CHU Yalgado Ouédraogo (Ouagadougou)',
					'CHU de Treichville (Abidjan)',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Avoir le HPV signifie qu'on a été infidèle ou qu'on aura forcément un cancer. »\n✅ Réalité : Le HPV est extrêmement courant (70-80% des femmes le rencontrent) et un seul partenaire suffit pour l'attraper. Dans la grande majorité des cas, le corps l'élimine seul sans aucune conséquence.\n\n❌ Mythe : « Le frottis ou l'IVA, c'est douloureux et humiliant. »\n✅ Réalité : L'examen dure quelques minutes, il est inconfortable mais pas douloureux, et il est pratiqué par des professionnelles habituées. Quelques minutes de gêne contre des années de tranquillité.\n\n❌ Mythe : « Le vaccin HPV rend stérile ou incite à la sexualité précoce. »\n✅ Réalité : Aucune étude n'a jamais montré d'effet sur la fertilité ni sur le comportement. Le vaccin protège simplement contre un virus responsable de cancers.\n\n❌ Mythe : « Si j'ai un résultat de dépistage anormal, c'est que j'ai un cancer. »\n✅ Réalité : Un résultat anormal signale le plus souvent des lésions précancéreuses, qui se traitent simplement avec près de 100% de guérison. C'est exactement le but du dépistage : agir AVANT le cancer.",
				wo: "❌ Fen : « Am HPV day wone ne dangaa def njaaloo walla dangay am cancer bu wóor. »\n✅ Dëgg : HPV dafa bari lool (70-80% jigéen yi dañu koy gis) te benn àndandoo doy na ngir ko am. Ci li ëpp, yaram bi day génne ko boppam bu ñàkk benn njeexit.\n\n❌ Fen : « Frottis walla IVA, dafay metti te dafay ruslu. »\n✅ Dëgg : Seetukaay bi ay minutes rekk la, dafa jafe tuuti waaye du metti, te ay professionnelles yu ko miin ñoo koy def. Ay minutes yu jafe ci kanam ay at yu jàmm.\n\n❌ Fen : « Vaccin HPV dafay tere am doom walla xiir ci jaxaan bu jëkk. »\n✅ Dëgg : Benn étude musul wone effet ci fertilité walla ci jikko. Vaccin bi dafay aar rekk ci virus buy jur cancers.\n\n❌ Fen : « Su sama résultat dépistage bon, cancer laa am. »\n✅ Dëgg : Résultat bu bon dafay wone li ëpp lésions précancéreuses, yu ñuy faj bu yomb ak lu jege 100% wér. Loolu mooy bëgg-bëggu dépistage : jëf BALAA cancer bi.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Pour le dépistage (frottis, IVA), rends-toi dans un centre de santé, une maternité ou chez un(e) gynécologue — l'IVA est disponible dans de nombreux centres de base et donne un résultat immédiat. Pour la vaccination des filles de 9 à 14 ans, renseigne-toi auprès du centre de santé de quartier ou du programme national de vaccination. En cas de résultat anormal ou de signe d'alerte, ne tarde pas : demande une orientation vers une structure équipée pour la colposcopie ou le traitement des lésions. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour localiser rapidement une structure proche.",
				wo: "Ngir dépistage (frottis, IVA), jëm ci centre de santé, maternité walla gynécologue — IVA am na ci centres yu bari te dafay jox résultat ci saa si. Ngir vaccination doom yu jigéen yu 9 ba 14 at, laajal ci centre de santé bu quartier bi walla programme national vaccination. Su résultat bu bon walla siin alerte amee, bul yeex : laajal ndimbal jëm ci structure bu am colposcopie walla faj lésions yi. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis gaaw structure bu jege.",
			},
			{
				type: 'tip',
				fr: 'Conseil pratique : Tu peux te faire dépister gratuitement lors des campagnes nationales de dépistage (Octobre Rose, Journée de la Femme). Renseigne-toi auprès de ton centre de santé.',
				wo: 'Conseil pratique : Mën nga dépistage gratuit ci campagnes nationales (Octobre Rose, Journée Femme). Laaj ci sa centre de santé.',
			},
			{
				type: 'quote',
				fr: '"Le cancer du col n\'est pas une fatalité. Avec la vaccination et le dépistage, nous pouvons l\'éliminer de nos communautés." — OMS Afrique',
				wo: '"Cancer col bi dëkk na fatalité. Ak vaccination ak dépistage, mën nañu ko yépp ci seen gox." — OMS Afrique',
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
		readTime: '19 min',
		author: 'Dr. Ndèye Fatou Kane, Oncologue sénologue',
		authorWo: 'Dr. Ndèye Fatou Kane, Oncologue sénologue',
		rating: 4.9,
		readers: 4567,
		featured: true,
		tags: ['Cancer du sein', 'Autopalpation', 'Dépistage', 'Mammographie', 'Prévention'],
		tagsWo: ['Cancer sein', 'Autopalpation', 'Dépistage', 'Mammographie', 'Jiitu'],
		content: [
			{
				type: 'heading',
				fr: 'Le cancer du sein en Afrique de l\'Ouest',
				wo: 'Cancer sein bi ci Afrique de l\'Ouest',
			},
			{
				type: 'text',
				fr: 'Le cancer du sein est le cancer le plus fréquent chez les femmes dans le monde, et sa fréquence augmente rapidement en Afrique de l\'Ouest. En Afrique subsaharienne, il est souvent diagnostiqué à un stade avancé (60-70% des cas) en raison du manque de dépistage, ce qui réduit les chances de guérison. Diagnostiqué tôt, il se guérit dans plus de 90% des cas.',
				wo: 'Cancer sein bi mooy cancer bu gën a am ci jigéen yi ci àdduna bi, te dafa yàgg gàw ci Afrique de l\'Ouest. Ci Afrique subsaharienne, gën nañu ko diagnostiquer ci stade bu jege (60-70% cas yi) ndax dépistage amul, mooy tax chances guérison yi diminuent. Su ñu ko gis gàw, dafa wér ci gën ci 90% cas yi.',
			},
			{
				type: 'warning',
				fr: 'Chiffre clé : En Afrique de l\'Ouest, les femmes sont diagnostiquées en moyenne 10 ans plus tôt qu\'en Europe (40-49 ans vs 50-60 ans). Le dépistage précoce est donc crucial dès 30 ans.',
				wo: 'Chiffre clé : Ci Afrique de l\'Ouest, jigéen yi dañu diagnostiquer 10 at gëna gàw ci Europe (40-49 at vs 50-60 at). Mooy tax dépistage bu gàw am solo lool dès 30 at.',
			},
			{
				type: 'heading',
				fr: 'L\'autopalpation : ton premier outil de dépistage',
				wo: 'Autopalpation : sa premier outil dépistage',
			},
			{
				type: 'text',
				fr: 'L\'autopalpation mammaire est un geste simple que chaque femme peut faire chez elle, une fois par mois, 5-7 jours après la fin des règles (ou à date fixe si ménopausée). Ce n\'est pas un diagnostic, mais elle permet de détecter des changements inhabituels.',
				wo: 'Autopalpation mammaire dafa geste bu simple bu yëpp jigéen mën def ci kër, benn ci weer, 5-7 jours après fin règles (walla ci date fixe su ménopausée). Dëkk na diagnostic, waaye dafa permettre gis changements yu am benn.',
			},
			{
				type: 'heading',
				fr: 'Comment pratiquer l\'autopalpation en 5 étapes',
				wo: 'Naka la autopalpation ci 5 étapes',
			},
			{
				type: 'list',
				itemsFr: [
					'Étape 1 — Observation : Devant un miroir, bras le long du corps, puis levés. Observe la forme, la taille, la symétrie de tes seins. Cherche : rougeurs, peau d\'orange, rétraction du mamelon.',
					'Étape 2 — Palpation debout : Main droite palpant le sein gauche (et inversement). Utilise la pulpe des 3 doigts du milieu. Effectue des mouvements circulaires fermes mais doux, du mamelon vers l\'extérieur.',
					'⬆ Étape 3 — Aisselle : Palpe la zone sous l\'aisselle à la recherche de ganglions (petites boules dures).',
					'Étape 4 — Allongée : Allonge-toi, un coussin sous l\'épaule du côté examiné. Répète les mouvements circulaires. La position allongée permet de mieux sentir les tissus profonds.',
					'Étape 5 — Mamelon : Presse doucement le mamelon pour vérifier s\'il y a un écoulement (liquide transparent, sanglant ou jaunâtre).',
				],
				itemsWo: [
					'Étape 1 — Gis : Ci kanam miroir, loxo yi ci sa yaram, te ci kaw. Gis forme, taille, symétrie sa seins yi. Wut : rougeurs, peau d\'orange, rétraction mamelon.',
					'Étape 2 — Palpation taxaw : Loxo bu ndamal palper sein bu cammooñ (te inversement). Jëfandiku pulpe 3 baaraam yi ci digg. Def mouvements circulaires bu dëgg waaye doux, ci mamelon ba ci biti.',
					'⬆ Étape 3 — Suf loxo : Palpe zone suf loxo ci wut ganglions (ndaw boules bu dëgg).',
					'Étape 4 — Tëdd : Tëdd, coussin ci suf épaule bu côté bi nga gis. Def mouvements circulaires yi. Position tëdd dafa permettre gën a gis tissus bu jege.',
					'Étape 5 — Mamelon : Presse douceur mamelon bi ngir gis su am écoulement (liquide bu kër, deret walla bu souf).',
				],
			},
			{
				type: 'heading',
				fr: 'Facteurs de risque',
				wo: 'Facteurs risque',
			},
			{
				type: 'heading',
				fr: 'Facteurs non modifiables',
				wo: 'Facteurs bu mënul soppi',
			},
			{
				type: 'list',
				itemsFr: [
					'Âge (risque augmente après 40 ans)',
					'Antécédents familiaux (mère, sœur, tante)',
					'Premières règles précoces (avant 12 ans)',
					'Ménopause tardive (après 55 ans)',
					'Mutations génétiques (BRCA1/BRCA2)',
				],
				itemsWo: [
					'Yoon (risque yàgg après 40 at)',
					'Antécédents famille (yaay, mag jigéen, tante)',
					'Premières règles bu gàw (ci anvan 12 at)',
					'Ménopause bu yàgg (après 55 at)',
					'Mutations génétiques (BRCA1/BRCA2)',
				],
			},
			{
				type: 'heading',
				fr: 'Facteurs modifiables',
				wo: 'Facteurs bu mën soppi',
			},
			{
				type: 'list',
				itemsFr: [
					'Obésité (surtout après la ménopause)',
					'Sédentarité',
					'Consommation d\'alcool',
					'Tabagisme',
					'Absence d\'allaitement',
					'Traitement hormonal prolongé',
				],
				itemsWo: [
					'Obésité (surtout après ménopause)',
					'Sédentarité',
					'Naan alkol',
					'Tabagisme',
					'Amul allaitement',
					'Traitement hormonal bu yàgg',
				],
			},
			{
				type: 'heading',
				fr: 'Dépistage médical',
				wo: 'Dépistage médical',
			},
			{
				type: 'list',
				itemsFr: [
					'Examen clinique des seins : par un professionnel de santé, au moins 1 fois par an à partir de 30 ans.',
					'Mammographie : radiographie des seins. Recommandée tous les 2 ans à partir de 40-50 ans. Disponible dans les hôpitaux régionaux et cliniques spécialisées.',
					'Échographie mammaire : complément utile chez les femmes jeunes (seins plus denses). Souvent plus accessible que la mammographie en Afrique de l\'Ouest.',
					'Test génétique BRCA : recommandé si fort historique familial. Disponible dans certains centres spécialisés.',
				],
				itemsWo: [
					'Examen clinique seins : professionnel de santé, au moins 1 fois ci at dès 30 at.',
					'Mammographie : radiographie seins yi. Recommandée tous les 2 at dès 40-50 at. Am na ci hôpitaux régionaux ak cliniques spécialisées.',
					'Échographie mammaire : complément utile ci jigéen yi ndaw (seins bu gën a dense). Souvent gën accessible ci mammographie ci Afrique de l\'Ouest.',
					'Test génétique BRCA : recommandé su am historique familial bu rafet. Am na ci certains centres spécialisés.',
				],
			},
			{
				type: 'heading',
				fr: 'Signes d\'alerte : consulte rapidement',
				wo: 'Signes d\'alerte : consultez bu gàw',
			},
			{
				type: 'list',
				itemsFr: [
					'Boule ou épaississement dans le sein ou sous l\'aisselle',
					'Changement de taille ou de forme d\'un sein',
					'Rétraction ou inversion du mamelon',
					'Peau d\'orange, rougeur ou ulcération',
					'Écoulement spontané du mamelon (surtout sanglant)',
					'Douleur localisée persistante dans un sein',
				],
				itemsWo: [
					'Boule walla épaississement ci sein walla suf loxo',
					'Changement taille walla forme benn sein',
					'Rétraction walla inversion mamelon',
					'Peau d\'orange, rougeur walla ulcération',
					'Écoulement spontané mamelon (surtout deret)',
					'Douleur localisée bu dëkk ci benn sein',
				],
			},
			{
				type: 'heading',
				fr: 'Traitements disponibles',
				wo: 'Traitements yi am',
			},
			{
				type: 'heading',
				fr: 'Chirurgie',
				wo: 'Chirurgie',
			},
			{
				type: 'list',
				itemsFr: [
					'Tumorectomie (retrait de la tumeur seule)',
					'Mastectomie (retrait du sein) — reconstruction possible',
				],
				itemsWo: [
					'Tumorectomie (enlever tumeur bi rekk)',
					'Mastectomie (enlever sein bi) — reconstruction possible',
				],
			},
			{
				type: 'heading',
				fr: 'Traitements complémentaires',
				wo: 'Traitements complémentaires',
			},
			{
				type: 'list',
				itemsFr: [
					'Chimiothérapie (avant ou après chirurgie)',
					'Radiothérapie',
					'Hormonothérapie (pour cancers hormonodépendants)',
					'Thérapies ciblées',
				],
				itemsWo: [
					'Chimiothérapie (ci anvan walla après chirurgie)',
					'Radiothérapie',
					'Hormonothérapie (pour cancers hormonodépendants)',
					'Thérapies ciblées',
				],
			},
			{
				type: 'heading',
				fr: 'Centres de référence en Afrique de l\'Ouest',
				wo: 'Centres référence ci Afrique de l\'Ouest',
			},
			{
				type: 'list',
				itemsFr: [
					'Institut Joliot-Curie (Dakar) — référence régionale',
					'Hôpital Dalal Jamm (Dakar)',
					'CHU de Cocody (Abidjan)',
					'Hôpital National de Niamey',
				],
				itemsWo: [
					'Institut Joliot-Curie (Dakar) — référence régionale',
					'Hôpital Dalal Jamm (Dakar)',
					'CHU de Cocody (Abidjan)',
					'Hôpital National Niamey',
				],
			},
			{
				type: 'heading',
				fr: 'Protection au quotidien',
				wo: 'Jafe bésnéew',
			},
			{
				type: 'list',
				itemsFr: [
					'Alimentation riche en fruits, légumes, fibres (nos plats locaux sont parfaits !)',
					'Activité physique : 30 min/jour (marche, ménage, danse)',
					'Allaiter si possible (réduit le risque de 4% par 12 mois)',
					'Maintenir un poids sain',
					'Limiter l\'alcool',
					'Autopalpation mensuelle + examen clinique annuel',
				],
				itemsWo: [
					'Lekk bu bari fruits, légumes, fibres (seen lekk local yi parfait lañu !)',
					'Activité physique : 30 min/bës (tukki, jox kër, fecc)',
					'Allaiter su mën (diminuer risque 4% ci 12 weer)',
					'Dëkk poids bu saf',
					'Diminuer alkol',
					'Autopalpation ci weer + examen clinique ci at',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Trouver une boule dans le sein signifie forcément un cancer. »\n✅ Réalité : La grande majorité des boules détectées sont bénignes (kystes, fibroadénomes). Mais seul un examen médical peut le confirmer — d'où l'importance de consulter sans paniquer ni attendre.\n\n❌ Mythe : « Le cancer du sein ne touche que les femmes âgées ou celles qui ont des antécédents familiaux. »\n✅ Réalité : En Afrique de l'Ouest, il touche souvent des femmes de 40-49 ans, et la plupart des femmes diagnostiquées n'ont aucun antécédent familial.\n\n❌ Mythe : « Une mastectomie signifie la fin de la féminité. »\n✅ Réalité : La reconstruction mammaire existe, et de nombreuses femmes témoignent d'une vie pleine après le traitement. La féminité ne se résume pas à un organe.\n\n❌ Mythe : « Les traitements traditionnels peuvent guérir le cancer du sein si on y croit. »\n✅ Réalité : Aucun remède traditionnel n'a démontré d'efficacité contre le cancer. Les retards de traitement liés à ces recours sont l'une des premières causes de diagnostic tardif en Afrique de l'Ouest — chaque mois compte.",
				wo: "❌ Fen : « Gis boyoyoy ci wéñ day tekki cancer bu wóor. »\n✅ Dëgg : Lu bari lool ci boyoyoy yi ñuy gis du dara (kystes, fibroadénomes). Waaye seetukaay médical rekk moo mëna wóoral — moo tax woolu bu ñàkk tiit te bu ñàkk yaakaar am solo.\n\n❌ Fen : « Cancer wéñ dafay laal rekk jigéen yu mag walla yu am antécédents famille. »\n✅ Dëgg : Ci Afrik sowu jant, dafay laal lu bari jigéen yu 40-49 at, te lu ëpp ci jigéen ñi ñu diagnostiqué amuñu benn antécédent famille.\n\n❌ Fen : « Mastectomie day tekki jeexitalu jigéenu. »\n✅ Dëgg : Reconstruction wéñ am na, te jigéen yu bari dañuy seede dund gu mat ginnaaw traitement bi. Jigéenu du benn cér rekk.\n\n❌ Fen : « Garab yu cosaan mën nañu faj cancer wéñ su nga ci gëmee. »\n✅ Dëgg : Benn garab cosaan musul wone njariñ ci cancer. Yeex traitement yu aju ci yoon yooyu ñoo bokk ci siin yu njëkk yu diagnostic bu yeex ci Afrik sowu jant — weer wu nekk am na solo.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Si tu détectes un changement à l'autopalpation, consulte d'abord une sage-femme, un médecin généraliste ou un centre de santé, qui t'orientera si besoin vers un service spécialisé pour échographie ou mammographie. En cas de diagnostic confirmé, les centres de référence listés plus haut assurent la prise en charge complète, et des associations de patientes offrent soutien moral et accompagnement pratique — tu n'as pas à traverser cela seule. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour localiser une structure proche, et n'attends jamais qu'une boule « disparaisse toute seule ».",
				wo: "Su nga gisee coppite ci autopalpation, woolu njëkk sage-femme, médecin généraliste walla centre de santé, ñu yóbbu la su soxla ci service spécialisé ngir échographie walla mammographie. Su diagnostic bi wóoree, centres référence yi ñu lim ci kaw dañuy yor topptoo bu mat, te associations jigéen ñu am cancer dañuy jox ndimbal xel ak jàppale — warula jaar ci loolu yaw rekk. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis structure bu jege, te bul xaar mukk boyoyoy « jóge boppam ».",
			},
			{
				type: 'tip',
				fr: 'Octobre Rose : Chaque octobre, des dépistages gratuits sont organisés dans de nombreuses villes d\'Afrique de l\'Ouest. Profites-en pour toi et tes proches !',
				wo: 'Octobre Rose : Bépp octobre, dépistages gratuit dañu organiser ci villes Afrique de l\'Ouest yu bari. Jëfandiku ngir yaw ak sa waa kër !',
			},
			{
				type: 'quote',
				fr: '"Touche tes seins avant que le cancer ne le fasse. L\'autopalpation sauve des vies." — Ligue sénégalaise contre le cancer',
				wo: '"Palpal sa seins ci anvan cancer bi def ko. Autopalpation dafa musal vie." — Ligue sénégalaise contre cancer',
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
		readTime: '19 min',
		author: 'Dr. Awa Cissé, Oncologue gynécologue',
		authorWo: 'Dr. Awa Cissé, Oncologue gynécologue',
		rating: 4.8,
		readers: 1876,
		featured: false,
		tags: ['Cancer ovaire', 'Cancer endomètre', 'Cancer vulve', 'Gynécologie', 'Dépistage'],
		tagsWo: ['Cancer ovaire', 'Cancer endomètre', 'Cancer vulve', 'Gynécologie', 'Dépistage'],
		content: [
			{
				type: 'heading',
				fr: 'Les cancers gynécologiques : des ennemis silencieux',
				wo: 'Cancers gynécologiques : mbokk ennemi bu nëbb',
			},
			{
				type: 'text',
				fr: 'Au-delà du cancer du col et du sein, d\'autres cancers affectent les organes reproductifs de la femme. Ils sont souvent diagnostiqués tardivement car leurs symptômes sont discrets ou confondus avec d\'autres problèmes. Connaître ces cancers, c\'est se donner les moyens d\'agir tôt.',
				wo: 'Ci biir cancer col ak sein, yeneen cancers dañu dëgg organes reproductifs jigéen bi. Gën nañu ko diagnostiquer bu yàgg ndax seen symptômes yi nëbb walla confondre ak yeneen jafes. Xam cancers yii, mooy jox sa bopp ci mën jëf bu gàw.',
			},
			{
				type: 'heading',
				fr: 'Cancer de l\'ovaire : le « tueur silencieux »',
				wo: 'Cancer ovaire : « tueur bu nëbb »',
			},
			{
				type: 'text',
				fr: 'Le cancer de l\'ovaire est le cancer gynécologique le plus mortel car il est souvent détecté à un stade avancé. Il se développe à partir des cellules des ovaires (les glandes qui produisent les ovules et les hormones).',
				wo: 'Cancer ovaire bi mooy cancer gynécologique bu gën a mortel ndax gën nañu ko gis ci stade bu jege. Dafa développer ci cellules ovaires yi (glandes yi def ovules ak hormones).',
			},
			{
				type: 'heading',
				fr: 'Symptômes du cancer de l\'ovaire',
				wo: 'Symptômes cancer ovaire',
			},
			{
				type: 'text',
				fr: 'Longtemps appelé « tueur silencieux », ce cancer a des symptômes, mais ils sont vagues et souvent attribués à d\'autres causes :',
				wo: 'Bu yàgg, ñu naan ko « tueur bu nëbb », cancer bi am na symptômes, waaye dañu vagues te souvent attribuer ci yeneen causes :',
			},
			{
				type: 'list',
				itemsFr: [
					'Ballonnements persistants (ventre gonflé fréquemment)',
					'Douleurs abdominales ou pelviennes',
					'Perte d\'appétit ou sensation de satiété rapide',
					'Envie fréquente d\'uriner',
					'Perte ou prise de poids inexpliquée',
					'Fatigue intense',
					'Saignements vaginaux anormaux',
					'Douleurs pendant les rapports sexuels',
				],
				itemsWo: [
					'Ballonnements bu dëkk (biir bu foof souvent)',
					'Douleurs abdominales walla pelviennes',
					'Perte appétit walla sentir rëcc bu gàw',
					'Bëgg ci uriner souvent',
					'Perte walla prise poids bu amul explication',
					'Fatigue bu rafet',
					'Saignements vaginaux anormaux',
					'Douleurs ci temps rapports sexuels',
				],
			},
			{
				type: 'warning',
				fr: 'Règle importante : Si tu as des ballonnements ou douleurs pelviennes qui durent plus de 3 semaines, consulte un médecin. N\'attends pas.',
				wo: 'Règle bu am solo : Su am nga ballonnements walla douleurs pelviennes bu dëkk gën ci 3 semaines, consultez médecin. Bul xaar.',
			},
			{
				type: 'heading',
				fr: 'Facteurs de risque du cancer de l\'ovaire',
				wo: 'Facteurs risque cancer ovaire',
			},
			{
				type: 'list',
				itemsFr: [
					'Mutations BRCA1/BRCA2 (risque 40-60% vs 1.3% normal)',
					'Antécédents familiaux (mère, sœur, fille atteinte)',
					'N\'avoir jamais été enceinte',
					'Règles précoces (<12 ans) ou ménopause tardive (>55 ans)',
					'Obésité',
					'Traitement hormonal substitutif prolongé (>5 ans)',
				],
				itemsWo: [
					'Mutations BRCA1/BRCA2 (risque 40-60% vs 1.3% normal)',
					'Antécédents famille (yaay, mag jigéen, doom jigéen bu am)',
					'Mënul gàtt',
					'Règles précoces (<12 at) walla ménopause tardive (>55 at)',
					'Obésité',
					'Traitement hormonal substitutif bu yàgg (>5 at)',
				],
			},
			{
				type: 'heading',
				fr: 'Facteurs protecteurs',
				wo: 'Facteurs jafe',
			},
			{
				type: 'list',
				itemsFr: [
					'Grossesses et allaitement (réduisent l\'ovulation cumulative)',
					'Contraception orale (5 ans → réduit le risque de 50%)',
					'Ligature des trompes (si indiquée médicalement)',
				],
				itemsWo: [
					'Gàtt ak allaitement (diminuer ovulation cumulative)',
					'Contraception orale (5 at → diminuer risque 50%)',
					'Ligature trompes (su indiquée médicalement)',
				],
			},
			{
				type: 'heading',
				fr: 'Diagnostic et traitement du cancer de l\'ovaire',
				wo: 'Diagnostic ak traitement cancer ovaire',
			},
			{
				type: 'heading',
				fr: 'Diagnostic',
				wo: 'Diagnostic',
			},
			{
				type: 'list',
				itemsFr: [
					'Échographie pelvienne et transvaginale',
					'Scanner/IRM abdomino-pelvien',
					'Dosage CA-125 (marqueur tumoral sanguin)',
					'Biopsie chirurgicale (confirmation)',
				],
				itemsWo: [
					'Échographie pelvienne ak transvaginale',
					'Scanner/IRM abdomino-pelvien',
					'Dosage CA-125 (marqueur tumoral deret)',
					'Biopsie chirurgicale (confirmation)',
				],
			},
			{
				type: 'heading',
				fr: 'Traitement',
				wo: 'Traitement',
			},
			{
				type: 'list',
				itemsFr: [
					'Chirurgie : retrait de l\'ovaire, de la trompe, souvent de l\'utérus et du deuxième ovaire',
					'Chimiothérapie : à base de carboplatine + paclitaxel',
					'Thérapies ciblées : anti-VEGF, inhibiteurs PARP (si mutation BRCA)',
					'Taux de survie à 5 ans : 45% global, 90% si détecté au stade 1',
				],
				itemsWo: [
					'Chirurgie : enlever ovaire, trompe, souvent utérus ak deuxième ovaire',
					'Chimiothérapie : carboplatine + paclitaxel',
					'Thérapies ciblées : anti-VEGF, inhibiteurs PARP (su am mutation BRCA)',
					'Taux survie 5 at : 45% global, 90% su gis ci stade 1',
				],
			},
			{
				type: 'heading',
				fr: 'Cancer de l\'endomètre (corps de l\'utérus)',
				wo: 'Cancer endomètre (yaram utérus bi)',
			},
			{
				type: 'text',
				fr: 'Le cancer de l\'endomètre se développe dans la muqueuse qui tapisse l\'intérieur de l\'utérus. C\'est le cancer gynécologique le plus fréquent après le cancer du col en Afrique de l\'Ouest. Il touche surtout les femmes après la ménopause (âge moyen : 60 ans).',
				wo: 'Cancer endomètre bi dafa développer ci muqueuse bu biir utérus. Mooy cancer gynécologique bu gën a am après cancer col ci Afrique de l\'Ouest. Dafa dëgg surtout jigéen yi après ménopause (yoon moyen : 60 at).',
			},
			{
				type: 'heading',
				fr: 'Symptômes du cancer de l\'endomètre',
				wo: 'Symptômes cancer endomètre',
			},
			{
				type: 'text',
				fr: 'Le symptôme principal est le saignement anormal — c\'est souvent le premier signe qui alerte :',
				wo: 'Symptôme principal bi mooy saignement anormal — souvent premier signe bu alerte :',
			},
			{
				type: 'list',
				itemsFr: [
					'Saignements après la ménopause (le signe le plus fréquent et le plus important !)',
					'Saignements entre les règles (avant la ménopause)',
					'Règles anormalement abondantes ou longues',
					'Pertes vaginales rosées, brunes ou sanglantes',
					'Douleurs pelviennes (stades avancés)',
				],
				itemsWo: [
					'Saignements après ménopause (signe bu gën a am te bu gën a am solo !)',
					'Saignements ci diggante règles (ci anvan ménopause)',
					'Règles bu gën a bari walla bu yàgg',
					'Pertes vaginales rosées, brunes walla deret',
					'Douleurs pelviennes (stades avancés)',
				],
			},
			{
				type: 'warning',
				fr: 'Tout saignement après la ménopause doit faire consulter immédiatement. Ce n\'est JAMAIS normal. Dans 10-20% des cas, c\'est un cancer de l\'endomètre.',
				wo: 'Bépp saignement après ménopause war na consultez leegi leegi. Dëkk na MËNUL normal. Ci 10-20% cas yi, dafa cancer endomètre.',
			},
			{
				type: 'heading',
				fr: 'Facteurs de risque du cancer de l\'endomètre',
				wo: 'Facteurs risque cancer endomètre',
			},
			{
				type: 'list',
				itemsFr: [
					'Obésité (risque multiplié par 3 — le tissu graisseux produit des œstrogènes)',
					'Ménopause tardive (après 55 ans)',
					'Règles précoces (avant 12 ans)',
					'N\'avoir jamais eu d\'enfant',
					'Tamoxifène (traitement du cancer du sein)',
					'Syndrome de Lynch (prédisposition génétique)',
					'Diabète de type 2',
				],
				itemsWo: [
					'Obésité (risque multiplié par 3 — tissu graisseux dafa def œstrogènes)',
					'Ménopause tardive (après 55 at)',
					'Règles précoces (ci anvan 12 at)',
					'Amul doom',
					'Tamoxifène (traitement cancer sein)',
					'Syndrome de Lynch (prédisposition génétique)',
					'Diabète type 2',
				],
			},
			{
				type: 'heading',
				fr: 'Diagnostic et traitement du cancer de l\'endomètre',
				wo: 'Diagnostic ak traitement cancer endomètre',
			},
			{
				type: 'heading',
				fr: 'Diagnostic',
				wo: 'Diagnostic',
			},
			{
				type: 'list',
				itemsFr: [
					'Échographie transvaginale (mesure l\'épaisseur de l\'endomètre)',
					'Biopsie de l\'endomètre (prélèvement et analyse)',
					'Hystéroscopie (caméra dans l\'utérus)',
				],
				itemsWo: [
					'Échographie transvaginale (mesurer épaisseur endomètre)',
					'Biopsie endomètre (jël ak analyse)',
					'Hystéroscopie (caméra ci biir utérus)',
				],
			},
			{
				type: 'heading',
				fr: 'Traitement',
				wo: 'Traitement',
			},
			{
				type: 'list',
				itemsFr: [
					'Hystérectomie (retrait de l\'utérus) — traitement principal',
					'Retrait des ovaires et trompes',
					'Radiothérapie (si stade avancé)',
					'Chimiothérapie (stades avancés)',
					'Hormonothérapie (progestérone)',
				],
				itemsWo: [
					'Hystérectomie (enlever utérus) — traitement principal',
					'Enlever ovaires ak trompes',
					'Radiothérapie (su stade avancé)',
					'Chimiothérapie (stades avancés)',
					'Hormonothérapie (progestérone)',
				],
			},
			{
				type: 'text',
				fr: 'Taux de survie à 5 ans : 80-95% au stade 1 (la majorité des cas sont détectés à ce stade grâce aux saignements)',
				wo: 'Taux survie 5 at : 80-95% ci stade 1 (majorité cas dañu gis ci stade bi ndax saignements)',
			},
			{
				type: 'heading',
				fr: 'Cancer de la vulve',
				wo: 'Cancer vulve',
			},
			{
				type: 'text',
				fr: 'Le cancer de la vulve (parties génitales externes) est rare mais en augmentation. Il représente 3-5% des cancers gynécologiques. Il touche surtout les femmes de plus de 60 ans, mais aussi les femmes jeunes en cas d\'infection HPV.',
				wo: 'Cancer vulve bi (parties génitales externes) dafa rare waaye ci augmentation. Dafa 3-5% cancers gynécologiques. Dafa dëgg surtout jigéen yi gën ci 60 at, waaye jigéen yi ndaw itam su am infection HPV.',
			},
			{
				type: 'heading',
				fr: 'Symptômes du cancer de la vulve',
				wo: 'Symptômes cancer vulve',
			},
			{
				type: 'list',
				itemsFr: [
					'Démangeaisons vulvaires persistantes (le symptôme le plus fréquent)',
					'Boule, masse ou épaississement sur la vulve',
					'Plaie ou ulcère qui ne guérit pas',
					'Changement de couleur de la peau (tache blanche, rouge ou brune)',
					'Saignements ou écoulements',
					'Douleur ou brûlure vulvaire',
				],
				itemsWo: [
					'Démangeaisons vulvaires bu dëkk (symptôme bu gën a am)',
					'Boule, masse walla épaississement ci vulve',
					'Plaie walla ulcère bu wërul',
					'Changement couleur peau (tache blanche, rouge walla brune)',
					'Saignements walla écoulements',
					'Douleur walla brûlure vulvaire',
				],
			},
			{
				type: 'heading',
				fr: 'Facteurs de risque',
				wo: 'Facteurs risque',
			},
			{
				type: 'list',
				itemsFr: [
					'Infection HPV (surtout types 16 et 33)',
					'Lichen scléreux (maladie cutanée vulvaire)',
					'Tabagisme',
					'Immunodéficience (VIH)',
				],
				itemsWo: [
					'Infection HPV (surtout types 16 ak 33)',
					'Lichen scléreux (maladie cutanée vulvaire)',
					'Tabagisme',
					'Immunodéficience (VIH)',
				],
			},
			{
				type: 'heading',
				fr: 'Traitement',
				wo: 'Traitement',
			},
			{
				type: 'list',
				itemsFr: [
					'Chirurgie (exérèse locale ou vulvectomie)',
					'Radiothérapie',
					'Chimiothérapie (stades avancés)',
				],
				itemsWo: [
					'Chirurgie (exérèse locale walla vulvectomie)',
					'Radiothérapie',
					'Chimiothérapie (stades avancés)',
				],
			},
			{
				type: 'text',
				fr: 'Prévention : le vaccin HPV protège aussi contre le cancer de la vulve.',
				wo: 'Jiitu : vaccin HPV dafa jafe itam ci cancer vulve.',
			},
			{
				type: 'heading',
				fr: 'Vivre avec un cancer gynécologique',
				wo: 'Vivre ak cancer gynécologique',
			},
			{
				type: 'text',
				fr: 'Un diagnostic de cancer est un choc. Voici les ressources pour t\'accompagner :',
				wo: 'Diagnostic cancer dafa choc. Yii mooy ressources ngir jàppale la :',
			},
			{
				type: 'list',
				itemsFr: [
					'Groupes de soutien : parler avec d\'autres femmes qui vivent la même chose aide énormément. Demande à ton hôpital.',
					'Soutien psychologique : un psychologue peut t\'aider à traverser cette épreuve. Certains hôpitaux offrent ce service gratuitement.',
					'Impliquer la famille : selon ton choix, le soutien de la famille est un pilier important de la guérison en Afrique de l\'Ouest.',
					'Observance du traitement : suis les rendez-vous médicaux même quand tu te sens mieux.',
					'Nutrition : les plats locaux riches et variés soutiennent le corps pendant le traitement.',
					'Spiritualité : la foi et les pratiques spirituelles sont des sources de réconfort reconnues.',
				],
				itemsWo: [
					'Groupes soutien : wax ak yeneen jigéen yi am même jafe dafa ëpp lool. Laaj sa hôpital.',
					'Soutien psychologique : psychologue mën na la dimbalil ci jàll épreuve bi. Yenn hôpitaux jox service bi gratuit.',
					'Impliquer famille : ci sa tànn, soutien famille mooy pilier bu am solo ci guérison ci Afrique de l\'Ouest.',
					'Observance traitement : suivi rendez-vous médicaux waaye su am sa bopp bu baax.',
					'Lekk : lekk local bu bari ak bu soppi dañu soutenir yaram bi ci temps traitement.',
					'Diine : diine ak pratiques spirituelles dañu source réconfort bu ñu xam.',
				],
			},
			{
				type: 'heading',
				fr: 'Quand consulter ? Le résumé',
				wo: 'Kañ consultez ? Résumé bi',
			},
			{
				type: 'list',
				itemsFr: [
					'Tout saignement après la ménopause',
					'Ballonnements persistants (>3 semaines)',
					'Toute masse ou boule dans le sein, la vulve ou l\'abdomen',
					'Douleurs pelviennes inexpliquées',
					'Plaie qui ne guérit pas au niveau génital',
					'Pertes vaginales inhabituelles',
					'Perte de poids inexpliquée',
				],
				itemsWo: [
					'Bépp saignement après ménopause',
					'Ballonnements bu dëkk (>3 semaines)',
					'Bépp masse walla boule ci sein, vulve walla biir',
					'Douleurs pelviennes bu amul explication',
					'Plaie bu wërul ci parties génitales',
					'Pertes vaginales bu am benn',
					'Perte poids bu amul explication',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Les ballonnements et douleurs de ventre, c'est toujours digestif, pas gynécologique. »\n✅ Réalité : Des ballonnements persistants au-delà de 3 semaines peuvent être le premier signe d'un cancer de l'ovaire. Une échographie pelvienne permet de faire la différence — demande-la si les symptômes durent.\n\n❌ Mythe : « Un saignement après la ménopause, ce sont juste des règles qui reviennent. »\n✅ Réalité : Les règles ne reviennent jamais après une ménopause confirmée. Tout saignement post-ménopause doit être exploré rapidement : c'est le signe d'alerte principal du cancer de l'endomètre, très guérissable quand il est pris tôt.\n\n❌ Mythe : « Parler de démangeaisons ou de lésions de la vulve à un médecin, c'est honteux. »\n✅ Réalité : Ce sont des motifs de consultation médicale ordinaires. Le retard de diagnostic par pudeur est l'une des principales causes de gravité du cancer de la vulve — les soignants examinent ces zones tous les jours, sans jugement.",
				wo: "❌ Fen : « Biir buy fees ak mettit biir, lu digestif la saa su nekk, du gynécologique. »\n✅ Dëgg : Biir buy fees lu weesu 3 ayubés mën na doon siin bu njëkk bu cancer ovaire. Échographie pelvienne mën na leeral — laajal ko su siin yi dëkkee.\n\n❌ Fen : « Deret ginnaaw ménopause, ay règles yuy delluwaat rekk la. »\n✅ Dëgg : Règles duñu delluwaat mukk ginnaaw ménopause bu wóor. Deret ju ne ginnaaw ménopause war nañu ko saytu bu gaaw : mooy siin alerte bu njëkk bu cancer endomètre, buy wér bu baax su ñu ko jàppee gaaw.\n\n❌ Fen : « Wax dokkeer ci ñaxtu walla lésions vulve, lu ruslu la. »\n✅ Dëgg : Ay siin consultation médicale yu siiw lañu. Yeex diagnostic ndax kersa mooy benn ci siin yi gëna réy ci cancer vulve — dokkeer yi dañuy seetu béréb yooyu bés bu nekk, bu ñàkk atte.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Devant l'un des signes listés plus haut, commence par ton médecin généraliste, ta sage-femme ou un centre de santé : un examen clinique et une échographie orientent le diagnostic. Si une suspicion se confirme, tu seras orientée vers un service de gynécologie ou d'oncologie (Institut Joliot-Curie et Hôpital Dalal Jamm à Dakar notamment). N'y va pas seule si tu redoutes le résultat : être accompagnée d'une personne de confiance aide à poser les bonnes questions. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver rapidement une consultation.",
				wo: "Su nga gisee benn ci siin yi ñu lim ci kaw, tàmbalil ak sa médecin généraliste, sa sage-femme walla centre de santé : seetukaay clinique ak échographie dañuy jubbanti diagnostic bi. Su njort bi wóoree, dañu lay yóbbu ci service gynécologie walla oncologie (Institut Joliot-Curie ak Hôpital Dalal Jamm ci Ndakaaru). Bul fa dem yaw rekk su nga ragalee résultat bi : ànd ak ku la wóolu dafay dimbali laaj laaj yu baax. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis gaaw consultation.",
			},
			{
				type: 'tip',
				fr: 'La clé : le dépistage précoce. Plus un cancer est détecté tôt, plus les chances de guérison sont élevées. N\'aie pas peur de consulter. Tu mérites d\'être écoutée et soignée.',
				wo: 'Clé bi : dépistage bu gàw. Su cancer bi gis bu gàw, chances guérison yi gën a kawe. Bul ragal consultez. Nga mérité ñu deglu la te wër la.',
			},
			{
				type: 'quote',
				fr: '"Connaître son corps, c\'est avoir le pouvoir de le protéger. Le silence ne protège personne — l\'information oui."',
				wo: '"Xam sa yaram, mooy am doole ci jafe ko. Nëbb bi jafe kenn — xam-xam bi waaw."',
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
		readTime: '15 min',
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
				fr: "L'islam reconnaît le droit des femmes à prendre soin de leur santé reproductive. La tradition prophétique encourage à rechercher le soin (« À chaque maladie son remède ») et la préservation de la vie et de la santé (hifz al-nafs) est l'un des grands objectifs du droit musulman. Se soigner, consulter et s'informer ne s'opposent donc pas à la foi : ils en font partie.",
				wo: "Islam bi dafa xam droit jigéen yi ci saxal seen wér wi. Sunna si dafa digal ñu wut garab (« Feebar bu nekk ak garabam ») te aar bakkan ak wér (hifz al-nafs) benn la ci yéene yu mag yu yoonu lislaam. Faju, consulter ak jàng, duñu weddi ngëm : ci ngëm lañu bokk.",
			},
			{
				type: 'heading',
				fr: 'Planification familiale et espacement des naissances',
				wo: 'Planification familiale ak diggante juddu yi',
			},
			{
				type: 'text',
				fr: "Dans de nombreuses familles musulmanes, la planification familiale est discutée sous l'angle de la responsabilité, du bien-être du couple et de la protection de la mère. L'espacement des naissances est largement admis par les savants, en s'appuyant notamment sur la recommandation coranique d'un allaitement de deux ans. Les méthodes réversibles (pilule, implant, injection, DIU) sont généralement acceptées quand le couple en décide ensemble ; la stérilisation définitive sans raison médicale fait davantage débat.",
				wo: "Ci ëpp familles musulmanes, planification familiale dañu koy waxe ci responsabilité, jàmmu sëy bi ak aaru yaay bi. Diggante juddu yi, sëriñ yi gën nañu ko nangu, ñu sukkandiku ci digal bu Alxuraan ci nàmpal ñaari at. Méthodes yi mën a delluwaat (pilule, implant, piqûre, DIU) dañu leen gën a nangu su sëy bi àndee ci dogal bi ; waaye stérilisation bu dul dellu te amul raison médicale, lu ñuy werante la.",
			},
			{
				type: 'heading',
				fr: 'Règles, grossesse et culte',
				wo: 'Règles, gàtt ak jaamu Yàlla',
			},
			{
				type: 'list',
				itemsFr: [
					"Pendant les règles, la dispense de prière et de jeûne est un allègement, pas une impureté de la personne : la femme reste digne et proche de Dieu",
					"La femme enceinte ou allaitante peut reporter le jeûne du Ramadan si sa santé ou celle du bébé l'exige — c'est une permission explicite",
					'Consulter un soignant homme est permis quand c\'est nécessaire pour la santé : la nécessité médicale prime',
					"Se soigner pendant la grossesse, y compris avec des médicaments, est encouragé quand c'est prescrit",
				],
				itemsWo: [
					'Ci diirub règles yi, bàyyi julli ak woor, yombal la, du sobe : jigéen ji dafa des ci teraanga ak jege Yàlla',
					'Jigéen ju ëmb walla juy nàmpal mën na yeexal wooru koor su wér gi laajee — ndigal lu leer la',
					'Seeti doktoor bu góor, dagan na su aajo am : aajo médicale moo jiitu',
					'Faju ci diirub gàtt, ak garab yu ñu digal, lu ñu jàppale la',
				],
			},
			{
				type: 'heading',
				fr: 'PMA, infertilité et foi',
				wo: 'PMA, ñàkk doom ak ngëm',
			},
			{
				type: 'text',
				fr: "Face à l'infertilité, la recherche d'un traitement médical est encouragée. La FIV et l'insémination sont généralement admises par les autorités musulmanes quand elles utilisent les gamètes du couple marié, sans donneur extérieur. L'infertilité n'est jamais une malédiction ni la faute de la femme : c'est une condition médicale du couple, qui se diagnostique et se traite.",
				wo: "Fi ñàkk doom, wut faju lu ñu digal la. FIV ak insémination, kilifa yu lislaam dañu leen gën a nangu su jëfandikoo gamètes yu jëkkër ak jabar yu takk, te kenn du ci dugal boppam. Ñàkk doom du musiba te du tooñu jigéen ji mukk : feebar bu sëy bi la, buy gis te di faju.",
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « L'islam interdit toute contraception. »\n✅ Réalité : L'espacement des naissances est largement admis par les savants, et les méthodes réversibles sont généralement acceptées quand le couple en décide ensemble. Le retrait (al-'azl) était d'ailleurs pratiqué du temps du Prophète sans être interdit.\n\n❌ Idée reçue : « Une femme qui a ses règles est impure et doit s'isoler. »\n✅ Réalité : La dispense de prière et de jeûne est un allègement accordé à la femme, pas un jugement sur sa personne. Elle garde toute sa dignité, sa place dans la famille et sa proximité avec Dieu.\n\n❌ Idée reçue : « L'infertilité est une punition divine ou le signe d'un manque de foi. »\n✅ Réalité : L'infertilité est une condition médicale du couple, qui se diagnostique et se traite. Chercher un traitement est encouragé par la tradition (« À chaque maladie son remède »).",
				wo: "❌ Xalaat bu bawoo fen : « Islam dafa tere contraception yépp. »\n✅ Dëgg : Diggante juddu yi, sëriñ yi gën nañu ko nangu, te méthodes yi mën a delluwaat dañu leen gën a nangu su sëy bi àndee ci dogal bi. Al-'azl dañu ko doon def ci jamonoy Yonent bi te terewu ñu ko.\n\n❌ Xalaat bu bawoo fen : « Jigéen ju am règles dafa sobe te war na beru. »\n✅ Dëgg : Bàyyi julli ak woor, yombal la ñu jox jigéen ji, du àtte ci boppam. Dafa des ak teraangam, palaasam ci njaboot gi ak jegeñaalem ak Yàlla.\n\n❌ Xalaat bu bawoo fen : « Ñàkk doom, mbugal mu Yàlla la walla siin ci ñàkk ngëm. »\n✅ Dëgg : Ñàkk doom, feebar bu sëy bi la, buy gis te di faju. Wut faju, sunna si dafa ko digal (« Feebar bu nekk ak garabam »).",
			},
			{
				type: 'heading',
				fr: 'Où se tourner pour en parler',
				wo: 'Fu nga war jëm ngir wax ko',
			},
			{
				type: 'text',
				fr: "Pour concilier repères religieux et décisions de santé, deux interlocuteurs se complètent : un guide religieux de confiance (imam, personne ressource de la communauté) pour la dimension spirituelle, et un professionnel de santé (sage-femme, médecin, centre de planning familial) pour la dimension médicale. Beaucoup de soignants au Sénégal connaissent bien ces questions et savent en discuter avec respect. La carte des centres de santé et le répertoire de médecins de l'application peuvent t'aider à trouver une consultation où tu te sentiras à l'aise.",
				wo: "Ngir méngale diine ak dogal wér, ñaari moroom ñoo koy mottali : kilifa diine bu la wóor (imam, nit ku am xam-xam ci communauté bi) ngir wàllu diine, ak professionnel santé (sage-femme, dokkeer, centre planning familial) ngir wàllu médical. Soignants yu bari ci Senegaal xam nañu bu baax laaj yii te mën nañu leen waxtaane ak teraanga. Carte des centres de santé ak répertoire des médecins ci application bi mën nañu la dimbali gis consultation fu ngay yëg jàmm.",
			},
			{
				type: 'warning',
				fr: "Les positions religieuses peuvent varier selon les écoles et les savants. Cette page donne des repères généraux, en cours de vérification avec des personnes ressources religieuses : pour une situation précise, rapproche-toi d'un guide religieux de confiance ET d'un professionnel de santé.",
				wo: 'Positions yu diine mën nañu wuute ci écoles ak sëriñ yi. Xët wii ay repères yu yaatu la joxe, ñu ngi leen di seetaat ak kilifa diine : ngir sa mbir bu wóor, jegeñal kilifa diine bu la wóor AK professionnel de santé.',
			},
			{
				type: 'tip',
				fr: "Une conversation respectueuse avec un soignant de confiance ou une personne ressource de la communauté (imam, bajenu gox) peut aider à concilier foi et santé, sans avoir à choisir entre les deux.",
				wo: 'Waxtaan bu ànd ak yërmande ak soignant bu la wóor walla nit ku am xam-xam ci communauté bi (imam, bajenu gox) mën na dimbali nga méngale ngëm ak wér, te doo wara tànn benn ci ñaar yi.',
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
		readTime: '14 min',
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
				fr: "Le christianisme valorise la vie, la famille et le respect du corps, considéré comme « temple de l'Esprit ». Prendre soin de sa santé — y compris sa santé intime et reproductive — s'inscrit dans cette vision : le corps mérite attention, soin et respect, et consulter un professionnel n'est jamais un manque de foi.",
				wo: "Christianisme bi dafay teral dund gi, njaboot gi ak yaram wi, wi ñuy woowe « kër Xelu Yàlla ». Topptoo sa wér — ak sa wér wu sutura ak wu juddu — ci gis-gis boobu la bokk : yaram wi yelloo na topptoo ak teraanga, te seeti professionnel du mukk ñàkk ngëm.",
			},
			{
				type: 'heading',
				fr: 'Vie de couple et régulation des naissances',
				wo: 'Dundu sëy ak diggante juddu yi',
			},
			{
				type: 'text',
				fr: "Les Églises n'ont pas toutes la même position. L'Église catholique privilégie les méthodes naturelles (observation du cycle, méthode des jours fixes), tandis que la plupart des Églises protestantes et évangéliques laissent le choix de la méthode à la conscience du couple. Ce qui est partagé : la décision se prend à deux, dans le dialogue, avec le souci de la santé de la mère et du bien-être des enfants.",
				wo: "Églises yépp amuñu benn position. Église catholique dafa gën a bëgg méthodes naturelles (seet cycle bi, méthode des jours fixes), waaye ëpp ci Églises protestantes ak évangéliques dañuy bàyyi tànn méthode bi ci xelu sëy bi. Li ñu bokk : dogal bi ci ñaar la, ci waxtaan, ak faaydaal wéru yaay ji ak jàmmu doom yi.",
			},
			{
				type: 'heading',
				fr: 'Santé, maladie et foi au quotidien',
				wo: 'Wér, feebar ak ngëm bés bu nekk',
			},
			{
				type: 'list',
				itemsFr: [
					'Se faire dépister et se soigner est un acte de responsabilité, pas un aveu de faute',
					"La prière et l'accompagnement spirituel soutiennent le soin médical, ils ne le remplacent pas",
					"Une grossesse difficile, une fausse couche ou l'infertilité ne sont pas des punitions divines",
					'Les communautés paroissiales peuvent être un vrai réseau de soutien moral et matériel',
				],
				itemsWo: [
					'Saytu ak faju, jëf bu responsabilité la, du nangu tooñ',
					'Julli ak ndimbalu xel ci diine dañuy taxawu faju, waaye duñu ko wuutu',
					'Gàtt bu jafe, doom bu wadd walla ñàkk doom, du mbugal mu Yàlla',
					'Communautés yu paroisse mën nañu doon réseau bu wér ci ndimbal xol ak alal',
				],
			},
			{
				type: 'heading',
				fr: 'Infertilité et PMA : des chemins possibles',
				wo: 'Ñàkk doom ak PMA : yoon yu mën',
			},
			{
				type: 'text',
				fr: "Face à l'infertilité, les positions varient : l'Église catholique exprime des réserves sur la FIV tout en encourageant le soin médical de l'infertilité, tandis que beaucoup d'Églises protestantes acceptent la PMA au sein du couple. Quelle que soit la sensibilité, le couple qui traverse cette épreuve mérite écoute et soutien, jamais le jugement.",
				wo: "Fi ñàkk doom, positions yi dañuy wuute : Église catholique am na ay réserves ci FIV waaye dafay jàppale faju ñàkk doom, te ëpp ci Églises protestantes dañuy nangu PMA ci biir sëy bi. Lu mu mën a doon, sëy biy jaar ci nattu boobu yelloo na déglu ak ndimbal, du àtte mukk.",
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « Utiliser une contraception, c'est manquer de confiance en Dieu. »\n✅ Réalité : La plupart des Églises considèrent la régulation des naissances comme un exercice de responsabilité du couple. Même l'Église catholique, qui privilégie les méthodes naturelles, reconnaît la légitimité d'espacer les naissances.\n\n❌ Idée reçue : « La maladie gynécologique ou l'infertilité est une épreuve envoyée pour punir un péché. »\n✅ Réalité : Les Églises enseignent que la maladie n'est pas une punition individuelle. Se soigner est un acte de responsabilité encouragé, et la communauté est appelée à soutenir, pas à juger.\n\n❌ Idée reçue : « Prier suffit, consulter un médecin est superflu si on a la foi. »\n✅ Réalité : La prière et le soin médical se complètent. Aucune tradition chrétienne n'enseigne de renoncer aux soins — au contraire, les Églises ont historiquement fondé hôpitaux et dispensaires.",
				wo: "❌ Xalaat bu bawoo fen : « Jëfandikoo contraception, ñàkk kóolute ci Yàlla la. »\n✅ Dëgg : Ëpp ci Églises yi dañuy jàppe diggante juddu yi ni jëf bu responsabilité bu sëy bi. Église catholique sax, biy gën a bëgg méthodes naturelles, nangu na diggante juddu yi.\n\n❌ Xalaat bu bawoo fen : « Feebar gynécologique walla ñàkk doom, mbugal la ngir bàkkaar. »\n✅ Dëgg : Églises yi dañuy jàngale ne feebar du mbugal bu kenn. Faju, jëf bu responsabilité la lu ñu jàppale, te communauté bi war na taxawu, du àtte.\n\n❌ Xalaat bu bawoo fen : « Julli doy na, seeti dokkeer amul solo su nga am ngëm. »\n✅ Dëgg : Julli ak faju dañuy àndandoo. Benn tradition chrétienne du jàngale bàyyi faju — safaan la, Églises yi ñoo sos hôpitaux ak dispensaires yu bari.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner pour en parler',
				wo: 'Fu nga war jëm ngir wax ko',
			},
			{
				type: 'text',
				fr: "Pour avancer sereinement, appuie-toi sur deux ressources complémentaires : un accompagnateur spirituel de confiance (prêtre, pasteur, aînée de la communauté) pour la dimension de foi, et un professionnel de santé (sage-femme, médecin, centre de planning familial) pour la dimension médicale. Les communautés paroissiales sont aussi un réseau de soutien précieux dans les moments difficiles. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
				wo: "Ngir dox ci jàmm, wéerul ci ñaari ressources yuy àndandoo : accompagnateur spirituel bu la wóor (prêtre, pasteur, mag ju jigéen ci communauté bi) ngir wàllu ngëm, ak professionnel santé (sage-femme, dokkeer, centre planning familial) ngir wàllu médical. Communautés yu paroisse itam ay réseau ndimbal yu am solo lañu ci jamono yu jafe. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
			},
			{
				type: 'warning',
				fr: "Les positions varient selon les Églises et les pasteurs ou prêtres. Cette page donne des repères généraux, en cours de vérification avec des personnes ressources religieuses : pour ta situation, parles-en avec un accompagnateur spirituel de confiance ET un professionnel de santé.",
				wo: 'Positions yi dañuy wuute ci Églises ak pasteurs walla prêtres. Xët wii ay repères yu yaatu la joxe, ñu ngi leen di seetaat : ngir sa mbir, waxal ak accompagnateur spirituel bu la wóor AK professionnel de santé.',
			},
			{
				type: 'tip',
				fr: "Quand un sujet semble sensible, s'appuyer sur un professionnel de santé de confiance peut faciliter le dialogue — et beaucoup de soignants savent accueillir la dimension spirituelle sans juger.",
				wo: 'Bu sujet benn yëngoo, wéeru ci professionnel santé bu la wóor mën na yombal waxtaan bi — te ëpp ci soignants xam nañu nangu wàllu diine te duñu àtte.',
			},
		],
	},
	{
		id: 140,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'cycles'],
		ageRange: 'all',
		title: 'Menstruations, jeûne et prière en islam',
		titleWo: 'Règles, koor ak julli ci lislaam',
		description: 'Ce que dit la tradition musulmane sur les règles, la dispense de prière et de jeûne, et comment vivre cette période sereinement.',
		descriptionWo: 'Li sunna wax ci règles yi, bàyyi julli ak koor, ak nan nga man a dund jamono jii ci jàmm.',
		stage: 'young',
		audio: true,
		readTime: '8 min',
		author: 'Aïcha Ndiaye, Conseillère',
		authorWo: 'Aïcha Ndiaye, Conseillère',
		rating: 4.8,
		readers: 1240,
		featured: false,
		tags: ['Islam', 'Foi', 'Cycle', 'Règles', 'Religion'],
		tagsWo: ['Islam', 'Dëgg-dëgg', 'Cycle', 'Règles', 'Dëgg-dëgg'],
		content: [
			{
				type: 'heading',
				fr: 'Un allègement, pas une punition',
				wo: 'Yombalug, du mbugal',
			},
			{
				type: 'text',
				fr: "En islam, l'état de menstruation (hayd) donne lieu à des dispositions spécifiques dans la pratique religieuse — pas parce que la femme serait « impure » dans son être, mais parce que la tradition considère cette période comme une charge physique qu'il convient d'alléger. Pendant les règles, la prière rituelle (salat) est suspendue, et elle n'a pas à être rattrapée une fois les règles terminées. Le jeûne du Ramadan est également interrompu, mais les jours manqués doivent être compensés plus tard dans l'année, dès que la santé le permet. Cette distinction — pas de rattrapage pour la prière, rattrapage pour le jeûne — est une règle bien établie, transmise depuis les compagnes du Prophète.",
				wo: "Ci lislaam, jamonoy règles (hayd) am na ay dogal yu bokk ci diine — du ndax jigéen ji « sobe » la ci boppam, waaye ndax sunna dafa jàppe jamono jii ni ab yaramu-diis bu war a yombal. Ci diirub règles, julli (salat) bàyyeeku na, te du war a fesal ko ginnaaw règles yi jeex. Kooru Ramadan itam dafa jeex, waaye bés yi ñu tas dañu leen war a fesal ci ëllëg ci at mi, bu wér gi may ko. Wuute bii — amul fesal ci julli, am fesal ci koor — dogal bu wóor la, bu ñu jottali li dale jabar yu Yonent bi.",
			},
			{
				type: 'heading',
				fr: 'Ce qui est suspendu, ce qui reste possible',
				wo: 'Lu bàyyeeku, lu des a mën',
			},
			{
				type: 'list',
				itemsFr: [
					'La prière (salat) est suspendue pendant toute la durée des règles, sans obligation de la rattraper ensuite',
					'Le jeûne du Ramadan est interrompu ; les jours non jeûnés se rattrapent plus tard dans l\'année, à un rythme adapté à la santé',
					"La lecture du Coran et les évocations (dhikr) : les avis des savants divergent — certains les autorisent sans restriction, d'autres recommandent la prudence pendant les règles. Un imam de confiance peut orienter selon l'école suivie dans ta famille",
					"La femme garde sa pleine dignité, sa place dans la famille et sa proximité spirituelle avec Dieu — les règles ne diminuent jamais sa valeur",
				],
				itemsWo: [
					'Julli (salat) bàyyeeku na ci diirub règles yépp, amul fesal ginnaaw',
					'Kooru Ramadan dafa jeex ; bés yi ñu tas dañu leen war a fesal ci ëllëg ci at mi, ci ndam wu jëm ci wér gi',
					'Jàng Alxuraan ak dhikr : sëriñ yi dañuy wuute — yenn dañu leen yamal bu amul lim, yenn dañu digal moytu ci diirub règles. Imam bu la wóor mën na la jubbanti ci école bi sa njaboot toppe',
					'Jigéen ji dafa des ak dignitéam bu mat, palaasam ci njaboot ak jegeñaalem ak Yàlla — règles yi duñu mukk wàññi njariñam',
				],
			},
			{
				type: 'heading',
				fr: "Douleurs de règles : se soigner n'est pas manquer de foi",
				wo: 'Mettitu règles : faju du ñàkk ngëm',
			},
			{
				type: 'text',
				fr: "Des règles très douloureuses, très abondantes ou irrégulières ne sont pas une fatalité à endurer en silence — elles peuvent avoir une cause qu'un professionnel de santé peut identifier et traiter (endométriose, fibromes, déséquilibre hormonal...). La tradition prophétique encourage explicitement à rechercher un remède (« À chaque maladie son remède, si ce n'est la vieillesse »). Consulter une sage-femme ou un médecin pour des douleurs de règles n'a rien de contraire à la foi : c'est au contraire prendre soin d'un corps que la tradition demande de respecter.",
				wo: "Règles yu metti lool, yu bari lool walla yu amul ndëkk, du dara lu war a muñ ci suuf sekk — am nañu ay cause bu professionnel santé mën a xam ak faju (endométriose, fibromes, hormones yu jaxasoo...). Sunna si dafa digal ñu wut garab (« Feebar bu nekk ak garabam, lu dul mag »). Seeti sage-femme walla dokkeer ngir mettitu règles, amul lenn lu safaan ngëm : boole bu tangal yaram wi sunna digal la ñu teral.",
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « Une femme qui a ses règles ne doit toucher ni cuisiner ni prier pour les autres. »\n✅ Réalité : Les restrictions concernent surtout la prière personnelle et, selon certains avis, le contact direct avec le mus'haf (exemplaire du Coran). Rien n'interdit de cuisiner, de sortir ou de vivre normalement en famille.\n\n❌ Idée reçue : « Il faut cacher qu'on a ses règles, même à son mari. »\n✅ Réalité : Il n'y a aucune obligation de dissimulation en famille. En parler avec son conjoint, notamment pour les douleurs, est tout à fait normal.\n\n❌ Idée reçue : « Des règles très abondantes ou très douloureuses, c'est juste la nature de la femme, il faut les supporter. »\n✅ Réalité : Ce n'est pas systématiquement normal. Un avis médical permet de distinguer ce qui relève de la variation naturelle de ce qui nécessite un traitement.",
				wo: "❌ Xalaat bu bawoo fen : « Jigéen ju am règles war na bañ laal, togg walla julli ngir ñeneen. »\n✅ Dëgg : Dogal yi ci julli ci boppam lañu gëna aju, ak ci lenn xalaat, laal mus'haf bi (téere Alxuraan). Amul lu tere togg, génn walla dund normal ci njaboot.\n\n❌ Xalaat bu bawoo fen : « War nga nëbb ne am nga règles, du xaru ak sa jëkkër. »\n✅ Dëgg : Amul obligation nëbb ci njaboot. Wax ko sa jëkkër, sunu ngir mettit yi, normal la.\n\n❌ Xalaat bu bawoo fen : « Règles yu bari walla yu metti, mooy dundu jigéen sekk, war na ko muñ. »\n✅ Dëgg : Du sax normal saa yépp. Xetu médical dafay leer li normal ci li war a faju.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner',
				wo: 'Fu nga war jëm',
			},
			{
				type: 'text',
				fr: "Pour la dimension spirituelle (rattrapage du jeûne, pratique recommandée selon ton école), un imam ou une personne ressource religieuse de confiance peut répondre précisément à tes questions. Pour la dimension médicale (douleurs, cycles irréguliers, saignements abondants), une sage-femme ou un médecin peut t'aider. Le suivi de cycle disponible dans l'application peut aussi t'aider à repérer ce qui sort de l'ordinaire, pour mieux en parler avec un soignant.",
				wo: "Ngir wàllu diine (fesal koor, jëf bu digal ci sa école), imam walla nit ku am xam-xam ci diine bu la wóor mën na tontu say laaj bu wóor. Ngir wàllu médical (mettit, cycle yu amul ndëkk, deret bu bari), sage-femme walla dokkeer mën na la dimbali. Topptoo cycle bu nekk ci application bi mën na la dimbali xam li sortu ci normal, ngir ko wax ak soignant.",
			},
			{
				type: 'warning',
				fr: 'Les avis sur certains détails (lecture du Coran, dhikr) varient selon les écoles juridiques et les savants. Cette page donne des repères généraux : pour ta pratique personnelle, rapproche-toi d\'un imam ou d\'une personne ressource religieuse de confiance.',
				wo: 'Xalaat ci yenn detail (jàng Alxuraan, dhikr) dañuy wuute ci écoles ak sëriñ yi. Xët wii ay repères yu yaatu la joxe : ngir sa jëf ci boppam, jegeñal imam walla nit ku am xam-xam ci diine bu la wóor.',
			},
			{
				type: 'tip',
				fr: "Utiliser le suivi de cycle de l'application t'aide à anticiper tes règles — utile aussi bien pour organiser ta pratique religieuse que pour repérer un cycle qui mériterait un avis médical.",
				wo: "Jëfandikoo topptoo cycle bu application bi dafa la dimbali xam règles yi laata ñu am — jariñ la ngir jëf diine ak ngir xam cycle bu war a am xetu médical.",
			},
		],
	},
	{
		id: 141,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'cycles'],
		ageRange: 'all',
		title: 'Les règles et la vie spirituelle chrétienne',
		titleWo: 'Règles ak dundu diine chrétien',
		description: "Ce que le christianisme dit vraiment des menstruations, entre héritage culturel et enseignement religieux.",
		descriptionWo: 'Li christianisme wax ci règles yi, ci diggante coutume ak jàngale diine.',
		stage: 'young',
		audio: true,
		readTime: '7 min',
		author: 'Marie-Claire Sène',
		authorWo: 'Marie-Claire Sène',
		rating: 4.7,
		readers: 980,
		featured: false,
		tags: ['Christianisme', 'Foi', 'Cycle', 'Règles', 'Religion'],
		tagsWo: ['Christianisme', 'Dëgg-dëgg', 'Cycle', 'Règles', 'Dëgg-dëgg'],
		content: [
			{
				type: 'heading',
				fr: 'Le corps, les cycles et la présence de Dieu',
				wo: 'Yaram wi, cycles yi ak nekkinu Yàlla',
			},
			{
				type: 'text',
				fr: "Contrairement à certaines traditions anciennes qui associaient les règles à une souillure rituelle, le christianisme d'aujourd'hui n'impose aucune interdiction religieuse liée aux menstruations : aucune Église majeure n'exige de dispense de prière, de communion ou de participation aux offices pendant cette période. Le corps qui saigne chaque mois n'éloigne en rien de Dieu — au contraire, il rappelle la puissance de création inscrite dans le corps féminin.",
				wo: "Safaan yenn coutumes yu yàgg yi doon boole règles yi ak sobe rituel, christianisme bu tey amul tere diine bu aju ci règles yi : benn Église bu mag bàyyiwul julli, communion walla bokk ci offices ci diirub jamono jii. Yaram wuy génne deret ci weer bu nekk du yóbbu la sori Yàlla — waaye moo firndeel doolem-création bi nekk ci yaram jigéen.",
			},
			{
				type: 'heading',
				fr: 'Un héritage culturel parfois plus lourd que la doctrine',
				wo: 'Coutume bu jaadu am solo lu ëpp doctrine bi',
			},
			{
				type: 'text',
				fr: "Dans certaines familles ou communautés, des habitudes de pudeur excessive ou de gêne autour des règles persistent — parfois transmises comme des traditions religieuses alors qu'elles relèvent surtout de la culture. Il est utile de distinguer ce qui vient réellement de l'enseignement de l'Église (rien, sur ce sujet précis) de ce qui vient d'habitudes sociales. Une femme n'a jamais à se sentir « sale » ou en faute à cause de son cycle.",
				wo: "Ci yenn njaboot walla communauté, coutume yu am-bopp walla yëngu-yëngu ci wàllu règles dañuy des — yenn saa dañu leen di jottali ni coutume diine, waaye ci culture lañu gëna bokk. Am na njariñ leer li Église jàngale (dara ci sujet bii) ak li bawoo ci coutume social. Jigéen ju nekk warul mukk yëg boppam « sobe » walla ci njumte ndax cycle-am.",
			},
			{
				type: 'heading',
				fr: 'Douleurs de règles et suivi médical',
				wo: 'Mettitu règles ak topptoo médical',
			},
			{
				type: 'list',
				itemsFr: [
					'Des règles douloureuses au point de gêner la vie quotidienne méritent un avis médical, pas seulement de la patience',
					"Prier pour trouver du réconfort et consulter un professionnel de santé ne s'opposent pas : la prière soutient, elle ne remplace pas un traitement",
					"Le suivi de cycle peut t'aider à repérer un rythme qui sort de l'ordinaire, à partager ensuite avec une sage-femme ou un médecin",
				],
				itemsWo: [
					'Règles yu metti ba jafey dundu bés bu nekk yelloo nañu xetu médical, du muñ rekk',
					'Julli ngir gis dal ak seeti professionnel santé duñu safaan : julli dafay taxawu, du wuutu faju',
					'Topptoo cycle bi mën na la dimbali xam ndam bu sortu ci normal, ngir ko wax ak sage-femme walla dokkeer',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « Une femme qui a ses règles ne devrait pas communier ou aller à l'église. »\n✅ Réalité : Aucune Église majeure n'impose une telle interdiction aujourd'hui. C'est une habitude culturelle ancienne, pas un enseignement religieux actuel.\n\n❌ Idée reçue : « Parler de ses règles est indécent, même entre femmes de la même famille. »\n✅ Réalité : En parler permet de repérer les problèmes de santé plus tôt et d'obtenir du soutien. Le silence n'a jamais protégé personne.\n\n❌ Idée reçue : « Souffrir en silence pendant ses règles est une preuve de foi ou de force. »\n✅ Réalité : Se soigner est un acte de responsabilité envers un corps que la tradition chrétienne appelle à respecter, pas une faiblesse spirituelle.",
				wo: "❌ Xalaat bu bawoo fen : « Jigéen ju am règles warul communier walla dem église. »\n✅ Dëgg : Benn Église bu mag terewul loolu tey. Coutume bu yàgg la, du jàngale diine bu tey.\n\n❌ Xalaat bu bawoo fen : « Wax règles indécent la, ba ci jigéen ñu bokk njaboot. »\n✅ Dëgg : Ko wax dafay dimbali gis jafe-jafe wér yu njëkk ak am ndimbal. Nëbb du mukk aar kenn.\n\n❌ Xalaat bu bawoo fen : « Muñ ci suuf ci diirub règles, firnde la ci ngëm walla doole. »\n✅ Dëgg : Faju, jëf bu responsabilité la ci yaram wi christianisme digal ñu teral, du néew doole spirituel.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner',
				wo: 'Fu nga war jëm',
			},
			{
				type: 'text',
				fr: "Pour la dimension spirituelle, un accompagnateur spirituel de confiance (pasteur, prêtre, aînée de la communauté) peut t'écouter sans jugement. Pour la dimension médicale, une sage-femme, un médecin ou un centre de santé peuvent identifier la cause de douleurs importantes ou de cycles irréguliers. La carte des centres de santé de l'application peut t'aider à trouver une structure proche de chez toi.",
				wo: "Ngir wàllu diine, accompagnateur spirituel bu la wóor (pasteur, prêtre, mag ju jigéen ci communauté) mën na la déglu te du àtte. Ngir wàllu médical, sage-femme, dokkeer walla centre de santé mën nañu xam cause bu mettit yu réy walla cycle yu amul ndëkk. Carte des centres de santé bu application bi mën na la dimbali gis structure jege sa kër.",
			},
			{
				type: 'warning',
				fr: 'Les sensibilités varient selon les familles, les Églises et les communautés. Cette page donne des repères généraux : pour ta situation, échange avec un accompagnateur spirituel de confiance ET un professionnel de santé.',
				wo: 'Yëngu-yëngu yi dañuy wuute ci njaboot, Églises ak communauté yi. Xët wii ay repères yu yaatu la joxe : ngir sa mbir, waxtaan ak accompagnateur spirituel bu la wóor AK professionnel de santé.',
			},
			{
				type: 'tip',
				fr: 'Le suivi de cycle de l\'application peut t\'aider à mieux connaître ton rythme, sans honte ni tabou — une information utile, pas un sujet à cacher.',
				wo: 'Topptoo cycle bu application bi mën na la dimbali gën a xam sa ndam, amul kersa walla tabou — xibaar bu jariñ la, du sujet bu war a nëbb.',
			},
		],
	},
	{
		id: 142,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'pregnant', 'postpartum'],
		ageRange: 'all',
		title: 'Allaitement, foi et bien-être du bébé en islam',
		titleWo: 'Nàmpal, ngëm ak wéru doom ci lislaam',
		description: "Ce que dit le Coran sur l'allaitement, et comment concilier recommandation religieuse et réalité de chaque mère.",
		descriptionWo: 'Li Alxuraan wax ci nàmpal, ak nan nga man a méngale digal diine ak dundu yaay yu nekk.',
		stage: 'pregnant',
		audio: true,
		readTime: '8 min',
		author: 'Aïcha Ndiaye, Conseillère',
		authorWo: 'Aïcha Ndiaye, Conseillère',
		rating: 4.8,
		readers: 1120,
		featured: false,
		tags: ['Islam', 'Foi', 'Allaitement', 'Post-partum', 'Religion'],
		tagsWo: ['Islam', 'Dëgg-dëgg', 'Nàmpal', 'Post-partum', 'Dëgg-dëgg'],
		content: [
			{
				type: 'heading',
				fr: 'Deux années recommandées, pas une obligation rigide',
				wo: 'Ñaari at yu ñu digal, du obligation bu dëggu',
			},
			{
				type: 'text',
				fr: "Le Coran évoque l'allaitement jusqu'à deux années complètes « pour qui veut mener l'allaitement à son terme » (sourate Al-Baqara, 2:233) — une recommandation, pas une obligation stricte, qui laisse la place au dialogue du couple et aux réalités de santé de la mère et de l'enfant. Cette durée rejoint d'ailleurs les recommandations actuelles de l'Organisation Mondiale de la Santé, qui préconise un allaitement exclusif les six premiers mois, puis une poursuite jusqu'à deux ans ou plus, associée à une alimentation diversifiée.",
				wo: "Alxuraan bi wax na nàmpal ba ñaari at yu mat « ngir ku bëgg jeexal nàmpal bi » (sourate Al-Baqara, 2:233) — digal la, du obligation bu dëggu, buy bàyyi barab ngir waxtaan ci sëy bi ak dundu wér yaay ji ak doom ji. Diirub jii dafay dalaale ak digal OMS bu tey, buy digal nàmpal bu mat ci juróom-benni weer yu njëkk, gannaaw dafay des ba ñaari at walla lu ko weesu, ànd ak lekk bu yaru.",
			},
			{
				type: 'heading',
				fr: "Quand l'allaitement est difficile",
				wo: 'Bu nàmpal jafee',
			},
			{
				type: 'text',
				fr: "Toutes les mères ne peuvent pas allaiter, ou pas aussi longtemps qu'elles le souhaiteraient — douleurs, production insuffisante, reprise du travail, raisons médicales. Le verset qui recommande l'allaitement précise lui-même « pour qui veut » : il ne s'agit pas d'un jugement sur les mères qui ne peuvent pas ou ne souhaitent pas allaiter jusqu'au terme. Nourrir son bébé avec du lait maternisé quand c'est nécessaire n'est en rien une faute religieuse.",
				wo: "Yaay yépp mënuñu nàmpal, walla mënuñu ko def diirub bu ñu bëgg — mettit, meew bu néew, delloosi liggéey, cause médicale. Ayat bi digal nàmpal bi moom ci boppam wax na « ngir ku bëgg » : du àtte yaay yi mënuñu walla bëgguñu nàmpal ba jeex. Lekkal doom ji ak meew artificiel bu ko soxlaa, amul njumte diine.",
			},
			{
				type: 'heading',
				fr: 'Allaitement, jeûne et prière',
				wo: 'Nàmpal, koor ak julli',
			},
			{
				type: 'list',
				itemsFr: [
					'Une mère qui allaite peut reporter le jeûne du Ramadan si elle estime que jeûner nuit à sa santé ou à celle du bébé — c\'est une permission explicite dans la tradition',
					'Les jours de jeûne non effectués se rattrapent plus tard, à un rythme adapté à la fatigue du post-partum',
					'La prière reste possible pendant l\'allaitement ; seule la période de saignement post-accouchement (nifas) suit des règles proches de celles des règles',
					"Demander de l'aide pour la fatigue ou les nuits difficiles n'est jamais un manque de foi — le Prophète encourageait l'entraide envers les jeunes mères",
				],
				itemsWo: [
					'Yaay juy nàmpal mën na yeexal koor Ramadan su xalaatee ne koor dafay lor wér-gëm walla wéru doom ji — ndigal lu leer la ci sunna',
					'Bés yu koor yu ñu tas dañu leen war a fesal ci ëllëg, ci ndam wu jëm ci sonn post-partum',
					'Julli mën na sax ci diirub nàmpal ; jamonoy deret post-accouchement (nifas) rekk moo topp leer yu jege règles yi',
					'Laaj ndimbal ngir sonn walla guddi yu jafe, du mukk ñàkk ngëm — Yonent bi dafa doon digal ndimbalante ci yaay yu bees',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « Une mère musulmane qui n'allaite pas jusqu'à deux ans désobéit à sa religion. »\n✅ Réalité : Le Coran précise « pour qui veut mener l'allaitement à son terme » — c'est une recommandation, pas une obligation stricte. La décision se prend selon la santé et la situation de la mère.\n\n❌ Idée reçue : « Donner du lait maternisé est une preuve de manque de foi ou d'amour maternel. »\n✅ Réalité : Quand l'allaitement n'est pas possible, nourrir son bébé autrement est un acte d'amour, pas une faute.\n\n❌ Idée reçue : « Il faut absolument reprendre le jeûne dès la fin des couches, même en allaitant. »\n✅ Réalité : La mère qui allaite peut reporter le jeûne si sa santé ou celle du bébé l'exige, et le rattraper plus tard dans l'année.",
				wo: "❌ Xalaat bu bawoo fen : « Yaay ju musulman bu nàmpalul ba ñaari at, dafa weddi diinam. »\n✅ Dëgg : Alxuraan bi leeral na « ngir ku bëgg jeexal nàmpal bi » — digal la, du obligation bu dëggu. Dogal bi ci wér ak mbiru yaay ji lay aju.\n\n❌ Xalaat bu bawoo fen : « Jox meew artificiel, firnde la ci ñàkk ngëm walla ñàkk mbëggeel yaay. »\n✅ Dëgg : Bu nàmpal manul, lekkal doom ji ci lenn yoon, jëf bu mbëggeel la, du njumte.\n\n❌ Xalaat bu bawoo fen : « War nga delloosi koor ci saa si ginnaaw couches, doonte danga di nàmpal. »\n✅ Dëgg : Yaay juy nàmpal mën na yeexal koor su wéram walla wéru doom ji laajee, di ko fesal ci ëllëg ci at mi.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner',
				wo: 'Fu nga war jëm',
			},
			{
				type: 'text',
				fr: "Pour des questions sur le jeûne pendant l'allaitement ou le rattrapage des jours, un imam de confiance peut conseiller selon ta situation. Pour les difficultés d'allaitement (douleurs, production, prise de poids du bébé), une sage-femme ou un centre de santé peuvent t'accompagner concrètement. Tu n'as pas à choisir entre bien faire pour ta foi et bien faire pour ta santé — les deux peuvent avancer ensemble.",
				wo: "Ngir laaj ci koor ci diirub nàmpal walla fesal bés yi, imam bu la wóor mën na la digal ci sa mbir. Ngir jafe-jafe nàmpal (mettit, meew, yaatuwaayu doom ji), sage-femme walla centre de santé mën nañu la ànd bu wóor. Doo wara tànn diggante def li baax ngir sa ngëm ak def li baax ngir sa wér — ñaar yépp mën nañu dox ci ñaar.",
			},
			{
				type: 'warning',
				fr: 'Les avis sur certains détails (rattrapage du jeûne, cas particuliers) peuvent varier selon les écoles. Cette page donne des repères généraux : pour ta situation précise, consulte un imam de confiance.',
				wo: 'Xalaat ci yenn detail (fesal koor, cas particulier) mën nañu wuute ci écoles yi. Xët wii ay repères yu yaatu la joxe : ngir sa mbir bu wóor, seeti imam bu la wóor.',
			},
			{
				type: 'tip',
				fr: "Si l'allaitement est douloureux ou que tu doutes de la quantité de lait, une sage-femme peut t'aider en quelques conseils pratiques — beaucoup de difficultés se résolvent avec un bon positionnement du bébé.",
				wo: 'Bu nàmpal mettee walla nga di xalaat ci lim meew mi, sage-femme mën na la dimbali ak lenn conseil bu jariñ — jafe-jafe yu bari dañuy sotti ak positionnement bu baax doom ji.',
			},
		],
	},
	{
		id: 143,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'pregnant', 'postpartum'],
		ageRange: 'all',
		title: 'Allaitement et maternité chrétienne',
		titleWo: 'Nàmpal ak maternité chrétienne',
		description: "Ce que le christianisme enseigne (et n'enseigne pas) sur l'allaitement, et comment prendre soin de soi en post-partum.",
		descriptionWo: 'Li christianisme jàngale (ak li jàngalewul) ci nàmpal, ak nan nga man a tangal sa bopp ci post-partum.',
		stage: 'pregnant',
		audio: true,
		readTime: '7 min',
		author: 'Marie-Claire Sène',
		authorWo: 'Marie-Claire Sène',
		rating: 4.7,
		readers: 890,
		featured: false,
		tags: ['Christianisme', 'Foi', 'Allaitement', 'Post-partum', 'Religion'],
		tagsWo: ['Christianisme', 'Dëgg-dëgg', 'Nàmpal', 'Post-partum', 'Dëgg-dëgg'],
		content: [
			{
				type: 'heading',
				fr: "Nourrir son enfant, un geste de soin béni",
				wo: 'Lekkal sa doom, jëf bu bark',
			},
			{
				type: 'text',
				fr: "La tradition chrétienne n'impose aucune règle stricte sur la durée de l'allaitement. La Bible évoque des images maternelles nourricières avec tendresse (« Comme une mère console son enfant, ainsi je vous consolerai », Ésaïe 66:13), sans jamais prescrire une méthode ou une durée précise. Allaiter, comme nourrir au biberon, sont des façons légitimes de prendre soin de son enfant : ce qui compte pour la foi chrétienne, c'est l'amour et l'attention portés à l'enfant, pas la technique utilisée.",
				wo: "Christianisme bi amul dogal bu dëggu ci diirub nàmpal. Bible bi wax na ay nataal yaay yu yaru ak yërmande (« Ni yaay dëfëlu doomam, noonu laa leen di dëfëlu », Ésaïe 66:13), waaye jàngalewul mukk benn méthode walla diirub wóor. Nàmpal, ni lekkal ci biberon, ñaar yépp ay yoon yu am solo ngir tangal sa doom : li am solo ngir ngëm chrétien mooy mbëggeel ak sopp bi ñu jox doom ji, du technique bi ñu jëfandikoo.",
			},
			{
				type: 'heading',
				fr: "La pression sociale n'est pas une exigence religieuse",
				wo: 'Pression social du digal diine',
			},
			{
				type: 'text',
				fr: "Beaucoup de mères ressentent une pression — familiale, communautaire, parfois présentée comme religieuse — à allaiter longtemps ou d'une certaine façon. Il est important de distinguer les attentes culturelles des enseignements réels de l'Église : aucune tradition chrétienne majeure ne fait de la durée d'allaitement une condition de bonne maternité ou de foi authentique.",
				wo: "Yaay yu bari dañuy yëg pression — njaboot, communauté, yenn saa ñu koy wone ni diine — ngir nàmpal diirub yàgg walla ci lenn yoon. Am na solo leer li culture di laaj ak li Église jàngale dëgg-dëgg : benn tradition chrétien bu mag du jàppe diirub nàmpal ni condition ngir yaay bu baax walla ngëm bu dëggu.",
			},
			{
				type: 'heading',
				fr: "Prendre soin de soi pendant qu'on prend soin du bébé",
				wo: 'Tangal sa bopp ci diirub ngay tangal doom ji',
			},
			{
				type: 'list',
				itemsFr: [
					"La fatigue du post-partum est réelle et légitime — demander de l'aide n'est pas un manque de foi",
					'Les communautés paroissiales peuvent offrir un vrai soutien pratique (repas, garde, écoute) aux jeunes mères',
					"Une dépression post-partum n'est ni une punition ni un manque de foi : c'est une condition médicale qui se soigne, et il faut en parler sans honte",
				],
				itemsWo: [
					'Sonnu post-partum dëgg-dëgg la te am solo — laaj ndimbal du ñàkk ngëm',
					'Communautés paroisse mën nañu jox ndimbal bu wóor (lekk, wottu, déglu) yaay yu bees',
					'Dépression post-partum du mbugal walla ñàkk ngëm : feebar la buy faju, war na ko wax amul kersa',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « Une bonne mère chrétienne allaite forcément, et longtemps. »\n✅ Réalité : Aucune Église n'enseigne cela. L'amour porté à l'enfant compte plus que la méthode d'alimentation choisie.\n\n❌ Idée reçue : « Se sentir triste ou dépassée après l'accouchement, c'est un manque de foi ou de gratitude envers Dieu. »\n✅ Réalité : Le baby-blues et la dépression post-partum sont des réalités médicales fréquentes, pas des fautes spirituelles. En parler à un soignant est une preuve de sagesse, pas de faiblesse.\n\n❌ Idée reçue : « Demander de l'aide pour s'occuper du bébé montre qu'on n'est pas à la hauteur. »\n✅ Réalité : L'entraide fait partie de la vie en communauté que le christianisme encourage. Accepter de l'aide protège la santé de la mère et du bébé.",
				wo: "❌ Xalaat bu bawoo fen : « Yaay bu baax chrétien, war na nàmpal, te diirub yàgg. »\n✅ Dëgg : Benn Église jàngalewul loolu. Mbëggeel bi ñu jox doom ji moo gëna am solo ni méthode bi ñu tànn.\n\n❌ Xalaat bu bawoo fen : « Yëg naqar walla ñàkk doole ginnaaw accouchement, firnde la ci ñàkk ngëm walla ñàkk gërëm ci Yàlla. »\n✅ Dëgg : Baby-blues ak dépression post-partum, feebar yu médical yu bari lañu, du njumte spirituel. Ko wax soignant, firnde la ci xam-xam, du néew doole.\n\n❌ Xalaat bu bawoo fen : « Laaj ndimbal ngir topptoo doom ji, dafay wone ne mënuloo. »\n✅ Dëgg : Ndimbalante bokk na ci dundu communauté bi christianisme digal. Nangu ndimbal dafay aar wéru yaay ji ak doom ji.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner',
				wo: 'Fu nga war jëm',
			},
			{
				type: 'text',
				fr: "Pour un soutien spirituel, les communautés paroissiales et les groupes de jeunes mères peuvent être une vraie ressource. Pour les difficultés d'allaitement ou les signes de dépression post-partum (tristesse persistante, perte d'intérêt, difficulté à s'occuper du bébé), une sage-femme, un médecin ou un centre de santé sont les bons interlocuteurs — plus tôt c'est repéré, plus vite ça s'améliore.",
				wo: "Ngir ndimbal spirituel, communautés paroisse ak groupes yaay yu bees mën nañu doon ressource bu wóor. Ngir jafe-jafe nàmpal walla siin dépression post-partum (naqar buy sax, ñàkk bëgg-bëgg, jafe topptoo doom ji), sage-femme, dokkeer walla centre de santé ñooy bon interlocuteur — su ñu ko gis gaaw, dafay gën a gaaw wér.",
			},
			{
				type: 'warning',
				fr: 'Cette page donne des repères généraux, valables pour la plupart des traditions chrétiennes. Pour un accompagnement personnalisé, rapproche-toi d\'un pasteur, prêtre ou accompagnateur spirituel de confiance.',
				wo: 'Xët wii ay repères yu yaatu la joxe, yu jëm ci ëpp traditions chrétien. Ngir ndimbal jëm ci yow, jegeñal pasteur, prêtre walla accompagnateur spirituel bu la wóor.',
			},
			{
				type: 'tip',
				fr: 'Une dépression post-partum se soigne bien quand elle est repérée tôt. Si tu te sens submergée plus de deux semaines après l\'accouchement, parles-en à un professionnel de santé — ce n\'est jamais une honte.',
				wo: 'Dépression post-partum dafay faju bu baax bu ñu ko gis gaaw. Su nga yëgee dafa la yem lu ëpp ñaari semaine ginnaaw accouchement, wax ko professionnel santé — du mukk kersa.',
			},
		],
	},
	{
		id: 144,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'menopause'],
		ageRange: '40+',
		title: 'Vivre la ménopause en paix avec sa foi',
		titleWo: 'Dund ménopause ci jàmm ak sa ngëm',
		description: "Comment les traditions religieuses présentes au Sénégal accompagnent cette transition, sans jamais la remplacer par un suivi médical.",
		descriptionWo: 'Nan traditions diine yi nekk ci Sénégal di ànd ci transition bii, te duñu ko wuutu ak topptoo médical.',
		stage: 'mature',
		audio: true,
		readTime: '8 min',
		author: 'Ndèye Fatou Diagne, Conseillère',
		authorWo: 'Ndèye Fatou Diagne, Conseillère',
		rating: 4.7,
		readers: 1050,
		featured: false,
		tags: ['Foi', 'Ménopause', 'Spiritualité', 'Religion'],
		tagsWo: ['Dëgg-dëgg', 'Ménopause', 'Spiritualité', 'Dëgg-dëgg'],
		content: [
			{
				type: 'heading',
				fr: 'Une transition, pas une fin',
				wo: 'Ab jubbanti, du ab jeex',
			},
			{
				type: 'text',
				fr: "La ménopause marque l'arrêt naturel des cycles menstruels, généralement entre 45 et 55 ans. Dans la plupart des traditions religieuses présentes au Sénégal, ce n'est ni une punition ni une diminution de la valeur d'une femme — c'est une étape naturelle de la vie, au même titre que la puberté. Les bouffées de chaleur, les changements d'humeur ou les troubles du sommeil ont des causes hormonales bien identifiées, que la foi peut accompagner sans jamais s'y substituer.",
				wo: "Ménopause mooy jeexitalu cycles menstruels yi ci njiitu, li ëpp diggante 45 ak 55 at. Ci ëpp traditions diine yu nekk ci Sénégal, du mbugal walla wàññi njariñu jigéen — ab jubbanti la ci dund gu naturel, ni puberté. Tàng gu gaaw, soppeku xel walla jafe-jafe nelaw am nañu cause hormonal bu leer, buy ngëm mën a ànd te du ko wuutu.",
			},
			{
				type: 'heading',
				fr: 'Ce que change la ménopause dans la pratique religieuse',
				wo: 'Lu ménopause soppi ci jëfu diine',
			},
			{
				type: 'text',
				fr: "En islam, l'arrêt définitif des règles a une conséquence concrète : la prière et le jeûne ne sont plus jamais suspendus pour cette raison, ce qui est vécu par beaucoup de femmes comme une nouvelle liberté dans leur pratique. Dans le christianisme, aucune règle religieuse ne change avec la ménopause — la participation à la vie de l'Église reste entière, comme avant.",
				wo: "Ci lislaam, jeexitalu règles yi bu dëggu, am na njariñ bu leer : julli ak koor duñu mukk bàyyeeku ngir loolu, li yaay yu bari di jàppe ni ab liberté bu bees ci seen jëfu diine. Ci christianisme, benn dogal diine soppikuwul ak ménopause — bokk ci dundu Église bi dafa des bu mat, ni bu njëkk.",
			},
			{
				type: 'heading',
				fr: 'Traverser cette étape avec du soutien',
				wo: 'Jaar ci etape bii ak ndimbal',
			},
			{
				type: 'list',
				itemsFr: [
					"Les bouffées de chaleur, sueurs nocturnes et troubles du sommeil peuvent être soulagés — parles-en à un professionnel de santé, ce n'est pas une fatalité à endurer seule",
					"La sécheresse vaginale, fréquente après la ménopause, se traite simplement (soins locaux, avis médical) et ne doit jamais être un sujet honteux",
					"Les groupes de femmes de la communauté religieuse ou du quartier — cercles de prière, groupes de bajenu gox — peuvent être une vraie source de soutien et d'écoute à cette étape",
					"La spiritualité (prière, méditation, lecture de textes sacrés) est reconnue comme une ressource de réconfort réelle, en complément du suivi médical",
				],
				itemsWo: [
					'Tàng gu gaaw, xasawaay guddi ak jafe-jafe nelaw mën nañu yombal — wax ko professionnel santé, du dara lu war a muñ sa rekk',
					'Sec vaginal, buy am ci ëpp ginnaaw ménopause, dafay faju bu yombo (soins local, xetu médical) te warul mukk am kersa',
					'Groupes jigéen yu communauté diine walla gox — cercles julli, groupes bajenu gox — mën nañu doon ressource bu wóor ci ndimbal ak déglu ci etape bii',
					'Spiritualité (julli, méditation, jàng téere yu sell) ñu ngi ko nangu ni ressource bu dëggu ci dal, buy dalaale ak topptoo médical',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « La ménopause marque la fin de la vie de femme, de son utilité ou de son attrait. »\n✅ Réalité : C'est une étape de vie parmi d'autres, souvent vécue par de nombreuses femmes comme une période de liberté et de sagesse retrouvées.\n\n❌ Idée reçue : « Après la ménopause, on n'a plus besoin de suivi gynécologique. »\n✅ Réalité : Le suivi reste important — dépistage du cancer du col et du sein notamment continuent d'être recommandés selon l'âge.\n\n❌ Idée reçue : « Les troubles de l'humeur pendant la ménopause sont juste dans la tête, il faut prier plus fort et attendre que ça passe. »\n✅ Réalité : Ces troubles ont une origine hormonale reconnue. La prière peut apporter du réconfort, mais un avis médical peut aussi soulager des symptômes qui n'ont pas à être endurés en silence.",
				wo: "❌ Xalaat bu bawoo fen : « Ménopause, mooy jeexitalu dundu jigéen, njariñam walla neexam. »\n✅ Dëgg : Ab etape ci dund la ci yeneen, jigéen yu bari dañu koy jàppe ni jamono liberté ak xam-xam bu bees.\n\n❌ Xalaat bu bawoo fen : « Ginnaaw ménopause, soxlawuloo topptoo gynécologique. »\n✅ Dëgg : Topptoo bi dafa des am solo — dépistage cancer col ak sein war na sax ñu digal ko ci at yi.\n\n❌ Xalaat bu bawoo fen : « Soppeku xel ci diirub ménopause, ci boppu rekk la, war nga julli bu metti te xaar mu jaar. »\n✅ Dëgg : Jafe-jafe yii am nañu cause hormonal bu ñu xam. Julli mën na indi dal, waaye xetu médical itam mën na yombal siin yu warul a muñ ci suuf.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner',
				wo: 'Fu nga war jëm',
			},
			{
				type: 'text',
				fr: "Pour les symptômes physiques (bouffées de chaleur, sécheresse, troubles du sommeil), une sage-femme, un médecin ou un centre de santé peuvent proposer des solutions adaptées. Pour le soutien moral et spirituel, les communautés religieuses et les groupes de femmes du quartier restent des ressources précieuses à toutes les étapes de la vie. La carte des centres de santé de l'application peut t'aider à trouver une consultation près de chez toi.",
				wo: "Ngir siin yaram (tàng gu gaaw, sec, jafe-jafe nelaw), sage-femme, dokkeer walla centre de santé mën nañu jox solutions yu jëm ci yow. Ngir ndimbal moral ak spirituel, communautés diine ak groupes jigéen gox bi ñooy ressources yu am solo ci etape yépp ci dund. Carte des centres de santé bu application bi mën na la dimbali gis consultation jege sa kër.",
			},
			{
				type: 'warning',
				fr: 'Cette page donne des repères généraux, valables pour la plupart des traditions religieuses présentes au Sénégal. Pour ta situation personnelle, un professionnel de santé reste le mieux placé pour évaluer tes symptômes.',
				wo: 'Xët wii ay repères yu yaatu la joxe, yu jëm ci ëpp traditions diine yu nekk ci Sénégal. Ngir sa mbir ci boppam, professionnel santé mooy kenn ku gëna mën a xool say siin.',
			},
			{
				type: 'tip',
				fr: "Si les bouffées de chaleur, les troubles du sommeil ou les changements d'humeur affectent vraiment ton quotidien, un avis médical peut t'apporter un vrai soulagement — tu n'as pas à tout endurer en silence.",
				wo: 'Su tàng gu gaaw, jafe-jafe nelaw walla soppeku xel di lor sa dund bu bés bu nekk, xetu médical mën na la indi yombalug bu wóor — doo wara muñ lépp ci suuf.',
			},
		],
	},
	{
		id: 145,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'contraception'],
		ageRange: 'all',
		title: 'Dépistage, pudeur et prévention',
		titleWo: 'Dépistage, kersa ak fagaru',
		description: "Se faire dépister (IST, cancers) sans se sentir en contradiction avec sa pudeur ou sa foi.",
		descriptionWo: 'Def dépistage (IST, cancers) amul yëg ne dangaa safaan sa kersa walla sa ngëm.',
		stage: 'young',
		audio: true,
		readTime: '8 min',
		author: 'Fatou Diop, Conseillère communautaire',
		authorWo: 'Fatou Diop, Conseillère communautaire',
		rating: 4.7,
		readers: 1310,
		featured: false,
		tags: ['Foi', 'IST', 'Dépistage', 'Pudeur', 'Religion'],
		tagsWo: ['Dëgg-dëgg', 'IST', 'Dépistage', 'Kersa', 'Dëgg-dëgg'],
		content: [
			{
				type: 'heading',
				fr: "Se faire dépister n'est pas un manque de pudeur",
				wo: 'Def dépistage du ñàkk kersa',
			},
			{
				type: 'text',
				fr: "Beaucoup de femmes retardent un dépistage (IST, cancer du col, cancer du sein) par gêne, par pudeur, ou par crainte du regard des autres. Pourtant, dans les traditions religieuses présentes au Sénégal, prendre soin de son corps et de sa santé est encouragé, pas condamné. La pudeur (haya en islam, dignité du corps dans le christianisme) concerne le respect et l'intimité de la relation de soin — elle ne justifie jamais de renoncer à se faire soigner.",
				wo: "Jigéen yu bari dañuy yeexal dépistage (IST, cancer col, cancer sein) ndax yëngu-yëngu, kersa, walla ragal xool yu ñeneen. Waaye ci traditions diine yu nekk ci Sénégal, tangal sa yaram ak sa wér, ñu ngi ko digal, du ñu ko tere. Kersa (haya ci lislaam, dignité yaram ci christianisme) dafa aju ci teraanga ak sutura relation soin bi — du mukk firnde ngir bàyyi faju.",
			},
			{
				type: 'heading',
				fr: 'Ce que dit la foi sur le soin du corps',
				wo: 'Li ngëm wax ci soin yaram wi',
			},
			{
				type: 'list',
				itemsFr: [
					"En islam, la préservation de la vie et de la santé (hifz al-nafs) est l'un des grands objectifs du droit musulman — se faire dépister s'inscrit dans cette responsabilité",
					'Le christianisme considère le corps comme un « temple » qui mérite attention et respect, ce qui inclut le suivi médical régulier',
					"Consulter un soignant du sexe opposé quand c'est nécessaire est permis dans les deux traditions quand la nécessité médicale ou l'absence d'alternative l'exige",
					"Demander une consultation avec une femme soignante, quand c'est possible, est une demande légitime que la plupart des structures de santé s'efforcent de respecter",
				],
				itemsWo: [
					'Ci lislaam, aar bakkan ak wér (hifz al-nafs) benn la ci yéene yu mag yu yoonu lislaam — def dépistage bokk na ci responsabilité bii',
					'Christianisme dafay jàppe yaram wi ni « kër » buy yelloo topptoo ak teraanga, loolu dafa ëmb topptoo médical bu sax',
					'Seeti soignant bu sex bu wuute, bu ko soxlaa, yamal nañu ko ci ñaari traditions bu aajo médical laajee walla amul yeneen',
					'Laaj consultation ak jigéen ju soignante, bu ko mën a am, laaj lu am solo la ëpp structures santé dañuy jéem a teral',
				],
			},
			{
				type: 'heading',
				fr: 'Dépasser la peur du jugement',
				wo: 'Wees ragal àtte',
			},
			{
				type: 'text',
				fr: "La peur d'être jugée — par la famille, la communauté, ou même son propre entourage religieux — est l'un des plus grands freins au dépistage. Pourtant, la plupart des soignants au Sénégal sont formés pour accueillir ces sujets avec respect et confidentialité, sans lien avec la religion ou le statut marital de la patiente. Un test de dépistage ou une consultation gynécologique n'a rien à voir avec un jugement de valeur sur ta vie ou tes choix.",
				wo: "Ragal ñu àtte la — njaboot, communauté, walla sax sa gox diine — benn la ci frein yu gëna réy ci dépistage. Waaye ëpp soignants ci Sénégal dañu leen formé ngir nangu sujets yii ak teraanga ak sekk, amul jokkoo ak diine walla statut sa mariage. Test dépistage walla consultation gynécologique amul lenn lu jëm ci àtte sa dund walla say tànn.",
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « Une femme mariée et fidèle n'a pas besoin de se faire dépister pour les IST. »\n✅ Réalité : Certaines IST peuvent rester silencieuses pendant des années et être transmises sans que personne ne le sache. Le dépistage protège, il n'accuse personne.\n\n❌ Idée reçue : « Parler de sa poitrine ou de sa zone intime à un soignant est indécent, même pour un dépistage. »\n✅ Réalité : Ces consultations font partie du soin médical de routine. Les soignants sont formés pour en parler avec professionnalisme et respect.\n\n❌ Idée reçue : « Si on n'a pas de symptôme, il n'y a pas besoin de se faire dépister. »\n✅ Réalité : La plupart des cancers du col et beaucoup d'IST ne donnent aucun symptôme au début. C'est justement pour cela que le dépistage régulier est recommandé, symptôme ou pas.",
				wo: "❌ Xalaat bu bawoo fen : « Jigéen ju séy te dëggu, soxlawul dépistage IST. »\n✅ Dëgg : Yenn IST mën nañu des ci suuf diirub at yu bari te jotti amul kenn xam ko. Dépistage dafay aar, du àtte kenn.\n\n❌ Xalaat bu bawoo fen : « Wax sa sino walla sa barab bu sutura ak soignant, indécent la, ba ci dépistage. »\n✅ Dëgg : Consultations yii bokk nañu ci topptoo médical bu sax. Soignants dañu leen formé ngir ko wax ak xam-xam ak teraanga.\n\n❌ Xalaat bu bawoo fen : « Su amuloo siin, soxlawoo dépistage. »\n✅ Dëgg : Ëpp cancer col ak IST yu bari amuñu benn siin ci njëkk. Loolu tax dépistage bu sax ñu koy digal, siin walla amul siin.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner',
				wo: 'Fu nga war jëm',
			},
			{
				type: 'text',
				fr: "Les centres de santé, centres de dépistage et cabinets de sage-femme ou de gynécologie accueillent ces consultations en toute confidentialité. Si la présence d'une soignante te met plus à l'aise, tu peux le demander directement. La carte des centres de santé et le répertoire de médecins de l'application peuvent t'aider à trouver une structure adaptée près de chez toi.",
				wo: "Centres de santé, centres dépistage ak cabinets sage-femme walla gynécologie dañuy nangu consultations yii ci sekk. Su nekkinu jigéen soignante di la yombal, mën nga ko laaj direkt. Carte des centres de santé ak répertoire des médecins bu application bi mën nañu la dimbali gis structure jub jege sa kër.",
			},
			{
				type: 'warning',
				fr: 'Cette page donne des repères généraux sur la compatibilité entre foi et prévention. Pour toute question de santé précise, un professionnel de santé reste le bon interlocuteur.',
				wo: 'Xët wii ay repères yu yaatu la joxe ci méngale ngëm ak fagaru. Ngir laaj wér bu wóor, professionnel de santé mooy bon interlocuteur.',
			},
			{
				type: 'tip',
				fr: "Le dépistage régulier (IST, col de l'utérus, seins selon ton âge) est un acte de responsabilité envers toi-même — pas un manque de pudeur ni de foi.",
				wo: 'Dépistage bu sax (IST, col utérus, sein ci sa at) jëf bu responsabilité la jëm ci yow — du ñàkk kersa walla ñàkk ngëm.',
			},
		],
	},
	{
		id: 146,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious'],
		ageRange: 'all',
		title: 'Respect, consentement et vie de couple',
		titleWo: 'Teraanga, consentement ak dundu sëy',
		description: "Ce que les traditions religieuses enseignent vraiment sur le respect dans le couple, et où trouver de l'aide en cas de pression ou de violence.",
		descriptionWo: 'Li traditions diine jàngale dëgg-dëgg ci teraanga ci sëy bi, ak fu nga man a am ndimbal su amee pression walla violence.',
		stage: 'young',
		audio: true,
		readTime: '9 min',
		author: 'Fatou Diop, Conseillère communautaire',
		authorWo: 'Fatou Diop, Conseillère communautaire',
		rating: 4.8,
		readers: 1470,
		featured: false,
		tags: ['Foi', 'Consentement', 'Respect', 'Couple', 'Religion'],
		tagsWo: ['Dëgg-dëgg', 'Consentement', 'Teraanga', 'Sëy', 'Dëgg-dëgg'],
		content: [
			{
				type: 'heading',
				fr: 'Toutes les traditions appellent au respect mutuel',
				wo: 'Traditions yépp dañuy woo ci teraanga bu ñaar',
			},
			{
				type: 'text',
				fr: "Que l'on soit musulmane, chrétienne ou d'une autre confession, les traditions religieuses présentes au Sénégal enseignent, dans leur esprit, le respect, la bienveillance et la protection au sein du couple. En islam, la relation conjugale est décrite comme fondée sur « l'affection et la miséricorde » (Coran, 30:21). Dans le christianisme, l'amour conjugal est appelé à être « patient » et « bienveillant » (1 Corinthiens 13). Aucune tradition n'enseigne que le mariage autorise la violence, l'humiliation ou la contrainte.",
				wo: "Ku musulman, ku chrétien walla yeneen diine, traditions diine yu nekk ci Sénégal dañuy jàngale, ci seen xel, teraanga, yërmande ak aar ci biir sëy bi. Ci lislaam, relation conjugale ñu ngi ko wone ni dafa sukkandiku ci « mbëggeel ak yërmande » (Alxuraan, 30:21). Ci christianisme, mbëggeel conjugal war na doon « muñ » ak « yërmande » (1 Corinthiens 13). Benn tradition jàngalewul ne sëy bi dafay yamal violence, toroxal walla contrainte.",
			},
			{
				type: 'heading',
				fr: 'Le consentement compte aussi dans le mariage',
				wo: 'Consentement am na solo itam ci sëy bi',
			},
			{
				type: 'text',
				fr: "Une idée reçue répandue veut que le mariage rende le consentement automatique et permanent. Ce n'est vrai dans aucune tradition religieuse sérieuse : le respect du refus d'un conjoint fait partie du respect dû à sa personne. La contrainte, la peur ou la pression ne remplacent jamais un accord donné librement — dans l'intimité comme dans toute autre décision du couple.",
				wo: "Xalaat bu bawoo fen buy sax na sëy bi dafay tax consentement bu automatique te bu jeexul. Loolu dëguwul ci benn tradition diine bu wóor : teg déet sa moroom bokk na ci teraanga bi mu yelloo. Contrainte, ragal walla pression, duñu mukk wuutu ndigal lu libre — ci sutura ni ci yeneen dogal sëy bi.",
			},
			{
				type: 'heading',
				fr: 'Reconnaître les signes de violence ou de pression',
				wo: 'Xàmmee siin violence walla pression',
			},
			{
				type: 'list',
				itemsFr: [
					'Les coups, les gestes brutaux ou les contraintes physiques sont des violences, quelle que soit la relation entre les personnes',
					"Les humiliations répétées, les insultes ou le dénigrement constant sont aussi une forme de violence — elle n'est pas que physique",
					"Empêcher l'accès aux soins, à l'argent, ou à la famille est une forme de contrôle qui n'a sa place dans aucune tradition religieuse",
					"Une pression constante pour obtenir un acte non désiré, même dans le couple, n'est jamais légitimée par la religion",
				],
				itemsWo: [
					'Dóor, jëf yu wolla walla contrainte physique, ay violence lañu, lu mu doon relation bi diggante nit ñi',
					'Toroxal buy sax, xas walla suufeel bu sax, ay violence itam lañu — du rekk ci yaram',
					'Tere accès ci faju, ci xaalis, walla ci njaboot, ab forme contrôle bu amul barab ci benn tradition diine',
					'Pression bu sax ngir am jëf bu bëggul, ba ci sëy bi, du mukk diine dëggal ko',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « Ce qui se passe dans un couple marié est une affaire privée, y compris la violence. »\n✅ Réalité : La violence conjugale est une atteinte à la santé et à la dignité de la personne. Aucune tradition religieuse n'enseigne qu'elle doive être tolérée en silence.\n\n❌ Idée reçue : « Une femme pieuse doit tout supporter pour préserver son mariage. »\n✅ Réalité : Préserver sa santé et sa sécurité fait aussi partie de la responsabilité envers soi-même que les traditions religieuses reconnaissent.\n\n❌ Idée reçue : « Demander de l'aide à l'extérieur du couple ou de la famille est une trahison ou un manque de foi. »\n✅ Réalité : Chercher du soutien — auprès d'un soignant, d'une bajenu gox, d'une association ou d'un guide religieux de confiance — est un acte de préservation de soi, pas une trahison.",
				wo: "❌ Xalaat bu bawoo fen : « Li di xew ci sëy bu takk, mbir bu biir kër la, ba violence. »\n✅ Dëgg : Violence conjugale, ab tooñ la ci wér ak dignité nit ki. Benn tradition diine jàngalewul ne war na muñ ko ci suuf.\n\n❌ Xalaat bu bawoo fen : « Jigéen ju ragal Yàlla war na muñ lépp ngir aar sëyam. »\n✅ Dëgg : Aar sa wér ak sa sécurité bokk na itam ci responsabilité jëm ci sa bopp bu traditions diine nangu.\n\n❌ Xalaat bu bawoo fen : « Laaj ndimbal ci biti sëy bi walla njaboot, ab wor la walla ñàkk ngëm. »\n✅ Dëgg : Wut ndimbal — ci soignant, bajenu gox, association walla kilifa diine bu la wóor — jëf bu aar sa bopp la, du wor.",
			},
			{
				type: 'heading',
				fr: "Où trouver de l'aide",
				wo: 'Fu nga man a am ndimbal',
			},
			{
				type: 'text',
				fr: "Si tu vis une situation de pression ou de violence, tu n'es pas seule et des solutions existent : un professionnel de santé (soumis à la confidentialité), une bajenu gox de ton quartier, une association de défense des droits des femmes, ou un guide religieux de confiance sensible à ces questions peuvent t'écouter et t'orienter. En cas de violence physique ou sexuelle, un certificat médical établi rapidement protège tes droits, même si tu ne souhaites pas porter plainte immédiatement. L'espace Soutien & écoute de l'application recense des lignes d'écoute et des contacts utiles, et l'orientation sensible peut t'aider à identifier les ressources adaptées à ta situation.",
				wo: "Su nga nekkee ci pression walla violence, doo yaw rekk te wàll am nañu : professionnel santé (bu teg sekk), bajenu gox bu sa gox, association yuy aar droits jigéen, walla kilifa diine bu la wóor buy xam laaj yii, mën nañu la déglu ak jubbanti. Su amee violence ci yaram walla ci jaxaan, certificat médical bu gaaw dafay aar say droits, doonte bëgguloo teg plainte ci saa si. Béréb Soutien & écoute bu application bi dafa lim ay lignes déglu ak contacts yu jariñ, te orientation sensible mën na la dimbali xam ressources yu jëm ci sa mbir.",
			},
			{
				type: 'warning',
				fr: 'Si tu es en danger immédiat, contacte les services d\'urgence ou rends-toi dans un lieu sûr. Cette page donne des repères généraux : chaque situation mérite une écoute individualisée, sans jugement.',
				wo: 'Su nga nekkee ci danger ci saa si, jokkoo ak services urgence walla dem ci barab bu wér. Xët wii ay repères yu yaatu la joxe : mbir bu nekk yelloo na déglu ju jëm ci moom, amul àtte.',
			},
			{
				type: 'tip',
				fr: "Parler à quelqu'un — une amie, une sœur, une bajenu gox, un soignant — est un premier pas qui n'engage à rien, mais qui ouvre des portes.",
				wo: 'Wax ak kenn — xarit, mag ju jigéen, bajenu gox, soignant — jéego bu njëkk la buy la teg dara, waaye dafay ubbi bunt.',
			},
		],
	},
	{
		id: 147,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious'],
		ageRange: 'all',
		title: 'Excision et religion : ce que disent vraiment les textes',
		titleWo: 'Xaraf ak diine : li texte yi dëgg-dëgg wax',
		description: "Pourquoi l'excision n'est une obligation ni en islam ni dans le christianisme, et ce que cela change pour protéger une fille.",
		descriptionWo: "Lu tax xaraf du obligation ci lislaam walla ci christianisme, ak lu ko soppi ngir aar ab janq.",
		stage: 'young',
		audio: true,
		readTime: '8 min',
		author: 'Fatou Diop, Conseillère communautaire',
		authorWo: 'Fatou Diop, Conseillère communautaire',
		rating: 4.8,
		readers: 1580,
		featured: false,
		tags: ['Foi', 'Excision', 'MGF', 'Religion', 'Protection'],
		tagsWo: ['Dëgg-dëgg', 'Xaraf', 'MGF', 'Dëgg-dëgg', 'Aar'],
		content: [
			{
				type: 'heading',
				fr: 'Une pratique culturelle, pas une prescription religieuse',
				wo: 'Coutume la, du digal diine',
			},
			{
				type: 'text',
				fr: "L'excision (mutilation génitale féminine, MGF) est parfois présentée comme une obligation religieuse, en particulier en islam. Pourtant, ni le Coran ni la Bible ne mentionnent ou n'exigent cette pratique. L'Organisation Mondiale de la Santé, l'UNICEF et la quasi-totalité des grandes autorités religieuses musulmanes et chrétiennes s'accordent : l'excision est une coutume ethnique et sociale antérieure à ces religions, pratiquée par certaines communautés musulmanes, chrétiennes et même animistes — et absente chez la grande majorité des musulmans et chrétiens dans le monde.",
				wo: "Xaraf (mutilation génitale féminine, MGF) yenn saa ñu koy wone ni obligation diine, sunu ngir lislaam. Waaye Alxuraan walla Bible wax nañu ko, laaj nañu ko. OMS, UNICEF ak ëpp kilifa diine yu réy yu musulman ak chrétien dañu bokk ci benn xalaat : xaraf, coutume ethnique ak social la bu njëkk diine yii, ñu ngi ko def ci yenn communauté musulman, chrétien ak sax animiste — te amul ci ëpp musulman ak chrétien ci àdduna bi.",
			},
			{
				type: 'heading',
				fr: 'Ce que disent les autorités religieuses',
				wo: 'Li kilifa diine yi wax',
			},
			{
				type: 'list',
				itemsFr: [
					"Al-Azhar, l'une des plus hautes autorités de l'islam sunnite, a déclaré l'excision non obligatoire et contraire aux objectifs de préservation de la santé (hifz al-nafs) que la religion protège",
					"De nombreux pays à majorité musulmane (Arabie Saoudite, Maroc, Tunisie, Algérie, la plupart du Moyen-Orient) n'ont jamais pratiqué l'excision — la preuve que ce n'est pas une exigence de l'islam lui-même",
					"Aucune Église chrétienne n'enseigne ou ne recommande l'excision ; là où elle existe dans des communautés chrétiennes, c'est un héritage ethnique antérieur à la conversion",
					"De plus en plus d'imams et de leaders religieux au Sénégal se mobilisent publiquement contre l'excision, précisément parce qu'elle n'est pas une obligation religieuse",
				],
				itemsWo: [
					"Al-Azhar, benn ci kilifa yu gëna réy yu islam sunnite, wax na ne xaraf du obligation te safaan la ak yéene aar wér-gëm (hifz al-nafs) bu diine bi aar",
					"Réew yu bari yu majorité musulman (Arabie Saoudite, Maroc, Tunisie, Algérie, ëpp Moyen-Orient) defuñu mukk xaraf — firnde la ne du digal lislaam ci boppam",
					"Benn Église chrétien jàngalewul walla digalul xaraf ; fu mu am ci communauté chrétien, coutume ethnique bu njëkk conversion la",
					"Imam ak leaders diine yu bari ci Sénégal dañuy mobiliser ci biti ci xeex xaraf, sunu ndax du obligation diine",
				],
			},
			{
				type: 'heading',
				fr: "Les conséquences sur la santé, une réalité à ne pas minimiser",
				wo: 'Njariñ ci wér, dëgg bu warul ñu ko wàññi',
			},
			{
				type: 'text',
				fr: "Au-delà de la question religieuse, l'excision comporte des risques de santé réels et documentés : douleurs chroniques, complications lors de l'accouchement, infections, difficultés urinaires, et impact psychologique important. Protéger une fille de cette pratique n'est pas s'opposer à la tradition familiale ou à la foi — c'est protéger sa santé, ce que toutes les traditions religieuses présentes au Sénégal appellent à faire.",
				wo: "Lu weesu laaj diine bi, xaraf am na risque wér yu dëgg te ñu xam bu baax : mettit bu sax, complications ci accouchement, infection, jafe-jafe urinaire, ak impact psychologique bu réy. Aar ab janq ci coutume bii, du safaan tradition njaboot walla ngëm — mooy aar wéram, li traditions diine yu nekk ci Sénégal digal ñu def.",
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « L'excision est une obligation religieuse en islam. »\n✅ Réalité : Le Coran ne la mentionne pas. Al-Azhar et de nombreuses autorités islamiques la déclarent non obligatoire, et la majorité des pays musulmans dans le monde ne la pratiquent pas.\n\n❌ Idée reçue : « Une fille non excisée ne pourra pas se marier ou sera rejetée par sa communauté. »\n✅ Réalité : Dans de nombreuses communautés au Sénégal et ailleurs, l'excision recule fortement, notamment sous l'impulsion de leaders religieux eux-mêmes. Les mentalités évoluent.\n\n❌ Idée reçue : « C'est un rite qui purifie la fille et est nécessaire à sa dignité. »\n✅ Réalité : La dignité d'une fille ne dépend d'aucune intervention sur son corps. Les grandes traditions religieuses affirment au contraire que le corps de chaque personne mérite respect et protection tel qu'il est.",
				wo: "❌ Xalaat bu bawoo fen : « Xaraf, obligation diine la ci lislaam. »\n✅ Dëgg : Alxuraan wax ko. Al-Azhar ak kilifa islamique yu bari dañu ko wax ni du obligation, te ëpp réew musulman ci àdduna bi defuñu ko.\n\n❌ Xalaat bu bawoo fen : « Janq bu xarafuñu, mënu séy walla communauté bi dina ko fóore. »\n✅ Dëgg : Ci communauté yu bari ci Sénégal ak feneen, xaraf dafay wàññiku bu réy, sunu ndax kilifa diine ñoo koy jiitu. Xalaat yi dañuy soppiku.\n\n❌ Xalaat bu bawoo fen : « Rite la buy sellal janq bi te am na solo ngir dignitéam. »\n✅ Dëgg : Dignitéu janq bu nekk aju ci benn jëf ci yaramam. Traditions diine yu réy dañuy wax safaan : yaramu nit ku nekk yelloo na teraanga ak aar ni mu nekke.",
			},
			{
				type: 'heading',
				fr: "Où trouver de l'aide",
				wo: 'Fu nga man a am ndimbal',
			},
			{
				type: 'text',
				fr: "Si tu veux protéger une fille de ta famille de l'excision, ou si tu as des questions sur les conséquences de santé d'une excision déjà pratiquée, un professionnel de santé (sage-femme, médecin, centre de santé) peut t'écouter sans jugement et t'orienter. Des associations sénégalaises de lutte contre l'excision et des leaders religieux engagés peuvent aussi accompagner les familles dans ce choix, y compris en expliquant la position religieuse à l'entourage.",
				wo: "Su nga bëggee aar ab janq ci sa njaboot ci xaraf, walla su amee laaj ci njariñ wér bu xaraf bu ñu def, professionnel santé (sage-femme, dokkeer, centre de santé) mën na la déglu amul àtte te jubbanti la. Associations sénégalais yuy xeex xaraf ak leaders diine yu ñu wóolu mën nañu itam ànd ak njaboot yi ci tànn bii, ba ci leeral position diine bi gox bi.",
			},
			{
				type: 'warning',
				fr: "La loi sénégalaise interdit l'excision depuis 1999 (loi n°99-05). Cette page donne des repères généraux sur la question religieuse : pour toute question de santé liée à une excision, un professionnel de santé reste le bon interlocuteur.",
				wo: "Sunu yoonu Sénégal tere na xaraf li dale 1999 (loi n°99-05). Xët wii ay repères yu yaatu la joxe ci laaj diine bi : ngir laaj wér bu aju ci xaraf, professionnel de santé mooy bon interlocuteur.",
			},
			{
				type: 'tip',
				fr: "Un imam ou un accompagnateur spirituel engagé contre l'excision peut être un allié précieux pour convaincre une famille — la religion n'est jamais un argument valable pour justifier cette pratique.",
				wo: "Imam walla accompagnateur spirituel bu wóolu xeex xaraf mën na doon allié bu am solo ngir dëggal njaboot — diine du mukk ab argument bu wóor ngir dëggal coutume bii.",
			},
		],
	},
	{
		id: 148,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'pregnant', 'trying'],
		ageRange: 'all',
		title: 'Fausse couche, deuil périnatal et foi en islam',
		titleWo: 'Wadd doom, njumte ak ngëm ci lislaam',
		description: "Comment l'islam accompagne la perte d'une grossesse ou d'un bébé, sans jamais la présenter comme une punition.",
		descriptionWo: "Nan lislaam di ànd ci wadd doom walla ñàkk bébé, du ko mukk wone ni mbugal.",
		stage: 'pregnant',
		audio: true,
		readTime: '8 min',
		author: 'Aïcha Ndiaye, Conseillère',
		authorWo: 'Aïcha Ndiaye, Conseillère',
		rating: 4.8,
		readers: 990,
		featured: false,
		tags: ['Islam', 'Foi', 'Deuil', 'Fausse couche', 'Religion'],
		tagsWo: ['Islam', 'Dëgg-dëgg', 'Njumte', 'Wadd doom', 'Dëgg-dëgg'],
		content: [
			{
				type: 'heading',
				fr: 'Une perte reconnue et accompagnée',
				wo: 'Ab ñàkk ñu nangu te ànd ci',
			},
			{
				type: 'text',
				fr: "La fausse couche ou la perte d'un bébé touche de nombreuses femmes, souvent en silence. En islam, cette perte est reconnue avec compassion : le bébé perdu (siqt) est considéré comme faisant partie de la miséricorde de Dieu envers les parents, et sa perte n'est jamais un signe de punition ou de faute des parents.",
				wo: "Wadd doom walla ñàkk bébé dafa laal jigéen yu bari, ci suuf sekk. Ci lislaam, ñàkk bii ñu ngi ko nangu ak yërmande : bébé bi wadd (siqt) ñu ngi ko jàppe ni bokk na ci yërmandeu Yàlla jëm ci waajur yi, te ñàkkam du mukk siin mbugal walla njumte waajur yi.",
			},
			{
				type: 'heading',
				fr: 'Ce que dit la tradition sur le deuil',
				wo: 'Li sunna wax ci njumte',
			},
			{
				type: 'list',
				itemsFr: [
					"Un fœtus qui a atteint 4 mois de grossesse (120 jours), selon la plupart des avis, reçoit un nom et une prière funéraire simplifiée (salat al-janazah) est recommandée par de nombreux savants",
					"Avant ce terme, l'enfant n'est pas nécessairement soumis à ces rites, mais les parents peuvent tout de même prier et demander la miséricorde de Dieu pour lui",
					"Le deuil est autorisé et encouragé à être exprimé — pleurer la perte d'un enfant n'est pas un manque de foi ou de patience (sabr) ; la patience ne signifie pas l'absence de chagrin",
					"La reprise du jeûne ou de la prière après un accouchement ou une fausse couche suit les règles du nifas (saignement post-partum), à clarifier avec un imam selon la situation",
				],
				itemsWo: [
					"Fœtus bu am 4 weer ci gàtt (120 fan), ci ëpp xalaat, dañu koy jox tur te salat al-janazah bu yombo, sëriñ yu bari dañu ko digal",
					"Balaa loolu, doom ji du war a am rite yooyu, waaye waajur yi mën nañu sax julli ak laaj yërmande Yàlla ngir moom",
					"Njumte, ñu ngi ko yamal te digal ñu ko wone — jooy ñàkku doom, du ñàkk ngëm walla ñàkk muñ (sabr) ; muñ, du tekki amul naqar",
					"Delloosi koor walla julli ginnaaw accouchement walla wadd doom, moo topp leer yu nifas (deret post-partum), ngir ko leeral ak imam ci sa mbir",
				],
			},
			{
				type: 'heading',
				fr: 'Traverser cette épreuve',
				wo: 'Jaar ci nattu bii',
			},
			{
				type: 'text',
				fr: "Il n'y a aucune honte à pleurer, à avoir besoin de temps, ou à consulter un professionnel de santé mentale après une perte périnatale. La communauté (famille, amies, imam) peut être une source de réconfort réel — accepter du soutien n'est jamais une faiblesse. Beaucoup de femmes ressentent aussi de la culpabilité après une fausse couche : dans l'immense majorité des cas, rien n'aurait pu être fait pour l'éviter, et ce n'est jamais une punition divine.",
				wo: "Amul kersa ngir jooy, ngir soxla waxtu, walla ngir seeti professionnel santé mentale ginnaaw ñàkk périnatal. Communauté bi (njaboot, xarit, imam) mën na doon ressource bu wóor ci dal — nangu ndimbal du mukk néew doole. Jigéen yu bari dañuy yëg itam njumte ginnaaw wadd doom : ci ëpp cas yi, amul lu mën a ko moytu, te du mukk mbugal mu Yàlla.",
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « Une fausse couche est une punition de Dieu pour un péché caché. »\n✅ Réalité : La perte d'une grossesse a des causes médicales dans l'immense majorité des cas (anomalies chromosomiques, causes hormonales...). Ce n'est jamais une punition.\n\n❌ Idée reçue : « Il faut vite passer à autre chose et ne pas trop en parler, sinon c'est un manque de patience (sabr). »\n✅ Réalité : La patience en islam n'exclut pas le chagrin. Le Prophète lui-même a pleuré la perte de ses propres enfants.\n\n❌ Idée reçue : « Un bébé perdu avant terme n'a droit à aucune considération religieuse. »\n✅ Réalité : Selon de nombreux avis, un fœtus ayant atteint 4 mois reçoit un nom et une prière funéraire ; même avant ce terme, les parents peuvent prier pour lui.",
				wo: "❌ Xalaat bu bawoo fen : « Wadd doom, mbugal mu Yàlla la ngir bàkkaar bu nëbb. »\n✅ Dëgg : Ñàkku gàtt am na cause médical ci ëpp cas yi (anomalies chromosomiques, cause hormonal...). Du mukk mbugal.\n\n❌ Xalaat bu bawoo fen : « War nga gaaw wees te bañ ko wax lool, lu dul loolu, ñàkk muñ (sabr) la. »\n✅ Dëgg : Muñ ci lislaam jalewul naqar. Yonent bi moom ci boppam jooy na ñàkku ay doomam.\n\n❌ Xalaat bu bawoo fen : « Bébé bu wadd balaa terme, amul droit diine. »\n✅ Dëgg : Ci ëpp xalaat, fœtus bu am 4 weer dañu koy jox tur te salat funéraire ; ba balaa loolu sax, waajur yi mën nañu julli ngir moom.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner',
				wo: 'Fu nga war jëm',
			},
			{
				type: 'text',
				fr: "Un imam de confiance peut expliquer les rites adaptés à ta situation (nom, prière, enterrement). Pour la dimension médicale et émotionnelle, une sage-femme, un médecin ou un centre de santé peuvent t'accompagner, y compris pour un soutien psychologique si le chagrin est difficile à porter seule.",
				wo: "Imam bu la wóor mën na leeral rite yu jëm ci sa mbir (tur, julli, suul). Ngir wàllu médical ak émotionnel, sage-femme, dokkeer walla centre de santé mën nañu la ànd, ba ci ndimbal psychologique su naqar bi jafee muñ sa rekk.",
			},
			{
				type: 'warning',
				fr: 'Les avis sur les rites précis (âge du fœtus, prière funéraire) varient selon les écoles. Cette page donne des repères généraux : pour ta situation, consulte un imam de confiance.',
				wo: 'Xalaat ci rite yu wóor (atu fœtus, salat funéraire) dañuy wuute ci écoles yi. Xët wii ay repères yu yaatu la joxe : ngir sa mbir, seeti imam bu la wóor.',
			},
			{
				type: 'tip',
				fr: "Parler de ta perte à quelqu'un de confiance — imam, sage-femme, amie — peut alléger un chagrin que beaucoup de femmes vivent seules alors qu'elles n'ont pas à le faire.",
				wo: "Wax sa ñàkk ak kenn ku la wóor — imam, sage-femme, xarit — mën na yombal naqar bu jigéen yu bari di dund seen rekk fekk soxlawuñu ko def.",
			},
		],
	},
	{
		id: 149,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious', 'pregnant', 'trying'],
		ageRange: 'all',
		title: 'Fausse couche, deuil périnatal et foi chrétienne',
		titleWo: 'Wadd doom, njumte ak ngëm chrétien',
		description: "Comment le christianisme reconnaît la douleur d'une perte de grossesse, sans jamais la présenter comme une punition.",
		descriptionWo: "Nan christianisme di nangu metitu ñàkk gàtt, du ko mukk wone ni mbugal.",
		stage: 'pregnant',
		audio: true,
		readTime: '8 min',
		author: 'Marie-Claire Sène',
		authorWo: 'Marie-Claire Sène',
		rating: 4.7,
		readers: 870,
		featured: false,
		tags: ['Christianisme', 'Foi', 'Deuil', 'Fausse couche', 'Religion'],
		tagsWo: ['Christianisme', 'Dëgg-dëgg', 'Njumte', 'Wadd doom', 'Dëgg-dëgg'],
		content: [
			{
				type: 'heading',
				fr: 'Une perte que Dieu ne minimise pas',
				wo: 'Ab ñàkk bu Yàlla wàññiwul',
			},
			{
				type: 'text',
				fr: "La perte d'une grossesse ou d'un bébé est une épreuve immense, souvent vécue dans le silence. Le christianisme reconnaît la valeur de toute vie, y compris celle qui n'a pas vu le jour, et n'enseigne jamais que cette perte est une punition. Beaucoup de textes bibliques expriment la proximité de Dieu avec ceux qui souffrent (« Il guérit ceux qui ont le cœur brisé », Psaume 147:3).",
				wo: "Ñàkku gàtt walla bébé, nattu bu réy la, ci suuf sekk. Christianisme dafa nangu njariñu dund gu nekk, ba ci bi gisul bés bi, te jàngalewul mukk ne ñàkk bii mbugal la. Texte bible yu bari dañuy firndeel jegeñaalu Yàlla ak ñi mettit (« Dafay faj ñi xol dafa fàq », Psaume 147:3).",
			},
			{
				type: 'heading',
				fr: 'Le deuil a sa place dans la foi',
				wo: 'Njumte am na barab ci ngëm',
			},
			{
				type: 'list',
				itemsFr: [
					"Pleurer la perte d'un enfant, même très tôt dans la grossesse, est légitime — la Bible elle-même contient de nombreuses lamentations face à la souffrance",
					"Certaines paroisses proposent des cérémonies ou des prières spécifiques pour les bébés perdus avant la naissance ; demander à ton accompagnateur spirituel ce qui existe localement peut aider",
					"Il n'y a pas de durée « correcte » pour le deuil — chaque personne, chaque couple, vit cette épreuve à son rythme",
					"Un accompagnement psychologique en complément du soutien spirituel n'est jamais un manque de foi",
				],
				itemsWo: [
					"Jooy ñàkku doom, ba ci njëkk gàtt bi, am na solo — Bible bi ci boppam am na lamentations yu bari ci kanamu mettit",
					"Yenn paroisse dañuy jox cérémonie walla julli yu jëm ci bébé yu wadd balaa juddu ; laaj sa accompagnateur spirituel lu am ci sa gox mën na dimbali",
					"Amul diirub « bu wóor » ngir njumte — nit ku nekk, sëy bu nekk, dañuy dund nattu bii ci seen ndam",
					"Ndimbal psychologique buy dalaale ndimbal spirituel, du mukk ñàkk ngëm",
				],
			},
			{
				type: 'heading',
				fr: 'La culpabilité, un poids inutile',
				wo: 'Njumte, yaram bu amul njariñ',
			},
			{
				type: 'text',
				fr: "Beaucoup de femmes se sentent coupables après une fausse couche, se demandant ce qu'elles auraient pu faire différemment. Dans l'immense majorité des cas, la cause est médicale (anomalie chromosomique, problème hormonal) et rien n'aurait pu l'empêcher. Cette culpabilité n'a pas lieu d'être, et en parler avec un soignant ou un accompagnateur spirituel peut aider à s'en libérer.",
				wo: "Jigéen yu bari dañuy yëg njumte ginnaaw wadd doom, di laaj boppam lu mu mën a def ci lenn yoon. Ci ëpp cas yi, cause bi médical la (anomalie chromosomique, problème hormonal) te amul lu ko mën a moytu. Njumte bii amul solo, te ko wax soignant walla accompagnateur spirituel mën na dimbali nga tas ko.",
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « Une fausse couche est une épreuve envoyée pour punir un péché. »\n✅ Réalité : Les Églises enseignent que la souffrance n'est pas une punition individuelle. Les causes d'une fausse couche sont médicales dans l'immense majorité des cas.\n\n❌ Idée reçue : « Il faut avoir une foi forte pour ne pas trop souffrir d'une fausse couche. »\n✅ Réalité : Le chagrin n'est pas un manque de foi. Même les grandes figures bibliques ont exprimé une douleur intense face à la perte.\n\n❌ Idée reçue : « On ne devrait pas parler d'une grossesse perdue tôt, ce n'était pas encore un vrai bébé. »\n✅ Réalité : Beaucoup de parents ressentent un attachement réel dès le début de la grossesse. Cette souffrance mérite d'être reconnue, quel que soit le terme.",
				wo: "❌ Xalaat bu bawoo fen : « Wadd doom, nattu la ñu yónnee ngir mbugal bàkkaar. »\n✅ Dëgg : Églises yi dañuy jàngale ne mettit du mbugal kenn. Cause wadd doom, médical la ci ëpp cas yi.\n\n❌ Xalaat bu bawoo fen : « War nga am ngëm bu dëggu ngir bañ metti lool ci wadd doom. »\n✅ Dëgg : Naqar, du ñàkk ngëm. Ba ci figures bible yu réy firndeel nañu mettit bu réy ci kanamu ñàkk.\n\n❌ Xalaat bu bawoo fen : « Warulñu wax gàtt bu wadd njëkk, du ba tey bébé bu wóor. »\n✅ Dëgg : Waajur yu bari dañuy yëg attachement bu dëgg li dale njëkku gàtt bi. Mettit bii yelloo na ñu ko nangu, lu mu doon terme bi.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner',
				wo: 'Fu nga war jëm',
			},
			{
				type: 'text',
				fr: "Un pasteur, prêtre ou accompagnateur spirituel de confiance peut proposer un temps de prière ou d'écoute adapté à ta situation. Pour la dimension médicale et émotionnelle, une sage-femme, un médecin ou un psychologue peuvent t'accompagner — le deuil périnatal se traverse mieux avec du soutien, pas seul.",
				wo: "Pasteur, prêtre walla accompagnateur spirituel bu la wóor mën na jox waxtu julli walla déglu bu jëm ci sa mbir. Ngir wàllu médical ak émotionnel, sage-femme, dokkeer walla psychologue mën nañu la ànd — njumte périnatal dafay gën a jaar ak ndimbal, du sa rekk.",
			},
			{
				type: 'warning',
				fr: 'Les pratiques (cérémonies, prières spécifiques) varient selon les paroisses et les traditions chrétiennes. Cette page donne des repères généraux : renseigne-toi auprès de ta communauté locale.',
				wo: 'Jëf yi (cérémonie, julli spécifique) dañuy wuute ci paroisse ak traditions chrétien. Xët wii ay repères yu yaatu la joxe : laaj sa communauté locale.',
			},
			{
				type: 'tip',
				fr: "Si le chagrin persiste intensément plusieurs mois après la perte, en parler à un professionnel de santé mentale peut vraiment aider — ce n'est jamais un signe de faiblesse spirituelle.",
				wo: 'Su naqar bi sax bu réy ay weer ginnaaw ñàkk bi, ko wax professionnel santé mentale mën na dëgg-dëgg dimbali — du mukk siin néew doole spirituel.',
			},
		],
	},
	{
		id: 150,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious'],
		ageRange: 'all',
		title: 'Sexualité et plaisir dans le mariage en islam',
		titleWo: 'Jaxaan ak neex ci sëy ci lislaam',
		description: "Ce que la tradition islamique enseigne sur le plaisir mutuel, le consentement et le dialogue dans le couple.",
		descriptionWo: "Li tradition islamique jàngale ci neex bu ñaar, consentement ak waxtaan ci sëy bi.",
		stage: 'young',
		audio: true,
		readTime: '8 min',
		author: 'Aïcha Ndiaye, Conseillère',
		authorWo: 'Aïcha Ndiaye, Conseillère',
		rating: 4.7,
		readers: 1680,
		featured: false,
		tags: ['Islam', 'Foi', 'Sexualité', 'Couple', 'Religion'],
		tagsWo: ['Islam', 'Dëgg-dëgg', 'Jaxaan', 'Sëy', 'Dëgg-dëgg'],
		content: [
			{
				type: 'heading',
				fr: 'Un droit mutuel, reconnu par la tradition',
				wo: 'Droit bu ñaar, tradition nangu ko',
			},
			{
				type: 'text',
				fr: "Contrairement à une idée répandue, l'islam reconnaît explicitement le plaisir sexuel comme un droit des deux époux, pas seulement de l'homme. La tradition prophétique encourage les préliminaires (« Que nul d'entre vous ne se jette sur sa femme comme le fait la bête, qu'il y ait d'abord un messager entre vous » — un hadith souvent interprété comme un appel aux préliminaires) et condamne l'égoïsme sexuel dans le couple.",
				wo: "Safaan xalaat bu bari, lislaam dafa nangu ci leer ne neex sexuel, droit ñaari sëy yi lañu, du góor rekk. Sunna si dafa digal préliminaires (« Bu am ci yéen di sóobu ci jabaram ni rab, na am njëkk messager diggante yéen » — hadith bu ñu farala tekki ni woo ci préliminaires) te àtte ñàkk-boole sexuel ci sëy bi.",
			},
			{
				type: 'heading',
				fr: 'Ce que la tradition encourage',
				wo: 'Li sunna digal',
			},
			{
				type: 'list',
				itemsFr: [
					"Le plaisir de l'épouse est reconnu comme important, pas secondaire — plusieurs récits rapportent que le Prophète recommandait de ne pas négliger le plaisir de la femme",
					"Le consentement reste nécessaire à chaque relation, y compris dans le mariage — la contrainte n'est légitimée par aucun texte sérieux",
					"Parler ouvertement de sexualité avec son conjoint, y compris des difficultés (douleurs, sécheresse, désir différent) n'est pas indécent — c'est reconnu comme faisant partie d'un mariage sain",
					"Consulter un soignant pour des douleurs pendant les rapports ou un manque de désir persistant est encouragé, pas honteux",
				],
				itemsWo: [
					"Neexu jabar ñu ngi ko nangu ni am solo, du lu ñaareel — récits yu bari dañuy wax ne Yonent bi dafa digal ñu bañ jàppale neexu jigéen ji",
					"Consentement am na solo saa su ne, ba ci sëy bi — contrainte, amul texte bu wóor buy ko dëggal",
					"Wax jaxaan ak sa moroom ci leer, ba ci jafe-jafe (mettit, sec, bëgg-bëgg bu wuute), du indécent — ñu ngi ko nangu ni bokk na ci sëy bu wér",
					"Seeti soignant ngir mettit ci diirub jëfu sexuel walla ñàkk bëgg-bëgg bu sax, ñu ngi ko digal, amul kersa",
				],
			},
			{
				type: 'heading',
				fr: 'Quand quelque chose ne va pas',
				wo: 'Bu lenn manul',
			},
			{
				type: 'text',
				fr: "Douleurs pendant les rapports, sécheresse vaginale, absence de désir prolongée, ou difficultés à atteindre le plaisir peuvent avoir des causes physiques (hormonales, infections, vaginisme) ou émotionnelles (stress, anxiété, expériences passées) qui se traitent. Ce n'est ni une fatalité ni une question de foi insuffisante — une sage-femme, un médecin ou un(e) sexologue peuvent aider à identifier la cause et des solutions concrètes existent.",
				wo: "Mettit ci diirub jëfu sexuel, sec vaginal, ñàkk bëgg-bëgg bu yàgg, walla jafe am neex, am nañu cause physique (hormonal, infection, vaginisme) walla émotionnel (stress, xel dëgër, xew yu weesu) buy faju. Du dara lu war a muñ walla laaj ci ñàkk ngëm — sage-femme, dokkeer walla sexologue mën nañu dimbali xam cause bi te solutions am nañu.",
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « Dans l'islam, le plaisir de la femme n'a pas d'importance, seul celui de l'homme compte. »\n✅ Réalité : Plusieurs traditions prophétiques recommandent explicitement de ne pas négliger le plaisir de l'épouse et d'y consacrer du temps.\n\n❌ Idée reçue : « Une épouse doit toujours accepter, même si elle n'en a pas envie, car le mariage rend cela automatique. »\n✅ Réalité : Le consentement compte à chaque fois. La contrainte ou la pression constante ne sont légitimées par aucun texte sérieux.\n\n❌ Idée reçue : « Parler de difficultés sexuelles avec un soignant est indécent. »\n✅ Réalité : Ces consultations font partie du soin médical normal. De nombreuses sages-femmes et gynécologues sont formées pour en parler avec respect et discrétion.",
				wo: "❌ Xalaat bu bawoo fen : « Ci lislaam, neexu jigéen amul solo, góor gi rekk moo am solo. »\n✅ Dëgg : Sunna yu bari dañuy digal ci leer ñu bañ jàppale neexu jabar te jox ko waxtu.\n\n❌ Xalaat bu bawoo fen : « Jabar war na nangu saa su ne, doonte bëggu ko, ndax sëy bi mooy tax automatique. »\n✅ Dëgg : Consentement am na solo saa su ne. Contrainte walla pression bu sax, amul texte bu wóor buy ko dëggal.\n\n❌ Xalaat bu bawoo fen : « Wax jafe-jafe sexuel ak soignant, indécent la. »\n✅ Dëgg : Consultations yii bokk nañu ci soin médical normal. Sage-femme ak gynécologue yu bari dañu leen formé ngir ko wax ak teraanga ak sekk.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner',
				wo: 'Fu nga war jëm',
			},
			{
				type: 'text',
				fr: "Pour des questions sur la vie intime dans le mariage du point de vue religieux, un imam de confiance ou un conseiller conjugal religieux peut orienter. Pour les douleurs, le manque de désir ou les difficultés physiques, une sage-femme, un médecin ou un centre de santé peuvent t'aider à trouver une solution concrète.",
				wo: "Ngir laaj ci dundu sutura ci sëy bi ci wàllu diine, imam bu la wóor walla conseiller conjugal diine mën na la jubbanti. Ngir mettit, ñàkk bëgg-bëgg walla jafe-jafe physique, sage-femme, dokkeer walla centre de santé mën nañu la dimbali gis solution bu wóor.",
			},
			{
				type: 'warning',
				fr: 'Cette page donne des repères généraux ; les avis sur certains détails varient selon les écoles. Pour ta situation précise, un imam de confiance et un professionnel de santé restent les bons interlocuteurs.',
				wo: 'Xët wii ay repères yu yaatu la joxe ; xalaat ci yenn detail dañuy wuute ci écoles. Ngir sa mbir bu wóor, imam bu la wóor ak professionnel de santé ñooy bon interlocuteur.',
			},
			{
				type: 'tip',
				fr: "Une conversation honnête avec ton conjoint sur ce qui te fait du bien — ou pas — n'est jamais indécente : c'est ce que la tradition elle-même encourage pour un mariage épanoui.",
				wo: "Waxtaan bu dëggu ak sa moroom ci lu la neexal — walla lu la neexalul — du mukk indécent : mooy li sunna ci boppam digal ngir sëy bu wér.",
			},
		],
	},
	{
		id: 151,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious'],
		ageRange: 'all',
		title: 'Sexualité et plaisir dans le mariage chrétien',
		titleWo: 'Jaxaan ak neex ci sëy chrétien',
		description: "Ce que la Bible enseigne sur la réciprocité du plaisir et du désir entre époux.",
		descriptionWo: "Li Bible bi jàngale ci réciprocité neex ak bëgg-bëgg diggante sëy yi.",
		stage: 'young',
		audio: true,
		readTime: '7 min',
		author: 'Marie-Claire Sène',
		authorWo: 'Marie-Claire Sène',
		rating: 4.7,
		readers: 1220,
		featured: false,
		tags: ['Christianisme', 'Foi', 'Sexualité', 'Couple', 'Religion'],
		tagsWo: ['Christianisme', 'Dëgg-dëgg', 'Jaxaan', 'Sëy', 'Dëgg-dëgg'],
		content: [
			{
				type: 'heading',
				fr: 'Un don à vivre pleinement à deux',
				wo: 'Baro bu war a dund bu mat ci ñaar',
			},
			{
				type: 'text',
				fr: "Le christianisme considère la sexualité dans le mariage comme un don de Dieu, pas seulement un moyen de procréation. Le livre biblique du Cantique des Cantiques célèbre ouvertement le désir et le plaisir entre époux. L'apôtre Paul écrit même que « le mari s'acquitte envers sa femme du devoir conjugal, et pareillement la femme envers son mari » (1 Corinthiens 7:3) — une reconnaissance explicite de la réciprocité du plaisir et du désir dans le couple.",
				wo: "Christianisme dafay jàppe jaxaan ci sëy bi ni baro bu Yàlla, du rekk yoon procréation. Téere bible Cantique des Cantiques dafa wone ci biti bëgg-bëgg ak neex diggante sëy yi. Apôtre Paul bind na sax ne « jëkkër dafay fay jabaram devoir conjugal, noonu itam jabar jëkkëram » (1 Corinthiens 7:3) — nangu bu leer ci réciprocité neex ak bëgg-bëgg ci sëy bi.",
			},
			{
				type: 'heading',
				fr: "Ce que l'enseignement biblique souligne",
				wo: 'Li jàngale biblique firndeel',
			},
			{
				type: 'list',
				itemsFr: [
					"Le plaisir et le désir de l'épouse sont reconnus au même titre que ceux de l'époux — la sexualité dans le mariage n'est pas à sens unique",
					"Le respect et le consentement mutuel restent essentiels ; aucun enseignement chrétien sérieux ne légitime la contrainte au sein du couple",
					"Parler ouvertement avec son conjoint des besoins, des difficultés ou des désaccords sur la vie intime fait partie d'un mariage sain, pas un sujet à taire",
					"Consulter un professionnel de santé pour des douleurs, une baisse de désir ou des difficultés sexuelles est un acte de soin, pas un aveu d'échec",
				],
				itemsWo: [
					"Neex ak bëgg-bëggu jabar, ñu ngi ko nangu ni jëkkër gi — jaxaan ci sëy bi du sens bu benn rekk",
					"Teraanga ak consentement bu ñaar dañuy des am solo ; benn jàngale chrétien bu wóor dëggalul contrainte ci sëy bi",
					"Wax ak sa moroom ci leer soxla, jafe-jafe walla xàjjaale ci dundu sutura, bokk na ci sëy bu wér, du sujet bu war a nëbb",
					"Seeti professionnel santé ngir mettit, wàññiku bëgg-bëgg walla jafe-jafe sexuel, jëf bu soin la, du nangu njumte",
				],
			},
			{
				type: 'heading',
				fr: 'Quand quelque chose ne va pas',
				wo: 'Bu lenn manul',
			},
			{
				type: 'text',
				fr: "Des douleurs pendant les rapports, un manque de désir persistant ou des difficultés à atteindre le plaisir peuvent avoir des causes physiques ou émotionnelles qui se traitent. Beaucoup de couples chrétiens n'osent pas en parler par pudeur, alors que ces sujets sont normaux et méritent d'être abordés, en couple et si besoin avec un professionnel de santé ou un conseiller conjugal.",
				wo: "Mettit ci diirub jëfu sexuel, ñàkk bëgg-bëgg bu sax walla jafe am neex, am nañu cause physique walla émotionnel buy faju. Sëy yu bari chrétien tiitewuñu ko wax ndax kersa, fekk sujets yii normal lañu te yelloo nañu ñu leen wax, ci sëy bi ak su ko soxlaa ak professionnel santé walla conseiller conjugal.",
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « La sexualité dans le mariage chrétien sert uniquement à faire des enfants. »\n✅ Réalité : La Bible célèbre le plaisir partagé entre époux comme une valeur en soi, indépendamment de la procréation.\n\n❌ Idée reçue : « Une femme chrétienne doit toujours être disponible pour son mari, sans tenir compte de son propre désir. »\n✅ Réalité : 1 Corinthiens 7:3 affirme la réciprocité : le devoir conjugal va dans les deux sens, avec respect mutuel.\n\n❌ Idée reçue : « Parler de sexualité, même avec son conjoint ou un soignant, est inconvenant pour une personne pieuse. »\n✅ Réalité : En parler ouvertement, dans le respect, fait partie d'un mariage sain et d'un suivi de santé responsable.",
				wo: "❌ Xalaat bu bawoo fen : « Jaxaan ci sëy chrétien, ngir def doom rekk la. »\n✅ Dëgg : Bible bi dafay wone neex bu ñu bokk diggante sëy yi ni njariñ ci boppam, du aju ci procréation.\n\n❌ Xalaat bu bawoo fen : « Jigéen chrétien war na nekk parew ngir jëkkëram, amul lim ci bëgg-bëggam ci boppam. »\n✅ Dëgg : 1 Corinthiens 7:3 dafa firndeel réciprocité : devoir conjugal dem na ci ñaari yoon, ak teraanga bu ñaar.\n\n❌ Xalaat bu bawoo fen : « Wax jaxaan, ba ak sa moroom walla soignant, indécent la ngir nit ku ragal Yàlla. »\n✅ Dëgg : Ko wax ci biti, ci teraanga, bokk na ci sëy bu wér ak topptoo wér bu responsable.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner',
				wo: 'Fu nga war jëm',
			},
			{
				type: 'text',
				fr: "Un conseiller conjugal chrétien ou un accompagnateur spirituel de confiance peut aider à aborder ces sujets en couple. Pour les difficultés physiques (douleurs, sécheresse, manque de désir), une sage-femme, un médecin ou un(e) sexologue peuvent identifier la cause et proposer des solutions concrètes.",
				wo: "Conseiller conjugal chrétien walla accompagnateur spirituel bu la wóor mën na dimbali ngir wax sujets yii ci sëy bi. Ngir jafe-jafe physique (mettit, sec, ñàkk bëgg-bëgg), sage-femme, dokkeer walla sexologue mën nañu xam cause bi te jox solutions bu wóor.",
			},
			{
				type: 'warning',
				fr: 'Les sensibilités sur ces sujets varient selon les familles et les communautés. Cette page donne des repères généraux : pour ta situation, un accompagnement personnalisé — spirituel et médical — reste utile.',
				wo: 'Yëngu-yëngu ci sujets yii dañuy wuute ci njaboot ak communauté yi. Xët wii ay repères yu yaatu la joxe : ngir sa mbir, ndimbal jëm ci yow — spirituel ak médical — dafa jariñ.',
			},
			{
				type: 'tip',
				fr: "Une vie intime épanouie se construit à deux, avec dialogue et respect — en parler n'est jamais un manque de pudeur ou de foi.",
				wo: "Dundu sutura bu wér, ci ñaar lañu ko yékkati, ak waxtaan ak teraanga — ko wax du mukk ñàkk kersa walla ñàkk ngëm.",
			},
		],
	},
	{
		id: 152,
		category: 'Foi & Santé',
		categoryWo: 'Dëgg-dëgg ak Wér',
		lifeStage: 'Toutes',
		lifeStageWo: 'Yépp',
		lifeSituations: ['general', 'curious'],
		ageRange: 'all',
		title: 'Santé mentale, dépression et foi',
		titleWo: 'Wéru xel, dépression ak ngëm',
		description: "Pourquoi la dépression n'est ni une punition ni un manque de foi, et où trouver de l'aide.",
		descriptionWo: "Lu tax dépression du mbugal walla ñàkk ngëm, ak fu nga man a am ndimbal.",
		stage: 'young',
		audio: true,
		readTime: '8 min',
		author: 'Fatou Diop, Conseillère communautaire',
		authorWo: 'Fatou Diop, Conseillère communautaire',
		rating: 4.8,
		readers: 1740,
		featured: false,
		tags: ['Foi', 'Santé mentale', 'Dépression', 'Religion'],
		tagsWo: ['Dëgg-dëgg', 'Wéru xel', 'Dépression', 'Dëgg-dëgg'],
		content: [
			{
				type: 'heading',
				fr: "La dépression est une maladie, pas une faiblesse spirituelle",
				wo: 'Dépression, feebar la, du néew doole spirituel',
			},
			{
				type: 'text',
				fr: "Anxiété, dépression, burn-out : ces difficultés touchent aussi les personnes de foi profonde, et ce n'est ni une punition ni un signe de manque de spiritualité. Dans les traditions religieuses présentes au Sénégal, la santé mentale fait partie intégrante du bien-être que la foi appelle à préserver — au même titre que la santé physique.",
				wo: "Xel dëgër, dépression, burn-out : jafe-jafe yii dañuy laal itam ñi am ngëm bu xóot, te du mbugal walla siin ñàkk spiritualité. Ci traditions diine yu nekk ci Sénégal, wéru xel bokk na ci jàmm bi ngëm digal ñu aar — ni wéru yaram.",
			},
			{
				type: 'heading',
				fr: 'Ce que les traditions religieuses enseignent',
				wo: 'Li traditions diine jàngale',
			},
			{
				type: 'list',
				itemsFr: [
					"En islam, la préservation de la raison (hifz al-'aql) est l'un des objectifs fondamentaux de la loi religieuse — prendre soin de sa santé mentale en fait partie",
					"Le christianisme reconnaît la souffrance psychique à travers de nombreux textes (les Psaumes expriment abondamment l'angoisse, le doute, le désespoir) sans jamais la juger comme un manque de foi",
					"La prière et la spiritualité peuvent apporter un réel réconfort, mais elles se combinent avec le soin médical — elles ne le remplacent pas",
					"Chercher de l'aide professionnelle (psychologue, psychiatre) pour une dépression est un acte de responsabilité envers soi-même, jamais une trahison de sa foi",
				],
				itemsWo: [
					"Ci lislaam, aar xel (hifz al-'aql) benn la ci yéene yu njëkk yu yoonu diine — tangal sa wéru xel bokk na ci",
					"Christianisme dafa nangu mettitu xel ci texte yu bari (Psaumes yi dañuy firndeel tiitaange, xel-ñaar, ñàkk yaakaar) amul mukk àtte ni ñàkk ngëm",
					"Julli ak spiritualité mën nañu indi dal bu dëgg, waaye dañuy dalaale ak soin médical — duñu ko wuutu",
					"Wut ndimbal professionnel (psychologue, psychiatre) ngir dépression, jëf bu responsabilité la jëm ci sa bopp, du mukk wor sa ngëm",
				],
			},
			{
				type: 'heading',
				fr: "Reconnaître quand il faut chercher de l'aide",
				wo: 'Xàmmee bu war a wut ndimbal',
			},
			{
				type: 'text',
				fr: "Une tristesse qui persiste plus de deux semaines, une perte d'intérêt pour ce qu'on aimait, des troubles du sommeil ou de l'appétit, un sentiment de vide ou des pensées noires méritent un avis professionnel — pas seulement plus de prière ou de patience. Au Sénégal, la santé mentale reste entourée de tabous, parfois renforcés par l'idée qu'une bonne pratique religieuse suffirait à en venir à bout. Ce n'est pas le cas : c'est une condition médicale qui se soigne.",
				wo: "Naqar buy sax lu ëpp ñaari semaine, ñàkk bëgg-bëgg ci lu ñu bëgga, jafe-jafe nelaw walla lekk, yëg ne dara amul solo walla xalaat yu ñuul, yelloo nañu xetu professionnel — du julli walla muñ rekk. Ci Sénégal, wéru xel des na ak tabou, yenn saa ñuy dëggal ko ak xalaat ne jëf diine bu baax doy na ci jeexal ko. Loolu dëguwul : feebar la buy faju.",
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « Si on avait vraiment la foi, on ne serait pas déprimé. »\n✅ Réalité : La dépression touche des personnes de toutes convictions, croyantes comme non-croyantes. Elle a des causes biologiques, psychologiques et sociales, pas spirituelles.\n\n❌ Idée reçue : « Consulter un psychologue ou prendre un traitement, c'est manquer de confiance en Dieu. »\n✅ Réalité : Rechercher un soin, y compris médicamenteux quand c'est nécessaire, est un acte de responsabilité que la plupart des traditions religieuses encouragent — comme pour toute autre maladie.\n\n❌ Idée reçue : « Parler de ses pensées noires à quelqu'un, c'est une honte pour la famille. »\n✅ Réalité : En parler à un professionnel de santé (confidentiel) ou à une personne de confiance peut sauver des vies. Le silence est le vrai danger.",
				wo: "❌ Xalaat bu bawoo fen : « Su fekkee am nañu ngëm bu dëggu, dunu doon dépression. »\n✅ Dëgg : Dépression dafay laal nit ñi am ngëm ak ñi amul. Am na cause biologique, psychologique ak social, du spirituel.\n\n❌ Xalaat bu bawoo fen : « Seeti psychologue walla jël garab, ñàkk kóolute ci Yàlla la. »\n✅ Dëgg : Wut faju, ba ci garab su ko soxlaa, jëf bu responsabilité la ëpp traditions diine dañu ko digal — ni yeneen feebar yépp.\n\n❌ Xalaat bu bawoo fen : « Wax xalaat yu ñuul ak kenn, kersa la ngir njaboot bi. »\n✅ Dëgg : Ko wax professionnel santé (bu sekk) walla nit ku la wóor, mën na musal bakkan. Nëbb mooy dëgg-dëgg danger bi.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner',
				wo: 'Fu nga war jëm',
			},
			{
				type: 'text',
				fr: "Un professionnel de santé mentale (psychologue, psychiatre) peut évaluer et accompagner une dépression ou une anxiété importante. Un guide religieux de confiance (imam, pasteur, prêtre) peut offrir un soutien spirituel complémentaire. Si tu as des pensées de te faire du mal, ne reste pas seule : contacte immédiatement un professionnel de santé ou rends-toi dans un centre de santé — l'espace Soutien & écoute de l'application recense des contacts utiles.",
				wo: "Professionnel santé mentale (psychologue, psychiatre) mën na xool ak ànd ci dépression walla xel dëgër bu réy. Kilifa diine bu la wóor (imam, pasteur, prêtre) mën na jox ndimbal spirituel buy dalaale. Su nga amee xalaat ngir def sa bopp lor, bul des sa rekk : jokkoo ci saa si ak professionnel santé walla dem ci centre de santé — béréb Soutien & écoute bu application bi dafa lim ay contacts yu jariñ.",
			},
			{
				type: 'warning',
				fr: "Si tu es en détresse immédiate ou as des pensées suicidaires, contacte sans attendre le SAMU (1515) ou une personne de confiance. Cette page donne des repères généraux, elle ne remplace pas une évaluation professionnelle.",
				wo: "Su nga nekkee ci detresse ci saa si walla am xalaat ngir bomu sa bopp, jokkoo ci saa si ak SAMU (1515) walla nit ku la wóor. Xët wii ay repères yu yaatu la joxe, du wuutu xool professionnel.",
			},
			{
				type: 'tip',
				fr: "Parler de ce qu'on ressent — à un soignant, un guide religieux, une amie — est un premier pas courageux, jamais une faiblesse.",
				wo: "Wax li nga yëg — ak soignant, kilifa diine, xarit — jéego bu njëkk bu am kóol la, du mukk néew doole.",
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
		readTime: '15 min',
		author: 'Dr. Aminata Ba',
		authorWo: 'Dr. Aminata Ba',
		rating: 4.9,
		readers: 4521,
		featured: true,
		tags: ['SSR', 'Droits', 'Santé Sexuelle', 'Éducation'],
		tagsWo: ['SSR', 'Droits', 'Wér Sexuelle', 'Jàngale'],
		content: [
			{
				type: 'heading',
				fr: 'La SSR, c\'est quoi exactement ?',
				wo: 'SSR, lan la bu wóor ?',
			},
			{
				type: 'text',
				fr: "La Santé Sexuelle et Reproductive (SSR) concerne tous les aspects de ta santé liés à ton corps, ton cycle, ta sexualité et ta capacité à avoir — ou ne pas avoir — des enfants. Selon l'OMS, c'est « un état de bien-être physique, mental et social », pas seulement l'absence de maladie. Concrètement, la SSR englobe la connaissance de ton corps, l'accès à la contraception, la prévention des IST, le suivi de grossesse, l'accouchement sécurisé, mais aussi le respect de tes choix et de ton consentement. C'est un domaine de santé à part entière, qui te concerne à chaque étape de ta vie, de l'adolescence à la ménopause et au-delà.",
				wo: "Wér Sexuelle ak Reproductive (SSR) dafa ëmb lépp lu aju ci sa yaram, sa cycle, sa jaxaan ak sa kàttan am — walla bañ am — doom. Ci OMS, « ab nekkin bu jàmm ci yaram, ci xel ak ci mboolem-nit » la, du rekk ñàkk feebar. Ci dëgg-dëgg, SSR dafa ëmb xam sa yaram, am contraception, fagaru IST, topptoo gàtt, fànnaan bu aar, waaye itam weg say tànn ak sa consentement. Ab wàllu wér-gu-yaram bu mat la, buy laal la ci jamono ju nekk ci sa dund, li dale njabootu ba ménopause ak lu ko weesu.",
			},
			{
				type: 'heading',
				fr: 'Ce que la SSR couvre au quotidien',
				wo: 'Lu SSR ëmb ci dund gu bés bu nekk',
			},
			{
				type: 'list',
				itemsFr: [
					'Comprendre son corps et son cycle menstruel, pour repérer ce qui est normal et ce qui ne l\'est pas',
					'Choisir librement une contraception adaptée et prévenir les grossesses non souhaitées',
					'Se protéger contre les IST et accéder au dépistage',
					'Accéder au suivi de grossesse, à l\'accouchement sécurisé et aux soins post-partum',
					'Être informée sur la fertilité, l\'infertilité et les solutions existantes',
					'Faire respecter ses droits, son intimité et son consentement, dans le couple comme en consultation',
				],
				itemsWo: [
					'Xam sa yaram ak sa cycle, ngir gis lu normal ak lu normal-ul',
					'Tànn ci sa coobare contraception bu la yeggi te jiit gàtt gu ñu bëggul',
					'Aar sa bopp ci IST te am dépistage',
					'Am topptoo gàtt, fànnaan bu aar ak soins ginnaaw doom',
					'Am xibaar ci fertilité, ñàkk doom ak wàll yi am',
					'Saxal say droits, sa sutura ak sa consentement, ci sëy bi ak ci consultation',
				],
			},
			{
				type: 'heading',
				fr: 'Tes droits en santé reproductive',
				wo: 'Say droits ci wér reproductive',
			},
			{
				type: 'text',
				fr: "Tu as le droit d'être informée de manière claire et complète avant tout soin ou examen. Tu as le droit de consentir ou de refuser un acte médical, de choisir ta méthode de contraception sans pression (ni du soignant, ni du conjoint, ni de la famille), et à la confidentialité : ce que tu confies à un soignant ne regarde que toi. Tu as aussi le droit d'être traitée avec respect, sans jugement sur ta situation matrimoniale, ton âge ou tes choix. Si un de ces droits n'est pas respecté, tu peux demander un autre soignant ou une autre structure.",
				wo: "Am nga droit ñu xibaar la bu leer te bu mat balaa benn soin walla seetukaay. Am nga droit nangu walla bañ jëf médical, tànn sa méthode contraception bu ñàkk pression (du ci soignant bi, du ci jëkkër bi, du ci njaboot gi), ak sutura : li nga wax soignant, yaw rekk la aju. Am nga itam droit ñu teral la, bu ñàkk atte ci sa takk, sa at walla say tànn. Su benn ci droits yii weddiku, mën nga laaj beneen soignant walla beneen structure.",
			},
			{
				type: 'heading',
				fr: 'Astuces pour devenir actrice de ta santé',
				wo: 'Ay digal ngir doon boroom sa wér',
			},
			{
				type: 'list',
				itemsFr: [
					'Note tes cycles, symptômes et questions dans l\'application : arriver préparée en consultation change tout',
					'N\'attends pas d\'avoir un problème pour consulter : une visite de routine par an est un bon réflexe',
					'Ose poser toutes tes questions au soignant — aucune n\'est ridicule ni honteuse',
					'Informe-toi auprès de sources fiables (professionnels, structures de santé) plutôt que de rumeurs',
					'Parle de SSR avec tes proches et tes filles : l\'information transmise tôt protège toute une génération',
				],
				itemsWo: [
					'Bindal say cycles, siin ak laaj ci application bi : ñëw ci consultation ak waajal dafay soppi lépp',
					'Bul xaar am problème ngir woolu : benn visite routine ci at ab tegtal bu baax la',
					'Ñeme laaj lépp ci soignant bi — benn laaj du caaxaan te du ruslu',
					'Jàngal ci sources yu wóor (professionnels, structures santé) du ci coow',
					'Waxal SSR ak say mbokk ak say doom yu jigéen : xibaar bu jëkk dafay aar ab generation bu mat',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « La SSR, ce sont des sujets réservés aux femmes mariées. »\n✅ Réalité : La SSR concerne toutes les femmes et les filles, à tout âge : comprendre son cycle à 13 ans, choisir une contraception à 25, suivre une grossesse à 32, vivre la ménopause à 50.\n\n❌ Mythe : « Parler de santé sexuelle aux jeunes les pousse à la sexualité précoce. »\n✅ Réalité : Toutes les études montrent l'inverse : les jeunes bien informés commencent leur vie sexuelle plus tard et se protègent mieux.\n\n❌ Mythe : « En consultation, le soignant peut tout répéter au mari ou à la famille. »\n✅ Réalité : Le secret médical est une obligation professionnelle. Ce que tu confies en consultation est confidentiel, même vis-à-vis de ton conjoint.",
				wo: "❌ Fen : « SSR, ay sujets yu jigéen yu takk rekk la. »\n✅ Dëgg : SSR dafay laal jigéen yépp ak janq yépp, ci at mu ne : xam sa cycle ci 13 at, tànn contraception ci 25, topp gàtt ci 32, dund ménopause ci 50.\n\n❌ Fen : « Wax ndaw yi ci wér sexuelle dafay xiir leen ci jaxaan bu jëkk. »\n✅ Dëgg : Études yépp dañuy wone safaan : ndaw yu am xibaar bu baax dañuy tàmbali seen dundu jaxaan gën a yeex te gën a aar seen bopp.\n\n❌ Fen : « Ci consultation, soignant bi mën na waxaat lépp jëkkër bi walla njaboot gi. »\n✅ Dëgg : Sekk médical ab warug professionnel la. Li nga wax ci consultation dafa sekk, ba ci sa jëkkër sax.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Selon tes besoins : la sage-femme et le centre de santé pour le suivi courant (cycle, contraception, grossesse), le centre de planning familial pour la contraception et le conseil, les centres de dépistage pour les IST, le/la gynécologue pour les situations plus complexes. La bajenu gox de ton quartier peut aussi t'orienter gratuitement. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver la structure adaptée près de chez toi.",
				wo: "Ci say soxla : sage-femme ak centre de santé ngir topptoo bu sax (cycle, contraception, gàtt), centre planning familial ngir contraception ak digalante, centres dépistage ngir IST, gynécologue ngir mbir yu gëna réy. Bajenu gox bu sa gox itam mën na la jubbanti ci dara. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis structure bu jub jege sa kër.",
			},
			{
				type: 'tip',
				fr: "La SSR ne concerne pas seulement la maladie. Elle parle aussi de bien-être, d'information, de choix et de dignité. Chaque femme mérite d'avoir les clés pour décider de sa santé.",
				wo: 'SSR du ci feebar rekk. Dafay itam wax ci jàmm, xam-xam, tànn ak dignité. Jigéen ju nekk yelloo na am caabi yi ngir dogal ci wéram.',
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
		readTime: '15 min',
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
				fr: "La contraception d'urgence est une solution de rattrapage qui réduit fortement le risque de grossesse après un rapport non protégé, un oubli de pilule, une rupture de préservatif, ou toute situation où la méthode habituelle a pu faillir — y compris en cas de rapport forcé. Elle doit être utilisée le plus rapidement possible après le rapport à risque, idéalement dans les heures qui suivent, car son efficacité diminue avec le temps. Elle ne doit jamais devenir une méthode de contraception régulière : elle est moins efficace et moins bien tolérée qu'une contraception habituelle utilisée en continu.",
				wo: "Contraception d'urgence mooy ab wàll bu njëkk buy wàññi lool risque gàtt ginnaaw rapport bu amul aar, oubli pilule, rupture préservatif, walla mbir bu ne mu ko méthode bi ñàkk a jëmm — boole ci rapport forcé. War naa ñu ko jëfandikoo bu gaaw ginnaaw rapport bi, li gëna baax ci ay waxtu yu njëkk yi, ndax efficacité bi dafay wàññiku ak jamono. Warul mukk doon méthode bu sax : dafa gën néew efficacité te gën a jafe yaram wu ci topp ak contraception bu sax buñuy jëfandikoo ci lu sax.",
			},
			{
				type: 'heading',
				fr: 'Les différentes options',
				wo: 'Wàll yu wuute yi',
			},
			{
				type: 'list',
				itemsFr: [
					'Pilule au lévonorgestrel : efficace jusqu\'à 72 heures (3 jours) après le rapport, disponible sans ordonnance en pharmacie, la plus répandue et souvent la moins chère',
					'Pilule à l\'ulipristal acétate : efficace jusqu\'à 120 heures (5 jours), légèrement plus efficace que le lévonorgestrel notamment vers la fin du délai',
					'DIU au cuivre posé en urgence : jusqu\'à 5 jours après le rapport, c\'est l\'option la plus efficace de toutes (plus de 99%) et elle offre en plus une contraception continue pour les années suivantes',
					'Plus la prise ou la pose intervient tôt, plus l\'efficacité est élevée — ne jamais attendre « pour voir »',
				],
				itemsWo: [
					'Pilule lévonorgestrel : efficace ba 72 waxtu (3 fan) ginnaaw rapport bi, am na ci pharmacie bu ñàkk ordonnance, moo gën a siiw te faral gën a néew njëg',
					'Pilule ulipristal acétate : efficace ba 120 waxtu (5 fan), tuuti gën a efficace ci lévonorgestrel rawatina ci njeexit waxtu bi',
					'DIU cuivre teg ci urgence : ba 5 fan ginnaaw rapport bi, mooy wàll bi gën a efficace ci lépp (ëpp 99%) te dana la may itam contraception bu sax ay at yu ci topp',
					'Bu ñu ko jëlee walla teg ko bu gaaw, moo gën a am efficacité — bul xaar mukk « ngir xool »',
				],
			},
			{
				type: 'heading',
				fr: 'Ce que la contraception d\'urgence n\'est pas',
				wo: 'Lu contraception d\'urgence du',
			},
			{
				type: 'list',
				itemsFr: [
					"Elle ne remplace pas une méthode de contraception régulière (pilule, implant, DIU) : reprends ta méthode habituelle dès que possible",
					"Elle ne protège pas contre les infections sexuellement transmissibles (IST)",
					"Elle n'interrompt pas une grossesse déjà installée : elle retarde ou empêche l'ovulation, elle n'agit pas si l'ovulation a déjà eu lieu",
					"En cas de vomissement dans les 2 à 3 heures suivant la prise, demande conseil sans tarder : une nouvelle prise peut être nécessaire",
				],
				itemsWo: [
					"Du wuutu méthode bu sax (pilule, implant, DIU) : delluwaat sa méthode bu jëkk bu ñu mëna",
					"Du aar ci feebar yu jaar ci jaxaan (IST)",
					"Du interrompre gàtt bu nekkoon te wóor : dafay yeexal walla tere ovulation bi, du dara su ovulation bi amoon na",
					"Su vomissement amee ci 2 ba 3 waxtu ginnaaw prise bi, laajal digalante bu gaaw : mën na laaj nga jël beneen yoon",
				],
			},
			{
				type: 'heading',
				fr: "Comment se la procurer",
				wo: "Naka ñuy jële ko",
			},
			{
				type: 'text',
				fr: "La pilule d'urgence au lévonorgestrel est disponible sans ordonnance dans la plupart des pharmacies, à toute heure d'ouverture. N'hésite pas à la demander directement au pharmacien, sans gêne : c'est une démarche de santé courante et confidentielle. Pour un DIU au cuivre en urgence, il faut se rendre rapidement dans un centre de santé ou une clinique disposant d'une sage-femme ou d'un médecin formé à la pose.",
				wo: "Pilule d'urgence lévonorgestrel am na ci pharmacie yu bare, bu ñàkk ordonnance, waxtu wu ne ubbeeku. Bul werante ci laaj ko ci pharmacien bi, bu ñàkk kersa : dafa démarche santé bu siiw te bu sekk. Ngir DIU cuivre ci urgence, war nga jëm gaaw ci centre de santé walla clinique bu am sage-femme walla dokkeer bu xam ni ñuy ko teg.",
			},
			{
				type: 'heading',
				fr: 'Astuces pratiques',
				wo: 'Ay digal',
			},
			{
				type: 'list',
				itemsFr: [
					'Garde en tête (ou dans ton téléphone) le nom d\'une pharmacie ouverte 24h/24 près de chez toi',
					'Après la prise, note la date pour surveiller l\'arrivée de tes prochaines règles',
					'Si tes règles ont plus de 7 jours de retard après la prise, fais un test de grossesse par précaution',
					'Profites-en pour discuter avec une sage-femme d\'une méthode de contraception régulière adaptée à ta situation, pour éviter d\'avoir à recourir à nouveau à l\'urgence',
					'Garde toujours une boîte de préservatifs disponible, qui protège aussi contre les IST',
				],
				itemsWo: [
					'Denc ci sa xel (walla ci sa téléphone) tur pharmacie bu ubbeeku 24h/24 jege sa kër',
					'Ginnaaw prise bi, bind bés bi ngir topptoo ñëwu say weer yiy ñëw',
					'Su say weer yi weesoo 7 fan retard ginnaaw prise bi, def test gàtt ngir am kóolute',
					'Jëfandikoo waxtu wi ngir waxtaane ak sage-femme ci méthode bu sax bu la yeggi, ngir moytu delluwaat ci urgence',
					'Denc saa su nekk boîte préservatifs, dafay aar itam ci IST',
				],
			},
			{
				type: 'text',
				fr: "❌ Mythe : « La pilule du lendemain est une forme d'avortement. »\n✅ Réalité : Elle agit en retardant ou en empêchant l'ovulation, avant toute fécondation. Elle n'a aucun effet sur une grossesse déjà installée et n'est en aucun cas un avortement.\n\n❌ Mythe : « On ne peut la prendre qu'une seule fois dans sa vie. »\n✅ Réalité : Elle peut être prise plusieurs fois si nécessaire, mais elle n'est pas conçue pour un usage répété — au-delà d'un usage occasionnel, une méthode régulière est plus efficace et mieux tolérée.\n\n❌ Mythe : « Elle rend infertile ou dérègle durablement le cycle. »\n✅ Réalité : Elle peut décaler les règles suivantes de quelques jours, mais elle n'a aucun effet sur la fertilité à long terme.\n\n❌ Mythe : « Il faut être majeure ou avoir une ordonnance pour l'acheter. »\n✅ Réalité : Elle est accessible sans ordonnance et sans condition d'âge dans la plupart des pharmacies.",
				wo: "❌ Fen : « Pilule du lendemain mooy ab wàll ci avortement. »\n✅ Dëgg : Dafay yeexal walla tere ovulation bi, laata fécondation bu ne am. Amul effet ci gàtt bu nekkoon te wóor te du mukk avortement.\n\n❌ Fen : « Benn yoon rekk la ñuy ko jël ci dund gu ne. »\n✅ Dëgg : Mën na ñu ko jël ay yoon su soxla, waaye du ngir jëfandikoo ko bu sax — su ëppee jëfandikoo bu bare, méthode bu sax moo gën a efficace te gën a yomb yaram.\n\n❌ Fen : « Dafay ndàggal fertilité walla jaxase weer yi bu yàgg. »\n✅ Dëgg : Mën na weesu weer yiy ñëw ay fan, waaye amul effet ci fertilité bu yàgg.\n\n❌ Fen : « War nga am at ju mat walla ordonnance ngir ko jënd. »\n✅ Dëgg : Am na ci pharmacie yu bare bu ñàkk ordonnance te bu ñàkk condition at.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Le pharmacien est ton premier interlocuteur pour la pilule d'urgence, disponible sans ordonnance et de manière confidentielle. Pour un DIU en urgence ou toute question sur une méthode de contraception régulière à adopter ensuite, une sage-femme ou un centre de planning familial peut t'accompagner. Si tu as été confrontée à un rapport forcé, sache que tu peux aussi être accompagnée sur le plan psychologique et juridique — n'hésite pas à demander de l'aide, tu n'es pas seule.",
				wo: "Pharmacien bi mooy sa moroom bu njëkk ngir pilule d'urgence, am na bu ñàkk ordonnance te bu sekk. Ngir DIU ci urgence walla laaj yu ci aju ci méthode bu sax buñ war a topp, sage-femme walla centre planning familial mën na la ànd. Su fekkee dangaa dund rapport forcé, xam ne mën nañu la ànd itam ci wàllu xel ak yoon — bul werante ci laaj ndimbal, doo yaw rekk.",
			},
			{
				type: 'warning',
				fr: "En cas de douleur abdominale intense, de saignement très abondant, ou si tes règles n'arrivent pas après un retard de plus de 3 semaines suivant la prise, consulte rapidement pour écarter une grossesse ou une autre cause.",
				wo: "Su amee metit abdominal bu réy, deret bu bari lool, walla say weer yiy ñëwul ginnaaw retard bu ëpp 3 ayubés ginnaaw prise bi, consultez bu gaaw ngir seetal gàtt walla beneen siin.",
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
		readTime: '13 min',
		author: 'Sage-femme Aminata Ndiaye',
		authorWo: 'Sage-femme Aminata Ndiaye',
		rating: 4.8,
		readers: 1764,
		featured: false,
		tags: ['Grossesse', 'Test de grossesse', 'Retard de règles', 'Symptômes'],
		tagsWo: ['Gàtt', 'Test gàtt', 'Retard règles', 'Symptômes'],
		content: [
			{
				type: 'heading',
				fr: 'Reconnaître les premiers signes',
				wo: 'Xam signes yu njëkk yi',
			},
			{
				type: 'text',
				fr: "Chaque grossesse est différente, et certains signes apparaissent parfois dès quelques jours après la conception, d'autres seulement plusieurs semaines plus tard. Voici les signes les plus fréquents, qui n'apparaissent pas forcément tous ensemble :",
				wo: "Gàtt bu nekk am na sa aw yoon, te yenn signes yi mën nañu feeñ ay fan rekk ginnaaw conception, yeneen ay semaine ginnaaw. Nii la signes yi gëna bari, yi war a feeñ ci lu bokk waaye du yëpp ci benn yoon :",
			},
			{
				type: 'list',
				itemsFr: [
					'Retard de règles (le signe le plus repéré, mais pas toujours fiable seul)',
					'Fatigue inhabituelle, souvent intense dès les premières semaines',
					'Nausées ou dégoûts alimentaires, pas seulement le matin malgré le nom « nausées matinales »',
					'Seins plus sensibles, gonflés ou douloureux',
					'Envie fréquente d\'uriner chez certaines femmes',
					'Légers saignements ou spotting (« saignement d\'implantation »), plus rares',
					'Changements d\'humeur, ballonnements, léger goût métallique en bouche',
				],
				itemsWo: [
					'Retard règles (signe bi gëna feeñ, waaye du toujours fiable ci boppam)',
					'Fatigue bu bees, ci lu bari bu tar li dale ci njëkk semaine yi',
					'Nausées walla bëggul yenn lekk, du rekk ci suba doonte turu bi wax "nausées matinales"',
					'Ween yi gën a metti, buy fees walla buy metti',
					'Suuxat buy bari ci yenn jigéen',
					'Deret bu ndaw walla spotting ("saignement d\'implantation"), lu weesu',
					'Coppite ci humeur, biir buy foof, xet bu métallique ci gémmiñ',
				],
			},
			{
				type: 'heading',
				fr: 'Quand et comment faire un test de grossesse',
				wo: 'Kañ ak naka def test gàtt',
			},
			{
				type: 'text',
				fr: "Un test urinaire de grossesse (vendu en pharmacie, peu coûteux) devient fiable environ 1 à 2 semaines après un rapport à risque, ou dès le premier jour de retard de règles. Fais-le de préférence avec les premières urines du matin, plus concentrées en hormone de grossesse (hCG). Un test positif est presque toujours fiable ; un test négatif alors que le retard persiste mérite d'être refait quelques jours plus tard ou confirmé par une prise de sang, plus précise.",
				wo: "Test urinaire gàtt (ñu koy jaay ci pharmacie, du jafe fay) dafay fiable ci 1 ba 2 semaine ginnaaw jëfu sexuel bu risque, walla li dale ci njëkk bés bu retard règles bi. Defal ko ak njëkk suuxat bu suba, buy gën a am hormone gàtt (hCG). Test bu positif dafa fiable ci lu ëpp; test bu négatif te retard bi di sax war na ñu ko def ginnaaw ay fan walla ñu wóorale ko ak prise de sang, bu gën a précis.",
			},
			{
				type: 'heading',
				fr: 'Astuces pour vivre ces premières semaines',
				wo: 'Njariñ ngir dund njëkk semaine yii',
			},
			{
				type: 'list',
				itemsFr: [
					'Repose-toi dès que la fatigue se fait sentir, sans culpabiliser',
					'Fractionne les repas (petites quantités, plus souvent) si les nausées gênent les gros repas',
					'Évite de rester à jeun trop longtemps, cela aggrave souvent les nausées',
					'Prends rendez-vous rapidement dès confirmation pour ta première consultation prénatale',
					'Commence l\'acide folique si ce n\'est pas déjà fait',
				],
				itemsWo: [
					'Noflaay ndeem tàyyeel bi feeñ, te bul jàppe ko njuumte',
					'Xaajale lekk bi (tuuti tuuti, ëpp yoon) su nausées yi tere lekk yu réy',
					'Moytu taxaw bu yàgg te amul dara ci biir, dafay gën a yàq nausées yi',
					'Jël rendez-vous bu gaaw ndeem wóorale nga, ngir sa njëkk consultation prénatale',
					'Tàmbali acide folique su ko defalul',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Njuumte : dëgg walla fen ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Sans nausées, ce n'est pas une vraie grossesse ou elle est fragile. » ✅ Réalité : de nombreuses grossesses tout à fait saines se déroulent sans aucune nausée — ce n'est absolument pas un signe d'alerte.\n\n❌ Mythe : « Un test de grossesse fait le soir n'est pas fiable. » ✅ Réalité : le matin est préférable pour plus de sensibilité, mais un test bien après le retard de règles reste fiable à n'importe quelle heure.\n\n❌ Mythe : « Des saignements signifient forcément une fausse couche. » ✅ Réalité : un saignement léger en tout début de grossesse est fréquent (implantation) et n'est pas automatiquement inquiétant — mais mérite d'être signalé à un·e professionnel·le.",
				wo: "❌ Njuumte : « Su nausées amutul, du gàtt bu dëgg walla dafa fragile. » ✅ Dëgg : gàtt yu bari yu wér lañu dund amul benn nausée — du signe d'alerte mukk.\n\n❌ Njuumte : « Test gàtt bu ñu def ci guddi du fiable. » ✅ Dëgg : suba mooy li gëna baax ngir sensibilité, waaye test bu ñu def ginnaaw retard règles bi dafa fiable ci lu ne waxtu.\n\n❌ Njuumte : « Deret war na tekki fausse couche. » ✅ Dëgg : deret bu woyof ci njëkk gàtt gi siiw na (implantation) te du tey tey jamp — waaye war nga ko wax ak professionnel bi.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner',
				wo: 'Kañ nga wara dem',
			},
			{
				type: 'text',
				fr: "Après un test positif, prends rapidement rendez-vous avec une sage-femme, un centre de santé ou une maternité pour la première consultation prénatale (idéalement avant 12 semaines). Si tu n'es pas sûre de vouloir cette grossesse ou que tu as besoin d'en parler, un centre de planning familial peut t'écouter sans jugement et t'orienter selon ta situation.",
				wo: "Ginnaaw test bu positif, jël gaaw rendez-vous ak sage-femme, centre santé walla maternité ngir njëkk consultation prénatale (li gën mooy balaa 12 semaine). Su fekkee dangaa wóoruwul ci gàtt gi walla dangaa soxla wax ci mbir mi, centre planning familial mën na la déglu te amul jugement, te yóbbu la ci lu dëppóo ak sa situation.",
			},
			{
				type: 'tip',
				fr: "Ces signes ne suffisent pas toujours à eux seuls à confirmer une grossesse — un test de grossesse ou une consultation permet d'y voir plus clair. Si le résultat te surprend ou t'inquiète, tu n'as pas à le vivre seule.",
				wo: "Signes yii duñu doy ngir firndeel gàtt ci yeneen xaalis. Test gàtt walla consultation mën na leeral xaalis bi. Su njeexital bi la jaaxal walla sonal la, war nga ko dund sa bopp rekk.",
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
		readTime: '16 min',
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
				fr: "Les fibromes (ou myomes) sont des masses bénignes qui se développent dans le muscle de l'utérus. Ils sont extrêmement fréquents : jusqu'à 70-80% des femmes en développent au moins un avant 50 ans, avec une fréquence et une précocité plus marquées chez les femmes d'ascendance africaine. Leur taille varie d'un petit pois à un pamplemousse, et leur nombre aussi : certaines femmes n'en ont qu'un seul, d'autres plusieurs. Beaucoup de femmes n'ont aucun symptôme et découvrent leurs fibromes par hasard lors d'une échographie ; d'autres ont des règles très abondantes, une sensation de pesanteur dans le bas-ventre, ou des douleurs. La bonne nouvelle : les fibromes sont bénins (non cancéreux) dans la très grande majorité des cas, et de nombreuses solutions existent selon la gêne ressentie et le projet de vie.",
				wo: "Fibromes yi (ñu koy woowe itam myomes) ay masses yu baax lañu yuy sax ci sidit utérus bi. Dañu bari lool : ba 70-80% jigéen yi dañuy am lu mat benn balaa 50 at, te dafa gën a bari te gaaw ci jigéen yu asli Afrik. Seen taille dafay wuute li dale ndaw ba mag, seen lim itam : yenn jigéen amuñu ci kenn rekk, yeneen am nañu bare. Jigéen yu bari amuñu benn symptôme te dañuy gis seen fibromes ci hasard ci diirub échographie ; yeneen am nañu règles yu bari lool, biir buy diis, walla mettit. Xibaar bu baax bi : fibromes yi baax lañu (du cancer) ci li ëpp, te wàll yu bari am nañu ci njort mettit bi ak projet de vie.",
			},
			{
				type: 'heading',
				fr: 'Les symptômes possibles',
				wo: 'Symptômes yi mën a am',
			},
			{
				type: 'list',
				itemsFr: [
					'Règles très abondantes et prolongées, parfois avec des caillots',
					'Sensation de pesanteur ou de pression dans le bas-ventre',
					'Envie fréquente d\'uriner (si le fibrome comprime la vessie)',
					'Douleurs pendant les rapports sexuels',
					'Douleurs pelviennes ou dorsales',
					'Anémie (fatigue, essoufflement) liée aux saignements abondants',
					'Parfois, difficultés à concevoir ou fausses couches à répétition selon la localisation',
				],
				itemsWo: [
					'Règles yu bari lool te yuy yàgg, léegi ak caillots',
					'Biir buy diis walla pression ci suuf biir',
					'Bëgg ci saw bu bari (su fibrome bi compriimee vessie bi)',
					'Mettit ci diirub jaxaan',
					'Mettit pelvienne walla ci ginnaaw',
					'Anémie (sonn, souffler bu jafe) yu aju ci deret yu bari',
					'Léegi, jafe-jafe ci am doom walla fausses couches yuy delluwaat ci localisation bi',
				],
			},
			{
				type: 'heading',
				fr: 'Diagnostic et options selon ta situation',
				wo: 'Diagnostic ak options ci sa nekkin',
			},
			{
				type: 'text',
				fr: "Le diagnostic repose sur l'examen clinique et surtout l'échographie pelvienne, qui précise taille, nombre et localisation des fibromes. Si tu n'as aucun symptôme gênant, une simple surveillance régulière suffit souvent — pas besoin de traitement systématique. Si les symptômes gênent ta vie quotidienne, plusieurs options existent : traitements médicamenteux (pour réduire les saignements ou la taille avant une opération), techniques peu invasives (embolisation des artères utérines), et chirurgie (myomectomie pour retirer les fibromes en conservant l'utérus, ou hystérectomie dans certains cas). Le choix dépend de la taille et de la localisation des fibromes, de ton âge, et surtout de ton souhait ou non d'avoir des enfants — n'hésite pas à exprimer clairement ce souhait, il oriente fortement la décision.",
				wo: "Diagnostic bi dafay tegu ci seetukaay clinique ak rawatina échographie pelvienne, buy leeral taille, lim ak localisation fibromes yi. Su amoo benn symptôme buy jafe la, benn surveillance bu sax doy na ci li ëpp — soxlawoo garab bu sax. Su symptômes yi jafe say dund gu bés bu nekk, wàll yu bari am nañu : garab (ngir wàññi deret walla taille balaa opération), techniques yu néew invasives (embolisation artères utérines), ak opération (myomectomie ngir dindi fibromes yi te des ak utérus bi, walla hystérectomie ci yenn cas). Tànn bi dafay aju ci taille ak localisation fibromes yi, sa at, te rawatina sa bëgg-bëgg am walla bañ am doom — bul werante ci wax bëgg-bëgg boobu bu leer, dafay jubbanti dogal bi lool.",
			},
			{
				type: 'heading',
				fr: 'Astuces pour vivre avec des fibromes',
				wo: 'Ay digal ngir dund ak fibromes',
			},
			{
				type: 'list',
				itemsFr: [
					'Suis une alimentation riche en fer (viande rouge, légumes verts, légumineuses) si tes règles sont abondantes, pour prévenir l\'anémie',
					'Note l\'abondance de tes règles dans le journal de l\'application : c\'est une information précieuse pour ta consultation',
					'N\'hésite pas à demander un contrôle de ton taux d\'hémoglobine si tu te sens souvent fatiguée',
					'Si tu as un projet de grossesse, parles-en avec ta gynécologue pour savoir si tes fibromes nécessitent une prise en charge avant de concevoir',
					'Sache qu\'avoir des fibromes ne signifie pas automatiquement infertilité ou hystérectomie : beaucoup de femmes vivent avec sans complication majeure',
				],
				itemsWo: [
					'Topp ab lekk bu am fer (yàpp bu xonq, légumes verts, légumineuses) su say règles baree, ngir fagaru anémie',
					'Bindal njëmbetu say règles ci journal bu application bi : ab xibaar bu am solo la ngir sa consultation',
					'Bul werante ci laaj contrôle taux hémoglobine su nga yëgee sonn bu sax',
					'Su nga am projet gàtt, waxal ko sa gynécologue ngir xam ndax say fibromes soxla nañu topptoo balaa ëmb',
					'Xam ne am fibromes du tekki automatiquement ñàkk doom walla hystérectomie : jigéen yu bari dañuy dund ak ñoom bu ñàkk njàqare bu réy',
				],
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Un fibrome, c'est le début d'un cancer. »\n✅ Réalité : Les fibromes sont bénins dans plus de 99% des cas. Le risque de transformation cancéreuse est extrêmement rare.\n\n❌ Mythe : « Avoir des fibromes signifie qu'il faut retirer l'utérus. »\n✅ Réalité : L'hystérectomie n'est qu'une option parmi d'autres, réservée à des cas précis. La myomectomie permet souvent de retirer les fibromes en conservant l'utérus et la fertilité.\n\n❌ Mythe : « Les fibromes empêchent toujours d'avoir des enfants. »\n✅ Réalité : Cela dépend de leur taille et surtout de leur localisation. Beaucoup de femmes avec des fibromes ont des grossesses sans problème.\n\n❌ Mythe : « Des règles très abondantes, c'est juste être une femme qui a des règles fortes. »\n✅ Réalité : Des règles qui trempent une protection en moins d'une heure ou qui durent plus de 7 jours ne sont pas juste « fortes » : elles méritent une consultation pour en chercher la cause.",
				wo: "❌ Fen : « Fibrome, mooy tàmbalig cancer. »\n✅ Dëgg : Fibromes yi baax lañu ci ëpp 99% cas yi. Risque mu soppiku cancer, lu néew lool la.\n\n❌ Fen : « Am fibromes day tekki war nañu dindi utérus bi. »\n✅ Dëgg : Hystérectomie benn wàll rekk la ci yeneen, ci cas yu wóor rekk. Myomectomie dafay dimbali dindi fibromes yi te des ak utérus bi ak fertilité.\n\n❌ Fen : « Fibromes dañuy tere saa su ne am doom. »\n✅ Dëgg : Dafay aju ci seen taille ak rawatina seen localisation. Jigéen yu bari yu am fibromes dañuy am gàtt bu ñàkk problème.\n\n❌ Fen : « Règles yu bari lool, mooy rekk jigéen ju am règles yu am doole. »\n✅ Dëgg : Règles yuy fees protection ci lu néew ci benn waxtu walla yuy sax ëpp 7 fan, du rekk « am doole » : yelloo nañu consultation ngir wut siin bi.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Une sage-femme ou un médecin généraliste peut orienter vers une échographie en première intention. Pour le suivi et les décisions de traitement, une consultation avec un(e) gynécologue est recommandée, surtout si les saignements sont abondants, si tu ressens des douleurs, ou si tu as un projet de grossesse. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
				wo: "Sage-femme walla médecin généraliste mën na la yóbbu ci échographie bu njëkk. Ngir topptoo ak dogal garab, consultation ak gynécologue lañu digal, rawatina su deret yi baree, su nga yëgee mettit, walla su nga am projet gàtt. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
			},
			{
				type: 'warning',
				fr: "Des saignements très abondants, une anémie (fatigue intense, essoufflement), un ventre qui grossit rapidement ou des douleurs persistantes méritent une consultation rapide.",
				wo: "Deret bu bari lool, anémie (sonn bu réy, souffler bu jafe), biir buy rëy gaaw walla mettit buy yàgg war naa tax consultation bu gaaw.",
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
		readTime: '14 min',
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
				fr: "Les pertes vaginales (aussi appelées pertes blanches ou leucorrhées) sont un phénomène naturel et sain : elles nettoient le vagin, le protègent des infections et témoignent d'un équilibre hormonal normal. Leur aspect varie selon le cycle : plus transparentes, filantes et abondantes autour de l'ovulation (comme du blanc d'œuf cru), plus épaisses et crémeuses avant les règles. Elles peuvent aussi augmenter pendant la grossesse ou avec certaines contraceptions hormonales. Une perte blanche ou légèrement jaunâtre en séchant, sans odeur forte et sans gêne, est tout à fait normale — il n'y a rien à « nettoyer » ni à corriger.",
				wo: "Pertes vaginales yi (ñu leen di woowe itam pertes blanches walla leucorrhées) lu naturel te wér la : dañuy setal vagin bi, aar ko ci infections te wone équilibre hormonal bu normal. Seen melo dafay soppeeku ci cycle bi : gën a leer, gën a bari ci waxtu ovulation (ni blanc d'œuf), gën a wow te crémeux balaa règles yi. Mën nañu itam yokku ci diirub gàtt walla ak yenn contraceptions hormonales. Perte bu weex walla bu jaune tuuti bu wowee, bu amul xet bu tar te amul jafe-jafe, lu normal la lool — amul dara lu war a « setal » walla jubbanti.",
			},
			{
				type: 'heading',
				fr: 'Les signes qui doivent faire consulter',
				wo: 'Siin yi wara tax nga woolu',
			},
			{
				type: 'list',
				itemsFr: [
					'Odeur forte inhabituelle, notamment odeur de poisson (évoque une vaginose bactérienne)',
					'Démangeaisons intenses avec pertes épaisses et blanches comme du lait caillé (évoque une mycose)',
					'Brûlure ou douleur en urinant ou pendant les rapports',
					'Couleur verdâtre, grisâtre, mousseuse, ou présence de sang en dehors des règles',
					'Douleurs dans le bas-ventre ou fièvre associées aux pertes',
				],
				itemsWo: [
					'Xet bu tar bu dul siiw, rawatina xetu jën (mën na wone vaginose bactérienne)',
					'Ñaxtu bu tar ak pertes yu wow te weex ni soow (mën na wone mycose)',
					'Brûlure walla mettit ci saw walla ci diirub jaxaan',
					'Melo bu vert, gris, mousseux, walla deret ci biti règles',
					'Mettit ci suuf biir walla fievre yu ànd ak pertes yi',
				],
			},
			{
				type: 'heading',
				fr: 'Les causes les plus fréquentes',
				wo: 'Siin yi gëna bari',
			},
			{
				type: 'text',
				fr: "La mycose vaginale (candidose) est extrêmement courante — 3 femmes sur 4 en feront au moins une dans leur vie. Elle n'est pas une IST : elle vient d'un déséquilibre de la flore vaginale, favorisé par les antibiotiques, l'humidité, les vêtements serrés ou les toilettes intimes agressives. Elle se soigne facilement avec un traitement antifongique (ovule et crème). La vaginose bactérienne, elle aussi fréquente, se traite par antibiotiques. Enfin, certaines pertes anormales peuvent signaler une IST (trichomonase, chlamydia, gonorrhée) : d'où l'importance de consulter plutôt que de deviner, car les traitements sont différents.",
				wo: "Mycose vaginale (candidose) dafa bari lool — 3 jigéen ci 4 dañuy am lu mat benn ci seen dund. Du IST : dafay bawoo ci jubadi bu flore vaginale, te antibiotiques, tooy, yére yu wex walla setal biir bu tar dañuy ko yombal. Dañu koy faj bu yomb ak garab antifongique (ovule ak crème). Vaginose bactérienne, moom itam bu bari, dañu koy faj ak antibiotiques. Mujj gi, yenn pertes yu bon mën nañu wone IST (trichomonase, chlamydia, gonorrhée) : moo tax woolu moo gën foog, ndax garab yi dañu wuute.",
			},
			{
				type: 'heading',
				fr: 'Astuces pour préserver ta flore vaginale',
				wo: 'Ay digal ngir aar sa flore vaginale',
			},
			{
				type: 'list',
				itemsFr: [
					'Lave la vulve à l\'eau claire ou avec un savon doux, une fois par jour — jamais l\'intérieur du vagin',
					'Évite les douches vaginales et les produits parfumés : ils détruisent la flore protectrice',
					'Préfère les sous-vêtements en coton et évite les vêtements trop serrés en permanence',
					'Change de protection régulièrement pendant les règles',
					'Essuie-toi toujours d\'avant en arrière aux toilettes',
					'Après une cure d\'antibiotiques, surveille l\'apparition d\'une mycose (fréquent)',
				],
				itemsWo: [
					'Raxas vulve bi ak ndox mu set walla saabu bu neex, benn yoon ci bés — du mukk biir vagin bi',
					'Moytul douches vaginales ak produits yu am xeeñ : dañuy yàq flore biy aar',
					'Tànnal sous-vêtements coton te moytul yére yu wex lu sax',
					'Coppite sa protection bu sax ci diirub règles yi',
					'Fomp saa su nekk kanam jëm ginnaaw ci wanag',
					'Ginnaaw antibiotiques, topptoo su mycose feeñee (lu bari la)',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Avoir des pertes, c'est signe de saleté ou de maladie. »\n✅ Réalité : Les pertes vaginales sont un mécanisme naturel d'auto-nettoyage du vagin. Leur absence totale serait plutôt inhabituelle.\n\n❌ Mythe : « Il faut nettoyer l'intérieur du vagin pour être propre. »\n✅ Réalité : Le vagin se nettoie tout seul. Les douches vaginales détruisent la flore protectrice et augmentent le risque d'infections — c'est l'inverse de l'effet recherché.\n\n❌ Mythe : « Une mycose, c'est forcément une IST attrapée avec un partenaire. »\n✅ Réalité : La mycose n'est pas une IST : elle vient d'un déséquilibre de la flore et peut survenir sans aucun rapport sexuel.\n\n❌ Mythe : « Si les pertes changent, un remède maison (citron, plantes, produits) va rééquilibrer. »\n✅ Réalité : Ces pratiques aggravent presque toujours l'irritation et le déséquilibre. Un traitement adapté prescrit après examen est plus rapide, plus sûr et moins cher qu'une infection qui traîne.",
				wo: "❌ Fen : « Am pertes, siin la ci tilim walla feebar. »\n✅ Dëgg : Pertes vaginales yi ab mécanisme naturel bu setal boppam la ci vagin bi. Seen ñàkk lépp moo doon lu dul siiw.\n\n❌ Fen : « War nga setal biir vagin bi ngir set. »\n✅ Dëgg : Vagin bi dafay setal boppam. Douches vaginales dañuy yàq flore biy aar te yokk risque infections — safaan la ci li ñu bëgg.\n\n❌ Fen : « Mycose, IST la bu jóge ci àndandoo. »\n✅ Dëgg : Mycose du IST : dafay bawoo ci jubadi flore te mën na am bu ñàkk benn jaxaan.\n\n❌ Fen : « Su pertes yi soppikoo, garab kër (citron, garab, produits) dana jubbanti. »\n✅ Dëgg : Jëf yooyu dañuy soxorlu ñaxtu bi ak jubadi bi lu bari yoon. Garab bu jub bu ñu digal ginnaaw seetukaay moo gëna gaaw, gëna wóor te gëna yomb njëg ci infection buy yàgg.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Une sage-femme, un médecin généraliste ou un(e) gynécologue peut faire le diagnostic, souvent avec un simple examen et parfois un prélèvement. N'aie pas honte de consulter pour des pertes inhabituelles : c'est l'un des motifs de consultation les plus courants en gynécologie, et le traitement est en général simple et rapide. Évite l'automédication répétée : une « mycose » qui revient sans cesse peut cacher autre chose. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
				wo: "Sage-femme, médecin généraliste walla gynécologue mën na def diagnostic bi, lu bari ak seetukaay bu yomb te léegi prélèvement. Bul am kersa woolu ngir pertes yu dul siiw : benn la ci siin yi gëna bari ci gynécologie, te garab bi lu yomb te gaaw la ci li ëpp. Moytul jël garab sa bopp bu sax : « mycose » buy delluwaat bu sax mën na nëbb leneen. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
			},
			{
				type: 'warning',
				fr: "Consulte rapidement si les pertes s'accompagnent de fièvre, de douleurs importantes dans le bas-ventre, ou de saignements en dehors des règles : cela peut signaler une infection qui monte vers l'utérus et doit être traitée sans attendre.",
				wo: "Woolu bu gaaw su pertes yi àndee ak fievre, mettit bu réy ci suuf biir, walla deret ci biti règles : mën na wone infection buy yéeg ci utérus bi te war nañu ko faj bu ñàkk yaakaar.",
			},
			{
				type: 'tip',
				fr: "Apprends à connaître TES pertes normales en les observant au fil du cycle : c'est le meilleur moyen de repérer rapidement un vrai changement. Le journal de l'application peut t'aider à noter ces observations.",
				wo: "Jàngal xam SA pertes yu normal ci seet leen ci diirub cycle bi : mooy yoon wi gëna baax ngir gis gaaw coppite bu wóor. Journal bu application bi mën na la dimbali bind seet yooyu.",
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
		readTime: '14 min',
		author: 'Dr. Mariama Sow, Gynécologue',
		authorWo: 'Dr. Mariama Sow, Gynécologue',
		rating: 4.8,
		readers: 1189,
		featured: false,
		tags: ['Ménopause', 'Sommeil', 'Humeur', 'Bien-être'],
		tagsWo: ['Ménopause', 'Nelaw', 'Humeur', 'Jàmm'],
		content: [
			{ type: 'heading', fr: 'Des changements fréquents et bien réels', wo: 'Coppite yu bari te yu wóor' },
			{
				type: 'text',
				fr: "Pendant la périménopause et la ménopause, beaucoup de femmes dorment moins bien : difficultés d'endormissement, réveils nocturnes (souvent liés aux sueurs), sommeil moins réparateur. L'humeur peut aussi devenir plus instable — irritabilité, tristesse passagère, anxiété nouvelle. Ces changements ne sont ni imaginaires ni un signe de faiblesse : ils sont directement liés à la baisse des œstrogènes, qui influencent les circuits du sommeil et de l'humeur dans le cerveau. Les reconnaître comme un phénomène physiologique aide déjà à mieux les vivre et à en parler sans honte.",
				wo: "Ci périménopause ak ménopause, jigéen yu bari dañu leen jafe ci nelaw : jafe-jafe ci sóobu nelaw, yeewu ci guddi (lu bari dafa aju ci ñaq yi), nelaw bu doyul noflaay. Xol bi itam mën na gën a jubadi — mer gu yomb, naqar buy weesu, tiitaange bu bees. Coppite yii du ay xalaat te du siin ci néew-doole : dañu aju bu wóor ci wàcc œstrogènes yi, ñuy jëflante ak yoonu nelaw ak xol ci yuur gi. Xam ne lu physiologique la dafay dimbali ba léegi gën ko dund te wax ko bu ñàkk kersa.",
			},
			{
				type: 'heading',
				fr: 'Astuces pour mieux dormir',
				wo: 'Ay digal ngir gën a nelaw',
			},
			{
				type: 'list',
				itemsFr: [
					'Garde des horaires de coucher et de lever réguliers, même le week-end',
					'Rafraîchis la chambre : ventilateur, draps en coton, vêtements de nuit légers — les sueurs nocturnes détestent la fraîcheur',
					'Évite café, thé fort et repas lourds après 16h ; l\'alcool aggrave les réveils nocturnes',
					'Réserve l\'heure avant le coucher à des activités calmes, sans écran',
					'Si tu te réveilles la nuit, ne reste pas à lutter dans le lit : lève-toi, fais une activité calme et reviens quand le sommeil revient',
					'Une activité physique régulière en journée (marche, natation) améliore nettement le sommeil — mais pas juste avant le coucher',
				],
				itemsWo: [
					'Sàmm waxtu tëdd ak yeewu yu sax, doonte ci weekend',
					'Seddal néeg bi : ventilateur, draps coton, yére guddi yu woyof — ñaq yi guddi dañuy bañ sedd',
					'Moytul kafe, attaaya bu tar ak reer bu diis ginnaaw 16h ; sangara dafay soxorlu yeewu guddi',
					'Denc waxtu wi jiitu tëdd ci ay jëf yu dal, bu ñàkk écran',
					'Su nga yeewoo ci guddi, bul des di xeex ci lal bi : jógal, defal lu dal te delluwaat bu nelaw bi ñëwee',
					'Jëf yaram bu sax ci bëccëg (dox, féey) dafay gën a baaxal nelaw — waaye du ci saa si jiitu tëdd',
				],
			},
			{
				type: 'heading',
				fr: 'Prendre soin de son moral',
				wo: 'Saxal sa xel',
			},
			{
				type: 'list',
				itemsFr: [
					'Parle de ce que tu traverses à des proches ou à d\'autres femmes du même âge : mettre des mots soulage et brise l\'isolement',
					'Maintiens des activités qui te nourrissent : liens sociaux, projets, transmission de ton expérience',
					'La respiration profonde, la prière ou la méditation aident à apaiser l\'anxiété au quotidien',
					'Sois indulgente avec toi-même : l\'irritabilité hormonale n\'est pas un défaut de caractère',
					'Si la tristesse devient profonde, durable, ou s\'accompagne d\'une perte d\'intérêt pour tout, parles-en à un professionnel : une vraie dépression peut survenir à cette période et se soigne bien',
				],
				itemsWo: [
					'Wax li ngay jaar ak say mbokk walla yeneen jigéen yu sa at : wax dafay woyofal te dammu wéet',
					'Sàmmal jëf yi lay dundal : lëkkaloo, projets, jottali sa xam-xam',
					'Noyyi bu xóot, julli walla méditation dañuy dimbali dalal tiitaange bés bu nekk',
					'Muñal sa bopp : mer gu jóge ci hormones du benn ayibu jikko',
					'Su naqar bi xóotee, di dëkk, walla àndee ak ñàkk yitte ci lépp, waxal ko dokkeer : dépression bu wóor mën na am ci jamono jii te dañu koy faj bu baax',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Mal dormir après 50 ans, c'est normal, il n'y a rien à faire. »\n✅ Réalité : Les troubles du sommeil de la ménopause ont des solutions concrètes — hygiène de sommeil, traitement des sueurs nocturnes, parfois thérapie ou traitement hormonal. Il n'y a aucune fatalité.\n\n❌ Mythe : « L'irritabilité à la ménopause, c'est un mauvais caractère qui se révèle. »\n✅ Réalité : C'est un effet hormonal documenté, pas un trait de personnalité. Les proches gagnent à le comprendre, et la femme à ne pas s'en culpabiliser.\n\n❌ Mythe : « Les somnifères sont la seule solution pour retrouver le sommeil. »\n✅ Réalité : Les somnifères ne sont pas recommandés au long cours. Les approches comportementales (hygiène du sommeil, gestion des bouffées) sont plus efficaces et durables.",
				wo: "❌ Fen : « Nelaw bu bon ginnaaw 50 at, normal la, amul dara lu ñu mëna def. »\n✅ Dëgg : Jafe-jafe nelaw yu ménopause am nañu wàll yu wóor — dundinu nelaw, faj ñaq guddi yi, léegi thérapie walla traitement hormonal. Amul benn ndogal.\n\n❌ Fen : « Mer gu yomb ci ménopause, jikko ju bon la juy feeñ. »\n✅ Dëgg : Ab effet hormonal la bu wóor, du jikko. Mbokk yi war nañu ko xam, te jigéen ji warul ci jàppe boppam bàkkaar.\n\n❌ Fen : « Somnifères rekk mooy wàll ngir delloosi nelaw. »\n✅ Dëgg : Somnifères duñu leen digal ci lu yàgg. Wàll yu comportement (dundinu nelaw, yóbbu bouffées yi) ñoo gën a am solo te gën a yàgg.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Parler du sommeil, de l'anxiété ou de l'humeur en consultation peut ouvrir la porte à des solutions simples et utiles : ton médecin généraliste ou ta gynécologue peut vérifier qu'aucune autre cause n'est en jeu (thyroïde, anémie, apnée du sommeil) et te proposer un accompagnement adapté. Si le moral est durablement bas, un soutien psychologique est précieux et n'a rien d'exceptionnel. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
				wo: "Wax ci nelaw, tiitaange walla xol ci consultation mën na ubbi bunt ci wàll yu yomb te jariñ : sa dokkeer généraliste walla sa gynécologue mën na seetal ne beneen siin nekku ci (thyroïde, ñàkk deret, apnée nelaw) te digal la ndimbal bu jub. Su xel mi wàccee bu yàgg, ndimbal psychologique dafa am solo te du dara lu doy waar. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
			},
			{
				type: 'tip',
				fr: "Note ton sommeil et ton humeur pendant quelques semaines dans le journal de l'application : ces observations concrètes aideront ta professionnelle à te proposer les bonnes solutions dès la première consultation.",
				wo: "Bindal sa nelaw ak sa xol ci ay ayubés ci journal bu application bi : seet yu wóor yii dañuy dimbali sa jiganaaw digal la wàll yu baax ci consultation bu njëkk.",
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
		readTime: '14 min',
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
				fr: "Le consentement veut dire un accord libre, éclairé et réversible. Libre : donné sans pression, sans chantage, sans peur des conséquences. Éclairé : en sachant à quoi on dit oui. Réversible : on a le droit de changer d'avis à tout moment, même après avoir dit oui, même au milieu d'un rapport, même dans le mariage. Le silence, la passivité, la peur ou la résignation ne sont pas un oui. Un vrai consentement s'exprime librement et peut se retirer librement — c'est valable pour la vie intime, mais aussi pour tout examen médical ou décision concernant ton corps.",
				wo: "Consentement mooy ndigël bu libre, bu leer te mën a soppeeku. Libre : joxe ko bu ñàkk pression, bu ñàkk tëj-loxo, bu ñàkk ragal njeexit. Leer : xam lu ngay waaw. Mën a soppeeku : am nga droit soppi sa xalaat saa su ne, doonte waaw nga woon, doonte ci diggu jaxaan bi, doonte ci sëy bi. Noppalu, teey, tiit walla muñ du waaw. Consentement bu wóor dafay génn ci coobare te mën a delluwaat ci coobare — dëgg la ci dund gu intime, waaye itam ci seetukaay médical mu ne walla dogal ci sa yaram.",
			},
			{
				type: 'heading',
				fr: 'Le respect dans le couple, concrètement',
				wo: 'Respect ci sëy bi, ci dëgg-dëgg',
			},
			{
				type: 'list',
				itemsFr: [
					'Chacun peut exprimer ses envies, ses limites et ses refus sans crainte de représailles',
					'Le mariage ne supprime pas le droit de dire non : le respect mutuel s\'applique aussi dans le couple marié',
					'Les décisions sur la contraception et les grossesses se prennent à deux, sans imposition',
					'Un désaccord se discute avec des mots, jamais avec des menaces, des coups ou des privations',
					'Ton corps t\'appartient : personne n\'a de « droit » automatique sur lui, quel que soit le lien',
				],
				itemsWo: [
					'Ku ne mën na wax ay bëgg-bëggam, ay limitam ak ay bañam bu ñàkk ragal mbugal',
					'Takk du dindi droit wax déet : weg sa moroom dafay dox itam ci sëy bu takk',
					'Dogal yi ci contraception ak gàtt, ñaar ñooy ko jël, bu ñàkk sañ-sañ',
					'Ñàkk-déggoo dañu koy waxtaane ak ay baat, du mukk ak threats, ay dóor walla ay tere',
					'Sa yaram, yaw la : kenn amul « droit » automatique ci moom, lu mu mën a doon lien bi',
				],
			},
			{
				type: 'heading',
				fr: 'Reconnaître les signes de violence ou de pression',
				wo: 'Xàmmee siin violence walla pression',
			},
			{
				type: 'list',
				itemsFr: [
					'Rapports imposés ou obtenus par l\'insistance, la culpabilisation ou la menace',
					'Contrôle de tes sorties, ton téléphone, ton argent, tes vêtements',
					'Interdiction d\'utiliser une contraception ou sabotage de ta méthode',
					'Humiliations, insultes, dévalorisation répétée — la violence n\'est pas que physique',
					'Isolement progressif de ta famille et tes amies',
					'Peur de sa réaction quand tu exprimes un désaccord',
				],
				itemsWo: [
					'Jaxaan yu ñu teg walla am ci ëmbal, tuumaal walla threats',
					'Kontrole say génn, sa téléphone, sa xaalis, say yére',
					'Tere la jëfandikoo contraception walla yàq sa méthode',
					'Toroxal, xas, suufeel bu sax — violence du rekk ci yaram',
					'Tàggat la ndànk-ndànk ci sa njaboot ak say xarit',
					'Ragal ay jëfam bu nga waxee ñàkk-déggoo',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Dans le mariage, le consentement est automatique et permanent. »\n✅ Réalité : Le consentement se donne à chaque fois, dans le mariage comme ailleurs. Le respect du refus fait partie du respect du conjoint.\n\n❌ Mythe : « Si elle ne dit pas non clairement, c'est qu'elle est d'accord. »\n✅ Réalité : La peur, la sidération ou la pression peuvent empêcher de dire non. Seul un oui libre et clair est un consentement.\n\n❌ Mythe : « La violence conjugale, c'est une affaire privée qui se règle en famille. »\n✅ Réalité : La violence est une atteinte à la santé et à la dignité, et des structures existent pour accompagner les femmes qui la subissent. Chercher de l'aide à l'extérieur n'est pas une trahison.\n\n❌ Mythe : « Si elle reste, c'est que ce n'est pas si grave. »\n✅ Réalité : Partir est souvent difficile (dépendance financière, enfants, pression sociale, peur). Rester ne signifie jamais consentir à la violence.",
				wo: "❌ Fen : « Ci takk, consentement automatique la te du jeex. »\n✅ Dëgg : Consentement, saa su ne lañu koy joxe, ci takk ni ci feneen. Weg déet bokk na ci weg sa moroom.\n\n❌ Fen : « Su waxul déet bu leer, dafa nangu. »\n✅ Dëgg : Tiit, waaru walla pression mën nañu tere wax déet. Waaw bu libre te bu leer rekk mooy consentement.\n\n❌ Fen : « Violence ci sëy, mbir bu biir kër la buy faju ci njaboot. »\n✅ Dëgg : Violence ab tooñ la ci wér ak dignité, te structures am nañu ngir ànd ak jigéen ñi koy dund. Wut ndimbal ci biti du benn wor.\n\n❌ Fen : « Su desee, du lu réy. »\n✅ Dëgg : Dem dafa faral jafe (aju ci xaalis, doom yi, pression sociale, ragal). Des du mukk tekki nangu violence.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Si tu vis une situation de pression ou de violence, tu n'es pas seule et des solutions existent. Tu peux en parler à un professionnel de santé (sage-femme, médecin — ils sont tenus à la confidentialité), à la bajenu gox de ton quartier, ou aux structures d'écoute et « boutiques de droit » d'associations de défense des femmes. En cas de violence physique ou sexuelle, un certificat médical établi rapidement protège tes droits, même si tu ne veux pas porter plainte tout de suite. L'espace Soutien & écoute de l'application recense des lignes d'écoute et des contacts utiles.",
				wo: "Su nga nekkee ci pression walla violence, doo yaw rekk te wàll am nañu. Mën nga ko wax professionnel santé (sage-femme, dokkeer — dañu leen teg sekk), bajenu gox bu sa gox, walla structures déglu ak « boutiques de droit » yu associations yuy aar jigéen. Su amee violence ci yaram walla ci jaxaan, certificat médical bu gaaw dafay aar say droits, doonte bëgguloo teg plainte ci saa si. Béréb Soutien & écoute bu application bi dafa lim ay lignes déglu ak contacts yu jariñ.",
			},
			{
				type: 'warning',
				fr: "Si tu te sens forcée, menacée ou empêchée de décider pour ton corps, cela mérite du soutien et une aide adaptée. En cas de danger immédiat, éloigne-toi et contacte une personne de confiance ou les secours.",
				wo: "Su fekkee dangay yëg ne ñu la force, la threats walla la tere nga tànn ci sa yaram, loolu war naa ndimbal ak jàppale bu méngoo. Su amee gaaw-gaaw, sorewul te woolu ku la wóolu walla secours yi.",
			},
			{
				type: 'tip',
				fr: "Parler est le premier pas : à une amie, une sœur, une bajenu gox, un soignant. Mettre des mots sur ce que tu vis n'engage à rien, mais ouvre des portes.",
				wo: "Wax mooy jéego bu njëkk : ak xarit, mag ju jigéen, bajenu gox, soignant. Wax li ngay dund du la teg dara, waaye dafay ubbi ay bunt.",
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
			"Position, fréquence, douleurs, crevasses et signes qui justifient de demander de l'aide pendant l'allaitement.",
		descriptionWo:
			"Position, fréquence, mettit, crevasses ak signes yi wara tax nga laaj ndimbal ci allaitement.",
		stage: 'pregnant',
		audio: true,
		readTime: '16 min',
		author: 'Sage-femme Aminata Ndiaye',
		authorWo: 'Sage-femme Aminata Ndiaye',
		rating: 4.8,
		readers: 1438,
		featured: false,
		tags: ['Allaitement', 'Post-partum', 'Maternité', 'Douleurs'],
		tagsWo: ['Allaitement', 'Après doom', 'Maternité', 'Mettit'],
		content: [
			{ type: 'heading', fr: 'Les premiers jours : un apprentissage à deux', wo: 'Fan yu njëkk yi : njàng ci ñaar' },
			{
				type: 'text',
				fr: "L'allaitement est naturel mais rarement instinctif dès le premier essai : c'est un apprentissage, pour toi comme pour ton bébé. Une bonne position et une prise correcte du sein réduisent la douleur et aident bébé à téter efficacement. Ne t'inquiète pas si les premiers jours sont maladroits — la plupart des mamans et des bébés trouvent leur rythme en une à deux semaines, avec un peu de patience et, si besoin, l'aide d'une sage-femme ou d'une conseillère en lactation.",
				wo: "Nàmp bi dafa bawoo ci aada waaye du bés bu njëkk mu yomb : dafa ab njàng, pour yaw ni pour sa doom. Position bu baax ak ni doom bi di jàpp ween wi bu baax dañuy wàññi mettit te dimbali doom bi mu naan bu baax. Bul jaaxle su fekkee fan yu njëkk yi dañu tar tuuti — lu bari ci yaay yi ak seen doom yi dañuy gis seen rythme ci benn ba ñaar weer, ak muñ ak, su soxla, ndimbal sage-femme walla conseillère lactation.",
			},
			{
				type: 'heading',
				fr: 'Bonne position, bonne prise du sein',
				wo: 'Position bu baax, jàpp ween wu baax',
			},
			{
				type: 'list',
				itemsFr: [
					'Position berceau : bébé allongé sur le côté, ventre contre ton ventre, tête et corps alignés',
					'Position ballon de rugby : utile après une césarienne, bébé calé sous le bras, hors de la zone de la cicatrice',
					'Position allongée : pratique la nuit, toi et bébé couchés face à face',
					'Une bonne prise : bébé ouvre grand la bouche, prend une large partie de l\'aréole, pas seulement le bout du sein',
					'Tu ne devrais sentir qu\'une légère traction, pas une douleur vive — si ça fait mal, décolle doucement bébé et recommence',
				],
				itemsWo: [
					'Position berceau : doom bi tëdd ci wetam, biir ci biir, bopp ak yaram bu jub',
					'Position ballon de rugby : jariñu na ginnaaw césarienne, doom bi ci suuf sa loxo, sore cicatrice bi',
					'Position tëdd : baax na ci guddi, yaw ak doom bi tëdd, kanamu kanam',
					'Jàpp wu baax : doom bi dafay yaatal gemmiñam, jàpp lu bari ci aréole bi, du suufu ween wi rekk',
					'War nga yëg rekk tuuti traction, du metit bu tar — su metee, tekkil doom bi ndànk te tambali beneen yoon',
				],
			},
			{
				type: 'heading',
				fr: 'Fréquence des tétées',
				wo: 'Ñaata yoon war nga nàmpal',
			},
			{
				type: 'text',
				fr: "Un nouveau-né tète en général 8 à 12 fois par 24 heures, y compris la nuit, souvent sans horaire fixe : c'est l'allaitement « à la demande ». Cette fréquence peut sembler épuisante mais elle est normale et nécessaire pour bien stimuler ta production de lait. Les signes que bébé mange assez : il mouille 5 à 6 couches par jour, prend du poids régulièrement, et paraît détendu après les tétées.",
				wo: "Doom ju bees jur dafay nàmp li mëna 8 ba 12 yoon ci 24 waxtu, ci guddi itam, lu bari amul waxtu wu wóor : moom mooy allaitement « à la demande ». Ñaata yoon yii mën na feeñ ni coono waaye normal la te soxla ngir dooleel sa production meew. Siin yi wone ne doom bi lekk na bu doy : couche 5 ba 6 ci bés, yaram bi day yokku léegi léegi, te doom bi day feeñ bu jàmm ginnaaw nàmp.",
			},
			{
				type: 'heading',
				fr: 'Difficultés fréquentes et solutions',
				wo: 'Jafe-jafe yu bari ak seen wàll',
			},
			{
				type: 'list',
				itemsFr: [
					'Crevasses aux mamelons : souvent liées à une mauvaise prise du sein, corrige la position avant tout, applique un peu de lait maternel après la tétée',
					'Engorgement (seins tendus et douloureux, autour du 3e jour) : tète plus souvent, masse doucement avant la tétée, applique du froid après',
					'Canal lactifère bouché (petite boule douloureuse) : masse la zone en douceur pendant la tétée, varie les positions',
					'Mastite (zone rouge, chaude, douloureuse avec fièvre) : continue si possible d\'allaiter ou de tirer ton lait de ce côté, et consulte rapidement',
					'Impression de manquer de lait : tète plus fréquemment stimule la production — ce n\'est presque jamais un problème de quantité réelle',
				],
				itemsWo: [
					'Crevasses ci suuf yi : lu bari dafay bawoo ci jàpp bu bon, jubal position bi njëkk, def tuuti meew ginnaaw nàmp',
					'Engorgement (suuf yu wow te metti, li tollu 3eelu bés) : nàmpal léegi léegi, massal ndànk njëkk nàmp, def sedd ginnaaw',
					'Canal lactifère buy tere (ndaw boyoyoy buy metti) : massal fu nekk ndànk ci diirub nàmp, coppite position yi',
					'Mastite (fu xonq, tàng, buy metti ak fievre) : su mën nga, dàggal nàmp walla génne sa meew ci wetu boobu, te woolu gaaw',
					'Yëg ni meew mi néew : nàmpal bu bari day dooleel production — du problème ci quantité bu wóor lu bari yoon',
				],
			},
			{
				type: 'warning',
				fr: "Consulte rapidement une sage-femme ou un médecin si : douleur persistante au mamelon malgré une bonne prise, fièvre, sein rouge et très douloureux, bébé qui ne prend pas bien le sein ou qui urine très peu (moins de 5-6 couches mouillées par jour), ou perte de poids importante du bébé.",
				wo: "Woolu gaaw sage-femme walla dokkeer su fekkee : mettit buy yàgg ci mamelon doonte jàpp bi baax, fievre, ween wu xonq te metti lool, doom buy jàpp ween wi lu bon walla buy suuxat lu néew lool (suuf 5-6 couches ci bés), walla doom bi mu wàññiku ci yaram lool.",
			},
			{
				type: 'heading',
				fr: 'Astuces pratiques pour bien vivre l\'allaitement',
				wo: 'Ay digal pour dund bu baax allaitement bi',
			},
			{
				type: 'list',
				itemsFr: [
					'Installe-toi confortablement avant chaque tétée : coussin d\'allaitement, dos soutenu, eau à portée de main',
					'Alterne les seins d\'une tétée à l\'autre pour équilibrer la production',
					'Évite de laver les mamelons avec du savon, qui peut les assécher : l\'eau claire suffit',
					'Porte des soutiens-gorge d\'allaitement adaptés, ni trop serrés ni trop lâches',
					'Si tu dois t\'absenter, tire ton lait à l\'avance et fais-toi accompagner sur la conservation',
					'Entoure-toi de personnes qui t\'encouragent : l\'allaitement se vit mieux avec du soutien, pas dans la pression',
				],
				itemsWo: [
					'Toog bu jàmm balaa nàmp gu nekk : coussin d\'allaitement, ginnaaw bi war a am ndimbal, ndox jege',
					'Coppite ween yi ci nàmp gu nekk ngir équilibrer production bi',
					'Moytul raxas suuf yi ak saabu, mën na leen wow : ndox rekk doy na',
					'Sol soutiens-gorge yu allaitement yu méngoo, du yu wex walla yu yaatu lool',
					'Su nga war a génn, génnal sa meew njëkk te jàppale ci ni ñuy denc ko',
					'Wërale sa bopp ak ñi lay dooleel : allaitement dafay gën a neex ak ndimbal, du ak pression',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Si tu as mal en allaitant, c'est normal, il faut serrer les dents. »\n✅ Réalité : Une douleur vive et persistante n'est jamais normale, c'est presque toujours un signe de mauvaise prise du sein. Corriger la position résout le problème dans la grande majorité des cas.\n\n❌ Mythe : « Des petits seins produisent moins de lait. »\n✅ Réalité : La taille des seins n'a aucun lien avec la capacité à produire du lait — c'est la fréquence de succion qui stimule la production, pas la taille.\n\n❌ Mythe : « Il faut donner de l'eau ou une tisane au bébé en plus du lait maternel, surtout quand il fait chaud. »\n✅ Réalité : Le lait maternel contient déjà toute l'eau dont le bébé a besoin, même sous la chaleur, jusqu'à 6 mois d'allaitement exclusif.\n\n❌ Mythe : « Si le bébé pleure beaucoup après la tétée, c'est que le lait de la mère n'est pas assez nourrissant. »\n✅ Réalité : Les pleurs après la tétée ont souvent d'autres causes (coliques, besoin de contact, fatigue) et ne signifient pas automatiquement un manque de lait.",
				wo: "❌ Fen : « Su metee bi ngay nàmp, normal la, war nga muñ. »\n✅ Dëgg : Metit bu tar buy yàgg du mukk normal, lu bari yoon dafay siiw jàpp bu bon. Jubal position bi dana faj problème bi ci li ëpp.\n\n❌ Fen : « Suuf yu ndaw dañuy génne meew lu néew. »\n✅ Dëgg : Yaatu suuf yi amul lien ak seen kàttan production meew : nàmp bu bari mooy dooleel production, du yaatu suuf.\n\n❌ Fen : « War nga jox doom bi ndox walla ndox garab ci kaw meew mi, rawatina bu tàng. »\n✅ Dëgg : Meew mi am na lépp ndox doom bi soxla, doonte bu tàng, ba 6 weer nàmp bu mat.\n\n❌ Fen : « Su doom bi di jooy bu bari ginnaaw nàmp, day wone meew yaay ji doyul. »\n✅ Dëgg : Jooy ginnaaw nàmp dafay bawoo yeneen siin (coliques, soxla contact, sonn) te du firndeel ne meew mi néew.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "La sage-femme et la conseillère en lactation sont tes premières ressources pour tout problème de mise en route de l'allaitement : elles peuvent observer une tétée et corriger la position en direct, ce qui résout souvent le problème en une seule visite. En cas de fièvre, de zone rouge et chaude sur le sein, ou de douleur qui ne passe pas malgré les ajustements, consulte rapidement un centre de santé. N'hésite jamais à demander de l'aide : l'allaitement n'est pas censé être une épreuve solitaire, et le soutien de l'entourage ou d'un groupe de mamans peut faire une vraie différence.",
				wo: "Sage-femme ak conseillère lactation mooy sa ressources yu njëkk ngir jafe-jafe tàmbali nàmp bi : dañu mëna xool nàmp gu nekk te jubal position bi ci waxtu bi, loolu dafay faj problème bi ci benn visite. Su amee fievre, fu xonq te tàng ci suuf bi, walla metit buñ jóggewul doonte coppite yi, woolu gaaw centre de santé. Bul werante mukk ci laaj ndimbal : allaitement warul nekk nattu bu yaw rekk, te ndimbalu njaboot walla groupe yaay yi mën na soppi lépp.",
			},
			{
				type: 'tip',
				fr: 'Rappelle-toi : chaque duo maman-bébé trouve son propre rythme. Ce qui compte, ce n\'est pas la perfection dès le premier jour, mais la persévérance et le soutien autour de toi.',
				wo: 'Fàttalikul : yaay-doom gu nekk dañuy am seen rythme. Lu am solo, du perfection ci bés bu njëkk, waaye muñ ak ndimbal yi ci sa wet.',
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
		stage: 'pregnant',
		audio: true,
		readTime: '17 min',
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
				fr: "Une fausse couche est la perte spontanée d'une grossesse avant 22 semaines, le plus souvent dans les 12 premières semaines. C'est une expérience physique et émotionnelle difficile, bien plus fréquente qu'on ne le pense : environ 1 grossesse sur 8 à 10 se termine ainsi, souvent avant même que la femme ne sache qu'elle était enceinte. Dans la grande majorité des cas, elle est due à une anomalie chromosomique du fœtus, un événement du hasard biologique, et n'est causée par aucune faute de la femme — ni un effort physique, ni un rapport sexuel, ni une contrariété, ni quelque chose qu'elle aurait mangé.",
				wo: "Fausse couche mooy tuuti gàtt bu ñàkk yaakaar laata 22 weer, lu bari ci 12 weer yu njëkk yi. Dafa expérience bu metti ci yaram ak ci xol, lu bari lu ëpp lu ñu foog : lu tollu benn gàtt ci 8 ba 10 dañuy jeex ci noonu, lu bari laata jigéen ji xam ne am na gàtt. Ci li ëpp, dafay bawoo ci anomalie chromosomique bu fœtus bi, lu bawoo ci hasard biologique, te du aju ci bàkkaaru jigéen ji — du coono yaram, du jaxaan, du naqar, du dara mu lekk.",
			},
			{
				type: 'heading',
				fr: 'Reconnaître les signes',
				wo: 'Xàmmee siin yi',
			},
			{
				type: 'list',
				itemsFr: [
					'Saignements vaginaux, parfois avec des caillots — le signe le plus fréquent',
					'Crampes ou douleurs dans le bas-ventre, semblables à des douleurs de règles mais parfois plus intenses',
					'Diminution ou disparition des symptômes de grossesse (nausées, tension des seins)',
					'Parfois, aucun symptôme : la perte est découverte lors d\'une échographie de routine (« fausse couche silencieuse »)',
					'Des saignements légers en début de grossesse ne signifient pas systématiquement une fausse couche : consulte pour être rassurée',
				],
				itemsWo: [
					'Deret ci vagin, léegi ak caillots — siin bi gëna bari',
					'Metit ci suuf biir, meneen ak metitu règles waaye léegi bu gëna tar',
					'Wàññi walla mucc siin gàtt yi (nausées, wéñ yu metti)',
					'Léegi, amul siin : ñuy gis tuuti bi ci échographie bu ñu jëfandikoo (« fausse couche bu néew »)',
					'Deret bu ndaw ci njëkk gàtt du firndeel fausse couche bu wóor : woolu ngir am kóolute',
				],
			},
			{
				type: 'heading',
				fr: 'Ce qui se passe médicalement',
				wo: 'Lu xew ci wàllu doktoor',
			},
			{
				type: 'text',
				fr: "Selon le stade de la grossesse et la situation, trois options médicales existent : la surveillance (attendre que le corps évacue naturellement le contenu de l'utérus, en quelques jours à quelques semaines), le traitement médicamenteux (des médicaments qui accélèrent l'évacuation), ou une intervention chirurgicale (aspiration ou curetage, en cas de saignement important ou d'évacuation incomplète). Aucune option n'est « meilleure » dans l'absolu : le choix dépend de ton état de santé, du terme de la grossesse et de tes préférences, à discuter avec ta gynécologue ou sage-femme.",
				wo: "Ci njeexitalu gàtt bi ak jamono, ñatti wàll doktoor am nañu : topptoo (xaar ba yaram bi génne boppam li nekk ci utérus bi, ci ay bés ba ay ayubés), garab (garab yuy gaawal génne bi), walla opération (aspiration walla curetage, su deret bi barewoon walla génne bi baaxutul lépp). Amul wàll bu gëna baax ci lépp : tànn bi day aju ci sa wér-gu-yaram, jamono gàtt bi ak sa mbëggeel, war a wax ko ak sa gynécologue walla sage-femme.",
			},
			{
				type: 'heading',
				fr: 'Récupération physique et émotionnelle',
				wo: 'Récupération ci yaram ak ci xol',
			},
			{
				type: 'text',
				fr: "Sur le plan physique, des saignements peuvent durer une à deux semaines, et les règles reviennent en général 4 à 6 semaines après. Sur le plan émotionnel, il n'existe pas de « bonne » façon de vivre une fausse couche : tristesse profonde, colère, culpabilité (souvent injustifiée), soulagement mêlé de peine — tout est possible, et le deuil peut prendre du temps, parfois plusieurs mois. Le partenaire aussi peut être touché et a le droit d'exprimer sa peine. Il n'y a pas de calendrier universel pour « aller mieux » : sois patiente avec toi-même.",
				wo: "Ci wàllu yaram, deret bi mën na sax benn ba ñaari ayubés, te weer yi dañuy dellusi li tollu 4 ba 6 ayubés ginnaaw. Ci wàllu xol, amul « yoon bu baax » ngir dund fausse couche : naqar bu xóot, mer, bàkkaar (lu bari du wóor), noflaay boole ak metit — lépp mën na am, te deuil bi mën na yagg, léegi ay weer. Sa àndandoo itam mën na laal te am na sañ-sañu wax metitam. Amul benn calendrier ngir « gën a baax » : muñal sa bopp.",
			},
			{
				type: 'heading',
				fr: 'Astuces pour traverser cette épreuve',
				wo: 'Ay digal ngir jaar ci nattu bii',
			},
			{
				type: 'list',
				itemsFr: [
					'Autorise-toi à ressentir ce que tu ressens, sans te juger ni te comparer à d\'autres',
					'Parle-en à ton partenaire, une amie de confiance, ou un groupe de soutien : le silence isole souvent plus qu\'il ne protège',
					'Prends le temps physique dont tu as besoin avant de reprendre le travail ou les activités habituelles',
					'Si tu envisages une nouvelle grossesse, sache qu\'une seule fausse couche n\'affecte généralement pas les chances futures et qu\'un délai d\'un cycle suffit souvent médicalement — mais attends d\'être prête émotionnellement, sans pression',
					'N\'hésite pas à consulter un psychologue si le deuil pèse trop lourd : ce n\'est pas réservé aux cas « graves »',
				],
				itemsWo: [
					'Man nga yëg li nga yëg, bu ñàkk atte sa bopp walla comparé sa bopp ak ku ci bok',
					'Wax ko sa àndandoo, xarit bu wóolu, walla groupe ndimbal : ne dara du barele mën na tax nga gëna soxor',
					'Jël jamono yaram bi soxla laata nga delluwaat ci liggéey walla ay défu bu nekk',
					'Su nga di xalaat ci am gàtt bu bees, xam ne benn fausse couche du feetal li ëpp sa chance yi ci kanam te benn cycle doy na ci wàllu doktoor — waaye xaar ba nga wóor ci sa xel, bu ñàkk pression',
					'Bul werante ci woolu psychologue su deuil bi diise lool : du rekk pour cas yu « soxor lool »',
				],
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Une fausse couche est presque toujours causée par quelque chose que la femme a fait ou n'a pas fait. »\n✅ Réalité : Dans plus de 80% des cas, la cause est une anomalie chromosomique aléatoire du fœtus, totalement indépendante du mode de vie de la mère.\n\n❌ Mythe : « Après une fausse couche, il faut attendre longtemps (plusieurs mois) avant de retenter une grossesse. »\n✅ Réalité : Médicalement, un seul cycle menstruel normal suffit souvent avant une nouvelle tentative — mais le plus important est d'être prête émotionnellement, à ton propre rythme.\n\n❌ Mythe : « Si tu as déjà fait une fausse couche, tu risques d'en refaire une. »\n✅ Réalité : La grande majorité des femmes ayant vécu une fausse couche ont ensuite une grossesse qui se déroule normalement.",
				wo: "❌ Fen : « Fausse couche dafay bawoo ci lu jigéen ji def walla defwul. »\n✅ Dëgg : Ci ëpp 80% ci sax yi, dafay bawoo ci anomalie chromosomique bu fœtus bi, buñ mënul jàppale ci dundu yaay ji.\n\n❌ Fen : « Ginnaaw fausse couche, war nga xaar lu yagg (ay weer) laata delluwaat ci am gàtt. »\n✅ Dëgg : Ci wàllu doktoor, benn cycle bu normal doy na ci li ëpp laata benn essai bu bees — waaye lu gëna am solo mooy wóor ci sa xel, ci sa rythme.\n\n❌ Fen : « Su defoon fausse couche bu njëkk, dangay am beneen bu ci topp. »\n✅ Dëgg : Lu bari ci jigéen ñi jaar ci fausse couche dañuy am gàtt gu ci topp buy jaar bu baax.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "En cas de saignement, ta gynécologue-obstétricienne ou ta sage-femme t'accompagne pour le suivi médical et pour discuter des options si besoin. Pour le soutien émotionnel, n'hésite pas à te tourner vers un psychologue, une association de soutien au deuil périnatal, ou tout simplement une personne de confiance qui saura t'écouter sans juger. Si tu envisages une nouvelle grossesse après plusieurs fausses couches (3 ou plus), une consultation spécialisée peut rechercher une cause sous-jacente. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver rapidement de l'aide.",
				wo: "Su amee deret, sa gynécologue-obstétricienne walla sa sage-femme dana la topp ci wàllu doktoor te wax ci wàll yi su soxla. Ngir ndimbal xel, bul werante ci jëm ci psychologue, association ndimbal deuil périnatal, walla ku la wóolu ku la déglu bu ñàkk atte. Su nga di xalaat ci am gàtt bu bees ginnaaw fausse couche yu bari (3 walla ëpp), consultation spécialisée mën na wut siin bu ci ëmb. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis gaaw ndimbal.",
			},
			{
				type: 'warning',
				fr: "En cas de saignement très abondant (plus d'une serviette par heure), de fièvre, de malaise, de vertiges, ou de douleur abdominale intense, une consultation rapide est nécessaire — n'attends pas.",
				wo: "Su amee deret bu bari lool (ëpp benn serviette ci waxtu), fievre, malaise, vertiges, walla metit abdominal bu tar, consultation bu gaaw war na am — bul yaakaar.",
			},
			{
				type: 'tip',
				fr: "Ton deuil est légitime, quel que soit le stade de la grossesse. Entoure-toi de personnes bienveillantes, et sache que demander de l'aide — médicale ou psychologique — est un acte de courage, pas de faiblesse.",
				wo: "Sa deuil bi am na sañ-sañ, du feetal jamono gàtt bi. Wërale sa bopp ak ñi la bëgg, te xam ne laaj ndimbal — médical walla psychologique — dafa fit, du néew-doole.",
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
		readTime: '14 min',
		author: 'Sage-femme Aminata Ndiaye',
		authorWo: 'Sage-femme Aminata Ndiaye',
		rating: 4.8,
		readers: 1786,
		featured: true,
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
				fr: 'Phase 1 — Les règles (jours 1 à 5 environ)',
				wo: 'Phase 1 — Règles yi (fan 1 ba 5 lu tollu)',
			},
			{
				type: 'text',
				fr: "Le premier jour des règles est le jour 1 du cycle. L'utérus évacue sa muqueuse : les hormones (œstrogènes et progestérone) sont au plus bas, ce qui explique la fatigue et le besoin de repos. Le flux normal représente l'équivalent de 2 à 6 cuillères à soupe sur toute la durée des règles ; des caillots petits et occasionnels sont fréquents.",
				wo: 'Bés bu jëkk bu règles yi mooy fan 1 bu cycle bi. Utérus bi dafay génne muqueuse-am : hormones yi (œstrogènes ak progestérone) ñu ngi ci suuf lool, loolu moo tax coono ak soxla noflaay. Deret ju normal mi ngi tollu ci 2 ba 6 kuddu ci mbooleem règles yi ; caillots yu ndaw te du faral, lu bare la.',
			},
			{
				type: 'heading',
				fr: 'Phase 2 — La phase folliculaire (jours 6 à 13 environ)',
				wo: 'Phase 2 — Phase folliculaire (fan 6 ba 13 lu tollu)',
			},
			{
				type: 'text',
				fr: "Les œstrogènes remontent : l'énergie, la concentration et l'humeur s'améliorent souvent. Dans les ovaires, plusieurs follicules mûrissent et l'un d'eux prendra la tête pour libérer un ovule. La muqueuse de l'utérus se reconstruit. C'est souvent la période où l'on se sent le mieux.",
				wo: 'Œstrogènes yi dañuy yéeg : doole, xel ak humeur dañuy gën. Ci ovaires yi, ay follicules dañuy màgg te benn ci ñoom mooy génne ovule. Muqueuse bu utérus bi dafay tabaxaat. Mooy waxtu wi nga gën a faral di yég jàmm.',
			},
			{
				type: 'heading',
				fr: "Phase 3 — L'ovulation (autour du jour 14)",
				wo: 'Phase 3 — Ovulation (ci wetu fan 14)',
			},
			{
				type: 'text',
				fr: "Un ovule est libéré et peut être fécondé pendant 12 à 24 heures ; comme les spermatozoïdes survivent jusqu'à 5 jours, la période fertile couvre environ 6 jours avant et pendant l'ovulation. Signes possibles : glaire transparente et filante comme du blanc d'œuf, légère douleur d'un côté du bas-ventre, libido plus élevée. Attention : le jour exact varie d'un cycle à l'autre, surtout si tes cycles sont irréguliers.",
				wo: 'Ovule dafay génn te mën nañu ko boole ak soqu ci diirub 12 ba 24 waxtu ; ndax spermatozoïdes yi mën nañu dund ba 5 fan, waxtu fertile bi dafa tollu ci 6 fan balaa ak ci diirub ovulation. Signes yi mën a am : glaire bu leer tey xëcc ni blanc d\'œuf, mettit wu ndaw ci benn wet ci suufu biir, libido bu gën a kawe. Moytul : bés bi dafay soppeeku ci cycle bu nekk, rawatina su sa cycles dul sax.',
			},
			{
				type: 'heading',
				fr: 'Phase 4 — La phase lutéale (jours 15 à 28 environ)',
				wo: 'Phase 4 — Phase lutéale (fan 15 ba 28 lu tollu)',
			},
			{
				type: 'text',
				fr: "La progestérone domine : elle prépare l'utérus à accueillir une éventuelle grossesse. Si l'ovule n'est pas fécondé, les hormones chutent en fin de phase — c'est là qu'apparaissent les signes prémenstruels (SPM) : seins sensibles, ballonnements, irritabilité, envies alimentaires, fatigue. Puis les règles reviennent et un nouveau cycle commence.",
				wo: 'Progestérone moo jiitu : dafay waajal utérus bi ngir gàtt bu mën a am. Su ovule bi amul boole, hormones yi dañuy wàcc ci jeexitalu phase bi — foofu la signes yu balaa règles (SPM) di feeñ : sein yu yëgël, biir buy foof, mer bu yomb, bëgg-bëgg lekk, coono. Ginnaaw loolu règles yi dellusi te cycle bu bees tàmbali.',
			},
			{
				type: 'tip',
				fr: "Chaque phase a ses forces : planifie les tâches exigeantes en phase folliculaire, accorde-toi du calme pendant les règles et la fin de phase lutéale. Le suivi du cycle dans SaxalWér t'indique automatiquement ta phase du moment.",
				wo: 'Phase bu nekk am na ay dooleem : waajal liggéey yu jafe ci phase folliculaire, te jox sa bopp jàmm ci diirub règles yi ak jeexitalu phase lutéale. Suivi du cycle ci SaxalWér dafay wone sa phase bu léegi ci saa si.',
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
				type: 'heading',
				fr: 'Astuces pour mieux vivre son cycle au quotidien',
				wo: 'Njariñ ngir gën a dund sa cycle bés bu nekk',
			},
			{
				type: 'list',
				itemsFr: [
					'Une bouillotte tiède sur le bas-ventre soulage souvent les crampes plus efficacement qu\'on ne le pense',
					'Le magnésium (banane, chocolat noir, oléagineux) peut réduire les crampes et l\'irritabilité prémenstruelle',
					'Marcher ou pratiquer un étirement doux pendant les règles aide à faire circuler le sang et réduit la douleur pour beaucoup de femmes',
					'Utilise une application ou un simple carnet pour noter tes dates : cela permet d\'anticiper et de repérer rapidement un vrai changement',
					'Si le flux est abondant, prévois toujours une protection de rechange et n\'hésite pas à alterner serviettes, tampons ou cup selon ce qui te convient',
				],
				itemsWo: [
					'Bouillotte bu tàng ci suufu biir dafay wàññi mettit bi, lu ëpp li ñu xalaat',
					'Magnésium (banaana, chocolat bu ñuul, oléagineux) mën na wàññi mettit ak mer bu balaa règles',
					'Dox walla tàggat-yaram bu woyof ci diirub règles yi dafay dimbali deret bi jaar te wàññi mettit ci ñu bari',
					'Jëfandikoo application walla carnet ngir bind say bés : loolu dafay dimbali xam bala ak gis ci gaaw su am soppite bu dëgg',
					'Su deret bi baree, waajal sa toujours benn protection bu ci des, te bul tiit jaxasoo serviette, tampon walla cup ci lu la gën a dëppóo',
				],
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Njuumte : dëgg walla fen ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Il ne faut pas se laver les cheveux ou prendre une douche fraîche pendant les règles. » ✅ Réalité : l'hygiène normale n'a aucun effet négatif sur les règles, bien au contraire, elle apporte du confort.\n\n❌ Mythe : « On ne peut pas tomber enceinte pendant les règles. » ✅ Réalité : c'est rare mais possible, surtout avec des cycles courts ou irréguliers, car les spermatozoïdes peuvent survivre plusieurs jours.\n\n❌ Mythe : « Des règles douloureuses, c'est normal et il faut juste les supporter. » ✅ Réalité : une douleur légère est fréquente, mais une douleur qui empêche de vivre normalement n'est jamais à « juste supporter » — elle mérite d'être examinée (endométriose, fibromes...).\n\n❌ Mythe : « Le cycle doit toujours durer exactement 28 jours. » ✅ Réalité : un cycle entre 21 et 35 jours est considéré comme normal ; ce qui compte surtout, c'est la régularité pour toi.",
				wo: "❌ Njuumte : « Waruloo raxas kawar walla sang ci ndox bu sedd ci diirub règles yi. » ✅ Dëgg : hygiène normal amul effet bu bon ci règles yi, loolu dafay indi confort.\n\n❌ Njuumte : « Mënuloo am gàtt ci diirub règles yi. » ✅ Dëgg : du bari waaye mën na am, rawatina su sa cycles yi gàtt walla dul sax, ndax spermatozoïdes yi mën nañu dund ay fan.\n\n❌ Njuumte : « Règles yu metti, normal la, war nga ko muñ rekk. » ✅ Dëgg : mettit bu woyof, siiw na, waaye mettit buy tere la dund bu baax warula « muñ rekk » — dafa war a saytu (endométriose, fibromes...).\n\n❌ Njuumte : « Cycle bi war na yàgg 28 fan rekk. » ✅ Dëgg : cycle bu tollu ci 21 ba 35 fan normal la ; li gëna am solo mooy régularité bu yaw.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Kañ nga wara dem ak kan nga wara laaj',
			},
			{
				type: 'text',
				fr: "Une sage-femme ou un médecin généraliste peut répondre à la plupart des questions sur le cycle. Un·e gynécologue est recommandé·e si les douleurs sont fortes, si les cycles sont très irréguliers, ou pour explorer des pathologies comme l'endométriose ou le SOPK. La carte des centres de santé de l'application t'aide à localiser une structure proche, et le répertoire médecins recense les professionnel·les par spécialité.",
				wo: "Sage-femme walla médecin généraliste mën na tontu li bari ci laaj ci cycle bi. Gynécologue lañu digal su mettit yi bari, su cycles yi dul sax lool, walla ngir saytu pathologies ni endométriose walla SOPK. Carte bu centres santé bu application bi dafay dimbali gis benn structure bu jege, te répertoire médecins bi dafa lim professionnels ci seen spécialité.",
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
		readTime: '13 min',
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
				type: 'heading',
				fr: 'Astuces pratiques le jour J',
				wo: 'Ay digal bés bi',
			},
			{
				type: 'list',
				itemsFr: [
					'Utilise le journal de l\'application pour montrer directement tes cycles et symptômes notés',
					'Viens accompagnée d\'une personne de confiance si cela te rassure — tu peux aussi demander à lui parler seule',
					'Écris tes 2-3 questions les plus importantes avant d\'entrer : le stress fait souvent tout oublier',
					'N\'attends pas la fin de la consultation pour aborder le sujet qui te gêne le plus : commence par lui',
					'Avant de partir, reformule ce que tu as compris (« Donc je dois... ») pour vérifier que tout est clair',
				],
				itemsWo: [
					'Jëfandikoo journal bu application bi ngir wone say cycles ak siin yi nga bind',
					'Ñëwal ak ku la wóolu su loolu lay dalal — mën nga itam laaj wax ak moom yaw rekk',
					'Bindal say 2-3 laaj yu gëna am solo balaa nga dugg : stress dafay faral fàttele lépp',
					'Bul xaar jeexitalu consultation bi ngir wax sujet bi la gëna jafe : tàmbalil ci moom',
					'Balaa nga dem, waxaat li nga dégg (« Kon damay war... ») ngir wóoral ne lépp leer na',
				],
			},
			{
				type: 'text',
				fr: "❌ Idée reçue : « Poser trop de questions au soignant, c'est mettre en doute sa compétence. »\n✅ Réalité : Les questions font partie d'une bonne consultation. Un soignant sérieux préfère une patiente qui comprend son traitement à une patiente qui repart avec des doutes.\n\n❌ Idée reçue : « Certains sujets (sexualité, violences, pertes) sont trop gênants pour être abordés en consultation. »\n✅ Réalité : Les soignants entendent ces sujets tous les jours. Ce sont souvent les informations les plus utiles au diagnostic — et elles restent confidentielles.",
				wo: "❌ Xalaat bu bawoo fen : « Laaj bu bari ci soignant, day tekki nga weddi xam-xamam. »\n✅ Dëgg : Laaj yi bokk nañu ci consultation bu baax. Soignant bu dëggu dafa gën a bëgg jigéen ju dégg garabam ci jigéen juy dem ak werante.\n\n❌ Xalaat bu bawoo fen : « Yenn sujets (jaxaan, violences, pertes) dañu jafe lool ngir wax leen ci consultation. »\n✅ Dëgg : Soignants yi dañuy dégg sujets yii bés bu nekk. Ñooy faral xibaar yi gëna jariñ diagnostic bi — te dañuy des sekk.",
			},
			{
				type: 'heading',
				fr: 'Où consulter selon ton besoin',
				wo: 'Fan nga war a woolu ci sa soxla',
			},
			{
				type: 'text',
				fr: "Pour un premier avis : sage-femme, poste ou centre de santé — accessibles, proches et moins chers. Pour un problème spécifique ou persistant : médecin généraliste, puis gynécologue si nécessaire. La carte des centres de santé et le répertoire de médecins de l'application t'aident à trouver la bonne structure. Et si une consultation s'est mal passée, cela ne doit pas te décourager : tu as le droit de changer de soignant.",
				wo: "Ngir xalaat bu njëkk : sage-femme, poste walla centre de santé — yomb, jege te gën a néew njëg. Ngir problème bu wóor walla buy dëkk : médecin généraliste, gannaaw gynécologue su soxla. Carte des centres de santé ak répertoire des médecins ci application bi dañuy dimbali gis structure bu baax. Te su consultation jaaree lu bon, warul la xàddi : am nga droit soppi soignant.",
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
		readTime: '15 min',
		author: 'Équipe SaxalWér — revu par une sage-femme',
		authorWo: 'Ekib SaxalWér — sage-femme moo ko seetlu',
		rating: 4.8,
		readers: 0,
		featured: true,
		tags: ['Douleurs', 'Règles', 'Bas-ventre', 'Consultation'],
		tagsWo: ['Metit', 'Weer', 'Biir', 'Konsultation'],
		content: [
			{ type: 'heading', fr: 'Une douleur n’est pas toujours « normale »', wo: 'Metit du dañu ci yemale' },
			{
				type: 'text',
				fr: "Des douleurs légères pendant les règles sont fréquentes. Mais une douleur intense, qui t’empêche d’aller à l’école ou au travail, qui revient en dehors des règles ou pendant les rapports, mérite l’avis d’une professionnelle de santé. Ce n’est pas « dans la tête » et ce n’est pas une fatalité.",
				wo: "Metit bu woyof ci weer dafa bare. Waaye metit bu metti, bu lay tere dem ekool walla liggéey, bu di dellusi ci biti weer walla ci jëkkër, war na am avis u jiganaaw wér-gi-yaram. Du « ci xel » te du yoon bu àndul ak saxal.",
			},
			{
				type: 'text',
				fr: "Les causes possibles sont nombreuses (règles douloureuses, infections, kystes, endométriose…). Seule une consultation permet d’en identifier l’origine. En attendant, repos, chaleur sur le bas-ventre et hydratation peuvent soulager.",
				wo: "Lu mën a indi metit bare na (weer wu metti, feebar, kist, endométriose…). Konsultation rekk mooy mën a xam lu ko waral. Ci diggante bi, noflaay, tàngoor ci suuf biir ak ndox mën nañu la dimbali.",
			},
			{
				type: 'heading',
				fr: 'Les causes les plus fréquentes',
				wo: 'Siin yi gëna bari',
			},
			{
				type: 'list',
				itemsFr: [
					'Dysménorrhée (règles douloureuses) : contractions utérines normales mais parfois intenses, souvent améliorées par anti-inflammatoires et chaleur',
					'Infections (IST, vaginose, infection urinaire) : douleur souvent associée à des pertes anormales, brûlures ou fièvre',
					'Kystes ovariens : peuvent être silencieux ou provoquer une douleur d’un côté, parfois brutale',
					'Endométriose : douleurs très intenses pendant les règles, pendant les rapports, ou en dehors du cycle',
					'Douleur pendant l’ovulation (« mittelschmerz ») : brève, d’un côté, autour du milieu du cycle — généralement bénigne',
					'Constipation ou troubles digestifs : peuvent mimer une douleur pelvienne et sont facilement confondus',
				],
				itemsWo: [
					'Dysménorrhée (weer wu metti) : contractions utérus yu normal waaye léegi yu tar, faral yombal ak anti-inflammatoires ak tàngoor',
					'Feebar (IST, vaginose, feebaru saw) : metit dafay faral ànd ak pertes yu bon, brûlure walla fievre',
					'Kystes ovaires : mën nañu nekk bu ñàkk feeñ walla jur metit ci benn wet, léegi bu gaaw',
					'Endométriose : metit yu tar lool ci diirub règles, ci diirub jaxaan, walla ci biti cycle bi',
					'Metit ci ovulation (« mittelschmerz ») : bu gàtt, ci benn wet, li tollu diggu cycle bi — li ëpp du dara',
					'Constipation walla jafe-jafe digestif : mën nañu niroo ak metit pelvienne te ñu leen confondre bu yomb',
				],
			},
			{
				type: 'heading',
				fr: 'Astuces pour soulager une douleur courante',
				wo: 'Ay digal ngir yombal metit bu siiw',
			},
			{
				type: 'list',
				itemsFr: [
					'Bouillotte chaude sur le bas-ventre ou le bas du dos',
					'Anti-inflammatoires simples (ibuprofène) pris tôt dès les premiers signes, plutôt que d’attendre que la douleur soit intense',
					'Activité physique douce (marche, étirements) : elle réduit souvent la douleur, contrairement à l’idée reçue de rester immobile',
					'Hydratation régulière et alimentation légère pendant les épisodes douloureux',
					'Tiens un journal de tes douleurs (dates, intensité, ce qui les déclenche) dans l’application : cela aide énormément au diagnostic',
				],
				itemsWo: [
					'Bouillotte bu tàng ci suuf biir walla ci suufu ginnaaw',
					'Anti-inflammatoires yu yomb (ibuprofène) jël leen gaaw ci siin yu njëkk yi, du xaar ba metit bi tar',
					'Jëf yaram bu woyof (dox, tallal) : dafay faral wàññi metit bi, safaan ak xalaat ne war nga taxaw bu ñàkk yëngu',
					'Naan ndox bu sax ak lekk bu woyof ci diirub jamono mettit yi',
					'Yorleen journal say mettit (bés, dooleem, li koy jur) ci application bi : dafay dimbali lool diagnostic bi',
				],
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Avoir mal pendant les règles, c’est le lot de toutes les femmes, il faut juste tenir. »\n✅ Réalité : Une gêne légère est courante, mais une douleur qui empêche de vivre normalement n’est pas à « supporter » — elle mérite un diagnostic, souvent celui d’une endométriose ou d’un autre trouble traitable.\n\n❌ Mythe : « Il vaut mieux rester allongée et ne pas bouger quand on a mal. »\n✅ Réalité : Une activité physique douce améliore souvent la circulation et réduit la douleur, contrairement au repos strict.\n\n❌ Mythe : « Une douleur pendant les rapports, c’est psychologique. »\n✅ Réalité : La douleur pendant les rapports a le plus souvent une cause physique identifiable (endométriose, infection, sécheresse vaginale) qui se traite.",
				wo: "❌ Fen : « Metti ci règles, mooy dundu jigéen yépp, war nga muñ rekk. »\n✅ Dëgg : Jafe-jafe bu néew dafa bari, waaye metit buy tere dund bu baax warul ñu ko « muñ » — yelloo na diagnostic, lu bari endométriose walla beneen jafe-jafe buñ mëna faj.\n\n❌ Fen : « Gën na tëdd te bul yëngu su metee. »\n✅ Dëgg : Jëf yaram bu woyof dafay faral baaxal circulation te wàññi metit, safaan ak noflaay bu tar.\n\n❌ Fen : « Metit ci diirub jaxaan, lu xel la. »\n✅ Dëgg : Metit ci diirub jaxaan dafay faral am ab siin ci yaram bu ñu mëna xam (endométriose, feebar, wow vagin) te dañu koy faj.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Une sage-femme ou un médecin généraliste peut faire un premier bilan et t’orienter si besoin vers un(e) gynécologue, en particulier si les douleurs sont intenses, cycliques et résistantes aux antalgiques simples. Utilise la carte des centres de santé et le répertoire de médecins de l’application pour trouver une consultation près de chez toi. N’accepte jamais qu’on minimise une douleur qui affecte réellement ta vie quotidienne.",
				wo: "Sage-femme walla médecin généraliste mën na def bilan bu njëkk te yóbbu la su soxla ci gynécologue, rawatina su mettit yi tar, di delluwaat ak cycle bi te garab yu yomb mënuñu leen dakkal. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër. Bul nangu mukk ñu wàññi solo metit buy laal say dund gu bés bu nekk.",
			},
			{
				type: 'warning',
				fr: "Consulte rapidement en cas de douleur brutale et intense, de fièvre associée, de malaise, ou de douleur qui ne cède pas malgré le repos et les antalgiques : cela peut signaler une urgence (kyste qui se complique, grossesse extra-utérine, infection).",
				wo: "Woolu bu gaaw su metit bi tar te gaaw a ñëw, ànd ak fievre, malaise, walla metit buñ jóggewul doonte noflaay ak antalgiques : mën na wone urgence (kyste buy soxor, gàtt bu biti utérus, feebar).",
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
			"Les pertes changent au fil du cycle. Apprends à distinguer ce qui est habituel des signes d'une possible infection.",
		descriptionWo:
			"Setu jigéen dafay soppiku ci weer bi. Jàngal ràññee lu baax ak firnde u feebar bu mën am.",
		stage: 'young',
		audio: false,
		readTime: '13 min',
		author: 'Équipe SaxalWér — revu par une sage-femme',
		authorWo: 'Ekib SaxalWér — sage-femme moo ko seetlu',
		rating: 4.7,
		readers: 0,
		featured: true,
		tags: ['Pertes', 'Hygiène intime', 'Infections', 'Cycle'],
		tagsWo: ['Set', 'Setal yaram', 'Feebar', 'Weer'],
		content: [
			{ type: 'heading', fr: 'Des pertes, c\'est sain', wo: 'Set, dafa wér' },
			{
				type: 'text',
				fr: "Le vagin se nettoie naturellement : des pertes claires ou blanchâtres, sans forte odeur, sont normales et varient pendant le cycle. Plus abondantes et filantes autour de l'ovulation, plus épaisses avant les règles — ces variations témoignent d'un bon équilibre hormonal. Elles protègent ta santé intime en évacuant cellules mortes et micro-organismes, et maintiennent un pH protecteur. Il n'y a donc rien à « nettoyer » à l'intérieur : le vagin fait ce travail lui-même.",
				wo: "Vagin dafay setal boppam : set bu leer walla bu weex, bu amul xeeñ bu metti, dafa baax te dafay soppiku ci weer bi. Gën a bari ci waxtu ovulation, gën a wow balaa règles — coppite yii dañuy wone équilibre hormonal bu baax. Dañuy aar sa wér-gi-yaram intime ci génne cellules yu dee ak micro-organismes, te sàmm pH biy aar. Amul dara lu war a « setal » ci biir : vagin bi dafay def liggéey boobu boppam.",
			},
			{
				type: 'heading',
				fr: 'Bien prendre soin de son hygiène intime',
				wo: 'Toppatoo bu baax sa setal intime',
			},
			{
				type: 'list',
				itemsFr: [
					'Lave la vulve (extérieur) à l\'eau claire ou avec un savon doux au pH neutre, une fois par jour suffit',
					'N\'utilise jamais de douche vaginale (interne) : elle détruit la flore protectrice et augmente le risque d\'infection',
					'Évite les produits parfumés, lingettes intimes et déodorants intimes qui irritent souvent plus qu\'ils ne protègent',
					'Préfère les sous-vêtements en coton, respirants, et change-les tous les jours',
					'Essuie-toi d\'avant en arrière aux toilettes pour éviter de transporter des bactéries',
					'Change ta protection périodique régulièrement pendant les règles',
				],
				itemsWo: [
					'Raxas vulve bi (biti) ak ndox mu set walla saabu bu neex ci pH neutre, benn yoon ci bés doy na',
					'Bul jëfandikoo mukk douche vaginale (biir) : dafay yàq flore biy aar te yokk risque infection',
					'Moytul produits yu am xeeñ, lingettes intimes ak déodorants intimes yuy faral irriter lu ëpp lu ñuy aar',
					'Tànnal sous-vêtements coton, yuy noyyi, te soppi leen bés bu nekk',
					'Fomp kanam jëm ginnaaw ci wanag ngir moytu yóbbu bactéries',
					'Coppite sa protection bu sax ci diirub règles yi',
				],
			},
			{
				type: 'text',
				fr: "Consulte si les pertes changent nettement : odeur forte (notamment odeur de poisson), couleur jaune, verte ou grisâtre, démangeaisons, brûlures ou douleurs. Ce sont des signes possibles d'infection, qui se soigne bien quand on consulte tôt.",
				wo: "Konsulte su set bi soppikoo bu baax : xeeñ bu metti (rawatina xetu jën), melo mu mboq, wert walla gris, xasaw, lakk walla metit. Firnde u feebar lañu, bu ñu ko faj bu baax su nga konsulte ci njëkk.",
			},
			{
				type: 'heading',
				fr: 'Idées reçues : mythe ou réalité ?',
				wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Une femme propre n'a pas de pertes ou en a très peu. »\n✅ Réalité : Les pertes sont un signe de bonne santé hormonale, pas de manque d'hygiène. Leur absence totale serait plutôt surprenante.\n\n❌ Mythe : « Se laver plusieurs fois par jour, y compris à l'intérieur, est plus hygiénique. »\n✅ Réalité : Un lavage externe une fois par jour suffit. Se laver trop souvent, surtout à l'intérieur, détruit la flore protectrice et favorise les infections.\n\n❌ Mythe : « Les produits parfumés intimes protègent mieux contre les odeurs et infections. »\n✅ Réalité : Ils irritent souvent la zone et perturbent l'équilibre naturel, ce qui peut au contraire favoriser les infections et les mauvaises odeurs.",
				wo: "❌ Fen : « Jigéen ju set amul set walla am na lu néew. »\n✅ Dëgg : Set, ab siin la bu wér-gu-yaram hormonal bu baax, du ñàkk propre. Seen ñàkk lépp moo doon lu jaaxal.\n\n❌ Fen : « Raxas bari ci bés, boole ci biir, mooy gën propre. »\n✅ Dëgg : Raxas biti benn yoon ci bés doy na. Raxas bari lool, rawatina ci biir, dafay yàq flore biy aar te yombal infections.\n\n❌ Fen : « Produits parfumés intimes ñoo gën a aar ci xeeñ ak feebar. »\n✅ Dëgg : Dañuy faral irriter bérab bi te jaxase équilibre naturel bi, loolu mën na yombal infections ak xeeñ yu bon.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Une sage-femme, un médecin généraliste ou un(e) gynécologue peut examiner rapidement des pertes inhabituelles et proposer un traitement adapté. N'hésite jamais à consulter par pudeur : c'est l'un des motifs les plus courants en gynécologie. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
				wo: "Sage-femme, médecin généraliste walla gynécologue mën na seetu gaaw set yu bon te digal garab bu jub. Bul werante mukk woolu ndax kersa : benn la ci siin yi gëna bari ci gynécologie. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
			},
			{
				type: 'tip',
				fr: "Évite les douches vaginales et les savons agressifs : le vagin sait très bien se nettoyer seul. Ta seule mission est de préserver son équilibre, pas de le remplacer.",
				wo: "Bañal duuj vagin ak savon yu metti : vagin bi xam na bu baax nàn muy setal boppam. Sa liggéey rekk mooy sàmm équilibre bi, du ko wuutu.",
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
			"Consentement, confort et protection : les bases d’une sexualité vécue sereinement et en bonne santé.",
		descriptionWo:
			"Ndigal, neexal ak aar : pexe yu mag ci séy bu jàmm ak wér-gi-yaram.",
		stage: 'young',
		audio: false,
		readTime: '15 min',
		author: 'Équipe SaxalWér — revu par une professionnelle de santé',
		authorWo: 'Ekib SaxalWér — jiganaaw wér-gi-yaram moo ko seetlu',
		rating: 4.8,
		readers: 0,
		featured: true,
		tags: ['Sexualité', 'Consentement', 'Protection', 'IST'],
		tagsWo: ['Séy', 'Ndigal', 'Aar', 'IST'],
		content: [
			{ type: 'heading', fr: 'Le consentement d’abord', wo: 'Ndigal ci njëkk' },
			{
				type: 'text',
				fr: "Une relation se vit librement, sans contrainte ni pression. Tu as le droit de dire non à tout moment. Le consentement se donne, se retire, et se respecte des deux côtés.",
				wo: "Séy dafa wara am ci coobareek bopp, amul forse walla pexpe. Am nga sañ-sañu wax déedéet ci saa su nekk. Ndigal dañu koy jox, dañu koy delloo, te dañu koy faaydaal ñaari wëtt yi.",
			},
			{
				type: 'text',
				fr: "La douleur pendant les rapports n’est pas normale : sécheresse, infection ou autre cause peuvent l’expliquer, et une professionnelle peut aider. Le préservatif reste le seul moyen de se protéger à la fois d’une grossesse non désirée et des IST.",
				wo: "Metit ci jëkkër dafa baaxul : wow, feebar walla leneen mën koo waral, te jiganaaw mën na dimbali. Préservatif mooy rekk doole bu lay aar ci ëmb bu nga bëggul ak IST yi.",
			},
			{
				type: 'heading',
				fr: 'Communication et plaisir partagé',
				wo: 'Waxtaan ak neex bu ñu bokk',
			},
			{
				type: 'text',
				fr: "Une sexualité épanouie repose sur la communication : exprimer ce qui plaît, ce qui gêne, et écouter l'autre sans jugement. Il n'y a pas de « norme » à atteindre — chaque personne et chaque couple a son propre rythme et ses propres préférences. Prendre le temps des préliminaires, oser parler de ses envies et de ses limites, et accepter qu'un désir puisse varier d'un jour à l'autre (fatigue, stress, hormones) fait partie d'une vie intime saine.",
				wo: "Séy bu neex dafa tegu ci waxtaan : wax li neex, li jafe, te déglu keneen ki bu ñàkk atte. Amul « norme » bu war a àgg — nit ku nekk ak sëy gu nekk am na seen rythme ak seen mbëggeel. Jël jamono préliminaires, ñeme wax say bëgg-bëgg ak say limite, ak nangu ne bëgg-bëgg mën na wuute bés ci bés (sonn, stress, hormones) bokk na ci dund gu intime bu wér.",
			},
			{
				type: 'heading',
				fr: 'Astuces pour une vie intime sereine',
				wo: 'Ay digal ngir dund gu intime bu jàmm',
			},
			{
				type: 'list',
				itemsFr: [
					'Parle de contraception et de protection contre les IST avant le premier rapport avec un(e) nouveau/nouvelle partenaire',
					'Utilise un lubrifiant à base d\'eau si tu ressens une gêne liée à la sécheresse : c\'est simple et efficace',
					'Fais-toi dépister régulièrement, surtout en cas de changement de partenaire',
					'N\'hésite jamais à dire stop, même en plein rapport, si quelque chose ne te convient pas',
					'Si le désir baisse durablement ou que la sexualité devient source de mal-être, il existe des professionnels (sexologues) formés pour en parler sans tabou',
				],
				itemsWo: [
					'Wax contraception ak aar ci IST balaa jaxaan bu njëkk ak àndandoo bu bees',
					'Jëfandikoo lubrifiant bu ndox su nga yëgee jafe-jafe aju ci noyy : dafa yomb te am solo',
					'Seet sa bopp bu sax, rawatina su nga soppee àndandoo',
					'Bul werante mukk wax stop, doonte ci diggu jaxaan, su lu ñàkk la yeggi',
					'Su bëgg-bëgg wàccee bu yàgg walla séy di doon siin njàqare, professionnels am nañu (sexologues) yu jàng waxtaan bu ñàkk kersa',
				],
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Dans un couple stable ou marié, le consentement est automatique. »\n✅ Réalité : Le consentement se donne à chaque fois, quelle que soit la durée ou le statut de la relation. Le respect du refus fait partie du respect du partenaire.\n\n❌ Mythe : « Le plaisir féminin est secondaire, l'essentiel est la pénétration. »\n✅ Réalité : Le plaisir se construit à deux, et les préliminaires ainsi que la communication y jouent un rôle central pour les deux partenaires.\n\n❌ Mythe : « Parler de ses envies ou de ses limites gâche le moment. »\n✅ Réalité : La communication renforce la confiance et le plaisir partagé — le silence, lui, mène souvent à la frustration ou à l'inconfort.",
				wo: "❌ Fen : « Ci sëy bu sax walla bu takk, ndigal automatique la. »\n✅ Dëgg : Ndigal, saa su ne lañu koy joxe, du feetal jamono walla statut relation bi. Weg déet bokk na ci weg sa àndandoo.\n\n❌ Fen : « Neex jigéen, du lu am solo, lu am solo mooy pénétration. »\n✅ Dëgg : Neex dafay sos ci ñaar, te préliminaires ak waxtaan am nañu wàll bu am solo ngir ñaar ñi.\n\n❌ Fen : « Wax say bëgg-bëgg walla say limite dafay yàq waxtu wi. »\n✅ Dëgg : Waxtaan dafay dooleel kóolute ak neex bu ñu bokk — teey, moom, dafay faral yóbbu ci njàqare walla jafe-jafe.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Pour toute question sur la contraception, les IST ou une douleur pendant les rapports, une sage-femme, un médecin généraliste ou un(e) gynécologue peut t'aider. Pour des difficultés plus spécifiques (désir, plaisir, vaginisme), un(e) sexologue ou une conseillère conjugale est formé(e) pour en discuter sans tabou. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver la bonne personne près de chez toi.",
				wo: "Ngir laaj yu ci aju contraception, IST walla metit ci jaxaan, sage-femme, médecin généraliste walla gynécologue mën na la dimbali. Ngir jafe-jafe yu gëna wóor (bëgg-bëgg, neex, vaginisme), sexologue walla conseillère conjugale dañu leen jàng ngir waxtaane bu ñàkk kersa. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis moroom bu jub jege sa kër.",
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
		title: 'Santé du col de l’utérus et dépistage',
		titleWo: 'Wér-gi-yaram bopp matrice ak saytu',
		description:
			"Le cancer du col se prévient et se dépiste. Comprendre le rôle du HPV, du vaccin et du frottis pour se protéger tôt.",
		descriptionWo:
			"Cancer bopp matrice mën nañu ko fagaru te saytu ko. Xam HPV, vaksen ak frottis ngir aar sa bopp ci njëkk.",
		stage: 'mature',
		audio: false,
		readTime: '15 min',
		author: 'Équipe SaxalWér — revu par une gynécologue',
		authorWo: 'Ekib SaxalWér — gynécologue moo ko seetlu',
		rating: 4.9,
		readers: 0,
		featured: true,
		tags: ['Col', 'Dépistage', 'HPV', 'Prévention'],
		tagsWo: ['Bopp matrice', 'Saytu', 'HPV', 'Aar'],
		content: [
			{ type: 'heading', fr: 'Un cancer qu’on peut prévenir', wo: 'Cancer bu ñu mën a fagaru' },
			{
				type: 'text',
				fr: "Le cancer du col de l’utérus est l’un des plus fréquents chez la femme, mais aussi l’un des plus évitables. Il est lié à un virus courant, le HPV, qui se transmet par contact intime.",
				wo: "Cancer bopp matrice mooy benn ci yi gën a bare ci jigéen, waaye it benn ci yi gën a yomb a moytu. Dafa jëm ak virus bu bare, HPV, biy wàllu ci laqu intime.",
			},
			{
				type: 'text',
				fr: "Deux gestes protègent : le vaccin contre le HPV (recommandé chez les jeunes filles) et le dépistage régulier (frottis ou test HPV) à partir de l’âge conseillé par une professionnelle. Détecté tôt, il se soigne très bien.",
				wo: "Ñaari mbir ñoo lay aar : vaksen HPV (ñu koy digal ci janq yi) ak saytu bu sax (frottis walla test HPV) li dale ci àtte bu jiganaaw digal. Su ñu ko gis ci njëkk, dañu koy faj bu baax lool.",
			},
			{
				type: 'heading',
				fr: 'À quelle fréquence se faire dépister',
				wo: 'Ñaata yoon nga war a def saytu',
			},
			{
				type: 'list',
				itemsFr: [
					'Dès 25 ans (ou dès le début de la vie sexuelle selon les recommandations locales) : premier frottis ou test HPV',
					'Frottis cervico-vaginal : recommandé tous les 3 ans en l\'absence d\'anomalie',
					'Test HPV : recherche directe du virus, plus sensible, recommandé tous les 5 ans à partir de 30 ans dans de nombreux protocoles',
					'IVA (Inspection Visuelle à l\'Acide acétique) : alternative simple et largement disponible en Afrique de l\'Ouest, avec résultat immédiat',
					'Le dépistage continue même après la ménopause et même en l\'absence de rapports récents, selon l\'âge et les antécédents',
				],
				itemsWo: [
					'Li dale 25 at (walla li dale njëkk jaxaan bu dale ci recommandations locales) : frottis bu njëkk walla test HPV',
					'Frottis cervico-vaginal : dañu ko digal tous les 3 at su amul anomalie',
					'Test HPV : wut virus bi directement, gën a sensible, dañu ko digal tous les 5 at li dale 30 at ci protocoles yu bari',
					'IVA (Inspection Visuelle Acide acétique) : alternative bu yomb te bu am ci Afrik sowu jant, ak résultat ci saa si',
					'Saytu bi dafay wéy doonte ginnaaw ménopause te doonte amoo jaxaan bu bees, ci at ak antécédents',
				],
			},
			{
				type: 'heading',
				fr: 'Astuces pour ne pas repousser son dépistage',
				wo: 'Ay digal ngir bañ yeexal sa saytu',
			},
			{
				type: 'list',
				itemsFr: [
					'Note la date de ton dernier frottis dans l\'application et programme un rappel pour le prochain',
					'Profite des campagnes de dépistage gratuit (Octobre Rose, journées de la femme) organisées régulièrement',
					'Si l\'examen te met mal à l\'aise, sache qu\'il dure quelques minutes seulement et qu\'il peut être fait par une femme si tu le demandes',
					'Vaccine tes filles contre le HPV dès que possible (9-14 ans idéalement) : c\'est le geste préventif le plus efficace',
					'Le vaccin reste utile jusqu\'à 26 ans même en cas de vie sexuelle déjà active',
				],
				itemsWo: [
					'Bindal bésu sa frottis bu mujj ci application bi te defal rappel ngir bu ci topp',
					'Jëfandikoo campagnes saytu gratuit (Octobre Rose, bésu jigéen) yu ñu organiser bu sax',
					'Su seetukaay bi soraale la, xam ne ay minutes rekk la te mën na ko def jigéen su nga ko laaj',
					'Vaccine say doom jigéen ci HPV bu mënee (9-14 at li gëna baax) : mooy jëf préventif bi gëna am solo',
					'Vaccin bi jariñu na ba 26 at doonte am nga jaxaan bu bees',
				],
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Sans symptôme, pas besoin de dépistage. »\n✅ Réalité : Le HPV et les lésions précancéreuses sont silencieux pendant des années. Le dépistage régulier est le seul moyen de les détecter avant qu'ils n'évoluent.\n\n❌ Mythe : « Après la ménopause ou sans activité sexuelle récente, le dépistage n'est plus utile. »\n✅ Réalité : Le dépistage reste recommandé selon l'âge et les antécédents, indépendamment de l'activité sexuelle récente.\n\n❌ Mythe : « Le vaccin HPV n'est utile qu'avant le premier rapport. »\n✅ Réalité : Il reste bénéfique jusqu'à 26 ans, même en cas de vie sexuelle active, car il protège contre des types de HPV qu'on n'a pas forcément déjà rencontrés.",
				wo: "❌ Fen : « Bu amul symptôme, soxlawoo dépistage. »\n✅ Dëgg : HPV ak lésions précancéreuses dañuy nëbb ay at. Dépistage bu sax mooy genn yoon wu leen mëna gis balaa ñu soppiku.\n\n❌ Fen : « Ginnaaw ménopause walla bu amoo jaxaan bu bees, dépistage amatul solo. »\n✅ Dëgg : Dépistage dafay des lu ñu digal ci at ak antécédents, du aju ci jaxaan bu bees.\n\n❌ Fen : « Vaccin HPV jariñu na rekk balaa jaxaan bu njëkk. »\n✅ Dëgg : Jariñu na ba 26 at, doonte am nga jaxaan bu bees, ndax dafay aar ci types HPV yu ñu masuloo am.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Le frottis et l'IVA sont réalisables en centre de santé, en maternité ou chez un(e) gynécologue. La vaccination HPV est disponible dans les centres de santé et lors des campagnes scolaires. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver la structure la plus proche.",
				wo: "Frottis ak IVA mën nañu leen def ci centre de santé, maternité walla gynécologue. Vaccination HPV am na ci centres de santé ak campagnes scolaires. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis structure bi gëna jege.",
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
		readTime: '14 min',
		author: 'Équipe SaxalWér — revu par une sage-femme',
		authorWo: 'Ekib SaxalWér — sage-femme moo ko seetlu',
		rating: 4.7,
		readers: 0,
		featured: true,
		tags: ['Vulve', 'Hygiène intime', 'Corps', 'Bien-être'],
		tagsWo: ['Vulve', 'Setal yaram', 'Yaram', 'Jàmm'],
		content: [
			{ type: 'heading', fr: 'Connaître son anatomie, sans tabou', wo: 'Xam sa anatomie, bu ñàkk tabou' },
			{
				type: 'text',
				fr: "La vulve désigne l'ensemble des organes génitaux externes de la femme (grandes et petites lèvres, clitoris, entrée du vagin) — le vagin, lui, est le canal interne. Beaucoup de femmes n'ont jamais vraiment observé leur vulve ou ne connaissent pas les noms de ses différentes parties, souvent par manque d'éducation sur le sujet. Se familiariser avec son propre corps — par exemple à l'aide d'un miroir — aide à repérer plus facilement un changement inhabituel, et fait aussi partie d'une relation saine avec soi-même.",
				wo: "Vulve mooy mbooleem organes génitaux externes bu jigéen (lèvres yu mag ak yu ndaw, clitoris, buntu vagin) — vagin moom mooy canal interne bi. Jigéen yu bari musuñu mëna seet seen vulve walla xamuñu turu wàll yi ko yor, lu bari ndax ñàkk njàngale ci sujet bi. Xamante sa yaram — misaal ci jëfandikoo miroir — dafay dimbali gis bu yomb coppite bu bees, te bokk na itam ci relation bu wér ak sa bopp.",
			},
			{ type: 'heading', fr: 'La douceur avant tout', wo: 'Woyof ci lu jëkk' },
			{
				type: 'text',
				fr: "La vulve a un équilibre naturel qui la protège. Pour en prendre soin, l'eau et un nettoyage externe doux suffisent : pas de douche vaginale interne, pas de savon parfumé ou agressif, qui déséquilibrent et favorisent les infections.",
				wo: "Vulve am na ndaje bu am ci boppam biy ko aar. Ngir toppatoo ko, ndox ak setal bu woyof ci biti doy na : bañ duuj ci biir, bañ savon bu xeeñ walla bu metti, yiy yàq ndaje bi te indi feebar.",
			},
			{
				type: 'heading',
				fr: 'La diversité, c\'est la norme',
				wo: 'Wuute, mooy norme bi',
			},
			{
				type: 'text',
				fr: "Il n'existe pas de « vulve type » : la taille et la forme des lèvres, leur couleur, leur symétrie varient énormément d'une femme à l'autre, tout comme les visages sont tous différents. Ces différences sont normales et n'ont aucun lien avec la santé ou l'attractivité. Les comparaisons issues des réseaux sociaux ou de contenus pour adultes donnent souvent une image irréaliste et peuvent créer une gêne inutile.",
				wo: "Amul « vulve type ». Taille ak forme lèvres yi, seen melo, seen symétrie dañuy wuute lool ci jigéen ak jigéen, ni kanam yépp di wuute. Wuute yii normal lañu te amuñu lien ak wér-gu-yaram walla rafet. Comparaisons yu jóge ci réseaux sociaux walla contenus adultes dañuy faral jox image bu dul dëgg te mën na jur jafe-jafe bu ñàkk njariñ.",
			},
			{
				type: 'heading',
				fr: 'Astuces pour une hygiène intime saine',
				wo: 'Ay digal ngir setal intime bu wér',
			},
			{
				type: 'list',
				itemsFr: [
					'Un lavage externe à l\'eau claire une fois par jour est amplement suffisant',
					'Choisis un savon doux au pH neutre si tu en utilises un, et évite les produits parfumés',
					'Ne rase ni n\'épile pas de façon systématique : chacune fait le choix qui lui convient, sans pression',
					'Porte des sous-vêtements en coton, respirants, et évite les vêtements trop serrés en permanence',
					'Sèche-toi bien après la toilette ou la baignade pour éviter l\'humidité prolongée',
				],
				itemsWo: [
					'Raxas biti ak ndox mu set benn yoon ci bés doy na',
					'Tànnal saabu bu neex ci pH neutre su nga koy jëfandikoo, moytul produits yu am xeeñ',
					'Bul war a wagn walla epiler saa su ne : ku ne dana tànn li ko yeggi, bu ñàkk pression',
					'Sol sous-vêtements coton, yuy noyyi, moytul yére yu wex lu sax',
					'Wuutal bu baax ginnaaw raxas walla féey ngir moytu tooy buy yàgg',
				],
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Il existe une forme « normale » de vulve, et les autres formes sont anormales. »\n✅ Réalité : La diversité des formes et tailles est la norme biologique. Aucune forme n'est plus « normale » qu'une autre.\n\n❌ Mythe : « Se raser ou s'épiler est plus hygiénique. »\n✅ Réalité : Les poils pubiens ont un rôle protecteur (barrière contre les frottements et micro-organismes). L'épilation est un choix esthétique personnel, pas une nécessité d'hygiène.\n\n❌ Mythe : « Une bonne odeur intime, c'est l'absence totale d'odeur. »\n✅ Réalité : Une légère odeur naturelle est normale et varie selon le cycle. Une odeur forte et inhabituelle (poisson, etc.) est en revanche un signe à surveiller.",
				wo: "❌ Fen : « Am na forme « normal » bu vulve, yeneen forme yi normal-uñu. »\n✅ Dëgg : Wuute forme ak taille mooy norme biologique. Amul forme bu gëna « normal » ci beneen.\n\n❌ Fen : « Wagn walla epiler mooy gën propre. »\n✅ Dëgg : Bawoo yi am nañu wàll biy aar (barrière ci frottements ak micro-organismes). Epilation ab tànn esthétique bu bopp la, du soxla hygiène.\n\n❌ Fen : « Xet bu baax intime, mooy ñàkk xet lépp. »\n✅ Dëgg : Xet bu woyof bu naturel normal la te dafay soppiku ci cycle bi. Xet bu tar te bu dul siiw (jën, ak yeneen) moom mooy siin bu war a topptoo.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Une sage-femme, un médecin généraliste ou un(e) gynécologue peut examiner toute gêne, rougeur ou changement qui t'inquiète, sans jugement — ce sont des consultations très courantes. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
				wo: "Sage-femme, médecin généraliste walla gynécologue mën na seetu jafe-jafe, xonq walla coppite buy la tiitleel, bu ñàkk atte — ay consultations yu bari lañu. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
			},
			{
				type: 'tip',
				fr: "Consulte en cas de rougeurs, démangeaisons persistantes, gonflement ou douleur. Ce sont des signes courants et qui se soignent — il n'y a aucune honte à en parler à une professionnelle.",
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
		readTime: '14 min',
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
				fr: "Consulte en urgence en cas de : douleur abdominale brutale et intense, saignement abondant qui ne s’arrête pas, fièvre élevée avec douleurs du bas-ventre, malaise ou perte de connaissance, ou douleur intense en étant peut-être enceinte.",
				wo: "Konsulte ci aajo su amee : metit bu biir bu jaadu te metti, deret bu bare bu taxawul, tàngoor bu kawe ak metit suuf biir, mer-mer walla ngëlén, walla metit bu metti su mën nga di ëmb.",
			},
			{
				type: 'heading',
				fr: 'Les situations qui nécessitent une prise en charge immédiate',
				wo: 'Jataay yu laaj topptoo ci saa si',
			},
			{
				type: 'list',
				itemsFr: [
					'Grossesse extra-utérine : douleur brutale d\'un côté du bas-ventre, souvent avec des saignements, chez une femme qui pourrait être enceinte — urgence vitale',
					'Torsion d\'un kyste ovarien : douleur intense et soudaine d\'un côté, parfois avec nausées et vomissements',
					'Hémorragie abondante (règles ou post-partum) : au-delà d\'une protection trempée par heure, ou avec vertiges et faiblesse',
					'Infection pelvienne sévère (salpingite) : fièvre, douleurs pelviennes intenses, parfois pertes malodorantes',
					'Complication de fausse couche ou d\'avortement : saignement abondant, fièvre, douleur intense',
					'Pré-éclampsie (en cours de grossesse) : maux de tête violents, troubles de la vue, gonflement soudain, douleur en haut du ventre',
				],
				itemsWo: [
					'Gàtt bu biti utérus : metit bu jaadu ci benn wet suuf biir, faral ak deret, ci jigéen ju mën a nekk ëmb — urgence vital la',
					'Torsion kyste ovarien : metit bu tar te bu jaadu ci benn wet, léegi ak nausées ak waccu',
					'Hémorragie bu bari (règles walla ginnaaw wàll) : ëpp benn protection buy fees ci waxtu, walla ak vertiges ak néew doole',
					'Infection pelvienne bu tar (salpingite) : tàngoor, metit pelvienne yu tar, léegi pertes yu bon',
					'Complication fausse couche walla avortement : deret bu bari, tàngoor, metit bu tar',
					'Pré-éclampsie (ci diirub gàtt) : metitu bopp bu tar, jafe-jafe gis, newet bu gaaw, metit ci kaw biir',
				],
			},
			{
				type: 'heading',
				fr: 'Astuces pour être prête en cas d\'urgence',
				wo: 'Ay digal ngir waajal su amee aajo',
			},
			{
				type: 'list',
				itemsFr: [
					'Garde en tête ou dans ton téléphone les numéros d\'urgence et l\'adresse du centre de santé le plus proche',
					'Si tu es enceinte ou pourrais l\'être, informe rapidement la personne qui t\'accompagne aux urgences',
					'N\'hésite jamais à demander qu\'on t\'examine rapidement en expliquant clairement l\'intensité de la douleur',
					'Fais-toi accompagner si possible : une personne de confiance peut t\'aider à décrire les symptômes et à prendre des décisions',
					'En cas de doute sur la gravité, mieux vaut consulter et être rassurée que d\'attendre',
				],
				itemsWo: [
					'Denc ci sa xel walla sa téléphone limero aajo yi ak adresse centre de santé bi gëna jege',
					'Su nga ëmb walla mën nga nekk, xamal gaaw ku lay ànd ci urgence yi',
					'Bul werante mukk laaj ñu la seetu gaaw, leeral bu jub dooleu metit bi',
					'Ñëwal ak ku la wóolu su mënee : mën na la dimbali wax symptômes yi ak jël dogal',
					'Su amee werante ci gravité bi, gën na woolu te am kóolute ci xaar',
				],
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Une douleur, même forte, peut attendre le lendemain pour voir si ça passe. »\n✅ Réalité : Une douleur abdominale brutale et intense doit toujours être évaluée rapidement — certaines urgences (grossesse extra-utérine, torsion ovarienne) évoluent en quelques heures.\n\n❌ Mythe : « Les urgences, ce n'est que pour les cas où on ne peut plus du tout bouger. »\n✅ Réalité : Il vaut mieux consulter « pour rien » que de rater une vraie urgence. Le personnel de santé préfère toujours examiner par précaution.\n\n❌ Mythe : « Si je saigne mais que je ne suis pas enceinte, ce n'est jamais grave. »\n✅ Réalité : Un saignement abondant en dehors d'une grossesse peut aussi signaler une urgence (fibrome compliqué, infection sévère) et mérite d'être évalué.",
				wo: "❌ Fen : « Metit, doonte bu tar, mën na xaar ëllëg ngir xool su jóggewul. »\n✅ Dëgg : Metit abdominal bu jaadu te bu tar war nañu ko saytu gaaw — yenn aajo (gàtt biti utérus, torsion ovarien) dañuy soppiku ci ay waxtu.\n\n❌ Fen : « Urgence, du rekk pour cas yu mënatuñu yëngu. »\n✅ Dëgg : Gën na woolu « ngir dara » ci xàddi urgence bu wóor. Liggéeykat wér-gu-yaram bu nekk dañuy gën a bëgg seetu ci précaution.\n\n❌ Fen : « Su deret amee te ëmbulóo, du mës a doon lu réy. »\n✅ Dëgg : Deret bu bari ci biti gàtt mën na wone itam urgence (fibrome bu soxor, infection bu tar) te yelloo na saytu.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui appeler',
				wo: 'Fu nga war jëm ak kan nga war woo',
			},
			{
				type: 'text',
				fr: "Au Sénégal, en cas d'urgence : SAMU 1515, Pompiers 18, Police 17. N'hésite pas à te faire accompagner et à te rendre dans l'établissement de santé le plus proche, ou dans une maternité si tu es enceinte. Utilise la carte des centres de santé de l'application pour localiser rapidement la structure la plus proche en cas de besoin urgent.",
				wo: "Ci Senegaal, su amee aajo : SAMU 1515, Sapër-pompier 18, Polis 17. Bul ñàkk ñu ànd ak yaw te dem fu gën a jege u loppitaan, walla maternité su nga ëmb. Jëfandikoo carte des centres de santé ci application bi ngir gis gaaw structure bi gëna jege su soxla amee.",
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
		readTime: '15 min',
		author: 'Équipe SaxalWér — revu par une professionnelle de santé',
		authorWo: 'Ekib SaxalWér — jiganaaw wér-gi-yaram moo ko seetlu',
		rating: 4.8,
		readers: 0,
		featured: true,
		tags: ['Prévention', 'Dépistage', 'Vaccins', 'Suivi'],
		tagsWo: ['Fagaru', 'Saytu', 'Vaksen', 'Toppatoo'],
		content: [
			{ type: 'heading', fr: 'Prévenir, c’est se protéger', wo: 'Fagaru, mooy aar sa bopp' },
			{
				type: 'text',
				fr: "La prévention ne sert pas qu’aux malades : un suivi régulier permet de repérer tôt et d’éviter beaucoup de problèmes. Prendre l'habitude de consultations préventives, même sans symptôme, est l'un des gestes de santé les plus rentables sur le long terme : la plupart des problèmes gynécologiques se traitent d'autant mieux qu'ils sont détectés tôt.",
				wo: "Fagaru du ngir ñiy feebar rekk : toppatoo bu sax dafay tax ñu gis ci njëkk te moytu jafe-jafe yu bare. Am aada consultations préventives, doonte bu ñàkk symptôme, benn la ci jëf wér-gu-yaram yi gëna am njariñ ci àdduna bu gudd : lu bari jafe-jafe gynécologiques dañuy faral gën a yomb faj su ñu leen gisee gaaw.",
			},
			{
				type: 'heading',
				fr: 'Un calendrier simple selon ton âge',
				wo: 'Ab calendrier bu yomb ci sa at',
			},
			{
				type: 'list',
				itemsFr: [
					'Adolescence-25 ans : vaccin HPV (idéalement 9-14 ans), vaccin hépatite B, éducation au cycle et à la contraception',
					'25-40 ans : frottis ou test HPV tous les 3-5 ans, dépistage IST selon l\'activité sexuelle, examen des seins annuel',
					'40-50 ans : poursuite du dépistage du col, début de la surveillance mammaire renforcée, bilan général (tension, glycémie)',
					'50 ans et plus : mammographie régulière, poursuite du dépistage du col jusqu\'à l\'âge recommandé, suivi osseux (ostéoporose) et cardiovasculaire',
					'À tout âge : consultation dès qu\'un symptôme inhabituel apparaît, sans attendre le rendez-vous annuel',
				],
				itemsWo: [
					'Njàng-25 at : vaccin HPV (li gëna baax 9-14 at), vaccin hépatite B, njàngale ci cycle ak contraception',
					'25-40 at : frottis walla test HPV tous les 3-5 at, dépistage IST ci activité sexuelle, seetu wéñ ci at',
					'40-50 at : wéy dépistage col bi, tàmbali topptoo wéñ bu gën a doole, bilan général (tension, glycémie)',
					'50 at ak lu ko ëpp : mammographie bu sax, wéy dépistage col ba at buñ digal, topptoo yax (ostéoporose) ak cardiovasculaire',
					'Ci at mu ne : consultation su siin bu bees feeñee, du xaar rendez-vous bu at',
				],
			},
			{
				type: 'heading',
				fr: 'Astuces pour ne pas repousser sa prévention',
				wo: 'Ay digal ngir bañ yeexal sa fagaru',
			},
			{
				type: 'list',
				itemsFr: [
					'Note dans l\'application les dates de tes derniers examens (frottis, mammographie, vaccins) et programme des rappels',
					'Regroupe plusieurs examens le même jour ou la même semaine pour gagner du temps',
					'Profite des campagnes de dépistage gratuit organisées régulièrement (Octobre Rose, journées de la femme)',
					'Vaccine tes filles contre le HPV dès que possible : c\'est l\'un des gestes préventifs les plus efficaces qui existent',
					'N\'attends pas d\'avoir un symptôme pour consulter : la prévention se fait justement en l\'absence de symptôme',
				],
				itemsWo: [
					'Bindal ci application bi bésu say seetukaay yu mujj (frottis, mammographie, vaccins) te defal rappels',
					'Boole plusieurs seetukaay ci benn bés walla benn ayubés ngir yombal jamono',
					'Jëfandikoo campagnes dépistage gratuit yu ñu organiser bu sax (Octobre Rose, bésu jigéen)',
					'Vaccine say doom jigéen ci HPV bu mënee : benn la ci jëf préventif yi gëna am solo',
					'Bul xaar am siin ngir woolu : fagaru mooy def ci bu ñàkk siin',
				],
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Sans symptôme, il n'y a pas besoin de consulter. »\n✅ Réalité : La plupart des dépistages efficaces (frottis, mammographie) servent justement à détecter des problèmes avant l'apparition de tout symptôme.\n\n❌ Mythe : « La prévention, c'est cher et ça prend du temps pour rien. »\n✅ Réalité : De nombreux dépistages sont gratuits (campagnes) ou peu coûteux, et un problème détecté tôt coûte toujours moins cher — en argent comme en santé — qu'un problème découvert tardivement.\n\n❌ Mythe : « Se faire vacciner ou dépister, c'est pour les personnes malades ou à risque. »\n✅ Réalité : La prévention concerne toutes les femmes, en bonne santé ou non — c'est justement le principe : agir avant que quelque chose n'arrive.",
				wo: "❌ Fen : « Bu amul symptôme, soxlawoo woolu. »\n✅ Dëgg : Lu bari dépistages yu am solo (frottis, mammographie) ñoo di gis jafe-jafe balaa benn symptôme feeñ.\n\n❌ Fen : « Fagaru, dafa jafe njëg te du dara njariñ. »\n✅ Dëgg : Dépistages yu bari gratuit lañu (campagnes) walla yu néew njëg, te problème buñ gis gaaw dafay faral gën a néew njëg — ci xaalis ni ci wér — ci problème buñ gis ci yeex.\n\n❌ Fen : « Vaccination walla dépistage, ay ñi feebar walla ñi am risque rekk. »\n✅ Dëgg : Fagaru dafay laal jigéen yépp, seen wér-gu-yaram baax walla baaxul — moo ci mooy principe bi : jëf balaa dara xew.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Une sage-femme ou un médecin généraliste peut faire le point sur les dépistages recommandés pour ton âge et t'orienter si besoin. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver rapidement une structure proposant vaccins et dépistages près de chez toi.",
				wo: "Sage-femme walla médecin généraliste mën na def bilan dépistages yu ñu digal ci sa at te yóbbu la su soxla. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis gaaw structure buy jox vaccins ak dépistages jege sa kër.",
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
		readTime: '14 min',
		author: 'Équipe SaxalWér',
		authorWo: 'Ekib SaxalWér',
		rating: 4.7,
		readers: 0,
		featured: false,
		tags: ['Bien-être', 'Corps', 'Sommeil', 'Estime de soi'],
		tagsWo: ['Jàmm', 'Yaram', 'Nelaw', 'Xam-sa-bopp'],
		content: [
			{ type: 'heading', fr: 'Ton corps mérite de l’attention', wo: 'Sa yaram yelloo na ngeen koy topptoo' },
			{
				type: 'text',
				fr: "Connaître son corps, c’est déjà en prendre soin. Un sommeil suffisant, une alimentation variée, un peu d’activité et des moments de repos aident le corps et l’esprit à tenir. Le bien-être n'est pas un luxe réservé à quand « tout va bien » : c'est une base à entretenir tous les jours, même dans une vie chargée.",
				wo: "Xam sa yaram, mooy toppatoo ko. Nelaw bu doy, lekk bu wuute, tuuti tàggat-yaram ak jamono u noflaay dañuy dimbali yaram ak xel ngir ñu sax. Jàmm du lu ëpp buñ war a xaar « lépp baax na » : ab base la buñ war a sàmm bés bu nekk, doonte dund gi diis.",
			},
			{
				type: 'heading',
				fr: 'Les piliers du bien-être au quotidien',
				wo: 'Piliers yu jàmm bés bu nekk',
			},
			{
				type: 'list',
				itemsFr: [
					'Sommeil : vise 7 à 9 heures par nuit, avec des horaires réguliers autant que possible',
					'Alimentation : privilégie des repas variés et complets (céréales, légumes, protéines, fruits) plutôt que des régimes stricts',
					'Activité physique : même 20-30 minutes de marche par jour font une vraie différence sur l\'énergie et le moral',
					'Hydratation régulière tout au long de la journée',
					'Moments de repos et de déconnexion, même courts, pour laisser l\'esprit souffler',
					'Liens sociaux : entretenir des relations de qualité protège autant la santé mentale que physique',
				],
				itemsWo: [
					'Nelaw : jubal 7 ba 9 waxtu ci guddi, ak horaires yu sax lu ñu mëna',
					'Lekk : tànnal ñam yu wuute te yu mat (céréales, légumes, protéines, doomi garab) du régimes yu tar',
					'Jëf yaram : doonte 20-30 minutes dox ci bés dafay soppi lu bare ci doole ak xel',
					'Naan ndox bu sax ci bés bi yépp',
					'Jamono noflaay ak déconnexion, doonte bu gàtt, ngir xel mi noppalu',
					'Lëkkaloo social : sàmm relations yu baax dafay aar wér-gu-yaram xel ni bu yaram',
				],
			},
			{
				type: 'heading',
				fr: 'Le moral compte autant que le corps',
				wo: 'Xel am na solo ni yaram bi',
			},
			{
				type: 'text',
				fr: "Le bien-être, c'est aussi le moral : se sentir triste, stressée ou dépassée arrive à tout le monde. Ce n'est pas un échec personnel, et cela ne se règle pas toujours par la seule volonté. Reconnaître qu'on ne va pas bien est déjà un pas important, et en parler — à une amie, un membre de la famille, ou une professionnelle — ouvre souvent des solutions auxquelles on n'aurait pas pensé seule.",
				wo: "Jàmm, mooy itam xel : yëg naqar, tiis walla coono dafay dal ñépp. Du benn defay bakkanu, te du saa su ne mën a faj ci volonté rekk. Xam ne yaramaa baaxul, ab jéego bu am solo la, te wax ko — xarit, ku ci njaboot, walla jiganaaw — dafay faral ubbi wàll yu nga xamuloo woon.",
			},
			{
				type: 'heading',
				fr: 'Astuces pour prendre soin de soi sans culpabilité',
				wo: 'Ay digal ngir toppatoo sa bopp bu ñàkk bàkkaar',
			},
			{
				type: 'list',
				itemsFr: [
					'Accorde-toi de petits moments rien que pour toi chaque semaine, sans qu\'ils soient « productifs »',
					'Compare-toi le moins possible aux autres, notamment sur les réseaux sociaux : chacune traverse ses propres défis invisibles',
					'Apprends à dire non aux sollicitations qui t\'épuisent, sans te justifier excessivement',
					'Célèbre les petites victoires du quotidien, pas seulement les grands accomplissements',
					'Si le mal-être dure plus de deux semaines ou affecte ton quotidien, considère cela comme un signal de santé à part entière, comme une douleur physique',
				],
				itemsWo: [
					'Jox sa bopp ay tuuti waxtu yaw rekk ci ayubés bu nekk, bu ñàkk seen « productifs »',
					'Comparé sa bopp lu néew ak ñeneen, rawatina ci réseaux sociaux : ku nekk am na say jafe-jafe yu ñu gisul',
					'Jàngal wax déet ci soxla yuy sonn la, bu ñàkk justifier bu bari',
					'Màggal ndogal yu ndaw yu bés bu nekk, du rekk réalisations yu mag',
					'Su xel bu bon saxee ëpp ñaari ayubés walla laalee sa dund gu bés bu nekk, jàppe ko ni siin wér-gu-yaram bu mat, ni metit yaram',
				],
			},
			{
				type: 'text',
				fr: "❌ Mythe : « Prendre du temps pour soi, c'est égoïste. »\n✅ Réalité : Prendre soin de soi permet d'être plus disponible pour les autres. Un réservoir vide ne peut rien donner.\n\n❌ Mythe : « Se sentir mal alors qu'on n'a « pas de raison », ce n'est pas légitime. »\n✅ Réalité : Le mal-être n'a pas toujours besoin d'une cause visible pour être réel et mériter attention.\n\n❌ Mythe : « Le bien-être, c'est réservé à celles qui ont du temps et de l'argent. »\n✅ Réalité : Beaucoup de gestes essentiels au bien-être (sommeil, marche, lien social, respiration) sont accessibles à tous les budgets et emplois du temps.",
				wo: "❌ Fen : « Jël jamono ngir sa bopp, égoïste la. »\n✅ Dëgg : Toppatoo sa bopp dafay tax nga gën am jamono ngir ñeneen. Réservoir bu neen mënul dara jox.\n\n❌ Fen : « Yëg naqar te « amoo raison », du dëgg. »\n✅ Dëgg : Xel bu bon soxlawu benn siin buy feeñ ngir doon dëgg te yelloo attention.\n\n❌ Fen : « Jàmm, ay ñi am jamono ak xaalis rekk. »\n✅ Dëgg : Lu bari jëf yu am solo ci jàmm (nelaw, dox, lëkkaloo social, noyyi) am nañu ngir budget ak jamono yu ne.",
			},
			{
				type: 'heading',
				fr: 'Où se tourner et qui consulter',
				wo: 'Fu nga war jëm ak kan nga war di woolu',
			},
			{
				type: 'text',
				fr: "Pour un accompagnement sur le sommeil, l'alimentation ou une fatigue persistante, un médecin généraliste ou une sage-femme peut t'orienter. Pour un mal-être qui dure, un(e) psychologue est formé(e) pour t'écouter sans jugement — ce n'est pas réservé aux situations « graves ». Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver la bonne personne près de chez toi.",
				wo: "Ngir ndimbal ci nelaw, lekk walla sonn buy dëkk, médecin généraliste walla sage-femme mën na la yóbbu. Ngir xel bu bon buy sax, psychologue dañu ko jàng ngir déglu la bu ñàkk atte — du rekk ngir mbir yu « réy ». Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis nit ku jub jege sa kër.",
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
    readTime: '13 min',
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
        fr: "Les semaines qui suivent l'accouchement sont un moment de récupération, aussi bien physique qu'émotionnelle. Le corps se remet doucement de neuf mois de grossesse et de l'effort de l'accouchement, les émotions sont souvent fortes et changeantes, et chaque femme vit cette période à son propre rythme. Se reposer, se faire aider et se ménager ne sont pas un luxe : c'est ce qui permet réellement de récupérer et d'être disponible pour le bébé.",
        wo: "Ayubés yi ci gannaaw wàll ay jamono yu faju la, ci yaram ak ci xel. Yaram dafay dellu ndànk ci juróom-ñeenti weer biir bi ak coono wàll bi, xel dafa tàng te di soppiku, te jigéen ju nekk dafay ko dund ci sa yoon. Noppalu, am ndimbal ak muñ sa bopp du lu yombul : mooy li lay may faju bu wóor te am jamono ngir xale bi.",
      },
      { type: 'heading', fr: 'Le corps après la naissance', wo: 'Yaram ci gannaaw wàll' },
      {
        type: 'text',
        fr: "Des saignements (les lochies) durent souvent 4 à 6 semaines et diminuent peu à peu, d'abord rouges puis de plus en plus clairs. La zone du périnée ou la cicatrice de césarienne peut être sensible pendant plusieurs semaines : prends le temps de guérir sans forcer. Les seins se préparent à l'allaitement et peuvent devenir tendus vers le 3e jour. Le retour des règles se fait en général 6 à 8 semaines après l'accouchement, plus tard en cas d'allaitement exclusif, mais l'ovulation peut revenir avant. Bois beaucoup, mange varié et nutritif, et bouge doucement quand tu te sens prête — sans te presser à reprendre une activité intense.",
        wo: "Deret (lochies yi) dañuy sax 4 ba 6 ayubés te ñuy wàññiku ndànk, njëkk khonq, gannaaw wecc. Bérab bi (périnée) walla xel-xelu césarienne bi mën na metti diirub ay ayubés yu bare : jël sa jamono ngir wersal, bul forceel. Wéñ yi dañuy waajal nàmpal te mën nañu am doole li tollu 3eelu bés. Weer yi dañuy dellusi li tollu 6 ba 8 ayubés ginnaaw wàll bi, yagg su nga nàmpal doom bi rekk, waaye ovulation bi mën na dellusi laata. Naanal lu bare, lekkal lu wuute te am doole, te dox ndànk bu nga yëgee ne yaram bi jàpp na — bul gaawal delluwaat ci coono bu réy.",
      },
      { type: 'heading', fr: 'Allaitement : les grandes lignes', wo: 'Nàmpal : mbir yu mag yi' },
      {
        type: 'list',
        itemsFr: [
          'Le lait maternel apporte tout ce dont le bébé a besoin et le protège des infections',
          'L\'allaitement aide aussi l\'utérus à se recontracter plus vite',
          'Un nouveau-né tète en général 8 à 12 fois par jour, souvent sans horaire fixe',
          'Une bonne position et une bonne prise du sein évitent la plupart des douleurs',
          'En cas de crevasses, d\'engorgement ou de douleur persistante, une sage-femme peut t\'aider rapidement',
        ],
        itemsWo: [
          'Meew yaay ji day may xale bi lépp lu mu soxla te aar ko ci feebar',
          'Nàmpal dafay dimbali itam utérus bi mu contracter gaawa',
          'Xale bu bees juddoo dafay nàmp li tollu 8 ba 12 yoon ci bés, lu bare amul waxtu wu wóor',
          'Position bu baax ak jàpp bu baax dañuy moytu li ëpp ci mettit yi',
          'Su amee crevasses, engorgement walla mettit buy yàgg, sage-femme mën na la dimbali gaaw',
        ],
      },
      { type: 'heading', fr: 'Le cœur aussi : le baby blues', wo: 'Xol bi itam : tiisu ndëy' },
      {
        type: 'text',
        fr: "Se sentir fatiguée, à fleur de peau ou triste dans les premiers jours est très fréquent (jusqu'à 80% des femmes) : c'est le « baby blues », lié à la chute brutale des hormones et au manque de sommeil. Il disparaît en général en 1 à 2 semaines. Mais si la tristesse est profonde, dure plus de deux semaines, ou t'empêche de t'occuper de toi ou du bébé, il peut s'agir d'une dépression post-partum, qui touche 10 à 15% des femmes. Ce n'est pas une faiblesse et cela se soigne bien : parles-en sans attendre.",
        wo: "Yëg tàyyeel, gaaw a mer walla naqar ci bés yu njëkk yi lu bare la (ba 80% jigéen yi) : mooy « tiisu ndëy », dafay bawoo ci wàcc gaaw hormones yi ak ñàkk nelaw. Dana jóge ci 1 ba 2 ayubés ci li ëpp. Waaye su naqar bi xóote, weesu ñaari ayubés, walla teree la topptoo sa bopp walla xale bi, mën na doon dépression post-partum, buy laal 10 ba 15% jigéen yi. Du néew-doole te mën nañu ko faj bu baax : wax ko bu ñàkk yaakaar.",
      },
      { type: 'heading', fr: 'Astuces pour bien traverser cette période', wo: 'Ay digal ngir jaar ci jamono jii bu baax' },
      {
        type: 'list',
        itemsFr: [
          'Accepte l\'aide de ton entourage pour la cuisine, le ménage et la garde des autres enfants',
          'Dors dès que le bébé dort, même en journée',
          'Parle de ce que tu ressens à une personne de confiance plutôt que de tout garder pour toi',
          'Ne te compare pas à d\'autres mamans : chaque post-partum et chaque bébé sont différents',
          'Prévois la visite post-natale (6 à 8 semaines après) et profites-en pour parler de contraception',
        ],
        itemsWo: [
          'Nangul ndimbal njaboot ngir togg, setal kër ak topptoo doom yi ci kanam',
          'Nelaw su doom bi nelaw, doonte ci bëccëg',
          'Wax li nga dégg ak ku la wóolu, du mucc lépp ci sa biir',
          'Bul comparé sa bopp ak yeneen yaay : gàtt gu nekk ak doom gu nekk am na xellam',
          'Waajal seetu gu ci gannaaw wàll (6 ba 8 ayubés) te jëfandikoo ko ngir wax ci faju-biir',
        ],
      },
      {
        type: 'text',
        fr: "❌ Idée reçue : « Une bonne mère supporte tout sans se plaindre. »\n✅ Réalité : Demander de l'aide et parler de sa fatigue est un signe de bonne santé mentale, pas un échec — cela te rend plus disponible pour ton bébé.\n\n❌ Idée reçue : « Le baby blues, ça passe tout seul, pas besoin d'en parler. »\n✅ Réalité : Le baby blues passe seul en général, mais s'il dure ou s'aggrave en dépression post-partum, un accompagnement précoce évite bien des souffrances.",
        wo: "❌ Xalaat bu bawoo fen : « Yaay ju baax dafay muñ lépp te du woy. »\n✅ Dëgg : Laaj ndimbal ak wax sa tàyyeel dafa siin bu am wér-gu-yaram xel bu baax, du benn ndàggal — dana la gëna am jamono pour sa doom.\n\n❌ Xalaat bu bawoo fen : « Tiisu ndëy, dana jóge boppam, amul solo wax ko. »\n✅ Dëgg : Tiisu ndëy dana jóge boppam ci li ëpp, waaye su yàggee walla soxoree ci dépression post-partum, ndimbal bu gaaw dana aar bare metit.",
      },
      {
        type: 'warning',
        fr: "Consulte rapidement en cas de : saignements très abondants (qui trempent une serviette en moins d'une heure), fièvre, douleur intense, mauvaise odeur, sein rouge et douloureux, douleur ou gonflement inhabituel dans une jambe, ou pensées très sombres. Ce sont des signes à ne pas ignorer.",
        wo: "Gaaw a seetu bu am : deret bu bare lool (bu fees serviette ci lu néew ci benn waxtu), tàngoor, metit bu réy, xob bu bon, wéñ bu xonq te metti, metit walla weer bu bon ci loxo tank, walla xalaat yu ñaaw lool. Yooyu ay kàddu yu war a jagléel.",
      },
      { type: 'heading', fr: 'Où se tourner et qui consulter', wo: 'Fu nga war jëm ak kan nga war di woolu' },
      {
        type: 'text',
        fr: "La sage-femme est la première personne à contacter pour tout ce qui concerne la récupération physique, l'allaitement ou un doute sur ton état émotionnel : elle assure la visite postnatale et peut t'orienter vers un soutien psychologique si besoin. En cas d'urgence physique (fièvre, saignement abondant, douleur intense), rends-toi dans un centre de santé ou une maternité sans attendre. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver rapidement de l'aide près de chez toi.",
        wo: "Sage-femme mooy kenn ku njëkk ngay woolu ci lépp li aju ci récupération, nàmpal walla xalaat ci sa xel : moo di def seetu gu ci gannaaw wàll te mën na la yóbbu ci ndimbal xel su soxla. Su amee mbir bu gaaw (tàngoor, deret bu bare, metit bu réy), jëm ci centre de santé walla maternité bu ñàkk yaakaar. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis gaaw ndimbal jege sa kër.",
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
    readTime: '13 min',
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
        type: 'heading',
        fr: 'Astuces pour bien vivre au quotidien avec sa maladie',
        wo: 'Ay digal ngir dund bu baax bés bu nekk ak sa feebar',
      },
      {
        type: 'list',
        itemsFr: [
          'Fixe des rappels pour tes prises de médicaments et tes rendez-vous de suivi',
          'Garde toujours sur toi une carte ou une note indiquant ta maladie et tes traitements en cas d\'urgence',
          'Implique un proche de confiance qui connaît ta situation et peut t\'aider en cas de besoin',
          'N\'aie pas honte d\'en parler à un(e) futur(e) partenaire : c\'est une information qui concerne la vie à deux',
          'Rejoins si possible un groupe de patients : échanger avec d\'autres personnes qui vivent la même chose est précieux',
        ],
        itemsWo: [
          'Defal rappels ngir jël say garab ak say rendez-vous topptoo',
          'Denc saa su nekk carte walla bind buy wone sa feebar ak say garab su amee gaaw-gaaw',
          'Boole ku la wóolu ku xam sa nekkin te mën na la dimbali su soxla',
          'Bul am kersa wax ko sa àndandoo bu bees : ab xibaar la buy laal dund gu ñaar',
          'Duggal su mënee ci groupe malades : séddoo ak ñeneen ñu ko dund, am solo la',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Une maladie chronique, c'est un secret qu'il vaut mieux cacher à son entourage. »\n✅ Réalité : Le cacher isole et peut retarder l'aide en cas d'urgence. En parler à des personnes de confiance permet d'être mieux soutenue.\n\n❌ Mythe : « Si je me sens bien, je peux espacer mes rendez-vous de suivi. »\n✅ Réalité : Se sentir bien ne veut pas dire que la maladie est stable sur le plan biologique. Le suivi régulier permet de détecter les déséquilibres avant l'apparition de symptômes.",
        wo: "❌ Fen : « Feebar bu yàgg, ab sekk la buy gën a nëbb ci waa kër. »\n✅ Dëgg : Nëbb ko dafay tàggat la te mën na yeexal ndimbal su amee gaaw-gaaw. Wax ko ku la wóolu dafay tax ñu gën a jàppale la.\n\n❌ Fen : « Su nga yëgee yaram bi baax, mën nga wàññi say rendez-vous topptoo. »\n✅ Dëgg : Yëg yaram bi baax du tekki feebar bi dal ci wàllu biologique. Topptoo bu sax mooy xam jubadi yi balaa siin yi feeñ.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Ton médecin généraliste coordonne le suivi de routine et t'oriente vers un spécialiste si besoin (diabétologue, cardiologue, endocrinologue). Pour toute question liée au cycle, à la contraception ou à une grossesse, ta sage-femme ou ta gynécologue doit être informée de ta maladie et de tes traitements. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour coordonner facilement ton suivi entre les différents professionnels.",
        wo: "Sa dokkeer généraliste moo di coordonner topptoo routine te yóbbu la ci spécialiste su soxla (diabétologue, cardiologue, endocrinologue). Ngir laaj yu aju ci cycle bi, contraception walla gàtt, sa sage-femme walla sa gynécologue war nañu xam sa feebar ak say garab. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir coordonner bu yomb sa topptoo diggante professionnels yi.",
      },
      {
        type: 'tip',
        fr: "Ne stoppe jamais un traitement de toi-même, même si tu te sens mieux. Prépare tes questions avant chaque rendez-vous, et garde une liste à jour de tes médicaments.",
        wo: "Bul dëddu benn garab sa bopp, doonte yaram bi dafa gën. Waajal sa laaj yi laata benn rendez-vous, te denc lëkkalekaay bu sa garab yi.",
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
    readTime: '13 min',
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
        type: 'text',
        fr: "❌ Mythe : « Avoir le HPV veut dire qu'on a été infidèle. »\n✅ Réalité : Le HPV est si courant qu'un seul partenaire dans toute une vie suffit à le rencontrer. Il n'a aucun lien avec la fidélité.\n\n❌ Mythe : « Le HPV signifie qu'on aura un cancer. »\n✅ Réalité : Dans la grande majorité des cas, le corps élimine le virus tout seul en un à deux ans, sans aucune conséquence.",
        wo: "❌ Fen : « Am HPV day tekki dangaa def njaaloo. »\n✅ Dëgg : HPV dafa bare lool ba benn àndandoo ci sa dund doy na ngir ko am. Amul lien ak njaaloo.\n\n❌ Fen : « HPV day tekki dinga am cancer. »\n✅ Dëgg : Ci li ëpp, yaram bi dafay génne virus bi boppam ci benn ba ñaari at, bu ñàkk njeexit.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Ta sage-femme, ton médecin généraliste ou ta gynécologue peuvent t'orienter vers le vaccin (pour toi ou tes filles) et le dépistage régulier. Le répertoire de médecins et la carte des centres de santé de l'application aident à trouver rapidement une structure proposant ces deux services.",
        wo: "Sa sage-femme, sa dokkeer généraliste walla sa gynécologue mën nañu la jubbanti jëm ci ñaq bi (ngir yaw walla sa doom yu jigéen) ak dépistage bu sax. Répertoire des médecins ak carte des centres de santé ci application bi dañuy dimbali gis gaaw structure buy jox ñaari services yii.",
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
    readTime: '14 min',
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
        type: 'heading',
        fr: 'Astuces pour ne pas repousser le dépistage',
        wo: 'Ay digal ngir bañ yeexal saytu bi',
      },
      {
        type: 'list',
        itemsFr: [
          'Programme ton frottis en même temps qu\'un autre rendez-vous (vaccination, suivi de grossesse) pour ne pas l\'oublier',
          'Profite des campagnes de dépistage gratuit organisées régulièrement (Octobre Rose, journées de la femme)',
          'Note la date de ton dernier dépistage dans l\'application pour savoir quand refaire le prochain',
          'Si l\'examen te met mal à l\'aise, demande à être suivie par une professionnelle femme si cela te rassure',
        ],
        itemsWo: [
          'Defal sa frottis ci waxtu benn rendez-vous (vaccination, suivi gàtt) ngir bañ ko fàtte',
          'Jëfandikoo campagnes dépistage gratuit yu ñu organiser bu sax (Octobre Rose, bésu jigéen)',
          'Bindal bésu sa dépistage bu mujj ci application bi ngir xam kañ nga war a defaat bi ci topp',
          'Su seetukaay bi soraale la, laajal ñu la topp ak jiganaaw ju jigéen su loolu lay dalal',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Ce cancer frappe sans prévenir, on ne peut rien faire. »\n✅ Réalité : C'est l'un des cancers qui se prévient et se dépiste le mieux — le dépistage régulier détecte les lésions des années avant qu'elles ne deviennent un cancer.\n\n❌ Mythe : « Si le dernier frottis était normal, plus besoin de refaire. »\n✅ Réalité : Le dépistage se répète à intervalles réguliers (tous les 3 à 5 ans selon la méthode) car de nouvelles lésions peuvent apparaître avec le temps.",
        wo: "❌ Fen : « Cancer bii dafay ñëw bu ñu ko xamul, amul dara lu ñu mëna def. »\n✅ Dëgg : Mooy benn ci cancer yi gën a mëna fagaru te saytu — saytu bu sax dafay gis gaañu-gaañu ay at balaa ñu doon cancer.\n\n❌ Fen : « Su frottis bu mujj baaxee, soxlawoo defaat. »\n✅ Dëgg : Dépistage dañu koy defaat ci waxtu yu sax (3 ba 5 at ci méthode bi) ndax gaañu-gaañu yu bees mën nañu feeñ ak jamono.",
      },
      {
        type: 'tip',
        fr: "Demande où faire un frottis près de chez toi et à quelle fréquence. Beaucoup de centres proposent aussi le test HPV. Le répertoire de médecins et la carte des centres de santé de l'application peuvent t'aider à trouver une spécialiste.",
        wo: "Laaj fu ngay def frottis ci sa wetu dëkk ak ñaata yoon. Bare ci centre yi dañuy jox itam test HPV. Répertoire des médecins ak carte des centres de santé ci application bi mën nañu la dimbali ngir gis boroom-xam-xam.",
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
    readTime: '13 min',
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
        fr: "La thyroïde est une petite glande en forme de papillon située à la base du cou. Elle produit des hormones qui règlent le métabolisme, c'est-à-dire la vitesse à laquelle ton corps utilise son énergie. Quand elle fonctionne trop peu (hypothyroïdie) ou trop (hyperthyroïdie), tout le corps le ressent — énergie, poids, humeur, cycle, et même la sphère intime. Les troubles thyroïdiens touchent nettement plus les femmes que les hommes, et deviennent plus fréquents après 40 ans, mais peuvent survenir à tout âge.",
        wo: "Thyroïde benn glande bu tuuti la, meloo ni papillon, bu nekk ci suufu baat bi. Dafay génne hormones yuy jubbanti métabolisme bi, buy tekki gaawaay gi sa yaram di jëfandikoo sa doole. Su liggéeyul lu doy (hypothyroïdie) walla mu liggéey lu ëpp (hyperthyroïdie), yaram bi yépp dafay ko yëg — doole, peesu, xel, cycle, ba ci wàllu séy. Jafe-jafe thyroïde dañuy laal lool jigéen ñi ci góor ñi, te dañuy gën a bari ginnaaw 40 at, waaye mën nañu am ci at mu ne.",
      },
      { type: 'heading', fr: 'Les signes possibles', wo: 'Siin yi mën a am' },
      {
        type: 'list',
        itemsFr: [
          'Hypothyroïdie (thyroïde trop lente) : fatigue intense, prise de poids, frilosité, peau sèche, constipation, cycles abondants ou espacés, humeur dépressive',
          'Hyperthyroïdie (thyroïde trop active) : nervosité, palpitations, perte de poids malgré un bon appétit, transpiration excessive, cycles plus courts ou absents',
          'Dans les deux cas : baisse du désir, difficultés à concevoir, fausses couches à répétition possibles si la thyroïde n\'est pas équilibrée',
        ],
        itemsWo: [
          'Hypothyroïdie (thyroïde bu néew liggéey) : sonn bu réy, yokku peesu, sedd bu tar, der wu wow, constipation, cycles yu bari walla yu yagg, xel buy naqarlu',
          'Hyperthyroïdie (thyroïde buy liggéey lu ëpp) : xiiroo, palpitations, wàññi peesu doonte lekk bu baax, sey bu bari, cycles yu gàtt walla yu amul',
          'Ci ñaar yi : wàññiku bëgg-bëgg, jafe-jafe ci am doom, fausses couches yuy delluwaat mën nañu am su thyroïde bi ëquwul',
        ],
      },
      { type: 'heading', fr: 'Un bilan simple, un vrai soulagement', wo: 'Bilan bu yomb, dalal bu wóor' },
      {
        type: 'text',
        fr: "Un simple bilan sanguin (dosage de la TSH, parfois complété par T3/T4) permet de vérifier le fonctionnement de la thyroïde. Si elle est en cause, un traitement adapté (souvent un comprimé quotidien pour l'hypothyroïdie) rétablit en quelques semaines à quelques mois l'énergie, le cycle et le désir. C'est particulièrement important avant et pendant une grossesse : une thyroïde mal équilibrée peut affecter le développement du bébé, d'où l'intérêt d'un dépistage précoce en cas de désir d'enfant.",
        wo: "Benn bilanu deret (dosage TSH, léegi ak T3/T4) dafay tax ñu seet ni thyroïde bi di liggéeye. Su mooy jur, garab bu jub (lu bari benn comprimé bés bu nekk ngir hypothyroïdie) dafay delloosi ci ay weer doole, cycle ak bëgg-bëgg. Am na solo lool balaa ak ci diirub gàtt : thyroïde bu ëquwul mën na laal doom ji, moo tax dépistage bu gaaw am solo su bëgg doom.",
      },
      {
        type: 'heading',
        fr: 'Astuces à connaître',
        wo: 'Ay digal ngay xam',
      },
      {
        type: 'list',
        itemsFr: [
          'Ne relie pas systématiquement fatigue et « c\'est normal, je travaille trop » : si elle persiste, un bilan thyroïdien est simple et rapide',
          'Le sel iodé du quotidien participe à la bonne santé thyroïdienne — une carence en iode est une cause fréquente de troubles thyroïdiens dans le monde',
          'Si un traitement t\'est prescrit, prends-le à heure fixe, à jeun, en respectant les délais avec d\'autres médicaments ou le café (ils réduisent son absorption)',
          'Le suivi thyroïdien pendant la grossesse nécessite souvent un ajustement de dose : ne l\'oublie pas au moment de ta déclaration de grossesse',
        ],
        itemsWo: [
          'Bul ëllal saa su ne tàyyeel ak « normal la, dama liggéey lool » : su dëkkee, bilan thyroïde bu yomb te bu gaaw la',
          'Xorom iodé bu bés bu nekk dafay dimbali wér-gu-yaram thyroïde bu baax — ñàkk iode ab siin bu bari la ci jafe-jafe thyroïde ci àdduna bi',
          'Su ñu la digal garab, jël ko ci waxtu bu wóor, bu ñàkk lekk, ak diirub ak yeneen garab walla kafe (dañuy wàññi absorption bi)',
          'Topptoo thyroïde ci diirub gàtt dafay faral laaj ajustement dose : bul ko fàtte ci waxtu déclaration gàtt bi',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « La fatigue chronique, c'est juste du stress, pas besoin de bilan. »\n✅ Réalité : Un dérèglement thyroïdien est une cause fréquente et souvent oubliée de fatigue persistante. Un bilan sanguin simple permet de trancher.\n\n❌ Mythe : « Les problèmes de thyroïde ne concernent que les personnes âgées. »\n✅ Réalité : Ils touchent des femmes de tout âge, y compris jeunes, et sont particulièrement à rechercher en cas de désir de grossesse.\n\n❌ Mythe : « Une fois le traitement commencé, on peut l'arrêter dès qu'on se sent mieux. »\n✅ Réalité : Le traitement de la thyroïde se prend généralement au long cours, avec des dosages réguliers pour ajuster la dose — l'arrêter seul fait revenir les symptômes.",
        wo: "❌ Fen : « Tàyyeel bu sax, stress rekk la, soxlawoo bilan. »\n✅ Dëgg : Jubadi thyroïde ab siin bu bari la buñ fàtte ci tàyyeel buy dëkk. Benn bilan deret bu yomb dafay leeral.\n\n❌ Fen : « Jafe-jafe thyroïde day laal rekk nit ñu mag. »\n✅ Dëgg : Dañuy laal jigéen yu at mu ne, ba ndaw yi, te war nañu leen wut rawatina su bëgg gàtt.\n\n❌ Fen : « Bu garab bi tàmbalee, mën nga ko dakkal bu nga yëgee gën. »\n✅ Dëgg : Garab thyroïde dañu koy jël ci li ëpp ci lu yàgg, ak dosages yu sax ngir jubbanti dose bi — dakkal ko sa bopp dana delloosi siin yi.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Un médecin généraliste peut prescrire le premier bilan sanguin (TSH) et démarrer un traitement simple si besoin. En cas de résultat anormal persistant, de projet de grossesse ou de situation complexe, il t'orientera vers un(e) endocrinologue. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
        wo: "Médecin généraliste mën na digal bilan deret bu njëkk (TSH) te tàmbali garab bu yomb su soxla. Su résultat bu bon dëkkee, projet gàtt walla mbir bu jafe, dana la yóbbu ci endocrinologue. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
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
    readTime: '12 min',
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
        type: 'heading',
        fr: 'Préparer sa sécurité, pas à pas',
        wo: 'Waajal sa kaaraange, jéego ci jéego',
      },
      {
        type: 'list',
        itemsFr: [
          'Identifie un endroit sûr où aller en cas d\'urgence (famille, amie, voisine de confiance)',
          'Garde en lieu sûr (ou chez une personne de confiance) tes papiers importants et un peu d\'argent',
          'Mémorise ou note discrètement les numéros utiles : personne de confiance, centre de santé, ligne d\'écoute',
          'Si possible, convient d\'un mot de code avec une amie pour signaler un danger sans éveiller les soupçons',
          'Après des violences, un certificat médical établi rapidement protège tes droits, même si tu ne portes pas plainte tout de suite',
        ],
        itemsWo: [
          'Xàmmeel béréb bu wóor foo mëna dem su amee gaaw-gaaw (njaboot, xarit, dëkkandoo bu wóolu)',
          'Dencal ci béréb bu wóor (walla ci ku la wóolu) say këyit yu am solo ak tuuti xaalis',
          'Fàttalikul walla bind ci sutura limero yu jariñ : ku la wóolu, centre de santé, ligne déglu',
          'Su mënee, defal ak sa xarit baat bu sekk ngir xamal ay bu ñàkk ñu gis',
          'Ginnaaw fitna, certificat médical bu gaaw dafay aar say droits, doonte tegoo plainte ci saa si',
        ],
      },
      {
        type: 'text',
        fr: "❌ Idée reçue : « Les violences conjugales sont une affaire privée qui doit rester dans la famille. »\n✅ Réalité : La violence est une atteinte à la santé et aux droits, reconnue par la loi sénégalaise. Chercher de l'aide à l'extérieur n'est ni une trahison ni une honte.\n\n❌ Idée reçue : « Si elle ne part pas, c'est qu'elle accepte. »\n✅ Réalité : Partir est souvent très difficile : dépendance financière, enfants, pression sociale, peur des représailles. Rester ne signifie jamais consentir.\n\n❌ Idée reçue : « Les violences psychologiques, ce n'est pas de la vraie violence. »\n✅ Réalité : Humiliations, menaces, contrôle et isolement détruisent la santé mentale aussi sûrement que les coups détruisent le corps. Elles sont reconnues et prises au sérieux par les structures d'aide.",
        wo: "❌ Xalaat bu bawoo fen : « Fitna ci sëy mbir bu biir kër la buy des ci njaboot. »\n✅ Dëgg : Fitna ab tooñ la ci wér ak droits, te yoonu Senegaal xam na ko. Wut ndimbal ci biti du wor te du ruslu.\n\n❌ Xalaat bu bawoo fen : « Su demul, dafa nangu. »\n✅ Dëgg : Dem dafa faral jafe lool : aju ci xaalis, doom yi, pression sociale, ragal mbugal. Des du mukk tekki nangu.\n\n❌ Xalaat bu bawoo fen : « Fitna ci xel, du fitna bu wóor. »\n✅ Dëgg : Toroxal, threats, kontrole ak tàggat dañuy yàq wér xel ni dóor di yàqe yaram. Structures ndimbal yi xam nañu leen te jàppe leen ci solo.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui contacter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Plusieurs portes d'entrée existent, choisis celle qui te semble la plus accessible : le centre de santé ou l'hôpital pour les soins et le certificat médical, les « boutiques de droit » et associations de défense des femmes pour l'accompagnement juridique et social, la bajenu gox pour une écoute de proximité, la police ou la gendarmerie pour signaler les faits. Les professionnels de santé sont tenus à la confidentialité. L'espace Soutien & écoute de l'application regroupe des lignes d'écoute et des contacts utiles, accessibles discrètement.",
        wo: "Bunt yu bari am nañu, tànnal bi la gëna yomb : centre de santé walla hôpital ngir faj ak certificat médical, « boutiques de droit » ak associations yuy aar jigéen ngir ndimbal yoon ak social, bajenu gox ngir déglu bu jege, police walla gendarmerie ngir layal mbir mi. Professionnels santé dañu leen teg sekk. Béréb Soutien & écoute bu application bi dafa boole ay lignes déglu ak contacts yu jariñ, yu nga mëna am ci sutura.",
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
    readTime: '15 min',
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
        type: 'heading',
        fr: 'Astuces si tu envisages cette décision',
        wo: 'Ay digal su nga xalaate dogal bii',
      },
      {
        type: 'list',
        itemsFr: [
          'Parle d\'abord à une sage-femme ou un médecin, même si tu crains d\'être jugée : leur rôle est de te soigner, pas de te condamner',
          'Ne prends jamais de produits « traditionnels » ou médicaments non prescrits pour provoquer une fausse couche : les risques d\'hémorragie et d\'infection sont très élevés',
          'Si une décision est prise en cadre médical, suis scrupuleusement les consignes de surveillance données par le soignant',
          'Prépare-toi à reconnaître les signes de complication (fièvre, saignement abondant, douleur intense) même après une prise en charge médicale',
          'Sache que la confidentialité médicale s\'applique : ce que tu confies à un soignant reste entre toi et lui',
        ],
        itemsWo: [
          'Waxal njëkk sage-femme walla dokkeer, doonte nga ragalee ñu la àtte : seen liggéey mooy faj la, du dee la',
          'Bul jël mukk produits « cosaan » walla garab yu ñu la digalul ngir jur fausse couche : risques hémorragie ak infection dañu réy lool',
          'Su dogal bi jël ci wàllu médical, topp bu wóor consignes topptoo yi soignant bi jox',
          'Waajal xàmmee siin complications (tàngoor, deret bu bari, metit bu tar) doonte ginnaaw topptoo médical',
          'Xam ne sekk médical dafay dox : li nga wax soignant bi, diggante yaw ak moom la des',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Les produits traditionnels ou « faits maison » sont plus sûrs que les procédures médicales. »\n✅ Réalité : Ce sont justement ces méthodes non encadrées qui causent la majorité des complications graves (hémorragie, infection, perforation utérine) partout où elles sont pratiquées.\n\n❌ Mythe : « Si j'ai des complications après un avortement pratiqué hors cadre médical, je risque d'être dénoncée ou punie si je vais à l'hôpital. »\n✅ Réalité : Le rôle du personnel de santé est de te soigner. Les soins post-avortement (pour hémorragie ou infection) sont un droit et une urgence médicale, traités avec confidentialité.\n\n❌ Mythe : « Une fois la grossesse expulsée, il n'y a plus de risque. »\n✅ Réalité : Des complications (rétention de tissus, infection) peuvent apparaître dans les jours suivants, même si le saignement initial semble terminé — la surveillance reste importante.",
        wo: "❌ Fen : « Produits cosaan walla « bu kër » ñoo gën a wóor ci procédures médicales. »\n✅ Dëgg : Méthodes yii yu amul topptoo ñoo jur ci ëpp jafe-jafe yu réy (hémorragie, infection, perforation utérine) fu ñu leen di def.\n\n❌ Fen : « Su amee complications ginnaaw génnee biir bu biti wàllu médical, mën nañu ma denoncer walla mbugal su nga dem hôpital. »\n✅ Dëgg : Liggéeyu personnel santé mooy faj la. Soins post-avortement (ngir hémorragie walla infection) ab droit lañu te urgence médicale, ñu koy faj ci sekk.\n\n❌ Fen : « Bu gàtt bi génnee, amatul risque. »\n✅ Dëgg : Complications (rétention tissus, infection) mën nañu feeñ ci bés yiy topp, doonte deret bu njëkk bi feeñ mu jeex — topptoo bi dafa des am solo.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "En cas de complication après un avortement, quel qu'en soit le contexte, rends-toi immédiatement dans un centre de santé ou une maternité pour des soins post-avortement — c'est une urgence médicale traitée en priorité, sans jugement. Pour discuter d'une grossesse non désirée ou d'une contraception adaptée, une sage-femme, un centre de planning familial ou une association de santé sexuelle peuvent t'accompagner en toute confidentialité. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver rapidement de l'aide près de chez toi.",
        wo: "Su amee complication ginnaaw génnee biir, du feetal contexte bi, jëm gaaw ci centre de santé walla maternité ngir soins post-avortement — urgence médicale la ñu koy faj ci priorité, bu ñàkk atte. Ngir waxtaane gàtt bu ñu bëggul walla contraception bu jub, sage-femme, centre planning familial walla association santé sexuelle mën nañu la ànd ci sekk gu mat. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis gaaw ndimbal jege sa kër.",
      },
      {
        type: 'tip',
        fr: "Pour éviter une grossesse non désirée, une contraception adaptée existe pour chaque situation. Une professionnelle ou le répertoire de médecins de l'application peut te conseiller en toute discrétion.",
        wo: "Ngir fañ biir bu nga bëggul, am na faju-biir bu jaxaan ngir jataay bu nekk. Jiganaaw walla répertoire des médecins ci application bi mën na la jubbanti ci kumpa gu mat.",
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
    readTime: '14 min',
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
        type: 'heading',
        fr: 'Astuces pour réagir vite et bien',
        wo: 'Ay digal ngir jëf gaaw te baax',
      },
      {
        type: 'list',
        itemsFr: [
          'Si tu as un retard de règles et une douleur d\'un côté du bas-ventre, fais un test de grossesse rapidement pour orienter le diagnostic',
          'Si le test est positif et que la douleur persiste, demande une échographie précoce plutôt que d\'attendre',
          'Les femmes ayant déjà eu une infection pelvienne, une chirurgie tubaire ou une précédente grossesse extra-utérine ont un risque plus élevé : sois particulièrement attentive aux signes',
          'Ne minimise jamais une douleur d\'un seul côté associée à un retard de règles, même si elle semble supportable au début',
          'En cas de doute, appelle ou rends-toi directement dans un centre de santé plutôt que d\'attendre un rendez-vous programmé',
        ],
        itemsWo: [
          'Su weer bi yàggee te am nga metit ci benn wàll suuf biir, def test gàtt gaaw ngir jubbanti diagnostic bi',
          'Su test bi positif te metit bi saxee, laajal échographie bu gaaw, du xaar',
          'Jigéen ñi am woon feebaru biir, opération trompes walla biir bu génn utérus bu jëkk am nañu risque bu kawe : nanga gën a topptoo siin yi',
          'Bul wàññi solo mukk metit ci benn wàll bu àndee ak weer bu yàgg, doonte mu feeñ mu muñeeku ci njëkk',
          'Su nga am werante, woo walla dem gaaw ci centre de santé, du xaar rendez-vous bu programmé',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Une douleur d'un côté pendant un retard de règles, c'est juste une douleur de kyste normale. »\n✅ Réalité : Ce tableau doit toujours faire évoquer une grossesse extra-utérine en premier, car c'est l'urgence la plus dangereuse à ne pas manquer.\n\n❌ Mythe : « Si le test de grossesse urinaire est négatif, on peut exclure une grossesse extra-utérine. »\n✅ Réalité : Dans de rares cas, le test urinaire peut être faussement négatif en tout début de grossesse. En cas de doute clinique fort, une prise de sang (dosage des β-hCG) est plus fiable.\n\n❌ Mythe : « Après une grossesse extra-utérine, on ne peut plus jamais avoir d'enfant. »\n✅ Réalité : La plupart des femmes ayant vécu une grossesse extra-utérine peuvent encore concevoir, notamment si l'autre trompe est saine — un suivi de fertilité aide à évaluer la situation.",
        wo: "❌ Fen : « Metit ci benn wàll ci diirub weer bu yàgg, mooy rekk metit kyste bu normal. »\n✅ Dëgg : Tableau bii war na tax ñu njort njëkk biir bu génn utérus, ndax mooy urgence bi gëna am doole bu ñu waru xàddi.\n\n❌ Fen : « Su test gàtt urinaire bi negatif, mën nañu dindi biir bu génn utérus. »\n✅ Dëgg : Ci ay cas yu néew, test urinaire mën na doon negatif bu dul wóor ci njëkk gàtt bi. Su njort clinique bi tar, jël deret (dosage β-hCG) moo gën a wóor.\n\n❌ Fen : « Ginnaaw biir bu génn utérus, mënatuloo mukk am doom. »\n✅ Dëgg : Lu bari ci jigéen ñi jaar ci biir bu génn utérus mën nañu wéy am doom, rawatina su trompe bu ci des bi wér — suivi fertilité dafay dimbali saytu nekkin bi.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Devant les signes décrits, rends-toi immédiatement dans un centre de santé, une maternité ou un service d'urgences gynécologiques — n'attends pas un rendez-vous classique. Une échographie et une prise de sang permettront de confirmer rapidement le diagnostic et d'agir. Utilise la carte des centres de santé de l'application pour localiser la structure la plus proche en cas de doute urgent.",
        wo: "Su gisee siin yi ñu wax, jëm gaaw ci centre de santé, maternité walla service urgences gynécologiques — bul xaar rendez-vous classique. Échographie ak jël deret dañuy wóoral gaaw diagnostic bi te jëf. Jëfandikoo carte des centres de santé ci application bi ngir gis structure bi gëna jege su amee werante gaaw.",
      },
      {
        type: 'tip',
        fr: "En cas de doute, ne reste pas seule : contacte un centre de santé ou une spécialiste via le répertoire de médecins de l'application. Mieux vaut un examen rassurant qu'une urgence négligée.",
        wo: "Bu nga am werante, bul toog sa doom : jokkoo ak centre bu wér walla boroom-xam-xam ci répertoire des médecins ci application bi. Seetukaay bu dalal moo gën aajo bu ñu bàyyi.",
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
    readTime: '15 min',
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
        type: 'heading',
        fr: 'Astuces pour avancer à ton rythme',
        wo: 'Ay digal ngir dox ci sa rythme',
      },
      {
        type: 'list',
        itemsFr: [
          'Commence par des exercices de relâchement seule, sans pression de performance ni d\'objectif de pénétration immédiate',
          'Des dilatateurs vaginaux de tailles progressives, utilisés en douceur et à ton rythme, aident beaucoup de femmes à désensibiliser la zone',
          'La respiration profonde et la détente du corps en général (pas seulement de la zone pelvienne) font partie du traitement',
          'Implique ton/ta partenaire dans la compréhension du vaginisme : son soutien sans pression change beaucoup de choses',
          'Célèbre chaque petit progrès, même minime : la guérison du vaginisme est un chemin progressif, pas un interrupteur',
        ],
        itemsWo: [
          'Tàmbalil ak tàggat noflaay yaw rekk, bu ñàkk pression performance walla objectif dugg-dugg gaaw',
          'Dilatateurs vaginaux yu taille yuy yokku, jëfandikoo leen ndànk ci sa rythme, dañuy dimbali jigéen yu bare désensibiliser bérab bi',
          'Noyyi bu xóot ak noflaay yaram bi yépp (du rekk bérab pelvien) bokk nañu ci garab bi',
          'Boole sa àndandoo ci xam-xam vaginisme : ndimbalam bu ñàkk pression dafay soppi lu bare',
          'Màggal jéego bu nekk, doonte bu ndaw : faj vaginisme ab yoon la buy dox ndànk, du benn interrupteur',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Le vaginisme, c'est psychologique, il suffit de se détendre. »\n✅ Réalité : C'est une réaction musculaire involontaire, pas un choix ni un manque de volonté. Elle se traite par une approche progressive, pas par la seule volonté.\n\n❌ Mythe : « Si on force un peu, ça finira par passer. »\n✅ Réalité : Forcer aggrave presque toujours la contraction musculaire et renforce la peur. La douceur et la progression sont les seules approches efficaces.\n\n❌ Mythe : « Une femme avec un vaginisme ne peut jamais avoir une vie intime épanouie. »\n✅ Réalité : La grande majorité des femmes accompagnées (sage-femme, kinésithérapeute, psychologue) retrouvent une sexualité sereine.",
        wo: "❌ Fen : « Vaginisme, lu xel la, doy na noflaay. »\n✅ Dëgg : Ab réaction muscle bu ñu koy jariñ boppam la, du benn tànn walla ñàkk volonté. Dañu koy faj ak approche buy dox ndànk, du volonté rekk.\n\n❌ Fen : « Su ñu forcee tuuti, dana jeex. »\n✅ Dëgg : Force dafay faral soxorlu contraction muscle bi te dooleel ragal bi. Noflaay ak dox ndànk ñoo rekk approche yu am solo.\n\n❌ Fen : « Jigéen ju am vaginisme mënul mukk am séy bu neex. »\n✅ Dëgg : Lu bari lool ci jigéen ñu ñu ànd (sage-femme, kinésithérapeute, psychologue) dañuy delloosi séy bu jàmm.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Une sage-femme ou un médecin généraliste est un bon point de départ pour écarter une cause médicale et t'orienter. Une kinésithérapeute spécialisée en rééducation périnéale peut t'accompagner dans les exercices de relâchement, et une psychologue ou sexologue peut travailler sur la peur associée si elle est présente. Le combiné des deux approches donne souvent les meilleurs résultats. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver ces professionnels près de chez toi.",
        wo: "Sage-femme walla médecin généraliste ab bon point départ la ngir seetal siin médical te yóbbu la. Kinésithérapeute spécialisé rééducation périnéale mën na la ànd ci tàggat noflaay, te psychologue walla sexologue mën na liggéey ci ragal bi su amee. Boole ñaari approches yi dafay faral joxe résultats yu gëna baax. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis professionnels yii jege sa kër.",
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
    readTime: '15 min',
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
        type: 'heading',
        fr: 'Astuces à essayer en attendant la consultation',
        wo: 'Ay digal ngay jéem bul xaar consultation bi',
      },
      {
        type: 'list',
        itemsFr: [
          'Utilise un lubrifiant à base d\'eau lors des rapports : cela résout à lui seul une grande partie des douleurs légères liées à la sécheresse',
          'Prends le temps nécessaire pour les préliminaires — la lubrification naturelle demande souvent plus de temps qu\'on ne le pense',
          'Communique avec ton/ta partenaire sur les positions ou gestes qui font mal, sans te forcer à continuer',
          'Si tu ressens de l\'appréhension (peur de la douleur), en parler à ton/ta partenaire réduit souvent les tensions musculaires qui aggravent la douleur',
          'N\'hésite jamais à interrompre un rapport douloureux : ta santé et ton confort passent avant tout',
        ],
        itemsWo: [
          'Jëfandikoo lubrifiant bu ndox ci diirub jaxaan : dafay faj boppam bare ci mettit yu woyof yu aju ci noyy',
          'Jëlal jamono bu doy ngir préliminaires — noyy naturel dafay laaj lu ëpp jamono lu ñu foog',
          'Waxtaan ak sa àndandoo ci position walla jëf yuy metti, bu ñàkk force sa bopp topp',
          'Su nga yëgee ragal (tiit metit), wax ko sa àndandoo dafay faral wàññi tension muscles yiy soxorlu metit bi',
          'Bul werante mukk taxaw jaxaan buy metti : sa wér-gu-yaram ak sa jàmm moo jiitu lépp',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Avoir mal pendant les rapports, c'est normal quand on n'est pas assez « détendue ». »\n✅ Réalité : Dans la grande majorité des cas, la douleur a une cause physique identifiable et traitable — ce n'est pas une question de volonté ou de détente.\n\n❌ Mythe : « Il faut continuer malgré la douleur pour que ça devienne plus facile avec le temps. »\n✅ Réalité : Continuer malgré la douleur peut au contraire créer une appréhension qui aggrave le problème. S'arrêter et consulter est la bonne approche.\n\n❌ Mythe : « Après une excision, la douleur pendant les rapports est inévitable et ne se soigne pas. »\n✅ Réalité : Des solutions existent (chirurgie réparatrice, accompagnement spécialisé, rééducation) et méritent d'être explorées avec une équipe formée à ces questions.",
        wo: "❌ Fen : « Metti ci jaxaan, normal la bu ñàkk « détendue » lool. »\n✅ Dëgg : Ci li ëpp, metit bi am na ab siin ci yaram bu ñu mëna xam te faj — du mbir volonté walla détente.\n\n❌ Fen : « War nga topp doonte metti ngir mu gën a yomb ak jamono. »\n✅ Dëgg : Topp doonte metti mën na jur ragal buy soxorlu problème bi. Taxaw te consulter mooy jëf bu jub.\n\n❌ Fen : « Ginnaaw xarafal, metit ci jaxaan warul te mënul faj. »\n✅ Dëgg : Wàll am nañu (opération réparatrice, ndimbal spécialisé, rééducation) te yelloo nañu ñu leen seet ak équipe bu jàng mbir yii.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Une sage-femme, un médecin généraliste ou un(e) gynécologue peut chercher la cause précise, sans jugement. Selon l'origine identifiée, tu pourras être orientée vers un traitement local (mycose, sécheresse), une prise en charge de l'endométriose, une sexologue, ou une kinésithérapeute spécialisée en rééducation périnéale (utile notamment pour le vaginisme ou après un accouchement). Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
        wo: "Sage-femme, médecin généraliste walla gynécologue mën na wut siin bi, bu ñàkk atte. Ci siin bi ñu gis, mën nañu la yóbbu ci garab local (mycose, noyy), topptoo endométriose, sexologue, walla kinésithérapeute spécialisé rééducation périnéale (jariñu rawatina ngir vaginisme walla ginnaaw wàll). Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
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
    readTime: '13 min',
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
        type: 'heading',
        fr: 'Astuces pratiques au quotidien',
        wo: 'Ay digal bés bu nekk',
      },
      {
        type: 'list',
        itemsFr: [
          'Choisis un lubrifiant à base d\'eau (compatible avec les préservatifs), à appliquer généreusement avant et pendant les rapports',
          'Allonge le temps des préliminaires : la lubrification naturelle demande souvent plus de temps qu\'on ne le pense',
          'Évite les savons parfumés et les douches vaginales, qui aggravent souvent la sécheresse',
          'Bois suffisamment d\'eau et limite le tabac, qui peut assécher les muqueuses',
          'Si la sécheresse est liée à l\'allaitement ou à une contraception, sache qu\'elle est temporaire et liée à un mécanisme hormonal connu',
        ],
        itemsWo: [
          'Tànnal lubrifiant bu ndox (buy dëppoo ak préservatifs), jël ko bu bari balaa ak ci diirub jaxaan',
          'Yokk jamono préliminaires : lubrification naturel dafay laaj lu ëpp jamono lu ñu foog',
          'Moytul saabu yu am xeeñ ak douches vaginales, yuy faral soxorlu noyy bi',
          'Naan ndox bu doy te wàññi tabak, mën na wow muqueuses yi',
          'Su noyy bi aju ci nàmpal walla contraception, xam ne du sax te dafa aju ci mécanisme hormonal bu ñu xam',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « La sécheresse vaginale ne touche que les femmes ménopausées. »\n✅ Réalité : Elle touche des femmes de tout âge — allaitement, contraception hormonale, stress, ou simplement des préliminaires trop courts peuvent en être la cause.\n\n❌ Mythe : « Utiliser un lubrifiant, c'est avouer un problème dans le couple. »\n✅ Réalité : Le lubrifiant est un simple geste de confort, comme une crème hydratante pour la peau — il n'a rien à voir avec la qualité de la relation ou du désir.",
        wo: "❌ Fen : « Noyyu vagin day laal rekk jigéen yu ménopause. »\n✅ Dëgg : Dafay laal jigéen yu at mu ne — nàmpal, contraception hormonale, stress, walla préliminaires yu gàtt mën nañu ko waral.\n\n❌ Fen : « Jëfandikoo lubrifiant, day tekki problème ci sëy bi. »\n✅ Dëgg : Lubrifiant ab jëf ju yomb la ngir yomb, ni crème hydratante ngir der bi — amul lien ak qualité relation bi walla bëgg-bëgg bi.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Si la gêne persiste malgré un lubrifiant, ou si elle s'accompagne de douleurs, de brûlures ou de pertes inhabituelles, une sage-femme ou un(e) gynécologue peut chercher la cause et proposer un traitement local adapté (souvent à base d'œstrogènes en cas de cause hormonale). Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
        wo: "Su coono bi saxee doonte lubrifiant, walla àndee ak metit, brûlure walla pertes yu bon, sage-femme walla gynécologue mën na wut siin bi te digal garab local bu jub (lu bari ci œstrogènes su siin bi hormonal). Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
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
    readTime: '14 min',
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
        type: 'heading',
        fr: 'Astuces pour retrouver un équilibre',
        wo: 'Ay digal ngir delloosi natt',
      },
      {
        type: 'list',
        itemsFr: [
          'Priorise le sommeil et le repos : la fatigue chronique est l\'un des premiers freins au désir',
          'Réduis la charge mentale quand c\'est possible et partage les tâches avec ton entourage',
          'Cultive la complicité en dehors des moments intimes : gestes tendres, conversations, temps partagé sans attente',
          'Ne te compare pas à une « norme » de fréquence : le bon rythme est celui qui convient à toi et ton/ta partenaire',
          'Si la baisse coïncide avec une contraception hormonale, une grossesse ou une ménopause, sache que des solutions existent — n\'hésite pas à en parler',
        ],
        itemsWo: [
          'Jox solo nelaw ak noflaay : tàyyeel bu sax benn la ci siin bu njëkk buy tere bëgg-bëgg',
          'Wàññi coono xel su mënee te séddoo liggéey ak sa waa kër',
          'Yokk xariteef ci biti waxtu intime : jëf yu neex, waxtaan, jamono bu ñu bokk bu ñàkk yaakaar',
          'Bul comparé sa bopp ak « norme » ci ñaata yoon : rythme bu baax mooy bi la yeggi yaw ak sa àndandoo',
          'Su wàññiku bi àndee ak contraception hormonale, gàtt walla ménopause, xam ne wàll am nañu — bul werante ci wax ko',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Une baisse de désir signifie que le couple ne fonctionne plus. »\n✅ Réalité : Le désir fluctue naturellement dans toute relation durable, sous l'effet de la fatigue, des hormones ou du quotidien. Cela ne remet pas en cause l'amour ou l'attirance.\n\n❌ Mythe : « Le manque de désir est toujours d'origine psychologique. »\n✅ Réalité : Des causes physiques (thyroïde, contraception, ménopause, certains médicaments) sont fréquentes et méritent d'être recherchées avant de conclure à une cause uniquement psychologique.\n\n❌ Mythe : « Si on s'aime, le désir devrait rester constant avec le temps. »\n✅ Réalité : Le désir évolue avec les étapes de la vie (parentalité, âge, stress). Ces variations sont normales et se travaillent, elles ne signifient pas une fin de l'amour.",
        wo: "❌ Fen : « Wàññiku bëgg-bëg day tekki sëy bi liggéeyu ci. »\n✅ Dëgg : Bëgg-bëg dafay soppiku naturellement ci relation bu ne bu sax, ci effet tàyyeel, hormones walla dund gu bés bu nekk. Loolu du feetal mbëggeel walla yaram.\n\n❌ Fen : « Ñàkk bëgg-bëg, dafay bawoo ci xel rekk. »\n✅ Dëgg : Siin yu yaram (thyroïde, contraception, ménopause, yenn garab) dañu bari te yelloo nañu ñu leen wut balaa ñu wax lu xel rekk.\n\n❌ Fen : « Su nu bëggante, bëgg-bëgg war na des ci lu ne ak jamono. »\n✅ Dëgg : Bëgg-bëgg dafay soppiku ak étapes dund (yaay/baay, at, stress). Coppite yii normal lañu te dañu leen mëna liggéey, duñu tekki jeexitalu mbëggeel.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Un médecin généraliste ou une sage-femme peut vérifier une cause hormonale (thyroïde, contraception) par une simple prise de sang. Si la baisse de désir est liée à la relation, une conseillère conjugale ou un(e) sexologue peut aider le couple à en discuter. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver la bonne personne près de chez toi.",
        wo: "Médecin généraliste walla sage-femme mën na seetal siin hormonal (thyroïde, contraception) ak benn jël deret bu yomb. Su wàññiku bëgg-bëgg aju ci relation bi, conseillère conjugale walla sexologue mën na dimbali sëy bi waxtaane ko. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis moroom bu jub jege sa kër.",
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
    readTime: '15 min',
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
        type: 'heading',
        fr: 'Astuces pour avancer à ton rythme',
        wo: 'Ay digal ngir dox ci sa rythme',
      },
      {
        type: 'list',
        itemsFr: [
          'Tu n\'es pas obligée de tout raconter en détail pour recevoir des soins : décrire ce que tu ressens suffit à démarrer une prise en charge',
          'Si un premier soignant ne semble pas formé à ces questions, tu as le droit d\'en chercher un autre, plus spécialisé',
          'Pour les rapports douloureux, un lubrifiant et une communication ouverte avec le/la partenaire aident souvent en complément d\'un suivi médical',
          'Pendant une grossesse, informe ta sage-femme dès le début : cela permet d\'anticiper l\'accouchement dans de bonnes conditions',
          'Un soutien psychologique peut t\'aider à traverser un vécu émotionnel difficile, à tout moment de ta vie, pas seulement au moment des faits',
        ],
        itemsWo: [
          'Doo war a wax lépp ci détail ngir am faj : wax li nga yëg doy na ngir tàmbali topptoo',
          'Su soignant bu njëkk feeñul ku jàng mbir yii, am nga droit wut beneen, ku gëna spécialisé',
          'Ngir jaxaan yuy metti, lubrifiant ak waxtaan bu ubbeeku ak sa àndandoo dañuy faral dimbali ci kanam suivi médical',
          'Ci diirub gàtt, xamal sa sage-femme li dale njëkk : loolu dafay tax waajal wàll bi ci njekk yu baax',
          'Ndimbal xel mën na la dimbali jaar ci xel bu metti, ci at mu ne ci sa dund, du rekk ci waxtu mbir mi amee',
        ],
      },
      {
        type: 'text',
        fr: "❌ Idée reçue : « L'excision est irréversible, rien ne peut être fait. »\n✅ Réalité : De nombreuses complications (douleurs, difficultés urinaires, accouchement) peuvent être soulagées ou traitées, et une chirurgie réparatrice existe dans certains cas — même si elle ne « répare » pas tout, elle peut réduire des douleurs et complications significatives.\n\n❌ Idée reçue : « En parler à un soignant, c'est trahir sa famille ou sa communauté. »\n✅ Réalité : Parler de sa santé à un professionnel de santé, tenu au secret médical, ne concerne que le soin — ce n'est ni une accusation ni une trahison.\n\n❌ Idée reçue : « Toutes les femmes excisées vivent la même chose. »\n✅ Réalité : Le vécu varie énormément selon le type de mutilation, l'âge, le contexte et la personne. Chaque situation mérite une écoute individualisée, sans généralisation.",
        wo: "❌ Xalaat bu bawoo fen : « Xarafal, mënul dellu, amul lu ñu mëna def. »\n✅ Dëgg : Jafe-jafe yu bare (metit, jafe-jafe saw, wàll) mën nañu leen dalal walla faj, te opération réparatrice am na ci ay jataay — doonte du « delloosi » lépp, mën na wàññi metit ak jafe-jafe yu am solo.\n\n❌ Xalaat bu bawoo fen : « Wax ko soignant, day tekki wor sa njaboot walla sa communauté. »\n✅ Dëgg : Wax sa wérgu-yaram professionnel santé, buñ teg sekk médical, sa wér rekk la aju ci — du accusation te du wor.\n\n❌ Xalaat bu bawoo fen : « Jigéen ñépp ñu xarafal dañuy dund lu bokk. »\n✅ Dëgg : Li ñu dund dafay wuute lool ci xeetu xarafal, at, contexte ak nit ki. Jataay bu nekk yelloo na déglu bu ci aju, bu ñàkk généraliser.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Une sage-femme ou un centre de santé formé à ces questions peut t'accueillir avec discrétion et t'orienter selon tes besoins : gynécologue pour les complications physiques, chirurgien(ne) pour une éventuelle réparation, psychologue pour le soutien émotionnel. Des associations spécialisées dans l'accompagnement post-excision existent également et proposent souvent un accueil confidentiel et gratuit. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver la bonne personne près de chez toi.",
        wo: "Sage-femme walla centre de santé bu jàng mbir yii mën na la nangu ci kumpa te yóbbu la ci sa soxla : gynécologue ngir jafe-jafe yaram, chirurgien ngir léegi réparation, psychologue ngir ndimbal xel. Associations spécialisées ci ndimbal post-excision am nañu itam te faral dañuy jox nangu bu sekk te gratuit. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis nit ku jub jege sa kër.",
      },
      {
        type: 'tip',
        fr: "Si tu ressens des douleurs, une gêne ou simplement le besoin d'en parler, une sage-femme ou un centre de santé peut t'orienter avec discrétion. Le répertoire de médecins de l'application peut t'aider à trouver la bonne personne.",
        wo: "Su nga yëg metit, coono walla soxla wax ko rekk, jiganaaw walla centre bu wér mën na la jubbanti ci kumpa. Répertoire des médecins ci application bi mën na la dimbali gis nit ku jaxaan.",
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
    readTime: '14 min',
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
        type: 'heading',
        fr: 'Astuces pour éviter les récidives',
        wo: 'Ay digal ngir fañ mu dellusi',
      },
      {
        type: 'list',
        itemsFr: [
          'Porte des sous-vêtements en coton et évite les matières synthétiques trop serrées',
          'Change de sous-vêtement rapidement après une baignade ou une transpiration importante',
          'Évite le sucre en excès si les mycoses sont fréquentes : il peut favoriser leur développement',
          'N\'utilise jamais de savon parfumé ou de douche vaginale, même « pour prévenir » les mycoses',
          'Si un traitement antibiotique t\'est prescrit, demande si un traitement antifongique préventif est nécessaire en parallèle, surtout si tu as des antécédents de mycoses récidivantes',
        ],
        itemsWo: [
          'Sol sous-vêtements coton te moytul matières synthétiques yu wex lool',
          'Soppi sous-vêtement gaaw ginnaaw féey walla sey bu bari',
          'Moytul sucre bu ëpp su mycoses yi barewoon : mën na yombal seen sax',
          'Bul jëfandikoo mukk saabu bu am xeeñ walla douche vaginale, doonte « ngir fagaru » mycoses yi',
          'Su ñu la digal antibiotique, laajal ndax garab antifongique préventif soxla na ci kanam, rawatina su nga am antécédents mycoses yuy delluwaat',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « La mycose est une IST attrapée avec un partenaire. »\n✅ Réalité : La mycose n'est pas une infection sexuellement transmissible — elle vient d'un déséquilibre de la flore vaginale et peut survenir sans aucun rapport sexuel.\n\n❌ Mythe : « Se laver plus souvent élimine la mycose plus vite. »\n✅ Réalité : Se laver davantage, surtout avec des produits agressifs, aggrave le déséquilibre et peut prolonger l'épisode.\n\n❌ Mythe : « Une mycose qui revient souvent est juste « de malchance », rien à faire. »\n✅ Réalité : Des mycoses récidivantes (plus de 4 par an) méritent une consultation pour en chercher la cause (diabète non contrôlé, immunité affaiblie, contraception) et adapter le traitement.",
        wo: "❌ Fen : « Mycose ab IST la buñ am ci àndandoo. »\n✅ Dëgg : Mycose du IST — dafay bawoo ci jubadi flore vaginale te mën na am bu ñàkk benn jaxaan.\n\n❌ Fen : « Raxas ëpp dafay dindi mycose gaaw. »\n✅ Dëgg : Raxas ëpp, rawatina ak produits yu metti, dafay soxorlu jubadi bi te mën na yàgg jamono mycose bi.\n\n❌ Fen : « Mycose buy delluwaat bu bari, ay malchance rekk, amul lu ñu mëna def. »\n✅ Dëgg : Mycoses yuy delluwaat (ëpp 4 ci at) yelloo nañu consultation ngir wut siin bi (diabète bu ñu toppul, immunité bu néew, contraception) te jubbanti garab bi.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Une sage-femme, un médecin généraliste ou un(e) gynécologue peut confirmer le diagnostic et prescrire un traitement antifongique adapté. En cas de mycoses très fréquentes, une consultation permet de chercher une cause sous-jacente. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
        wo: "Sage-femme, médecin généraliste walla gynécologue mën na wóoral diagnostic bi te digal garab antifongique bu jub. Su mycoses yi barewoon lool, consultation mën na wut siin bu ci ëmb. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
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
    readTime: '13 min',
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
        type: 'heading',
        fr: 'Astuces pour prévenir les cystites à répétition',
        wo: 'Ay digal ngir fagaru cystites yuy delluwaat',
      },
      {
        type: 'list',
        itemsFr: [
          'Bois environ 1,5 à 2L d\'eau par jour, plus en saison chaude',
          'Urine dès que le besoin se fait sentir, sans te retenir, et vide bien ta vessie',
          'Urine systématiquement après un rapport sexuel : cela évacue les bactéries qui auraient pu remonter',
          'Essuie-toi toujours d\'avant en arrière aux toilettes',
          'Évite le port prolongé de vêtements humides ou trop serrés',
          'En cas de cystites très fréquentes (plus de 3-4 par an), parles-en à ton médecin : des solutions préventives existent (canneberge, probiotiques, parfois antibiotique préventif)',
        ],
        itemsWo: [
          'Naanal li tollu 1,5 ba 2L ndox ci bés, gën a bari ci jamono tàng',
          'Saw bu bëgge, bul téye sa bopp, te wéral bu baax sa vessie',
          'Saw saa su ne ginnaaw jaxaan : dafay génne bactéries yu mëna yéeg',
          'Fomp saa su nekk kanam jëm ginnaaw ci wanag',
          'Moytul sol yére yu tooy walla yu wex lu yàgg',
          'Su cystites yi barewoon (ëpp 3-4 ci at), waxal ko sa dokkeer : wàll fagaru am nañu (canneberge, probiotiques, léegi antibiotique préventif)',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Les infections urinaires ne touchent que les personnes peu hygiéniques. »\n✅ Réalité : L'anatomie féminine (urètre court, proximité avec le vagin et l'anus) explique la fréquence des cystites, indépendamment de l'hygiène. Les rapports sexuels sont d'ailleurs un facteur déclenchant fréquent, sans lien avec la propreté.\n\n❌ Mythe : « Le jus de cranberry guérit une cystite en cours. »\n✅ Réalité : La canneberge peut aider à prévenir les récidives, mais elle ne remplace pas un traitement antibiotique pour une infection déjà installée.\n\n❌ Mythe : « Si les symptômes s'améliorent, on peut arrêter le traitement avant la fin. »\n✅ Réalité : Il faut toujours terminer la cure d'antibiotique prescrite, même si tu te sens mieux avant, pour éviter une rechute ou une résistance bactérienne.",
        wo: "❌ Fen : « Feebaru saw dañuy laal rekk ñi propre-ul. »\n✅ Dëgg : Anatomie jigéen (urètre bu gàtt, jege vagin ak anus) moo firndeel bari cystites yi, du aju ci hygiène. Jaxaan itam ab siin bu bari la, du aju ci propre.\n\n❌ Fen : « Jus cranberry dafay faj cystite bu ne. »\n✅ Dëgg : Canneberge mën na dimbali fagaru delluwaat, waaye du wuutu garab antibiotique ngir infection bu ne wóor.\n\n❌ Fen : « Su siin yi gën, mën nga dakkal garab bi balaa mu jeex. »\n✅ Dëgg : War nga jeexal saa antibiotique bu ñu la digal, doonte nga yëgee gën balaa, ngir moytu delluwaat walla résistance bactérienne.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Une sage-femme, un médecin généraliste ou un centre de santé peut confirmer le diagnostic (souvent avec une simple bandelette urinaire) et prescrire un traitement rapide. En cas de cystites très fréquentes, une consultation avec un(e) urologue ou un(e) gynécologue permet de chercher une cause sous-jacente. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
        wo: "Sage-femme, médecin généraliste walla centre de santé mën na wóoral diagnostic bi (lu bari ak bandelette urinaire bu yomb) te digal garab bu gaaw. Su cystites yi barewoon lool, consultation ak urologue walla gynécologue mën na wut siin bu ci ëmb. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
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
    readTime: '15 min',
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
        fr: "Le syndrome des ovaires polykystiques (SOPK) est un déséquilibre hormonal fréquent, qui touche environ 1 femme sur 10. Il vient d'une production un peu excessive d'hormones masculines (androgènes) par les ovaires, ce qui perturbe l'ovulation. Il peut se manifester par des règles irrégulières ou absentes, une pilosité plus marquée sur le visage ou le corps, de l'acné persistante à l'âge adulte, une prise de poids, ou des difficultés à tomber enceinte. Chaque femme le vit différemment : certaines n'ont presque aucun symptôme visible, d'autres cumulent plusieurs signes. Le nom « ovaires polykystiques » peut inquiéter, mais il ne s'agit pas de kystes dangereux : ce sont de petits follicules immatures visibles à l'échographie, pas des tumeurs.",
        wo: "Feebaru ovaires polykystiques (SOPK) mooy jubadi bu hormones bu bare, buy laal li tollu benn jigéen ci 10. Dafay bawoo ci production bu ëpp tuuti hormones góor (androgènes) ci ovaires yi, loolu day jaxase ovulation bi. Mën na feeñ ci weer yu jubadi walla yu ñàkk, karaw bu ëpp ci kanam walla yaram, acné buy dëkk ba mag, yokku peesu, walla jafe-jafe ci ëmb. Jigéen ju nekk dafay ko dund ci beneen anam : yenn du am siin bu feeñ, yenn dañuy am bare siin. Tur wi « ovaires polykystiques » mën na tiit, waaye du kyste yu am doole : follicules yu ndaw yu ñàkk mat lañu, ñu ñu gis ci échographie, du tumeurs.",
      },
      {
        type: 'heading',
        fr: 'Pourquoi consulter et comment se fait le diagnostic',
        wo: 'Lu tax ngay seetu ak naka ñuy xam feebar bi',
      },
      {
        type: 'text',
        fr: "Un diagnostic repose généralement sur trois éléments (au moins deux suffisent) : des cycles irréguliers ou absents, des signes d'excès d'androgènes (acné, pilosité, à l'examen ou à la prise de sang), et l'aspect des ovaires à l'échographie. Bien suivi, le SOPK se gère très bien : les cycles, la peau et la fertilité peuvent s'améliorer nettement. Il est aussi lié, à long terme, à un risque accru de diabète de type 2 et de troubles cardiovasculaires, qu'un suivi médical régulier permet de prévenir ou de dépister tôt — ce n'est pas une fatalité, c'est une bonne raison de plus de se faire suivre.",
        wo: "Xam feebar bi dafay tegu ci ñatti mbir (ñaar doy na) : weer yu jubadi walla yu ñàkk, siin androgènes yu bare (acné, karaw, ci seetukaay walla jël deret), ak melokaanu ovaires yi ci échographie. Su ñu ko toppee bu baax, SOPK mën nañu ko yóbbu bu baax lool : weer yi, der bi ak xàjjeeti mën nañu gën bu wér. Ñu ngi ko boole itam, ci lu yàgg, ak risque bu yokku ci sukkar type 2 ak feebar xol — loolu du wóor te du dara, waaye dafa ab njariñ ngir ñu topptoo bu sax.",
      },
      {
        type: 'heading',
        fr: 'Comment le SOPK se gère au quotidien',
        wo: 'Naka ñuy yóbbu SOPK bés bu nekk',
      },
      {
        type: 'list',
        itemsFr: [
          'Alimentation : privilégie céréales complètes (fonio, mil), légumineuses, poissons, légumes verts ; limite le sucre et les aliments transformés qui aggravent la résistance à l\'insuline',
          'Activité physique régulière : même 30 minutes de marche par jour aide à réguler les hormones et le poids',
          'Traitement hormonal (pilule contraceptive) : régularise les cycles et réduit acné et pilosité, prescrit selon ta situation',
          'Metformine : peut être proposée en cas de résistance à l\'insuline associée',
          'Clomifène ou autres traitements de fertilité : si tu essaies de concevoir et que l\'ovulation ne se fait pas naturellement',
          'Soins dermatologiques ou épilation ciblée : pour gérer acné et pilosité au quotidien, en complément du traitement de fond',
        ],
        itemsWo: [
          'Lekk : tànnal céréales complètes (fonio, sanyo), légumineuses, jën, légumes verts ; wàññi sucre ak aliments transformés yuy soxorlu résistance insuline bi',
          'Jëf yaram bu sax : doonte 30 minutes dox ci bés dafay dimbali réguler hormones ak peesu',
          'Garab hormonal (pilule contraceptive) : dafay réguler weer yi te wàññi acné ak karaw, ñu koy digal ci sa nekkin',
          'Metformine : mën nañu la ko digal su résistance insuline bi am na',
          'Clomifène walla yeneen garab fertilité : su nga di jéem am doom te ovulation bi amul ci anam naturel',
          'Soins dermatologiques walla épilation : ngir yóbbu acné ak karaw bés bu nekk, ci kanam garab bi mag',
        ],
      },
      {
        type: 'heading',
        fr: 'Astuces pour mieux vivre avec le SOPK',
        wo: 'Ay digal ngir dund bu baax ak SOPK',
      },
      {
        type: 'list',
        itemsFr: [
          'Tiens un suivi de tes cycles (dans l\'app SaxalWér) pour repérer les patterns et faciliter le dialogue avec ta professionnelle',
          'Ne culpabilise pas sur ton poids : le SOPK peut rendre la perte de poids plus difficile, ce n\'est pas un manque de volonté',
          'Entoure-toi de soutien : parler du SOPK, y compris de son impact sur l\'estime de soi (acné, pilosité), aide à mieux le vivre',
          'Si tu envisages une grossesse, parles-en tôt à ta gynécologue : de nombreuses femmes avec un SOPK conçoivent, parfois avec une aide médicale simple',
          'Sois patiente : les changements d\'hygiène de vie prennent plusieurs mois avant de montrer des effets sur les cycles et la peau',
        ],
        itemsWo: [
          'Topptoo say cycles (ci app SaxalWér) ngir gis patterns yi te yombal waxtaan ak sa jiganaaw',
          'Bul jàppe sa bopp bàkkaar ci sa peesu : SOPK mën na tax wàññi peesu jafe, du ñàkk volonté',
          'Wërale sa bopp ak ndimbal : wax ci SOPK, boole ci impact ci estime de soi (acné, karaw), dafay dimbali ko gën a dund',
          'Su nga di xalaat ci am doom, waxal léegi sa gynécologue : jigéen yu bare yu am SOPK dañuy am doom, léegi ak ndimbal médical bu yomb',
          'Muñal sa bopp : coppite dundin dafay laaj ay weer laata ñu gis effet ci cycles yi ak der bi',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Le SOPK signifie qu'on ne peut jamais avoir d'enfant. »\n✅ Réalité : Le SOPK est l'une des causes les plus fréquentes d'infertilité mais aussi l'une des plus traitables — de nombreuses femmes avec un SOPK ont des grossesses, naturellement ou avec une aide médicale simple.\n\n❌ Mythe : « Le SOPK, c'est juste être un peu en surpoids, il suffit de perdre du poids pour le guérir. »\n✅ Réalité : Toutes les femmes atteintes de SOPK n'ont pas de surpoids, et le SOPK est avant tout hormonal — perdre du poids peut améliorer les symptômes mais ne « guérit » pas la condition.\n\n❌ Mythe : « Si mes cycles sont irréguliers, ce n'est pas grave, ça ne veut pas forcément dire SOPK. »\n✅ Réalité : C'est vrai que des cycles irréguliers ont plusieurs causes possibles, mais s'ils persistent plusieurs mois, une consultation permet d'en identifier la cause et d'agir tôt.",
        wo: "❌ Fen : « SOPK day wone ne doo mëna am doom mukk. »\n✅ Dëgg : SOPK mooy benn ci siin yi gëna bari ci ñàkk doom waaye itam benn ci yi gëna mëna faj — jigéen yu bare yu am SOPK dañuy am doom, ci anam naturel walla ak ndimbal médical bu yomb.\n\n❌ Fen : « SOPK, mooy rekk am tuuti peesu bu ëpp, doy na wàññi peesu ngir faj ko. »\n✅ Dëgg : Du jigéen yépp yu am SOPK yu am peesu bu ëpp, te SOPK mooy njëkk hormonal — wàññi peesu mën na yombal symptômes yi waaye du « faj » condition bi.\n\n❌ Fen : « Su sama weer yu jubadi, amul solo, du wóor ne SOPK la. »\n✅ Dëgg : Dëgg la ne weer yu jubadi am na bare siin yu mën, waaye su dëkkee ay weer, consultation mën na xam siin bi te jëf gaaw.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Une sage-femme ou un médecin généraliste peut faire un premier bilan si tu remarques des cycles irréguliers, de l'acné inhabituelle ou une pilosité qui augmente. Pour un diagnostic complet et un suivi adapté, une consultation avec un(e) gynécologue ou un(e) endocrinologue est recommandée, surtout si tu as un projet de grossesse ou si les symptômes sont marqués. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une professionnelle formée au suivi du SOPK près de chez toi.",
        wo: "Sage-femme walla médecin généraliste mën na def bilan bu njëkk su nga gisee weer yu jubadi, acné bu bees walla karaw buy yokku. Ngir diagnostic bu mat ak topptoo bu jaxaan, consultation ak gynécologue walla endocrinologue lañu digal, rawatina su nga am projet doom walla symptômes yi bari. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis professionnel bu xam SOPK jege sa kër.",
      },
      {
        type: 'tip',
        fr: "Une alimentation équilibrée, un peu d'activité physique et un suivi régulier font une vraie différence. Si tu enchaînes cycles irréguliers et autres signes, parles-en : le SOPK est fréquent et bien connu des professionnelles, tu n'as aucune raison d'avoir honte d'en parler.",
        wo: "Lekk bu natt, tuuti tàggat-yaram ak topptoo bu sax dañuy soppi lu bare. Su weer yu jubadi ak yeneen kàddu di la topp, wax ko : SOPK dafa bare te jiganaaw yi xam nañu ko bu baax, amoo benn kersa ngir wax ko.",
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
    readTime: '14 min',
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
        type: 'heading',
        fr: 'Astuces pour être prise au sérieux et faire avancer le diagnostic',
        wo: 'Ay digal ngir ñu jàppe la bu wóor te faj diagnostic bi',
      },
      {
        type: 'list',
        itemsFr: [
          'Note dans un carnet ou l\'application chaque épisode de douleur : date, intensité, ce qui la déclenche, son impact (jours d\'école ou de travail manqués, antidouleurs pris)',
          'Si un premier soignant minimise ta douleur, tu as le droit de demander un deuxième avis — cela n\'est pas un manque de respect envers lui',
          'Viens accompagnée en consultation si cela t\'aide à te sentir plus confiante pour exprimer ce que tu vis',
          'Demande explicitement une échographie pelvienne si elle n\'est pas proposée spontanément après plusieurs consultations pour douleurs',
          'Rejoins une communauté de femmes concernées par l\'endométriose : constater que d\'autres vivent la même chose est souvent un vrai soulagement',
        ],
        itemsWo: [
          'Bindal ci carnet walla application bi jamono mettit yu nekk : bés, dooleem, li koy jur, impact bi (bés daara walla liggéey yu nga ñàkk, garab yu nga jël)',
          'Su soignant bu njëkk wàññee solo sa metit, am nga droit laaj beneen xalaat — du ñàkk teraanga ci moom',
          'Ñëwal ak ku la wóolu ci consultation su loolu lay dimbali nga am kóolute ngir wax li ngay dund',
          'Laajal bu leer échographie pelvienne su ñu la ko digalul boppam ginnaaw bare consultations pour mettit',
          'Duggal ci communauté jigéen ñu am endométriose : gis ne ñeneen dañu ko dund itam, dafay faral soulager lool',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Si les examens de base (échographie simple) sont normaux, c'est que la douleur n'a pas de cause réelle. »\n✅ Réalité : L'endométriose est parfois invisible à l'échographie standard et nécessite une échographie spécialisée ou une IRM pour être détectée. Un premier examen normal ne clôt pas la recherche.\n\n❌ Mythe : « On ne peut rien faire avant d'avoir un diagnostic confirmé par chirurgie. »\n✅ Réalité : Un traitement (hormonal, antalgique) peut souvent être proposé dès la forte suspicion clinique, sans attendre une confirmation chirurgicale systématique.\n\n❌ Mythe : « Puisque c'est fréquent, ce n'est pas si grave. »\n✅ Réalité : La fréquence de l'endométriose ne diminue en rien la légitimité de la souffrance qu'elle cause — fréquent ne veut pas dire anodin.",
        wo: "❌ Fen : « Su seetukaay yu njëkk (échographie bu yomb) baaxee, day tekki metit bi amul siin bu wóor. »\n✅ Dëgg : Endométriose léegi-léegi mënul feeñ ci échographie standard te laaj echographie spécialisé walla IRM ngir ko gis. Benn seetukaay bu baax du jeexal wut bi.\n\n❌ Fen : « Amul lu ñu mëna def balaa diagnostic wóoral ci opération. »\n✅ Dëgg : Garab (hormonal, antalgique) mën na ñu ko digal ci njort bu tar, du xaar wóoral opération bu wóor.\n\n❌ Fen : « Ndax dafa bare, du lu réy. »\n✅ Dëgg : Bari bu endométriose du wàññi solo mettit bi mu jur — bari du tekki lu néew.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Commence par une sage-femme ou un médecin généraliste avec ton carnet de douleurs. Si l'endométriose est suspectée ou si tu sens que tu n'es pas prise au sérieux, demande une orientation vers un(e) gynécologue, idéalement sensibilisé(e) à cette maladie. Des centres de référence spécialisés en endométriose existent également pour les cas complexes. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
        wo: "Tàmbalil ak sage-femme walla médecin généraliste ak sa carnet mettit. Su ñu njortee endométriose walla nga yëgee ñu jàppewu la bu wóor, laajal ndimbal jëm ci gynécologue, li gëna baax ku xam feebar bi. Centres référence yu spécialisé ci endométriose am nañu itam ngir cas yu jafe. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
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
    readTime: '13 min',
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
      {
        type: 'heading',
        fr: 'Astuces pour une hygiène intime vraiment saine',
        wo: 'Ay digal ngir setalu séy bu wér',
      },
      {
        type: 'list',
        itemsFr: [
          'Un lavage externe à l\'eau, une fois par jour, est amplement suffisant — pas besoin de rituels compliqués',
          'Vérifie la composition des produits que tu utilises : plus la liste est courte et simple, mieux c\'est en général',
          'Change de sous-vêtements chaque jour et privilégie le coton, qui laisse respirer la peau',
          'Pendant les règles, change ta protection régulièrement, quel que soit le type utilisé',
          'Ne te fie pas au marketing qui associe parfum et propreté : ce sont deux choses différentes',
        ],
        itemsWo: [
          'Raxas biti ak ndox, benn yoon ci bés, doy na — soxlawoo rituels yu jafe',
          'Seetal composition produits yi ngay jëfandikoo : su liste bi gënee gàtt te yomb, li ëpp mooy baax',
          'Soppi sous-vêtements bés bu nekk te tànnal coton, buy bàyyi der bi noyyi',
          'Ci diirub règles, coppite sa protection bu sax, du feetal xeetu protection biy jëfandikoo',
          'Bul wóolu marketing biy boole xeeñ ak set : ñaari mbir yu wuute lañu',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Les produits « spécial hygiène intime » (savons parfumés, sprays, lingettes) sont nécessaires pour être vraiment propre. »\n✅ Réalité : Ces produits sont souvent plus irritants qu'utiles. L'eau et un savon doux au pH neutre suffisent amplement.\n\n❌ Mythe : « Une odeur, même légère, signifie qu'il faut se laver davantage. »\n✅ Réalité : Se laver plus souvent ne fait qu'aggraver le déséquilibre. Une odeur qui change nettement mérite une consultation, pas un lavage supplémentaire.\n\n❌ Mythe : « Les produits « resserrants » ou éclaircissants améliorent la santé intime. »\n✅ Réalité : Ces produits n'ont aucune justification médicale et présentent des risques d'irritation et de déséquilibre de la flore, sans aucun bénéfice de santé prouvé.",
        wo: "❌ Fen : « Produits « spécial hygiène intime » (saabu yu am xeeñ, sprays, lingettes) yelloo nañu ngir set bu wóor. »\n✅ Dëgg : Produits yii dañuy faral metti lu ëpp lu ñuy jariñ. Ndox ak saabu bu neex ci pH neutre doy na.\n\n❌ Fen : « Xet, doonte bu woyof, day tekki war nga raxas ëpp. »\n✅ Dëgg : Raxas ëpp dafay rekk soxorlu jubadi bi. Xet buy soppikoo bu baax yelloo na consultation, du raxas bu ci topp.\n\n❌ Fen : « Produits « ñeewal » walla éclaircissants dañuy baaxal wér intime bi. »\n✅ Dëgg : Produits yii amuñu benn justification médicale te am nañu risque irritation ak jubadi flore bi, bu ñàkk njariñ wér bu ñu wóoral.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Si tu as un doute sur un produit ou une pratique, ou si tu remarques un changement inhabituel, une sage-femme, un médecin généraliste ou un(e) gynécologue peut te conseiller sans jugement. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver une consultation près de chez toi.",
        wo: "Su nga amee werante ci produit walla pratique, walla nga gisee coppite bu bees, sage-femme, médecin généraliste walla gynécologue mën na la digal bu ñàkk atte. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.",
      },
    ],
  },
  {
    id: 127,
    category: 'Grossesse',
    categoryWo: 'Gàtt',
    lifeStage: 'Maternité',
    lifeStageWo: 'Yaayam',
    lifeSituations: ['pregnant', 'trying'],
    ageRange: 'all',
    title: 'Grossesse trimestre par trimestre : à quoi s\'attendre',
    titleWo: 'Gàtt bi ci ñetti trimestre : lu ngay xaar',
    description:
      "Les grandes étapes du premier, deuxième et troisième trimestre : ce qui change dans ton corps, chez bébé et les rendez-vous à ne pas manquer.",
    descriptionWo:
      "Ëtape yu mag ci trimestre bu njëkk, bu ñaareel ak bu ñetteel : lu soppeeku ci sa yaram, ci doom bi ak rendez-vous yi war a am.",
    stage: 'pregnant',
    audio: false,
    readTime: '15 min',
    author: 'Sage-femme Aminata Ndiaye',
    authorWo: 'Sage-femme Aminata Ndiaye',
    rating: 4.8,
    readers: 0,
    featured: false,
    tags: ['Grossesse', 'Maternité', 'Trimestre', 'Suivi prénatal'],
    tagsWo: ['Gàtt', 'Yaayam', 'Trimestre', 'Suivi prénatal'],
    content: [
      { type: 'heading', fr: 'Premier trimestre (0-13 semaines) : la formation', wo: 'Trimestre bu njëkk (0-13 semaine) : sos gi' },
      {
        type: 'text',
        fr: "C'est la période où ton corps s'adapte le plus vite : fatigue intense, seins sensibles, nausées (pas seulement le matin), envie fréquente d'uriner, parfois une légère anxiété face à ce grand changement. Chez bébé, tous les organes principaux se forment progressivement — le cœur commence à battre dès la 6e semaine environ. Émotionnellement, c'est souvent une période d'ambivalence : joie et inquiétude peuvent cohabiter, surtout si la grossesse était inattendue. La première consultation prénatale doit avoir lieu avant 12 semaines, avec un bilan sanguin complet et souvent la première échographie de datation.",
        wo: "Loolu mooy waxtu bi sa yaram di soppeeku gën a gaaw : tàyyeel bu tar, sino yu metti, nausées (du rekk ci suba), yónnee bu yagg, yenn yoon jaaxle bu woyof ci coppite bu réy bii. Ci doom bi, organes yu mag yépp ñuy sos ndànk-ndànk — xol bi dafay tàmbali dogu li dale ci 6e semaine. Ci wàllu xel, ci lu bari mooy waxtu bu bég ak jaaxle di bokk, rawatina su gàtt gi doonoo lu ñu xalaatoowul. Consultation prénatale bu njëkk war na am balaa 12 semaine, ak bilan sanguin bu mat te ci lu bari njëkk échographie bu datation.",
      },
      { type: 'heading', fr: 'Deuxième trimestre (14-27 semaines) : le regain d\'énergie', wo: 'Trimestre bu ñaareel (14-27 semaine) : dellusi bu doole' },
      {
        type: 'text',
        fr: "Souvent la période la plus confortable : les nausées s'estompent progressivement, l'énergie revient, l'appétit aussi. Tu peux commencer à sentir bébé bouger vers 18-20 semaines (parfois plus tôt si c'est déjà une grossesse ultérieure) — un moment souvent très émouvant. C'est le moment de l'échographie morphologique (vers 22 semaines), qui vérifie en détail le bon développement des organes de bébé et permet, si tu le souhaites, de connaître son sexe. La peau du ventre peut démanger en s'étirant ; hydrater sa peau régulièrement (beurre de karité, huiles) aide au confort, même si cela ne prévient pas totalement les vergetures.",
        wo: "Ci ëpp mooy waxtu bi gën a woyof : nausées yi dañuy wàcc ndànk-ndànk, doole bi dellusi, xiif bi itam. Mën nga tàmbali xam doom bi di jëfandiku ci 18-20 semaine (yenn yoon gën bu njëkk su fekkee gàtt bu ñaareel la) — waxtu buy faral di soppeeku xol. Loolu mooy waxtu échographie morphologique (ci 22 semaine), buy seet ci detail ni organes bu doom bi di màgge te man na, su ko bëggee, xam sexe bi. Der bu biir bi mën na jarax bu koy yaatu ; sang der bi ci lu sax (beurre karité, huile) dafay dimbali confort, doonte du tere vergetures ci lu mat.",
      },
      { type: 'heading', fr: 'Troisième trimestre (28-40 semaines) : la préparation', wo: 'Trimestre bu ñetteel (28-40 semaine) : waajal gi' },
      {
        type: 'text',
        fr: "Bébé grossit vite et prend du poids chaque semaine, ce qui peut ramener fatigue, mal de dos, jambes lourdes et essoufflement (l'utérus comprime les poumons). Les consultations deviennent plus fréquentes (toutes les 2 semaines après 7 mois, puis chaque semaine en fin de grossesse) pour surveiller la position de bébé, sa croissance et préparer l'accouchement. C'est le moment de finaliser ton plan de naissance, ta valise de maternité (vers le 8e mois) et de te renseigner sur les signes annonçant le travail (contractions régulières, perte des eaux, perte du bouchon muqueux).",
        wo: "Doom bi dafay màgge gaaw te yokku diir ci semaine bu nekk, loolu mën na indi tàyyeel, metitu ginnaaw, tànk yu diis ak yaxantu (utérus bi dafay wuti poumons yi). Consultations yi ñuy yokku (bu ne 2 semaine gannaaw 7 weer, ba mujj bés bu nekk ci mujjug gàtt gi) ngir seetaan position doom bi, croissance-am te waajal wuute bi. Loolu mooy waxtu ngir jeexal sa plan de naissance, sa valise maternité (ci 8e mois) te xam signes yi wone travail bi (contractions yu sax, perte des eaux, perte du bouchon muqueux).",
      },
      {
        type: 'heading',
        fr: 'Astuces pour bien vivre chaque trimestre',
        wo: 'Njariñ ngir gën a dund trimestre bu nekk',
      },
      {
        type: 'list',
        itemsFr: [
          '1er trimestre : accepte de ralentir, dors dès que possible, garde des biscuits secs près du lit contre les nausées matinales',
          '2e trimestre : profite de ce regain d\'énergie pour faire de l\'activité physique douce et préparer les démarches administratives',
          '3e trimestre : surélève tes jambes le soir, dors sur le côté gauche, prépare ton sac de maternité dès le 8e mois pour ne rien faire dans la précipitation',
          'À tout moment : n\'hésite pas à demander de l\'aide pour les tâches du quotidien — ce n\'est pas un signe de faiblesse',
        ],
        itemsWo: [
          '1er trimestre : nangu ralentiwaale, nelaw ndeem mën nga ko, denc biscuit yu wow ci wetu lal ngir nausées yu suba',
          '2e trimestre : jariñu ci doole bi dellusi ngir def jëf yaram bu woyof te waajal démarches administratives',
          '3e trimestre : yékkati sa tànk ci guddi, làng ci càmm gauche, waajal sa valise maternité li dale ci 8e mois ngir bañ a def dara ci gaaw',
          'Ci lu ne waxtu : bul tiit laaj ndimbal ngir liggéey yu bés bu nekk — du wone ne dangaa néew doole',
        ],
      },
      {
        type: 'heading',
        fr: 'Idées reçues : mythe ou réalité ?',
        wo: 'Njuumte : dëgg walla fen ?',
      },
      {
        type: 'text',
        fr: "❌ Mythe : « On ressent forcément bébé bouger dès 4 mois pile. » ✅ Réalité : cela varie de 16 à 24 semaines selon les femmes, la position du placenta et si c'est une première grossesse.\n\n❌ Mythe : « Après 7 mois, il ne se passe plus grand-chose. » ✅ Réalité : le 3e trimestre est essentiel — bébé prend l'essentiel de son poids et ses poumons finissent de mûrir, d'où l'importance de ne pas relâcher le suivi.\n\n❌ Mythe : « Chaque grossesse se ressemble. » ✅ Réalité : deux grossesses chez la même femme peuvent être très différentes en symptômes, sans que cela ait de signification particulière.",
        wo: "❌ Njuumte : « War nga yëg doom bi di jëfandiku li dale ci 4 weer exact. » ✅ Dëgg : dafay soppeeku ci 16 ba 24 semaine ci lu dëppóo ak jigéen ji, position bu placenta bi ak su fekkee njëkk gàtt la.\n\n❌ Njuumte : « Ginnaaw 7 mois, dara amatul. » ✅ Dëgg : 3e trimestre am na solo lool — doom bi dafay yokku li ëpp ci diir-am te poumons-am dañuy jeexal màgg, looloo tax war nga sax ci suivi bi.\n\n❌ Njuumte : « Gàtt bu nekk dafay méngoo ak beneen. » ✅ Dëgg : ñaari gàtt ci benn jigéen mën nañu wuute lool ci symptômes, te loolu amul signification bu wóor.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner',
        wo: 'Kañ nga wara dem',
      },
      {
        type: 'text',
        fr: "Ta sage-femme ou ton·ta gynécologue-obstétricien·ne reste ton premier point de contact tout au long des trois trimestres. En cas de doute entre deux rendez-vous, un centre de santé ou une maternité peut toujours t'accueillir sans rendez-vous en cas de besoin.",
        wo: "Sa sage-femme walla sa gynécologue-obstétricien mooy sa njëkk kontak ci diirub ñetti trimestre yi. Su am doute ci diggante ñaari rendez-vous, centre santé walla maternité mën na la nangu doonte amoo rendez-vous su ko soxlaa.",
      },
      {
        type: 'tip',
        fr: "Chaque grossesse est différente : ces repères sont indicatifs. Note tes questions au fil des semaines pour en parler à ta sage-femme ou ton médecin à chaque consultation.",
        wo: "Gàtt bu nekk dafa wuute : ëtape yii ñoo di rekk pexe. Bindal say laaj ci diggante bés yi ngir wax ko ak sa sage-femme walla dokteur bi ci consultation bu nekk.",
      },
      {
        type: 'warning',
        fr: "Quel que soit le trimestre, consulte sans attendre en cas de saignements, de douleurs abdominales intenses, de maux de tête violents avec troubles de la vision, ou de baisse nette des mouvements de bébé.",
        wo: "Trimestre bu ne, consultez ci saa si su fekkee am nga saignements, metitu biir bu tar, tëj bu rafet lool ak vision buy soppeeku, walla mouvements doom bi wàcc lool.",
      },
    ],
  },
  {
    id: 128,
    category: 'Grossesse',
    categoryWo: 'Gàtt',
    lifeStage: 'Maternité',
    lifeStageWo: 'Yaayam',
    lifeSituations: ['pregnant'],
    ageRange: 'all',
    title: 'Petits maux de la grossesse : nausées, dos, jambes lourdes',
    titleWo: 'Metit yu ndaw ci gàtt : nausées, ginnaaw, tànk yu diis',
    description:
      "Des désagréments courants et généralement sans danger, avec des gestes simples pour se sentir mieux au quotidien.",
    descriptionWo:
      "Metit yu faral di am te du dara lu bon, ak jëf yu yomb ngir gën a am jàmm bés bu nekk.",
    stage: 'pregnant',
    audio: false,
    readTime: '11 min',
    author: 'Sage-femme Aminata Ndiaye',
    authorWo: 'Sage-femme Aminata Ndiaye',
    rating: 4.7,
    readers: 0,
    featured: false,
    tags: ['Grossesse', 'Nausées', 'Bien-être', 'Maternité'],
    tagsWo: ['Gàtt', 'Nausées', 'Jàmm', 'Yaayam'],
    content: [
      { type: 'heading', fr: 'Nausées et vomissements', wo: 'Nausées ak fecc' },
      {
        type: 'list',
        itemsFr: [
          'Manger de petites quantités mais plus souvent, plutôt que trois gros repas',
          'Éviter de se lever brusquement le matin',
          'Le gingembre frais en infusion soulage souvent',
          'Éviter les odeurs fortes qui déclenchent les nausées',
        ],
        itemsWo: [
          'Lekk lu ndaw waaye bari yoon, du ñetti lekk bu mag',
          'Bàyyi jóg bu gaaw ci suba',
          'Gingembre bu bees ci infusion dafay wàññi nausées yi',
          'Bàyyi xet yu tar yuy joxe nausées',
        ],
      },
      { type: 'heading', fr: 'Mal de dos', wo: 'Metitu ginnaaw' },
      {
        type: 'text',
        fr: "Le poids du ventre change ta posture. Une chaise avec bon soutien lombaire, éviter de porter des charges lourdes, et des étirements doux aident beaucoup. La marche régulière renforce aussi le dos.",
        wo: "Diis biir bi dafay soppi sa position. Chaise bu am bon soutien lombaire, bàyyi yóbbu li diis, ak étirements yu yomb dañuy jariñ lool. Dem-dem bu sax dafay dëgg ginnaaw itam.",
      },
      { type: 'heading', fr: 'Jambes lourdes et gonflements', wo: 'Tànk yu diis ak fóorewu' },
      {
        type: 'text',
        fr: "Surélever les jambes en position allongée, éviter de rester debout trop longtemps, boire suffisamment d'eau et limiter le sel excessif aident à réduire les gonflements des chevilles et des pieds.",
        wo: "Yékkati tànk yi bu ngay lëf, bàyyi taxaw yagg lool, naan ndox lu doy ak wàññi xorom yu bari dañuy wàññi fóorewu tànk yi.",
      },
      {
        type: 'heading',
        fr: 'Autres petits maux fréquents',
        wo: 'Yeneen metit yu ndaw yu bari',
      },
      {
        type: 'list',
        itemsFr: [
          'Constipation : bois plus d\'eau, mange des fibres (légumes, céréales complètes) et bouge régulièrement',
          'Brûlures d\'estomac : évite les repas trop copieux ou épicés le soir, ne t\'allonge pas juste après avoir mangé',
          'Crampes dans les jambes la nuit : étire doucement le mollet, pense au magnésium et à une bonne hydratation',
          'Insomnies : une routine calme avant le coucher et un oreiller entre les genoux (couchée sur le côté) aident beaucoup',
        ],
        itemsWo: [
          'Constipation : naan ndox lu ëpp, lekk fibres (légumes, céréales complètes) te jëfandiko sa yaram ci lu sax',
          'Xasar biir : moytu lekk yu réy walla yu metti ci guddi, bul làng bu jekk ginnaaw nga lekk',
          'Crampes ci tànk yi ci guddi : étire mollet bi ndànk, xalaat magnésium ak naan ndox lu doy',
          'Nelawul : routine bu dal balaa nga làng ak oreiller ci diggante genou (làng ci càmm) dañuy dimbali lool',
        ],
      },
      {
        type: 'heading',
        fr: 'Idées reçues : mythe ou réalité ?',
        wo: 'Njuumte : dëgg walla fen ?',
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Il faut souffrir en silence, c'est normal d'avoir mal pendant la grossesse. » ✅ Réalité : ces désagréments sont fréquents mais il existe presque toujours des gestes ou traitements sûrs pour les soulager — en parler n'est jamais exagéré.\n\n❌ Mythe : « Les nausées s'arrêtent forcément à la fin du premier trimestre. » ✅ Réalité : pour la plupart des femmes oui, mais certaines les ressentent plus longtemps — cela ne veut pas dire qu'il y a un problème.",
        wo: "❌ Njuumte : « War nga muñ ci ndeye ku dul lay wax, normal la nga am metit ci gàtt gi. » ✅ Dëgg : metit yii dañu faral di am waaye am na toujours jëf walla traitement bu wóor ngir wàññi leen — wax ci mbir mi du njàggat mukk.\n\n❌ Njuumte : « Nausées yi war nañu jeex ci mujjug njëkk trimestre bi. » ✅ Dëgg : ngir li bari jigéen waaw, waaye yenn dañu leen di yëg lu yàgg — loolu du tekki ne am na jafe-jafe.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner',
        wo: 'Kañ nga wara dem',
      },
      {
        type: 'text',
        fr: "Ta sage-femme peut proposer des solutions simples et sûres pour la plupart de ces désagréments (compléments, positions, gestes). Si un symptôme devient invalidant (vomissements empêchant de s'alimenter, douleur intense), une consultation dédiée permet d'exclure une cause plus sérieuse et de te soulager rapidement.",
        wo: "Sa sage-femme mën na jox solutions yu yomb te wóor ngir li bari ci metit yii (compléments, positions, jëf). Su benn symptôme di doon bu tar (fecc buy tere lekk, mettit bu tar), consultation bu jëkk mën na wóorale ne amul jafe-jafe bu tar te wàññi la ko gaaw.",
      },
      {
        type: 'tip',
        fr: "Ces désagréments sont fréquents et généralement sans gravité, mais tu n'as pas à les supporter en silence : parles-en à ta sage-femme, il existe souvent des solutions simples.",
        wo: "Metit yii dañu faral di am te du dara lu bon lool, waaye warulóo ko muñ ci ndeye ku dul lay wax : waxal ko ak sa sage-femme, am na solutions yu yomb yu bari.",
      },
      {
        type: 'warning',
        fr: "Un gonflement soudain et important du visage ou des mains, des maux de tête violents ou une douleur abdominale intense ne sont PAS des désagréments ordinaires : consulte rapidement.",
        wo: "Fóorewu bu gaaw te réy ci kanam walla loxo, tëj bu rafet lool walla metitu biir bu tar du metit yu ñuy gis bés bu nekk : consultez bu gaaw.",
      },
    ],
  },
  {
    id: 129,
    category: 'Savoirs traditionnels',
    categoryWo: 'Xam-xamu cosaan',
    lifeStage: 'Toutes',
    lifeStageWo: 'Yépp',
    lifeSituations: ['general', 'cycles', 'pregnant', 'postpartum', 'menopause', 'curious'],
    ageRange: 'all',
    title: 'Herbes et méthodes traditionnelles sénégalaises : ce qui aide, ce qui est à éviter',
    titleWo: 'Garab ak pexe yu cosaan ci Senegaal : li mën a dimbali, li war a bàyyi',
    description:
      "Kinkeliba, gingembre, karité, nébéday... Un tour d'horizon respectueux des remèdes traditionnels par sujet de santé, avec ce que l'on sait de leur usage et les pratiques à éviter.",
    descriptionWo:
      'Kenkeliba, jinjeer, karite, nebedaay... Xool bu am yërmande ci garab yu cosaan ci wàllu wér, ak li nu xam ci seen jëfandikoo ak pexe yi war a bàyyi.',
    stage: 'young',
    audio: true,
    readTime: '16 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekibu SaxalWér',
    rating: 4.7,
    readers: 856,
    featured: false,
    tags: ['Savoirs traditionnels', 'Herbes', 'Remèdes naturels', 'Culture', 'Prévention'],
    tagsWo: ['Xam-xamu cosaan', 'Garab', 'Pexe cosaan', 'Aada', 'Fagaru'],
    content: [
      {
        type: 'heading',
        fr: 'Un savoir précieux, à utiliser avec discernement',
        wo: 'Xam-xam bu am solo, boo war a jëfandikoo ak sago',
      },
      {
        type: 'text',
        fr: "Au Sénégal et en Afrique de l'Ouest, les plantes et les gestes transmis par nos mères et grand-mères font partie du soin au quotidien. Ce savoir mérite le respect. Certaines pratiques apportent un vrai confort ; d'autres sont sans effet démontré ; quelques-unes peuvent être dangereuses. Cette fiche t'aide à faire la différence, sujet par sujet.",
        wo: 'Ci Senegaal ak Afrig sowu-jant, garab yi ak pexe yi sunuy yaay ak maam jottali nañu ko ci topptoo bés bu nekk. Xam-xam boobu yelloo na teral. Yenn pexe yi dañuy indi dal bu wér ; yeneen amuñu njeriñ bu firndeel ; yenn yi mën nañu am lor. Fiche bii dina la dimbali nga ràññee, sujet ci sujet.',
      },
      {
        type: 'warning',
        fr: "Les usages décrits ici sont issus de la tradition et sont encore en cours de vérification par des professionnels de santé. Une plante « naturelle » n'est pas toujours sans danger, surtout pendant la grossesse. En cas de symptôme inquiétant, consulter d'abord : le remède traditionnel ne doit jamais retarder les soins.",
        wo: 'Jëfandikoo yi nu wax fii ci cosaan lañu jóge te ñu ngi leen di seetaat ak professionnels de santé. Garab bu « naturel » du saa su nekk lu wóor, rawatina ci gàtt. Su symptôme buy jaaxal feeñee, jëkkal ci consultation : garab u cosaan warul yeexal topptoo bi mukk.',
      },
      {
        type: 'heading',
        fr: 'Règles douloureuses et confort du cycle',
        wo: 'Règles yu metti ak dalu cycle bi',
      },
      {
        type: 'list',
        itemsFr: [
          'Chaleur sur le bas-ventre (bouillotte, linge chauffé) : soulagement reconnu des crampes',
          'Infusion de gingembre : des études suggèrent un effet réel sur les douleurs de règles',
          'Kinkeliba en tisane : boisson apaisante et hydratante, sans danger connu',
          'Repos, marche douce et hydratation : aident le corps à traverser la période',
        ],
        itemsWo: [
          'Tàngal ci suufu biir (buyot, sér bu tàng) : dindi mettitu crampes, lu ñu xam la',
          'Jinjeer ci ndox mu tàng : gëstu yi wone nañu njeriñ ci mettitu règles',
          'Kenkeliba ci attaaya : naan gu dal te di naanloo ndox, amul lor bu ñu xam',
          'Noppalu, dox bu woyof ak naan ndox : dañuy dimbali yaram bi ci waxtu boobu',
        ],
      },
      {
        type: 'heading',
        fr: 'Grossesse : la période qui demande le plus de prudence',
        wo: 'Gàtt : waxtu bi gën a laaj teey',
      },
      {
        type: 'text',
        fr: "Pendant la grossesse, beaucoup de plantes sont déconseillées car elles peuvent provoquer des contractions ou nuire au bébé. Les décoctions concentrées, les purges et les plantes « pour nettoyer le ventre » sont à éviter. Ce qui reste sûr : une alimentation locale riche (feuilles de nébéday en sauce, poisson, fruits), le repos et le suivi prénatal régulier.",
        wo: 'Ci gàtt, garab yu bare terewuñu leen ndax mën nañu jur contractions walla lor doom ji. Décoctions yu dëgër, purge yi ak garab yu « setal biir » war nañu leen bàyyi. Li des lu wóor : lekk gu naat gu sunu réew (xobi nebedaay ci ñeex, jën, doomi garab), noppalu ak suivi prénatal bu sax.',
      },
      {
        type: 'warning',
        fr: "Ne prends aucune tisane ou décoction pendant la grossesse sans en parler à la sage-femme ou au médecin qui te suit, même si une proche te la recommande avec bienveillance.",
        wo: 'Bul naan attaaya walla décoction ci gàtt te waxuloo ko sage-femme walla doktoor biy topp sa yaram, doonte sa mbokk moo la ko digal ak xol bu leer.',
      },
      {
        type: 'heading',
        fr: 'Post-partum : les gestes qui font du bien',
        wo: 'Ginnaaw doom : pexe yiy indi jàmm',
      },
      {
        type: 'list',
        itemsFr: [
          'Massage au beurre de karité chaud : détend, nourrit la peau et accompagne la récupération',
          "L'entourage des femmes de la famille et la marraine de quartier (bajenu gox) : un vrai soutien moral",
          'Bouillons et plats riches (soupe kanja, mbum) : aident à reprendre des forces',
          "Boire beaucoup d'eau et de tisanes douces (kinkeliba) pendant l'allaitement",
        ],
        itemsWo: [
          'Pétrisaas ak karite bu tàng : dalal, di dundal der bi te ànd ak yaram biy tane',
          'Ndimbalu jigéeni kër gi ak bajenu gox : ndimbal xol bu wér la',
          'Supp ak lekk gu naat (suppu kanja, mbum) : dañuy dimbali nga jëlaat doole',
          'Naan ndox mu bare ak attaaya yu woyof (kenkeliba) ci diirub nàmpal',
        ],
      },
      {
        type: 'heading',
        fr: 'Ménopause et âge mûr',
        wo: 'Ménopause ak màggat',
      },
      {
        type: 'text',
        fr: "Pour les bouffées de chaleur et le sommeil difficile, les tisanes apaisantes (kinkeliba, bissap léger peu sucré), les vêtements en coton et l'activité physique régulière apportent un confort réel. Le lait caillé et les feuilles vertes locales soutiennent les os grâce au calcium. Aucun remède traditionnel ne remplace un avis médical si les symptômes sont intenses.",
        wo: 'Ngir tàngoor yi ak nelaw bu jafe, attaaya yu dal (kenkeliba, bisaab bu woyof bu néew suukër), yére yu koton ak jëf yaram bu sax dañuy indi dal bu wér. Soow ak xob yu wert yu sunu réew dañuy dëgëral yax yi ndax calcium. Benn garab u cosaan du wuutu xalaatu doktoor su symptômes yi tara.',
      },
      {
        type: 'heading',
        fr: 'Hygiène intime : la tradition à ne pas suivre',
        wo: 'Setalu yaram wu sutura : cosaan gi nga warul topp',
      },
      {
        type: 'text',
        fr: "Certaines pratiques répandues sont à éviter formellement : bains de vapeur intimes, herbes ou produits placés dans le vagin, « nettoyages » internes, produits pour resserrer ou parfumer. Le vagin se nettoie tout seul ; ces pratiques détruisent son équilibre naturel et favorisent infections, irritations et douleurs.",
        wo: 'Yenn pexe yu tas war nañu leen bàyyi bu wér : duusu vapeur ci yaram wu sutura, garab walla produit yu ñu def ci biir vagin, « setal » biir, produits yuy ñeewal walla xetal. Vagin bi dafay setu boppam ; pexe yooyu dañuy yàq natt bi te jur feebar, xasan ak mettit.',
      },
      {
        type: 'heading',
        fr: 'Quand la tradition ne suffit pas',
        wo: 'Bu cosaan gi doyul',
      },
      {
        type: 'list',
        itemsFr: [
          'Saignements abondants ou en dehors des règles',
          'Fièvre, douleurs intenses ou qui durent',
          'Pertes inhabituelles avec odeur forte ou démangeaisons',
          'Douleur qui empêche de dormir, de travailler ou d\'aller à l\'école',
          'Tout symptôme pendant la grossesse',
        ],
        itemsWo: [
          'Deret ju bare walla ju feeñ ci biti règles yi',
          'Yaram wu tàng, mettit wu tar walla wuy yàgg',
          'Pertes yu ràññeeku yu am xet gu tar walla xasan',
          'Mettit wuy tere nelaw, liggéey walla jàng',
          'Bépp symptôme ci diirub gàtt',
        ],
      },
      {
        type: 'heading',
        fr: 'Idées reçues : mythe ou réalité ?',
        wo: 'Xalaat yu bawoo fen : fen walla dëgg ?',
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Ce qui est naturel ne peut jamais être dangereux. »\n✅ Réalité : Certaines plantes puissantes peuvent provoquer des contractions, des interactions avec des médicaments, ou des effets indésirables — « naturel » ne veut pas dire « sans risque », surtout pendant la grossesse.\n\n❌ Mythe : « Si un remède traditionnel ne fait pas d'effet immédiat, c'est qu'il n'est pas assez fort, il faut en prendre plus. »\n✅ Réalité : Augmenter les doses de son propre chef, notamment pour des décoctions concentrées, peut être dangereux. Si un remède ne suffit pas, c'est le signal d'aller consulter, pas d'augmenter les quantités.\n\n❌ Mythe : « Parler de ses remèdes traditionnels à un soignant va le vexer ou le faire douter de sa confiance en la médecine. »\n✅ Réalité : Un bon soignant préfère savoir ce que tu utilises, pour vérifier qu'il n'y a pas d'interaction dangereuse avec un traitement — c'est une information utile, pas un aveu embarrassant.",
        wo: "❌ Fen : « Li naturel du am doole mukk. »\n✅ Dëgg : Yenn garab yu doole mën nañu jur contractions, interactions ak garab, walla effets yu bon — « naturel » du tekki « bu ñàkk risque », rawatina ci gàtt.\n\n❌ Fen : « Su garab cosaan bi amul effet ci saa si, dafa néew doole, war nga yokk lim bi. »\n✅ Dëgg : Yokk doses sa bopp, rawatina décoctions yu dëgër, mën na am lor. Su garab bi doyul, siin la ngir woolu, du yokk lim bi.\n\n❌ Fen : « Wax sa garab cosaan ci soignant dana ko mer walla dañu la weddi kóolute ci médecine. »\n✅ Dëgg : Soignant bu baax dafay gën a bëgg xam li ngay jëfandikoo, ngir seet ndax amul interaction bu bon ak garab — ab xibaar bu jariñ la, du benn aveu bu ruslu.",
      },
      {
        type: 'tip',
        fr: "Tradition et médecine peuvent avancer ensemble : note les tisanes ou remèdes que tu utilises et cite-les en consultation. Cela aide la professionnelle à te conseiller sans jugement et à vérifier qu'ils sont compatibles avec un éventuel traitement.",
        wo: 'Cosaan ak médecine mën nañu ànd : bindal attaaya yi ak garab yi ngay jëfandikoo te wax leen ci consultation. Loolu dina dimbali professionnelle bi mu digal la te du la àtte, te mu seet ndax dañoo mën a àndandoo ak traitement.',
      },
      {
        type: 'quote',
        fr: '« Ndank-ndank mooy jàpp golo ci ñaay » — prendre soin de soi, c\'est avancer pas à pas, en gardant le meilleur d\'hier et d\'aujourd\'hui.',
        wo: '« Ndank-ndank mooy jàpp golo ci ñaay » — topptoo sa bopp mooy dox ndànk, di denc li gën ci démb ak tey.',
      },
    ],
  },
  {
    id: 130,
    category: 'Infertilité',
    categoryWo: 'Ñàkk doom',
    lifeStage: 'Conception',
    lifeStageWo: 'Am doom',
    lifeSituations: ['trying', 'general', 'curious'],
    ageRange: '18-49',
    title: "PMA au Sénégal : insémination, FIV et cadre légal",
    titleWo: 'PMA ci Senegaal : insémination, FIV ak yoon wi ko aju',
    description:
      "Comprendre la procréation médicalement assistée : insémination artificielle, fécondation in vitro, où les faire au Sénégal, à quel coût, et ce que dit le cadre légal.",
    descriptionWo:
      'Xam PMA : insémination artificielle, FIV, fan la ñu koy defe ci Senegaal, ñaata lay jar, ak lu yoon wi wax.',
    stage: 'young',
    audio: true,
    readTime: '17 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekibu SaxalWér',
    rating: 4.8,
    readers: 642,
    featured: false,
    tags: ['PMA', 'FIV', 'Insémination', 'Infertilité', 'Cadre légal'],
    tagsWo: ['PMA', 'FIV', 'Insémination', 'Ñàkk doom', 'Yoon'],
    content: [
      {
        type: 'heading',
        fr: "La PMA : un espoir médical encadré",
        wo: 'PMA : yaakaar bu médecine te yoon topp ko',
      },
      {
        type: 'text',
        fr: "La Procréation Médicalement Assistée (PMA) regroupe les techniques médicales qui aident un couple à concevoir quand la grossesse ne vient pas naturellement. Les deux principales sont l'insémination artificielle et la fécondation in vitro (FIV). Elles sont pratiquées au Sénégal, principalement dans des cliniques privées à Dakar.",
        wo: 'PMA mooy mbooleem pexe médecine yiy dimbali jëkkër ak jabar am doom su gàtt bi ñëwul ci anam bu naturel. Ñaari yi gën a mag ñooy insémination artificielle ak FIV. Dañu leen di def ci Senegaal, rawatina ci cliniques privées ci Ndakaaru.',
      },
      {
        type: 'heading',
        fr: "L'insémination artificielle (IIU)",
        wo: 'Insémination artificielle (IIU)',
      },
      {
        type: 'text',
        fr: "Le sperme du conjoint est préparé au laboratoire puis déposé directement dans l'utérus au moment de l'ovulation. C'est la technique la plus simple et la moins coûteuse. Elle est proposée quand les trompes sont perméables et que le sperme est de qualité suffisante. Plusieurs cycles sont souvent nécessaires.",
        wo: 'Dañuy waajal soqu jëkkër bi ci laboratoire te teg ko ci biir utérus bi ci waxtu ovulation. Pexe mi gën a yomb la te gën a néew njëg. Dañu koy digal su trompes yi ubbeeku te soqu bi baax. Faral na laaj ay cycles yu bare.',
      },
      {
        type: 'heading',
        fr: 'La fécondation in vitro (FIV)',
        wo: 'FIV',
      },
      {
        type: 'text',
        fr: "Les ovocytes sont prélevés après une stimulation hormonale, fécondés au laboratoire avec le sperme du conjoint, puis un embryon est transféré dans l'utérus. La FIV est indiquée quand les trompes sont bouchées, en cas d'endométriose sévère, de trouble important du sperme, ou après échec des autres méthodes.",
        wo: 'Dañuy jël ovocytes yi ginnaaw stimulation hormonale, boole leen ak soqu jëkkër bi ci laboratoire, te teg embryon bi ci utérus bi. FIV dañu koy digal su trompes yi tëju, su endométriose bi tar, su soqu bi am jafe-jafe bu réy, walla ginnaaw yeneen pexe yi antuwul.',
      },
      {
        type: 'heading',
        fr: 'Où et à quel coût au Sénégal ?',
        wo: 'Fan ak ñaata ci Senegaal ?',
      },
      {
        type: 'list',
        itemsFr: [
          'Des cliniques privées de Dakar pratiquent la FIV et l\'insémination depuis les années 2000',
          'Compte de l\'ordre de 2 à 4 millions FCFA pour un cycle de FIV (à vérifier auprès des centres)',
          'L\'insémination coûte nettement moins cher (quelques centaines de milliers de FCFA)',
          'Ces actes ne sont généralement pas pris en charge par l\'assurance maladie publique',
          'Un bilan complet du couple (hormonal, échographie, spermogramme) est toujours la première étape',
        ],
        itemsWo: [
          'Cliniques privées ci Ndakaaru dañuy def FIV ak insémination li dale atum 2000',
          'Xaalis bi mën na tollu ci 2 ba 4 milyoŋ FCFA ci benn cycle FIV (laajal centres yi)',
          'Insémination dafa gën a yomb njëg (ay téeméeri junni FCFA)',
          'Assurance maladie bu réew mi du faral di fay pexe yooyu',
          'Bilan bu mat ci jëkkër ak jabar (hormones, échographie, spermogramme) mooy jëkk',
        ],
      },
      {
        type: 'heading',
        fr: 'Le parcours PMA, étape par étape',
        wo: 'Yoonu PMA, jéego ci jéego',
      },
      {
        type: 'list',
        itemsFr: [
          '1. Consultation de fertilité du couple (gynécologue ou centre spécialisé), après 12 mois d\'essais — ou 6 mois après 35 ans',
          '2. Bilan complet : bilan hormonal (FSH, LH, AMH), échographie pelvienne, hystérosalpingographie pour elle ; spermogramme pour lui',
          '3. Discussion des options selon les résultats : stimulation simple, insémination ou FIV',
          '4. Si FIV : stimulation ovarienne (10-12 jours d\'injections avec suivi), ponction des ovocytes, fécondation au laboratoire',
          '5. Transfert de l\'embryon dans l\'utérus (geste indolore, quelques minutes)',
          '6. Test de grossesse environ 12 jours après le transfert',
        ],
        itemsWo: [
          '1. Consultation fertilité bu sëy bi (gynécologue walla centre spécialisé), ginnaaw 12 weer di jéem — walla 6 weer ginnaaw 35 at',
          '2. Bilan bu mat : bilan hormonal (FSH, LH, AMH), échographie pelvienne, hystérosalpingographie ngir moom ; spermogramme ngir góor gi',
          '3. Waxtaane options yi ci résultats yi : stimulation bu yomb, insémination walla FIV',
          '4. Su FIV : stimulation ovarienne (10-12 fan yu piqûres ak topp), jël ovocytes yi, boole ci laboratoire',
          '5. Teg embryon bi ci utérus bi (du metti, ay minutes rekk)',
          '6. Test gàtt lu tollu 12 fan ginnaaw teg bi',
        ],
      },
      {
        type: 'heading',
        fr: 'Où faire une PMA au Sénégal ?',
        wo: 'Fan la PMA di defe ci Senegaal ?',
      },
      {
        type: 'text',
        fr: "Plusieurs structures dakaroises pratiquent l'assistance médicale à la procréation, dont des cliniques privées pionnières de la FIV en Afrique de l'Ouest. Les centres référencés dans SaxalWér (onglet Carte, filtre « PMA ») sont donnés à titre indicatif et en cours de vérification : appelle toujours pour confirmer les services, les délais et les tarifs avant de te déplacer.",
        wo: 'Ay structures ci Ndakaaru dañuy def PMA, ak cliniques privées yu jëkk ci FIV ci Afrig sowu-jant. Centres yi nekk ci SaxalWér (Carte, filtre « PMA ») ay indications lañu te ñu ngi leen di seetaat : wootal saa su nekk ngir wóoral services yi, delais yi ak njëg yi balaa nga dem.',
      },
      {
        type: 'heading',
        fr: 'Le cadre légal et éthique au Sénégal',
        wo: 'Yoon ak éthique ci Senegaal',
      },
      {
        type: 'text',
        fr: "À ce jour, le Sénégal ne dispose pas encore d'une loi spécifique encadrant la PMA. La pratique s'appuie sur la réglementation générale de la médecine et le code de déontologie médicale, et un projet de loi sur la bioéthique est en discussion depuis plusieurs années. En pratique, les centres sénégalais réservent la PMA aux couples mariés et utilisent les gamètes du couple lui-même : le don d'ovocytes ou de sperme et la gestation pour autrui ne sont pas encadrés par la loi et ne sont pas proposés.",
        wo: 'Ba tey, Senegaal amagul loi bu wóor buy encadrer PMA. Pexe mi mi ngi tegu ci réglementation générale bu médecine ak code de déontologie, te projet de loi ci bioéthique ñu ngi ko waxtaane ay at. Ci pratique, centres yu Senegaal dañuy réserver PMA ci jëkkër ak jabar yu takk, te jëfandikoo seen gamètes bopp : don bu ovocytes walla soqu ak gestation pour autrui, yoon encadréwu leen te duñu leen proposer.',
      },
      {
        type: 'warning',
        fr: "Ces informations sur les coûts et le cadre légal sont données à titre indicatif et sont en cours de vérification. Avant tout engagement, demande un devis écrit au centre et renseigne-toi sur son agrément auprès du ministère de la Santé.",
        wo: 'Xibaar yii ci njëg ak yoon, ay indications lañu te ñu ngi leen di seetaat. Balaa nga fas yéene, laajal centre bi devis bu bind te seetal ndax am na agrément ci ministère de la Santé.',
      },
      {
        type: 'heading',
        fr: 'Foi, couple et PMA',
        wo: 'Ngëm, sëy ak PMA',
      },
      {
        type: 'text',
        fr: "Au Sénégal, les autorités religieuses musulmanes et chrétiennes acceptent généralement la PMA quand elle utilise les gamètes du couple marié, car elle aide le couple à réaliser son désir d'enfant sans tiers. Le recours à un donneur extérieur reste en revanche largement refusé. Parler avec un guide religieux de confiance peut aider à cheminer sereinement.",
        wo: 'Ci Senegaal, kilifa diine yu lislaam ak yu kerceen dañuy gën a nangu PMA su jëfandikoo gamètes yu jëkkër ak jabar yu takk, ndax dafay dimbali sëy bi am doom te kenn du ci dugal boppam. Waaye jël donneur bu biti, lu ñu bañ la lu bare. Waxtaan ak kilifa diine bu la wóor mën na la dimbali.',
      },
      {
        type: 'heading',
        fr: 'Astuces pour aborder un parcours PMA',
        wo: 'Ay digal ngir tàmbali yoonu PMA',
      },
      {
        type: 'list',
        itemsFr: [
          'Demande toujours un devis écrit détaillé avant de t\'engager financièrement dans un centre',
          'Prépare un dossier avec tous tes examens précédents pour éviter de répéter des tests coûteux',
          'Renseigne-toi sur le taux de réussite du centre et son ancienneté dans la pratique de la FIV',
          'Prévois un soutien psychologique dès le départ : le parcours PMA est éprouvant même quand tout se passe bien médicalement',
          'N\'hésite pas à demander un deuxième avis médical si un diagnostic ou un protocole te semble flou',
        ],
        itemsWo: [
          'Laajal saa su nekk devis bu bind bu leer laata nga jël njël xaalis ci centre bi',
          'Waajal dossier ak seetu yi nga def njëkk ngir moytu ñaari yoon test yu jafe njëg',
          'Seetal taux réussite bu centre bi ak ñaata at mu am ci pratique FIV bi',
          'Waajal ndimbal xel léegi léegi : yoonu PMA dafay metti ci xol doonte lépp dafa jaar bu baax ci wàllu doktoor',
          'Bul werante ci laaj xalaat bu ñaareel su diagnostic walla protocole bi leerul la',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « La PMA garantit toujours une grossesse. »\n✅ Réalité : Le taux de réussite d'une FIV varie selon l'âge et la cause d'infertilité, souvent entre 20 et 40% par cycle — plusieurs tentatives sont parfois nécessaires.\n\n❌ Mythe : « La PMA est réservée aux couples riches vivant en ville. »\n✅ Réalité : Si le coût reste un frein réel, certains centres proposent des paiements échelonnés — se renseigner sur les options est toujours utile avant de renoncer.\n\n❌ Mythe : « Un enfant né par PMA n'est pas vraiment « ton » enfant. »\n✅ Réalité : Quand les gamètes du couple sont utilisés (ce qui est la norme au Sénégal), l'enfant est génétiquement celui des deux parents — la PMA n'est qu'une aide technique à la conception.",
        wo: "❌ Fen : « PMA dana wóor am gàtt bu ne. »\n✅ Dëgg : Taux réussite bu FIV dafay wuute ci at ak siin ñàkk doom bi, faral diggante 20 ba 40% ci cycle bu nekk — léegi laaj na ñaari yoon.\n\n❌ Fen : « PMA ay dëkk-jigéen rekk moo ci am. »\n✅ Dëgg : Doonte njëg mi dafa jur jafe-jafe, yenn centres dañuy proposer fay bu séddaliku — laaj xibaar ci options yi dafa am solo balaa nga bàyyi.\n\n❌ Fen : « Doom ju juddu ci PMA du sa doom bu wóor. »\n✅ Dëgg : Bu jëfandikoo gamètes yu sëy bi (mooy normal ci Senegaal), doom ji dafay bokk génétique ak ñaari waajur yi — PMA mooy rekk ab ndimbal ci wàllu technique.",
      },
      {
        type: 'tip',
        fr: "Le parcours PMA peut être long et éprouvant émotionnellement. Fais-toi accompagner : ton conjoint, une psychologue, un groupe de parole. Et n'attends pas trop pour consulter — après 35 ans, chaque année compte.",
        wo: 'Yoonu PMA mën na yàgg te metti ci xol. Nanga ànd ak ñu lay jàppale : sa jëkkër, psychologue, groupe de parole. Te bul xaar lu yàgg ngir consulter — ginnaaw 35 at, at mu nekk am na solo.',
      },
    ],
  },
  {
    id: 131,
    category: 'Infertilité',
    categoryWo: 'Ñàkk doom',
    lifeStage: 'Conception',
    lifeStageWo: 'Am doom',
    lifeSituations: ['trying', 'general', 'curious', 'contraception'],
    ageRange: '18-45',
    title: "Congélation d'ovules : préserver sa fertilité pour plus tard",
    titleWo: 'Denc ovules : aar sa fertilité ngir ëllëg',
    description:
      "Ce qu'est la congélation d'ovocytes, à qui elle s'adresse (avant un traitement contre le cancer, projet d'enfant différé), sa disponibilité en Afrique de l'Ouest et son statut légal.",
    descriptionWo:
      'Lu denc ovocytes di tekki, ñan la jëm (balaa traitement cancer, doom bu ñu yeexal), fan la am ci Afrig sowu-jant ak lu yoon wi wax.',
    stage: 'young',
    audio: true,
    readTime: '14 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekibu SaxalWér',
    rating: 4.7,
    readers: 418,
    featured: false,
    tags: ['Congélation d\'ovules', 'Fertilité', 'PMA', 'Oncofertilité', 'Cadre légal'],
    tagsWo: ['Denc ovules', 'Fertilité', 'PMA', 'Oncofertilité', 'Yoon'],
    content: [
      {
        type: 'heading',
        fr: "Qu'est-ce que la congélation d'ovocytes ?",
        wo: 'Lu denc ovocytes di tekki ?',
      },
      {
        type: 'text',
        fr: "La congélation d'ovocytes (vitrification) consiste à prélever des ovules après une stimulation hormonale, puis à les conserver à très basse température pour les utiliser plus tard dans le cadre d'une FIV. La qualité des ovules congelés reste celle de l'âge au moment du prélèvement — c'est tout l'intérêt de la technique.",
        wo: 'Denc ovocytes (vitrification) mooy jël ovules ginnaaw stimulation hormonale, te denc leen ci sedd bu tar ngir jëfandikoo leen ëllëg ci FIV. Ovules yi ñu denc dañuy des ak qualité bu at ma ñu leen jële — loolu mooy njeriñu pexe mi.',
      },
      {
        type: 'heading',
        fr: 'À qui cela s\'adresse-t-il ?',
        wo: 'Ñan la jëm ?',
      },
      {
        type: 'list',
        itemsFr: [
          'Avant une chimiothérapie ou radiothérapie qui peut abîmer les ovaires (oncofertilité) — c\'est l\'indication médicale principale',
          'Avant une chirurgie des ovaires (endométriose sévère, kystes récidivants)',
          'En cas d\'insuffisance ovarienne précoce dans la famille',
          'Pour un projet d\'enfant différé, quand les circonstances de vie ne le permettent pas encore',
        ],
        itemsWo: [
          'Balaa chimiothérapie walla radiothérapie bu mën a yàq ovaires yi (oncofertilité) — mooy indication médicale bi gën a mag',
          'Balaa opération ci ovaires yi (endométriose bu tar, kystes yuy delluwaat)',
          'Su insuffisance ovarienne précoce am ci mbokk yi',
          'Ngir doom bu ñu yeexal, su dund bi mayul leegi',
        ],
      },
      {
        type: 'heading',
        fr: 'Est-ce disponible au Sénégal ?',
        wo: 'Ndax am na ci Senegaal ?',
      },
      {
        type: 'text',
        fr: "La vitrification d'ovocytes reste peu disponible en Afrique de l'Ouest. Quelques centres privés de PMA à Dakar disposent d'un laboratoire capable de congeler ovocytes ou embryons, surtout dans le cadre d'une FIV. Pour une préservation avant traitement du cancer, parles-en immédiatement à ton oncologue : le prélèvement doit se faire avant le début de la chimiothérapie.",
        wo: 'Vitrification bu ovocytes amul lu bare ci Afrig sowu-jant. Ay centres privés yu PMA ci Ndakaaru am nañu laboratoire bu mën a denc ovocytes walla embryons, rawatina ci FIV. Su dee aar fertilité balaa traitement cancer, waxal sa oncologue léegi : jël bi war na ñëw balaa chimiothérapie tàmbali.',
      },
      {
        type: 'heading',
        fr: 'Cadre légal et questions éthiques',
        wo: 'Yoon ak laaj yu éthique',
      },
      {
        type: 'text',
        fr: "Comme pour l'ensemble de la PMA, le Sénégal n'a pas encore de loi spécifique sur la conservation des ovocytes : la durée de conservation, le devenir des ovules non utilisés et leur éventuel transfert vers l'étranger ne sont pas encadrés par un texte dédié. Chaque centre applique ses propres règles contractuelles — lis attentivement le consentement écrit avant de signer, et pose la question du coût annuel de conservation.",
        wo: 'Ni PMA bépp, Senegaal amagul loi bu wóor ci denc ovocytes : diirub denc bi, lu ovules yi ñu jëfandikoowul di doon ak seen yóbbu bitim réew, dara encadréwu leen ci texte bu wóor. Centre bu nekk ak ay règles-am — jàngal bu baax consentement bi balaa nga signer, te laajal njëgu denc bi at mu nekk.',
      },
      {
        type: 'heading',
        fr: 'Astuces avant de te lancer',
        wo: 'Ay digal balaa nga tàmbali',
      },
      {
        type: 'list',
        itemsFr: [
          'Demande une estimation du nombre d\'ovocytes récupérables selon ton âge (réserve ovarienne) avant de t\'engager',
          'Compare les frais annuels de conservation entre plusieurs centres si tu as le choix',
          'Si c\'est en vue d\'un traitement contre le cancer, agis vite : chaque semaine compte avant le début de la chimiothérapie',
          'Fais-toi accompagner psychologiquement : la décision touche à des questions intimes sur le désir d\'enfant et l\'avenir',
        ],
        itemsWo: [
          'Laajal estimation ñaata ovocytes ñu mëna jël ci sa at (réserve ovarienne) balaa nga fas yéene',
          'Comparé njëg denc bi at mu nekk diggante centre yu bare su nga am tànn',
          'Su dee ngir traitement cancer, gaawal : ayubés bu nekk am na solo balaa chimiothérapie tàmbali',
          'Nanga ànd ak ndimbal xel : dogal bi dafay laal laaj yu ëpp solo ci mbëggeelu doom ak ëllëg',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Congeler ses ovocytes garantit une grossesse plus tard, sans limite d'âge. »\n✅ Réalité : La technique augmente les chances mais ne les garantit pas — la réussite dépend fortement du nombre et de la qualité des ovocytes prélevés, eux-mêmes liés à l'âge au moment du prélèvement.\n\n❌ Mythe : « C'est une technique réservée aux femmes qui veulent repousser la maternité par choix de carrière. »\n✅ Réalité : L'indication médicale la plus fréquente reste la préservation de la fertilité avant un traitement du cancer ou une chirurgie pouvant affecter les ovaires.",
        wo: "❌ Fen : « Denc say ovocytes dana wóor gàtt ëllëg, du sax ci at. »\n✅ Dëgg : Pexe mi dafay yokk chances yi waaye du leen garantir — réussite bi dafa aju lool ci lim ak qualité bu ovocytes yi ñu jële, seen bopp aju ci at ma ñu leen jële.\n\n❌ Fen : « Pexe mi ay jigéen yu bëgg yeexal seen mag doom ngir liggéey rekk moo ci am. »\n✅ Dëgg : Indication médicale bi gën a bari mooy aar fertilité balaa traitement cancer walla opération bu mën a laal ovaires yi.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Si un traitement du cancer est en vue, parle immédiatement à ton oncologue et demande une orientation urgente vers un centre de PMA : le délai est souvent très court. Pour un projet de préservation par choix personnel, une consultation avec un(e) gynécologue spécialisé(e) en fertilité permet d'évaluer ta réserve ovarienne et de discuter des options réalistes selon ton âge et ta situation.",
        wo: "Su traitement cancer di ñëw, waxal léegi sa oncologue te laajal ndimbal gaaw jëm ci centre PMA : jamono bi dafa faral gàtt lool. Ngir projet aar fertilité ci sa mbëggeel bopp, consultation ak gynécologue spécialisé fertilité mën na saytu sa réserve ovarienne te wax options yu wér ci sa at ak sa nekkin.",
      },
      {
        type: 'warning',
        fr: "La congélation d'ovules n'est pas une garantie de grossesse future : les chances dépendent de l'âge au prélèvement et du nombre d'ovocytes conservés. Ces informations sont en cours de vérification — demande toujours les chiffres du centre que tu consultes.",
        wo: 'Denc ovules du garantie bu gàtt ëllëg : chances yi dañu aju ci at ma ñu jële ovules yi ak seen lim. Xibaar yii ñu ngi leen di seetaat — laajal saa su nekk chiffres yu centre bi ngay seeti.',
      },
      {
        type: 'tip',
        fr: "Si tu dois commencer un traitement contre le cancer, demande dès la première consultation : « Est-ce que ce traitement peut affecter ma fertilité, et quelles sont mes options ? ». C'est ton droit, et le temps compte.",
        wo: 'Su nga wara tàmbali traitement cancer, laajal ci consultation bu jëkk : « Ndax traitement bii mën na laal sama fertilité, ak yan options laa am ? ». Sa droit la, te waxtu wi am na solo.',
      },
    ],
  },
  {
    id: 132,
    category: 'Grossesse',
    categoryWo: 'Gàtt',
    lifeStage: 'Maternité',
    lifeStageWo: 'Yaayam',
    lifeSituations: ['pregnant', 'trying'],
    ageRange: 'all',
    title: 'Préparer son plan de naissance',
    titleWo: 'Waajal sa plan de naissance',
    description:
      "Un plan de naissance, c'est écrire à l'avance tes souhaits pour l'accouchement et en parler avec l'équipe qui t'accompagnera. Modèle simple et conseils adaptés aux maternités sénégalaises.",
    descriptionWo:
      'Plan de naissance mooy bind lu jiitu sa bëgg-bëgg ci wàllu fànnaan te waxtaane ko ak ekib biy topp sa yaram. Modèle bu yomb ak digalante yu méngoo ak maternités yu Senegaal.',
    stage: 'pregnant',
    audio: true,
    readTime: '13 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekibu SaxalWér',
    rating: 4.8,
    readers: 512,
    featured: false,
    tags: ['Plan de naissance', 'Accouchement', 'Grossesse', 'Maternité', 'Préparation'],
    tagsWo: ['Plan de naissance', 'Fànnaan', 'Gàtt', 'Yaayam', 'Waajal'],
    content: [
      {
        type: 'heading',
        fr: "Qu'est-ce qu'un plan de naissance ?",
        wo: 'Lu plan de naissance di tekki ?',
      },
      {
        type: 'text',
        fr: "C'est un document simple, d'une page, où tu notes tes souhaits pour le jour de l'accouchement : qui t'accompagne, comment tu veux gérer la douleur, ce qui compte pour toi juste après la naissance. Ce n'est pas un contrat : c'est une base de dialogue avec la sage-femme et l'équipe, qui reste maîtresse des décisions médicales si la situation l'exige.",
        wo: 'Kayit bu yomb la, benn xët, foo bind sa bëgg-bëgg ci bésu fànnaan : kan mooy ànd ak yow, naka nga bëgg saytu mettit wi, lu am solo ci yow ginnaaw juddu gi. Du kontara : ndeyu waxtaan la ak sage-femme bi ak ekib bi, ñoom ñooy wéy di dogal ci wàllu médecine su aajo amee.',
      },
      {
        type: 'heading',
        fr: 'Ce que tu peux y noter',
        wo: 'Lu nga mën cee bind',
      },
      {
        type: 'list',
        itemsFr: [
          "La personne qui t'accompagne (mari, mère, sœur) — vérifie ce que ta maternité autorise",
          'Tes préférences pour gérer la douleur (bouger, positions, respiration, massage)',
          'Ta volonté de peau à peau et de première tétée juste après la naissance',
          "Tes souhaits culturels ou religieux (prière, appel à un proche, rituels d'accueil du bébé)",
          'Les informations médicales importantes : groupe sanguin, allergies, suivi particulier',
          'Qui prévenir en cas de décision urgente à prendre',
        ],
        itemsWo: [
          'Ki lay ànd (jëkkër, yaay, mag jigéen) — seetal lu sa maternité may',
          'Sa bëgg-bëgg ngir saytu mettit wi (yëngu, positions, noyyi, pétrisaas)',
          'Sa bëgg ci peau à peau ak nàmpal bu jëkk ginnaaw juddu gi',
          'Sa bëgg-bëgg ci aada walla diine (julli, woo mbokk, teraanga ngir doom ji)',
          'Xibaar yu médecine yu am solo : groupe sanguin, allergies, suivi bu wóor',
          'Kan la ñu war a yégal su dogal bu gaaw waree am',
        ],
      },
      {
        type: 'heading',
        fr: 'Comment le préparer, étape par étape',
        wo: 'Naka ko waajal, jéego ci jéego',
      },
      {
        type: 'list',
        itemsFr: [
          'Vers le 7ᵉ mois, note tes souhaits avec tes mots simples',
          'Discute-les avec la sage-femme lors d\'une consultation prénatale',
          'Visite la maternité si possible, pour connaître les lieux et les règles',
          'Garde une copie dans ton carnet de santé et donnes-en une à ton accompagnante',
          'Reste souple : le jour J, la sécurité de toi et du bébé passe avant tout',
        ],
        itemsWo: [
          'Ci 7eelu weer, bindal sa bëgg-bëgg ak say baat yu yomb',
          'Waxtaane leen ak sage-femme bi ci consultation prénatale',
          'Seetsil maternité bi su mënee, ngir xam béréb bi ak règles yi',
          'Dencal benn copie ci sa carnet de santé te jox benn ki lay ànd',
          'Nangul coppite : bésu fànnaan, kaaraangeg yow ak doom ji moo jiitu lépp',
        ],
      },
      {
        type: 'heading',
        fr: 'Idées reçues : mythe ou réalité ?',
        wo: 'Njuumte : dëgg walla fen ?',
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Avoir un plan de naissance veut dire vouloir tout contrôler, au risque de mal vivre l'accouchement si ça ne se passe pas comme prévu. » ✅ Réalité : un bon plan de naissance inclut justement de la souplesse — c'est un outil de dialogue, pas un scénario figé.\n\n❌ Mythe : « Les maternités sénégalaises n'acceptent pas qu'on discute ses souhaits. » ✅ Réalité : de plus en plus d'équipes accueillent favorablement ce dialogue, surtout s'il est amené avec respect et ouverture dès les consultations prénatales.",
        wo: "❌ Njuumte : « Am plan de naissance mooy bëgg contrôler lépp, mën na tax nga bañ a dund bu baax wuute bi su amul ni nga xalaatoon. » ✅ Dëgg : plan de naissance bu baax dafa bokk ak coppite — dafa jumtukaay waxtaan, du senario bu tëju.\n\n❌ Njuumte : « Maternités yu Senegaal nanguñu waxtaan ci bëgg-bëgg yi. » ✅ Dëgg : ekib yu bari dañuy nangu waxtaan bii bu baax, rawatina su ko def ak teraanga te ubbeeku li dale ci consultations prénatales.",
      },
      {
        type: 'heading',
        fr: 'Où en discuter',
        wo: 'Foofu ko waxtaane',
      },
      {
        type: 'text',
        fr: "Ta sage-femme ou ton·ta gynécologue est le·la premier·ère interlocuteur·rice pour construire ce plan lors de tes consultations prénatales. N'hésite pas aussi à visiter à l'avance la maternité choisie pour connaître ses règles précises (accompagnant·es autorisé·es, matériel disponible).",
        wo: "Sa sage-femme walla sa gynécologue mooy njëkk ku nga wara waxtaane ci sos plan bii ci say consultations prénatales. Bul tiit itam seetsi bala maternité bi nga tànn ngir xam ay règles-am bu wóor (ki mën a ànd, matériel yi am).",
      },
      {
        type: 'tip',
        fr: "Prépare aussi ton sac de maternité dès le 8ᵉ mois : carnet de santé, pagnes propres, vêtements du bébé, savon, serviettes hygiéniques, et de quoi boire et manger pour l'accompagnante.",
        wo: 'Waajal it sa saaku maternité li dale 8eelu weer : carnet de santé, sér yu set, yérey doom ji, saabu, serviettes hygiéniques, ak lu ñu naan ak lekk ngir ki lay ànd.',
      },
      {
        type: 'warning',
        fr: "Un plan de naissance ne remplace pas le suivi prénatal. Les signes d'alerte (saignements, maux de tête violents, fièvre, perte de liquide, bébé qui bouge moins) imposent de consulter immédiatement, plan ou pas.",
        wo: 'Plan de naissance du wuutu suivi prénatal. Signes yu alerte (deret, tëj bu tar, yaram wu tàng, ndox muy génn, doom juy yëngu néew) dañuy laaj nga consulter léegi, am plan walla amul.',
      },
    ],
  },
  {
    id: 133,
    category: 'Post-partum',
    categoryWo: 'Ginnaaw doom',
    lifeStage: 'Maternité',
    lifeStageWo: 'Yaayam',
    lifeSituations: ['postpartum', 'pregnant'],
    ageRange: 'all',
    title: 'Soutien post-partum : où trouver de l\'aide après la naissance',
    titleWo: 'Ndimbal ginnaaw doom : fan la jëli ndimbal ginnaaw juddu gi',
    description:
      "Baby blues, épuisement, dépression post-partum : les ressources concrètes pour être soutenue après l'accouchement — famille, bajenu gox, structures de santé et lignes d'écoute.",
    descriptionWo:
      'Baby blues, sonn, dépression ginnaaw doom : ndimbal yu wér ngir ñu taxawu la ginnaaw fànnaan — njaboot, bajenu gox, structures de santé ak déglu.',
    stage: 'pregnant',
    audio: true,
    readTime: '15 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekibu SaxalWér',
    rating: 4.9,
    readers: 634,
    featured: false,
    tags: ['Post-partum', 'Soutien', 'Baby blues', 'Dépression post-partum', 'Santé mentale'],
    tagsWo: ['Ginnaaw doom', 'Ndimbal', 'Baby blues', 'Dépression', 'Wér gu xel'],
    content: [
      {
        type: 'heading',
        fr: 'Après la naissance : demander de l\'aide est normal',
        wo: 'Ginnaaw juddu gi : laaj ndimbal lu normal la',
      },
      {
        type: 'text',
        fr: "Les semaines qui suivent l'accouchement sont exigeantes pour le corps et pour le moral. Fatigue intense, pleurs sans raison, sentiment d'être dépassée : ces vécus sont fréquents et ne font pas de toi une mauvaise mère. Être soutenue n'est pas un luxe, c'est un besoin de santé.",
        wo: 'Ayubés yi topp fànnaan dañu jafe ci yaram ak ci xol. Sonn bu tar, jooy bu amul njeexit, yég ne dara ëpp na la : yëg-yëg yu bare lañu te duñu tax nga doon yaay ju bon. Am ndimbal du lu ëpp, aajo la ci wér.',
      },
      {
        type: 'heading',
        fr: 'Baby blues ou dépression post-partum ?',
        wo: 'Baby blues walla dépression ginnaaw doom ?',
      },
      {
        type: 'list',
        itemsFr: [
          'Baby blues (50-80 % des mères) : arrive 3-5 jours après la naissance, pleurs et sautes d\'humeur, passe seul en 1 à 2 semaines',
          'Dépression post-partum (10-15 %) : tristesse intense qui dure plus de 2 semaines, perte d\'intérêt pour le bébé, épuisement constant, pensées noires',
          'La dépression post-partum se soigne bien — mais elle nécessite une aide professionnelle, pas seulement du repos',
        ],
        itemsWo: [
          'Baby blues (50-80 % yaay yi) : dafay ñëw 3-5 fan ginnaaw juddu, jooy ak coppite xol, dafay jàll boppam ci 1 ba 2 ayubés',
          'Dépression ginnaaw doom (10-15 %) : naqar wu tar wuy yàgg lu ëpp 2 ayubés, ñàkk yitte ci doom ji, sonn bu sax, xalaat yu ñuul',
          'Dépression ginnaaw doom dafay faju bu baax — waaye dafa laaj ndimbalu professionnel, du noflaay rekk',
        ],
      },
      {
        type: 'heading',
        fr: 'Les ressources concrètes autour de toi',
        wo: 'Ndimbal yi la wër',
      },
      {
        type: 'list',
        itemsFr: [
          'La visite post-natale : prévue dans les 6 semaines après l\'accouchement au centre de santé — parles-y aussi de ton moral, pas seulement du bébé',
          'La bajenu gox de ton quartier : écoute, conseils et accompagnement vers les soins, gratuitement (demande au poste de santé)',
          'Les femmes de ta famille et le voisinage : accepter l\'aide pour les repas, le linge et le bébé n\'est pas une faiblesse',
          'Ton mari ou partenaire : l\'impliquer dans les nuits et les soins du bébé protège ta santé',
          'Les sages-femmes et médecins : en cas de tristesse durable, ce sont eux qui peuvent évaluer et orienter (psychologue, traitement si besoin)',
          "L'espace Soutien & écoute de SaxalWér : lignes d'écoute et annuaire de psychologues",
        ],
        itemsWo: [
          'Visite post-natale : ci 6 ayubés ginnaaw fànnaan ci centre de santé — waxal fa it sa xol, du doom ji rekk',
          'Bajenu gox bu sa gox : déglu, digalante ak gunge ci topptoo, ci dara (laajal ci poste de santé)',
          'Jigéeni sa njaboot ak dëkkandoo yi : nangu ndimbal ci lekk, fóot ak doom ji du ñàkk doole',
          'Sa jëkkër walla sa àndandoo : boole ko ci guddi yi ak topptoo doom ji dafay aar sa wér',
          'Sages-femmes ak doktoor yi : su naqar wi yàggee, ñoo mën a saytu te jubbanti la (psychologue, garab su aajo amee)',
          'Béréb Soutien & écoute bu SaxalWér : déglu ak annuaire psychologues',
        ],
      },
      {
        type: 'heading',
        fr: 'Astuces pour organiser ton soutien dès maintenant',
        wo: 'Ay digal ngir waajal sa ndimbal léegi léegi',
      },
      {
        type: 'list',
        itemsFr: [
          'Identifie dès la grossesse une ou deux personnes de confiance à qui tu pourras parler sans jugement',
          'Note le numéro de ta bajenu gox ou du centre de santé le plus proche avant la naissance, pas après',
          'Accepte les repas ou l\'aide ménagère qu\'on te propose, plutôt que de vouloir « tout gérer seule »',
          'Mets en place un roulement avec le papa ou l\'entourage pour les nuits, même partiel, pour souffler',
          'Autorise-toi à dire « je ne vais pas bien » sans attendre que la situation devienne critique',
        ],
        itemsWo: [
          'Xàmmeel léegi ci biir bi benn walla ñaari nit ñu wóolu ngay wax ak seen bu ñàkk atte',
          'Bind limero bajenu gox bi walla centre de santé bi gëna jege, laata juddu gi, du ginnaaw',
          'Nangul ñam walla ndimbal kër gi ñu la may, du bëgg « moom lépp sa bopp »',
          'Def ak baay bi walla njaboot gi wàll guddi yi, doonte bu tuuti, ngir noppalu',
          'Man nga wax « dama sonn » bu ñàkk yaakaar mbir mi soxor lool',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « Demander de l'aide après l'accouchement, c'est avouer qu'on n'y arrive pas. »\n✅ Réalité : Dans toutes les traditions, la nouvelle mère est entourée — ce n'est pas un échec, c'est la façon normale et saine de traverser cette période.\n\n❌ Mythe : « Si tu es soutenue par ta famille, tu n'as pas besoin d'aide professionnelle. »\n✅ Réalité : Le soutien familial et l'accompagnement médical ou psychologique se complètent, ils ne s'excluent pas — surtout en cas de dépression post-partum avérée.",
        wo: "❌ Fen : « Laaj ndimbal ginnaaw wàll bi, day wone ne mën-ulo. »\n✅ Dëgg : Ci aada yépp, yaay ju bees dañuy wër ko — du benn ndàggal, mooy yoon wu normal te wu wér ngir jaar ci jamono jii.\n\n❌ Fen : « Su njaboot gi la taxawoo, doo soxla ndimbalu professionnel. »\n✅ Dëgg : Ndimbalu njaboot ak ndimbal médical walla psychologique dañuy dooleente, du tere ku ci nekk — rawatina su dépression ginnaaw doom wóoree.",
      },
      {
        type: 'warning',
        fr: "Consulte sans attendre si : tristesse ou pleurs au-delà de 2 semaines, pensées de te faire du mal ou d'en faire au bébé, fièvre, saignements abondants, ou seins rouges et douloureux. Ce sont des urgences qui se traitent.",
        wo: 'Consultez te bul xaar su : naqar walla jooy lu ëpp 2 ayubés, xalaat di lor sa bopp walla doom ji, yaram wu tàng, deret ju bare, walla sein yu xonq te metti. Aajo yu ñuy faj lañu.',
      },
      {
        type: 'tip',
        fr: "Le rituel du massage post-partum au beurre de karité et la présence des femmes de la famille sont de vrais soutiens — combine-les avec le suivi médical, l'un n'exclut pas l'autre.",
        wo: 'Pétrisaas ginnaaw doom ak karite ak teewaayu jigéeni njaboot gi, ndimbal yu wér lañu — boole leen ak suivi médical, kenn du tere keneen.',
      },
      {
        type: 'quote',
        fr: '« Il faut tout un village pour élever un enfant — et pour soutenir sa mère. »',
        wo: '« Dëkk bépp a koy yar doom — te di taxawu yaayam. »',
      },
    ],
  },
  {
    id: 134,
    category: 'Fertilité',
    categoryWo: 'Fertilité',
    lifeStage: 'Conception',
    lifeStageWo: 'Am doom',
    lifeSituations: ['trying', 'curious', 'general'],
    ageRange: '18-45',
    title: 'Préparer son corps et son esprit à la maternité',
    titleWo: 'Waajal sa yaram ak sa xel ngir yaayu',
    description:
      "Avant même la grossesse, quelques mois de préparation font une vraie différence : bilan préconceptionnel, acide folique, hygiène de vie, équilibre émotionnel et dialogue de couple.",
    descriptionWo:
      'Balaa gàtt bi sax, ay weer yu waajal dañuy am njeriñ bu wér : bilan préconceptionnel, acide folique, dundin bu sell, jàmm xel ak waxtaanu sëy.',
    stage: 'pregnant',
    audio: true,
    readTime: '14 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekibu SaxalWér',
    rating: 4.9,
    readers: 728,
    featured: false,
    tags: ['Préconception', 'Fertilité', 'Grossesse', 'Préparation', 'Bien-être'],
    tagsWo: ['Balaa gàtt', 'Fertilité', 'Gàtt', 'Waajal', 'Jàmm'],
    content: [
      {
        type: 'heading',
        fr: 'Pourquoi se préparer avant la grossesse ?',
        wo: 'Lu tax waajal balaa gàtt bi ?',
      },
      {
        type: 'text',
        fr: "Les trois premiers mois de grossesse sont décisifs pour le bébé — souvent avant même que tu saches que tu es enceinte. Préparer son corps 3 à 6 mois à l'avance augmente les chances de concevoir, réduit les risques de complications et permet d'aborder la grossesse plus sereinement.",
        wo: 'Ñetti weer yu njëkk yu gàtt bi ñoo gën a am solo ngir doom ji — faral la balaa nga xam sax ne dangaa ëmb. Waajal sa yaram 3 ba 6 weer balaa, dafay yokk chances yu am doom, wàññi risques yu complications te tax nga dund gàtt bi ci jàmm.',
      },
      {
        type: 'heading',
        fr: 'La consultation préconceptionnelle',
        wo: 'Consultation balaa gàtt',
      },
      {
        type: 'text',
        fr: "C'est une visite chez la sage-femme ou le médecin AVANT d'arrêter la contraception. Au programme : vérification des vaccins (rubéole, tétanos, hépatite B), dépistages (VIH, syphilis, hépatites), bilan des maladies existantes (diabète, hypertension, drépanocytose) et ajustement des traitements incompatibles avec une grossesse.",
        wo: 'Seetsi sage-femme walla doktoor BALAA nga bàyyi contraception. Ci programme bi : seet vaccins yi (rubéole, tétanos, hépatite B), dépistages (VIH, syphilis, hépatites), saytu feebar yi am (diabète, tension, drépanocytose) ak jubbanti garab yi dul ànd ak gàtt.',
      },
      {
        type: 'heading',
        fr: 'Préparer son corps',
        wo: 'Waajal sa yaram',
      },
      {
        type: 'list',
        itemsFr: [
          "Acide folique (vitamine B9) : à commencer au moins 1 mois avant la conception — il prévient des malformations graves du bébé. Disponible en centre de santé, souvent gratuit",
          'Alimentation variée : céréales complètes, poissons, légumes verts, fruits, lait caillé',
          "Réduire thé/café, arrêter tabac et alcool — ils diminuent la fertilité et nuisent au bébé",
          'Atteindre un poids de forme : le surpoids comme la maigreur perturbent l\'ovulation',
          'Activité physique régulière et sommeil suffisant',
          'Soigner les dents : les infections dentaires augmentent les risques pendant la grossesse',
        ],
        itemsWo: [
          'Acide folique (vitamine B9) : tàmbali ko lu mat benn weer balaa conception — dafay fagaru malformations yu réy. Am na ci centre de santé, faral gratuit',
          'Lekk gu naat : céréales complètes, jën, xob yu wert, doomi garab, soow',
          'Wàññi attaaya/kafe, bàyyi tabak ak sangara — dañuy wàññi fertilité te lor doom ji',
          'Am poids bu sell : dund gu ëpp walla gu néew dañuy jaxase ovulation',
          'Jëf yaram bu sax ak nelaw bu doy',
          'Faj bëñ yi : feebar yu bëñ dañuy yokk risques ci diirub gàtt',
        ],
      },
      {
        type: 'heading',
        fr: 'Préparer son esprit et son couple',
        wo: 'Waajal sa xel ak sa sëy',
      },
      {
        type: 'list',
        itemsFr: [
          "Parlez-en à deux : projet, calendrier, partage des rôles — un projet bébé se porte à deux",
          'Réduire les sources de stress quand c\'est possible : le stress chronique perturbe le cycle',
          "Prévoir le budget : consultations prénatales, accouchement, layette — anticiper apaise",
          "S'entourer : identifier les femmes de confiance (mère, sœur, bajenu gox) qui accompagneront",
          "Accepter que cela puisse prendre du temps : jusqu'à 12 mois d'essais est normal",
        ],
        itemsWo: [
          'Waxtaane ko ñaar : projet bi, kalandriye bi, séddoo liggéey — projet doom, ñaar ñooy ko yor',
          'Wàññi stress bu mën : stress bu sax dafay jaxase cycle bi',
          'Waajal xaalis : consultations prénatales, fànnaan, yérey doom — waajal dafay dalal',
          'Wër sa bopp : xam jigéen ñi nga wóolu (yaay, mag, bajenu gox) ñiy ànd ak yow',
          'Nangu ne mën na yàgg : ba 12 weer di jéem, lu normal la',
        ],
      },
      {
        type: 'text',
        fr: "❌ Mythe : « La préparation à la grossesse, c'est uniquement l'affaire de la femme. »\n✅ Réalité : Le partenaire a lui aussi un rôle : son hygiène de vie (tabac, alcool, stress) influence la fertilité du couple, et son implication dès la préparation renforce le projet commun.\n\n❌ Mythe : « Si le premier mois d'essai ne marche pas, il y a un problème. »\n✅ Réalité : Il est tout à fait normal qu'une conception prenne plusieurs mois — jusqu'à 12 mois d'essais réguliers est considéré comme normal avant de consulter pour un bilan de fertilité.\n\n❌ Mythe : « Prendre de l'acide folique n'est utile qu'une fois la grossesse confirmée. »\n✅ Réalité : L'acide folique est surtout utile AVANT la conception et dans les toutes premières semaines, quand le système nerveux du bébé se forme — souvent avant que la grossesse ne soit détectée.",
        wo: "❌ Fen : « Waajal gàtt bi, jigéen ji rekk moo koy yor. »\n✅ Dëgg : Sa àndandoo itam am na wàllam : dundinam (tabak, sangara, stress) dafay laal fertilité bu ñaar ñi, te boole boppam ci waajal bi dafay dooleel projet bi ñu bokk.\n\n❌ Fen : « Su weer bu njëkk bu jéem bi baaxul, am na problème. »\n✅ Dëgg : Dafa normal lool conception di yàgg ay weer — ba 12 weer di jéem léegi léegi, lu normal la laata woolu ngir bilan fertilité.\n\n❌ Fen : « Acide folique jariñu na rekk bu gàtt bi wóoree. »\n✅ Dëgg : Acide folique jariñu na lool BALAA conception ak ci fan yu njëkk yi, bu système nerveux doom ji di sos — lu bari laata gàtt bi feeñ.",
      },
      {
        type: 'heading',
        fr: 'Où se tourner et qui consulter',
        wo: 'Fu nga war jëm ak kan nga war di woolu',
      },
      {
        type: 'text',
        fr: "Ta sage-femme ou ton médecin généraliste peut réaliser la consultation préconceptionnelle et t'orienter si besoin vers un(e) gynécologue pour un bilan plus approfondi. N'oublie pas d'y associer ton partenaire : certains examens (spermogramme, dépistage d'IST) le concernent directement. Utilise la carte des centres de santé et le répertoire de médecins de l'application pour trouver rapidement un rendez-vous près de chez toi et bien démarrer cette période de préparation.",
        wo: "Sa sage-femme walla sa dokkeer généraliste mën na def consultation préconceptionnelle te yóbbu la su soxla ci gynécologue ngir bilan bu gëna xóot. Bul fàtte boole sa àndandoo : yenn seetu (spermogramme, dépistage IST) dañu ko laal itam. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis gaaw rendez-vous jege sa kër te tàmbali bu baax jamono waajal jii.",
      },
      {
        type: 'warning',
        fr: "Si tu prends un traitement au long cours (épilepsie, hypertension, diabète, dépression...), n'arrête jamais seule : consulte AVANT le projet de grossesse pour adapter le traitement.",
        wo: 'Su ngay jël garab gu yàgg (épilepsie, tension, diabète, dépression...), bul ko bàyyi sa bopp mukk : consultez BALAA projet gàtt bi ngir jubbanti garab gi.',
      },
      {
        type: 'tip',
        fr: "Commence dès maintenant à noter tes cycles dans le suivi SaxalWér : connaître ta date d'ovulation est le premier outil pour concevoir — et ces données aideront la sage-femme si besoin.",
        wo: 'Tàmbali léegi bind say cycles ci suivi SaxalWér : xam sa bésu ovulation mooy jumtukaay bu jëkk ngir am doom — te xibaar yooyu dinañu dimbali sage-femme bi su aajo amee.',
      },
    ],
  },
  {
    id: 135,
    category: 'Bien-être',
    categoryWo: 'Jàmm',
    lifeStage: 'Découverte',
    lifeStageWo: 'Sëttali',
    lifeSituations: ['curious', 'general'],
    ageRange: 'all',
    title: 'Écoute de soi : comprendre ses émotions et les signaux du corps',
    titleWo: 'Dégante sa boppam : xam say yëgin ak say xewël yaram',
    description:
      'Fatigue, irritabilité, changements d’appétit ou de sommeil : apprendre à relier ce que ressent ton corps à ce que tu vis, pour mieux te comprendre et en parler si besoin.',
    descriptionWo:
      'Tàyyeel, mer, soppeeku ci lekk walla ci nelaw : jàng nga jokkoo li sa yaram di yëg ak li ngay dund, ngir gëna xam sa bopp te wax ko su soxla.',
    stage: 'young',
    audio: true,
    readTime: '9 min',
    author: 'Équipe SaxalWér',
    authorWo: 'Ekibu SaxalWér',
    rating: 4.7,
    readers: 0,
    featured: false,
    tags: ['Émotions', 'Bien-être', 'Écoute de soi', 'Santé mentale'],
    tagsWo: ['Yëgin', 'Jàmm', 'Dégante boppam', 'Wér xel'],
    content: [
      {
        type: 'heading',
        fr: 'Ton corps t’envoie des messages',
        wo: 'Sa yaram dafay yónnee la xibaar',
      },
      {
        type: 'text',
        fr: 'Le stress, la tristesse, l’anxiété ou la joie ne se vivent pas seulement « dans la tête » : ils se traduisent dans le corps — tension dans les épaules, boule au ventre, fatigue soudaine, cœur qui s’accélère. Apprendre à repérer ces signaux est la première étape pour comprendre ce que tu vis, avant même de trouver les mots pour l’expliquer.',
        wo: 'Stress, tiis, jaaxle walla bég du rekk lu dund ci « xel » : dañu leen di feeñ ci yaram bi — tension ci simis, biir buy tëj, tàyyeel bu gaaw, xol buy gaawal. Jàng a xam xewël yooyu mooy tàmbali ngir xam li ngay dund, balaa nga am baat yi war koo leeral.',
      },
      {
        type: 'list',
        itemsFr: [
          'Changements d’appétit (manger beaucoup plus ou beaucoup moins que d’habitude)',
          'Sommeil perturbé : difficulté à s’endormir, réveils fréquents, ou envie de dormir tout le temps',
          'Tensions physiques : mâchoires serrées, épaules remontées, maux de ventre ou de tête sans cause médicale claire',
          'Irritabilité ou envie de pleurer qui arrive « sans raison »',
          'Envie de t’isoler ou, à l’inverse, besoin constant d’être entourée',
        ],
        itemsWo: [
          'Soppeeku ci lekk (lekk lu bari walla lu tuuti, wuute ak sa aada)',
          'Nelaw buy jaaxal : jafe gaa nelaw, yee bu bari, walla bëgg a nelaw lu tar',
          'Tension ci yaram : bëñ yu tëj, simis yu jóg, metit biir walla bopp bu amul siin médical bu leer',
          'Mer walla bëgg a jooy bu ñëwaale « amul siin »',
          'Bëgg a des sa bopp walla, ci wéneen, soxla ñu wër la lu tar',
        ],
      },
      {
        type: 'heading',
        fr: 'Mettre des mots sur ce que tu ressens',
        wo: 'Wax say yëgin ak baat',
      },
      {
        type: 'text',
        fr: 'Noter chaque jour, en quelques mots, ce que tu ressens et ce qui s’est passé ce jour-là t’aide à voir des liens (une dispute, un examen, une période du cycle) que tu ne remarquerais pas autrement. Parler à une personne de confiance — une amie, un parent, une sage-femme — allège aussi ce que tu portes seule.',
        wo: 'Bind bés bu nekk, ak ay baat yu tuuti, li ngay yëg ak li xew bés booba dafay la dimbali gis jokkoo yi (werante, examen, waxtu cycle) yu doo mas a gis. Wax ak ku la wóolu — xarit, waajur, sage-femme — dafay itam woyofal li ngay yor sa bopp.',
      },
      {
        type: 'tip',
        fr: 'Le journal intégré à l’application peut t’aider à suivre humeur, énergie et symptômes au fil des jours — utile pour toi, et pour en parler clairement en consultation si besoin.',
        wo: 'Journal bi ci application bi mën na la dimbali topp humeur, doole ak symptômes bés bu nekk — jariñ na ngir yow, te ngir wax ko leer ci consultation su soxla.',
      },
      {
        type: 'warning',
        fr: 'Si la tristesse, l’anxiété ou la perte d’intérêt pour ce que tu aimais durent depuis plusieurs semaines et t’empêchent de vivre normalement, ce n’est pas quelque chose à « surmonter seule » : parles-en à un adulte de confiance ou une professionnelle de santé.',
        wo: 'Su tiis, jaaxle walla ñàkk bëgg-bëgg ci lu la neexoon yagg ay ayubés te tere la dund ci anam bu normal, du lu nga war a « muñ sa bopp » : wax ko ak ku la mag te wóolu walla jiganaaw wér-gi-yaram.',
      },
    ],
  },
  {
    id: 136,
    category: 'Sexualité & rapports',
    categoryWo: 'Séy ak jëkkër',
    lifeStage: 'Autonomie',
    lifeStageWo: 'Sag bopp',
    lifeSituations: ['general', 'contraception', 'curious'],
    ageRange: '18-49',
    title: 'Sexualité et vie de couple : communication, plaisir et prévention',
    titleWo: 'Séy ak dundu ñaar : waxtaan, neex ak jiitu',
    description:
      'Parler de ses envies, cultiver le plaisir à deux et continuer à se protéger même en couple stable : les bases d’une vie intime épanouie sur la durée.',
    descriptionWo:
      'Wax say bëgg-bëgg, yokk neex bi ci ñaar te sax jiitu, boo nekkee ci séy bu dëgër : pexe yu mag ngir dundu intime bu jàmm ci diirub bi.',
    stage: 'young',
    audio: false,
    readTime: '11 min',
    author: 'Équipe SaxalWér — revu par une professionnelle de santé',
    authorWo: 'Ekib SaxalWér — jiganaaw wér-gi-yaram moo ko seetlu',
    rating: 4.7,
    readers: 0,
    featured: false,
    tags: ['Sexualité', 'Couple', 'Communication', 'Plaisir', 'Prévention'],
    tagsWo: ['Séy', 'Ñaar', 'Waxtaan', 'Neex', 'Jiitu'],
    content: [
      {
        type: 'heading',
        fr: 'Parler de ses envies, un pilier de l’intimité',
        wo: 'Wax say bëgg-bëgg, mooy loxol séy bi',
      },
      {
        type: 'text',
        fr: 'Dans un couple installé, on suppose parfois « connaître » l’autre — au point d’arrêter de demander. Or les envies, le désir et le confort changent avec le temps, le stress, la fatigue ou une naissance. Prendre l’habitude de se demander « qu’est-ce qui te ferait plaisir aujourd’hui ? » ou « comment tu te sens ? » garde le dialogue vivant, sans attendre qu’un problème s’installe.',
        wo: 'Ci séy bu yàgg, ñu am na yoon ñuy foog ñu « xam » moroom gi — ba tas a laaj. Waaye bëgg-bëgg, neex ak jàmm dañuy soppeeku ak jamono, stress, tàyyeel walla ginnaaw doom. Woor sa bopp ci laaj « lan moo lay neex tey ? » walla « nan nga def ? » dafay wattu waxtaan bi bu dul xaar problème am.',
      },
      {
        type: 'heading',
        fr: 'Le plaisir, ça se cultive à deux',
        wo: 'Neex bi, dañu koy yokk ci ñaar',
      },
      {
        type: 'text',
        fr: 'Le plaisir féminin est souvent moins abordé que celui du partenaire, alors qu’il mérite tout autant d’attention. Il n’y a pas de « norme » à atteindre : explorer ensemble ce qui procure du bien-être, sans pression de performance, est plus utile qu’un objectif à remplir. Une baisse de désir ou une gêne qui dure n’est ni une fatalité ni un sujet honteux — elle se comprend et se soigne souvent bien.',
        wo: 'Neex jigéen ji, ñu wax ko lu néew wuute ak partenaire bi, fekk mu yelloo itam attention. Amul « norme » bu war a jot : seet ci ñaar li dëgg lay dalal, bu amul pression, gën na jariñ ci sa jub bu war a matale. Wàññiku bëgg-bëgg walla metit buy dëkk du yoon bu àndul ak saxal, du itam sujet bu ñu war a suturaal — dañu koy xam te dañu koy faj bu baax.',
      },
      {
        type: 'list',
        itemsFr: [
          'Parler avant, pendant et après : ce qui fait envie, ce qui gêne, ce qui a changé',
          'Utiliser un lubrifiant à base d’eau en cas de sécheresse : simple et efficace pour beaucoup de gênes légères',
          'Revoir régulièrement le choix contraceptif du couple : ce qui convenait à 20 ans ne convient pas toujours 10 ans plus tard',
          'Ne pas laisser une douleur pendant les rapports « pour ne pas déranger » : elle mérite d’être écoutée et traitée',
        ],
        itemsWo: [
          'Wax balaa, ci diggante ak ginnaaw : lan moo neex, lan moo tar, lan soppeeku',
          'Jëfandikoo lubrifiant ci ndox bu sedd : yombu te am njeriñ ci ay metit yu woyof',
          'Xoolaat tànn contraception bu ñaar ñi ci jamono yu yagg : li baaxoon ci 20 at duñu waroon baax 10 at ci kanam',
          'Bul bàyyi metit ci jëkkër « ngir bañ jaaxal » : mëriñ na ñu dégluel ko te faj ko',
        ],
      },
      {
        type: 'heading',
        fr: 'Prévention, même en couple stable',
        wo: 'Jiitu, boo nekkee sax ci séy bu dëgër',
      },
      {
        type: 'text',
        fr: 'La confiance dans une relation ne remplace pas le suivi médical : un dépistage IST reste pertinent après un changement de partenaire, et un bilan gynécologique annuel garde son utilité même sans symptôme. Prendre soin de sa vie intime, c’est aussi continuer à en parler avec une professionnelle de santé.',
        wo: 'Kóolute ci séy du wuutu suivi médical : dépistage IST am na solo ginnaaw soppeeku partenaire, te bilan gynécologique bu at bu nekk am na njeriñ, symptôme walla amul. Xool sa dund intime, mooy itam sax wax ko ak jiganaaw wér-gi-yaram.',
      },
      {
        type: 'tip',
        fr: 'Utilise la carte des centres de santé et le répertoire de médecins de l’application pour un dépistage ou un bilan gynécologique, et la fiche « Choisir sa méthode contraceptive » pour revoir vos options ensemble.',
        wo: 'Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir dépistage walla bilan gynécologique, te fiche « Tànnal sa méthode contraception » ngir xoolaat seen tànn ci ñaar.',
      },
    ],
  },
  {
    id: 137,
    category: 'Ménopause',
    categoryWo: 'Ménopause',
    lifeStage: 'Plénitude',
    lifeStageWo: 'Plénitude',
    lifeSituations: ['menopause', 'general'],
    ageRange: '45+',
    title: 'Santé osseuse à la ménopause : prévenir l’ostéoporose',
    titleWo: 'Wér ci buur yi ci ménopause : jiitu ostéoporose',
    description:
      'La baisse des œstrogènes accélère la perte osseuse après la ménopause. Ce qui augmente le risque, et les gestes simples qui protègent tes os au quotidien.',
    descriptionWo:
      'Wàññiku hormones yi dafay gaawal wàññiku buur yi ginnaaw ménopause. Lu yokk risque bi, ak jëf yu yomb yi war buur yi bés bu nekk.',
    stage: 'mature',
    audio: true,
    readTime: '10 min',
    author: 'Dr. Mariama Sow, Gynécologue',
    authorWo: 'Dr. Mariama Sow, Gynécologue',
    rating: 4.7,
    readers: 0,
    featured: false,
    tags: ['Ménopause', 'Santé osseuse', 'Ostéoporose', 'Prévention'],
    tagsWo: ['Ménopause', 'Wér buur', 'Ostéoporose', 'Jiitu'],
    content: [
      {
        type: 'heading',
        fr: 'Pourquoi les os se fragilisent à la ménopause',
        wo: 'Lu tax buur yi di néew doole ci ménopause',
      },
      {
        type: 'text',
        fr: 'Les œstrogènes protègent naturellement la densité osseuse. Leur baisse brutale à la ménopause accélère la perte de masse osseuse, surtout dans les 5 à 10 ans qui suivent. L’ostéoporose qui en résulte est silencieuse : elle ne fait pas mal et se révèle souvent seulement après une fracture, parfois pour un choc minime (une chute de sa hauteur, par exemple).',
        wo: 'Hormones yi (œstrogènes) dañuy aar densité buur yi ci anam bu aju. Wàññiku bi gaaw ci ménopause dafay gaawal wàññiku buur, rawatina ci 5 ba 10 at yi ci topp. Ostéoporose bi ci jóge dafa ne wet : du metti te bari na fois du feeñ lu dul ginnaaw fracture, yenn saa ci coup bu ndaw (dagg, misal).',
      },
      {
        type: 'list',
        itemsFr: [
          'Antécédents familiaux d’ostéoporose ou de fracture',
          'Ménopause précoce (avant 40-45 ans) ou ménopause chirurgicale',
          'Tabagisme et consommation élevée d’alcool',
          'Sédentarité prolongée et faible exposition au soleil',
          'Alimentation pauvre en calcium sur de longues années',
        ],
        itemsWo: [
          'Waa kër bu am ostéoporose walla fracture',
          'Ménopause bu njëkk waxtu (balaa 40-45 at) walla ménopause bu chirurgie',
          'Tabañ ak naan sangara bu bari',
          'Toog bu yagg te ñàkk jant',
          'Lekk bu néew calcium ci ay at yu yagg',
        ],
      },
      {
        type: 'heading',
        fr: 'Des gestes de prévention au quotidien',
        wo: 'Jëf yu jiitu bés bu nekk',
      },
      {
        type: 'list',
        itemsFr: [
          'Calcium : produits laitiers, petits poissons avec arêtes, légumes verts à feuilles',
          'Vitamine D : exposition raisonnable au soleil, compléments si besoin (à discuter avec un médecin)',
          'Activité physique portée par le poids du corps : marche, montée d’escaliers, renforcement musculaire léger',
          'Réduire ou arrêter le tabac, limiter l’alcool',
        ],
        itemsWo: [
          'Calcium : meew ak li ci bawoo, jën yu ndaw ak yax, lëkk yu vert',
          'Vitamine D : jant bu doy, compléments su soxla (wax ko ak dokkeer)',
          'Jëf yaram buy yor poids-am : dox, yéegu escalier, dëgg matt bu woyof',
          'Wàññi walla bàyyi tabañ, wàññi sangara',
        ],
      },
      {
        type: 'tip',
        fr: 'En cas de facteurs de risque, une ostéodensitométrie (examen simple et non invasif) permet de mesurer la densité osseuse et d’agir tôt si besoin. Utilise la carte des centres de santé et le répertoire de médecins de l’application pour en parler à une professionnelle.',
        wo: 'Bu ameek facteurs de risque, ostéodensitométrie (examen bu yomb) mën na natt densité buur yi te jëf gaaw su soxla. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir wax ko ak jiganaaw wér-gi-yaram.',
      },
      {
        type: 'warning',
        fr: 'Une fracture survenue après une chute de faible hauteur (par exemple en te levant ou en marchant) n’est jamais anodine après la ménopause : consulte pour un bilan osseux.',
        wo: 'Fracture bu am ginnaaw coup bu ndaw (misal ci sa jóge walla ci dox) du lu ñu war a yeewu ginnaaw ménopause : consultez ngir bilan buur.',
      },
    ],
  },
  {
    id: 138,
    category: 'Ménopause',
    categoryWo: 'Ménopause',
    lifeStage: 'Plénitude',
    lifeStageWo: 'Plénitude',
    lifeSituations: ['menopause', 'general'],
    ageRange: '45+',
    title: 'Santé cardiovasculaire après la ménopause',
    titleWo: 'Wér xol ak deret ginnaaw ménopause',
    description:
      'Le risque cardiovasculaire augmente après la ménopause. Les indicateurs à surveiller et l’hygiène de vie qui protège vraiment le cœur.',
    descriptionWo:
      'Risque ci xol ak deret dafay yokk ginnaaw ménopause. Xibaar yi war a topp ak dundin bi war xol bi ci anam bu wóor.',
    stage: 'mature',
    audio: true,
    readTime: '10 min',
    author: 'Dr. Mariama Sow, Gynécologue',
    authorWo: 'Dr. Mariama Sow, Gynécologue',
    rating: 4.7,
    readers: 0,
    featured: false,
    tags: ['Ménopause', 'Santé cardiovasculaire', 'Hypertension', 'Prévention'],
    tagsWo: ['Ménopause', 'Wér xol', 'Tension', 'Jiitu'],
    content: [
      {
        type: 'heading',
        fr: 'Un risque qui augmente avec la ménopause',
        wo: 'Risque buy yokk ak ménopause',
      },
      {
        type: 'text',
        fr: 'Avant la ménopause, les œstrogènes offrent une protection relative du système cardiovasculaire. Cette protection diminue après la ménopause : le risque de tension artérielle élevée, de cholestérol qui se déséquilibre et de prise de poids abdominale augmente progressivement, rejoignant peu à peu celui des hommes du même âge.',
        wo: 'Balaa ménopause, hormones yi (œstrogènes) dañuy aar xol bi ak deret bi ci anam bu doy. Aar bii dafay wàññiku ginnaaw ménopause : risque tension buy yokk, cholestérol buy jaxase ak biir buy yokk dañuy tàmbali yokk ndànk-ndànk, bay bokk ak góor yu ci mel ni mag ñi.',
      },
      {
        type: 'list',
        itemsFr: [
          'Tension artérielle : à mesurer régulièrement, y compris sans symptôme',
          'Cholestérol et glycémie : un bilan sanguin périodique est recommandé',
          'Tour de taille : une graisse abdominale qui augmente est un signal à prendre au sérieux',
          'Essoufflement inhabituel à l’effort ou fatigue persistante',
        ],
        itemsWo: [
          'Tension : natt ko bu dëgëër, symptôme walla amul',
          'Cholestérol ak glycémie : bilan sanguin bu dëgëër war na am',
          'Tour taille : biir buy yokk mooy siin bu war a jël bu wóor',
          'Ñàkk souffle bu bees ci jëf walla tàyyeel bu dëkk',
        ],
      },
      {
        type: 'heading',
        fr: 'Une hygiène de vie qui protège vraiment le cœur',
        wo: 'Dundin buy aar xol bi ci anam bu wóor',
      },
      {
        type: 'list',
        itemsFr: [
          'Activité physique régulière : marche rapide 30 minutes la plupart des jours',
          'Alimentation : moins de sel et de graisses saturées, plus de fruits, légumes, poissons et légumineuses',
          'Arrêt du tabac : bénéfice rapide et majeur pour le cœur, à tout âge',
          'Gestion du stress et sommeil suffisant : deux piliers souvent sous-estimés',
        ],
        itemsWo: [
          'Jëf yaram bu dëgëër : dox bu gaaw 30 minutes bés yu bari',
          'Lekk : wàññi xorom ak graisse, yokk fruits, lëgum, jën ak njéli',
          'Bàyyi tabañ : njariñ gaaw te réy ngir xol bi, ci at bu nekk',
          'Xool stress ak nelaw bu doy : ñaari ndëgërël yu ñu wara jël bu wóor',
        ],
      },
      {
        type: 'tip',
        fr: 'Un bilan cardiovasculaire (tension, cholestérol, glycémie) une fois par an est un bon repère à partir de la ménopause. Utilise la carte des centres de santé et le répertoire de médecins de l’application pour l’organiser.',
        wo: 'Bilan xol ak deret (tension, cholestérol, glycémie) benn yoon ci at mooy jumtukaay bu baax li dale ci ménopause. Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir wattu ko.',
      },
      {
        type: 'warning',
        fr: 'Une douleur ou une oppression dans la poitrine, un essoufflement soudain ou des palpitations inhabituelles nécessitent une consultation en urgence — n’attends pas.',
        wo: 'Metit walla bàyyeek ci dënn bi, ñàkk souffle bu gaaw walla xol buy dogu bu bees war na consultation bu gaaw — bul xaar.',
      },
    ],
  },
  {
    id: 139,
    category: 'IST & Prévention',
    categoryWo: 'IST & Prévention',
    lifeStage: 'Toutes',
    lifeStageWo: 'Yépp',
    lifeSituations: ['general', 'contraception', 'curious'],
    ageRange: 'all',
    title: 'Condylomes génitaux : les comprendre pour mieux se protéger',
    titleWo: 'Condylomes génitaux : xam ko ngir gën a aar sa bopp',
    description:
      'Verrues génitales dues au papillomavirus (HPV) : causes, symptômes, traitements possibles et surtout comment les prévenir (vaccination, préservatif, dépistage).',
    descriptionWo:
      'Verrues génitales yu bawoo ci papillomavirus (HPV) : siin yi, symptômes yi, garab yi am ak lu gën a am solo ni ngay aar sa bopp (vaccination, préservatif, dépistage).',
    stage: 'young',
    audio: true,
    readTime: '10 min',
    author: 'Dr. Astou Fall, Gynécologue',
    authorWo: 'Dr. Astou Fall, Gynécologue',
    rating: 4.6,
    readers: 0,
    featured: false,
    tags: ['IST', 'HPV', 'Condylomes', 'Prévention', 'Vaccination'],
    tagsWo: ['IST', 'HPV', 'Condylomes', 'Prévention', 'Vaccination'],
    content: [
      {
        type: 'heading',
        fr: 'Que sont les condylomes génitaux ?',
        wo: 'Lu condylomes génitaux yi ?',
      },
      {
        type: 'text',
        fr: 'Les condylomes génitaux (aussi appelés verrues génitales) sont de petites excroissances causées par certains types du papillomavirus humain (HPV), une infection sexuellement transmissible (IST) très fréquente. La majorité des personnes sexuellement actives rencontreront un HPV au moins une fois dans leur vie, mais tous les types ne causent pas de condylomes : ceux qui en sont responsables (surtout les types 6 et 11) sont différents des types à risque de cancer du col de l’utérus — d’où l’importance de continuer le dépistage régulier même sans lésion visible.',
        wo: 'Condylomes génitaux yi (ñu leen di woowe itam verrues génitales) ay excroissances yu ndaw yu bawoo ci yenn types bu papillomavirus humain (HPV), IST bu bari lool. Ëpp ci ñi am jaxaan dinañu dund HPV benn yoon ci seen dund, waaye du ñu ñépp di indi condylomes : ñi koy indi (rawatina types 6 ak 11) wuute nañu ak types yi mën a indi cancer du col de l’utérus — moo tax war nañu wattu dépistage bu sax, su fekkee amul lésion bu feeñ.',
      },
      {
        type: 'heading',
        fr: 'Transmission et facteurs favorisants',
        wo: 'Naka mu di jëloo ak siin yi koy yokk',
      },
      {
        type: 'list',
        itemsFr: [
          'Transmission par contact sexuel (vaginal, anal ou oral) avec une personne infectée',
          'Le virus peut se transmettre même en l’absence de lésion visible',
          'Facteurs qui augmentent le risque : immunodépression, tabac, multipartenariat, jeune âge',
        ],
        itemsWo: [
          'Dafay jëloo ci jaxaan (vaginal, anal walla oral) ak nit ku ame ko',
          'Virus bi mën na jëloo su fekkee lésion bu feeñ amul',
          'Siin yi koy yokk : immunodépression, tabañ, jaxaan ak nit yu bare, ndaw at',
        ],
      },
      {
        type: 'heading',
        fr: 'Les symptômes à repérer',
        wo: 'Symptômes yi war a gis',
      },
      {
        type: 'list',
        itemsFr: [
          'Petites excroissances molles, rosées ou couleur chair',
          'Forme en chou-fleur ou en crête de coq',
          'Localisation possible : vulve, vagin, col, pénis, scrotum, périnée ou anus',
          'Souvent indolores, mais peuvent provoquer démangeaisons, gêne ou saignements après les rapports',
        ],
        itemsWo: [
          'Excroissances yu ndaw, yu nooy, rose walla melo yaram',
          'Anam bu mel ni chou-fleur walla crête de coq',
          'Mën na feeñ ci : vulve, vagin, col, pénis, scrotum, périnée walla anus',
          'Lu bari du metti, waaye mën na indi ñaxtu, jafe-jafe walla deret ginnaaw jaxaan',
        ],
      },
      {
        type: 'heading',
        fr: 'Les traitements possibles',
        wo: 'Garab yi am',
      },
      {
        type: 'text',
        fr: 'Il n’existe pas de traitement qui élimine complètement le virus, mais les lésions elles-mêmes peuvent être traitées. Le choix dépend de la taille, du nombre et de l’emplacement des condylomes, et se décide avec un professionnel de santé.',
        wo: 'Amul garab buy fey virus bi bu mat. Waaye lésions yi ci seen bopp mën nañu ko faj. Garab bi dafay aju ci limu condylomes yi, seen bnarey ak fu ñu féete, te dañu koy tànn ak professionnel de santé.',
      },
      {
        type: 'list',
        itemsFr: [
          'Traitements locaux appliqués par la patiente : podophyllotoxine (solution ou gel), imiquimod (crème qui stimule le système immunitaire local), crème à base de sinécatéchines (extrait de thé vert)',
          'Traitements par un professionnel de santé : acide trichloroacétique ou bichloroacétique, cryothérapie (congélation des lésions), électrocoagulation, exérèse chirurgicale',
        ],
        itemsWo: [
          'Garab yu ñuy jëfandikoo ci sa bopp : podophyllotoxine (solution walla gel), imiquimod (crème buy jógloo système immunitaire biir), crème bu bawoo ci thé vert',
          'Garab yu professionnel de santé di def : acide trichloroacétique walla bichloroacétique, cryothérapie (fedd lésions yi), électrocoagulation, exérèse chirurgicale',
        ],
      },
      {
        type: 'tip',
        fr: 'Un suivi régulier est important après le traitement, car les récidives sont fréquentes — ce n’est pas un échec, c’est le fonctionnement habituel du virus.',
        wo: 'Suivi bu sax am na solo ginnaaw garab bi, ndax récidives yi dañuy bari — du ndogal bu yàqu, mooy ni virus bi di doxe.',
      },
      {
        type: 'heading',
        fr: 'La prévention, la meilleure protection',
        wo: 'Jiitu, mooy aar bu gën a baax',
      },
      {
        type: 'list',
        itemsFr: [
          'Vaccination contre le HPV : recommandée dès 11-14 ans (filles et garçons), possible jusqu’à 26 ans et parfois jusqu’à 45 ans selon avis médical',
          'Utilisation correcte et régulière du préservatif : réduit le risque de transmission mais ne protège pas à 100 %',
          'Limiter le nombre de partenaires sexuels',
          'Renforcer le système immunitaire : arrêt du tabac, alimentation équilibrée, activité physique, gestion du stress',
        ],
        itemsWo: [
          'Vaccination ci HPV : dañu koy digal li dale ci 11-14 at (jigéen ak góor), mën na am ba 26 at te yenn saay ba 45 at ci ndigalu doktoor',
          'Jëfandikoo préservatif bu jub te bu sax : dafay wàññi risque jëloo waaye du aar bu mat 100 %',
          'Wàññi limu jaxaan yi',
          'Dëgëral système immunitaire : bàyyi tabañ, lekk bu wér, jëf yaram, xool stress',
        ],
      },
      {
        type: 'heading',
        fr: 'Dépistage et consultation',
        wo: 'Dépistage ak woolu',
      },
      {
        type: 'text',
        fr: 'En cas de lésion génitale, consulte rapidement un professionnel de santé plutôt que de deviner ou d’essayer un remède maison. Le dépistage régulier du cancer du col de l’utérus (frottis ou test HPV) reste essentiel, indépendamment de la présence ou non de condylomes.',
        wo: 'Su fekkee am nga lésion génitale, woolu bu gaaw professionnel de santé, bul foog walla jël garab kër. Dépistage bu sax bu cancer du col de l’utérus (frottis walla test HPV) am na solo lool, ci lu ci bokk am walla amul condylomes.',
      },
      {
        type: 'warning',
        fr: 'Consulte sans attendre si une lésion apparaît ou change pendant la grossesse, saigne, grossit rapidement, ou s’accompagne de douleur importante : ces situations nécessitent un avis médical adapté.',
        wo: 'Woolu bu ñàkk yaakaar su lésion feeñee walla soppikoo ci diirub gàtt, deret, gaaw a réy, walla àndaale ak metit bu réy : xew-xew yooyu war nañu ndigalu doktoor bu jub.',
      },
      {
        type: 'tip',
        fr: 'Utilise la carte des centres de santé et le répertoire de médecins de l’application pour trouver une consultation près de chez toi.',
        wo: 'Jëfandikoo carte des centres de santé ak répertoire des médecins ci application bi ngir gis consultation jege sa kër.',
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
		case 17:
			return [
				heading('Après la prise', 'Ginnaaw nga ko naan'),
				list(
					[
						'De légers saignements ou un décalage de tes prochaines règles sont possibles et ne veulent pas forcément dire qu’elle n’a pas fonctionné.',
						'Des nausées passagères peuvent survenir dans les heures qui suivent.',
						'Elle peut être un peu moins efficace chez les femmes en surpoids selon le type utilisé — demande conseil si c’est ton cas.',
					],
					[
						'Deret bu ndaw walla règles yu bees yu wéy mën nañu am te du tekki ne garab bi jëfandikoowul.',
						'Nausées bu diir tuuti mën na am ci waxtu yi ci topp.',
						'Mën na gën a néew doole ci jigéen yu am ndoxoy yu bari selon garab bi — laajal ndigal su fekkee mooy sa xaalis.',
					]
				),
				heading('Après, penser à une méthode régulière', 'Ginnaaw, xalaatal méthode bu siiw'),
				text(
					'La contraception d’urgence protège seulement ce rapport-là. Si tu la prends souvent, c’est le bon moment d’en parler à une professionnelle pour trouver une méthode régulière adaptée à ta vie.',
					'Contraception d’urgence dafay aar rapport boobu rekk. Bu nga ko naanee bu bari, mooy waxtu wu baax ngir waxtaan ak jiganaaw ngir gis méthode bu siiw bu méngoo ak sa dund.'
				),
				warning(
					'Si tes règles ont plus de 7 jours de retard, si tu as une douleur intense ou inhabituelle d’un côté du ventre, un test de grossesse ou une consultation permettent d’écarter une grossesse, y compris une grossesse extra-utérine.',
					'Su sa règles yi weesoo 7 fan retard, su nga am mettit bu tar walla bu dul siiw ci benn wetu biir, test gàtt walla consultation mën nañu wóor ndax amul ëmb, ci lu jëm itam ci ëmb bu génn utérus bi.'
				),
				...buildCenterSections(article),
			];
		case 18:
			return [
				heading('Faire le test au bon moment', 'Def test bi ci waxtu wu jub'),
				list(
					[
						'Un test urinaire est le plus fiable à partir du premier jour de retard de règles.',
						'Fais-le de préférence le matin, quand les urines sont plus concentrées.',
						'Un test très précoce peut donner un faux négatif : recommence quelques jours plus tard si le doute persiste.',
					],
					[
						'Test ci saw mooy gën a wóor li dale ci bés bu njëkk bu retard règles.',
						'Defal ko ci suba, waxtu bu saw bi gën a dëgër.',
						'Test bu njëkk lool mën na jox faux négatif : delluwaatal ay fan ci kanam su duda bi wéyee.',
					]
				),
				heading('Si le test est positif', 'Su test bi wóoree'),
				text(
					'Prends rendez-vous pour une première consultation prénatale le plus tôt possible, idéalement avant 12 semaines. On y vérifie ta santé, la date prévue et on te propose un bilan adapté.',
					'Jëlal rendez-vous ngir consultation prénatale bu njëkk bu gaaw, gën na bala 12 semaines. Foofu dañuy seetaan sa wér-gi-yaram, bés bi war a am ak bilan bu méngoo.'
				),
				tip(
					'La prise d’acide folique dès que tu envisages ou découvres une grossesse aide au bon développement du bébé — demande-en à une professionnelle de santé.',
					'Naan acide folique ci saa si ngay xalaat walla gis nga ëmb dafay dimbali doom bi mag bu baax — laajal ko ci jiganaaw wér-gi-yaram.'
				),
				warning(
					'Une douleur intense d’un seul côté du ventre, des saignements abondants ou un malaise en début de grossesse doivent être vus rapidement, pour écarter une grossesse extra-utérine.',
					'Mettit bu tar ci benn wetu biir rekk, deret bu bari walla ngëlén ci njëkk ëmb war nañu ñu leen seetaan bu gaaw, ngir wóor ndax amul ëmb bu génn utérus bi.'
				),
				...buildCenterSections(article),
			];
		case 19:
			return [
				heading('Les options selon les symptômes', 'Options yi selon symptômes yi'),
				list(
					[
						'Sans symptôme gênant : une simple surveillance régulière suffit souvent.',
						'Règles abondantes ou douloureuses : des traitements médicaux peuvent réduire les saignements avant d’envisager autre chose.',
						'Gêne importante ou désir de grossesse compliqué par le fibrome : une intervention peut être discutée selon la taille et la position.',
					],
					[
						'Su amul symptôme buy tox : xool bu sax rekk daf a doy ci ëpp.',
						'Règles yu bari walla yu metti : garab yu médical mën nañu wàññi deret bi bala xalaat leneen.',
						'Coono bu réy walla bëgg-bëgg ëmb bu jafe ndax fibrome bi : opération mën na am waxtaan selon tolluwaay ak bérab bi.',
					]
				),
				tip(
					'En cas de règles très abondantes de façon répétée, manger des aliments riches en fer (viande, poisson, légumes verts, dattes) aide à limiter la fatigue liée à l’anémie.',
					'Su règles yu bari di dellusi ay yoon, lekk lu am fer (yàpp, jën, verdure, tàndarma) dafay dimbali wàññi tàyyeel bu jëm ci anémie.'
				),
				...buildCenterSections(article),
			];
		case 20:
			return [
				heading('Bien réagir face à un changement', 'Jëf bu jub bu soppeeku am'),
				list(
					[
						'Évite les douches vaginales internes : elles perturbent l’équilibre naturel et favorisent les infections plutôt que de les prévenir.',
						'Préfère des sous-vêtements en coton et évite les protections parfumées.',
						'Ne commence pas un traitement sans avis, même vendu librement : la cause doit d’abord être identifiée.',
					],
					[
						'Moytu duuj vagin bi ci biir : dañuy yàq ndaje bu ndaje bi te dañuy indi feebar diko fagaru.',
						'Tànnal yère yu coton te moytu protections yu am xeeñ.',
						'Bul tàmbali garab bu amul avis, doonte ñuy jaay ko librement : lu ko waral war naa ñu ko xam ci njëkk.',
					]
				),
				heading('Ce qu’une consultation permet', 'Li consultation mën a def'),
				text(
					'Un prélèvement simple et rapide permet d’identifier la cause exacte — mycose, vaginose bactérienne ou IST — et donc de proposer le bon traitement. Si une IST est confirmée, le ou la partenaire doit aussi être dépisté·e et traité·e.',
					'Prélèvement bu yomb te gaaw mën na wone lu ko waral ci wàll — mycose, vaginose bactérienne walla IST — te jox garab bu jub. Su IST wóoree, partenaire bi itam war naa ñu ko saytu te faj ko.'
				),
				...buildCenterSections(article),
			];
		case 21:
			return [
				heading('Des gestes qui aident au quotidien', 'Jëf yiy dimbali ci bés bu nekk'),
				list(
					[
						'Garder des horaires de sommeil réguliers, même le week-end.',
						'Limiter la caféine et l’alcool en fin de journée, qui perturbent le sommeil et peuvent accentuer les bouffées de chaleur.',
						'Une pièce fraîche et des vêtements légers la nuit aident à mieux dormir malgré les bouffées de chaleur.',
						'Une activité physique douce et régulière améliore souvent l’humeur et la qualité du sommeil.',
					],
					[
						'Sax ci waxtu nelaw yu sax, doonte week-end.',
						'Wàññi caféine ak alcool ci njeexital bés bi, dañuy yàq nelaw te yokk bouffées de chaleur yi.',
						'Néeg bu sedd ak yère yu woyof guddi dañuy dimbali nelaw doonte bouffées de chaleur yi am.',
						'Tàggat-yaram bu woyof te bu sax dafay dimbali humeur ak nelaw.',
					]
				),
				tip(
					'Parler du sommeil, de l’anxiété ou de l’humeur en consultation n’est jamais un détail sans importance : des solutions simples (traitement, accompagnement) existent souvent.',
					'Wax ci nelaw, anxiété walla humeur ci consultation du mbir bu amul solo : solutions yu yomb (garab, ndimbal) am na ci ëpp.'
				),
				warning(
					'Si la tristesse devient envahissante, si tu perds goût à tout ou si des pensées sombres apparaissent, parles-en rapidement à une professionnelle de santé ou à une personne de confiance : ce n’est pas une faiblesse, c’est un signal à prendre au sérieux.',
					'Su naqar di yokk lool, su la neex sotoo ci lépp walla xalaat yu bon feeñ, waxal ko bu gaaw ak jiganaaw wér-gi-yaram walla nit ku nga wóolu : du néew-doole, mooy firnde bu war a jàppe ci solo.'
				),
				...buildCenterSections(article),
			];
		case 22:
			return [
				heading('Reconnaître les signes de pression ou de contrôle', 'Xàmmee firnde u pression walla contrôle'),
				list(
					[
						'Être isolée de sa famille ou de ses ami·e·s, ou surveillée en permanence.',
						'Se sentir obligée d’accepter un rapport pour éviter des reproches, du chantage ou de la violence.',
						'Avoir peur de dire non ou de poser une limite.',
					],
					[
						'Ñu la teg ci wet sa njaboot walla say xarit, walla ñu la topp ci saa su nekk.',
						'Yëg ne dangay wara nangu rapport ngir moytu ñaan, chantage walla fitna.',
						'Ragal wax déedéet walla tere sa limite.',
					]
				),
				heading('Où trouver de l’aide', 'Fan la jëli ndimbal'),
				text(
					'Si tu te reconnais dans ces situations, tu n’es pas seule et ce n’est pas de ta faute. Le hub « Soutien & écoute » de l’application regroupe des ressources et des contacts pour les violences basées sur le genre.',
					'Su nga gis sa bopp ci xaalis yii, doo la kenn te du sa bàkkaar. Bërëb « Soutien & écoute » ci application bi dafa dajale ressources ak contacts ngir fitna yu aju ci séy.'
				),
				tip(
					'Parler à une seule personne de confiance — amie, membre de la famille, professionnelle — est déjà un premier pas important.',
					'Wax ak benn nit ku nga wóolu — xarit, waa njaboot, jiganaaw — mooy jërël njëkk bu am solo.'
				),
				...buildCenterSections(article),
			];
		case 23:
			return [
				heading('Gérer les douleurs et les crevasses', 'Jëf ci mettit ak crevasses yi'),
				list(
					[
						'Vérifie que le bébé prend bien tout le mamelon et pas seulement le bout, ce qui limite souvent la douleur.',
						'Une goutte de lait maternel étalée sur le mamelon après la tétée peut aider à cicatriser.',
						'En cas de seins engorgés, une compresse tiède avant la tétée et une compresse fraîche après peuvent soulager.',
					],
					[
						'Xoolal ndax doom bi jàpp naa ween wépp, du bopp bi rekk, loolu dafay wàññi mettit yu bare.',
						'Meew bu ndaw bu ñu tegg ci ween wi ginnaaw doom bi naan mën na dimbali cicatrisation.',
						'Su ween yi rëyee, compresse bu tàng bala doom bi naan ak compresse bu sedd ginnaaw mën nañu dalal.',
					]
				),
				heading('Si l’allaitement n’est pas possible ou pas choisi', 'Su allaitement mënatul walla nga tannul ko'),
				text(
					'Nourrir son bébé au lait infantile est un choix tout aussi valable. Ce qui compte, c’est que le bébé grandisse bien et que toi tu ailles bien : il n’y a aucune faute à ne pas allaiter ou à arrêter.',
					'Lekkal doom bi ak meew infantile mooy tànn bu am solo itam. Li am solo mooy doom bi mag bu baax te yaw nekk bu baax : amul bàkkaar bu doo allaiter walla bu ko bàyyi.'
				),
				...buildCenterSections(article),
			];
		case 24:
			return [
				heading('Se remettre physiquement', 'Delluwaat ci yaram'),
				text(
					'Un léger saignement peut durer quelques jours à quelques semaines. Les règles reviennent généralement dans les 4 à 6 semaines. Il est possible de retomber enceinte avant leur retour, donc parle de contraception avec une professionnelle si tu ne souhaites pas de grossesse immédiate.',
					'Deret bu ndaw mën na yàgg ay fan ba ay semaine. Règles yi dañuy dellusi ci diggante 4 ba 6 semaines. Mën nga mën a ëmb bala règles yi dellusi, wax ci contraception ak jiganaaw su bëggoo ëmb ci saa si.'
				),
				heading('Traverser l’épreuve émotionnellement', 'Jaar ci nattu bi ci xol'),
				list(
					[
						'La tristesse, la colère ou le sentiment de vide sont des réactions normales, quelle que soit l’avancée de la grossesse.',
						'Il n’y a pas de « bonne durée » pour faire son deuil : chacune avance à son rythme.',
						'En parler avec ton ou ta partenaire, une personne de confiance ou une professionnelle peut alléger le poids de cette épreuve.',
					],
					[
						'Naqar, mer walla yëg xóom yépp lañu réaction yu jub, doonte ëmb bi mana yagg.',
						'Amul « diir bu baax » ngir jaar ci deuil bi : ku nekk am na sa rythme.',
						'Wax ko ak sa partenaire, nit ku nga wóolu walla jiganaaw mën na woyofal diis bu nattu bii.',
					]
				),
				tip(
					'La majorité des femmes qui vivent une fausse couche ont ensuite une grossesse qui se déroule bien : cette épreuve ne dit rien de tes chances futures.',
					'Xaaj bu bari ci jigéen yi jaar ci fausse couche am nañu ëmb bu wéy bu baax : nattu bii waxul dara ci say chances ci kanam.'
				),
				...buildCenterSections(article),
			];
		case 101:
			return [
				heading('Des gestes qui soulagent au quotidien', 'Jëf yiy dalal ci bés bu nekk'),
				list(
					[
						'La chaleur (bouillotte, linge tiède) sur le bas-ventre détend les muscles et calme souvent la douleur.',
						'Une activité douce (marche, étirements) peut aider plus que le repos strict.',
						'Une bonne hydratation et un repos suffisant soutiennent le corps pendant les épisodes douloureux.',
					],
					[
						'Tàngoor (bouillotte, tuur bu tàng) ci suuf biir dafay woyofal muscles yi te dalal metit bi.',
						'Jëf bu woyof (dox, étirements) mën na dimbali ëpp noflaay bu wéddu.',
						'Naan ndox lu doy ak noflaay lu doy dañuy dimbali yaram bi ci waxtu metit yi.',
					]
				),
				heading('Quand consulter', 'Kañ nga wara konsulte'),
				list(
					[
						'Douleur si intense qu’elle empêche de vivre normalement.',
						'Douleur nouvelle en dehors des règles, ou pendant les rapports.',
						'Douleur d’un seul côté associée à un retard de règles : à faire vérifier rapidement.',
						'Fièvre associée à la douleur pelvienne.',
					],
					[
						'Metit bu tar lool ba tere nga dund bu jub.',
						'Metit bu bees ci biti règles, walla ci jamono jëkkër.',
						'Metit ci benn wetu biir rekk ànd ak retard règles : war naa ñu ko seetaan bu gaaw.',
						'Tàngoor ànd ak metit ci biir bi.',
					]
				),
				...buildCenterSections(article),
			];
		case 102:
			return [
				heading('Bien réagir face à un changement', 'Jëf bu jub bu soppeeku am'),
				list(
					[
						'Les pertes deviennent souvent plus abondantes et élastiques autour de l’ovulation : c’est normal.',
						'Évite les douches vaginales internes et les savons parfumés, qui fragilisent l’équilibre naturel.',
						'Des sous-vêtements en coton et un séchage soigneux après la toilette limitent les irritations.',
					],
					[
						'Set yi dañuy bari te yoor ci waxtu ovulation : dafa baax.',
						'Moytu duuj ci biir vagin ak savon yu am xeeñ, dañuy yàq ndaje bu boppam.',
						'Yère yu coton ak wow bu baax ginnaaw setal wàññi na irritations.',
					]
				),
				tip(
					'Note la couleur, l’odeur et le moment d’apparition d’un changement : ces détails aident beaucoup une professionnelle à identifier la cause rapidement.',
					'Bindal melo, xeeñ ak waxtu bu soppeeku bi feeñee : detay yii dañuy dimbali lool jiganaaw ngir xam lu ko waral bu gaaw.'
				),
				...buildCenterSections(article),
			];
		case 103:
			return [
				heading('Se protéger efficacement', 'Aar sa bopp bu jub'),
				list(
					[
						'Le préservatif (masculin ou féminin) reste le seul moyen de se protéger à la fois d’une grossesse non désirée et des IST.',
						'Combiner préservatif et une autre méthode contraceptive offre une double protection.',
						'Un dépistage IST régulier, surtout après un nouveau partenaire, est un réflexe de santé responsable.',
					],
					[
						'Préservatif (bu góor walla bu jigéen) mooy rekk doole bu lay aar ci ëmb bu nga bëggul ak IST yi.',
						'Boole préservatif ak beneen méthode contraceptive dafay jox aar bu ñaari yoon.',
						'Saytu IST bu sax, rawatina ginnaaw partenaire bu bees, mooy jëf bu am solo ci wér-gi-yaram.',
					]
				),
				heading('Douleur ou gêne : des solutions existent', 'Metit walla coono : am na solutions'),
				text(
					'La douleur pendant les rapports n’est jamais à minimiser. Sécheresse, manque de préliminaires, infection ou tension musculaire peuvent l’expliquer, et une professionnelle peut t’aider à en trouver la cause et la solution adaptée.',
					'Metit ci jamono jëkkër du dara lu ñu war a moytu. Wow, ñàkk préliminaires, feebar walla tension muscles mën koo waral, te jiganaaw mën na la dimbali gis lu ko waral ak solution bu jub.'
				),
				...buildCenterSections(article),
			];
		case 104:
			return [
				heading('Le déroulement du dépistage', 'Naka saytu biy doxe'),
				list(
					[
						'Le frottis ou le test HPV se fait en quelques minutes lors d’une consultation, sans anesthésie.',
						'Il peut être un peu inconfortable mais n’est normalement pas douloureux.',
						'La fréquence recommandée dépend de ton âge et des résultats précédents : une professionnelle te l’indiquera.',
					],
					[
						'Frottis walla test HPV dafay am ci ay minutes ci consultation, amul anesthésie.',
						'Mën na tuuti coono waaye normalement du metti.',
						'Fréquence bi ñu digal dafay aju ci sa at ak résultats yu jëkk : jiganaaw dinga ko wone.',
					]
				),
				heading('Si le résultat est anormal', 'Su résultat bi dul normal'),
				text(
					'Un résultat anormal ne veut pas dire cancer : le plus souvent, il s’agit de cellules à surveiller ou à traiter simplement. Un suivi rapproché permet d’intervenir tôt, avant que quoi que ce soit ne devienne grave.',
					'Résultat bu dul normal waxul cancer : ci ëpp, dañu koy seetaan walla faj ci wàll bu yomb. Toppatoo bu jege dafay may ñu jëf ci njëkk, bala dara du am.'
				),
				...buildCenterSections(article),
			];
		case 105:
			return [
				heading('Les bons gestes au quotidien', 'Jëf yu baax ci bés bu nekk'),
				list(
					[
						'Laver uniquement l’extérieur (vulve) à l’eau tiède, une fois par jour suffit.',
						'Essuyer d’avant en arrière après être allée aux toilettes.',
						'Préférer les sous-vêtements en coton et éviter les vêtements trop serrés.',
						'Changer régulièrement les protections pendant les règles.',
					],
					[
						'Raxasal ci biti (vulve) rekk ak ndox mu tàng, benn yoon ci bés bi doy na.',
						'Fóotal jëme kanam ba ginnaaw ginnaaw ngay dem ci wanag.',
						'Tànnal yère yu coton te moytu yère yu njool lool.',
						'Soppi protections yi bu sax ci weer.',
					]
				),
				tip(
					'Il n’y a pas besoin de produit spécial pour « sentir bon » : un corps en bonne santé a sa propre odeur naturelle, et vouloir la faire disparaître fragilise souvent l’équilibre intime.',
					'Soxlawuñu produit spécial ngir « am xeeñ bu neex » : yaram bu wér am na xeeñam bu boppam, te bëgg koo dindi dafay yàq ndaje bu séy bi.'
				),
				...buildCenterSections(article),
			];
		case 106:
			return [
				heading('Se préparer avant d’arriver', 'Waajal balaa ngay dem'),
				list(
					[
						'Si possible, fais-toi accompagner et évite de conduire toi-même en cas de douleur intense ou de malaise.',
						'Note l’heure de début des symptômes, leur intensité et ce qui les a déclenchés si tu t’en souviens.',
						'Emporte une pièce d’identité et, si tu en as, ton carnet de santé ou de grossesse.',
					],
					[
						'Su mën nga, nangul ku la àndal te bul jog bopp bu amee metit bu tar walla ngëlén.',
						'Bindal waxtu symptômes yi tàmbalee, seen doole ak li leen indi su nga ko fàttaliku.',
						'Yóbbaale kart identité ak, su nga ko amee, sa carnet santé walla gàtt.',
					]
				),
				...buildCenterSections(article),
			];
		case 107:
			return [
				heading('Repères selon les grandes étapes de vie', 'Firnde selon étape yu mag ci dund'),
				list(
					[
						'18-24 ans : vaccination HPV si non déjà faite, dépistage IST selon activité sexuelle, suivi gynécologique de base.',
						'25-39 ans : frottis ou test HPV régulier, suivi contraceptif ou de fertilité selon le projet de vie.',
						'40 ans et plus : suivi renforcé (tension, poids, examen des seins), attention aux premiers signes de la périménopause.',
					],
					[
						'18-24 at : vaccination HPV su amagul, saytu IST selon activité sexuelle, suivi gynécologique bu njëkk.',
						'25-39 at : frottis walla test HPV bu sax, suivi contraceptif walla fertilité selon projet de dund.',
						'40 at ak lu ëpp : suivi bu doole (tension, tolluwaay, seetu wën), gëstu firnde yu njëkk yu périménopause.',
					]
				),
				...buildCenterSections(article),
			];
		case 108:
			return [
				heading('Des habitudes simples qui font une différence', 'Aada yu yomb yiy soppi lu bare'),
				list(
					[
						'Un sommeil régulier et suffisant reste l’un des piliers les plus sous-estimés du bien-être.',
						'Une alimentation variée, sans culpabilité, nourrit autant le corps que le moral.',
						'Prendre quelques minutes chaque jour pour soi, sans écran, aide à se recentrer.',
					],
					[
						'Nelaw bu sax te bu doy mooy benn ci pilier yi ñuy jàppe ci suuf.',
						'Lekk bu wuute, amul gàcce, dafay yëngal yaram ak xel.',
						'Jëlal ay minutes bés bu nekk ngir sa bopp, amul écran, dafay dimbali nga dellu ci sa bopp.',
					]
				),
				tip(
					'Se comparer en permanence aux corps ou vies vues sur les réseaux sociaux abîme souvent l’estime de soi : ce que tu vois n’est presque jamais la réalité complète.',
					'Comparer sa bopp ci saa su nekk ak yaram walla dund yi ñuy gis ci réseaux sociaux dafay yàq xam-sa-bopp : li ngay gis du ci ëpp réalité bu mat.'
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

// Temps de lecture calculé depuis le contenu réel (~170 mots/min, rythme
// adapté à un texte santé grand public), plutôt que des valeurs figées qui
// ne suivaient pas les enrichissements successifs des articles.
function computeReadTime(article: Article, sections: ArticleSection[]): string {
	const texts: string[] = [article.description];
	for (const section of sections) {
		if (section.fr) texts.push(section.fr);
		else if (section.content) texts.push(section.content);
		if (section.itemsFr) texts.push(section.itemsFr.join(' '));
		else if (section.items) texts.push(section.items.join(' '));
	}
	const words = texts.join(' ').split(/\s+/).filter(Boolean).length;
	const minutes = Math.max(1, Math.round(words / 170));
	return `${minutes} min`;
}

function enrichArticle(article: Article): Article {
	const extraSections = buildArticleExtras(article);
	const fullContent = [...article.content, ...extraSections];

	return {
		...article,
		readTime: computeReadTime(article, fullContent),
		content: fullContent,
		// Les autrices/auteurs nommés (ex. "Dr. Fatou Diallo") sont des
		// crédits éditoriaux, pas une revue médicale réelle effectuée à ce
		// jour : ne pas afficher "Vérifié" tant qu'une relecture par de
		// vraies professionnelles de santé n'a pas eu lieu.
		verified: false,
		urgencyLevel: getUrgencyByCategory(article.category),
	};
}

export const ARTICLES: Article[] = BASE_ARTICLES.map(enrichArticle);
