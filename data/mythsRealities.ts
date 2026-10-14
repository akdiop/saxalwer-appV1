// Contenu du module "Mythe ou réalité". Une première passe de traduction
// wolof a été ajoutée (statementWo/explanationWo/categoryWo) ; comme il
// s'agit de contenu médical (mythe vs réalité), elle doit encore être
// relue par une locutrice / une professionnelle de santé avant d'être
// considérée comme fiable au même titre que le contenu français.
export interface MythOrRealityCard {
	id: number;
	category: string;
	categoryWo?: string;
	statementFr: string;
	statementWo?: string;
	verdict: 'mythe' | 'realite';
	explanationFr: string;
	explanationWo?: string;
}

export const MYTHS_REALITIES: MythOrRealityCard[] = [
	{
		id: 1,
		category: 'Cycle & règles',
		categoryWo: 'Weer & Fajar',
		statementFr: 'On ne peut pas tomber enceinte pendant les règles.',
		statementWo: 'Mënuma am doom ci diggante fajar.',
		verdict: 'mythe',
		explanationFr:
			"C'est peu probable, mais pas impossible. Les spermatozoïdes peuvent survivre plusieurs jours, et une ovulation précoce peut coïncider avec la fin des règles.",
		explanationWo:
			"Bariwul, waaye mën na am. Spermatozoïde yi mën nañu dund fan yu bare, te ovulation bu jëkk mën na fekk ak mujj fajar.",
	},
	{
		id: 2,
		category: 'Douleurs gynécologiques',
		categoryWo: 'Metit ci ndox mu jigéen',
		statementFr: 'Des règles très douloureuses ne sont pas toujours « normales ».',
		statementWo: 'Fajar yu metti lool du ñépp yoon « lu bés-bu-nekk ».',
		verdict: 'realite',
		explanationFr:
			"Une douleur intense qui perturbe le quotidien peut signaler une cause à explorer, comme l'endométriose. Un avis professionnel est recommandé.",
		explanationWo:
			"Metit bu réy buy jur att ci bés-bu-nekk mën na wone lu war a xool, ni endométriose. Digal doktoor bu am xam-xam la ñu artu.",
	},
	{
		id: 3,
		category: 'Contraception',
		categoryWo: 'Contraception',
		statementFr: 'La pilule du lendemain est un contraceptif comme un autre, on peut la prendre après chaque rapport.',
		statementWo: 'Pilule du ëllëg mooy contraceptif ni yeneen yi, mën nga ko naan ginnaaw jaboot bu ne.',
		verdict: 'mythe',
		explanationFr:
			"C'est une solution de rattrapage occasionnelle, moins efficace qu'une contraception régulière et pas conçue pour un usage répété. Après un usage fréquent, il est utile d'en parler à une professionnelle pour trouver une méthode adaptée.",
		explanationWo:
			"Fexe la ngir yenn yoon rekk, amul doole ni contraception bu wóoraat te defaruwul ngir jëfandikoo bu bare. Su ko jëfandikoo bare, war naa wax ko ak doktoor ngir gis fexe bu la jubluji.",
	},
	{
		id: 4,
		category: 'Infections & IST',
		categoryWo: 'Jangoro & IST',
		statementFr: "Une mycose vaginale, c'est forcément un manque d'hygiène.",
		statementWo: 'Mycose ci ndox mu jigéen, ñàkk-set la war a mel.',
		verdict: 'mythe',
		explanationFr:
			"La mycose est très fréquente et n'a rien à voir avec la propreté. Elle est souvent liée à un déséquilibre naturel de la flore (règles, antibiotiques, transpiration, stress). Aucune honte à en parler.",
		explanationWo:
			"Mycose dafa bare lool te amul jokkoo ak set. Dafay jóge ci wuute gu dëggu (fajar, antibiotique, kaw, stress). Amul njuumte ci wax ko.",
	},
	{
		id: 5,
		category: 'Contraception',
		categoryWo: 'Contraception',
		statementFr: 'Le stérilet (DIU) est réservé aux femmes qui ont déjà eu des enfants.',
		statementWo: 'DIU bi ngir jigéen ñu am na woon doom rekk la.',
		verdict: 'mythe',
		explanationFr:
			"Le DIU peut convenir à la plupart des femmes, avec ou sans enfant. C'est une professionnelle de santé qui évalue, au cas par cas, quelle méthode correspond le mieux à chaque situation.",
		explanationWo:
			"DIU bi mën na jubluji jigéen ñu bare, am doom walla amul. Doktoor bi moo xayma, ci xew-xew bu ne, fexe bu gën a jubluji.",
	},
	{
		id: 6,
		category: 'Pertes vaginales',
		categoryWo: 'Dénd ci ndox mu jigéen',
		statementFr: 'Des pertes blanches, sans odeur forte, tout au long du cycle, c\'est normal.',
		statementWo: 'Dénd yu weex, amul xeetal bu réy, ci weer gépp, lu bés-bu-nekk la.',
		verdict: 'realite',
		explanationFr:
			"Le corps produit naturellement des sécrétions qui varient en quantité et texture selon le cycle. C'est un changement d'odeur, de couleur ou de texture inhabituel qui mérite attention.",
		explanationWo:
			"Yaram day génne dénd yu wuute ci limu ak mel ci weer gi. Coppite bu bees ci xeetal, meloo walla mel war naa la jaay xel.",
	},
	{
		id: 7,
		category: 'Ménopause',
		categoryWo: 'Ménopause',
		statementFr: 'La ménopause arrive brutalement, du jour au lendemain.',
		statementWo: 'Ménopause dafay dal ci kaw kaw, bés ak beneen bés.',
		verdict: 'mythe',
		explanationFr:
			"C'est en général une transition progressive (périménopause) qui peut durer plusieurs années, avec des cycles qui s'espacent peu à peu avant de s'arrêter.",
		explanationWo:
			"Coppite gu ndank ndank la (périménopause) buy mën a yagg at yu bare, weer yi di yàgg diggante bi la ba ñu ne taxaw.",
	},
	{
		id: 8,
		category: 'Fertilité & désir de grossesse',
		categoryWo: 'Am doom',
		statementFr: 'On peut tomber enceinte dès le tout premier rapport sexuel.',
		statementWo: 'Mën nga am doom ci jëkk jaboot bi.',
		verdict: 'realite',
		explanationFr:
			"Oui, dès qu'il y a ovulation et rapport non protégé, une grossesse est possible — même la toute première fois.",
		explanationWo:
			"Waaw, bu amee ovulation ak jaboot bu aaru, gatt mën na am — hey ci jëkk bi.",
	},
	{
		id: 9,
		category: 'Vulve & santé intime',
		categoryWo: 'Wér-gu-séqoo',
		statementFr: "Se laver l'intérieur du vagin avec des produits parfumés, c'est recommandé pour l'hygiène.",
		statementWo: 'Raxas ci biir ndox mu jigéen ak jumtukaay yu am xeetal, lu ñu artu ngir set.',
		verdict: 'mythe',
		explanationFr:
			"Le vagin s'auto-nettoie naturellement. Les douches vaginales et produits parfumés à l'intérieur peuvent au contraire déséquilibrer la flore et favoriser les infections. Une toilette externe, à l'eau, suffit.",
		explanationWo:
			"Ndox mu jigéen dafay set boppam. Raxas ci biir ak jumtukaay yu xeetal dañuy gën a wuute te yokk jangoro. Raxas ci biti, ak ndox rekk, day dox.",
	},
	{
		id: 10,
		category: 'Douleurs gynécologiques',
		categoryWo: 'Metit ci ndox mu jigéen',
		statementFr: "L'endométriose ne concerne que les femmes qui n'ont jamais eu d'enfant.",
		statementWo: 'Endométriose jigéen ñu amuñu doom rekk la jëm.',
		verdict: 'mythe',
		explanationFr:
			"L'endométriose peut toucher des femmes à tout âge de leur vie reproductive, qu'elles aient eu des enfants ou non. Le signe principal reste des douleurs marquées liées au cycle.",
		explanationWo:
			"Endométriose mën na am ci jigéen bu ne ci mboor-mag am doom, am doom walla amul. Xàmmiukaay bu njëkk mooy metit yu réy ci weer gi.",
	},
	{
		id: 11,
		category: 'Infections & IST',
		categoryWo: 'Jangoro & IST',
		statementFr: 'On ne peut pas attraper une infection sexuellement transmissible sans pénétration complète.',
		statementWo: 'Mënuma am IST te jaboot bu mat amul.',
		verdict: 'mythe',
		explanationFr:
			"Plusieurs IST (herpès, HPV...) se transmettent aussi par contact peau à peau ou muqueuse à muqueuse, sans pénétration complète. La protection reste utile même sans rapport complet.",
		explanationWo:
			"IST yu bare (herpès, HPV...) dañu jaar itam ci deret ak deret walla ci jëmm ak jëmm, te jaboot bu mat amul. Aar dina am solo hey bu jaboot bu mat amul.",
	},
	{
		id: 12,
		category: 'Contraception',
		categoryWo: 'Contraception',
		statementFr: 'Sauter ses règles grâce à la pilule est dangereux pour la santé.',
		statementWo: 'Wàcce fajar ak pilule bi dafay jur att ci wér-gu-yaram.',
		verdict: 'mythe',
		explanationFr:
			"Enchaîner les plaquettes pour retarder ou sauter ses règles est une pratique reconnue et sans danger avec la plupart des pilules combinées. Le mieux est d'en discuter avec une professionnelle pour confirmer que c'est adapté à sa pilule.",
		explanationWo:
			"Jokkale plaquette yi ngir yéene walla wàcce fajar, jëf la ñu xam te amul jamp ak pilule yu bare. Gën na la wax ko ak doktoor ngir wóoral ne jubluji na ak sa pilule.",
	},
	{
		id: 13,
		category: 'Grossesse',
		categoryWo: 'Gatt',
		statementFr: 'Une femme enceinte doit manger pour deux.',
		statementWo: 'Jigéen ju ëmb war na lekk ni ñaari nit.',
		verdict: 'mythe',
		explanationFr:
			"Les besoins augmentent un peu, surtout à partir du deuxième trimestre, mais pas du double. C'est surtout la qualité qui compte : légumes, fruits, protéines, aliments riches en fer, et les compléments prescrits pendant les consultations.",
		explanationWo:
			"Soxla yi dañuy yokku tuuti, rawatina ci ñetti weer yu ñaareel yi, waaye duñu ñaar-fukki yoon. Li gën a am solo mooy lu baax : légumes, doom-garab, protéines, lu bare fer, ak garab yi ñu la bind ci consultations yi.",
	},
	{
		id: 14,
		category: 'Grossesse',
		categoryWo: 'Gatt',
		statementFr: 'Les consultations prénatales sont utiles même quand tout va bien.',
		statementWo: 'Consultations prénatales yi am nañu njariñ su lépp baaxee sax.',
		verdict: 'realite',
		explanationFr:
			"Beaucoup de problèmes de grossesse (anémie, tension trop haute, infections) ne donnent pas de signes au début. Les consultations régulières permettent de les repérer tôt et de préparer l'accouchement.",
		explanationWo:
			"Jafe-jafe yu bare ci gatt (anémie, tension bu kawe, jangoro) duñu wone dara ci njëlbéen. Consultations yu toppante mën nañu leen gis ci teel te waajal wàcc gi.",
	},
	{
		id: 15,
		category: 'Grossesse',
		categoryWo: 'Gatt',
		statementFr: "Pendant la grossesse, il faut éviter toute activité physique.",
		statementWo: 'Ci diggante gatt, war nga bàyyi yëngu yépp.',
		verdict: 'mythe',
		explanationFr:
			"Sauf avis contraire d'une professionnelle, une activité douce comme la marche est bénéfique : elle aide le sommeil, la circulation et le moral. Il faut éviter les efforts violents et s'arrêter en cas de douleur, de saignement ou de malaise.",
		explanationWo:
			"Su doktoor waxul leneen, yëngu bu woyof ni dox am na njariñ : dafay dimbali nelaw, deret ak xel. Bàyyil liggéey yu metti te taxawal su amee metit, deret walla xel mu tiis.",
	},
	{
		id: 16,
		category: 'Allaitement & post-partum',
		categoryWo: 'Nàmp & ginnaaw wàcc',
		statementFr: "Tant qu'on allaite, on ne peut pas retomber enceinte.",
		statementWo: 'Bu ngay nàmpal, mënuloo ëmbaat.',
		verdict: 'mythe',
		explanationFr:
			"L'allaitement ne protège que sous des conditions précises : bébé de moins de 6 mois, allaitement exclusif jour et nuit, et pas de retour des règles. En dehors de ces conditions, une grossesse est possible : mieux vaut en parler pour choisir une contraception compatible.",
		explanationWo:
			"Nàmp dafay aar rekk su ñu am ay sart : xale bu amagul 6 weer, nàmp rekk guddi ak bëccëg, te fajar delluwul. Su loolu amul, mën nga ëmb : gën na nga wax ko ngir tànn contraception bu méngoo ak nàmp.",
	},
	{
		id: 17,
		category: 'Allaitement & post-partum',
		categoryWo: 'Nàmp & ginnaaw wàcc',
		statementFr: "Se sentir triste après l'accouchement montre qu'on est une mauvaise mère.",
		statementWo: 'Naqar ginnaaw wàcc dafay wone ne yaay ju bon nga.',
		verdict: 'mythe',
		explanationFr:
			"Les jours qui suivent la naissance, beaucoup de mères ont des pleurs et des moments de tristesse. Si cela dure plus de deux semaines ou devient lourd, cela peut être une dépression du post-partum : elle n'a rien à voir avec l'amour pour son enfant, et elle se soigne.",
		explanationWo:
			"Ci fan yi topp wàcc, yaay yu bare dañuy jooy te tiis. Su yàggee ñaari ayu-bés walla mu diis, mën na doon dépression du post-partum : lenn bokku ci mbëggeel ci sa doom, te dañu koy faj.",
	},
	{
		id: 18,
		category: 'Dépistage',
		categoryWo: 'Seetlu',
		statementFr: "Le dépistage du cancer du col n'est utile que si l'on a des symptômes.",
		statementWo: 'Seetlu cancer du col am na njariñ rekk su am màndarga.',
		verdict: 'mythe',
		explanationFr:
			"Le cancer du col évolue longtemps sans aucun signe. Le dépistage sert justement à trouver des lésions avant qu'elles ne deviennent un cancer. Il se fait à partir de l'âge recommandé, même quand on se sent bien.",
		explanationWo:
			"Cancer du col dafay yàgg te du wone dara. Seetlu bi mooy gis lu bon bala muy doon cancer. Dañu koy def bu nga tollee ci at mi ñu digal, su nga wéree sax.",
	},
	{
		id: 19,
		category: 'Dépistage',
		categoryWo: 'Seetlu',
		statementFr: 'Le vaccin contre le HPV aide à prévenir le cancer du col de l’utérus.',
		statementWo: 'Vaccin HPV mën na aar ci cancer du col.',
		verdict: 'realite',
		explanationFr:
			"Il protège contre les types de HPV responsables de la plupart des cancers du col. Il est plus efficace avant les premiers rapports, c'est pourquoi il est proposé aux jeunes filles. Il ne remplace pas le dépistage à l'âge adulte.",
		explanationWo:
			"Dafay aar ci xeeti HPV yi gën a jur cancer du col. Gën na doole bala jaboot yu jëkk, moo tax ñuy ko jox janq yi. Du wuutu seetlu bi bu nga magee.",
	},
	{
		id: 20,
		category: 'Seins',
		categoryWo: 'Ween',
		statementFr: 'Une boule dans le sein, c’est forcément un cancer.',
		statementWo: 'Benn bit ci ween, cancer la war a doon.',
		verdict: 'mythe',
		explanationFr:
			"La plupart des boules du sein sont bénignes (kystes, fibroadénomes). Mais toute boule nouvelle, ou tout changement de la peau ou du mamelon, doit être montrée à une professionnelle sans attendre : c'est elle qui peut faire la différence.",
		explanationWo:
			"Li ëpp ci bit yi ci ween duñu cancer. Waaye bit bu bees, walla soppiku ci der walla ci bopp ween, war nga ko won doktoor te bul xaar : moom moo mën a xam lan la.",
	},
	{
		id: 21,
		category: 'Contraception',
		categoryWo: 'Contraception',
		statementFr: 'La contraception hormonale rend stérile.',
		statementWo: 'Contraception hormonale dafay tax jigéen du am doom.',
		verdict: 'mythe',
		explanationFr:
			"La fertilité revient après l'arrêt de la pilule, de l'implant ou du DIU. Après l'injection, le retour peut prendre quelques mois de plus, mais il n'y a pas de stérilité causée par ces méthodes.",
		explanationWo:
			"Mën nga am doom ginnaaw bu nga bàyyee pilule, implant walla DIU. Ginnaaw piqûre bi, mën na yàgg ay weer, waaye contraception yii duñu tax nga ñàkk doom.",
	},
	{
		id: 22,
		category: 'Infections & IST',
		categoryWo: 'Jangoro & IST',
		statementFr: 'Le préservatif est la seule contraception qui protège aussi des IST.',
		statementWo: 'Préservatif kese la contraception buy aar itam ci IST.',
		verdict: 'realite',
		explanationFr:
			"Le préservatif, masculin ou féminin, est la seule méthode qui protège à la fois d'une grossesse et des infections sexuellement transmissibles, dont le VIH. On peut l'associer à une autre contraception.",
		explanationWo:
			"Préservatif, bu góor walla bu jigéen, mooy fexe kese buy aar ci gatt ak ci IST, ak VIH itam. Mën nga ko boole ak beneen contraception.",
	},
	{
		id: 23,
		category: 'Infections & IST',
		categoryWo: 'Jangoro & IST',
		statementFr: 'On peut avoir une IST sans aucun symptôme.',
		statementWo: 'Mën nga am IST te dara feeñul.',
		verdict: 'realite',
		explanationFr:
			"Plusieurs IST, comme la chlamydia, passent souvent inaperçues mais peuvent abîmer les trompes et gêner une future grossesse. Un dépistage est utile après un rapport à risque ou avant d'arrêter le préservatif avec un partenaire.",
		explanationWo:
			"Ay IST yu bare, ni chlamydia, duñu feeñ waaye mën nañu yàq trompes yi te jafe-jafal gatt ci kanam. Seetlu am na njariñ ginnaaw jaboot bu am jamp walla bala ngay bàyyi préservatif.",
	},
	{
		id: 24,
		category: 'Cycle & règles',
		categoryWo: 'Weer & Fajar',
		statementFr: 'Un cycle normal dure toujours exactement 28 jours.',
		statementWo: 'Weer bu baax dafay am 28 fan rekk.',
		verdict: 'mythe',
		explanationFr:
			"Un cycle compris environ entre 21 et 35 jours est considéré comme normal chez l'adulte, et il peut varier d'un mois à l'autre. Ce qui doit alerter, ce sont des changements importants ou des saignements entre les règles.",
		explanationWo:
			"Weer bu am diggante 21 ak 35 fan, ñu ngi ko jàppe ni lu baax ci jigéen ju mag, te mën na soppiku weer ci weer. Li war a tiital mooy soppiku yu réy walla deret ci diggante fajar yi.",
	},
	{
		id: 25,
		category: 'Cycle & règles',
		categoryWo: 'Weer & Fajar',
		statementFr: 'Pendant les règles, on peut se laver et bouger normalement.',
		statementWo: 'Ci diggante fajar, mën nga sangu te yëngu ni nga baaxoo.',
		verdict: 'realite',
		explanationFr:
			"Se laver pendant les règles est recommandé pour le confort et l'hygiène, et l'activité physique peut même soulager les douleurs. Il n'y a pas de danger à prendre une douche ou à faire du sport.",
		explanationWo:
			"Sangu ci diggante fajar dañu ko digal ngir nga dal te set, te yëngu mën na wàññi metit. Amul benn jamp ci sangu walla def sport.",
	},
	{
		id: 26,
		category: 'Vulve & santé intime',
		categoryWo: 'Wér-gu-séqoo',
		statementFr: 'Les douches vaginales et les produits pour « resserrer » le vagin sont bons pour la santé.',
		statementWo: 'Sangu biir ak garab yu « tëj » ndox mu jigéen am nañu njariñ.',
		verdict: 'mythe',
		explanationFr:
			"Le vagin se nettoie seul. Les douches internes, les produits asséchants ou « resserrants » abîment la flore protectrice et augmentent le risque d'infections et d'irritations. L'eau claire sur l'extérieur suffit.",
		explanationWo:
			"Ndox mu jigéen dafay set boppam. Sangu biir, garab yuy wow walla yuy « tëj » dañuy yàq li koy aar te yokk jamp jangoro ak xaw. Ndox mu set ci biti doy na.",
	},
	{
		id: 27,
		category: 'Ménopause',
		categoryWo: 'Ménopause',
		statementFr: 'Après la ménopause, des saignements ne sont pas inquiétants.',
		statementWo: 'Ginnaaw ménopause, deret du lu war a tiital.',
		verdict: 'mythe',
		explanationFr:
			"Tout saignement qui survient après la ménopause (plus d'un an sans règles) doit être signalé à une professionnelle. Le plus souvent la cause est bénigne, mais il faut la vérifier.",
		explanationWo:
			"Deret bu nekk bu feeñ ginnaaw ménopause (lu ëpp benn at te amul fajar) war nga ko wax doktoor. Li ëpp sabab bi du dara, waaye war nañu ko seetlu.",
	},
	{
		id: 28,
		category: 'Fertilité & désir de grossesse',
		categoryWo: 'Am doom',
		statementFr: "Si un couple n'arrive pas à avoir d'enfant, c'est forcément à cause de la femme.",
		statementWo: 'Su ñaari-ñaari amul doom, jigéen ji moo ko sabab.',
		verdict: 'mythe',
		explanationFr:
			"Les difficultés à concevoir peuvent venir de l'homme, de la femme, des deux, ou rester inexpliquées. Un bilan concerne donc les deux partenaires.",
		explanationWo:
			"Jafe-jafe ci am doom mën na jóge ci góor gi, ci jigéen ji, ci ñoom ñaar, walla ñu xamul sabab bi. Moo tax seetlu bi dafay jëm ci ñoom ñaar.",
	},
	{
		id: 29,
		category: 'Sexualité',
		categoryWo: 'Séy',
		statementFr: 'La douleur pendant les rapports est normale, il faut la supporter.',
		statementWo: 'Metit ci jaboot lu baax la, war nga ko muñ.',
		verdict: 'mythe',
		explanationFr:
			"Une douleur pendant ou après les rapports n'est pas un passage obligé. Elle peut venir d'une infection, d'une sécheresse, d'une endométriose ou d'autres causes qui se soignent : c'est une raison de consulter.",
		explanationWo:
			"Metit ci jaboot walla ginnaaw du lu war. Mën na jóge ci jangoro, ci wow, ci endométriose walla yeneen sabab yu ñuy faj : sabab la ngir dem doktoor.",
	},
	{
		id: 30,
		category: 'Pertes vaginales',
		categoryWo: 'Dénd ci ndox mu jigéen',
		statementFr: 'Des pertes qui changent d’odeur ou de couleur, avec des démangeaisons, méritent une consultation.',
		statementWo: 'Dénd yu soppi xet walla melo, ak xaw, war nga ko won doktoor.',
		verdict: 'realite',
		explanationFr:
			"Des pertes claires ou blanchâtres sans odeur forte sont normales. Un changement net d'odeur, de couleur ou de texture, avec démangeaisons ou brûlures, peut signaler une infection facile à traiter.",
		explanationWo:
			"Dénd yu leer walla yu weex te amul xet bu réy, lu baax la. Su xet, melo walla nuróoy bi soppikoo, ak xaw walla tàng, mën na doon jangoro bu yomb a faj.",
	},
];
