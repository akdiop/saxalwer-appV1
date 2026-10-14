import { Feather } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import BackButton from '../components/BackButton';
import { colors } from '../constants/colors';
import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { GLOSSARY, GLOSSARY_CATEGORIES } from '../data/glossary';

const ALL_TERMS = Object.keys(GLOSSARY);

function shuffled<T>(items: T[]): T[] {
	const copy = [...items];
	for (let i = copy.length - 1; i > 0; i -= 1) {
		const j = Math.floor(Math.random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

function pickTerm(pool: string[], answered: string[]): string {
	const unexplored = pool.filter((t) => !answered.includes(t));
	const from = unexplored.length > 0 ? unexplored : pool;
	return from[Math.floor(Math.random() * from.length)];
}

function buildOptions(term: string, wo: boolean): string[] {
	const correct = wo ? GLOSSARY[term].wo : GLOSSARY[term].fr;
	const distractorPool = ALL_TERMS.filter((t) => t !== term);
	const distractors = shuffled(distractorPool)
		.slice(0, 3)
		.map((t) => (wo ? GLOSSARY[t].wo : GLOSSARY[t].fr));
	return shuffled([correct, ...distractors]);
}

export default function JeuGlossaireScreen() {
	const { language, recordGlossaryGameAnswer, glossaryGameAnswered, knowledgeScore } = useApp();
	const wo = language === 'wo';

	const categories = useMemo(
		() =>
			Object.entries(GLOSSARY_CATEGORIES).map(([value, label]) => ({
				value,
				label: wo ? label.wo : label.fr,
			})),
		[wo]
	);

	const [activeCategory, setActiveCategory] = useState<string | 'all'>('all');
	const pool = useMemo(
		() => (activeCategory === 'all' ? ALL_TERMS : ALL_TERMS.filter((t) => GLOSSARY[t].category === activeCategory)),
		[activeCategory]
	);

	const [term, setTerm] = useState(() => pickTerm(pool, []));
	const [options, setOptions] = useState(() => buildOptions(term, wo));
	const [selected, setSelected] = useState<string | null>(null);

	const correctAnswer = wo ? GLOSSARY[term].wo : GLOSSARY[term].fr;
	const revealed = selected !== null;
	const isCorrect = selected === correctAnswer;

	const nextQuestion = (fromPool: string[]) => {
		const nextTerm = pickTerm(fromPool, glossaryGameAnswered);
		setTerm(nextTerm);
		setOptions(buildOptions(nextTerm, wo));
		setSelected(null);
	};

	const handleSelectCategory = (value: string | 'all') => {
		const nextPool = value === 'all' ? ALL_TERMS : ALL_TERMS.filter((t) => GLOSSARY[t].category === value);
		setActiveCategory(value);
		nextQuestion(nextPool);
	};

	const handleAnswer = (option: string) => {
		if (revealed) return;
		setSelected(option);
		if (option === correctAnswer) {
			recordGlossaryGameAnswer(term);
		}
	};

	const answeredInPool = pool.filter((t) => glossaryGameAnswered.includes(t)).length;

	return (
		<SafeAreaView style={styles.safeArea}>
			<ScrollView contentContainerStyle={styles.content}>
				<BackButton />
				<Text style={styles.title}>{wo ? 'Xam baat yi' : 'Devine le mot'}</Text>
				<Text style={styles.subtitle}>
					{wo
						? 'Tànnal firnde bu jubal ak baat bi ñu joxe.'
						: 'Choisis la bonne définition parmi les propositions.'}
				</Text>

				<ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll} contentContainerStyle={styles.chipsRow}>
					<Pressable
						onPress={() => handleSelectCategory('all')}
						style={[styles.chip, activeCategory === 'all' && styles.chipActive]}
					>
						<Text style={[styles.chipText, activeCategory === 'all' && styles.chipTextActive]}>
							{wo ? 'Lépp' : 'Tous les thèmes'}
						</Text>
					</Pressable>
					{categories.map((cat) => (
						<Pressable
							key={cat.value}
							onPress={() => handleSelectCategory(cat.value)}
							style={[styles.chip, activeCategory === cat.value && styles.chipActive]}
						>
							<Text style={[styles.chipText, activeCategory === cat.value && styles.chipTextActive]}>{cat.label}</Text>
						</Pressable>
					))}
				</ScrollView>

				<View style={styles.scoreBanner}>
					<Text style={styles.scoreBannerText}>
						{wo
							? `${answeredInPool} / ${pool.length} baat yu xam · ${knowledgeScore} point xam-xam`
							: `${answeredInPool} / ${pool.length} mots maîtrisés · ${knowledgeScore} points de connaissance`}
					</Text>
				</View>

				<View style={styles.card}>
					<Text style={styles.termLabel}>{wo ? 'Baat bi' : 'Le mot'}</Text>
					<Text style={styles.term}>{term}</Text>

					<View style={{ gap: 10 }}>
						{options.map((option) => {
							const isThisCorrect = option === correctAnswer;
							const isThisSelected = option === selected;
							return (
								<Pressable
									key={option}
									onPress={() => handleAnswer(option)}
									disabled={revealed}
									style={[
										styles.optionBtn,
										revealed && isThisCorrect && styles.optionCorrect,
										revealed && isThisSelected && !isThisCorrect && styles.optionWrong,
									]}
								>
									<Text
										style={[
											styles.optionText,
											revealed && isThisCorrect && styles.optionTextCorrect,
											revealed && isThisSelected && !isThisCorrect && styles.optionTextWrong,
										]}
									>
										{option}
									</Text>
									{revealed && isThisCorrect ? <Feather name="check-circle" size={18} color={colors.deepGreen} /> : null}
									{revealed && isThisSelected && !isThisCorrect ? (
										<Feather name="x-circle" size={18} color="#B23A2E" />
									) : null}
								</Pressable>
							);
						})}
					</View>

					{revealed ? (
						<View style={styles.feedbackRow}>
							<Text style={styles.feedbackText}>
								{isCorrect
									? wo
										? 'Baax na ! Xam nga baat bi.'
										: 'Bien joué, tu connais ce mot.'
									: wo
										? 'Amul solo : firnde bu jub feeñ na ci kaw.'
										: "Pas grave : la bonne définition est surlignée ci-dessus."}
							</Text>
							<Pressable style={styles.nextBtn} onPress={() => nextQuestion(pool)}>
								<Text style={styles.nextBtnText}>{wo ? 'Ci topp' : 'Suivant'}</Text>
								<Feather name="arrow-right" size={16} color="#fff" />
							</Pressable>
						</View>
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
	chipsScroll: { marginBottom: 14 },
	chipsRow: { gap: 8, paddingRight: 8 },
	chip: {
		paddingHorizontal: 14,
		paddingVertical: 8,
		borderRadius: 999,
		borderWidth: 1,
		borderColor: colors.border,
		backgroundColor: colors.white,
	},
	chipActive: { backgroundColor: colors.deepGreen, borderColor: colors.deepGreen },
	chipText: { fontSize: 12.5, fontWeight: '600', color: colors.deepGreen },
	chipTextActive: { color: '#fff' },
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
	termLabel: { fontSize: 11, fontWeight: '700', color: colors.mutedText, textTransform: 'uppercase', letterSpacing: 0.6 },
	term: { fontSize: 26, fontWeight: '800', color: colors.deepGreen, fontFamily: Fonts.serif, marginTop: -6 },
	optionBtn: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: 10,
		borderWidth: 1.5,
		borderColor: colors.border,
		borderRadius: 14,
		paddingHorizontal: 14,
		paddingVertical: 12,
		backgroundColor: colors.beige,
	},
	optionCorrect: { borderColor: colors.deepGreen, backgroundColor: 'rgba(15,61,46,0.08)' },
	optionWrong: { borderColor: '#B23A2E', backgroundColor: 'rgba(178,58,46,0.08)' },
	optionText: { flex: 1, fontSize: 13.5, lineHeight: 19, color: colors.cocoa },
	optionTextCorrect: { color: colors.deepGreen, fontWeight: '600' },
	optionTextWrong: { color: '#B23A2E' },
	feedbackRow: { gap: 10 },
	feedbackText: { fontSize: 13, lineHeight: 19, color: colors.mutedText },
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
