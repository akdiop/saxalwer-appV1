import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import BackButton from '../components/BackButton';
import { colors } from '../constants/colors';
import { Fonts } from '../constants/theme';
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
			titleWo: 'Njaaxum walla dëgg',
			descFr: 'Démêle les idées reçues, thème par thème.',
			descWo: 'Firi xalaat yu bon yi, sujet ci sujet.',
			progress: mythsAnswered.length,
			total: MYTHS_REALITIES.length,
		},
		{
			key: 'glossaire',
			route: '/jeu-glossaire',
			icon: 'book-open' as const,
			color: colors.deepGreen,
			titleFr: 'Devine le mot',
			titleWo: 'Xam baat yi',
			descFr: 'Associe chaque mot médical à sa définition simple.',
			descWo: 'Boole baat yu doktoor yi ak seen firnde bu woyof.',
			progress: glossaryGameAnswered.length,
			total: Object.keys(GLOSSARY).length,
		},
		{
			key: 'scenarios',
			route: '/jeu-scenarios',
			icon: 'users' as const,
			color: colors.copper,
			titleFr: 'Que ferais-tu ?',
			titleWo: 'Lu ngay def ?',
			descFr: 'Des situations réelles, sans jugement, pour te préparer.',
			descWo: 'Xew-xew yu dëgg, bu dul àtte, ngir waajal sa bopp.',
			progress: scenariosAnswered.length,
			total: SCENARIOS.length,
		},
		{
			key: 'reflexe',
			route: '/jeu-reflexe',
			icon: 'activity' as const,
			color: colors.gold,
			titleFr: 'Le bon réflexe',
			titleWo: 'Jëfin bu jub',
			descFr: 'Normal, à surveiller ou consulter vite : entraîne ton instinct.',
			descWo: 'Normal, xool ko walla dem gaaw : xóotal sa xalaat.',
			progress: symptomReflexAnswered.length,
			total: SYMPTOM_REFLEX_CARDS.length,
		},
	];

	return (
		<SafeAreaView style={styles.safeArea}>
			<ScrollView contentContainerStyle={styles.content}>
				<BackButton />
				<Text style={styles.title}>{wo ? 'Fell yi' : 'Jeux'}</Text>
				<Text style={styles.subtitle}>
					{wo
						? 'Jàng ci lu neex, ci sa yoon.'
						: "Apprendre en s'amusant, à ton rythme."}
				</Text>

				<Pressable style={styles.scoreBanner} onPress={() => router.push('/tirage' as never)}>
					<Feather name="award" size={18} color={colors.gold} />
					<View style={{ flex: 1 }}>
						<Text style={styles.scoreBannerText}>
							{wo ? `${knowledgeScore} point xam-xam ci lépp` : `${knowledgeScore} points de connaissance au total`}
						</Text>
						<Text style={styles.scoreBannerLink}>{wo ? 'Xool sa chance ci bant bu ñuy defe' : 'Voir mes chances au tirage au sort'}</Text>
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
	title: { fontSize: 26, fontWeight: '800', color: colors.deepGreen, marginTop: 8, fontFamily: Fonts.serif },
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
