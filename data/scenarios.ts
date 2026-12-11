// Contenu du jeu "Que ferais-tu ?". Chaque scénario propose 2-3 réactions
// possibles, sans étiqueter une réponse "juste" ou "fausse" : le retour
// (outcome) informe sur les conséquences réalistes de chaque choix, dans le
// même ton que l'assistant IA (grande sœur bienveillante, jamais moralisatrice).
// Contenu sensible : à relire par une professionnelle avant usage en
// conditions réelles, au même titre que le reste du contenu VBG/orientation.
export interface ScenarioOption {
	id: string;
	textFr: string;
	textWo: string;
	outcomeFr: string;
	outcomeWo: string;
	/** Sert uniquement à la couleur du retour, jamais affiché comme "bonne/mauvaise réponse". */
	tone: 'solide' | 'a-nuancer';
}

export interface Scenario {
	id: number;
	category: string;
	categoryWo: string;
	situationFr: string;
	situationWo: string;
	options: ScenarioOption[];
}

export const SCENARIOS: Scenario[] = [
	{
		id: 1,
		category: 'Contraception & consentement',
		categoryWo: 'Contraception & dëggël',
		situationFr:
			'Ton partenaire ne veut pas utiliser de préservatif « juste cette fois », en te disant de lui faire confiance.',
		situationWo: 'Sa xarit bëggul jëfandikoo capote « bu bees rekk », ne la ko wóolu.',
		options: [
			{
				id: 'a',
				textFr: "J'insiste et je n'ai pas de rapport sans protection.",
				textWo: 'Dama koy sax te du am jaboot bu dul protéger.',
				outcomeFr:
					"C'est ton corps, ta décision — et une vraie confiance n'a pas besoin de te mettre en danger. Si la pression continue, ce n'est pas anodin.",
				outcomeWo: 'Sa yaram, sa décision la — dëggël bu dëgg soxlaa lu la war a rey. Su pression bi di sax, amul solo ndaw.',
				tone: 'solide',
			},
			{
				id: 'b',
				textFr: "J'accepte pour ne pas créer de tension dans le couple.",
				textWo: 'Dama nangu ngir bañ a am problème ci couple bi.',
				outcomeFr:
					"Comprendre l'envie d'éviter un conflit est normal, mais ce choix t'expose à un vrai risque (IST, grossesse non prévue). Une contraception d'urgence ou un dépistage ensuite reste possible.",
				outcomeWo: 'Xam ne bëgg nga moytu problème, normal la, waaye choix bii dafa la and ak risque bu dëgg (IST, gàtt bu ñu bëgguñu). Contraception d\'urgence walla dépistage ginnaaw amna itam.',
				tone: 'a-nuancer',
			},
			{
				id: 'c',
				textFr: "Je propose une autre méthode qu'on utilise déjà (pilule, implant...).",
				textWo: 'Dama joxe beneen méthode nu jëfandikoo (pilule, implant...).',
				outcomeFr:
					"Une bonne option si elle protège contre la grossesse — garde en tête qu'elle ne protège pas des IST, contrairement au préservatif.",
				outcomeWo: 'Option bu baax su ko amee ngir gàtt — xamal ne du aar IST, ni capote.',
				tone: 'solide',
			},
		],
	},
	{
		id: 2,
		category: 'Pression familiale',
		categoryWo: 'Pression kër gi',
		situationFr: "Ta famille insiste pour que tu te maries ou aies un enfant rapidement, alors que tu n'es pas prête.",
		situationWo: 'Sa kër gi dafay sax ngir nga seyoo walla am doom bu gaaw, waaye waxul ne waajal nga.',
		options: [
			{
				id: 'a',
				textFr: "J'explique calmement mes raisons et mon rythme, sans me justifier en boucle.",
				textWo: 'Dama leeral sama ndigël ak sama yoon ci jàmm, bu dul waxaat léegi léegi.',
				outcomeFr:
					'Poser ses limites avec calme, une fois clairement dites, protège ton énergie mentale — même si ça ne change pas tout de suite les attentes des autres.',
				outcomeWo: 'Xamal sa dëkk ci jàmm, benn yoon leer, dana aar sa xel — doonte du soppi léegi li ñu yaakaar.',
				tone: 'solide',
			},
			{
				id: 'b',
				textFr: 'Je cède pour avoir la paix, même si ce n’est pas ce que je veux.',
				textWo: 'Dama nangu ngir am jàmm, doonte du li bëgg.',
				outcomeFr:
					"Compréhensible face à une pression forte, mais un choix de vie aussi important mérite ton propre rythme. Une personne de confiance (Bajenu Gox, professionnelle) peut t'aider à porter la conversation.",
				outcomeWo: 'Mën koo dégg su pression bi réy, waaye choix bu am solo ni bii soxla sa boppu yoon. Kenn ku la wóolu (Bajenu Gox, professionnel) mën na la dimbali ci waxtaan bi.',
				tone: 'a-nuancer',
			},
			{
				id: 'c',
				textFr: "Je cherche d'abord à comprendre pourquoi cette pression existe (santé, tradition, inquiétude réelle).",
				textWo: 'Dama jëkk a wut a xam lu tax pression bi (wér-gu-yaram, aada, xalaat bu dëgg).',
				outcomeFr:
					"Comprendre l'origine de la pression (souci sincère, tradition, comparaison sociale) aide souvent à mieux y répondre — sans obligation de céder pour autant.",
				outcomeWo: 'Xam li tax pression bi (xalaat bu dëgg, aada, comparaison) dana la dimbali ngir tontu ko bu baax — te du la sant nga nangu.',
				tone: 'solide',
			},
		],
	},
	{
		id: 3,
		category: 'Stigmatisation & rumeurs',
		// « bàkkaar » = péché, pas rumeur (LANG-12) ; wolof à valider par une locutrice.
		categoryWo: 'Xeeb & jëw',
		situationFr: 'Une rumeur circule sur ta santé intime (IST, grossesse...) sans ton accord.',
		situationWo: 'Xibaar bu dul dëgg dafay wëndeelu ci sa wér-gu-yaram ci wàllu jigéen (IST, gàtt...) te nangoo wuloo ko.',
		options: [
			{
				id: 'a',
				textFr: 'Je confronte publiquement la personne qui a parlé pour me défendre.',
				textWo: 'Dama jàkkaarloo ku wax ko ci kanam ñépp ngir aar sama bopp.',
				outcomeFr:
					"Comprendre l'envie de te défendre est légitime, mais une confrontation publique peut amplifier la rumeur plutôt que l'éteindre.",
				outcomeWo: 'Xam ne bëgg nga aar sa bopp, dëgg la, waaye jàkkaarloo ci kanam ñépp mën na gën a siiwal jëw bi, te du ko fey.',
				tone: 'a-nuancer',
			},
			{
				id: 'b',
				textFr: "Je m'appuie sur une personne de confiance et je laisse la rumeur perdre de sa force avec le temps.",
				textWo: 'Dama sukkandiku ci kenn ku la wóolu te bàyyi jëw bi mu néewal ak jamono.',
				outcomeFr:
					"Une santé intime reste une information privée, pas un jugement à porter sur toi. S'entourer et ne pas alimenter la rumeur protège souvent mieux que d'y répondre directement.",
				outcomeWo: 'Sa wér-gu-yaram ci wàllu jigéen, xibaar bu sutura la, du àtte bu ñu war a def ci yaw. Nekk ak ñi la wóolu te bañ a dolli ci jëw bi mooy gën a aar sa bopp.',
				tone: 'solide',
			},
			{
				id: 'c',
				textFr: 'Je vais me faire dépister pour savoir précisément où j’en suis, indépendamment de la rumeur.',
				textWo: 'Dama dem seetu (dépistage) ngir xam bu wóor fu ma nekk, te bañ a topp jëw bi.',
				outcomeFr:
					"Une excellente réflexion : ta santé se gère avec des faits vérifiés, pas avec ce que les autres racontent. Le résultat t'appartient, tu choisis à qui en parler.",
				outcomeWo: 'Xalaat bu baax lool : sa wér-gu-yaram war naa ko yór ak dëgg bu wóor, du li ñu wax. Résultat bi sa bopp la, yaw a tànn ku nga ko wax.',
				tone: 'solide',
			},
		],
	},
	{
		id: 4,
		category: 'Violence & sécurité',
		categoryWo: 'Nàkk ak sutura',
		situationFr: "Une amie proche te confie qu'elle subit des violences à la maison, mais te demande de n'en parler à personne.",
		situationWo: 'Sa xarit bu jege wax la ne dafay dund violence ci kër gi, waaye laaj la nga bañ ko wax kenn.',
		options: [
			{
				id: 'a',
				textFr: "Je respecte sa demande à la lettre et je ne fais rien de plus.",
				textWo: 'Dama topp li mu laaj bu mat te defuma dara ci kanam.',
				outcomeFr:
					"Respecter sa parole est important, mais rester seule face à ça peut être lourd pour vous deux. L'écouter sans forcer, tout en lui donnant des ressources (ligne d'écoute, Orientation Sensible) reste possible sans la trahir.",
				outcomeWo: "Am solo nga topp waxam, waaye des benn ak lii mën na metti ngir yéen ñaar. Dégluko bu dul forcé, di ko jox ressources (ligne d'écoute, Orientation Sensible) mën nga ko def bu dul wor ko.",
				tone: 'a-nuancer',
			},
			{
				id: 'b',
				textFr: "J'écoute sans juger, je reste disponible, et je lui partage discrètement des ressources d'aide qu'elle pourra utiliser quand elle sera prête.",
				textWo: 'Dama koy dégluko bu dul àtte, dama nekk ci wet, te joxee ko ci sutura ressources yu mën koo dimbali bés bu mu waajalee.',
				outcomeFr:
					"C'est souvent la posture la plus utile : rester un point d'appui stable, sans forcer une décision qui doit rester la sienne, tout en s'assurant qu'elle sache où trouver de l'aide.",
				outcomeWo: 'Mooy jëfin bu gën a am solo : nekk fii ci wet ak jàmm, bu dul forcé ko def li war a nekk sa boppam, di wóor ne xam na fu jël ndimbal.',
				tone: 'solide',
			},
			{
				id: 'c',
				textFr: "Je préviens quelqu'un d'autre immédiatement, malgré sa demande, parce que je m'inquiète pour sa sécurité.",
				textWo: 'Dama xamal keneen léegi léegi, doonte laaj na ma bañ ko, ndax dama tiitaale sa sutura.',
				outcomeFr:
					"Si sa sécurité semble en danger immédiat, agir peut être nécessaire — dans ce cas, les lignes d'écoute et professionnels de la page Urgence savent gérer ça avec discrétion, sans exposer ton amie inutilement.",
				outcomeWo: "Su sa sutura amee danger bu gaaw, jëfe mën na am solo — ci noonu, ligne d'écoute ak professionnels bu page Urgence xam nañu ko yór ci sutura, bu dul wone sa xarit lu bari.",
				tone: 'solide',
			},
		],
	},
	{
		id: 5,
		category: 'Harcèlement',
		categoryWo: 'Harcèlement',
		situationFr: "Un homme te touche ou te suit dans la rue sans ton consentement.",
		situationWo: 'Benn góor laal la walla topp la ci mbedd mi te sa ndigël amu ci.',
		options: [
			{
				id: 'a',
				textFr: 'Je me tais et je marche plus vite pour éviter un conflit.',
				textWo: 'Dama noppi te dox gaaw ngir moytu problème.',
				outcomeFr:
					"Prioriser ta sécurité immédiate est une réaction valable — se mettre en sécurité d'abord n'est jamais un échec.",
				outcomeWo: 'Jiitu sa sutura léegi mooy jëfin bu am solo — jël sa bopp ci sutura du jamais ñàkk.',
				tone: 'solide',
			},
			{
				id: 'b',
				textFr: "J'interpelle fermement la personne et j'attire l'attention autour de moi.",
				textWo: 'Dama koy wax bu wóor te yalwaan ñeneen ci sama wet.',
				outcomeFr:
					"Ça peut faire cesser le comportement sur le moment. Évalue toujours ta sécurité d'abord : si le lieu est isolé, se mettre en sécurité avant de réagir reste plus sûr.",
				outcomeWo: 'Mën na tax jëf bi jóg ci saa si. Seetal bu njëkk sa sutura : su bérab bi nekkoon ci wet, jël sa bopp ci sutura balaa nga tontu gën na wóor.',
				tone: 'a-nuancer',
			},
			{
				id: 'c',
				textFr: "Une fois en sécurité, j'en parle à quelqu'un ou je le signale.",
				textWo: 'Bu ma nekkee ci sutura, dama koy wax kenn walla signalé ko.',
				outcomeFr:
					"En parler — à une amie, à la famille, ou via une ressource comme Orientation Sensible — aide à ne pas rester seule avec l'événement, même après coup.",
				outcomeWo: 'Wax ko — sa xarit, sa kër, walla ci ressource ni Orientation Sensible — dana la dimbali nga bañ a des sa bopp ak lii, doonte ginnaaw.',
				tone: 'solide',
			},
		],
	},
	{
		id: 6,
		category: 'Vie de couple',
		categoryWo: 'Dund ci séy',
		situationFr: "Tu utilises une contraception mais tu préfères que ton partenaire ne le sache pas.",
		situationWo: 'Danga jëfandikoo contraception waaye bëgg nga sa xarit bañ koo xam.',
		options: [
			{
				id: 'a',
				textFr: 'Je garde ça pour moi, c’est mon choix et mon corps.',
				textWo: 'Dama ko denc sama bopp, sama choix la ak sama yaram.',
				outcomeFr:
					"C'est effectivement ton droit — ta contraception te concerne. Choisis une méthode discrète (injection, implant) si la confidentialité est importante pour toi, et une professionnelle peut t'orienter.",
				outcomeWo: 'Sa sañ-sañ la — contraception bi yaw la jëm. Tànnal méthode bu sutura (injection, implant) su sutura bi am solo ci yaw, professionnelle mën na la jubluji.',
				tone: 'solide',
			},
			{
				id: 'b',
				textFr: "Je culpabilise de lui cacher quelque chose et j'hésite à continuer.",
				textWo: 'Dama am njàqare ci nëbb ko lu, te dama xool su ma koy sax.',
				outcomeFr:
					"Ce sentiment est fréquent, mais se protéger ou espacer ses grossesses n'est pas une trahison — c'est une décision de santé qui t'appartient légitimement.",
				outcomeWo: 'Yëg-yëg bii dafa bare, waaye aar sa bopp walla wàññi gàtt yi du njublangaay — décision santé la yaw la jëm.',
				tone: 'a-nuancer',
			},
		],
	},
];
