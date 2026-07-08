import { useRouter } from 'expo-router';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import BackButton from '../../components/BackButton';
import { colors } from '../../constants/colors';
import { ARTICLES } from '../../data/articles';
import { FICHE_HIGHLIGHTS } from '../../data/ficheHighlights';

export default function FichesEducativesScreen() {
	const router = useRouter();

	return (
		<SafeAreaView style={styles.safeArea}>
			<ScrollView contentContainerStyle={styles.content}>
				<BackButton />
				<Text style={styles.title}>Fiches éducatives</Text>
				<Text style={styles.subtitle}>
					L&apos;essentiel à retenir sur un sujet, en un coup d&apos;œil : les repères, ce qu&apos;il faut surveiller,
					et quand consulter.
				</Text>

				{FICHE_HIGHLIGHTS.map((fiche) => {
					const article = ARTICLES.find((item) => item.id === fiche.articleId);

					return (
						<Pressable
							key={fiche.articleId}
							style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
							onPress={() => router.push(`/bibliotheque/${fiche.articleId}` as never)}
						>
							<Text style={styles.pill}>{fiche.pill}</Text>
							<Text style={styles.cardTitle}>{article?.title ?? fiche.subtitle}</Text>
							<Text style={styles.cardSubtitle}>{fiche.subtitle}</Text>
							<View style={styles.cardFooter}>
								<Text style={styles.cardCta}>Consulter la fiche</Text>
								<Feather name="arrow-right" size={16} color={colors.copper} />
							</View>
						</Pressable>
					);
				})}

				<Text style={styles.disclaimer}>
					Information à visée éducative. Ne remplace pas une consultation médicale.
				</Text>
			</ScrollView>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safeArea: {
		flex: 1,
		backgroundColor: colors.beige,
	},
	content: {
		paddingHorizontal: 20,
		paddingBottom: 40,
		gap: 4,
	},
	title: {
		fontSize: 26,
		fontWeight: '800',
		color: colors.deepGreen,
		marginTop: 8,
	},
	subtitle: {
		fontSize: 14,
		lineHeight: 20,
		color: colors.mutedText,
		marginBottom: 18,
	},
	card: {
		backgroundColor: colors.white,
		borderRadius: 20,
		borderWidth: 1,
		borderColor: colors.border,
		padding: 18,
		marginBottom: 14,
	},
	cardPressed: {
		opacity: 0.85,
	},
	pill: {
		alignSelf: 'flex-start',
		backgroundColor: colors.copper,
		color: colors.white,
		fontSize: 10,
		fontWeight: '700',
		letterSpacing: 0.8,
		textTransform: 'uppercase',
		paddingHorizontal: 12,
		paddingVertical: 5,
		borderRadius: 20,
		marginBottom: 10,
	},
	cardTitle: {
		fontSize: 18,
		fontWeight: '700',
		color: colors.deepGreen,
		marginBottom: 4,
	},
	cardSubtitle: {
		fontSize: 13,
		color: colors.cocoa,
		marginBottom: 12,
	},
	cardFooter: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
	},
	cardCta: {
		fontSize: 13,
		fontWeight: '700',
		color: colors.copper,
	},
	disclaimer: {
		marginTop: 8,
		fontSize: 11,
		fontStyle: 'italic',
		color: colors.mutedText,
		textAlign: 'center',
	},
});
