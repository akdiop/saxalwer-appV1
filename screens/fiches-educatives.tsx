import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';
import { Feather } from '@expo/vector-icons';

import BackButton from '../components/BackButton';
import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { ARTICLES } from '../data/articles';
import { FICHE_HIGHLIGHTS } from '../data/ficheHighlights';
import { notify } from '../utils/confirm';
import { shareFicheAsPdf } from '../utils/ficheExport';

export default function FichesEducativesScreen() {
	const router = useRouter();
	const { recordFicheRead, fichesRead, knowledgeScore, language } = useApp();
	const wo = language === 'wo';
	const [sharingId, setSharingId] = useState<number | null>(null);

	const handleShare = async (articleId: number, title: string) => {
		if (sharingId !== null) return;
		setSharingId(articleId);
		const fiche = FICHE_HIGHLIGHTS.find((item) => item.articleId === articleId);
		try {
			if (fiche) {
				await shareFicheAsPdf(fiche, title, wo);
				recordFicheRead(articleId);
			}
		} catch (error) {
			console.error('Failed to export fiche as PDF', error);
			notify('SaxalWér', wo ? "Manul a sos PDF bi léegi. Jéemaatal ci kanam." : "Impossible de générer le PDF pour le moment. Réessaie plus tard.");
		} finally {
			setSharingId(null);
		}
	};

	return (
		<SafeAreaView style={styles.safeArea}>
			<ScrollView contentContainerStyle={styles.content}>
				<BackButton />
				<Text style={styles.title}>{wo ? 'Fiches jàng' : 'Fiches éducatives'}</Text>
				<Text style={styles.subtitle}>
					{wo
						? "Lu am solo ci benn sujet, ci benn xool : njariñ yi, lu war a topp, ak kañ nga wara wër doktoor. Fiches yu mën a séddoo, print walla denc, ci PDF."
						: "L'essentiel à retenir sur un sujet, en un coup d'œil : les repères, ce qu'il faut surveiller, et quand consulter. Des fiches à partager, à imprimer ou à garder pour toi, en PDF."}
				</Text>

				<View style={styles.scoreBanner}>
					<Text style={styles.scoreBannerText}>
						{wo
							? `${fichesRead.length} / ${FICHE_HIGHLIGHTS.length} fiches jàng · ${knowledgeScore} point xam-xam`
							: `${fichesRead.length} / ${FICHE_HIGHLIGHTS.length} fiches lues · ${knowledgeScore} points de connaissance`}
					</Text>
					<Text style={styles.scoreBannerHint}>
						{wo
							? "Point yi dinañu la may cëslaay ci bant bu ñuy defe (tirage au sort) : kits d'hygiène, consultations yu amul njëg, invitations, ak yeneen."
							: "Tes points te donnent des chances au tirage au sort : kits d'hygiène, consultations gratuites, invitations, etc."}
					</Text>
				</View>

				{FICHE_HIGHLIGHTS.map((fiche) => {
					const article = ARTICLES.find((item) => item.id === fiche.articleId);
					const alreadyRead = fichesRead.includes(fiche.articleId);
					const pill = wo ? fiche.pillWo || fiche.pill : fiche.pill;
					const subtitle = wo ? fiche.subtitleWo || fiche.subtitle : fiche.subtitle;
					const articleTitle = wo ? article?.titleWo || article?.title : article?.title;

					return (
						<Pressable
							key={fiche.articleId}
							style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
							onPress={() => {
								recordFicheRead(fiche.articleId);
								router.push(`/bibliotheque/${fiche.articleId}` as never);
							}}
						>
							<View style={styles.cardHeaderRow}>
								<Text style={styles.pill}>{pill}</Text>
								{alreadyRead ? (
									<View style={styles.readBadge}>
										<Feather name="check" size={11} color={colors.deepGreen} />
										<Text style={styles.readBadgeText}>{wo ? 'Jàng na' : 'Lue'}</Text>
									</View>
								) : null}
							</View>
							<Text style={styles.cardTitle}>{articleTitle ?? subtitle}</Text>
							<Text style={styles.cardSubtitle}>{subtitle}</Text>
							<View style={styles.cardFooter}>
								<View style={styles.cardCtaRow}>
									<Text style={styles.cardCta}>{wo ? 'Xool fiche bi' : 'Consulter la fiche'}</Text>
									<Feather name="arrow-right" size={16} color={colors.copper} />
								</View>
								<Pressable
									onPress={(event) => {
										event.stopPropagation();
										void handleShare(fiche.articleId, articleTitle ?? subtitle);
									}}
									disabled={sharingId === fiche.articleId}
									style={({ pressed }) => [styles.shareButton, pressed && styles.shareButtonPressed]}
									accessibilityRole="button"
									accessibilityLabel={wo ? 'Séddoo fiche bii ci PDF' : 'Partager cette fiche en PDF'}
								>
									<Feather name="share-2" size={13} color={colors.deepGreen} />
									<Text style={styles.shareButtonText}>
										{sharingId === fiche.articleId ? '...' : 'PDF'}
									</Text>
								</Pressable>
							</View>
						</Pressable>
					);
				})}

				<Text style={styles.disclaimer}>
					{wo ? 'Xibaar jàng. Waxul ne dafa wuutu benn consultation médical.' : 'Information à visée éducative. Ne remplace pas une consultation médicale.'}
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
	scoreBanner: {
		backgroundColor: colors.white,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: colors.border,
		paddingVertical: 12,
		paddingHorizontal: 16,
		marginBottom: 16,
		gap: 4,
	},
	scoreBannerText: {
		fontSize: 13,
		fontWeight: '700',
		color: colors.deepGreen,
	},
	scoreBannerHint: {
		fontSize: 12,
		lineHeight: 17,
		color: colors.mutedText,
	},
	cardHeaderRow: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
	},
	readBadge: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 4,
		backgroundColor: 'rgba(26,60,52,0.1)',
		borderRadius: 20,
		paddingHorizontal: 10,
		paddingVertical: 4,
		marginBottom: 10,
	},
	readBadgeText: {
		fontSize: 11,
		fontWeight: '700',
		color: colors.deepGreen,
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
		justifyContent: 'space-between',
	},
	cardCtaRow: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
	},
	cardCta: {
		fontSize: 13,
		fontWeight: '700',
		color: colors.copper,
	},
	shareButton: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 5,
		backgroundColor: colors.beige,
		borderRadius: 20,
		paddingHorizontal: 10,
		paddingVertical: 5,
		borderWidth: 1,
		borderColor: colors.border,
	},
	shareButtonPressed: {
		opacity: 0.8,
	},
	shareButtonText: {
		fontSize: 11,
		fontWeight: '700',
		color: colors.deepGreen,
	},
	disclaimer: {
		marginTop: 8,
		fontSize: 11,
		fontStyle: 'italic',
		color: colors.mutedText,
		textAlign: 'center',
	},
});
