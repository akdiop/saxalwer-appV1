import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { PARTNER_TYPES, partnerFormUrl } from '../utils/partnerForm';

const C = {
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  white: '#FFFFFF',
  border: 'rgba(26,60,52,0.12)',
};

/** « Deviens partenaire » : choisir son profil, puis postuler via le formulaire adapté. */
export default function BecomePartner({ wo }: { wo: boolean }) {
  const [selected, setSelected] = React.useState(PARTNER_TYPES[0].id);
  const type = PARTNER_TYPES.find((t) => t.id === selected) ?? PARTNER_TYPES[0];

  const apply = async () => {
    const url = partnerFormUrl(type);
    if (Platform.OS === 'web') {
      await Linking.openURL(url);
      return;
    }
    await WebBrowser.openBrowserAsync(url).catch(() => Linking.openURL(url));
  };

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <MaterialCommunityIcons name="handshake-outline" size={22} color={C.terracotta} />
        <Text style={styles.title}>{wo ? 'Nekkal sunu àndandoo' : 'Deviens partenaire'}</Text>
      </View>
      <Text style={styles.lead}>{wo ? 'Kan nga ? Tànnal sa profil :' : 'Qui êtes-vous ? Choisissez votre profil :'}</Text>
      <View style={styles.chips}>
        {PARTNER_TYPES.map((t) => {
          const on = t.id === selected;
          return (
            <Pressable
              key={t.id}
              onPress={() => setSelected(t.id)}
              style={[styles.chip, on && styles.chipOn]}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
            >
              <MaterialCommunityIcons name={t.icon as never} size={14} color={on ? C.white : C.deepGreen} />
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{wo ? t.wo : t.fr}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.pitch}>{wo ? type.pitchWo : type.pitchFr}</Text>
      <Pressable onPress={apply} style={styles.button} accessibilityRole="link">
        <Text style={styles.buttonText}>{wo ? 'Bindu' : 'Postuler'}</Text>
        <Ionicons name="open-outline" size={16} color={C.white} />
      </Pressable>
      <Text style={styles.note}>
        {wo
          ? 'Formulaire bi day ubbiku ci Airtable, te xeetu liggéeyandoo bi nga tànn bind nañu ko ba noppi.'
          : 'Le formulaire s’ouvre sur Airtable, avec votre type de partenariat déjà renseigné.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: C.white, borderRadius: 20, padding: 18, gap: 12, borderWidth: 1, borderColor: C.border, marginTop: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 16, fontWeight: '800', color: C.deepGreen },
  lead: { fontSize: 14, color: C.cocoa },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: C.border, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#F5F1EA' },
  chipOn: { backgroundColor: C.deepGreen, borderColor: C.deepGreen },
  chipText: { fontSize: 13, fontWeight: '600', color: C.deepGreen },
  chipTextOn: { color: C.white },
  pitch: { fontSize: 14, lineHeight: 21, color: C.cocoa },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: C.deepGreen, borderRadius: 999, paddingVertical: 12 },
  buttonText: { color: C.white, fontWeight: '700', fontSize: 15 },
  note: { fontSize: 12, color: 'rgba(74,47,39,0.72)' },
});
