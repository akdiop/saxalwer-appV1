import { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text } from 'react-native';

import BackButton from '../../components/BackButton';
import MythOrReality from '../../components/MythOrReality';
import { colors } from '../../constants/colors';
import { Fonts } from '../../constants/theme';
import { MYTHS_REALITIES } from '../../data/mythsRealities';

export default function MytheOuRealiteScreen() {
	const [index, setIndex] = useState(0);
	const card = MYTHS_REALITIES[index];

	const handleNext = () => {
		setIndex((prev) => (prev + 1 >= MYTHS_REALITIES.length ? 0 : prev + 1));
	};

	return (
		<SafeAreaView style={styles.safeArea}>
			<ScrollView contentContainerStyle={styles.content}>
				<BackButton />
				<Text style={styles.title}>Mythe ou réalité ?</Text>
				<Text style={styles.subtitle}>
					Devine avant de découvrir la réponse. Une idée reçue à la fois, pour mieux connaître ton corps.
				</Text>

				{card ? <MythOrReality card={card} index={index} total={MYTHS_REALITIES.length} onNext={handleNext} /> : null}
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
});
