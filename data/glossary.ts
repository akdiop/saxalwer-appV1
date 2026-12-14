export interface GlossaryEntry {
	fr: string;
	wo: string;
	category:
		| 'anatomie'
		| 'contraception'
		| 'grossesse'
		| 'ist'
		| 'depistage'
		| 'general'
		| 'menstruation'
		| 'fertilite'
		| 'pathologie';
	/** Date d'ajout (AAAA-MM-JJ) : affiche la vignette « Nouveau » 30 jours (utils/newContent.ts). */
	addedAt?: string;
}

export const GLOSSARY: Record<string, GlossaryEntry> = {
	// === ANATOMIE & CORPS ===
	"col de l'utérus": {
		fr: "Partie basse de l'utérus qui s'ouvre sur le vagin. Le frottis permet de vérifier qu'il est en bonne santé.",
		wo: 'Breel bu suuf ci utérus bi bu ubbi ci vagin bi. Frottis bi dafa xool ndax wér na.',
		category: 'anatomie',
	},
	utérus: {
		fr: "Organe musculaire creux dans le bas-ventre où le bébé se développe pendant la grossesse. Sa taille est normalement celle d'une poire.",
		wo: 'Organe bu am ci biir bu suuf ci jigéen, mooy fii xale bi dox ci yàgg ëmb bi. Am na taille bu mel ni poire.',
		category: 'anatomie',
	},
	vagin: {
		fr: "Canal reliant l'utérus à l'extérieur du corps. Il laisse passer les règles, permet les rapports intimes et sert de voie de naissance lors d'un accouchement vaginal.",
		wo: 'Yoon bu lëkk utérus bi ak biti yaram bi. Mooy génne weer gi, jëf rapports intimes te itam mooy yoonu juddu bu naturel.',
		category: 'anatomie',
	},
	vulve: {
		fr: "Partie externe visible des organes génitaux féminins. Elle comprend notamment les lèvres, le clitoris et l'entrée du vagin.",
		wo: 'Partie bu nekk ci biti ci organes génitaux jigéen. Mu bokk ak lèvres yi, clitoris bi ak bunt vagin bi.',
		category: 'anatomie',
	},
	clitoris: {
		fr: 'Petit organe très sensible situé à la jonction des petites lèvres. Il joue un rôle important dans le plaisir sexuel.',
		wo: 'Organe bu ndaw te yëgël bu baax bu nekk ci kaw petites lèvres yi. Am na solo bu mag ci neexu jëf ju íntime.',
		category: 'anatomie',
	},
	endomètre: {
		fr: "Muqueuse qui tapisse l'intérieur de l'utérus. Elle s'épaissit au cours du cycle et se détache pendant les règles s'il n'y a pas de grossesse.",
		wo: 'Muqueuse bu nekk ci biir utérus bi. Dafay mag ci weer gi te génne ci weer gu nekk su amul gàtt.',
		category: 'anatomie',
	},
	sein: {
		fr: "Organe de la poitrine qui produit le lait après l'accouchement. Le sein doit aussi être surveillé pour repérer précocement certaines anomalies.",
		wo: 'Organe bu nekk ci poitrine bi bu jox meew ginnaaw fànnaan. War nañu itam xool ko ngir gis lu dul normal.',
		category: 'anatomie',
	},
	'glaire cervicale': {
		fr: "Sécrétion naturelle produite par le col de l'utérus. Son aspect change au cours du cycle et peut aider à repérer la période fertile.",
		wo: 'Sécrétion naturelle bu col utérus bi jox. Dafa soppi ci weer gi te mën na dimbali ci xam waxtu fertile bi.',
		category: 'anatomie',
	},
	ovaires: {
		fr: "Deux petites glandes situées de chaque côté de l'utérus. Ils produisent les ovules et les hormones féminines (estrogène, progestérone).",
		wo: 'Ñaari glandes bu ndaw bu nekk ci bépp wàll utérus bi. Dañu jox ovules ak hormones jigéen (estrogène, progestérone).',
		category: 'anatomie',
	},
	périnée: {
		fr: "Ensemble de muscles situés entre le vagin et l'anus. Ils soutiennent les organes internes. Importants à rééduquer après l'accouchement.",
		wo: 'Yaram bu nekk ci diggante vagin bi ak anus bi. Dañu aar organes yi ci biir. War nañu ko rééduquer ginnaaw fànnaan.',
		category: 'anatomie',
	},
	'trompes de Fallope': {
		fr: "Deux tubes fins reliant les ovaires à l'utérus. L'ovule y rencontre le spermatozoïde lors de la fécondation.",
		wo: 'Ñaari tube bu ndaw bu lëkk ovaires yi ak utérus bi. Ovule bi mooy ci nekk ak spermatozoïde ci fécondation bi.',
		category: 'anatomie',
	},
	placenta: {
		fr: "Organe temporaire qui se forme pendant la grossesse. Il nourrit le bébé, fournit l'oxygène et filtre les déchets via le cordon ombilical.",
		wo: 'Organe bu nekk ci yàgg ëmb bi. Mooy lekkal xale bi, jox ko oxygène te filtre déchets yi ci cordon ombilical bi.',
		category: 'anatomie',
	},

	// === MENSTRUATION ===
	règles: {
		fr: "Écoulement de sang mensuel par le vagin. C'est naturel et signe que le corps fonctionne bien. Dure en moyenne 3 à 7 jours.",
		wo: 'Deret bu nekk ci weer gu awal ci vagin bi. Normal la te mooy signe ne yaram bi dox na bu baax. Dëkk ci 3 ba 7 bés.',
		category: 'menstruation',
	},
	'cycle menstruel': {
		fr: 'Période régulière (environ 28 jours) entre le premier jour des règles et le début des suivantes. Chaque femme a un cycle unique.',
		wo: 'Diggante bu am ci weer gi (ci 28 bés) diggante weer gu awal ak gu ci topp. Bépp jigéen am na sa boppam.',
		category: 'menstruation',
	},
	ovulation: {
		fr: "Moment du cycle où l'ovaire libère un ovule. C'est la période la plus fertile (généralement au milieu du cycle).",
		wo: 'Yàgg ci weer gi ci ovaire bi dafa jox ovule. Mooy diggante bu gën a fertile (ci biir weer gi).',
		category: 'menstruation',
	},
	ménopause: {
		fr: 'Arrêt naturel et définitif des règles, généralement entre 45 et 55 ans. C\'est une étape normale de la vie.',
		wo: 'Weer gi mu taxaw ci awal bu mat, ci 45 ba 55 at. Étape bu normal la ci dund.',
		category: 'menstruation',
	},
	aménorrhée: {
		fr: "Absence de règles en dehors d'une grossesse. Peut être causée par le stress, un trouble hormonal, une perte de poids importante ou certains contraceptifs.",
		wo: 'Weer gi du ñëw te ëmb gàtt. Mën na am ndax stress, trouble hormonal, wàññi bu bëri walla yenn contraceptifs.',
		category: 'menstruation',
	},
	dysménorrhée: {
		fr: 'Douleurs intenses pendant les règles (crampes, douleurs dans le bas-ventre). Si elles sont très fortes ou inhabituelles, consultez un professionnel de santé.',
		wo: 'Metti bu bëri ci weer gi (crampes, metti ci biir bu suuf). Su nekk bu bëri lool, jëm ci professionnel santé.',
		category: 'menstruation',
	},
	'syndrome prémenstruel': {
		fr: 'Ensemble de symptômes (fatigue, irritabilité, gonflement, douleurs) apparaissant quelques jours avant les règles. Très fréquent et généralement bénin.',
		wo: 'Signes yi (fatigue, irritabilité, ëmb, metti) bu ñëw ci jenn bés kanam weer gi. Bëri ci jigéen te du lu metti.',
		category: 'menstruation',
	},
	'cycle irrégulier': {
		fr: "Cycle menstruel dont la durée change souvent d'un mois à l'autre. Cela peut être lié à l'âge, au stress, à une contraception ou à un trouble hormonal.",
		wo: 'Weer bu durée bi di soppi ci bépp weer. Mën na jóge ci at, stress, contraception walla trouble hormonal.',
		category: 'menstruation',
	},
	spotting: {
		fr: 'Petit saignement léger entre les règles. Il peut survenir avec certaines contraceptions, autour de l’ovulation ou dans certaines situations médicales.',
		wo: 'Deret bu ndaw te dul bari ci diggante ay weer. Mën na am ak yenn contraceptions, ci ovulation walla ci yenn jafe-jafe wér-gu-yaram.',
		category: 'menstruation',
	},
	'retard de règles': {
		fr: "Absence ou retard des règles par rapport à la date attendue. Cela peut avoir plusieurs causes, dont une grossesse, le stress ou un dérèglement hormonal.",
		wo: 'Weer bu yàgg walla bu ñakk ci bés bu ñu yaakaar. Lu ko mana tax mooy gàtt, stress walla dérèglement hormonal.',
		category: 'menstruation',
	},
	métrorragie: {
		fr: 'Saignement vaginal en dehors des règles. Si cela arrive fréquemment, consultez un professionnel de santé pour en identifier la cause.',
		wo: 'Deret ci vagin bi ci biti weer gi. Su nekk lu bëri, jëm ci professionnel santé ngir xam lu ko tax.',
		category: 'menstruation',
	},

	// === CONTRACEPTION ===
	contraception: {
		fr: "Ensemble des méthodes permettant d'éviter une grossesse. Inclut la pilule, l'implant, le préservatif, le stérilet, etc.",
		wo: 'Méthodes yi ngir tëdd gàtt. Am na pilule, implant, préservatif, stérilet, etc.',
		category: 'contraception',
	},
	DIU: {
		fr: "Dispositif Intra-Utérin (aussi appelé stérilet). Petit dispositif en forme de T placé dans l'utérus par un professionnel pour empêcher la grossesse.",
		wo: 'Dispositif Intra-Utérin (stérilet itam). Aparèy bu ndaw bu nekk ci utérus bi, professionnel moo ko indi ngir tëdd gàtt.',
		category: 'contraception',
	},
	stérilet: {
		fr: "Petit dispositif en forme de T placé dans l'utérus pour empêcher la grossesse. Dure 5 à 10 ans selon le type.",
		wo: 'Aparèy bu ndaw bu nekk ci utérus bi ngir tëdd gàtt. Dëkk 5 ba 10 at.',
		category: 'contraception',
	},
	implant: {
		fr: "Petit bâtonnet souple inséré sous la peau du bras. Il libère des hormones pour empêcher la grossesse pendant 3 à 5 ans.",
		wo: 'Bâtonnet bu ndaw bu indi ci suf loxo bi. Dafa jox hormones ngir tëdd gàtt ci 3 ba 5 at.',
		category: 'contraception',
	},
	injection: {
		fr: 'Méthode contraceptive hormonale administrée à intervalle régulier par injection. Elle protège pendant plusieurs semaines selon le produit utilisé.',
		wo: 'Méthode contraception bu hormone yi jox ci injection ci yàgg yu ñu xam. Dafay aar ay semaine yu bari selon li ñuy jëfandikoo.',
		category: 'contraception',
	},
	pilule: {
		fr: 'Comprimé hormonal à prendre chaque jour à heure fixe pour empêcher la grossesse. Efficace à 99% si bien utilisée.',
		wo: 'Comprimé hormonal bu jël bésnéew ci same heure ngir tëdd gàtt. Efficace 99% su jëfandikool bu baax.',
		category: 'contraception',
	},
	'pilule du lendemain': {
		fr: "Pilule de contraception d'urgence prise après un rapport non protégé pour réduire le risque de grossesse. Elle est plus efficace si elle est prise rapidement.",
		wo: "Pilule contraception d'urgence bu jël ginnaaw rapport bu dul protéger ngir wàññi risku ëmb. Gën a baax su ñu ko jël gaaw.",
		category: 'contraception',
	},
	préservatif: {
		fr: 'Gaine en latex placée sur le pénis (masculin) ou dans le vagin (féminin) pendant le rapport sexuel. Protège contre la grossesse ET les IST.',
		wo: 'Latex bu indi ci pénis (góor) walla ci vagin (jigéen) ci rapport sexuel bi. Jafe ak gàtt AK IST.',
		category: 'contraception',
	},
	'préservatif féminin': {
		fr: "Préservatif placé à l'intérieur du vagin avant le rapport. Il protège contre la grossesse et contre de nombreuses IST.",
		wo: 'Préservatif bu ñuy def ci biir vagin bi bala rapport bi. Dafa aar ci ëmb ak ci yenn IST yu bari.',
		category: 'contraception',
	},
	'abstinence périodique': {
		fr: "Méthode consistant à éviter les rapports sexuels pendant la période fertile. Elle demande une bonne connaissance du cycle et reste moins fiable que d'autres méthodes.",
		wo: 'Méthode bu ñuy moytu rapports intimes ci waxtu fertile bi. Dafa soxla xam-xam bu baax ci weer gi te gën a am risque lu dul yeneen méthodes.',
		category: 'contraception',
	},
	'planning familial': {
		fr: "Service de santé qui aide les couples à choisir quand et combien d'enfants avoir. Offre conseils et méthodes de contraception.",
		wo: 'Service santé bu dimbali ñaari-nit ci tànnal kañ ak ñaata doom am. Jox digalante ak méthodes contraception.',
		category: 'contraception',
	},
	"contraception d'urgence": {
		fr: "Méthode de contraception utilisée après un rapport sexuel non protégé. À prendre le plus vite possible : la pilule au lévonorgestrel est surtout efficace dans les 72 heures (encore possible jusqu'à 5 jours, avec moins d'effet), celle à l'ulipristal acétate jusqu'à 120 heures, et le DIU au cuivre posé en urgence jusqu'à 5 jours (l'option la plus efficace). Ne remplace pas une contraception régulière.",
		wo: "Méthode contraception bu jëfandikoo ginnaaw rapport sexuel bu dul protéger. Jël ko bu gaaw bu ci gën a jekk : pilule lévonorgestrel dafa gën a efficace ci 72 waxtu (mën nañu ko jël ba 5 fan, waaye doole ji dafay wàññeeku), ulipristal acétate ba 120 waxtu, te DIU cuivre teg ci urgence ba 5 fan (mooy wàll bi gën a efficace). Du remplacer contraception bu am.",
		category: 'contraception',
	},
	progestérone: {
		fr: 'Hormone naturelle produite par les ovaires. Elle joue un rôle clé dans le cycle menstruel, la grossesse et certaines méthodes contraceptives.',
		wo: 'Hormone bu naturel bu ovaires yi jox. Am na solo ci weer gi, ëmb bi ak yenn méthodes contraception.',
		category: 'contraception',
	},

	// === GROSSESSE & ACCOUCHEMENT ===
	prénatal: {
		fr: 'Qui concerne la période avant la naissance. Le suivi prénatal inclut les consultations et examens pendant la grossesse.',
		wo: 'Lu nekk ci diggante bi kanam fànnaan bi. Suivi prénatal mooy consultations ak examens ci yàgg ëmb bi.',
		category: 'grossesse',
	},
	'post-partum': {
		fr: "Période qui suit l'accouchement (environ 6 semaines). Le corps et l'esprit de la mère se remettent progressivement.",
		wo: 'Diggante bi topp ci fànnaan bi (ci 6 ayu-bis). Yaram gi ak xel mi dañu ngi dellu ci wàllu gi ndànk-ndànk.',
		category: 'grossesse',
	},
	postpartum: {
		fr: "Période qui suit l'accouchement (environ 6 semaines). Le corps et l'esprit de la mère se remettent progressivement.",
		wo: 'Diggante bi topp ci fànnaan bi (ci 6 ayu-bis). Yaram gi ak xel mi dañu ngi dellu ci wàllu gi ndànk-ndànk.',
		category: 'grossesse',
	},
	échographie: {
		fr: "Examen indolore utilisant des ultrasons pour voir le bébé dans l'utérus pendant la grossesse.",
		wo: 'Examen bu du metti bu jëfandikoo ultrasons ngir gis xale bi ci utérus bi ci yàgg ëmb bi.',
		category: 'grossesse',
	},
	embryon: {
		fr: 'Stade très précoce du développement du futur bébé, dans les premières semaines après la fécondation.',
		wo: 'Waxtu bu njëkk lool ci xale bi di mag ci ay semaine yu njëkk ginnaaw fécondation.',
		category: 'grossesse',
	},
	fœtus: {
		fr: "Stade du développement du bébé après l'embryon, pendant la grossesse jusqu'à la naissance.",
		wo: 'Waxtu bu xale bi di mag ginnaaw embryon bi, ci yàgg gàtt ba ci juddu bi.',
		category: 'grossesse',
	},
	'fausse couche': {
		fr: "Interruption spontanée d'une grossesse avant que le bébé puisse vivre hors de l'utérus. Elle nécessite un accompagnement médical et émotionnel.",
		wo: 'Gàtt bu taxaw ci boppam bala xale bi man a dund ci biti utérus bi. Dafa soxla ndimbal médical ak ndimbal xol.',
		category: 'grossesse',
	},
	césarienne: {
		fr: "Intervention chirurgicale pour faire naître le bébé par une incision dans le ventre. Pratiquée quand l'accouchement par voie naturelle présente des risques.",
		wo: 'Opération ngir jur xale bi ci biir. Defal ko su fekkee fànnaan bu naturel am na risques.',
		category: 'grossesse',
	},
	épisiotomie: {
		fr: "Petite incision faite lors de l'accouchement pour faciliter le passage du bébé. Elle est recousue après la naissance.",
		wo: 'Coupure bu ndaw bu def ci fànnaan bi ngir yomb xale bi mu génne. Dañu ko tàggu ginnaaw jur.',
		category: 'grossesse',
	},
	allaitement: {
		fr: "Alimentation du bébé au sein maternel. L'OMS recommande l'allaitement exclusif pendant les 6 premiers mois.",
		wo: 'Naan xale bi ci bëyëm yaay bi. OMS dina digal allaitement exclusif ci 6 weer yi awal.',
		category: 'grossesse',
	},
	contractions: {
		fr: "Resserrements réguliers de l'utérus. Elles peuvent annoncer le travail d'accouchement ou survenir à d'autres moments de la grossesse.",
		wo: 'Yaram bu utérus bi di gën a tëj. Mën nañu wax ne waxtu fànnaan bi jot na walla am ci beneen waxtu ci ëmb bi.',
		category: 'grossesse',
	},
	dilatation: {
		fr: "Ouverture progressive du col de l'utérus pendant le travail d'accouchement pour laisser passer le bébé.",
		wo: 'Ubbiku col utérus bi ndànk-ndànk ci waxtu fànnaan bi ngir xale bi man a génne.',
		category: 'grossesse',
	},
	prééclampsie: {
		fr: "Complication de la grossesse avec tension artérielle élevée. Nécessite un suivi médical urgent. Signes : maux de tête, gonflement, vision trouble.",
		wo: 'Complication gàtt bu am tension bu kawe. War na suivi médical bu gaaw. Signes : bët bu fee, yaram bu ëmb, gis bu yàq.',
		category: 'grossesse',
	},
	hémorragie: {
		fr: "Perte de sang importante et anormale. En cas d'hémorragie pendant la grossesse ou après l'accouchement, c'est une urgence : appelez les secours immédiatement.",
		wo: 'Deret bu bëri te bu normal. Su fekkee hémorragie ci yàgg gàtt walla ginnaaw fànnaan, urgence la : woo secours bu gaaw.',
		category: 'grossesse',
	},
	'sage-femme': {
		fr: "Professionnelle de santé spécialisée dans la grossesse, l'accouchement et la santé des femmes. Interlocutrice de confiance en Afrique de l'Ouest.",
		wo: "Professionnelle santé bu spécialisé ci ëmb, fànnaan ak wéeru jigéen. Ki nga man a deglu ci Afrique de l'Ouest.",
		category: 'grossesse',
	},
	'grossesse extra-utérine': {
		fr: "Grossesse où l'oeuf se développe en dehors de l'utérus (souvent dans une trompe). C'est une urgence médicale avec douleurs intenses et saignements.",
		wo: 'Gàtt bu xale bi dox ci biti utérus bi (bëri ci trompe bi). Urgence médicale la bu am metti ak deret.',
		category: 'grossesse',
	},
	'accouchement prématuré': {
		fr: "Naissance du bébé avant 37 semaines de grossesse. Le bébé peut nécessiter des soins spéciaux. Des signes d'alerte existent.",
		wo: "Xale bi jur kanam 37 ayu-bis gàtt. Xale bi mën na soxla soins spéciaux. Am na signes d'alerte.",
		category: 'grossesse',
	},
	'diabète gestationnel': {
		fr: "Diabète qui apparaît pendant la grossesse. Il nécessite un suivi particulier et disparaît généralement après l'accouchement.",
		wo: 'Diabète bu ñëw ci yàgg ëmb bi. War na suivi particulier te bëri mu dem ginnaaw fànnaan.',
		category: 'grossesse',
	},
	'cordon ombilical': {
		fr: "Tube souple qui relie le bébé au placenta dans l'utérus. Il transporte la nourriture et l'oxygène au bébé.",
		wo: 'Tube bu yomb bu lëkk xale bi ak placenta bi ci utérus bi. Mooy yóbbu lekk ak oxygène ci xale bi.',
		category: 'grossesse',
	},
	colostrum: {
		fr: "Premier lait maternel, jaune et épais, produit dans les jours qui suivent l'accouchement. Très riche en anticorps, il protège le nouveau-né.",
		wo: 'Meew mu njëkk bu mboq te du, bu ñëw ci bés yi topp fànnaan bi. Am na bëri anticorps, mooy aar xale bu bees bi.',
		category: 'grossesse',
	},

	// === FERTILITÉ ===
	fertilité: {
		fr: "Capacité naturelle de concevoir un enfant. Elle varie selon l'âge, la santé et d'autres facteurs.",
		wo: 'Kàttan bu yaram bi am ngir jur doom. Dafa soppi ak at yi, wéeru yaram ak yeneen facteurs.',
		category: 'fertilite',
	},
	ovule: {
		fr: "Cellule reproductrice féminine libérée par l'ovaire pendant l'ovulation. Elle peut être fécondée par un spermatozoïde.",
		wo: 'Cellule reproduction bu jigéen bu ovaire bi di génne ci ovulation. Mën na féconder ak spermatozoïde.',
		category: 'fertilite',
	},
	spermatozoïde: {
		fr: "Cellule reproductrice masculine qui peut féconder l'ovule. Elle est présente dans le sperme.",
		wo: 'Cellule reproduction bu góor bu man a féconder ovule bi. Moom moo nekk ci sperme bi.',
		category: 'fertilite',
	},
	sperme: {
		fr: "Liquide libéré lors de l'éjaculation contenant les spermatozoïdes. Il joue un rôle dans la reproduction.",
		wo: 'Liquide bu génne ci éjaculation bi bu am spermatozoïdes. Am na solo ci reproduction.',
		category: 'fertilite',
	},
	infertilité: {
		fr: "Difficulté à concevoir un enfant après 12 mois d'essais réguliers. Elle peut toucher aussi bien les femmes que les hommes.",
		wo: 'Jafe-jafe ngir am doom ginnaaw 12 weer ci jëm-jëm. Mën na aar jigéen ak góor.',
		category: 'fertilite',
	},
	fécondation: {
		fr: 'Rencontre entre un spermatozoïde et un ovule qui donne naissance à un embryon. Moment de la conception.',
		wo: 'Diggante spermatozoïde bi ak ovule bi bu jox embryon. Mooy diggante bu conception.',
		category: 'fertilite',
	},
	PMA: {
		fr: 'Procréation Médicalement Assistée. Ensemble de techniques médicales aidant les couples ayant des difficultés à concevoir (FIV, insémination, etc.).',
		wo: 'Procréation Médicalement Assistée. Techniques médicales yi dimbali ñaari-nit ci jafe-jafe am doom (FIV, insémination, etc.).',
		category: 'fertilite',
	},
	FIV: {
		fr: "Fécondation In Vitro. Technique de PMA où l'ovule est fécondé en laboratoire puis réimplanté dans l'utérus.",
		wo: 'Fécondation In Vitro. Technique PMA bu ovule bi féconder ci laboratoire te indi ko ci utérus bi.',
		category: 'fertilite',
	},

	// === IST & INFECTIONS ===
	IST: {
		fr: 'Infection Sexuellement Transmissible. Infection qui se transmet lors de rapports sexuels non protégés (chlamydia, gonorrhée, VIH, etc.).',
		wo: 'Infection Sexuellement Transmissible. Feebar bu jële ci rapport sexuel bu dul protéger (chlamydia, gonorrhée, VIH, etc.).',
		category: 'ist',
	},
	VIH: {
		fr: "Virus de l'Immunodéficience Humaine. Virus qui affaiblit les défenses du corps. Sans traitement, il peut évoluer en SIDA.",
		wo: 'Virus bu yàq kàttan yaram bi ngir aar ci feebar. Su dul safaraat, mën na nekk SIDA.',
		category: 'ist',
	},
	SIDA: {
		fr: "Syndrome d'Immunodéficience Acquise. Stade avancé de l'infection par le VIH où le corps ne peut plus se défendre contre les maladies.",
		wo: 'Stade bu mujj ci VIH ci yaram bi du man a aar boppam ci feebar.',
		category: 'ist',
	},
	HPV: {
		fr: "Papillomavirus humain. Virus très courant transmis par contact sexuel. Certains types peuvent causer le cancer du col de l'utérus. Un vaccin existe.",
		wo: 'Papillomavirus humain. Virus bu bëri bu jële ci rapport sexuel. Yenn mën nañu def cancer col utérus. Am na vaccin.',
		category: 'ist',
	},
	'herpès génital': {
		fr: "IST virale provoquant des boutons ou des douleurs au niveau des organes génitaux. Les poussées peuvent revenir par périodes.",
		wo: 'IST bu virus bu mana def boutons walla metti ci organes génitaux yi. Poussées yi mën nañu dellusi ci ay waxtu.',
		category: 'ist',
	},
	trichomonase: {
		fr: 'Infection parasitaire sexuellement transmissible pouvant provoquer pertes, démangeaisons et inconfort.',
		wo: 'Infection parasitaire bu jële ci rapports intimes bu mana def pertes, démangeaisons ak jafe-jafe.',
		category: 'ist',
	},
	'hépatite B': {
		fr: "Infection virale qui touche le foie et peut aussi se transmettre par voie sexuelle ou par le sang. Un vaccin existe.",
		wo: 'Infection bu virus bu jàpp foie bi te mën na itam jële ci rapports intimes walla ci deret. Am na vaccin.',
		category: 'ist',
	},
	chlamydia: {
		fr: "IST bactérienne très fréquente, souvent sans symptômes. Non traitée, elle peut causer l'infertilité. Se soigne facilement avec des antibiotiques.",
		wo: 'IST bactérienne bu bëri, bëri du am symptômes. Su dul safaraat, mën na yàq fertilité. Soigner ko ak antibiotiques.',
		category: 'ist',
	},
	gonorrhée: {
		fr: 'IST bactérienne (aussi appelée « chaude-pisse ») causant des brûlures urinaires et des écoulements. Se traite par antibiotiques.',
		wo: 'IST bactérienne bu def brûlures urinaires ak écoulements. Safaraat ko ak antibiotiques.',
		category: 'ist',
	},
	syphilis: {
		fr: 'IST bactérienne qui évolue en plusieurs stades. Peut être grave si non traitée. Un simple test sanguin permet le dépistage.',
		wo: 'IST bactérienne bu dox ci yenn stades. Mën na nekk lu metti su dul safaraat. Test deret bu ndaw mooy dépistage.',
		category: 'ist',
	},
	'mycose vaginale': {
		fr: 'Infection causée par un champignon (Candida). Provoque démangeaisons et pertes blanches. Très fréquente et se soigne bien.',
		wo: 'Infection bu champignon (Candida) def. Dafa def démangeaisons ak pertes blanches. Bëri te safaraat bu baax.',
		category: 'ist',
	},

	// === DÉPISTAGE & EXAMENS ===
	dépistage: {
		fr: "Examen médical pour détecter une maladie avant l'apparition des symptômes. Le dépistage précoce sauve des vies.",
		wo: 'Examen médical ngir gis feebar kanam lu ko symptômes nekk. Dépistage bu gaaw aar na dundël.',
		category: 'depistage',
	},
	diagnostic: {
		fr: "Conclusion provisoire ou confirmée d'un professionnel de santé sur la cause probable d'un problème ou de plusieurs symptômes.",
		wo: 'Li professionnel de santé di wax ci lu mën a nekk sabab bu jafe-jafe walla màndarga yi, bu mën a nekk provisoire walla confirmé.',
		category: 'depistage',
	},
	ordonnance: {
		fr: "Document écrit par un professionnel de santé pour indiquer un traitement, des examens ou des conseils à suivre après la consultation.",
		wo: 'Këyit bu professionnel de santé bind ngir wax traitement, examens walla ndigël yi nga wara topp ginnaaw consultation.',
		category: 'depistage',
	},
	frottis: {
		fr: "Examen rapide et indolore qui consiste à prélever des cellules du col de l'utérus pour détecter précocement un cancer.",
		wo: 'Examen bu gaaw te du metti bu jël cellules ci col utérus bi ngir gis cancer bu bonk.',
		category: 'depistage',
	},
	mammographie: {
		fr: "Radiographie des seins pour détecter un éventuel cancer du sein. Recommandée à partir de 40-50 ans ou en cas d'antécédents.",
		wo: 'Radiographie ween yi ngir gis cancer ween. Digal nañu ko ci 40-50 at walla su am antécédents.',
		category: 'depistage',
	},
	'autopalpation mammaire': {
		fr: "Geste consistant à examiner soi-même ses seins pour repérer une boule, une douleur ou un changement inhabituel. Elle ne remplace pas les examens médicaux.",
		wo: 'Jëf bu nit di xool sa bopp sa ween yi ngir gis boule, metti walla soppi bu dul normal. Du remplacer examens médicaux yi.',
		category: 'depistage',
	},
	'test de grossesse': {
		fr: "Test urinaire ou sanguin permettant de savoir si une grossesse a commencé en détectant l'hormone hCG.",
		wo: 'Test ci urine walla deret bu xam ndax gàtt tàmbali na ci detecksi hormone hCG.',
		category: 'depistage',
	},
	'échographie pelvienne': {
		fr: "Examen d'imagerie de l'utérus, des ovaires et d'autres organes du bassin. Il aide à repérer certaines anomalies.",
		wo: 'Examen imagerie bu xool utérus bi, ovaires yi ak yeneen organes yu bassin bi. Dafa dimbali ci gis ay anomalies.',
		category: 'depistage',
	},
	biopsie: {
		fr: "Prélèvement d'un petit morceau de tissu pour l'analyser au microscope. Permet de confirmer ou exclure un cancer ou une autre maladie.",
		wo: 'Jël bu ndaw ci tissu ngir xool ko ci microscope. Mooy confirmer walla tëral cancer walla beneen feebar.',
		category: 'depistage',
	},
	colposcopie: {
		fr: "Examen du col de l'utérus à l'aide d'un appareil grossissant. Réalisé après un frottis anormal pour voir de plus près.",
		wo: 'Examen col utérus bi ak aparèy bu grandissant. Defal ko ginnaaw frottis bu anormal ngir gis lu gën a jege.',
		category: 'depistage',
	},

	// === PATHOLOGIES ===
	endométriose: {
		fr: "Maladie où le tissu de l'utérus se développe en dehors, causant des douleurs intenses pendant les règles. Peut affecter la fertilité.",
		wo: 'Feebar bu tissu utérus bi dox ci biti, bu def metti bu bëri ci weer gi. Mën na yàq fertilité.',
		category: 'pathologie',
	},
	'triple négatif': {
		fr: "Forme de cancer du sein dont les cellules n'ont aucune des trois cibles des traitements hormonaux et ciblés. Plus agressive, elle touche plus souvent des femmes jeunes et les femmes noires.",
		wo: "Xeetu cancer sein bu cellules yi amul benn ci ñetti cibles yi garab hormonaux ak ciblés di jëfe. Dafa gën a tar, te dafay gën a laal jigéen ñu ndaw ak jigéen ñu ñuul.",
		category: 'pathologie',
		addedAt: '2026-10-08',
	},
	SMOP: {
		fr: "Syndrome métabolique ovarien polyendocrinien, nouveau nom du SOPK depuis mai 2026. Trouble hormonal et métabolique pouvant causer cycles irréguliers, acné, prise de poids ou difficultés à ovuler.",
		wo: 'Syndrome métabolique ovarien polyendocrinien, tur wu bees wu SOPK li dale mai 2026. Trouble hormonal ak métabolique bu mana def weer buy soppi, acné, yokkute tolluwaay walla jafe-jafe ci ovulation.',
		category: 'pathologie',
		addedAt: '2026-10-08',
	},
	SOPK: {
		fr: "Ancien nom (syndrome des ovaires polykystiques) du SMOP, le syndrome métabolique ovarien polyendocrinien. Un diagnostic de SOPK reste valable : seul le nom change.",
		wo: 'Tur wu njëkk (syndrome des ovaires polykystiques) wu SMOP, syndrome métabolique ovarien polyendocrinien. Diagnostic SOPK baax na rekk : tur wi rekk moo soppiku.',
		category: 'pathologie',
	},
	adénomyose: {
		fr: "Maladie où un tissu proche de l'endomètre se développe dans la paroi de l'utérus. Elle peut provoquer douleurs et règles abondantes.",
		wo: 'Feebar bu tissu bu jege endomètre bi di mag ci miir utérus bi. Mën na def metti ak weer gu bari.',
		category: 'pathologie',
	},
	fibromes: {
		fr: "Tumeurs bénignes (non cancéreuses) qui se développent dans l'utérus. Très fréquents chez les femmes d'Afrique. Peuvent causer des règles abondantes.",
		wo: 'Tumeurs bu baax (du cancer) bu dox ci utérus bi. Bëri ci jigéen ñi Afrique. Mën nañu def weer gu am bëri.',
		category: 'pathologie',
	},
	'cancer du col de l’utérus': {
		fr: "Cancer touchant le col de l'utérus, souvent lié à une infection persistante par certains HPV. Le dépistage et la vaccination permettent souvent de le prévenir.",
		wo: 'Cancer bu jàpp col utérus bi, lu bari yoreek infection HPV buy yàgg. Dépistage ak vaccination mën nañu ko gën a jiitu.',
		category: 'pathologie',
	},
	'cancer du sein': {
		fr: 'Cancer touchant les tissus du sein. Un repérage précoce améliore beaucoup les chances de traitement.',
		wo: 'Cancer bu jàpp tissus yu ween yi. Su ñu ko gis gaaw, traitement bi gën a man a baax.',
		category: 'pathologie',
	},
	'cancer de l’ovaire': {
		fr: "Cancer touchant l'ovaire. Ses signes peuvent être discrets au début, d'où l'importance d'un avis médical en cas de symptômes persistants.",
		wo: 'Cancer bu jàpp ovaire bi. Signes yi mën nañu sutura ci njëkk, moo tax avis médical di am solo su màndarga yi yàgg.',
		category: 'pathologie',
	},
	'kyste ovarien': {
		fr: 'Poche remplie de liquide sur un ovaire. La plupart sont bénins et disparaissent seuls. Certains nécessitent un suivi ou un traitement.',
		wo: 'Poche bu fees ci liquide ci ovaire bi. Bëri ci yépp baax nañu te dem ci seen bopp. Yenn war nañu suivi.',
		category: 'pathologie',
	},
	anémie: {
		fr: 'Manque de fer dans le sang qui provoque fatigue et faiblesse. Fréquent chez les femmes enceintes et pendant les règles abondantes.',
		wo: 'Àmm ci deret bi bu yàq kàttan te jox fatigue. Bëri ci jigéen ju ëmb ak ci weer gu am bëri.',
		category: 'pathologie',
	},
	'fistule obstétricale': {
		fr: "Complication grave de l'accouchement prolongé créant une communication entre le vagin et la vessie ou le rectum. Nécessite une chirurgie réparatrice.",
		wo: 'Complication bu metti ci fànnaan bu gudd bu def communication ci diggante vagin bi ak vessie walla rectum bi. War na chirurgie.',
		category: 'pathologie',
	},
	prolapsus: {
		fr: "Descente d'un organe pelvien (utérus, vessie) vers le vagin. Peut survenir après des accouchements multiples. Des traitements existent.",
		wo: 'Organe pelvien (utérus, vessie) bu suuf jëm ci vagin bi. Mën na am ginnaaw fànnaan bu bëri. Am na traitement.',
		category: 'pathologie',
	},
	'vaginose bactérienne': {
		fr: "Déséquilibre de la flore vaginale causant des pertes malodorantes. Ce n'est pas une IST. Se traite facilement avec un traitement approprié.",
		wo: 'Déséquilibre ci flore vaginale bu def pertes bu sàmm. Du IST. Safaraat ko ak traitement bu baax.',
		category: 'pathologie',
	},
	hystérectomie: {
		fr: "Opération chirurgicale qui retire l'utérus. Proposée dans certains cas de fibromes, d'adénomyose ou de cancer, souvent après avoir essayé d'autres traitements.",
		wo: 'Opération bu dindi utérus bi. Dañu ko digal ci yenn cas fibromes, adénomyose walla cancer, souvent ginnaaw ñu jéem yeneen garab.',
		category: 'pathologie',
	},
	myomectomie: {
		fr: "Opération qui retire uniquement les fibromes, en conservant l'utérus et la fertilité. Souvent préférée à l'hystérectomie chez les femmes qui veulent encore des enfants.",
		wo: 'Opération bu dindi fibromes yi rekk, te des ak utérus bi ak fertilité. Souvent ñu koy digal ci lu wuute ak hystérectomie ngir jigéen ñu bëgg am doom.',
		category: 'pathologie',
	},
	mastite: {
		fr: "Inflammation du sein, parfois infectée, qui touche surtout les femmes qui allaitent. Continuer d'allaiter aide à guérir.",
		wo: 'Inflammation sino bi, léegi ak infection, buy laal souvent jigéen yiy nàmpal. Sax nàmpal dafay dimbali wér.',
		category: 'pathologie',
	},
	bartholinite: {
		fr: "Infection d'une petite glande à l'entrée du vagin (glande de Bartholin), qui provoque une grosseur douloureuse d'un seul côté. Se soigne bien avec des antibiotiques.",
		wo: 'Infection glande bu ndaw ci buntu vagin bi (glande Bartholin), buy indi boul bu metti ci wenn wàll. Dafay faju bu baax ak antibiotiques.',
		category: 'pathologie',
	},
	'streptocoque B': {
		fr: "Bactérie fréquente, sans danger pour la femme, dépistée en fin de grossesse car elle peut se transmettre au bébé pendant l'accouchement.",
		wo: 'Bactérie bu bari, amul danger ngir jigéen ji, ñu koy dépister ci mujjug ëmb ndax mën na jëloo waxambaane bi ci accouchement.',
		category: 'grossesse',
	},
	péridurale: {
		fr: "Anesthésie posée dans le bas du dos pour soulager la douleur pendant l'accouchement. Un choix personnel, jamais une obligation.",
		wo: 'Anesthésie buñ teg ci suuf ginnaaw bi ngir soulage metit accouchement. Tànn bu sa bopp la, du mukk obligation.',
		category: 'grossesse',
	},
	'involution utérine': {
		fr: "Processus par lequel l'utérus retrouve sa taille normale après l'accouchement, en général en 6 à 8 semaines.",
		wo: "Processus bi utérus bi di dellusi taille-am bu normal ginnaaw accouchement, souvent ci 6 ba 8 semaine.",
		category: 'grossesse',
	},
	'retour de couches': {
		fr: "Retour des règles après l'accouchement, généralement entre 6 et 8 semaines, mais retardé en cas d'allaitement exclusif.",
		wo: 'Dellusi règles yi ginnaaw accouchement, souvent diggante 6 ak 8 semaine, waaye dafay yeex su nga nàmpal rekk.',
		category: 'grossesse',
	},
	macrosomie: {
		fr: "Poids de naissance élevé chez le bébé, parfois lié à un diabète gestationnel mal équilibré. Peut compliquer l'accouchement.",
		wo: 'Diis bu réy ci juddu waxambaane bi, léegi aju ci diabète gestationnel buñ topptoowul bu baax. Mën na jafe accouchement bi.',
		category: 'grossesse',
	},
	cœlioscopie: {
		fr: "Technique chirurgicale par petites incisions, avec une caméra, au lieu d'ouvrir largement le ventre. Récupération généralement plus rapide.",
		wo: 'Technique chirurgical bu petites incisions, ak caméra, ci lu wuute ak ubbi biir bi bu yaatu. Récupération souvent gën a gaaw.',
		category: 'general',
	},
	ocytocine: {
		fr: "Hormone qui provoque les contractions de l'utérus, libérée naturellement pendant l'accouchement et l'allaitement.",
		wo: "Hormone buy waral contractions utérus bi, buy génn naturellement ci accouchement ak nàmpal.",
		category: 'general',
	},
	prolactine: {
		fr: "Hormone qui stimule la production de lait maternel. Elle peut aussi retarder le retour des règles pendant l'allaitement exclusif.",
		wo: 'Hormone buy jógloo production meew bu yaay ji. Mën na itam yeexal dellusi règles yi ci diirub nàmpal rekk.',
		category: 'grossesse',
	},
	'analogues de la GnRH': {
		fr: "Médicaments qui mettent temporairement en pause les hormones féminines, utilisés pour réduire des fibromes ou une adénomyose avant une opération.",
		wo: 'Garab yuy taxaw diirub tuuti hormones jigéen ñi, ñuy jëfandikoo ngir wàññi fibromes walla adénomyose balaa opération.',
		category: 'pathologie',
	},
	'salpingo-ovariectomie': {
		fr: "Ablation chirurgicale des trompes de Fallope et des ovaires, parfois réalisée en même temps qu'une hystérectomie.",
		wo: 'Ablation chirurgical trompes de Fallope ak ovaires yi, léegi ñu koy def ci benn waxtu ak hystérectomie.',
		category: 'pathologie',
	},
	cytomégalovirus: {
		fr: "Virus fréquent et généralement sans danger chez l'adulte, mais à surveiller pendant la grossesse car il peut affecter le fœtus dans de rares cas.",
		wo: 'Virus bu bari te souvent baax ci nit ku mag, waaye war na topptoo ci jamonoy ëmb ndax mën na laal fœtus bi ci cas yu néew.',
		category: 'grossesse',
	},
	diastasis: {
		fr: "Étirement des muscles abdominaux, le plus souvent après une grossesse. Se résout souvent avec des exercices de rééducation adaptés.",
		wo: 'Étirement muscles abdominaux yi, souvent ginnaaw ëmb. Souvent dafay des ak exercices rééducation yu dëppóo.',
		category: 'pathologie',
	},
	'utérus rétroversé': {
		fr: "Utérus basculé vers l'arrière plutôt que vers l'avant. Une variante anatomique normale, présente chez 20 à 30% des femmes, sans conséquence sur la fertilité.",
		wo: 'Utérus bu tëf ci ginnaaw ci lu wuute ak ci kanam. Variante anatomique bu normal la, am ci 20 ba 30% jigéen ñi, amul effet ci fertilité.',
		category: 'anatomie',
	},
	hystéroscopie: {
		fr: "Examen à la caméra qui permet de voir, et parfois de traiter directement, l'intérieur de l'utérus, sans ouvrir le ventre.",
		wo: 'Examen ak caméra buy may gis, ak léegi faj directement, biir utérus bi, amul ubbi biir bi.',
		category: 'depistage',
	},
	'anneau vaginal': {
		fr: "Petit anneau souple inséré dans le vagin, qui libère en continu des hormones contraceptives pendant 3 semaines, avant d'être retiré pour la semaine des règles.",
		wo: 'Anneau bu nooy buñ dugal ci vagin bi, buy génne bu sax hormones contraception diirub 3 semaine, gën na dañu koy génne ngir semaine règles yi.',
		category: 'contraception',
	},
	sénologie: {
		fr: "Spécialité médicale consacrée aux maladies du sein, bénignes ou malignes — prévention, dépistage (mammographie, échographie) et traitement.",
		wo: 'Spécialité médical bu aju ci maladies sein yi, bu baax walla bu bon — prévention, dépistage (mammographie, échographie) ak garab.',
		category: 'general',
	},
	amniocentèse: {
		fr: "Prélèvement d'un peu de liquide amniotique à travers le ventre, proposé en cas de grossesse à risque pour vérifier la santé du fœtus.",
		wo: 'Prélèvement liquide amniotique jaar ci biir bi, ñu koy digal ci ëmb bu risque ngir seetal wér fœtus bi.',
		category: 'grossesse',
	},
	conisation: {
		fr: "Petite opération qui retire une partie du col de l'utérus en cas de cellules anormales détectées par un frottis. Préserve généralement la fertilité.",
		wo: "Opération bu ndaw buy dindi wàllu col utérus bi su cellules yu anormal ame ci frottis. Souvent dafay des ak fertilité.",
		category: 'depistage',
	},

	// === GÉNÉRAL ===
	hormones: {
		fr: 'Substances chimiques produites par le corps qui régulent de nombreuses fonctions : cycle menstruel, grossesse, humeur, métabolisme, etc.',
		wo: 'Substances chimiques bu yaram bi jox bu am solo ci bëri fonctions : weer gi, gàtt, humeur, métabolisme, etc.',
		category: 'general',
	},
	consultation: {
		fr: "Moment d'échange avec un professionnel de santé pour expliquer ses symptômes, poser des questions, recevoir un avis, un examen ou un traitement.",
		wo: 'Waxtu waxtaan ak professionnel de santé ngir wax sa màndarga, laaj, jot avis, examen walla traitement.',
		category: 'general',
	},
	symptômes: {
		fr: "Signes ou sensations qui montrent qu'un changement se passe dans le corps : douleur, saignement, fatigue, pertes, démangeaisons ou autre gêne.",
		wo: 'Signes walla yëg-yëg yi wone ne soppi am na ci yaram bi : metit, deret, fatigue, pertes, démangeaisons walla beneen jafe-jafe.',
		category: 'general',
	},
	antécédents: {
		fr: "Informations sur ta santé passée ou familiale : maladies déjà connues, opérations, allergies, grossesses, traitements ou problèmes déjà vécus.",
		wo: 'Xibaar ci sa wéru yaram gu weesu walla ci njaboot gi : feebar yu ñu xam, opérations, allergies, gàtt, traitements walla jafe-jafe yu weesu.',
		category: 'general',
	},
	SSR: {
		fr: 'Santé Sexuelle et Reproductive. Elle couvre le bien-être physique, mental et social lié au corps, à la sexualité, à la fertilité, à la grossesse et aux droits.',
		wo: 'Santé Sexuelle et Reproductive. Moom dafay boole wergu-yaram, xel ak dund gu jëm ci yaram, sexualité, fertilité, gàtt ak droits.',
		category: 'general',
	},
	sexualité: {
		fr: "Dimension de la vie liée au corps, au désir, aux relations intimes, au plaisir et aux droits. Elle doit toujours se vivre dans le respect et le consentement.",
		wo: 'Wàllu dund gu jëm ci yaram, bëgg, relations intimes, neex ak droits. War nañu ko dund ci respect ak consentement.',
		category: 'general',
	},
	libido: {
		fr: "Désir sexuel. Il peut varier selon l'âge, les hormones, le stress, la fatigue, la santé ou la qualité des relations.",
		wo: 'Bëggu jëf ju íntime. Mën na soppi selon at, hormones, stress, fatigue, wergu-yaram walla ni relation bi doxee.',
		category: 'general',
	},
	consentement: {
		fr: "Accord libre, éclairé et enthousiaste donné par chaque personne pour tout acte sexuel. Il peut être retiré à tout moment. C'est un droit fondamental.",
		wo: 'Bëgg bu libre, bu xam te bu sëlmëx bu bépp nit jox ci bépp acte sexuel. Man ngaa ko jël ci bépp yàgg. Droit bu njëkk la.',
		category: 'general',
	},
	'violence sexuelle': {
		fr: "Toute situation où un acte sexuel, une pression ou un contact intime est imposé sans consentement. C'est interdit et cela nécessite protection et soutien.",
		wo: 'Bépp xaalis bu nit di jëf acte sexuel, pression walla contact intime ci ku dul maye consentement. Lu ñu tere la te dafay soxla protection ak ndimbal.',
		category: 'general',
	},
	'mutilations génitales': {
		fr: "Pratiques traditionnelles d'ablation partielle ou totale des organes génitaux féminins. Interdites par la loi dans de nombreux pays car dangereuses pour la santé.",
		wo: 'Pratiques traditionnelles bu sànni partie walla bépp organes génitaux jigéen. Loi bi tëral ko ci bëri reew ndax lu metti la ci wéeru yaram.',
		category: 'general',
	},
	'violences obstétricales': {
		fr: "Actes irrespectueux, abusifs ou négligents envers une femme pendant la grossesse, l'accouchement ou le post-partum par le personnel soignant.",
		wo: 'Actes bu ñàkk respect, bu abusif walla négligent ci jigéen ci yàgg gàtt, fànnaan walla post-partum ci personnel soignant.',
		category: 'general',
	},
	excision: {
		fr: 'Forme de mutilation génitale féminine consistant à couper une partie du clitoris. Pratique dangereuse et interdite par la loi.',
		wo: 'Forme mutilation génitale jigéen bu sànni breel ci clitoris bi. Pratique bu metti te loi bi tëral ko.',
		category: 'general',
	},
	'éducation sexuelle': {
		fr: 'Apprentissage des connaissances sur le corps, la sexualité, la contraception et les relations saines. Un droit pour chaque jeune fille.',
		wo: 'Jàng bu xam ci yaram bi, sexualité, contraception ak relations bu wér. Droit la ci bépp jigéen bu ndaw.',
		category: 'general',
	},
	vaginisme: {
		fr: "Contraction involontaire des muscles autour de l'entrée du vagin, qui rend la pénétration douloureuse ou impossible. Ce n'est pas volontaire et cela se soigne très bien.",
		wo: 'Jaŋ gu yaram bu ñu koy jariñ boppam ci wër bunt vagin bi, bu tax dugg-dugg di metti walla mënatul a am. Du coobareedi te mën nañu ko faj bu baax.',
		category: 'pathologie',
	},
	dyspareunie: {
		fr: 'Terme médical désignant des douleurs pendant les rapports sexuels. Les causes sont nombreuses et il existe presque toujours une solution.',
		wo: 'Baatu fajkat ngir metit ci jamonoy séy. Li ko waral bare na te ci ëpp am na saafara.',
		category: 'pathologie',
	},
	'ovaires polykystiques': {
		fr: "Ancienne appellation du SMOP (ex-SOPK), un déséquilibre hormonal fréquent pouvant donner des règles irrégulières, de l'acné, une pilosité marquée ou des difficultés à concevoir. Se gère bien avec un suivi.",
		wo: 'Tur wu njëkk wu SMOP (ex-SOPK), jubadi bu hormones bu bare bu mën a joxe weer yu jubadi, acné, karaw bu ëpp walla jafe-jafe ci ëmb. Mën nañu ko yóbbu bu baax ak topptoo.',
		category: 'pathologie',
	},
	papillomavirus: {
		fr: "Nom complet du HPV : virus très courant qui, dans de rares cas persistants, peut favoriser un cancer du col. La vaccination et le dépistage réduisent fortement ce risque.",
		wo: 'Turu HPV bu mat : doomu-jàngoro bu bare bu, ci ay jataay yu sax yu néew, mën a indi cancer bu baŋ. Ñaq ak seetu dañuy wàññi bàyyi bu bare.',
		category: 'ist',
	},
	lochies: {
		fr: "Saignements normaux qui suivent l'accouchement et diminuent progressivement sur plusieurs semaines.",
		wo: 'Deret bu jub bu jóge ci ginnaaw wàll bu di wàññiku ndànk ci ay ayubés.',
		category: 'grossesse',
	},
	cystite: {
		fr: "Infection urinaire fréquente donnant une brûlure en urinant et une envie pressante et fréquente d'uriner. Elle se traite, et quelques gestes simples la préviennent.",
		wo: 'Feebaru saw bu bare bu joxe lakk ci saw ak bëgg saw bu bare te bu gaaw. Mën nañu ko faj, te ay jëf yu yomb dañu koy fañ.',
		category: 'pathologie',
	},
	'infection urinaire': {
		fr: "Infection des voies urinaires (souvent une cystite) : brûlure en urinant, envies fréquentes. En cas de fièvre ou de douleur au dos, il faut consulter vite.",
		wo: 'Feebaru yoonu saw (ci ëpp cystite) : lakk ci saw, bëgg saw bu bare. Bu am tàngoor walla metit ci ginnaaw, war ngaa seetu gaaw.',
		category: 'pathologie',
	},
	thyroïde: {
		fr: "Petite glande à la base du cou qui règle l'énergie du corps. Un dérèglement peut agir sur le cycle, la fertilité, l'humeur et le désir ; un simple bilan permet de la vérifier.",
		wo: 'Glande bu tuuti ci suufu baat bi bu di ycombal dooleu yaram. Su jubadee mën na laal weer, xàjjeeti, xel ak bëgg-bëg ; benn bilan dafay tax ñu ko seet.',
		category: 'general',
	},
	'sécheresse vaginale': {
		fr: "Manque de lubrification pouvant causer une gêne ou des douleurs pendant les rapports. Fréquente à tout âge (pas seulement à la ménopause) et souvent facile à soulager.",
		wo: 'Ñàkk lubrification bu mën a indi coono walla metit ci séy. Dafa bare ci at yu nekk (du ménopause rekk) te ci ëpp yomb a dalal.',
		category: 'general',
	},
	'baby blues': {
		fr: "Baisse de moral passagère, très fréquente dans les premiers jours après l'accouchement. Différente de la dépression post-partum, qui est plus profonde et durable.",
		wo: 'Wàññiku xel bu jàll, bu bare ci bés yu njëkk yi ci ginnaaw wàll. Wuute na ak dépression post-partum, bu gën a xóot te yàgg.',
		category: 'grossesse',
	},
	'dépression post-partum': {
		fr: "Tristesse profonde et durable après l'accouchement, qui gêne le quotidien et les soins au bébé. Ce n'est pas une faiblesse et cela se soigne : en parler est essentiel.",
		wo: 'Naqar bu xóot te bu yàgg ci ginnaaw wàll, bu di sonal dund ak topptoo xale bi. Du néew-doole te mën nañu ko faj : wax ko am na solo.',
		category: 'grossesse',
	},
	lubrifiant: {
		fr: "Produit (idéalement à base d'eau) qui facilite les rapports et réduit l'inconfort lié à la sécheresse. Un geste de confort simple, sans gêne à en parler.",
		wo: 'Produit (bu gën ci ndox) bu di yombal séy te di wàññi coono bu noyy. Jëf ju yomb ngir yomb, te amul kersa ci wax ko.',
		category: 'general',
	},
	// === FERTILITÉ & PMA (termes du bilan et du parcours) ===
	varicocèle: {
		fr: "Dilatation des veines autour du testicule, un peu comme des varices. C'est une cause fréquente et souvent traitable de baisse de la fertilité masculine.",
		wo: 'Veines yi wër testicule bi dañuy yaatu, ni varices. Mooy benn ci li gën a faral di wàññi fertilité góor, te dafay faju.',
		category: 'fertilite',
	},
	FSH: {
		fr: "Hormone folliculo-stimulante : hormone du cerveau qui stimule les ovaires pour faire mûrir les ovules. Son dosage dans le sang renseigne sur la réserve et le fonctionnement des ovaires.",
		wo: 'Hormone bu yuq bi (cerveau) buy yee ovaires yi ngir ovules yi màgg. Seetal ko ci deret dafay wone ni ovaires yi di doxe.',
		category: 'fertilite',
	},
	LH: {
		fr: "Hormone lutéinisante : hormone du cerveau qui déclenche l'ovulation (la libération de l'ovule). C'est elle que détectent les tests d'ovulation.",
		wo: 'Hormone bu yuq bi buy tàggat ovulation (génne ovule bi). Mooy li tests d\'ovulation di seet.',
		category: 'fertilite',
	},
	AMH: {
		fr: "Hormone anti-müllérienne : reflète la réserve ovarienne, c'est-à-dire le nombre d'ovules restant dans les ovaires. Utile pour évaluer la fertilité, elle ne prédit pas à elle seule les chances de grossesse.",
		wo: 'Hormone buy wone lim u ovules yi des ci ovaires yi (réserve ovarienne). Am na solo ci saytu fertilité, waaye du moom rekk di wax chances yu gàtt.',
		category: 'fertilite',
	},
	spermogramme: {
		fr: "Examen du sperme au laboratoire : nombre, mobilité et forme des spermatozoïdes. C'est l'examen de base de la fertilité masculine, simple et indolore.",
		wo: 'Saytu soqu góor ci laboratoire : lim, yëngu ak melo spermatozoïdes yi. Mooy saytu bu jëkk bu fertilité góor, yomb te metti wul.',
		category: 'fertilite',
	},
	hystérosalpingographie: {
		fr: "Radiographie de l'utérus et des trompes avec un produit de contraste, pour vérifier que les trompes ne sont pas bouchées. L'examen dure quelques minutes et peut être inconfortable mais bref.",
		wo: 'Radio bu utérus bi ak trompes yi ak produit de contraste, ngir seet ndax trompes yi tëjuñu. Ay minutes rekk la, mën na am tuuti coono waaye gaaw na.',
		category: 'fertilite',
	},
	"insémination artificielle": {
		fr: "Technique de PMA où le sperme préparé au laboratoire est déposé directement dans l'utérus au moment de l'ovulation. Plus simple et moins coûteuse que la FIV.",
		wo: 'Pexe PMA : soqu bi ñu waajal ci laboratoire dañu koy teg ci biir utérus bi ci waxtu ovulation. Gën a yomb te gën a néew njëg FIV.',
		category: 'fertilite',
	},
	"stimulation ovarienne": {
		fr: "Traitement hormonal qui pousse les ovaires à faire mûrir un ou plusieurs ovules, sous surveillance médicale (prises de sang et échographies).",
		wo: 'Traitement hormonal buy yee ovaires yi ngir benn walla ay ovules màgg, ak topp bu doktoor (deret ak échographies).',
		category: 'fertilite',
	},
	"réserve ovarienne": {
		fr: "Nombre d'ovules encore présents dans les ovaires. Elle diminue naturellement avec l'âge, surtout après 35 ans.",
		wo: 'Lim u ovules yi des ci ovaires yi. Dafay wàññiku ak at yi, rawatina ginnaaw 35 at.',
		category: 'fertilite',
	},
	// === Ajouts du 2026-10-12 : termes employés dans les articles récents (audit du glossaire) ===
	"gynécologue": {
		fr: "Médecin spécialiste de l'appareil génital féminin : contraception, grossesse, dépistage des cancers, ménopause. Pour le suivi courant, une sage-femme peut aussi te recevoir.",
		wo: "Doktoor bu xamle ci wér-gu-yaramu jigéen : contraception, grossesse, dépistage cancers, ménopause. Ngir topptoo bu bés bu nekk, sage-femme mën na la itam gis.",
		category: 'general',
		addedAt: '2026-10-12',
	},
	"anesthésie": {
		fr: "Technique médicale qui supprime la douleur pendant un soin ou une opération. Elle peut être locale (une petite zone), locorégionale (comme la péridurale) ou générale (on dort pendant l'intervention).",
		wo: "Pexe ci médecine buy far metit bi bu ñuy faj walla operé. Mën na nekk locale (benn bérab bu ndaw), locorégionale (ni péridurale) walla générale (dangay nelaw ci opération bi).",
		category: 'general',
		addedAt: '2026-10-12',
	},
	"insuline": {
		fr: "Hormone produite par le pancréas qui fait entrer le sucre du sang dans les cellules. Quand elle manque ou agit mal, la glycémie monte : c'est le diabète.",
		wo: "Hormone bu pancréas di def, buy dugal sukkar bu nekk ci deret ci biir cellules yi. Su ñàkkee walla mu liggéeyul bu baax, glycémie dafay yéeg : mooy diabète.",
		category: 'pathologie',
		addedAt: '2026-10-12',
	},
	"résistance à l'insuline": {
		fr: "Le corps réagit moins bien à l'insuline et doit en fabriquer davantage pour garder une glycémie normale. Fréquente dans le SMOP, elle augmente le risque de diabète de type 2 ; l'activité physique et l'alimentation aident beaucoup.",
		wo: "Yaram bi déggul bu baax insuline, te war na def bu ëpp ngir glycémie des ci dayo. Dafay faral am ci SMOP, te dafay yokk risque diabète type 2 ; dox, yengu yaram ak lekk bu baax dañuy dimbali lool.",
		category: 'pathologie',
		addedAt: '2026-10-12',
	},
	"glycémie": {
		fr: "Taux de sucre dans le sang, mesuré par une prise de sang ou au bout du doigt. Elle est surveillée notamment pendant la grossesse (diabète gestationnel) et dans le SMOP.",
		wo: "Dayob sukkar ci deret, ñuy ko natt ci jël deret walla ci cati baaraam. Ñu ngi koy topp rawatina ci grossesse (diabète gestationnel) ak ci SMOP.",
		category: 'general',
		addedAt: '2026-10-12',
	},
	"œstrogènes": {
		fr: "Principales hormones féminines, produites surtout par les ovaires. Elles règlent le cycle, préparent l'endomètre et protègent les os ; leur baisse à la ménopause explique notamment les bouffées de chaleur.",
		wo: "Hormones yu mag yu jigéen, ovaires yi ñoo leen di gën a def. Ñoo yor cycle bi, di waajal endomètre bi te di aar yax yi ; seen wàññiku ci ménopause moo indi bouffées de chaleur.",
		category: 'general',
		addedAt: '2026-10-12',
	},
	"androgènes": {
		fr: "Hormones dites « masculines » (comme la testostérone), présentes aussi en petite quantité chez la femme. Leur excès, fréquent dans le SMOP, peut donner de l'acné, une pilosité plus importante ou une chute de cheveux.",
		wo: "Hormones yu ñuy wax « yu góor » (ni testostérone), am nañu itam tuuti ci jigéen. Bu ñu ëppee, lu faral am ci SMOP, mën nañu indi acné, kawar bu bari ci yaram walla kawar buy rot.",
		category: 'general',
		addedAt: '2026-10-12',
	},
	"follicule": {
		fr: "Petite poche de l'ovaire qui contient un ovule en train de mûrir. Chaque cycle, l'un d'eux libère un ovule lors de l'ovulation. Dans le SMOP, de nombreux petits follicules immatures s'accumulent : ce ne sont pas des kystes.",
		wo: "Ndaw poche ci ovaire bi buy yor ovule buy ñor. Cycle bu nekk, benn ci ñoom dafay génne ovule ci ovulation. Ci SMOP, follicules yu ndaw yu bari yu ñorul dañuy dajaloo : du ay kystes.",
		category: 'fertilite',
		addedAt: '2026-10-12',
	},
	"bouffées de chaleur": {
		fr: "Sensation soudaine de chaleur intense au visage, au cou et à la poitrine, souvent avec rougeur et sueurs, qui dure quelques minutes. Très fréquentes autour de la ménopause, elles sont liées à la baisse des œstrogènes.",
		wo: "Tàng bu bari buy ñëw ci saa si ci kanam, baat ak dënn, faral ak xonq ak tooy, buy yàgg ay minit. Dañuy bari lool ci ménopause, ndax œstrogènes yi dañuy wàññiku.",
		category: 'general',
		addedAt: '2026-10-12',
	},
	"antibiotique": {
		fr: "Médicament qui tue ou bloque les bactéries. Il n'agit pas contre les virus (rhume, grippe). Il faut prendre tout le traitement prescrit, même si l'on va mieux, pour éviter que les bactéries deviennent résistantes.",
		wo: "Garab buy rey walla tere bactéries yi. Du liggéey ci virus yi (rhume, grippe). War nga jël traitement bi ñu la bindal ba mu jeex, bu sax nga gën a baax, ngir bactéries yi bañ a nangu garab bi.",
		category: 'general',
		addedAt: '2026-10-12',
	},
	"rééducation périnéale": {
		fr: "Séances d'exercices, souvent avec une sage-femme ou un kinésithérapeute, pour renforcer les muscles du périnée après l'accouchement. Elle aide à prévenir les fuites urinaires et la descente d'organes.",
		wo: "Ay séances exercices, faral ak sage-femme walla kinésithérapeute, ngir dëgëral muscles périnée bi ginnaaw juddu. Dafay dimbali ngir moytu saw buy génn ak prolapsus.",
		category: 'grossesse',
		addedAt: '2026-10-12',
	},
	"liquide amniotique": {
		fr: "Liquide qui entoure et protège le bébé dans l'utérus pendant la grossesse. La « perte des eaux » correspond à son écoulement : elle doit toujours amener à consulter.",
		wo: "Ndox mi wër xale bi te di ko aar ci biir utérus bi ci grossesse. « Perte des eaux » mooy bu muy génn : war na la indi ci consultation saa yu nekk.",
		category: 'grossesse',
		addedAt: '2026-10-12',
	},
	"couveuse": {
		fr: "Lit fermé et chauffé (incubateur) où l'on place un bébé né trop tôt ou fragile pour le garder au chaud et le surveiller. La méthode « peau à peau » (dite kangourou) la complète ou la remplace parfois.",
		wo: "Lal bu tëju te tàng (incubateur) fu ñuy def xale bu juddu balaa waxtu walla bu néew doole, ngir mu tàng te ñu topp ko. Pexe « peau à peau » (kangourou) mën na ko dimbali walla wuutu ko.",
		category: 'grossesse',
		addedAt: '2026-10-12',
	},
	"ligature des trompes": {
		fr: "Intervention chirurgicale qui ferme ou coupe les trompes de Fallope pour empêcher une grossesse de façon définitive. Elle est considérée comme irréversible : la décision se prend librement, sans pression, après une information complète.",
		wo: "Opération buy tëj walla dagg trompes de Fallope yi ngir tere grossesse ba fàww. Ñu ngi koy jàppe ni lu mënul dellu ginnaaw : decision bi dañu koy jël ci sa coobare, kenn du la ci bësal, ginnaaw ba nga xam lépp.",
		category: 'contraception',
		addedAt: '2026-10-12',
	},
	"BRCA": {
		fr: "Gènes (BRCA1 et BRCA2) dont certaines mutations héréditaires augmentent fortement le risque de cancer du sein et de l'ovaire. Un test génétique peut être proposé quand plusieurs proches ont eu ces cancers.",
		wo: "Gènes (BRCA1 ak BRCA2) yu am ay mutations yuy jóge ci njaboot, yuy yokk lool risque cancer sein ak ovaire. Test génétique mën nañu ko la digal su fekkee ay mbokk am nañu cancers yii.",
		category: 'pathologie',
		addedAt: '2026-10-12',
	},
	"consultation prénatale": {
		fr: "Rendez-vous de suivi pendant la grossesse (CPN) avec une sage-femme ou un médecin : examen, tension, analyses, échographies, conseils. L'OMS recommande au moins 8 contacts pendant la grossesse.",
		wo: "Rendez-vous ngir topp grossesse bi (CPN) ak sage-femme walla doktoor : seetukaay, tension, analyses, échographies, ndigal. OMS dafa digal lu mu néew néew 8 yoon ci grossesse bi.",
		category: 'grossesse',
		addedAt: '2026-10-12',
	},
	"tumeur": {
		fr: "Masse formée par des cellules qui se multiplient de façon anormale. Elle peut être bénigne (non cancéreuse, comme un fibrome) ou maligne (un cancer) : seuls des examens permettent de le savoir.",
		wo: "Mbooloo cellules yuy bari ci anam bu baaxul. Mën na nekk bénigne (du cancer, ni fibrome) walla maligne (cancer) : seetukaay yi rekk ñoo koy xamle.",
		category: 'pathologie',
		addedAt: '2026-10-12',
	},
	"dysplasie": {
		fr: "Anomalie des cellules du col de l'utérus repérée au frottis ou à la colposcopie, le plus souvent due au HPV. Ce n'est pas un cancer : surveillée ou traitée à temps, elle n'évolue pas en cancer.",
		wo: "Cellules yu col de l'utérus yu soppiku, yu ñu gis ci frottis walla colposcopie, faral ndax HPV. Du cancer : su ñu ko toppee walla ñu faj ko ci waxtu, du wépp ba nekk cancer.",
		category: 'depistage',
		addedAt: '2026-10-12',
	},
	"ménorragie": {
		fr: "Règles anormalement abondantes ou longues (plus de 7 jours, ou protection à changer toutes les heures). Elles peuvent provoquer une anémie et méritent une consultation.",
		wo: "Weer gu bari lool walla buy yàgg (lu ëpp 7 fan, walla soppi protection waxtu wu nekk). Mën na indi anémie, te war na nga seeti doktoor.",
		category: 'menstruation',
		addedAt: '2026-10-12',
	},
	"acide folique": {
		fr: "Vitamine B9, essentielle au développement du bébé. Prise idéalement avant la conception et en début de grossesse, elle réduit le risque de malformations de la colonne vertébrale.",
		wo: "Vitamine B9, lu am solo ngir xale bi màgg. Bu ñu ko jëlee balaa ëmb ak ci ndoorteelu grossesse, dafay wàññi risque malformations ci colonne vertébrale.",
		category: 'grossesse',
		addedAt: '2026-10-12',
	},
	"incontinence urinaire": {
		fr: "Fuites d'urine involontaires, fréquentes après un accouchement ou à la ménopause. Ce n'est pas une fatalité : la rééducation du périnée aide souvent beaucoup.",
		wo: "Saw buy génn te bëggoo ko, lu faral am ginnaaw juddu walla ci ménopause. Du lu mënul a faju : rééducation périnée dafay faral dimbali lool.",
		category: 'general',
		addedAt: '2026-10-12',
	},
	"caryotype": {
		fr: "Analyse des chromosomes d'une cellule, faite par exemple sur le liquide amniotique après une amniocentèse, pour rechercher une anomalie comme la trisomie 21.",
		wo: "Analyse chromosomes yu cellule, ñu mën koy def ci liquide amniotique ginnaaw amniocentèse, ngir wut anomalie ni trisomie 21.",
		category: 'grossesse',
		addedAt: '2026-10-12',
	},
	"canal lactifère": {
		fr: "Petit conduit du sein qui transporte le lait jusqu'au mamelon. Quand il se bouche, une zone devient dure et douloureuse ; mettre souvent le bébé au sein aide à le déboucher.",
		wo: "Ndaw yoon ci sein bi buy yóbbu meew mi ba ci bopp sein bi. Su tëjee, benn bérab dafay dëgër te metti ; nàmpal xale bi léegi-léegi dafay dimbali ngir mu ubbiku.",
		category: 'grossesse',
		addedAt: '2026-10-12',
	},
	"ménopause chirurgicale": {
		fr: "Ménopause provoquée par l'ablation des deux ovaires lors d'une opération. Les symptômes peuvent apparaître plus brutalement ; un suivi médical aide à les soulager.",
		wo: "Ménopause buy ñëw ndax ñu dindi ñaari ovaires yi ci opération. Màndarga yi mën nañu ñëw ci saa si ; topptoo médical dafay dimbali ngir woyofal leen.",
		category: 'pathologie',
		addedAt: '2026-10-12',
	},
	"CMV": {
		fr: "Abréviation de cytomégalovirus, un virus courant, généralement bénin, mais à surveiller pendant la grossesse.",
		wo: "Turu gatt bu cytomégalovirus, virus bu bari, bu faral di woyof, waaye ñu war koy topp ci grossesse.",
		category: 'grossesse',
		addedAt: '2026-10-12',
	},
	"hCG": {
		fr: "Hormone de grossesse, fabriquée par le placenta. C'est elle que détectent les tests de grossesse ; son dosage dans le sang sert aussi à surveiller une grossesse molaire.",
		wo: "Hormone grossesse, placenta bi moo koy def. Mooy li test grossesse yi di gis ; natt ko ci deret dafay itam dimbali ngir topp grossesse molaire.",
		category: 'grossesse',
		addedAt: '2026-10-12',
	},
	"môle hydatiforme": {
		fr: "Grossesse anormale où le tissu du futur placenta se développe en petites vésicules, sans bébé viable. Elle se traite par aspiration puis demande un suivi de l'hCG jusqu'à guérison.",
		wo: "Grossesse bu baaxul fu der bi waroon a def placenta di màgg ni ay ndaw bulles, te amul xale bu mën a dund. Dañu koy faj ak aspiration, te war nañu topp hCG ba mu wér.",
		category: 'grossesse',
		addedAt: '2026-10-12',
	},
	"choriocarcinome": {
		fr: "Cancer rare qui peut apparaître après une grossesse, le plus souvent une grossesse molaire. Repéré grâce au suivi de l'hCG, il guérit dans la grande majorité des cas avec une chimiothérapie.",
		wo: "Cancer bu néew bu mën a feeñ ginnaaw grossesse, faral ginnaaw grossesse molaire. Bu ñu ko gisee ndax topp hCG, dafay wér ci li ëpp ak chimiothérapie.",
		category: 'pathologie',
		addedAt: '2026-10-12',
	},
	"lichen scléreux": {
		fr: "Maladie de peau chronique de la vulve qui gratte et blanchit la peau. Ce n'est pas une infection ni une IST ; bien traitée par une crème à la cortisone et suivie, elle réduit le risque de cancer de la vulve.",
		wo: "Feebaru der bu yàgg ci vulve buy xaw te di weexal der bi. Du infection te du IST ; bu ñu ko fajee bu baax ak crème cortisone te topp ko, dafay wàññi risque cancer vulve.",
		category: 'pathologie',
		addedAt: '2026-10-12',
	},
	"syndrome de Lynch": {
		fr: "Prédisposition héréditaire qui augmente le risque de plusieurs cancers, notamment de l'endomètre, du côlon et de l'ovaire. Elle se recherche par un test génétique quand plusieurs proches ont eu ces cancers.",
		wo: "Risque bu jóge ci njaboot buy yokk risque ay cancers, rawatina endomètre, côlon ak ovaire. Dañu koy wut ak test génétique su ay mbokk amoon cancers yii.",
		category: 'pathologie',
		addedAt: '2026-10-12',
	},
};

// Catégories avec libellés bilingues
export const GLOSSARY_CATEGORIES: Record<string, { fr: string; wo: string }> = {
	anatomie: { fr: 'Anatomie & Corps', wo: 'Yaram gi' },
	menstruation: { fr: 'Menstruation & Cycles', wo: 'Weer gi' },
	contraception: { fr: 'Contraception', wo: 'Contraception' },
	grossesse: { fr: 'Grossesse & Accouchement', wo: 'Gàtt ak Fànnaan' },
	fertilite: { fr: 'Fertilité', wo: 'Fertilité' },
	ist: { fr: 'IST & Infections', wo: 'IST ak Feebar' },
	depistage: { fr: 'Dépistage & Examens', wo: 'Dépistage ak Examens' },
	pathologie: { fr: 'Pathologies', wo: 'Feebar yi' },
	general: { fr: 'Droits & Éducation', wo: 'Droits ak Jàng' },
};

// Termes triés par longueur décroissante pour matcher les plus longs d'abord
export const SORTED_TERMS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length);
