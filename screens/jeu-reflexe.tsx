import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import BackButton from '../components/BackButton';
import { colors } from '../constants/colors';
import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { SYMPTOM_REFLEX_CARDS, type ReflexLevel } from '../data/symptomReflexGame';

const LEVELS: { value: ReflexLevel; labelFr: string; labelWo: string; icon: React.ComponentProps<typeof Feather>['name'] }[] = [
	{ value: 'normal', labelFr: "C'est normal", labelWo: 'Normal la', icon: 'check' },
	{ value: 'surveiller', labelFr: 'À surveiller', labelWo: 'Xool ko', icon: 'eye' },
	{ value: 'urgent', labelFr: 'Consulter vite', labelWo: 'Dem gaaw', icon: 'alert-triangle' },
];

function pickIndex(answered: number[]): number {
	const unexplored = SYMPTOM_REFLEX_CARDS.reduce<number[]>((acc, c, i) => {
		if (!answered.includes(c.id)) acc.push(i);
		return acc;
	}, []);
	const pool = unexplored.length > 0 ? unexplored : SYMPTOM_REFLEX_CARDS.map((_, i) => i);
	return pool[Math.floor(Math.random() * pool.length)];
}

export default function JeuReflexeScreen() {
	const { language, recordSymptomReflexAnswer, symptomReflexAnswered, knowledgeScore } = useApp();
	const wo = language === 'wo';

	const [index, setIndex] = useState(() => pickIndex(symptomReflexAnswered));
	const [selected, setSelected] = useState<ReflexLevel | null>(null);
	const card = SYMPTOM_REFLEX_CARDS[index];
	const revealed = selected !== null;
	const isCorrect = selected === card.correct;

	const handleSelect = (level: ReflexLevel) => {
		if (revealed) return;
		setSelected(level);
		if (level === card.correct) {
			recordSymptomReflexAnswer(card.id);
		}
	};

	const handleNext = () => {
		setIndex(pickIndex(symptomReflexAnswered));
		setSelected(null);
	};

	return (
		<SafeAreaView style={styles.safeArea}>
			<ScrollView contentContainerStyle={styles.content}>
				<BackButton />
				<Text style={styles.title}>{wo ? 'Jëfin bu jub' : 'Le bon réflexe'}</Text>
				<Text style={styles.subtitle}>
					{wo
						? 'Xool xewël bi, tànnal jëfin bi la gëna jub.'
						: 'Lis la situation, choisis le réflexe qui te semble le plus juste.'}
				</Text>

				<View style={styles.scoreBanner}>
					<Text style={styles.scoreBannerText}>
						{wo
							? `${symptomReflexAnswered.length} / ${SYMPTOM_REFLEX_CARDS.length} jëfin yu jub · ${knowledgeScore} point xam-xam`
							: `${symptomReflexAnswered.length} / ${SYMPTOM_REFLEX_CARDS.length} bons réflexes · ${knowledgeScore} points de connaissance`}
					</Text>
				</View>

				<View style={styles.card}>
					<Text style={styles.situation}>{wo ? card.situationWo : card.situationFr}</Text>

					<View style={{ gap: 10 }}>
						{LEVELS.map((level) => {
							const isThisSelected = selected === level.value;
							const isThisCorrect = level.value === card.correct;
							return (
								<Pressable
									key={level.value}
									onPress={() => handleSelect(level.value)}
									disabled={revealed}
									style={[
										styles.levelBtn,
										revealed && isThisCorrect && styles.levelCorrect,
										revealed && isThisSelected && !isThisCorrect && styles.levelWrong,
									]}
								>
									<Feather
										name={level.icon}
										size={16}
										color={
											revealed && isThisCorrect
												? colors.deepGreen
												: revealed && isThisSelected
													? '#B23A2E'
													: colors.cocoa
										}
									/>
									<Text
										style={[
											styles.levelText,
											revealed && isThisCorrect && styles.levelTextCorrect,
											revealed && isThisSelected && !isThisCorrect && styles.levelTextWrong,
										]}
									>
										{wo ? level.labelWo : level.labelFr}
									</Text>
								</Pressable>
							);
						})}
					</View>

					{revealed ? (
						<View style={[styles.outcomeBox, isCorrect ? styles.outcomeSolide : styles.outcomeNuancer]}>
							<Feather
								name={isCorrect ? 'check-circle' : 'info'}
								size={18}
								color={isCorrect ? colors.deepGreen : colors.terracotta}
							/>
							<Text style={styles.outcomeText}>{wo ? card.explanationWo : card.explanationFr}</Text>
						</View>
					) : null}

					{revealed ? (
						<Pressable style={styles.nextBtn} onPress={handleNext}>
							<Text style={styles.nextBtnText}>{wo ? 'Ci topp' : 'Situation suivante'}</Text>
							<Feather name="arrow-right" size={16} color="#fff" />
						</Pressable>
					) : null}
				</View>
			</ScrollView>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safeArea: { flex: 1, backgroundColor: colors.beige },
	content: { paddingHorizontal: 20, paddingBottom: 40, gap: 4 },
	title: { fontSize: 26, fontWeight: '800', color: colors.deepGreen, marginTop: 8, fontFamily: Fonts.serif },
	subtitle: { fontSize: 14, lineHeight: 20, color: colors.mutedText, marginBottom: 14 },
	scoreBanner: {
		backgroundColor: colors.white,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: colors.border,
		paddingVertical: 12,
		paddingHorizontal: 16,
		marginBottom: 16,
	},
	scoreBannerText: { fontSize: 13, fontWeight: '700', color: colors.deepGreen },
	card: {
		backgroundColor: colors.white,
		borderRadius: 20,
		borderWidth: 1,
		borderColor: colors.border,
		padding: 20,
		gap: 16,
	},
	situation: { fontSize: 17, lineHeight: 24, color: colors.deepGreen, fontWeight: '600' },
	levelBtn: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10,
		borderWidth: 1.5,
		borderColor: colors.border,
		borderRadius: 14,
		paddingHorizontal: 14,
		paddingVertical: 12,
		backgroundColor: colors.beige,
	},
	levelCorrect: { borderColor: colors.deepGreen, backgroundColor: 'rgba(15,61,46,0.08)' },
	levelWrong: { borderColor: '#B23A2E', backgroundColor: 'rgba(178,58,46,0.08)' },
	levelText: { fontSize: 14, fontWeight: '600', color: colors.cocoa },
	levelTextCorrect: { color: colors.deepGreen },
	levelTextWrong: { color: '#B23A2E' },
	outcomeBox: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', borderRadius: 14, padding: 14 },
	outcomeSolide: { backgroundColor: 'rgba(15,61,46,0.06)' },
	outcomeNuancer: { backgroundColor: 'rgba(166,93,64,0.08)' },
	outcomeText: { flex: 1, fontSize: 13.5, lineHeight: 20, color: colors.cocoa },
	nextBtn: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		gap: 8,
		backgroundColor: colors.deepGreen,
		borderRadius: 14,
		paddingVertical: 13,
	},
	nextBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
