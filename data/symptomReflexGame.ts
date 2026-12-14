// Contenu du jeu "Symptôme → bon réflexe". Trois niveaux volontairement
// simples (normal / à surveiller / consulter vite) plutôt que les 5 paliers
// de sévérité de l'assistant IA (information/prevention/consultation/
// prioritaire/urgence) : le jeu vise le réflexe général, pas un triage
// clinique précis. Cohérent avec le contenu déjà présent dans la
// bibliothèque et les parcours du chatbot, pas une nouvelle évaluation
// médicale inventée pour l'occasion.
export type ReflexLevel = 'normal' | 'surveiller' | 'urgent';

export interface SymptomReflexCard {
	id: number;
	situationFr: string;
	situationWo: string;
	correct: ReflexLevel;
	explanationFr: string;
	explanationWo: string;
}

export const SYMPTOM_REFLEX_CARDS: SymptomReflexCard[] = [
	{
		id: 1,
		situationFr: 'De légères pertes brunes, un jour ou deux, au milieu de ton cycle.',
		situationWo: 'Pertes yu ñuul tuuti, benn walla ñaari fan, ci digg sa cycle.',
		correct: 'normal',
		explanationFr:
			"Souvent lié à l'ovulation, sans gravité. Ça devient à surveiller seulement si ça se répète beaucoup ou dure plus longtemps.",
		explanationWo: 'Bariwul jur solo, dafay bokk ci ovulation. Dafay wara xool su bare ko walla su yàgg lool.',
	},
	{
		id: 2,
		situationFr: 'Tes règles trempent une protection en moins d’une heure, plusieurs heures de suite.',
		situationWo: 'Sa weer dafay fees benn protection ci suuf benn waxtu, ay waxtu yu bare.',
		correct: 'urgent',
		explanationFr:
			"Un saignement aussi abondant peut entraîner une anémie rapide. Mieux vaut consulter rapidement plutôt que d'attendre que ça passe seul.",
		explanationWo: 'Deret bu bari lii mën na jur anémie bu gaaw. Gën na dem gaaw ci doktoor bu dul xaar mu wér boppam.',
	},
	{
		id: 3,
		situationFr: 'Douleur pelvienne brutale et très intense, accompagnée de fièvre.',
		situationWo: 'Metit bu tar te gaaw ci biir suuf, ak tangoor.',
		correct: 'urgent',
		explanationFr:
			"La combinaison douleur intense + fièvre peut signaler une infection ou une urgence gynécologique. Ne pas attendre pour consulter.",
		explanationWo: 'Metit bu tar ak tangoor, booloo bi mën na wone infection walla urgence gynécologique. Bul xaar, dem seetsi doktoor.',
	},
	{
		id: 4,
		situationFr: 'Légères démangeaisons après avoir changé de savon intime récemment.',
		situationWo: 'Yiir yu néew ginnaaw nga soppee savon intime bi.',
		correct: 'surveiller',
		explanationFr:
			"Souvent une simple irritation liée au produit — arrête-le et observe. Si ça persiste plus de quelques jours ou s'aggrave, consulte.",
		explanationWo: 'Ci lu bari, irritation bu produit la — bàyyi ko te seetlu. Su sax lool walla gën a metti, dem seetsi doktoor.',
	},
	{
		id: 5,
		situationFr: 'Tes règles ont 4 jours de retard après une période de stress intense.',
		situationWo: 'Sa weer am na 4 fan bu weesu ginnaaw jamono bu stress bu tar.',
		correct: 'normal',
		explanationFr:
			"Le stress peut décaler l'ovulation et donc les règles. Ça devient à surveiller si le retard dépasse une à deux semaines, surtout en cas de rapports non protégés.",
		explanationWo: 'Stress mën na yëngal ovulation, don sax fajar. Dafay wara xool su bu weesu benn walla ñaari ayu-bés, rekk su amee jaboot bu dul protéger.',
	},
	{
		id: 6,
		situationFr: 'Douleur pendant les rapports, présente depuis plusieurs semaines.',
		situationWo: 'Metit ci jaboot bi, am na ay ayu-bés.',
		correct: 'surveiller',
		explanationFr:
			"Une douleur ponctuelle arrive, mais quand elle persiste plusieurs semaines, une cause à identifier (sécheresse, infection, endométriose...) mérite un avis professionnel.",
		explanationWo: 'Metit bu benn yoon mën na am, waaye su sax ay ayu-bés, war nga wut sabab (sécheresse, infection, endométriose...) ak doktoor.',
	},
	{
		id: 7,
		situationFr: 'Un saignement réapparaît alors que tu n’as plus eu tes règles depuis plus d’un an (ménopause).',
		situationWo: 'Deret dellusi te sa weer amatuloo dara ba mat benn at (ménopause).',
		correct: 'urgent',
		explanationFr:
			"Après la ménopause installée, tout saignement doit être vérifié rapidement par une professionnelle — ce n'est pas normal, même sans douleur.",
		explanationWo: 'Ginnaaw ménopause bi dëkk, deret bu nekk war naa ko seetu gaaw ak professionnelle — du normal, doonte metit amul.',
	},
	{
		id: 8,
		situationFr: 'Nausées légères le matin, en tout début de grossesse.',
		situationWo: 'Xel mu daw ci suuf ci subaak, ci njëkk ëmb.',
		correct: 'normal',
		explanationFr:
			"Très fréquent en début de grossesse, lié aux changements hormonaux. À surveiller seulement si ça t'empêche de manger ou boire normalement.",
		explanationWo: 'Bari na lool ci njëkk ëmb, dafay bokk ci hormones yi. Dafay wara xool rekk su tere nga lekk walla naan bu jub.',
	},
	{
		id: 9,
		situationFr: 'Un écoulement clair et abondant qui continue de couler, à 32 semaines de grossesse.',
		situationWo: 'Ndox buy génn te bari te di sax, ci 32 semaine gàtt.',
		correct: 'urgent',
		explanationFr:
			"Ça peut être une perte des eaux avant terme. Il faut se rendre à la maternité rapidement, même sans contraction ni douleur.",
		explanationWo: 'Mën na doon ndox bu génn balaa waxtu. War naa dem seetsi doktoor gaaw, doonte contraction walla metit amul.',
	},
];
