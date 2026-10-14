/**
 * Saisie d'un code à 4 chiffres avec un pavé numérique intégré, aux couleurs
 * de SaxalWér : pas de clavier du téléphone qui recouvre l'écran. Sur
 * ordinateur, les touches du clavier fonctionnent aussi.
 */
import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

const C = {
  deepGreen: '#1A3C34',
  cocoa: '#4A2F27',
  key: '#FFFFFF',
  keyPressed: 'rgba(26,60,52,0.10)',
  border: 'rgba(26,60,52,0.10)',
};

const PIN_LENGTH = 4;

type Props = {
  value: string;
  onChange: (value: string) => void;
  /** Appelé avec le code complet dès le 4e chiffre. */
  onComplete: (value: string) => void;
  disabled?: boolean;
  /** Touche en bas à gauche (ex. Face ID), facultative. */
  leftKey?: { icon: React.ComponentProps<typeof Feather>['name']; label: string; onPress: () => void };
  wo: boolean;
};

export default function PinPad({ value, onChange, onComplete, disabled, leftKey, wo }: Props) {
  const press = React.useCallback(
    (digit: string) => {
      if (disabled || value.length >= PIN_LENGTH) return;
      const next = value + digit;
      onChange(next);
      if (next.length === PIN_LENGTH) onComplete(next);
    },
    [disabled, value, onChange, onComplete]
  );

  const erase = React.useCallback(() => {
    if (disabled || !value) return;
    onChange(value.slice(0, -1));
  }, [disabled, value, onChange]);

  // Clavier physique (version web sur ordinateur).
  React.useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKey = (event: KeyboardEvent) => {
      if (/^[0-9]$/.test(event.key)) press(event.key);
      else if (event.key === 'Backspace') erase();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press, erase]);

  const rows = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
  ];

  return (
    <View style={styles.wrap}>
      <View
        style={styles.dots}
        accessible
        accessibilityLabel={wo ? `${value.length} ci ${PIN_LENGTH} chiffres` : `${value.length} chiffres sur ${PIN_LENGTH}`}
      >
        {Array.from({ length: PIN_LENGTH }).map((_, index) => (
          <View key={index} style={[styles.dot, index < value.length && styles.dotFilled]} />
        ))}
      </View>

      <View style={styles.pad}>
        {rows.map((row) => (
          <View key={row.join('')} style={styles.row}>
            {row.map((digit) => (
              <Key key={digit} label={digit} onPress={() => press(digit)} disabled={disabled} />
            ))}
          </View>
        ))}
        <View style={styles.row}>
          {leftKey ? (
            <Key icon={leftKey.icon} accessibilityLabel={leftKey.label} onPress={leftKey.onPress} subtle />
          ) : (
            <View style={styles.keySpacer} />
          )}
          <Key label="0" onPress={() => press('0')} disabled={disabled} />
          <Key
            icon="delete"
            accessibilityLabel={wo ? 'Far' : 'Effacer'}
            onPress={erase}
            disabled={disabled || !value}
            subtle
          />
        </View>
      </View>
    </View>
  );
}

function Key({
  label,
  icon,
  accessibilityLabel,
  onPress,
  disabled,
  subtle,
}: {
  label?: string;
  icon?: React.ComponentProps<typeof Feather>['name'];
  accessibilityLabel?: string;
  onPress: () => void;
  disabled?: boolean;
  subtle?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => [
        styles.key,
        subtle && styles.keySubtle,
        pressed && styles.keyPressed,
        disabled && styles.keyDisabled,
      ]}
    >
      {icon ? <Feather name={icon} size={24} color={C.deepGreen} /> : <Text style={styles.keyText}>{label}</Text>}
    </Pressable>
  );
}

const KEY_SIZE = 76;

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 32 },
  dots: { flexDirection: 'row', gap: 20 },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: C.deepGreen,
  },
  dotFilled: { backgroundColor: C.deepGreen },
  pad: { gap: 16 },
  row: { flexDirection: 'row', gap: 24 },
  key: {
    width: KEY_SIZE,
    height: KEY_SIZE,
    borderRadius: KEY_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.key,
    borderWidth: 1,
    borderColor: C.border,
  },
  keySubtle: { backgroundColor: 'transparent', borderColor: 'transparent' },
  keyPressed: { backgroundColor: C.keyPressed },
  keyDisabled: { opacity: 0.4 },
  keySpacer: { width: KEY_SIZE, height: KEY_SIZE },
  keyText: { fontSize: 30, fontWeight: '600', color: C.cocoa },
});
