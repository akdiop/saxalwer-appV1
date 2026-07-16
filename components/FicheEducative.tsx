import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import type { FicheHighlight } from '../data/ficheHighlights';
import { notify } from '../utils/confirm';
import { shareFicheAsPdf } from '../utils/ficheExport';

const SERIF = Platform.OS === 'ios' ? 'CormorantGaramond-Bold' : 'serif';

type Props = {
	fiche: FicheHighlight;
	articleTitle: string;
	language?: 'fr' | 'wo';
};

export default function FicheEducative({ fiche, articleTitle, language = 'fr' }: Props) {
	const [isSharing, setIsSharing] = useState(false);
	const wo = language === 'wo';

	const handleShare = async () => {
		if (isSharing) return;
		setIsSharing(true);
		try {
			await shareFicheAsPdf(fiche, articleTitle);
		} catch (error) {
			console.error('Failed to export fiche as PDF', error);
			notify(
				'SaxalWér',
				wo ? "Mënuma generé PDF bi léegi. Jéema ci kanam." : "Impossible de générer le PDF pour le moment. Réessaie plus tard."
			);
		} finally {
			setIsSharing(false);
		}
	};

	return (
		<View style={styles.card}>
			<View style={styles.headRow}>
				<Text style={styles.pill}>{(wo && fiche.pillWo) || fiche.pill}</Text>
				<Pressable
					onPress={() => void handleShare()}
					disabled={isSharing}
					style={({ pressed }) => [styles.shareButton, pressed && styles.shareButtonPressed]}
					accessibilityRole="button"
					accessibilityLabel={wo ? 'Séddoo fiche bii ci PDF' : 'Partager cette fiche en PDF'}
				>
					<Ionicons name="share-outline" size={16} color={colors.deepGreen} />
					<Text style={styles.shareButtonText}>{isSharing ? '...' : 'PDF'}</Text>
				</Pressable>
			</View>
			<Text style={styles.subtitle}>{(wo && fiche.subtitleWo) || fiche.subtitle}</Text>
			<Text style={styles.intro}>{(wo && fiche.introWo) || fiche.intro}</Text>

			<Text style={styles.eyebrow}>{wo ? 'Lu am solo' : "L’essentiel"}</Text>
			{fiche.points.map((point, index) => (
				<View key={index} style={styles.point}>
					<View style={styles.pointIconWrap}>
						<Ionicons name={point.icon} size={18} color={colors.copper} />
					</View>
					<Text style={styles.pointText}>{(wo && point.textWo) || point.text}</Text>
				</View>
			))}

			<View style={styles.retain}>
				<Ionicons name="sparkles-outline" size={20} color="#E8C9A6" style={styles.retainIcon} />
				<Text style={styles.retainText}>
					<Text style={styles.retainBold}>{wo ? 'Fàttalikoo. ' : 'À retenir. '}</Text>
					{(wo && fiche.retainWo) || fiche.retain}
				</Text>
			</View>

			<View style={styles.consult}>
				<View style={styles.consultHead}>
					<Ionicons name="warning-outline" size={18} color={colors.copper} />
					<Text style={styles.consultHeadText}>{wo ? 'Kañ nga war a dem ci doktoor ?' : 'Quand consulter ?'}</Text>
				</View>
				<Text style={styles.consultText}>{(wo && fiche.consultWo) || fiche.consult}</Text>
			</View>

			<Text style={styles.disclaimer}>
				{wo
					? 'Xibaar bii ngir jàng rekk la. Wuutewul benn consultation ak doktoor.'
					: 'Information à visée éducative. Ne remplace pas une consultation médicale.'}
			</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	card: {
		backgroundColor: colors.white,
		borderRadius: 24,
		borderWidth: 1,
		borderColor: colors.border,
		padding: 22,
		marginBottom: 18,
	},
	headRow: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		marginBottom: 10,
	},
	pill: {
		alignSelf: 'flex-start',
		backgroundColor: colors.copper,
		color: colors.white,
		fontSize: 11,
		fontWeight: '700',
		letterSpacing: 1,
		textTransform: 'uppercase',
		paddingHorizontal: 14,
		paddingVertical: 6,
		borderRadius: 20,
	},
	shareButton: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
		backgroundColor: colors.beige,
		borderRadius: 20,
		paddingHorizontal: 12,
		paddingVertical: 6,
		borderWidth: 1,
		borderColor: colors.border,
	},
	shareButtonPressed: {
		opacity: 0.8,
	},
	shareButtonText: {
		fontSize: 12,
		fontWeight: '700',
		color: colors.deepGreen,
	},
	subtitle: {
		fontFamily: SERIF,
		fontStyle: 'italic',
		fontSize: 16,
		color: colors.terracotta,
		marginBottom: 12,
	},
	intro: {
		fontSize: 15,
		lineHeight: 22,
		color: colors.cocoa,
		marginBottom: 16,
	},
	eyebrow: {
		fontFamily: SERIF,
		fontWeight: '700',
		fontSize: 18,
		color: colors.copper,
		marginBottom: 10,
	},
	point: {
		flexDirection: 'row',
		alignItems: 'flex-start',
		gap: 12,
		marginBottom: 10,
	},
	pointIconWrap: {
		width: 34,
		height: 34,
		borderRadius: 10,
		backgroundColor: colors.beige,
		alignItems: 'center',
		justifyContent: 'center',
	},
	pointText: {
		flex: 1,
		fontSize: 14,
		lineHeight: 20,
		color: colors.cocoa,
		paddingTop: 6,
	},
	retain: {
		flexDirection: 'row',
		gap: 12,
		alignItems: 'flex-start',
		backgroundColor: colors.deepGreen,
		borderRadius: 16,
		padding: 16,
		marginTop: 12,
		marginBottom: 12,
	},
	retainIcon: {
		marginTop: 2,
	},
	retainText: {
		flex: 1,
		fontSize: 13,
		lineHeight: 19,
		color: '#F3EEE2',
	},
	retainBold: {
		fontFamily: SERIF,
		fontWeight: '700',
		fontSize: 15,
	},
	consult: {
		backgroundColor: colors.beige,
		borderLeftWidth: 4,
		borderLeftColor: colors.copper,
		borderRadius: 12,
		padding: 14,
	},
	consultHead: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 8,
		marginBottom: 6,
	},
	consultHeadText: {
		fontWeight: '700',
		fontSize: 14,
		color: colors.copper,
	},
	consultText: {
		fontSize: 13,
		lineHeight: 19,
		color: colors.cocoa,
	},
	disclaimer: {
		marginTop: 14,
		fontSize: 11,
		fontStyle: 'italic',
		color: colors.mutedText,
	},
});
