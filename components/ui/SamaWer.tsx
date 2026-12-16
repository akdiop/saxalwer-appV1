import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

// Briques de la direction artistique SamaWér (validée sur le canvas DA) :
// titres vert profond, encadré terracotta doux, cartes blanches, phrase
// d'accueil en gris chaud.
export const SW = {
  bg: '#F5F1E6',
  title: '#0F3D2E',
  green: '#1A3C34',
  // Grand encadré : vert profond, texte clair (modèle « Mythe ou réalité »).
  heroBg: '#1A3C34',
  heroBorder: '#1A3C34',
  heroText: 'rgba(245,241,230,0.82)',
  heroTitle: '#F5F1E6',
  heroButtonBg: '#F5F1E6',
  heroTrack: 'rgba(245,241,230,0.22)',
  // Encadré doux (alertes « quand consulter », réglages) : terracotta clair.
  softBg: '#F3DCCB',
  softBorder: '#E6C2AA',
  softText: '#5C3A2C',
  intro: '#7D6A60',
  copper: '#B5622A',
  iconBg: '#F1E4D6',
  iconWarmBg: '#FBEEE4',
  chipBg: '#EDE3D2',
  cocoa: '#4A2F27',
  white: '#FFFFFF',
  track: 'rgba(74,47,39,0.15)',
};

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

export function SwIntro({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.intro, style]}>{children}</Text>;
}

export function SwSectionTitle({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return (
    <Text style={[styles.section, style]} accessibilityRole="header">
      {children}
    </Text>
  );
}

type HeroProps = {
  label?: string;
  title: string;
  text?: string;
  titleSize?: number;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Carte vedette terracotta clair. */
export function SwHero({ label, title, text, titleSize = 22, children, style }: HeroProps) {
  return (
    <View style={[styles.hero, style]}>
      {label ? <Text style={styles.heroLabel}>{label}</Text> : null}
      <Text style={[styles.heroTitle, { fontSize: titleSize, lineHeight: titleSize + 5 }]}>{title}</Text>
      {text ? <Text style={styles.heroText}>{text}</Text> : null}
      {children}
    </View>
  );
}

export function SwProgress({ value, accessibilityLabel }: { value: number; accessibilityLabel?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}
    >
      <View style={[styles.fill, { width: `${pct}%` }]} />
    </View>
  );
}

export function SwButton({ label, onPress, style }: { label: string; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, style]}
      accessibilityRole="button"
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function SwIcon({ name, warm = false }: { name: IconName; warm?: boolean }) {
  return (
    // Icône décorative : le titre voisin porte le sens, on la masque au lecteur d'écran.
    <View
      style={[styles.icon, { backgroundColor: warm ? SW.iconWarmBg : SW.iconBg }]}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <MaterialCommunityIcons name={name} size={22} color={warm ? SW.copper : SW.cocoa} />
    </View>
  );
}

type CardProps = {
  title: string;
  text?: string;
  eyebrow?: string;
  icon?: IconName;
  warm?: boolean;
  onPress?: () => void;
  right?: React.ReactNode;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

/** Carte blanche : icône ronde, titre vert profond, texte d'appui. */
export function SwCard({ title, text, eyebrow, icon, warm, onPress, right, accessibilityLabel, style, children }: CardProps) {
  const body = (
    <>
      <View style={styles.cardRow}>
        {icon ? <SwIcon name={icon} warm={warm} /> : null}
        <View style={styles.cardText}>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          <Text style={styles.cardTitle}>{title}</Text>
          {text ? <Text style={styles.cardDesc}>{text}</Text> : null}
        </View>
        {right !== undefined ? right : onPress ? <MaterialCommunityIcons name="chevron-right" size={22} color={SW.intro} /> : null}
      </View>
      {children}
    </>
  );
  if (!onPress) return <View style={[styles.card, style]}>{body}</View>;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      {body}
    </Pressable>
  );
}

type ChipProps = { label: string; active?: boolean; onPress?: () => void; small?: boolean };

export function SwChip({ label, active, onPress, small }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        small ? styles.chipSmall : styles.chip,
        active ? styles.chipActive : small ? styles.chipOutline : styles.chipIdle,
        pressed && styles.pressed,
      ]}
      // Zone tactile portée à environ 44 pt sans changer la taille visible.
      hitSlop={small ? CHIP_SMALL_HIT_SLOP : CHIP_HIT_SLOP}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const CHIP_HIT_SLOP = { top: 3, bottom: 3 };
const CHIP_SMALL_HIT_SLOP = { top: 8, bottom: 8, left: 4, right: 4 };

const styles = StyleSheet.create({
  intro: { fontSize: 16, lineHeight: 24, color: SW.intro },
  section: { fontSize: 22, lineHeight: 26, fontWeight: '700', color: SW.title, marginTop: 6 },
  hero: {
    backgroundColor: SW.heroBg,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: SW.heroBorder,
    padding: 22,
    gap: 10,
  },
  heroLabel: { fontSize: 15, color: SW.heroText },
  heroTitle: { fontWeight: '800', color: SW.heroTitle },
  heroText: { fontSize: 15, lineHeight: 22, color: SW.heroText },
  track: { height: 8, borderRadius: 4, backgroundColor: SW.track, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: SW.copper },
  button: {
    alignSelf: 'flex-start',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: SW.green,
    minHeight: 44,
    justifyContent: 'center',
  },
  buttonText: { color: SW.bg, fontSize: 15, fontWeight: '700' },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: SW.white, borderRadius: 24, padding: 18, gap: 12 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  cardText: { flex: 1, gap: 2 },
  eyebrow: { fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', color: SW.copper, marginBottom: 2 },
  cardTitle: { fontSize: 16, lineHeight: 20, fontWeight: '700', color: SW.title },
  cardDesc: { fontSize: 15, lineHeight: 21, color: SW.intro },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 16, minHeight: 38, justifyContent: 'center' },
  chipSmall: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14 },
  chipIdle: { backgroundColor: SW.chipBg },
  chipOutline: { borderWidth: 1, borderColor: 'rgba(74,47,39,0.35)' },
  chipActive: { backgroundColor: SW.green },
  chipText: { fontSize: 14, fontWeight: '600', color: SW.cocoa },
  chipTextActive: { color: SW.white, fontWeight: '700' },
  pressed: { opacity: 0.88 },
});
