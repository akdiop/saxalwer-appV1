import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type NeedCardProps = {
  label: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  tint: 'sage' | 'sand';
  selected?: boolean;
  badge?: 'principal' | 'secondaire';
  onPress: () => void;
  language?: 'fr' | 'wo';
};

const TONES = {
  sage: {
    background: '#EDF4F1',
    border: 'rgba(26,60,52,0.32)',
    iconBg: 'rgba(26,60,52,0.08)',
    icon: '#6A4B3D',
    title: '#1A4A3F',
    subtitle: 'rgba(97,79,70,0.62)',
    ring: 'rgba(26,60,52,0.08)',
    selected: '#1A3C34',
  },
  sand: {
    background: '#FAF0E8',
    border: 'rgba(166,93,64,0.32)',
    iconBg: 'rgba(166,93,64,0.08)',
    icon: '#6A4B3D',
    title: '#1A4A3F',
    subtitle: 'rgba(97,79,70,0.62)',
    ring: 'rgba(166,93,64,0.08)',
    selected: '#A65D40',
  },
} as const;

const BADGES = {
  principal: { label: 'Principal', labelWo: 'Bu mag bi', background: '#1A3C34', color: '#FFFFFF' },
  secondaire: { label: 'Secondaire', labelWo: 'Topp ci', background: '#D39B83', color: '#FFFFFF' },
} as const;

export default function NeedCard({
  label,
  subtitle,
  icon,
  tint,
  selected = false,
  badge,
  onPress,
  language = 'fr',
}: NeedCardProps) {
  const tone = TONES[tint];
  const badgeStyle = badge ? BADGES[badge] : null;
  const badgeLabel = badgeStyle ? (language === 'wo' ? badgeStyle.labelWo : badgeStyle.label) : null;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: tone.background,
          borderColor: selected ? tone.selected : tone.border,
        },
        selected && styles.cardSelected,
        pressed && styles.cardPressed,
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <View style={styles.topRow}>
        {badgeStyle ? (
          <View style={[styles.badge, { backgroundColor: badgeStyle.background }]}>
            <Text style={[styles.badgeText, { color: badgeStyle.color }]}>{badgeLabel}</Text>
          </View>
        ) : (
          <View style={[styles.iconWrap, { backgroundColor: tone.iconBg }]}>
            <Feather name={icon} size={20} color={tone.icon} />
          </View>
        )}

        <View
          style={[
            styles.checkCircle,
            { borderColor: selected ? tone.selected : 'rgba(97,79,70,0.22)' },
            selected && { backgroundColor: tone.selected },
          ]}
        >
          {selected ? <Feather name="check" size={13} color="#FFFFFF" /> : null}
        </View>
      </View>

      {badgeStyle ? (
        <View style={[styles.iconWrap, styles.iconWrapAfterBadge, { backgroundColor: tone.iconBg }]}>
          <Feather name={icon} size={20} color={tone.icon} />
        </View>
      ) : null}

      <View style={styles.textWrap}>
        <Text style={[styles.label, { color: tone.title }]}>{label}</Text>
        <Text style={[styles.subtitle, { color: tone.subtitle }]}>{subtitle}</Text>
      </View>

      <View style={[styles.ringLarge, { borderColor: tone.ring }]} />
      <View style={[styles.ringSmall, { borderColor: tone.ring }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 152,
    borderRadius: 22,
    borderWidth: 2,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    overflow: 'hidden',
    shadowColor: '#C9B9A2',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 3,
  },
  cardSelected: {
    shadowOpacity: 0.18,
  },
  cardPressed: {
    transform: [{ scale: 0.985 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapAfterBadge: {
    marginTop: 10,
  },
  checkCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.65)',
  },
  textWrap: {
    marginTop: 12,
    gap: 4,
  },
  label: {
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  ringLarge: {
    position: 'absolute',
    right: -14,
    bottom: -18,
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1.2,
  },
  ringSmall: {
    position: 'absolute',
    right: 6,
    bottom: 2,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.2,
  },
});
