import { Feather } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import BackButton from '../components/BackButton';
import { colors } from '../constants/colors';
import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { SCENARIOS, type ScenarioOption } from '../data/scenarios';

function pickIndex(list: typeof SCENARIOS, answered: number[]): number {
	const unexplored = list.reduce<number[]>((acc, s, i) => {
		if (!answered.includes(s.id)) acc.push(i);
		return acc;
	}, []);
	const pool = unexplored.length > 0 ? unexplored : list.map((_, i) => i);
	return pool[Math.floor(Math.random() * pool.length)];
}

export default function JeuScenariosScreen() {
	const { language, recordScenarioAnswer, scenariosAnswered, knowledgeScore } = useApp();
	const wo = language === 'wo';

	const categories = useMemo(() => {
		const seen = new Map<string, string>();
		SCENARIOS.forEach((s) => {
			if (!seen.has(s.category)) seen.set(s.category, wo ? s.categoryWo : s.category);
		});
		return Array.from(seen.entries()).map(([value, label]) => ({ value, label }));
	}, [wo]);

	const [activeCategory, setActiveCategory] = useState<string | 'all'>('all');
	const pool = useMemo(
		() => (activeCategory === 'all' ? SCENARIOS : SCENARIOS.filter((s) => s.category === activeCategory)),
		[activeCategory]
	);

	const [index, setIndex] = useState(() => pickIndex(pool, scenariosAnswered));
	const scenario = pool[index];
	const [selected, setSelected] = useState<ScenarioOption | null>(null);

	const handleSelectCategory = (value: string | 'all') => {
		const nextPool = value === 'all' ? SCENARIOS : SCENARIOS.filter((s) => s.category === value);
		setActiveCategory(value);
		setIndex(pickIndex(nextPool, scenariosAnswered));
		setSelected(null);
	};

	const handleChoose = (option: ScenarioOption) => {
		setSelected(option);
		recordScenarioAnswer(scenario.id);
	};

	const handleNext = () => {
		setIndex(pickIndex(pool, scenariosAnswered));
		setSelected(null);
	};

	const answeredInPool = pool.filter((s) => scenariosAnswered.includes(s.id)).length;

	return (
		<SafeAreaView style={styles.safeArea}>
			<ScrollView contentContainerStyle={styles.content}>
				<BackButton />
				<Text style={styles.title}>{wo ? 'Lu ngay def ?' : 'Que ferais-tu ?'}</Text>
				<Text style={styles.subtitle}>
					{wo
						? 'Amul tontu bu jub rekk : xool bu nekk ay conséquence ngir gën a waajal sa bopp.'
						: "Il n'y a pas une seule bonne réponse : découvre les conséquences de chaque choix pour mieux te préparer."}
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
							? `${answeredInPool} / ${pool.length} scénario yu seetlu · ${knowledgeScore} point xam-xam`
							: `${answeredInPool} / ${pool.length} scénarios explorés · ${knowledgeScore} points de connaissance`}
					</Text>
				</View>

				{scenario ? (
					<View style={styles.card}>
						<Text style={styles.category}>{wo ? scenario.categoryWo : scenario.category}</Text>
						<Text style={styles.situation}>{wo ? scenario.situationWo : scenario.situationFr}</Text>

						<View style={{ gap: 10 }}>
							{scenario.options.map((option) => {
								const isSelected = selected?.id === option.id;
								return (
									<Pressable
										key={option.id}
										onPress={() => handleChoose(option)}
										disabled={selected !== null}
										style={[styles.optionBtn, isSelected && styles.optionBtnSelected]}
									>
										<Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
											{wo ? option.textWo : option.textFr}
										</Text>
									</Pressable>
								);
							})}
						</View>

						{selected ? (
							<View
								style={[
									styles.outcomeBox,
									selected.tone === 'solide' ? styles.outcomeSolide : styles.outcomeNuancer,
								]}
							>
								<Feather
									name={selected.tone === 'solide' ? 'check-circle' : 'info'}
									size={18}
									color={selected.tone === 'solide' ? colors.deepGreen : colors.terracotta}
								/>
								<Text style={styles.outcomeText}>{wo ? selected.outcomeWo : selected.outcomeFr}</Text>
							</View>
						) : null}

						{selected ? (
							<Pressable style={styles.nextBtn} onPress={handleNext}>
								<Text style={styles.nextBtnText}>{wo ? 'Ci topp' : 'Scénario suivant'}</Text>
								<Feather name="arrow-right" size={16} color="#fff" />
							</Pressable>
						) : null}
					</View>
				) : null}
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
		gap: 14,
	},
	category: { fontSize: 11, fontWeight: '700', color: colors.terracotta, textTransform: 'uppercase', letterSpacing: 0.6 },
	situation: { fontSize: 17, lineHeight: 24, color: colors.deepGreen, fontWeight: '600' },
	optionBtn: {
		borderWidth: 1.5,
		borderColor: colors.border,
		borderRadius: 14,
		paddingHorizontal: 14,
		paddingVertical: 12,
		backgroundColor: colors.beige,
	},
	optionBtnSelected: { borderColor: colors.deepGreen, backgroundColor: 'rgba(15,61,46,0.06)' },
	optionText: { fontSize: 13.5, lineHeight: 19, color: colors.cocoa },
	optionTextSelected: { color: colors.deepGreen, fontWeight: '600' },
	outcomeBox: {
		flexDirection: 'row',
		gap: 10,
		alignItems: 'flex-start',
		borderRadius: 14,
		padding: 14,
	},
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
