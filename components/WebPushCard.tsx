import AsyncStorage from '@react-native-async-storage/async-storage';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { useApp } from '../context/appcontext';
import {
	disableWebPush,
	enableWebPush,
	getWebPushStatus,
	updateWebPushHour,
	type WebPushStatus,
} from '../utils/webPush';
import { SW } from './ui/SamaWer';

const HOUR_KEY = 'saxalwer_webpush_hour';
const HOURS = [7, 9, 12, 18, 20];

/** Version web : activer les rappels sur ce téléphone (Paramètres). */
export default function WebPushCard() {
	const { language } = useApp();
	const wo = language === 'wo';
	const [status, setStatus] = React.useState<WebPushStatus | null>(null);
	const [hour, setHour] = React.useState(9);
	const [busy, setBusy] = React.useState(false);
	const [error, setError] = React.useState(false);

	React.useEffect(() => {
		let active = true;
		getWebPushStatus()
			.then((value) => active && setStatus(value))
			.catch(() => active && setStatus('unsupported'));
		AsyncStorage.getItem(HOUR_KEY)
			.then((value) => {
				const parsed = Number(value);
				if (active && value !== null && Number.isInteger(parsed) && parsed >= 0 && parsed <= 23) setHour(parsed);
			})
			.catch(() => undefined);
		return () => {
			active = false;
		};
	}, []);

	const toggle = async (next: boolean) => {
		setBusy(true);
		setError(false);
		try {
			if (next) setStatus(await enableWebPush(hour));
			else {
				await disableWebPush();
				setStatus('off');
			}
		} catch {
			setError(true);
		} finally {
			setBusy(false);
		}
	};

	const chooseHour = async (value: number) => {
		setHour(value);
		AsyncStorage.setItem(HOUR_KEY, String(value)).catch(() => undefined);
		if (status === 'on') setError(!(await updateWebPushHour(value)));
	};

	if (!status) return null;

	const title = wo ? 'Fattali ci telefon bi' : 'Rappels sur ce téléphone';

	if (status === 'needs-install' || status === 'unsupported' || status === 'denied') {
		const text =
			status === 'needs-install'
				? wo
					? 'Ngir am fattali yi ci iPhone : ubbi SaxalWér ci Safari, bës « Partager » te « Sur l’écran d’accueil », te ubbi ko ci icône bi.'
					: 'Pour recevoir les rappels sur iPhone : ouvre SaxalWér dans Safari, touche « Partager » puis « Sur l’écran d’accueil », puis ouvre l’app depuis l’icône.'
				: status === 'denied'
					? wo
						? 'Xibaar yi dañu leen tëj ci réglages yu telefon bi. Ubbil leen fa ngir SaxalWér.'
						: 'Les notifications sont bloquées pour SaxalWér dans les réglages du téléphone. Autorise-les là-bas.'
					: wo
						? 'Navigateur bii mënul yónnee xibaar.'
						: 'Ce navigateur ne permet pas de recevoir des notifications.';
		return (
			<View style={styles.card}>
				<Text style={styles.title}>{title}</Text>
				<Text style={styles.text}>{text}</Text>
			</View>
		);
	}

	return (
		<View style={styles.card}>
			<View style={styles.row}>
				<View style={{ flex: 1 }}>
					<Text style={styles.title}>{title}</Text>
					<Text style={styles.text}>
						{wo ? 'Benn fattali ci bés, ci waxtu wi nga tànn.' : 'Un rappel par jour, à l’heure choisie.'}
					</Text>
				</View>
				{busy ? (
					<ActivityIndicator color={SW.green} />
				) : (
					<Switch
						value={status === 'on'}
						onValueChange={toggle}
						thumbColor="#FFFFFF"
						trackColor={{ false: 'rgba(74,47,39,0.2)', true: SW.green }}
						accessibilityLabel={title}
					/>
				)}
			</View>
			<View style={styles.hours} accessibilityRole="radiogroup">
				{HOURS.map((value) => (
					<Pressable
						key={value}
						onPress={() => chooseHour(value)}
						style={[styles.hour, hour === value && styles.hourActive]}
						accessibilityRole="radio"
						accessibilityState={{ checked: hour === value }}
					>
						<Text style={[styles.hourText, hour === value && styles.hourTextActive]}>{value} h</Text>
					</Pressable>
				))}
			</View>
			{error ? (
				<Text style={styles.error}>
					{wo ? 'Amul lënk ak serveur bi. Jéemaatal.' : 'Impossible de joindre le serveur. Réessaie.'}
				</Text>
			) : null}
			<Text style={styles.note}>
				{wo
					? 'Serveur bi dafay xam rekk adresu yónnee bu sa telefon ak waxtu wi. Bind bi dafay wàcc ci sa telefon.'
					: 'Le serveur reçoit seulement l’adresse d’envoi de ton téléphone et l’heure choisie. Le texte est préparé sur ton téléphone.'}
			</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	card: { backgroundColor: SW.softBg, borderWidth: 1, borderColor: SW.softBorder, borderRadius: 24, padding: 18, gap: 12 },
	row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
	title: { fontSize: 17, fontWeight: '700', color: SW.title },
	text: { fontSize: 15, lineHeight: 21, color: SW.softText, marginTop: 2 },
	hours: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
	hour: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 16, backgroundColor: SW.white, minHeight: 38, justifyContent: 'center' },
	hourActive: { backgroundColor: SW.green },
	hourText: { fontSize: 14, fontWeight: '600', color: SW.cocoa },
	hourTextActive: { color: SW.white, fontWeight: '700' },
	error: { fontSize: 14, color: '#9C2F1F' },
	note: { fontSize: 13, lineHeight: 19, color: SW.softText },
});
