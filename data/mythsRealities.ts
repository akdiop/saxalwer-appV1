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
];
