import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const BASE = {
	deepGreen: '#0F3D2E',
	terracotta: '#C26A3D',
	cocoa: '#4A2F27',
	beige: '#F5F1E6',
};

type CycleCircleProps = {
	size?: number;
	/** 0 à 1 : fraction du cycle/de la grossesse écoulée, dessine l'anneau de progression. */
	progress: number;
	ringColor?: string;
	trackColor?: string;
	/** Petit texte au-dessus du nombre (ex. "JOUR" / "SEMAINE"). */
	eyebrow: string;
	/** Grand nombre au centre (ex. "5" ou "12"). */
	value: string;
	/** Texte sous le nombre (ex. "de ton cycle", phase en cours). */
	subtitle?: string;
	/** Pastille optionnelle (ex. "Fécondité élevée"), affichée sous le cercle. */
	badge?: string;
	badgeColor?: string;
	footerNote?: string;
	editLabel: string;
	onPressEdit: () => void;
};

/**
 * Bulle circulaire façon Flo : un anneau de progression avec le jour de
 * cycle (ou la semaine de grossesse) au centre, une pastille de fécondité
 * optionnelle et un bouton pour modifier la date de référence. Utilisée par
 * screens/tracker.tsx (cycle) et screens/grossesse.tsx (grossesse) pour
 * remplacer la carte plate "Jour X de ton cycle" / "Semaine X de grossesse"
 * par un visuel plus immédiat à lire d'un coup d'œil.
 */
export default function CycleCircle({
	size = 200,
	progress,
	ringColor = BASE.terracotta,
	trackColor = 'rgba(194,106,61,0.14)',
	eyebrow,
	value,
	subtitle,
	badge,
	badgeColor = BASE.terracotta,
	footerNote,
	editLabel,
	onPressEdit,
}: CycleCircleProps) {
	const strokeWidth = Math.round(size * 0.055);
	const radius = (size - strokeWidth) / 2;
	const circumference = 2 * Math.PI * radius;
	const clampedProgress = Math.max(0, Math.min(1, progress));
	const dashOffset = circumference * (1 - clampedProgress);

	return (
		<View style={styles.wrap}>
			<View style={{ width: size, height: size }}>
				<Svg width={size} height={size} style={StyleSheet.absoluteFill}>
					<Circle
						cx={size / 2}
						cy={size / 2}
						r={radius}
						stroke={trackColor}
						strokeWidth={strokeWidth}
						fill="none"
					/>
					<Circle
						cx={size / 2}
						cy={size / 2}
						r={radius}
						stroke={ringColor}
						strokeWidth={strokeWidth}
						strokeLinecap="round"
						strokeDasharray={circumference}
						strokeDashoffset={dashOffset}
						fill="none"
						rotation={-90}
						origin={`${size / 2}, ${size / 2}`}
					/>
				</Svg>
				<View style={styles.centerContent} pointerEvents="none">
					<Text style={styles.eyebrow}>{eyebrow}</Text>
					<Text style={styles.value}>{value}</Text>
					{subtitle ? (
						<Text style={styles.subtitle} numberOfLines={2}>
							{subtitle}
						</Text>
					) : null}
				</View>
			</View>

			{badge ? (
				<View style={[styles.badge, { backgroundColor: `${badgeColor}18`, borderColor: `${badgeColor}40` }]}>
					<Text style={[styles.badgeText, { color: badgeColor }]}>{badge}</Text>
				</View>
			) : null}

			{footerNote ? <Text style={styles.footerNote}>{footerNote}</Text> : null}

			<Pressable style={styles.editButton} onPress={onPressEdit}>
				<Feather name="edit-2" size={13} color={BASE.deepGreen} />
				<Text style={styles.editButtonText}>{editLabel}</Text>
			</Pressable>
		</View>
	);
}

const styles = StyleSheet.create({
	wrap: {
		alignItems: 'center',
		gap: 12,
		paddingVertical: 8,
	},
	centerContent: {
		...StyleSheet.absoluteFillObject,
		alignItems: 'center',
		justifyContent: 'center',
		paddingHorizontal: 16,
	},
	eyebrow: {
		fontSize: 11,
		fontWeight: '700',
		letterSpacing: 0.6,
		textTransform: 'uppercase',
		color: BASE.cocoa,
		opacity: 0.7,
	},
	value: {
		fontSize: 40,
		fontWeight: '800',
		color: BASE.deepGreen,
		lineHeight: 46,
	},
	subtitle: {
		fontSize: 12,
		color: BASE.cocoa,
		textAlign: 'center',
		marginTop: 2,
	},
	badge: {
		borderRadius: 999,
		borderWidth: 1,
		paddingHorizontal: 14,
		paddingVertical: 6,
	},
	badgeText: {
		fontSize: 12,
		fontWeight: '700',
	},
	footerNote: {
		fontSize: 13,
		color: BASE.cocoa,
		textAlign: 'center',
	},
	editButton: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
		borderRadius: 999,
		borderWidth: 1,
		borderColor: 'rgba(15,61,46,0.18)',
		paddingHorizontal: 14,
		paddingVertical: 7,
		backgroundColor: BASE.beige,
	},
	editButtonText: {
		fontSize: 12,
		fontWeight: '700',
		color: BASE.deepGreen,
	},
});
