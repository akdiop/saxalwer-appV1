import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import SensitiveContent from '../components/SensitiveContent';
import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { SUPPORT_ARTICLES, VBG_EMERGENCY } from '../data/vbgContent';
import { notify } from '../utils/confirm';

const COLORS = {
  beige: '#F5F1E6',
  card: '#FFF9F1',
  white: '#FFFFFF',
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  border: '#E8DCCB',
  red: '#B23A2E',
};

export default function SoutienScreen() {
  const router = useRouter();
  const { language, discreteMode } = useApp();
  const wo = language === 'wo';

  const call = async (tel: string) => {
    const telUrl = `tel:${tel}`;
    const supported = await Linking.canOpenURL(telUrl);

    if (!supported) {
      notify(
        'SaxalWér',
        wo ? 'Manul ubbi woote bi ci appareil bii.' : "Impossible de lancer l'appel sur cet appareil."
      );
      return;
    }

    await Linking.openURL(telUrl);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Dellu' : 'Retour'}
          >
            <Feather name="arrow-left" size={18} color={COLORS.deepGreen} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>{wo ? 'Ndimbal & déglu' : 'Soutien & écoute'}</Text>
            <Text style={styles.title}>{wo ? 'Doo ci sa bopp' : "Tu n'es pas seule"}</Text>
            <Text style={styles.subtitle}>
              {wo
                ? 'Xibaar, déglu ak jubluwaay, ci sutura bu wóor. SaxalWér du la àtte te wuutewul benn doktoor.'
                : 'Information, écoute et orientation, en toute confidentialité. SaxalWér ne juge pas et ne remplace pas une professionnelle de santé.'}
            </Text>
          </View>
        </View>

        {/* Bloc urgence VBG */}
        <View style={styles.emergencyCard}>
          <View style={styles.emergencyHead}>
            <Feather name="alert-triangle" size={18} color={COLORS.red} />
            <Text style={styles.emergencyTitle}>{wo ? 'Su am jamp léegi léegi' : 'En cas de danger immédiat'}</Text>
          </View>
          <Text style={styles.emergencyIntro}>{(wo && VBG_EMERGENCY.introWo) || VBG_EMERGENCY.intro}</Text>
          <View style={styles.callRow}>
            {VBG_EMERGENCY.numbers.map((n) => {
              const label = (wo && n.labelWo) || n.label;
              return (
                <Pressable
                  key={n.tel}
                  onPress={() => void call(n.tel)}
                  style={({ pressed }) => [styles.callBtn, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={wo ? `Wooal ${label} ${n.tel}` : `Appeler ${label} ${n.tel}`}
                >
                  <Feather name="phone" size={14} color={COLORS.white} />
                  <Text style={styles.callLabel}>{label}</Text>
                  <Text style={styles.callTel}>{n.tel}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.emergencyNote}>{(wo && VBG_EMERGENCY.noteWo) || VBG_EMERGENCY.note}</Text>
        </View>

        {/* Articles VBG + soutien psychologique */}
        <View style={styles.list}>
          {SUPPORT_ARTICLES.map((a) => {
            const masked = discreteMode && a.sensitivity !== 'ouvert';
            return (
              <View key={a.id} style={styles.articleCard}>
                <View style={styles.tagRow}>
                  <View style={styles.catTag}>
                    <Text style={styles.catTagText}>{(wo && a.categoryWo) || a.category}</Text>
                  </View>
                  {a.audioPlanned ? (
                    <View style={styles.audioTag}>
                      <Feather name="headphones" size={11} color={COLORS.copper} />
                      <Text style={styles.audioTagText}>{wo ? 'Audio ci kanam' : 'Audio à venir'}</Text>
                    </View>
                  ) : null}
                </View>

                <Text style={styles.articleTitle}>{(wo && a.titleWo) || a.title}</Text>
                <Text style={styles.articleSummary}>{(wo && a.summaryWo) || a.summary}</Text>

                <SensitiveContent
                  masked={masked}
                  label={wo ? 'Jataay bu nëbbu — bësal ngir wone' : 'Contenu sensible — appuie pour afficher'}
                >
                  <Text style={styles.articleBody}>{(wo && a.contentWo) || a.content}</Text>
                </SensitiveContent>

                <View style={styles.disclaimerBox}>
                  <Feather name="info" size={12} color={COLORS.terracotta} />
                  <Text style={styles.disclaimerText}>{(wo && a.disclaimerWo) || a.disclaimer}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Bajenu Gox — marraines de quartier */}
        <View style={styles.bajenuCard}>
          <View style={styles.bajenuHead}>
            <Feather name="users" size={18} color={COLORS.deepGreen} />
            <Text style={styles.bajenuTitle}>
              {wo ? 'Waxtaan ak benn Bajenu Gox' : 'Parler à une Bajenu Gox'}
            </Text>
          </View>
          <Text style={styles.bajenuBody}>
            {wo
              ? 'Bajenu Gox yi, jigéen ñu am xam-xam lañu, ministère de la Santé taxawal leen ci gox yi ngir jàppale jigéen ñi ci wér, gàtt ak njaboot. Mën nañu la déglu, digal la te gunge la ci structure de santé, ci sutura.'
              : "Les Bajenu Gox (« marraines de quartier ») sont des femmes relais formées, mises en place par le ministère de la Santé dans les quartiers et villages. Elles écoutent, conseillent et accompagnent les femmes sur la santé, la grossesse et la famille — gratuitement et avec discrétion."}
          </Text>
          <Text style={styles.bajenuHint}>
            {wo
              ? 'Ngir gis Bajenu Gox bu sa gox : laajal ci poste de santé walla centre de santé bi gën a jege — ñoo xam ku fa nekk.'
              : 'Pour être mise en contact avec la Bajenu Gox de ton quartier, demande au poste ou centre de santé le plus proche : ce sont eux qui coordonnent le réseau local.'}
          </Text>
          <Pressable
            onPress={() => router.push('/bajenu-gox' as any)}
            style={({ pressed }) => [styles.bajenuButton, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Feather name="arrow-right" size={15} color={COLORS.white} />
            <Text style={styles.bajenuButtonText}>
              {wo ? 'Xool xët Bajenu Gox bi' : 'Découvrir la page Bajenu Gox'}
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => router.push('/medecins' as any)}
          style={({ pressed }) => [styles.linkCard, pressed && styles.pressed]}
        >
          <Feather name="list" size={18} color={COLORS.deepGreen} />
          <Text style={styles.linkText}>
            {wo ? 'Xool limu — sikoloog ak ndimbal VBG' : 'Voir le répertoire — volets Psychologue et Soutien VBG'}
          </Text>
          <Feather name="chevron-right" size={18} color={COLORS.copper} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.beige },
  content: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 40, gap: 18 },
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
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', color: COLORS.deepGreen, fontFamily: Fonts.serif },
  subtitle: { fontSize: 14, lineHeight: 22, color: COLORS.cocoa },

  emergencyCard: {
    backgroundColor: '#FBEDEA',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#F0D2CC',
    gap: 12,
  },
  emergencyHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  emergencyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.red },
  emergencyIntro: { fontSize: 13, lineHeight: 20, color: COLORS.cocoa },
  callRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.red,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
  },
  callLabel: { color: COLORS.white, fontSize: 12, fontWeight: '600' },
  callTel: { color: COLORS.white, fontSize: 12, fontWeight: '800' },
  emergencyNote: { fontSize: 11, lineHeight: 16, color: COLORS.terracotta, fontStyle: 'italic' },

  list: { gap: 14 },
  articleCard: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  catTag: {
    backgroundColor: 'rgba(26,60,52,0.08)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  catTagText: { fontSize: 11, fontWeight: '700', color: COLORS.deepGreen },
  audioTag: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  audioTagText: { fontSize: 11, fontWeight: '600', color: COLORS.copper },
  articleTitle: { fontSize: 17, fontWeight: '700', color: COLORS.deepGreen, lineHeight: 23 },
  articleSummary: { fontSize: 13, lineHeight: 20, color: COLORS.terracotta },
  articleBody: { fontSize: 14, lineHeight: 22, color: COLORS.cocoa },
  disclaimerBox: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.beige,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.copper,
    borderRadius: 10,
    padding: 12,
  },
  disclaimerText: { flex: 1, fontSize: 11, lineHeight: 16, color: COLORS.cocoa },

  bajenuCard: {
    backgroundColor: '#EDF3EE',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.14)',
    gap: 10,
  },
  bajenuHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bajenuTitle: { fontSize: 16, fontWeight: '700', color: COLORS.deepGreen },
  bajenuBody: { fontSize: 13, lineHeight: 20, color: COLORS.cocoa },
  bajenuHint: { fontSize: 12, lineHeight: 18, color: COLORS.terracotta, fontStyle: 'italic' },
  bajenuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.deepGreen,
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignSelf: 'flex-start',
  },
  bajenuButtonText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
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
