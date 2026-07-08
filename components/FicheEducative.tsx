import { Ionicons } from '@expo/vector-icons';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import type { FicheHighlight } from '../data/ficheHighlights';

const SERIF = Platform.OS === 'ios' ? 'CormorantGaramond-Bold' : 'serif';

type Props = {
	fiche: FicheHighlight;
};

export default function FicheEducative({ fiche }: Props) {
	return (
		<View style={styles.card}>
			<Text style={styles.pill}>{fiche.pill}</Text>
			<Text style={styles.subtitle}>{fiche.subtitle}</Text>
			<Text style={styles.intro}>{fiche.intro}</Text>

			<Text style={styles.eyebrow}>L&rsquo;essentiel</Text>
			{fiche.points.map((point, index) => (
				<View key={index} style={styles.point}>
					<View style={styles.pointIconWrap}>
						<Ionicons name={point.icon} size={18} color={colors.copper} />
					</View>
					<Text style={styles.pointText}>{point.text}</Text>
				</View>
			))}

			<View style={styles.retain}>
				<Ionicons name="sparkles-outline" size={20} color="#E8C9A6" style={styles.retainIcon} />
				<Text style={styles.retainText}>
					<Text style={styles.retainBold}>À retenir. </Text>
					{fiche.retain}
				</Text>
			</View>

			<View style={styles.consult}>
				<View style={styles.consultHead}>
					<Ionicons name="warning-outline" size={18} color={colors.copper} />
					<Text style={styles.consultHeadText}>Quand consulter ?</Text>
				</View>
				<Text style={styles.consultText}>{fiche.consult}</Text>
			</View>

			<Text style={styles.disclaimer}>Information à visée éducative. Ne remplace pas une consultation médicale.</Text>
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
		marginBottom: 10,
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
