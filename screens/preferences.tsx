import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import ExperienceModeToggle from '../components/ExperienceModeToggle';
import { useApp } from '../context/appcontext';
import ScreenHeader from '../components/ScreenHeader';

const COLORS = {
  beige: '#F5F1E6',
  card: '#FFF9F1',
  white: '#FFFFFF',
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  border: '#E8DCCB',
};

export default function PreferencesScreen() {
  const router = useRouter();
  const {
    discreteMode,
    toggleDiscreteMode,
    quickHideRequireCode,
    setQuickHideRequireCode,
    appLockEnabled,
    language,
  } = useApp();
  const wo = language === 'wo';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title={wo ? 'Ni may jëfandikoo appli bi' : 'Mon expérience'} subtitle={wo ? 'Li ma gën a bëgg' : 'Préférences'} />
        <Text style={styles.subtitle}>
          {wo
            ? 'Mën nga soppi tëralin yii saa su nekk. Ci sa telefon lañuy des.'
            : 'Tu peux changer ces réglages à tout moment. Ils restent sur ton appareil.'}
        </Text>

        <Text style={styles.sectionLabel}>{wo ? "Anamu jëfandikoo" : "Mode d'expérience"}</Text>
        <ExperienceModeToggle />

        <Text style={styles.sectionLabel}>{wo ? 'Sutura' : 'Confidentialité'}</Text>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>{wo ? 'Mode nëbbu' : 'Mode discret'}</Text>
            <Text style={styles.rowHint}>
              {wo
                ? 'Dafay nëbb mbir yu ñuy nëbb te dindi turi xaaj yi.'
                : 'Masque les contenus sensibles et neutralise les titres des rubriques.'}
            </Text>
          </View>
          <Switch
            value={discreteMode}
            onValueChange={toggleDiscreteMode}
            trackColor={{ false: '#D8CDBC', true: COLORS.deepGreen }}
            thumbColor={COLORS.white}
          />
        </View>

        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>{wo ? 'Ubbi ak sama code' : 'Déverrouiller avec mon code'}</Text>
            <Text style={styles.rowHint}>
              {appLockEnabled
                ? (wo ? 'Butoŋ bu nëbbu bi (nataalu bët) dina laaj sa code bu nëbbu ngir wone li ñu nëbb.' : 'Le bouton discret (icône œil) demandera ton code secret pour réafficher le contenu masqué.')
                : (wo ? "Doxal ab code bu nëbbu ci sa profil ba noppi ngir jëfandikoo tëralin bii." : "Active d'abord un code secret dans ton profil pour utiliser ce réglage.")}
            </Text>
          </View>
          <Switch
            value={quickHideRequireCode}
            onValueChange={setQuickHideRequireCode}
            disabled={!appLockEnabled}
            trackColor={{ false: '#D8CDBC', true: COLORS.deepGreen }}
            thumbColor={COLORS.white}
          />
        </View>

        <Pressable
          onPress={() => router.push('/profil-numerique' as any)}
          style={({ pressed }) => [styles.linkCard, pressed && styles.pressed]}
        >
          <Feather name="bar-chart-2" size={18} color={COLORS.deepGreen} />
          <Text style={styles.linkText}>{wo ? 'Sama profil ci wàllu nimerik ak aada' : 'Mon profil numérique & socio-culturel'}</Text>
          <Feather name="chevron-right" size={18} color={COLORS.copper} />
        </Pressable>

        <Pressable
          onPress={() => router.push('/legal' as any)}
          style={({ pressed }) => [styles.linkCard, pressed && styles.pressed]}
        >
          <Feather name="file-text" size={18} color={COLORS.deepGreen} />
          <Text style={styles.linkText}>{wo ? 'Xibaari yoon' : 'Informations légales'}</Text>
          <Feather name="chevron-right" size={18} color={COLORS.copper} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.beige },
  content: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 40, gap: 14 },
  header: { gap: 16 },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerText: { gap: 8 },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.terracotta,
  },
  title: { fontSize: 24, lineHeight: 29, fontWeight: '700', color: COLORS.deepGreen },
  subtitle: { fontSize: 14, lineHeight: 22, color: COLORS.cocoa },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: COLORS.deepGreen, marginTop: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rowText: { flex: 1, gap: 4 },
  rowTitle: { fontSize: 15, fontWeight: '700', color: COLORS.deepGreen },
  rowHint: { fontSize: 12, lineHeight: 17, color: COLORS.cocoa },
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  linkText: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.deepGreen },
  pressed: { opacity: 0.85 },
});
