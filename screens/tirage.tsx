import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import ScreenHeader from '../components/ScreenHeader';
import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { useSeeds } from '../context/SeedsContext';
import { supabaseConfig } from '../lib/supabase';
import { fetchMyEntries, fetchMyWins, fetchOpenDraw, type RaffleDraw, type RaffleWin } from '../utils/raffleApi';

function formatDate(iso: string, wo: boolean): string {
	const d = new Date(iso);
	return d.toLocaleDateString(wo ? 'fr-SN' : 'fr-FR', { day: 'numeric', month: 'long' });
}

export default function TirageScreen() {
	const { language } = useApp();
	const seeds = useSeeds();
	const wo = language === 'wo';

	const [loading, setLoading] = useState(true);
	const [draw, setDraw] = useState<RaffleDraw | null>(null);
	const tickets = draw ? seeds.ticketsFor(draw.id) : 0;
	const [myEntries, setMyEntries] = useState<number | null>(null);
	const [wins, setWins] = useState<RaffleWin[]>([]);
	const [syncing, setSyncing] = useState(false);

	const load = async () => {
		setLoading(true);
		const [openDraw, myWins] = await Promise.all([fetchOpenDraw(), fetchMyWins()]);
		setDraw(openDraw);
		setWins(myWins);
		if (openDraw) {
			setMyEntries(await fetchMyEntries(openDraw.id));
		}
		setLoading(false);
	};

	useEffect(() => {
		load();
	}, []);

	const handleSync = async () => {
		if (!draw) return;
		setSyncing(true);
		// Tickets obtenus en échangeant des graines (écran Mes graines).
		await seeds.syncTickets();
		setMyEntries(await fetchMyEntries(draw.id));
		setSyncing(false);
	};

	const unredeemedWin = wins.find((w) => !w.redeemedAt);

	return (
		<SafeAreaView style={styles.safeArea}>
			<ScrollView contentContainerStyle={styles.content}>
				<ScreenHeader title={wo ? 'Tegu (tirage au sort)' : 'Tirage au sort'} />
				<Text style={styles.subtitle}>
					{wo
						? 'Say poñu xam-xam dañu lay jox ay jot. Duñu laaj mukk sa telefon walla sa email : bu nga dobee, fii lay feeñ.'
						: "Tes points de connaissance te donnent des chances. On ne demande jamais ton téléphone ou ton email : si tu gagnes, tu le verras ici."}
				</Text>

				{loading ? (
					<ActivityIndicator color={colors.deepGreen} style={{ marginTop: 24 }} />
				) : !supabaseConfig.isConfigured ? (
					<View style={styles.card}>
						<Text style={styles.emptyText}>
							{wo ? 'Liggéey bii jotul léegi.' : "Cette fonctionnalité n'est pas disponible pour le moment."}
						</Text>
					</View>
				) : (
					<>
						{unredeemedWin ? (
							<View style={styles.winCard}>
								<Feather name="award" size={24} color={colors.gold} />
								<Text style={styles.winTitle}>{wo ? 'Dob nga !' : 'Tu as gagné !'}</Text>
								<Text style={styles.winCode}>{unredeemedWin.redemptionCode}</Text>
								<Text style={styles.winDesc}>
									{wo
										? 'Wone code bii ci bérab bi ñu wax ngir jël sa ndam. Sutura gu wóor : kenn du la laaj benn xibaar.'
										: 'Présente ce code au lieu indiqué pour récupérer ton lot. Confidentialité garantie : personne ne te demandera aucune information.'}
								</Text>
							</View>
						) : null}

						{draw ? (
							<View style={styles.card}>
								<Text style={styles.drawLabel}>{wo ? draw.labelWo ?? draw.labelFr : draw.labelFr}</Text>
								<Text style={styles.drawPrize}>{wo ? draw.prizeWo ?? draw.prizeFr : draw.prizeFr}</Text>
								<Text style={styles.drawMeta}>
									{wo ? 'Dina jeex ci' : 'Se termine le'} {formatDate(draw.closesAt, wo)}
								</Text>
								{draw.redemptionLocationFr ? (
									<Text style={styles.drawMeta}>
										{wo ? 'Jël ko ci' : 'Retrait à'} {wo ? draw.redemptionLocationWo ?? draw.redemptionLocationFr : draw.redemptionLocationFr}
									</Text>
								) : null}

								<View style={styles.entriesRow}>
									<Text style={styles.entriesText}>
										{wo
											? `Say jot yu ñu bind : ${myEntries ?? 0}`
											: `Tes chances enregistrées : ${myEntries ?? 0}`}
									</Text>
									<Text style={styles.entriesHint}>
										{wo
											? `Say tike : ${tickets} (weccil say doomi jiwu ci « Sama doomi jiwu »)`
											: `Tes tickets : ${tickets} (échange tes graines dans « Mes graines »)`}
									</Text>
								</View>

								<Pressable style={styles.syncBtn} onPress={handleSync} disabled={syncing}>
									{syncing ? (
										<ActivityIndicator color="#fff" size="small" />
									) : (
										<>
											<Feather name="refresh-cw" size={16} color="#fff" />
											<Text style={styles.syncBtnText}>
												{wo ? 'Yeesal sama jot' : 'Actualiser mes chances'}
											</Text>
										</>
									)}
								</Pressable>
							</View>
						) : (
							<View style={styles.card}>
								<Text style={styles.emptyText}>
									{wo
										? 'Amul benn tegu léegi. Dellusil ci kanam.'
										: "Aucun tirage en cours pour le moment. Reviens plus tard."}
								</Text>
							</View>
						)}
					</>
				)}
			</ScrollView>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safeArea: { flex: 1, backgroundColor: colors.beige },
	content: { paddingHorizontal: 20, paddingBottom: 40, gap: 4 },
	title: { fontSize: 22, fontWeight: '800', color: colors.deepGreen, marginTop: 8 },
	subtitle: { fontSize: 14, lineHeight: 20, color: colors.mutedText, marginBottom: 16 },
	card: {
		backgroundColor: colors.white,
		borderRadius: 20,
		borderWidth: 1,
		borderColor: colors.border,
		padding: 20,
		gap: 10,
	},
	emptyText: { fontSize: 14, lineHeight: 20, color: colors.mutedText, textAlign: 'center' },
	winCard: {
		backgroundColor: 'rgba(212,175,55,0.12)',
		borderRadius: 20,
		borderWidth: 1.5,
		borderColor: colors.gold,
		padding: 20,
		alignItems: 'center',
		gap: 8,
		marginBottom: 16,
	},
	winTitle: { fontSize: 16, fontWeight: '800', color: colors.deepGreen },
	winCode: { fontSize: 22, fontWeight: '800', color: colors.cocoa, letterSpacing: 2, fontVariant: ['tabular-nums'] },
	winDesc: { fontSize: 13, lineHeight: 19, color: colors.cocoa, textAlign: 'center' },
	drawLabel: { fontSize: 11, fontWeight: '700', color: colors.terracotta, textTransform: 'uppercase', letterSpacing: 0.6 },
	drawPrize: { fontSize: 17, fontWeight: '700', color: colors.deepGreen },
	drawMeta: { fontSize: 12.5, color: colors.mutedText },
	entriesRow: { marginTop: 6, gap: 2 },
	entriesText: { fontSize: 14, fontWeight: '700', color: colors.deepGreen },
	entriesHint: { fontSize: 12, color: colors.mutedText },
	syncBtn: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		gap: 8,
		backgroundColor: colors.deepGreen,
		borderRadius: 14,
		paddingVertical: 13,
		marginTop: 6,
	},
	syncBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
