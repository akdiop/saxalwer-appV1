import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import BackButton from '../components/BackButton';
import MythOrReality from '../components/MythOrReality';
import { colors } from '../constants/colors';
import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { MYTHS_REALITIES } from '../data/mythsRealities';
import { NEXT_ROUND_SIZE, newlyUnlocked, roundState } from '../utils/mythRounds';

const DECK = [...MYTHS_REALITIES].sort((a, b) => a.id - b.id);
const DECK_IDS = DECK.map((m) => m.id);

export default function MytheOuRealiteScreen() {
	const router = useRouter();
	const { recordMythAnswer, mythsAnswered, knowledgeScore, language } = useApp();
	const wo = language === 'wo';
	const rounds = roundState(DECK_IDS, mythsAnswered);
	const unlockedCards = useMemo(() => DECK.slice(0, rounds.unlocked), [rounds.unlocked]);
	const [unlockMessage, setUnlockMessage] = useState<number | null>(null);

	// Catégories dérivées des cartes déjà ouvertes : chaque carte porte sa
	// propre catégorie (bilingue).
	const categories = useMemo(() => {
		const seen = new Map<string, string>();
		unlockedCards.forEach((m) => {
			if (!seen.has(m.category)) {
				seen.set(m.category, (wo && m.categoryWo) || m.category);
			}
		});
		return Array.from(seen.entries()).map(([value, label]) => ({ value, label }));
	}, [wo, unlockedCards]);

	const [activeCategory, setActiveCategory] = useState<string | 'all'>('all');

	const pool = useMemo(
		() => (activeCategory === 'all' ? unlockedCards : unlockedCards.filter((m) => m.category === activeCategory)),
		[activeCategory, unlockedCards]
	);

	// Sans ça, l'écran rouvre toujours sur la carte n°1 : on tire au hasard
	// une carte pas encore explorée (pour privilégier la découverte), ou une
	// carte au hasard dans tout le lot une fois qu'il est entièrement exploré.
	const pickIndex = (list: typeof MYTHS_REALITIES) => {
		const unexploredIndexes = list.reduce<number[]>((acc, m, i) => {
			if (!mythsAnswered.includes(m.id)) acc.push(i);
			return acc;
		}, []);
		const indexPool = unexploredIndexes.length > 0 ? unexploredIndexes : list.map((_, i) => i);
		return indexPool[Math.floor(Math.random() * indexPool.length)];
	};

	const [index, setIndex] = useState(() => pickIndex(pool));
	const card = pool[index];

	const handleSelectCategory = (value: string | 'all') => {
		const nextPool = value === 'all' ? unlockedCards : unlockedCards.filter((m) => m.category === value);
		setActiveCategory(value);
		setIndex(pickIndex(nextPool));
	};

	// Carte suivante : une carte pas encore explorée en priorité (dont les
	// nouvelles cartes débloquées), sinon la suivante dans l'ordre.
	const handleNext = () => {
		setUnlockMessage(null);
		const others = pool.reduce<number[]>((acc, m, i) => {
			if (i !== index && !mythsAnswered.includes(m.id)) acc.push(i);
			return acc;
		}, []);
		if (others.length > 0) setIndex(others[Math.floor(Math.random() * others.length)]);
		else setIndex((prev) => (prev + 1 >= pool.length ? 0 : prev + 1));
	};

	const handleAnswer = (id: number) => {
		if (!mythsAnswered.includes(id)) {
			const added = newlyUnlocked(DECK_IDS, mythsAnswered, [...mythsAnswered, id]);
			if (added > 0) setUnlockMessage(added);
		}
		recordMythAnswer(id);
	};

	const remainingInRound = rounds.unlocked - rounds.answeredInRound;
	const locked = DECK.length - rounds.unlocked;

	const answeredInPool = pool.filter((m) => mythsAnswered.includes(m.id)).length;

	return (
		<SafeAreaView style={styles.safeArea}>
			<ScrollView contentContainerStyle={styles.content}>
				<BackButton />
				<Text style={styles.title}>{wo ? 'Njaaxum walla dëgg ?' : 'Mythe ou réalité ?'}</Text>
				<Text style={styles.subtitle}>
					{wo
						? 'Xalaatal balaa nga xam tontu bi. Benn xalaat bu bon ci yoon, ngir gën a xam sa yaram.'
						: 'Devine avant de découvrir la réponse. Une idée reçue à la fois, pour mieux connaître ton corps.'}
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

				<View style={styles.roundBanner}>
					<Text style={styles.roundTitle}>
						{rounds.allDone
							? wo
								? `Seetlu nga ${DECK.length} xalaat yépp. Bravo !`
								: `Tu as exploré les ${DECK.length} idées. Bravo !`
							: wo
								? `Tour ${rounds.round} · ${rounds.answeredInRound} / ${rounds.unlocked}`
								: `Tour ${rounds.round} · ${rounds.answeredInRound} / ${rounds.unlocked} idées explorées`}
					</Text>
					<View style={styles.roundBar}>
						<View style={[styles.roundBarFill, { width: `${Math.round((rounds.answeredInRound / Math.max(1, rounds.unlocked)) * 100)}%` }]} />
					</View>
					{!rounds.allDone && locked > 0 ? (
						<Text style={styles.roundHint}>
							{wo
								? `Tontu ${remainingInRound} yi des ngir ubbi ${Math.min(NEXT_ROUND_SIZE, locked)} yu bees.`
								: `Réponds aux ${remainingInRound} restante${remainingInRound > 1 ? 's' : ''} pour débloquer ${Math.min(NEXT_ROUND_SIZE, locked)} nouvelles idées.`}
						</Text>
					) : null}
					{unlockMessage ? (
						<Text style={styles.unlockText}>
							{wo
								? `${unlockMessage} xalaat yu bees ubbiku nañu ! Bësal « Suivant ».`
								: `${unlockMessage} nouvelles idées débloquées ! Appuie sur « Suivant ».`}
						</Text>
					) : null}
				</View>

				<View style={styles.scoreBanner}>
					<Text style={styles.scoreBannerText}>
						{wo
							? `${answeredInPool} / ${pool.length} xalaat yu seetlu · ${knowledgeScore} point xam-xam`
							: `${answeredInPool} / ${pool.length} idées explorées · ${knowledgeScore} points de connaissance`}
					</Text>
					<Text style={styles.scoreBannerHint}>
						{wo
							? "Point yi dinañu la may cëslaay ci bant bu ñuy defe (tirage au sort) : kits d'hygiène, consultations yu amul njëg, invitations, ak yeneen."
							: "Tes points te donnent des chances au tirage au sort : kits d'hygiène, consultations gratuites, invitations, etc."}
					</Text>
					<Pressable onPress={() => router.push('/tirage' as never)}>
						<Text style={styles.scoreBannerCta}>{wo ? 'Xool sa chance yi →' : 'Voir mes chances →'}</Text>
					</Pressable>
				</View>

				{card ? (
					<MythOrReality
						card={card}
						index={index}
						total={pool.length}
						onNext={handleNext}
						onAnswer={() => handleAnswer(card.id)}
						language={language}
					/>
				) : null}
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
		fontFamily: Fonts.serif,
	},
	subtitle: {
		fontSize: 14,
		lineHeight: 20,
		color: colors.mutedText,
		marginBottom: 14,
	},
	chipsScroll: {
		marginBottom: 14,
	},
	chipsRow: {
		gap: 8,
		paddingRight: 8,
	},
	chip: {
		paddingHorizontal: 14,
		paddingVertical: 8,
		borderRadius: 999,
		borderWidth: 1,
		borderColor: colors.border,
		backgroundColor: colors.white,
	},
	chipActive: {
		backgroundColor: colors.deepGreen,
		borderColor: colors.deepGreen,
	},
	chipText: {
		fontSize: 12.5,
		fontWeight: '600',
		color: colors.deepGreen,
	},
	chipTextActive: {
		color: '#fff',
	},
	roundBanner: {
		backgroundColor: colors.deepGreen,
		borderRadius: 16,
		paddingVertical: 12,
		paddingHorizontal: 16,
		marginBottom: 10,
		gap: 8,
	},
	roundTitle: {
		color: colors.beige,
		fontSize: 15,
		fontWeight: '700',
	},
	roundBar: {
		height: 8,
		borderRadius: 999,
		backgroundColor: 'rgba(245,241,230,0.25)',
		overflow: 'hidden',
	},
	roundBarFill: {
		height: '100%',
		borderRadius: 999,
		backgroundColor: colors.gold,
	},
	roundHint: {
		color: colors.beige,
		opacity: 0.85,
		fontSize: 12,
		lineHeight: 17,
	},
	unlockText: {
		color: colors.gold,
		fontSize: 13,
		fontWeight: '700',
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
	scoreBannerCta: {
		fontSize: 12,
		fontWeight: '700',
		color: colors.terracotta,
		marginTop: 6,
	},
});
