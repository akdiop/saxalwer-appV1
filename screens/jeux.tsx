import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import ScreenHeader from '../components/ScreenHeader';
import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { GLOSSARY } from '../data/glossary';
import { MYTHS_REALITIES } from '../data/mythsRealities';
import { SCENARIOS } from '../data/scenarios';
import { SYMPTOM_REFLEX_CARDS } from '../data/symptomReflexGame';

export default function JeuxScreen() {
	const router = useRouter();
	const { language, knowledgeScore, mythsAnswered, glossaryGameAnswered, scenariosAnswered, symptomReflexAnswered } =
		useApp();
	const wo = language === 'wo';

	const games = [
		{
			key: 'mythe',
			route: '/mythe-ou-realite',
			icon: 'help-circle' as const,
			color: colors.terracotta,
			titleFr: 'Mythe ou réalité',
			titleWo: 'Gëm-gëm walla dëgg',
			descFr: 'Démêle les idées reçues, thème par thème.',
			descWo: 'Leeral waxi nit yi, mbir ak mbir.',
			progress: mythsAnswered.length,
			total: MYTHS_REALITIES.length,
		},
		{
			key: 'glossaire',
			route: '/jeu-glossaire',
			icon: 'book-open' as const,
			color: colors.deepGreen,
			titleFr: 'Devine le mot',
			titleWo: 'Feddli baat bi',
			descFr: 'Associe chaque mot médical à sa définition simple.',
			descWo: 'Boole baat bu nekk bu fajkat yi ak firi gu yomb.',
			progress: glossaryGameAnswered.length,
			total: Object.keys(GLOSSARY).length,
		},
		{
			key: 'scenarios',
			route: '/jeu-scenarios',
			icon: 'users' as const,
			color: colors.copper,
			titleFr: 'Que ferais-tu ?',
			titleWo: 'Lan ngay def ?',
			descFr: 'Des situations réelles, sans jugement, pour te préparer.',
			descWo: 'Mbir yu dëgg, te kenn du la àtte, ngir waajal sa bopp.',
			progress: scenariosAnswered.length,
			total: SCENARIOS.length,
		},
		{
			key: 'reflexe',
			route: '/jeu-reflexe',
			icon: 'activity' as const,
			color: colors.gold,
			titleFr: 'Le bon réflexe',
			titleWo: 'Jëf ju jub',
			descFr: 'Normal, à surveiller ou consulter vite : entraîne ton instinct.',
			descWo: 'Lu ni mu ware, xool ko walla seetal doktoor ci saa si : tàggatal sa xel.',
			progress: symptomReflexAnswered.length,
			total: SYMPTOM_REFLEX_CARDS.length,
		},
	];

	return (
		<SafeAreaView style={styles.safeArea}>
			<ScrollView contentContainerStyle={styles.content}>
				<ScreenHeader title={wo ? 'Fowukaay (jeux)' : 'Jeux'} />
				<Text style={styles.subtitle}>
					{wo
						? 'Jàng ci lu neex, ci sa ndànk.'
						: "Apprendre en s'amusant, à ton rythme."}
				</Text>

				<Pressable style={styles.scoreBanner} onPress={() => router.push('/tirage' as never)}>
					<Feather name="award" size={18} color={colors.gold} />
					<View style={{ flex: 1 }}>
						<Text style={styles.scoreBannerText}>
							{wo ? `${knowledgeScore} poñu xam-xam ci lépp` : `${knowledgeScore} points de connaissance au total`}
						</Text>
						<Text style={styles.scoreBannerLink}>{wo ? 'Xool say jot ci tegu bi' : 'Voir mes chances au tirage au sort'}</Text>
					</View>
					<Feather name="chevron-right" size={18} color={`${colors.cocoa}55`} />
				</Pressable>

				<View style={{ gap: 12 }}>
					{games.map((game) => (
						<Pressable key={game.key} style={styles.gameCard} onPress={() => router.push(game.route as never)}>
							<View style={[styles.iconWrap, { backgroundColor: `${game.color}18` }]}>
								<Feather name={game.icon} size={22} color={game.color} />
							</View>
							<View style={{ flex: 1 }}>
								<Text style={styles.gameTitle}>{wo ? game.titleWo : game.titleFr}</Text>
								<Text style={styles.gameDesc}>{wo ? game.descWo : game.descFr}</Text>
								<View style={styles.progressTrack}>
									<View
										style={[
											styles.progressFill,
											{ width: `${Math.min(100, Math.round((game.progress / game.total) * 100))}%`, backgroundColor: game.color },
										]}
									/>
								</View>
								<Text style={styles.progressLabel}>
									{game.progress} / {game.total}
								</Text>
							</View>
							<Feather name="chevron-right" size={18} color={`${colors.cocoa}55`} />
						</Pressable>
					))}
				</View>
			</ScrollView>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safeArea: { flex: 1, backgroundColor: colors.beige },
	content: { paddingHorizontal: 20, paddingBottom: 40, gap: 4 },
	title: { fontSize: 22, fontWeight: '800', color: colors.deepGreen, marginTop: 8 },
	subtitle: { fontSize: 14, lineHeight: 20, color: colors.mutedText, marginBottom: 14 },
	scoreBanner: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10,
		backgroundColor: colors.white,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: colors.border,
		paddingVertical: 12,
		paddingHorizontal: 16,
		marginBottom: 18,
	},
	scoreBannerText: { fontSize: 13.5, fontWeight: '700', color: colors.deepGreen },
	scoreBannerLink: { fontSize: 11.5, color: colors.terracotta, fontWeight: '600', marginTop: 2 },
	gameCard: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 14,
		backgroundColor: colors.white,
		borderRadius: 18,
		borderWidth: 1,
		borderColor: colors.border,
		padding: 16,
	},
	iconWrap: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
	gameTitle: { fontSize: 15, fontWeight: '700', color: colors.deepGreen },
	gameDesc: { fontSize: 12.5, lineHeight: 17, color: colors.mutedText, marginTop: 2, marginBottom: 8 },
	progressTrack: { height: 5, borderRadius: 3, backgroundColor: colors.border, overflow: 'hidden' },
	progressFill: { height: '100%', borderRadius: 3 },
	progressLabel: { fontSize: 11, color: colors.mutedText, marginTop: 4, fontWeight: '600' },
});
