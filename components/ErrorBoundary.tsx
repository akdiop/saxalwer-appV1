import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useApp } from '../context/appcontext';
import { reportError } from '../lib/sentry';

const COLORS = {
	beige: '#F5F1E6',
	deepGreen: '#1A3C34',
	cocoa: '#4A2F27',
	copper: '#B5622A',
	white: '#FFFFFF',
	border: 'rgba(26,60,52,0.12)',
};

type FallbackProps = {
	language: 'fr' | 'wo';
	onRetry: () => void;
};

function Fallback({ language, onRetry }: FallbackProps) {
	const wo = language === 'wo';

	const handleGoHome = () => {
		onRetry();
		router.replace('/' as never);
	};

	return (
		<View style={styles.root}>
			<View style={styles.iconWrap}>
				<Feather name="alert-triangle" size={28} color={COLORS.copper} />
			</View>
			<Text style={styles.title}>{wo ? 'Am na problème' : "Quelque chose s'est mal passé"}</Text>
			<Text style={styles.body}>
				{wo
					? "Xew na erreur bu ñu waroon. Sa xibaar yi dañuy nekk fi ni mu meloon — jéemal reessayer walla dellu ci ker gi."
					: "Une erreur inattendue est survenue. Tes données restent intactes — réessaie, ou reviens à l'accueil."}
			</Text>
			<View style={styles.actions}>
				<Pressable onPress={onRetry} style={styles.secondaryButton} accessibilityRole="button">
					<Text style={styles.secondaryButtonText}>{wo ? 'Reessayer' : 'Réessayer'}</Text>
				</Pressable>
				<Pressable onPress={handleGoHome} style={styles.primaryButton} accessibilityRole="button">
					<Feather name="home" size={16} color={COLORS.white} />
					<Text style={styles.primaryButtonText}>{wo ? 'Dellu ci ker gi' : "Retour à l'accueil"}</Text>
				</Pressable>
			</View>
		</View>
	);
}

type BoundaryProps = {
	children: React.ReactNode;
	language: 'fr' | 'wo';
};

type BoundaryState = {
	hasError: boolean;
};

// Boundary de secours : sans elle, une erreur de rendu non gerée n'importe où
// dans l'arbre (donnee mal formee, référence nulle dans un écran rarement
// atteint) fait planter l'app entière vers un écran blanc, sans recours, pour
// n'importe quelle utilisatrice. Volontairement place juste sous <Slot />
// (voir rootlayout.tsx) plutôt qu'au-dessus de AppProvider : ça permet de
// lire la langue via useApp() dans le wrapper fonctionnel ci-dessous, et la
// nav globale (BottomNav, QuickHideOverlay, AppAlertHost) reste hors de la
// zone surveillée car ce sont des composants simples, déjà éprouvés — si l'un
// d'eux plantait, ce serait un signal qu'il faut corriger la cause plutôt que
// la masquer.
class ErrorBoundaryClass extends React.Component<BoundaryProps, BoundaryState> {
	constructor(props: BoundaryProps) {
		super(props);
		this.state = { hasError: false };
	}

	static getDerivedStateFromError(): BoundaryState {
		return { hasError: true };
	}

	componentDidCatch(error: Error, info: React.ErrorInfo) {
		// Aucune donnée utilisateur ici : uniquement le message d'erreur et la
		// pile de composants, pour rester cohérent avec la politique de
		// journalisation déjà en place côté edge function (métadonnées
		// opérationnelles seulement, jamais de contenu personnel).
		console.error('[ErrorBoundary]', error.message, info.componentStack);
		reportError(error, { componentStack: info.componentStack });
	}

	handleRetry = () => {
		this.setState({ hasError: false });
	};

	render() {
		if (this.state.hasError) {
			return <Fallback language={this.props.language} onRetry={this.handleRetry} />;
		}
		return this.props.children;
	}
}

export default function ErrorBoundary({ children }: { children: React.ReactNode }) {
	const { language } = useApp();
	return <ErrorBoundaryClass language={language}>{children}</ErrorBoundaryClass>;
}

const styles = StyleSheet.create({
	root: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: COLORS.beige,
		paddingHorizontal: 32,
		gap: 14,
	},
	iconWrap: {
		width: 56,
		height: 56,
		borderRadius: 28,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: 'rgba(181,98,42,0.12)',
		marginBottom: 4,
	},
	title: {
		fontSize: 18,
		fontWeight: '700',
		color: COLORS.deepGreen,
		textAlign: 'center',
	},
	body: {
		fontSize: 14,
		lineHeight: 21,
		color: COLORS.cocoa,
		textAlign: 'center',
		marginBottom: 8,
	},
	actions: {
		flexDirection: 'row',
		gap: 10,
	},
	secondaryButton: {
		borderRadius: 999,
		borderWidth: 1,
		borderColor: COLORS.border,
		paddingHorizontal: 18,
		paddingVertical: 12,
		backgroundColor: COLORS.white,
	},
	secondaryButtonText: {
		fontSize: 14,
		fontWeight: '700',
		color: COLORS.cocoa,
	},
	primaryButton: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 8,
		borderRadius: 999,
		paddingHorizontal: 18,
		paddingVertical: 12,
		backgroundColor: COLORS.deepGreen,
	},
	primaryButtonText: {
		fontSize: 14,
		fontWeight: '700',
		color: COLORS.white,
	},
});
