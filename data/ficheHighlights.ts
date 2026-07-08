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
];

export const getFicheHighlight = (articleId: number) =>
	FICHE_HIGHLIGHTS.find((fiche) => fiche.articleId === articleId);
