// Contenu du module "Mythe ou réalité". Les traductions wolof ne sont pas
// encore fournies (fiabilité médicale prioritaire sur la couverture bilingue
// immédiate) : à faire relire par une locutrice avant activation en wo.
export interface MythOrRealityCard {
	id: number;
	category: string;
	statementFr: string;
	verdict: 'mythe' | 'realite';
	explanationFr: string;
}

export const MYTHS_REALITIES: MythOrRealityCard[] = [
	{
		id: 1,
		category: 'Cycle & règles',
		statementFr: 'On ne peut pas tomber enceinte pendant les règles.',
		verdict: 'mythe',
		explanationFr:
			"C'est peu probable, mais pas impossible. Les spermatozoïdes peuvent survivre plusieurs jours, et une ovulation précoce peut coïncider avec la fin des règles.",
	},
	{
		id: 2,
		category: 'Douleurs gynécologiques',
		statementFr: 'Des règles très douloureuses ne sont pas toujours « normales ».',
		verdict: 'realite',
		explanationFr:
			"Une douleur intense qui perturbe le quotidien peut signaler une cause à explorer, comme l'endométriose. Un avis professionnel est recommandé.",
	},
	{
		id: 3,
		category: 'Contraception',
		statementFr: 'La pilule du lendemain est un contraceptif comme un autre, on peut la prendre après chaque rapport.',
		verdict: 'mythe',
		explanationFr:
			"C'est une solution de rattrapage occasionnelle, moins efficace qu'une contraception régulière et pas conçue pour un usage répété. Après un usage fréquent, il est utile d'en parler à une professionnelle pour trouver une méthode adaptée.",
	},
	{
		id: 4,
		category: 'Infections & IST',
		statementFr: "Une mycose vaginale, c'est forcément un manque d'hygiène.",
		verdict: 'mythe',
		explanationFr:
			"La mycose est très fréquente et n'a rien à voir avec la propreté. Elle est souvent liée à un déséquilibre naturel de la flore (règles, antibiotiques, transpiration, stress). Aucune honte à en parler.",
	},
	{
		id: 5,
		category: 'Contraception',
		statementFr: 'Le stérilet (DIU) est réservé aux femmes qui ont déjà eu des enfants.',
		verdict: 'mythe',
		explanationFr:
			"Le DIU peut convenir à la plupart des femmes, avec ou sans enfant. C'est une professionnelle de santé qui évalue, au cas par cas, quelle méthode correspond le mieux à chaque situation.",
	},
	{
		id: 6,
		category: 'Pertes vaginales',
		statementFr: 'Des pertes blanches, sans odeur forte, tout au long du cycle, c\'est normal.',
		verdict: 'realite',
		explanationFr:
			"Le corps produit naturellement des sécrétions qui varient en quantité et texture selon le cycle. C'est un changement d'odeur, de couleur ou de texture inhabituel qui mérite attention.",
	},
	{
		id: 7,
		category: 'Ménopause',
		statementFr: 'La ménopause arrive brutalement, du jour au lendemain.',
		verdict: 'mythe',
		explanationFr:
			"C'est en général une transition progressive (périménopause) qui peut durer plusieurs années, avec des cycles qui s'espacent peu à peu avant de s'arrêter.",
	},
	{
		id: 8,
		category: 'Fertilité & désir de grossesse',
		statementFr: 'On peut tomber enceinte dès le tout premier rapport sexuel.',
		verdict: 'realite',
		explanationFr:
			"Oui, dès qu'il y a ovulation et rapport non protégé, une grossesse est possible — même la toute première fois.",
	},
	{
		id: 9,
		category: 'Vulve & santé intime',
		statementFr: "Se laver l'intérieur du vagin avec des produits parfumés, c'est recommandé pour l'hygiène.",
		verdict: 'mythe',
		explanationFr:
			"Le vagin s'auto-nettoie naturellement. Les douches vaginales et produits parfumés à l'intérieur peuvent au contraire déséquilibrer la flore et favoriser les infections. Une toilette externe, à l'eau, suffit.",
	},
	{
		id: 10,
		category: 'Douleurs gynécologiques',
		statementFr: "L'endométriose ne concerne que les femmes qui n'ont jamais eu d'enfant.",
		verdict: 'mythe',
		explanationFr:
			"L'endométriose peut toucher des femmes à tout âge de leur vie reproductive, qu'elles aient eu des enfants ou non. Le signe principal reste des douleurs marquées liées au cycle.",
	},
	{
		id: 11,
		category: 'Infections & IST',
		statementFr: 'On ne peut pas attraper une infection sexuellement transmissible sans pénétration complète.',
		verdict: 'mythe',
		explanationFr:
			"Plusieurs IST (herpès, HPV...) se transmettent aussi par contact peau à peau ou muqueuse à muqueuse, sans pénétration complète. La protection reste utile même sans rapport complet.",
	},
	{
		id: 12,
		category: 'Contraception',
		statementFr: 'Sauter ses règles grâce à la pilule est dangereux pour la santé.',
		verdict: 'mythe',
		explanationFr:
			"Enchaîner les plaquettes pour retarder ou sauter ses règles est une pratique reconnue et sans danger avec la plupart des pilules combinées. Le mieux est d'en discuter avec une professionnelle pour confirmer que c'est adapté à sa pilule.",
	},
];
