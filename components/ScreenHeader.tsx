import React from 'react';
import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useApp } from '../context/appcontext';
import BackButton from './BackButton';

const LOGO = require('../assets/brand/SAXALWER_Logo_fond-transparent.png');

type Props = {
  title: string;
  /** Sous-titre court, en italique. Une phrase longue va sous l'en-tête. */
  subtitle?: React.ReactNode;
  /** Par défaut : retour à l'écran précédent. `null` masque le bouton. */
  onBack?: (() => void) | null;
  /** Actions à droite (langue, calendrier…). */
  right?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

// En-tête commun à tous les écrans, modèle SamaWér : retour vert profond,
// logo, titre vert profond et sous-titre italique. Le logo est masqué en
// mode discret (l'en-tête ne doit pas révéler l'application).
export default function ScreenHeader({ title, subtitle, onBack, right, style }: Props) {
  const { discreteMode } = useApp();

  return (
    <View style={[styles.row, style]}>
      {onBack === null ? null : <BackButton onPress={onBack} />}
      {!discreteMode ? (
        <Image
          source={LOGO}
          style={styles.logo}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
          // Logo décoratif : le titre de l'écran suffit au lecteur d'écran.
          accessible={false}
          importantForAccessibility="no"
          accessibilityElementsHidden
        />
      ) : null}
      <View style={styles.text}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

export const SCREEN_HEADER_COLORS = {
  title: '#0F3D2E',
  intro: '#7D6A60',
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 32,
    height: 32,
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '700',
    color: SCREEN_HEADER_COLORS.title,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 13,
    lineHeight: 18,
    fontStyle: 'italic',
    // Plus foncé que la maquette (#A08D82) pour garder un contraste AA.
    color: 'rgba(74, 47, 39, 0.72)',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
