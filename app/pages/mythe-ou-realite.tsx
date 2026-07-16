import { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import BackButton from '../../components/BackButton';
import MythOrReality from '../../components/MythOrReality';
import { colors } from '../../constants/colors';
import { Fonts } from '../../constants/theme';
import { useApp } from '../../context/appcontext';
import { MYTHS_REALITIES } from '../../data/mythsRealities';

export default function MytheOuRealiteScreen() {
	const { recordMythAnswer, mythsAnswered, knowledgeScore, language } = useApp();

	// Sans ça, l'écran rouvre toujours sur la carte n°1 : on tire au hasard
	// une carte pas encore explorée (pour privilégier la découverte), ou une
	// carte au hasard dans tout le lot une fois qu'il est entièrement exploré.
	const [index, setIndex] = useState(() => {
		const unexploredIndexes = MYTHS_REALITIES.reduce<number[]>((acc, m, i) => {
			if (!mythsAnswered.includes(m.id)) acc.push(i);
			return acc;
		}, []);
		const pool = unexploredIndexes.length > 0 ? unexploredIndexes : MYTHS_REALITIES.map((_, i) => i);
		return pool[Math.floor(Math.random() * pool.length)];
	});
	const wo = language === 'wo';
	const card = MYTHS_REALITIES[index];

	const handleNext = () => {
		setIndex((prev) => (prev + 1 >= MYTHS_REALITIES.length ? 0 : prev + 1));
	};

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

				<View style={styles.scoreBanner}>
					<Text style={styles.scoreBannerText}>
						{wo
							? `${mythsAnswered.length} / ${MYTHS_REALITIES.length} xalaat yu seetlu · ${knowledgeScore} point xam-xam`
							: `${mythsAnswered.length} / ${MYTHS_REALITIES.length} idées explorées · ${knowledgeScore} points de connaissance`}
					</Text>
					<Text style={styles.scoreBannerHint}>
						{wo
							? "Point yi dinañu la may cëslaay ci bant bu ñuy defe (tirage au sort) : kits d'hygiène, consultations yu amul njëg, invitations, ak yeneen."
							: "Tes points te donnent des chances au tirage au sort : kits d'hygiène, consultations gratuites, invitations, etc."}
					</Text>
				</View>

				{card ? (
					<MythOrReality
						card={card}
						index={index}
						total={MYTHS_REALITIES.length}
						onNext={handleNext}
						onAnswer={() => recordMythAnswer(card.id)}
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
});
