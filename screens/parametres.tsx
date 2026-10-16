import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import AppLockSheet from '../components/AppLockSheet';
import SoftWordsSheet from '../components/SoftWordsSheet';
import NotificationCategoryCard, { NotificationFrequency } from '../components/profile/NotificationCategoryCard';
import SafeAreaView from '../components/SafeAreaView';
import { colors } from '../constants/colors';
import { useActionTracking } from '../context/ActionTrackingContext';
import { useApp, type NotifFrequency } from '../context/appcontext';
import { useDataBackup } from '../hooks/useDataBackup';
import { getAnonUserId } from '../lib/supabase';
import { shortUserId } from '../utils/shortId';
import { confirmAction, notify } from '../utils/confirm';
import ScreenHeader from '../components/ScreenHeader';
import WebPushCard from '../components/WebPushCard';
import { SOFT_CHOICES } from '../utils/softWords';

type NotifKey = 'cycles' | 'contraception' | 'dailyTip' | 'predictive';

const FREQ_TO_UI: Record<NotifFrequency, NotificationFrequency> = {
  daily: 'Quotidien',
  weekly: 'Hebdo',
  monthly: 'Mensuel',
};
const FREQ_TO_API: Record<NotificationFrequency, NotifFrequency> = {
  Quotidien: 'daily',
  Hebdo: 'weekly',
  Mensuel: 'monthly',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Row({
  icon,
  title,
  subtitle,
  onPress,
  right,
  danger,
  last,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  danger?: boolean;
  last?: boolean;
}) {
  const content = (
    <>
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
        <Ionicons name={icon} size={18} color={danger ? '#9C2F1F' : colors.deepGreen} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, danger && styles.rowTitleDanger]}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={colors.copper} /> : null)}
    </>
  );
  const style = [styles.row, !last && styles.rowDivider];
  return onPress ? (
    <Pressable onPress={onPress} style={({ pressed }) => [...style, pressed && styles.pressed]} accessibilityRole="button">
      {content}
    </Pressable>
  ) : (
    <View style={style}>{content}</View>
  );
}

function Toggle({ value, onChange, label }: { value: boolean; onChange: () => void; label: string }) {
  return (
    <Switch
      value={value}
      onValueChange={onChange}
      accessibilityLabel={label}
      trackColor={{ false: '#E6DED6', true: colors.deepGreen }}
      thumbColor="#FFFFFF"
    />
  );
}

export default function ParametresScreen() {
  const router = useRouter();
  const {
    language,
    setLanguage,
    discreteMode,
    toggleDiscreteMode,
    oralMode,
    toggleOralMode,
    experienceMode,
    setExperienceMode,
    softWords,
    appLockEnabled,
    notificationPreferences,
    setNotificationPreferences,
    resetAppState,
  } = useApp();
  const { clearHistory } = useActionTracking();
  const wo = language === 'wo';
  const { handleExportData, handleImportData } = useDataBackup(wo);

  const [lockOpen, setLockOpen] = useState(false);
  const [softOpen, setSoftOpen] = useState(false);
  // /parametres?code=1 (suggestion de l'accueil) ouvre directement le code.
  const { code } = useLocalSearchParams<{ code?: string }>();
  useEffect(() => {
    if (code === '1' && !appLockEnabled) setLockOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const [anonUserId, setAnonUserId] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    getAnonUserId().then((id) => {
      if (active) setAnonUserId(id);
    });
    return () => {
      active = false;
    };
  }, []);

  const toggleNotif = (key: NotifKey) =>
    setNotificationPreferences({ ...notificationPreferences, [key]: !notificationPreferences[key] });
  const setNotifFreq = (key: NotifKey, value: NotificationFrequency) =>
    setNotificationPreferences({
      ...notificationPreferences,
      frequencies: { ...notificationPreferences.frequencies, [key]: FREQ_TO_API[value] },
    });

  const handleEraseData = async () => {
    const confirmed = await confirmAction({
      title: wo ? 'Fassal lépp xibaar yi ?' : 'Effacer toutes les données ?',
      message: wo
        ? 'Lii dina far sa xibaar yépp ci telefon bi (profil, topp, journal, rendez-vous, waxtaan) ak sa identifiant ak sa xibaar ci sunu serveur.'
        : 'Cela supprimera toutes tes données sur cet appareil (profil, suivis, journal, rendez-vous, conversations) ainsi que ton identifiant et tes données sur nos serveurs.',
      confirmLabel: wo ? 'Fassal te génn' : 'Effacer et quitter',
      destructive: true,
    });
    if (!confirmed) return;
    // Vide aussi l'état en mémoire du suivi d'actions, pas seulement le stockage.
    clearHistory();
    await resetAppState();
    router.replace('/welcome' as never);
  };

  const go = (path: string) => router.push(path as never);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ScreenHeader
            onBack={() => (router.canGoBack() ? router.back() : router.replace('/' as never))}
            title={wo ? 'Paramètres yi' : 'Paramètres'}
            subtitle={wo ? 'Sa app, ci sa yoon' : 'Ton app, à ta façon'}
          />

          <Section title={wo ? 'Sutura ak kaarange' : 'Confidentialité et sécurité'}>
            <Row
              icon="lock-closed-outline"
              title={wo ? 'Code bu ubbi app bi' : 'Code d’ouverture'}
              subtitle={wo ? 'Kenn du ko mana ubbi ci sa telefon' : 'Personne d’autre n’ouvre l’app'}
              onPress={() => setLockOpen(true)}
              right={
                <Text style={[styles.status, appLockEnabled && styles.statusOn]}>
                  {appLockEnabled ? (wo ? 'Ànd na' : 'Actif') : wo ? 'Taal ko' : 'Activer'}
                </Text>
              }
            />
            <Row
              icon="eye-off-outline"
              title={wo ? 'Mode nëbbu' : 'Mode discret'}
              subtitle={wo ? 'Xibaar ak jataay yu wàññiku' : 'Notifications et contenus adoucis'}
              right={<Toggle value={discreteMode} onChange={toggleDiscreteMode} label={wo ? 'Mode nëbbu' : 'Mode discret'} />}
            />
            <Row
              icon="shield-checkmark-outline"
              title={wo ? 'Sama tànnéef ci sutura' : 'Mes choix de confidentialité'}
              subtitle={wo ? 'Assistante, statistiques, gëstu' : 'Assistante IA, statistiques, recherche'}
              onPress={() => go('/mes-choix')}
              last
            />
          </Section>

          <Section title={wo ? 'Wone ak yombal' : 'Affichage et accessibilité'}>
            <Row
              icon="language-outline"
              title={wo ? 'Làkk' : 'Langue'}
              right={
                <View style={styles.segment}>
                  {(['fr', 'wo'] as const).map((lang) => (
                    <Pressable
                      key={lang}
                      onPress={() => setLanguage(lang)}
                      style={[styles.segmentBtn, language === lang && styles.segmentBtnOn]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: language === lang }}
                    >
                      <Text style={[styles.segmentText, language === lang && styles.segmentTextOn]}>
                        {lang === 'fr' ? 'Français' : 'Wolof'}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              }
            />
            <Row
              icon="book-outline"
              title={wo ? 'Mode woyof' : 'Mode simplifié'}
              subtitle={wo ? 'Xët yu gëna néew, bouton yu mag' : 'Moins d’écrans, gros boutons'}
              right={
                <Toggle
                  value={experienceMode === 'guide'}
                  onChange={() => setExperienceMode(experienceMode === 'guide' ? 'complet' : 'guide')}
                  label={wo ? 'Mode woyof' : 'Mode simplifié'}
                />
              }
            />
            <Row
              icon="leaf-outline"
              title={wo ? 'Baat yu woyof' : 'Mots doux'}
              subtitle={SOFT_CHOICES.find((choice) => choice.id === softWords)?.fr ?? ''}
              onPress={() => setSoftOpen(true)}
            />
            <Row
              icon="headset-outline"
              title={wo ? 'Mode déglu' : 'Mode écoute'}
              subtitle={wo ? 'Jataay yi ñu leen jàng ci baat' : 'Les textes lus à voix haute'}
              right={<Toggle value={oralMode} onChange={toggleOralMode} label={wo ? 'Mode déglu' : 'Mode écoute'} />}
              last={Platform.OS === 'web'}
            />
            {Platform.OS !== 'web' ? (
              <Row
                icon="text-outline"
                title={wo ? 'Taille bindukaay bi' : 'Taille du texte'}
                subtitle={wo ? 'Ci réglages telefon bi' : 'Se règle dans les réglages du téléphone'}
                onPress={() => void Linking.openSettings()}
                last
              />
            ) : null}
          </Section>

          {/* En mode simplifié, l'accueil a des tuiles fixes : pas de raccourcis à choisir. */}
          {experienceMode !== 'guide' ? (
          <Section title={wo ? 'Sama xët wu njëkk' : 'Mon accueil'}>
            <Row
              icon="grid-outline"
              title={wo ? 'Sama jotu gaaw' : 'Mes raccourcis'}
              subtitle={wo ? 'Tànn ak toftal leen' : 'Les choisir et les ordonner'}
              onPress={() => go('/?raccourcis=1')}
              last
            />
          </Section>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{wo ? 'Xibaar yi' : 'Notifications'}</Text>
            <View style={{ gap: 10 }}>
              {Platform.OS === 'web' ? <WebPushCard /> : null}
              <NotificationCategoryCard
                title={wo ? 'Weer gi' : 'Cycle'}
                description={wo ? 'Xalaatal ci wottu ak fan yu am solo' : 'Rappels de suivi et fenêtres importantes'}
                enabled={notificationPreferences.cycles}
                frequency={FREQ_TO_UI[notificationPreferences.frequencies.cycles]}
                onToggle={() => toggleNotif('cycles')}
                onChangeFrequency={(value) => setNotifFreq('cycles', value)}
              />
              <NotificationCategoryCard
                title={wo ? 'Garab' : 'Médication'}
                description={wo ? 'Xalaatal ngir naan garab bu wóor' : 'Rappels de prise et suivi régulier'}
                enabled={notificationPreferences.contraception}
                frequency={FREQ_TO_UI[notificationPreferences.frequencies.contraception]}
                onToggle={() => toggleNotif('contraception')}
                onChangeFrequency={(value) => setNotifFreq('contraception', value)}
              />
              <NotificationCategoryCard
                title={wo ? 'Wér-gu-yaram' : 'Bien-être'}
                description={wo ? 'Naan ndox, noppalu ak yaram wu sedd' : 'Hydratation, respiration et repos'}
                enabled={notificationPreferences.dailyTip}
                frequency={FREQ_TO_UI[notificationPreferences.frequencies.dailyTip]}
                onToggle={() => toggleNotif('dailyTip')}
                onChangeFrequency={(value) => setNotifFreq('dailyTip', value)}
              />
              <NotificationCategoryCard
                title={wo ? 'Jubluwaay yu jëkk' : 'Prédictions'}
                description={
                  wo ? 'Xalaatal yu jubluji sa weer ak say symptôme' : 'Alertes anticipées basées sur ton cycle et tes symptômes'
                }
                enabled={notificationPreferences.predictive}
                frequency={FREQ_TO_UI[notificationPreferences.frequencies.predictive]}
                onToggle={() => toggleNotif('predictive')}
                onChangeFrequency={(value) => setNotifFreq('predictive', value)}
              />
            </View>
          </View>

          <Section title={wo ? 'Sama xibaar yi' : 'Mes données'}>
            <Row
              icon="cloud-upload-outline"
              title={wo ? 'Export sama xibaar yi' : 'Sauvegarder mes données'}
              subtitle={wo ? 'Benn fichier, ci sa loxo' : 'Un fichier, gardé chez toi'}
              onPress={() => void handleExportData()}
            />
            <Row
              icon="cloud-download-outline"
              title={wo ? 'Restorer benn sauvegarde' : 'Restaurer une sauvegarde'}
              onPress={() => void handleImportData()}
            />
            <Row
              icon="trash-outline"
              title={wo ? 'Fassal sama xibaar yépp' : 'Effacer toutes mes données'}
              subtitle={wo ? 'Dinañu la laaj ndax wóor na' : 'Une confirmation est demandée'}
              onPress={() => void handleEraseData()}
              danger
              last
            />
          </Section>

          <Section title={wo ? 'Ndimbal' : 'Aide'}>
            <Row icon="school-outline" title={wo ? 'Njàngale bi' : 'Tutoriel'} onPress={() => go('/tutoriel')} />
            <Row icon="help-circle-outline" title={wo ? 'Laaj yu bare' : 'Questions fréquentes'} onPress={() => go('/faq')} />
            <Row icon="chatbubble-ellipses-outline" title={wo ? 'Jox sa xalaat' : 'Donner un avis'} onPress={() => go('/feedback')} />
            <Row icon="information-circle-outline" title={wo ? 'Ci mbirum SaxalWér' : 'À propos de SaxalWér'} onPress={() => go('/about')} last />
          </Section>

          <Section title={wo ? 'Yoon' : 'Légal'}>
            <Row icon="document-text-outline" title={wo ? 'Àndandoo yu jëfandikoo' : "Conditions d'utilisation"} onPress={() => go('/cgu')} />
            <Row icon="shield-outline" title={wo ? 'Suf-sellal' : 'Politique de confidentialité'} onPress={() => go('/confidentialite')} />
            <Row icon="business-outline" title={wo ? 'Xibaar ci sàrt yi' : 'Mentions légales'} onPress={() => go('/mentions-legales')} />
            <Row
              icon="mail-outline"
              title={wo ? 'Bindal nu' : 'Nous écrire'}
              subtitle="contact@saxalwer.com"
              onPress={() => void Linking.openURL('mailto:contact@saxalwer.com')}
            />
            <Row
              icon="finger-print-outline"
              title={wo ? 'Sama identifiant technique' : 'Mon identifiant technique'}
              subtitle={
                anonUserId
                  ? `${shortUserId(anonUserId)} — ${wo ? 'ngir say laaj ci xibaar yi' : 'pour tes demandes sur tes données'}`
                  : wo
                    ? 'Amul fii'
                    : 'Aucun identifiant sur cet appareil'
              }
              onPress={() =>
                notify(
                  wo ? 'Sama identifiant' : 'Mon identifiant',
                  anonUserId
                    ? `${shortUserId(anonUserId)}\n\n${
                        wo
                          ? 'Yónnee ko contact@saxalwer.com ngir laaj gis walla far sa xibaar yi nekk ci sunu serveur.'
                          : "Indique-le à contact@saxalwer.com pour demander l'accès ou la suppression de tes données sur nos serveurs."
                      }`
                    : wo
                      ? 'App bi amul benn identifiant ci serveur bi ci telefon bii.'
                      : "L'application n'a aucun identifiant serveur sur cet appareil."
                )
              }
              last
            />
          </Section>
        </ScrollView>

        <AppLockSheet open={lockOpen} onClose={() => setLockOpen(false)} wo={wo} />
        <SoftWordsSheet open={softOpen} onClose={() => setSoftOpen(false)} wo={wo} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.beige },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 40, gap: 22 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E6DBCA',
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 30, fontWeight: '700', color: colors.deepGreen },
  section: { gap: 8 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: '#8A5A3E',
    paddingLeft: 4,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E6DBCA',
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16, minHeight: 56 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: '#F0E8DA' },
  pressed: { opacity: 0.85 },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0EAD9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDanger: { backgroundColor: '#F8E3DC' },
  rowTitle: { fontSize: 16, fontWeight: '600', color: colors.deepGreen },
  rowTitleDanger: { color: '#9C2F1F' },
  rowSubtitle: { fontSize: 13, lineHeight: 18, color: colors.mutedText, marginTop: 2 },
  status: { fontSize: 13, fontWeight: '700', color: colors.copper },
  statusOn: { color: colors.deepGreen },
  segment: { flexDirection: 'row', backgroundColor: colors.beige, borderRadius: 16, padding: 3 },
  segmentBtn: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 13 },
  segmentBtnOn: { backgroundColor: colors.deepGreen },
  segmentText: { fontSize: 13, fontWeight: '700', color: colors.deepGreen },
  segmentTextOn: { color: colors.white },
});
