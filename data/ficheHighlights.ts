import type { Ionicons } from '@expo/vector-icons';

export interface FicheHighlight {
	articleId: number;
	pill: string;
	subtitle: string;
	intro: string;
	points: { icon: keyof typeof Ionicons.glyphMap; text: string }[];
	retain: string;
	consult: string;
}

// Fiches structurées pour un premier lot d'articles prioritaires (rubriques
// Cycle & règles, Douleurs gynécologiques, IST, Contraception — cf.
// 01_Rubriques dans l'architecture de contenu). À étendre progressivement
// aux autres articles plutôt que de dupliquer un système de contenu parallèle.
export const FICHE_HIGHLIGHTS: FicheHighlight[] = [
	{
		articleId: 25,
		pill: 'Cycle & règles',
		subtitle: 'Les repères essentiels, sans jargon.',
		intro:
			'Le cycle menstruel rythme la vie reproductive. Le connaître aide à repérer ce qui est habituel pour soi — et ce qui mérite attention.',
		points: [
			{ icon: 'calendar-outline', text: 'Un cycle dure en moyenne 28 jours ; entre 21 et 35 jours reste courant.' },
			{ icon: 'water-outline', text: 'Les règles durent généralement de 3 à 7 jours.' },
			{ icon: 'heart-outline', text: "Chaque corps a son rythme : la régularité compte plus que la durée exacte." },
		],
		retain: "Suivre ton cycle t'aide à mieux te connaître et à préparer un échange avec une professionnelle.",
		consult:
			'Cycles très irréguliers, douleurs intenses, saignements très abondants ou inhabituels : parles-en à une professionnelle de santé.',
	},
	{
		articleId: 5,
		pill: 'Douleurs gynécologiques',
		subtitle: "Reconnaître les signes de l'endométriose.",
		intro:
			"Des douleurs de règles fortes ne sont pas toujours à minimiser. L'endométriose est fréquente et se soigne d'autant mieux qu'elle est repérée tôt.",
		points: [
			{ icon: 'alert-circle-outline', text: 'Douleurs de règles intenses qui perturbent le travail, le sommeil ou le quotidien.' },
			{ icon: 'body-outline', text: 'Douleurs pendant ou après les rapports, ou douleurs pelviennes en dehors des règles.' },
			{ icon: 'time-outline', text: "Douleurs qui reviennent cycle après cycle, sans amélioration avec le temps." },
		],
		retain:
			"Une douleur qui t'empêche de vivre normalement n'est jamais \"normale à supporter\" — elle mérite d'être évaluée.",
		consult:
			'Douleur qui bloque tes activités, malaise, vomissements associés, ou difficulté à concevoir : consulte une professionnelle de santé.',
	},
	{
		articleId: 4,
		pill: 'Infections & IST',
		subtitle: 'Se protéger et se faire dépister sans peur.',
		intro:
			'Les infections sexuellement transmissibles sont fréquentes et, dépistées tôt, se traitent bien. En parler et se faire tester est un geste de santé, pas une honte.',
		points: [
			{ icon: 'shield-checkmark-outline', text: 'Le préservatif reste la meilleure protection contre la plupart des IST.' },
			{ icon: 'medkit-outline', text: 'Beaucoup d’IST ne donnent aucun symptôme visible : seul un dépistage permet de savoir.' },
			{ icon: 'people-outline', text: 'En cas d’IST confirmée, le ou la partenaire doit aussi être informé·e et dépisté·e.' },
		],
		retain: 'Un dépistage régulier, surtout après un nouveau partenaire, est un réflexe de santé normal et responsable.',
		consult:
			'Brûlures, pertes inhabituelles, démangeaisons, fièvre ou douleur pelvienne : consulte rapidement pour un dépistage et un traitement adapté.',
	},
	{
		articleId: 1,
		pill: 'Contraception',
		subtitle: 'Choisir une méthode qui te correspond.',
		intro:
			'Il existe plusieurs méthodes contraceptives efficaces. Le bon choix dépend de ta situation, de ta santé et de ce que tu préfères au quotidien — il n’y a pas une seule bonne réponse.',
		points: [
			{ icon: 'time-outline', text: 'Pilule et préservatif demandent une action régulière ; implant et DIU sont posés une fois pour plusieurs années.' },
			{ icon: 'medkit-outline', text: 'Certaines méthodes conviennent moins bien selon des antécédents médicaux : une consultation permet de vérifier.' },
			{ icon: 'swap-horizontal-outline', text: 'Tu peux changer de méthode à tout moment si elle ne te convient plus.' },
		],
		retain: "Le meilleur contraceptif est celui que tu comprends, que tu acceptes d'utiliser régulièrement, et qui te convient.",
		consult:
			'Effets secondaires marqués, doute sur une méthode, ou pilule oubliée avec rapport à risque : une professionnelle peut t’aider rapidement.',
	},
	{
		articleId: 2,
		pill: 'Grossesse',
		subtitle: 'Les gestes clés pour une grossesse sereine.',
		intro:
			"Une grossesse bien suivie protège la mère et le bébé. Quelques repères simples permettent de vivre ces neuf mois avec plus de confiance.",
		points: [
			{ icon: 'calendar-outline', text: 'Au moins 4 consultations prénatales, la première dès le premier trimestre.' },
			{ icon: 'nutrition-outline', text: 'Alimentation variée (fer, folates), hydratation, et supplémentation prescrite au centre de santé.' },
			{ icon: 'alert-circle-outline', text: "Saignements, maux de tête violents, fièvre ou perte de liquide : ce sont des signes d'alerte." },
		],
		retain: 'Le suivi prénatal régulier est le meilleur cadeau que tu puisses faire à ton bébé — et à toi-même.',
		consult:
			"Tout saignement, douleur abdominale intense, fièvre élevée ou diminution des mouvements du bébé : consulte immédiatement, sans attendre le prochain rendez-vous.",
	},
	{
		articleId: 8,
		pill: 'Ménopause',
		subtitle: 'Traverser cette étape avec des repères clairs.',
		intro:
			"La ménopause est une transition naturelle, pas une maladie. Connaître ses signes aide à la vivre plus sereinement et à savoir quand demander de l'aide.",
		points: [
			{ icon: 'thermometer-outline', text: 'Bouffées de chaleur, sueurs nocturnes et troubles du sommeil sont les signes les plus fréquents.' },
			{ icon: 'heart-outline', text: "L'humeur peut fluctuer : ce n'est pas « dans la tête », c'est hormonal et ça se prend en charge." },
			{ icon: 'fitness-outline', text: "Activité physique, calcium et vitamine D protègent les os après la ménopause." },
		],
		retain: "La ménopause marque la fin des règles, pas celle de la vitalité, de la féminité ni de la vie intime.",
		consult:
			'Tout saignement APRÈS la ménopause doit faire consulter rapidement. Symptômes très gênants (sommeil, humeur) : des solutions existent, parles-en.',
	},
	{
		articleId: 122,
		pill: 'Pertes & infections',
		subtitle: 'Reconnaître une mycose et bien réagir.',
		intro:
			'Les mycoses vaginales sont très fréquentes et bénignes, mais inconfortables. Savoir les reconnaître évite les mauvais réflexes qui aggravent l’irritation.',
		points: [
			{ icon: 'water-outline', text: 'Pertes blanches épaisses (aspect « lait caillé ») avec démangeaisons : mycose probable.' },
			{ icon: 'close-circle-outline', text: 'Pas de douches vaginales ni de savons parfumés : ils aggravent le déséquilibre.' },
			{ icon: 'medkit-outline', text: 'Un traitement antifongique simple (ovule, crème) suffit le plus souvent.' },
		],
		retain: 'Une mycose n’est ni une IST ni un manque d’hygiène — et se laver « plus fort » aggrave les choses.',
		consult:
			'Mycoses qui reviennent souvent (4+/an), pertes colorées ou malodorantes, fièvre ou douleur pelvienne : consulte pour vérifier le diagnostic.',
	},
	{
		articleId: 123,
		pill: 'Infections urinaires',
		subtitle: 'Reconnaître une cystite et agir vite.',
		intro:
			"Les infections urinaires sont très fréquentes chez les femmes. Traitées tôt, elles restent bénignes ; négligées, elles peuvent atteindre les reins.",
		points: [
			{ icon: 'flame-outline', text: 'Brûlures en urinant, envies fréquentes et urgentes, urines troubles : signes typiques de cystite.' },
			{ icon: 'water-outline', text: "Boire beaucoup d'eau aide à éliminer les bactéries — n'attends pas d'avoir soif." },
			{ icon: 'shield-checkmark-outline', text: "Uriner après les rapports et s'essuyer d'avant en arrière réduisent les récidives." },
		],
		retain: "Une cystite se traite vite et bien — le réflexe clé est de ne pas laisser traîner.",
		consult:
			'Fièvre, frissons, douleur dans le dos ou le flanc, sang dans les urines, ou grossesse en cours : consulte le jour même.',
	},
	{
		articleId: 12,
		pill: 'Dépistage',
		subtitle: "L'autopalpation des seins en 3 gestes.",
		intro:
			"Se connaître, c'est se protéger : l'autopalpation mensuelle permet de repérer tôt un changement et d'agir vite. Ce n'est pas un diagnostic, c'est une vigilance.",
		points: [
			{ icon: 'calendar-outline', text: 'Une fois par mois, 5 à 7 jours après la fin des règles (ou à date fixe si ménopausée).' },
			{ icon: 'hand-left-outline', text: 'Observer devant un miroir, puis palper chaque sein en cercles, sans oublier l’aisselle.' },
			{ icon: 'alert-circle-outline', text: 'Boule, rétraction, écoulement, changement de peau : à montrer sans tarder.' },
		],
		retain: 'Détecté tôt, le cancer du sein se guérit dans la grande majorité des cas — tes mains sont ton premier outil de dépistage.',
		consult:
			'Toute boule ou changement durable du sein doit être montré à un professionnel rapidement — même sans douleur.',
	},
	{
		articleId: 127,
		pill: 'Savoirs traditionnels',
		subtitle: 'Remèdes de chez nous : ce qui aide, ce qui est à éviter.',
		intro:
			"Kinkeliba, gingembre, karité... Les savoirs transmis méritent respect et discernement : certains apportent un vrai confort, d'autres sont à éviter.",
		points: [
			{ icon: 'leaf-outline', text: 'Chaleur sur le ventre, gingembre et kinkeliba : des alliés reconnus contre l’inconfort des règles.' },
			{ icon: 'warning-outline', text: 'Pendant la grossesse, aucune décoction sans avis de la sage-femme ou du médecin.' },
			{ icon: 'close-circle-outline', text: 'Vapeurs intimes, herbes dans le vagin, produits « resserrants » : à éviter absolument.' },
		],
		retain: 'Tradition et médecine peuvent avancer ensemble : cite toujours en consultation les remèdes que tu utilises.',
		consult:
			"Si un symptôme persiste malgré un remède traditionnel, ou s'aggrave, consulte : le remède ne doit jamais retarder le soin.",
	},
];

export const getFicheHighlight = (articleId: number) =>
	FICHE_HIGHLIGHTS.find((fiche) => fiche.articleId === articleId);
