import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../constants/colors';
import { MythOrRealityCard } from '../data/mythsRealities';


type Props = {
	card: MythOrRealityCard;
	index: number;
	total: number;
	onNext: () => void;
	onAnswer?: () => void;
	language?: 'fr' | 'wo';
};

export default function MythOrReality({ card, index, total, onNext, onAnswer, language = 'fr' }: Props) {
	const [guess, setGuess] = useState<'mythe' | 'realite' | null>(null);
	const wo = language === 'wo';

	const revealed = guess !== null;
	const isRealite = card.verdict === 'realite';
	const verdictColor = isRealite ? colors.deepGreen : colors.terracotta;
	const mytheLabel = wo ? 'Gëm-gëm bu dëggul (mythe)' : 'Mythe';
	const realiteLabel = wo ? 'Dëgg' : 'Réalité';

	return (
		<View style={styles.card}>
			<View style={styles.headRow}>
				<Text style={styles.kicker}>{wo ? 'Gëm-gëm walla dëgg' : 'Mythe ou réalité'}</Text>
				<Text style={styles.progress}>
					{index + 1} / {total}
				</Text>
			</View>

			<Text style={styles.category}>{(wo && card.categoryWo) || card.category}</Text>

			{!revealed ? (
				<>
					<Text style={styles.quote}>“</Text>
					<Text style={styles.statement}>{(wo && card.statementWo) || card.statementFr}</Text>
					<View style={styles.guessRow}>
						<Pressable
							style={({ pressed }) => [styles.guessButton, styles.guessMythe, pressed && styles.pressed]}
							onPress={() => {
								setGuess('mythe');
								onAnswer?.();
							}}
							accessibilityRole="button"
						>
							<Feather name="x" size={18} color={colors.white} />
							<Text style={styles.guessButtonText}>{mytheLabel}</Text>
						</Pressable>
						<Pressable
							style={({ pressed }) => [styles.guessButton, styles.guessRealite, pressed && styles.pressed]}
							onPress={() => {
								setGuess('realite');
								onAnswer?.();
							}}
							accessibilityRole="button"
						>
							<Feather name="check" size={18} color={colors.white} />
							<Text style={styles.guessButtonText}>{realiteLabel}</Text>
						</Pressable>
					</View>
				</>
			) : (
				<>
					<View style={[styles.stamp, { borderColor: verdictColor }]}>
						<Feather name={isRealite ? 'check' : 'x'} size={28} color={verdictColor} />
						<Text style={[styles.stampLabel, { color: verdictColor }]}>
							{isRealite ? realiteLabel : mytheLabel}
						</Text>
					</View>

					{guess !== card.verdict ? (
						<Text style={styles.guessFeedback}>
							{wo
								? `Yaa tontuwoon « ${guess === 'mythe' ? mytheLabel : realiteLabel} ».`
								: `Tu avais répondu « ${guess === 'mythe' ? 'Mythe' : 'Réalité'} ».`}
						</Text>
					) : (
						<Text style={[styles.guessFeedback, { color: colors.deepGreen }]}>
							{wo ? 'Tontu bu jub !' : 'Bonne réponse !'}
						</Text>
					)}

					<Text style={styles.statement2}>« {(wo && card.statementWo) || card.statementFr} »</Text>
					<Text style={styles.explanation}>{(wo && card.explanationWo) || card.explanationFr}</Text>

					<Pressable
						style={({ pressed }) => [styles.nextButton, pressed && styles.pressed]}
						onPress={() => {
							setGuess(null);
							onNext();
						}}
						accessibilityRole="button"
					>
						<Text style={styles.nextButtonText}>
							{index + 1 >= total ? (wo ? 'Tàmbaliwaat' : 'Recommencer') : (wo ? 'Ci kanam' : 'Suivant')}
						</Text>
						<Feather name="arrow-right" size={18} color={colors.white} />
					</Pressable>
				</>
			)}

			<Text style={styles.source}>
				{wo ? 'Xibaar ngir xamle · du wuutu xalaatu doktoor.' : 'Information éducative · ne remplace pas un avis médical.'}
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
		padding: 24,
		gap: 6,
	},
	headRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginBottom: 6,
	},
	kicker: {
		fontSize: 12,
		fontWeight: '700',
		letterSpacing: 1.6,
		textTransform: 'uppercase',
		color: colors.copper,
	},
	progress: {
		fontSize: 12,
		fontWeight: '600',
		color: colors.mutedText,
	},
	category: {
		fontSize: 12,
		fontWeight: '600',
		color: colors.deepGreen,
		marginBottom: 10,
	},
	quote: {
		fontSize: 52,
		lineHeight: 40,
		color: colors.copper,
	},
	statement: {
		fontSize: 21,
		lineHeight: 26,
		fontWeight: '700',
		color: colors.deepGreen,
		marginBottom: 22,
	},
	guessRow: {
		flexDirection: 'row',
		gap: 12,
	},
	guessButton: {
		flex: 1,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		gap: 8,
		paddingVertical: 14,
		borderRadius: 30,
	},
	guessMythe: { backgroundColor: colors.terracotta },
	guessRealite: { backgroundColor: colors.deepGreen },
	guessButtonText: {
		color: colors.white,
		fontWeight: '700',
		fontSize: 15,
	},
	stamp: {
		alignSelf: 'center',
		width: 108,
		height: 108,
		borderRadius: 54,
		borderWidth: 3,
		alignItems: 'center',
		justifyContent: 'center',
		gap: 2,
		marginBottom: 4,
	},
	stampLabel: {
		fontWeight: '700',
		fontSize: 15,
		textTransform: 'uppercase',
		letterSpacing: 0.5,
	},
	guessFeedback: {
		textAlign: 'center',
		fontSize: 13,
		color: colors.mutedText,
		marginBottom: 10,
	},
	statement2: {
		fontSize: 17,
		lineHeight: 22,
		fontWeight: '700',
		color: colors.deepGreen,
		marginBottom: 10,
	},
	explanation: {
		fontSize: 15,
		lineHeight: 22,
		color: colors.cocoa,
		marginBottom: 18,
	},
	nextButton: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		gap: 8,
		backgroundColor: colors.deepGreen,
		borderRadius: 30,
		paddingVertical: 14,
	},
	nextButtonText: {
		color: colors.white,
		fontWeight: '700',
		fontSize: 15,
	},
	pressed: { opacity: 0.85 },
	source: {
		marginTop: 14,
		fontSize: 11,
		fontStyle: 'italic',
		color: colors.mutedText,
		textAlign: 'center',
	},
});
