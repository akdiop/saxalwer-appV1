import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  LayoutAnimation,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import OrientationHistory from '../components/OrientationHistory';
import { useActionTracking } from '../context/ActionTrackingContext';
import NotificationCategoryCard, {
  NotificationFrequency,
} from '../components/profile/NotificationCategoryCard';
import ProfileRowItem from '../components/profile/ProfileRowItem';
import ProfileStatCard from '../components/profile/ProfileStatCard';
import { colors } from '../constants/colors';
import { Fonts } from '../constants/theme';
import { useApp, type NotifFrequency } from '../context/appcontext';
import { useSeeds } from '../context/SeedsContext';
import { ARTICLES } from '../data/articles';
import { confirmAction, notify } from '../utils/confirm';
import { buildBackupPayload, consultationNotesOnly, parseBackupExtras, parseBackupPayload } from '../utils/dataBackup';
import { CONSULTATION_JOURNAL_KEY, parseJournal } from '../utils/consultationJournal';
import { collectVoiceNoteNames, selectNotesForBackup } from '../utils/voiceNoteNames';
import { readVoiceNoteBase64, voiceNoteSize, writeVoiceNoteBase64 } from '../utils/voiceNotes';
import { secureStorage } from '../utils/secureStorage';
import { getAnonUserId } from '../lib/supabase';

type StoredAppointment = { date: string; reminder?: boolean };

function toDateKeyLocal(value: Date) {
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, '0');
  const day = `${value.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function ProfilContent() {
  const router = useRouter();
  const app = useApp();
  const seeds = useSeeds();
  const {
    language,
    setLanguage,
    selectedAge,
    selectedNeeds,
    selectedGoals,
    discreteMode,
    toggleDiscreteMode,
    oralMode,
    toggleOralMode,
    unreadCount,
    clearNotifications,
    userProfile,
    sensitiveOrientation,
    notificationPreferences,
    setNotificationPreferences,
    cycleNotifications,
    resetAppState,
    resetOnboarding,
    appLockEnabled,
    setAppLockCode,
    disableAppLock,
    lockApp,
    knowledgeScore,
    cycleData,
    favorites,
    toggleFavorite,
    restoreFromBackup,
  } = app;
  const { clearHistory } = useActionTracking();

  const firstName = userProfile.name?.trim().split(/\s+/)[0] || '';
  const wo = language === 'wo';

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

  const toggleNotifPref = (key: 'cycles' | 'contraception' | 'dailyTip' | 'predictive') => {
    setNotificationPreferences({
      ...notificationPreferences,
      [key]: !notificationPreferences[key],
    });
  };

  const setNotifFreq = (key: 'cycles' | 'contraception' | 'dailyTip' | 'predictive', value: NotificationFrequency) => {
    setNotificationPreferences({
      ...notificationPreferences,
      frequencies: { ...notificationPreferences.frequencies, [key]: FREQ_TO_API[value] },
    });
  };

  const [upcomingReminderCount, setUpcomingReminderCount] = useState(0);
  useEffect(() => {
    let active = true;
    secureStorage
      .getJSON<StoredAppointment[]>('saxalwer_appointments')
      .then((stored) => {
        if (!active || !stored) return;
        const todayKey = toDateKeyLocal(new Date());
        const count = stored.filter((item) => item.reminder && item.date >= todayKey).length;
        setUpcomingReminderCount(count);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const trackingConsistency = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let logged = 0;
    for (let i = 0; i < 30; i += 1) {
      const key = toDateKeyLocal(new Date(today.getTime() - i * 86400000));
      if (cycleData.dailyLogs?.[key]) logged += 1;
    }
    return Math.round((logged / 30) * 100);
  }, [cycleData.dailyLogs]);

  const [menuOpen, setMenuOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(true);
  const [notificationsOpen, setNotificationsOpen] = useState(true);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [lockSheetOpen, setLockSheetOpen] = useState(false);
  const [lockCode, setLockCode] = useState('');
  const [lockConfirmCode, setLockConfirmCode] = useState('');
  const [lockError, setLockError] = useState('');
  const [lockBusy, setLockBusy] = useState(false);

  const menuAnim = useRef(new Animated.Value(0)).current;
  const favChevron = useRef(new Animated.Value(1)).current;
  const notifChevron = useRef(new Animated.Value(1)).current;
  const prefChevron = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(menuAnim, {
      toValue: menuOpen ? 1 : 0,
      duration: 210,
      useNativeDriver: true,
    }).start();
  }, [menuAnim, menuOpen]);

  useEffect(() => {
    Animated.timing(favChevron, {
      toValue: favoritesOpen ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [favChevron, favoritesOpen]);

  useEffect(() => {
    Animated.timing(notifChevron, {
      toValue: notificationsOpen ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [notifChevron, notificationsOpen]);

  useEffect(() => {
    Animated.timing(prefChevron, {
      toValue: preferencesOpen ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [prefChevron, preferencesOpen]);

  const favoriteArticles = useMemo(
    () => ARTICLES.filter((item) => favorites.includes(item.id)),
    [favorites]
  );

  const profileTitle = firstName ? `SamaWér · ${firstName}` : 'SamaWér';

  const rotateFromAnim = (value: Animated.Value) =>
    value.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '180deg'],
    });

  const toggleWithAnimation = (setter: (value: boolean) => void, current: boolean) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setter(!current);
  };

  const handleExportData = async () => {
    // Le fichier exporté n'est pas chiffré : confirmation explicite avant
    // de le générer et de le partager.
    const confirmed = await confirmAction({
      title: wo ? 'Fichier bu ñàkk chiffrement' : 'Fichier non chiffré',
      message: wo
        ? "Fichier bi dina bind sa profil, sa suivi cycle/gàtt, sa journal, say bind ci consultation, say baat (notes vocales) ak sa réglages ci clair, amul chiffrement. Aar ko bu baax te séddoo ko ak kenn ku la wóor rekk."
        : "Ce fichier contiendra ton profil, ton suivi cycle/grossesse, ton journal, tes notes de consultation, tes notes vocales et tes réglages en clair, sans chiffrement. Garde-le en lieu sûr et ne le partage qu'avec une personne de confiance.",
      confirmLabel: wo ? 'Waaw, export' : "Oui, exporter",
      cancelLabel: wo ? 'Bàyyi' : 'Annuler',
    });
    if (!confirmed) {
      return;
    }

    let skippedAudio = 0;
    try {
      const consultation = parseJournal(await secureStorage.getJSON<unknown>(CONSULTATION_JOURNAL_KEY).catch(() => null));
      const names = collectVoiceNoteNames(app.journalEntries, consultation.notes);
      const { included, skipped } = selectNotesForBackup(names.map((name) => ({ name, size: voiceNoteSize(name) })));
      skippedAudio = skipped.length;
      const voiceNotes: Record<string, string> = {};
      for (const name of included) {
        const b64 = await readVoiceNoteBase64(name);
        if (b64) voiceNotes[name] = b64;
      }
      const payload = buildBackupPayload(app as unknown as Record<string, unknown>, {
        consultationJournal: consultationNotesOnly(consultation),
        voiceNotes,
      });
      const dateStamp = new Date().toISOString().slice(0, 10);
      const file = new File(Paths.cache, `saxalwer-sauvegarde-${dateStamp}.json`);
      if (file.exists) {
        file.delete();
      }
      file.create();
      file.write(JSON.stringify(payload, null, 2));

      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        notify(
          'SaxalWér',
          wo ? 'Manul yónnee fichier ci telefon bii.' : "Le partage de fichiers n'est pas disponible sur cet appareil."
        );
        return;
      }
      await Sharing.shareAsync(file.uri, {
        mimeType: 'application/json',
        dialogTitle: wo ? 'Denc sama sauvegarde' : 'Enregistrer ma sauvegarde',
      });
      if (skippedAudio > 0) {
        notify(
          'SaxalWér',
          wo
            ? `${skippedAudio} baat (notes vocales) duñu ci sauvegarde bi : dañu diis lool. Dañuy des ci téléphone bii.`
            : `${skippedAudio} note${skippedAudio > 1 ? 's' : ''} vocale${skippedAudio > 1 ? 's' : ''} trop lourde${skippedAudio > 1 ? 's' : ''} pour la sauvegarde (note très longue ou taille maximale atteinte) : elle${skippedAudio > 1 ? 's restent' : ' reste'} sur ce téléphone.`
        );
      }
    } catch {
      notify(
        'SaxalWér',
        wo ? 'Mënuma export sa xibaar yi.' : "Impossible d'exporter tes données pour le moment."
      );
    }
  };

  const handleImportData = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/json', 'text/*', '*/*'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets[0]) {
        return;
      }

      const raw = await new File(result.assets[0].uri).text();
      const json = JSON.parse(raw);
      const parsed = parseBackupPayload(json);
      const extras = parseBackupExtras(json);
      if (!parsed) {
        notify(
          'SaxalWér',
          wo
            ? 'Fichier bii du benn sauvegarde SaxalWér bu wóor.'
            : "Ce fichier n'est pas une sauvegarde SaxalWér reconnue."
        );
        return;
      }

      const confirmed = await confirmAction({
        title: wo ? 'Restorer sa sauvegarde ?' : 'Restaurer cette sauvegarde ?',
        message: wo
          ? 'Lii dina soppi say xibaar ci téléphone bii ak li nekk ci fichier bi.'
          : "Cela remplacera tes données actuelles sur cet appareil par celles du fichier.",
        confirmLabel: wo ? 'Restorer' : 'Restaurer',
        destructive: true,
      });
      if (!confirmed) {
        return;
      }

      restoreFromBackup(parsed);
      Object.entries(extras.voiceNotes).forEach(([name, b64]) => writeVoiceNoteBase64(name, b64));
      if (extras.consultationJournal) {
        // Les barrières déjà notées sur ce téléphone sont conservées (elles ne sont jamais sauvegardées).
        const current = parseJournal(await secureStorage.getJSON<unknown>(CONSULTATION_JOURNAL_KEY).catch(() => null));
        await secureStorage.setJSON(CONSULTATION_JOURNAL_KEY, { ...current, notes: extras.consultationJournal.notes });
      }
      notify(
        'SaxalWér',
        wo ? 'Sa sauvegarde bi bindaat na.' : 'Ta sauvegarde a été restaurée avec succès.'
      );
    } catch {
      notify(
        'SaxalWér',
        wo ? 'Mënuma jàng fichier bii.' : "Impossible de lire ce fichier de sauvegarde."
      );
    }
  };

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

  const handleEraseData = async () => {
    const confirmed = await confirmAction({
      title: wo ? 'Fassal lépp xibaar yi ?' : 'Effacer toutes les données ?',
      message: wo
        ? 'Lii dina far sa xibaar yépp ci telefon bi (profil, topp, journal, rendez-vous, waxtaan) ak sa identifiant ak sa xibaar ci sunu serveur.'
        : 'Cela supprimera toutes tes données sur cet appareil (profil, suivis, journal, rendez-vous, conversations) ainsi que ton identifiant et tes données sur nos serveurs.',
      confirmLabel: wo ? 'Fassal te génn' : 'Effacer et quitter',
      destructive: true,
    });

    if (!confirmed) {
      return;
    }

    // Vide aussi l'état en mémoire du suivi d'actions ("Votre prochain pas",
    // questions enregistrées, historique d'orientation), pas seulement le
    // stockage : sinon la carte réapparaît jusqu'au prochain rechargement.
    clearHistory();
    await resetAppState();
    router.replace('/welcome' as never);
  };

  const closeMenuAndNavigate = (path: string) => {
    setMenuOpen(false);
    router.push(path as never);
  };

  const openLockSheet = () => {
    setLockCode('');
    setLockConfirmCode('');
    setLockError('');
    setLockSheetOpen(true);
  };

  // /profil?code=1 (suggestion de l'accueil) ouvre directement le réglage du code.
  const { code: codeParam } = useLocalSearchParams<{ code?: string }>();
  useEffect(() => {
    if (codeParam === '1' && !appLockEnabled) openLockSheet();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeParam]);

  const closeLockSheet = () => {
    if (lockBusy) {
      return;
    }

    setLockSheetOpen(false);
    setLockCode('');
    setLockConfirmCode('');
    setLockError('');
  };

  const handleEnableAppLock = async () => {
    const normalizedCode = lockCode.replace(/\D/g, '');
    const normalizedConfirmCode = lockConfirmCode.replace(/\D/g, '');

    if (normalizedCode.length !== 4) {
      setLockError(wo ? 'Tànn benn code bu am 4 chiffre.' : 'Choisis un code a 4 chiffres.');
      return;
    }

    if (normalizedCode !== normalizedConfirmCode) {
      setLockError(wo ? 'Ñaari code yi bokkuñu.' : 'Les deux codes ne correspondent pas.');
      return;
    }

    setLockBusy(true);
    const success = await setAppLockCode(normalizedCode);
    setLockBusy(false);

    if (!success) {
      setLockError(
        wo ? "Mënuma activé code bi léegi." : "Impossible d'activer le code pour le moment."
      );
      return;
    }

    closeLockSheet();
  };

  const handleDisableAppLock = async () => {
    const normalizedCode = lockCode.replace(/\D/g, '');

    if (normalizedCode.length !== 4) {
      setLockError(wo ? 'Bind sa code bu léegi, 4 chiffre.' : 'Entre ton code actuel a 4 chiffres.');
      return;
    }

    setLockBusy(true);
    const success = await disableAppLock(normalizedCode);
    setLockBusy(false);

    if (!success) {
      setLockError(wo ? 'Code bi léegi baaxul.' : 'Le code actuel est incorrect.');
      return;
    }

    closeLockSheet();
  };

  const handleLockNow = () => {
    closeLockSheet();
    lockApp();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.headerCard}>
            <View style={styles.headerBlurOne} />
            <View style={styles.headerBlurTwo} />

            <View style={styles.headerTopRow}>
              <View style={styles.avatarCard}>
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarText}>{firstName.slice(0, 1).toUpperCase()}</Text>
                </View>
                <View style={styles.badgeSparkle}>
                  <MaterialCommunityIcons
                    name="star-four-points"
                    size={12}
                    color={colors.gold}
                  />
                </View>
              </View>

              <View style={styles.headerActions}>
                <Pressable
                  onPress={() => setMenuOpen((prev) => !prev)}
                  style={({ pressed }) => [styles.settingsButton, pressed && styles.pressedScale]}
                  accessibilityRole="button"
                  accessibilityLabel={wo ? 'Ubbi paramet yi' : 'Ouvrir les paramètres'}
                >
                  <Ionicons name="settings-outline" size={18} color={colors.white} />
                </Pressable>
                <View style={styles.securePill}>
                  <Ionicons name="shield-checkmark" size={12} color={colors.white} />
                  <Text style={styles.securePillText}>{wo ? 'Waxtaan wu Aar' : 'Session Sécurisée'}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.headerTitle}>{profileTitle}</Text>
            <Text style={styles.headerSubtitle}>{wo ? 'Sa Bérab bu Sell' : 'Ton Sanctuaire Personnel'}</Text>
          </View>

          <View style={styles.section}>
            <View style={styles.grid2}>
              <ProfileStatCard
                icon="leaf-outline"
                title={wo ? 'Étape gu ngay dund' : 'Étape de vie'}
                value={selectedAge || (wo ? 'Binduwul' : 'Non renseigné')}
                subtitle={wo ? 'Soppi' : 'Modifier'}
                onPress={() => router.push('/onboarding/age' as never)}
              />
              <ProfileStatCard
                icon="heart-outline"
                title={wo ? 'Bànneex' : 'Favoris'}
                value={wo ? `${favorites.length} xibaar` : `${favorites.length} articles`}
                subtitle={wo ? 'Xool' : 'Voir'}
                onPress={() => toggleWithAnimation(setFavoritesOpen, favoritesOpen)}
              />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.grid2}>
              <ProfileStatCard
                icon="fitness-outline"
                title={wo ? 'Sa wer-gi-yaram' : 'Profil santé'}
                value={userProfile.healthConditions[0] || (wo ? 'Amul' : 'Vide')}
                subtitle={wo ? 'Soppi' : 'Modifier'}
                onPress={() => router.push('/edit-profile' as never)}
              />
              <ProfileStatCard
                icon="layers-outline"
                title={wo ? 'Sa xew-xew' : 'Mon contexte'}
                value={selectedNeeds[0] || (wo ? 'Feesalu ko' : 'Non rempli')}
                subtitle={wo ? 'Xool' : 'Voir'}
                onPress={() => router.push('/mon-contexte' as never)}
              />
            </View>
          </View>

          {(selectedGoals.includes('grossesse') ||
            ['pregnant', 'trying', 'difficulty'].includes(userProfile.pregnancyStatus)) && (
            <View style={styles.section}>
              <View style={styles.singleCardWrap}>
                <ProfileStatCard
                  icon="medical-outline"
                  title={wo ? 'Wottu gatt gi' : 'Suivi grossesse'}
                  value={
                    userProfile.pregnancyStatus === 'pregnant'
                      ? wo
                        ? `${userProfile.pregnancyWeeks || '?'} ayubés`
                        : `${userProfile.pregnancyWeeks || '?'} semaines`
                      : userProfile.pregnancyStatus === 'trying'
                        ? wo
                          ? 'Dama seet doom'
                          : 'Projet de grossesse'
                        : userProfile.pregnancyStatus === 'difficulty'
                          ? wo
                            ? 'Jafe-jafe ci am doom'
                            : 'Parcours fertilité'
                          : userProfile.pregnancyStatus === 'postpartum'
                            ? wo
                              ? 'Ginnaaw wasin'
                              : 'Post-partum'
                            : wo
                              ? 'Feesalu ko'
                              : 'À renseigner'
                  }
                  subtitle={
                    userProfile.pregnancyStatus === 'pregnant'
                      ? wo
                        ? 'Xool sa wottu gatt gi, semaine ci semaine'
                        : 'Suis ta grossesse, semaine après semaine'
                      : wo
                        ? 'Bindal sa statut ak sa bés ci profil bi'
                        : 'Ajoute ton statut et ton terme dans le profil'
                  }
                  onPress={() =>
                    router.push((userProfile.pregnancyStatus === 'pregnant' ? '/grossesse' : '/edit-profile') as never)
                  }
                />
              </View>
            </View>
          )}

          <View style={styles.section}>
            <View style={styles.grid2}>
              <ProfileStatCard
                icon="stats-chart-outline"
                title={wo ? 'Statistig yi' : 'Statistiques'}
                value={`${trackingConsistency}%`}
                subtitle={wo ? 'Wottu ci 30 fan' : 'Suivi sur 30 jours'}
                onPress={() => router.push('/suivi' as never)}
              />
              <ProfileStatCard
                icon="calendar-outline"
                title={wo ? 'Kalandar' : 'Calendrier'}
                value={
                  upcomingReminderCount > 0
                    ? wo
                      ? `${upcomingReminderCount} xalaatal`
                      : `${upcomingReminderCount} rappel${upcomingReminderCount > 1 ? 's' : ''}`
                    : wo
                      ? 'Amul xalaatal'
                      : 'Aucun rappel'
                }
                subtitle={wo ? 'Xool' : 'Voir'}
                onPress={() => router.push('/calendrier' as never)}
              />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.grid2}>
              <ProfileStatCard
                icon="school-outline"
                title={wo ? 'Xam-xam' : 'Connaissance'}
                value={wo ? `${knowledgeScore} point` : `${knowledgeScore} points`}
                subtitle={wo ? 'Njaaxum ak fiches' : 'Mythes & fiches'}
                onPress={() => router.push('/mythe-ou-realite' as never)}
              />
              <ProfileStatCard
                icon="gift-outline"
                title={wo ? 'Njariñ yi' : 'Récompenses'}
                value={wo ? 'Bant bu ñuy defe' : 'Tirage au sort'}
                subtitle={wo ? 'Kits, consultations, invitations' : "Kits, consultations, invitations"}
                onPress={() => router.push('/fiches-educatives' as never)}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Pressable
              onPress={toggleDiscreteMode}
              style={[styles.discreteCard, discreteMode && styles.discreteCardActive]}
            >
              <View style={styles.discreteLeft}>
                <View style={[styles.discreteIconWrap, discreteMode && styles.discreteIconWrapActive]}>
                  <Ionicons
                    name="eye-off-outline"
                    size={18}
                    color={discreteMode ? colors.white : colors.deepGreen}
                  />
                </View>
                <View style={styles.discreteTextWrap}>
                  <Text style={[styles.discreteTitle, discreteMode && styles.discreteTitleActive]}>
                    {wo ? 'Mode Nëbbu' : 'Mode Discret'}
                  </Text>
                  <Text style={[styles.discreteDesc, discreteMode && styles.discreteDescActive]}>
                    {wo
                      ? 'Notification yi ak jataay yi ñu wàññi ngir sa suf-sellal'
                      : 'Notifications et contenus adoucis pour plus de confidentialité'}
                  </Text>
                </View>
              </View>

              <View style={[styles.discreteStatusPill, discreteMode && styles.discreteStatusPillActive]}>
                <Text style={[styles.discreteStatusText, discreteMode && styles.discreteStatusTextActive]}>
                  {discreteMode ? (wo ? 'Ànd na' : 'Actif') : 'Off'}
                </Text>
              </View>
            </Pressable>
          </View>

          <View style={styles.section}>
            <View style={styles.discreteCard}>
              <View style={styles.discreteLeft}>
                <View style={styles.discreteIconWrap}>
                  <Ionicons name="text-outline" size={18} color={colors.deepGreen} />
                </View>
                <View style={styles.discreteTextWrap}>
                  <Text style={styles.discreteTitle}>
                    {wo ? 'Sa bindukaay bi' : 'Taille du texte'}
                  </Text>
                  <Text style={styles.discreteDesc}>
                    {wo
                      ? "App bi dafay toppatoo la bindukaay ci paramètres tel bi. Soppi ko fi ngir yombal jàng ci app bi yépp."
                      : "L'application suit déjà la taille de texte réglée sur ton téléphone. Modifie-la dans les réglages d'accessibilité pour lire plus confortablement partout dans l'app."}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() => {
                  void Linking.openSettings();
                }}
                style={styles.textSizeSettingsBtn}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Ubbi paramètres tel bi' : 'Ouvrir les réglages du téléphone'}
              >
                <Text style={styles.textSizeSettingsBtnText}>
                  {wo ? 'Réglages' : 'Réglages'}
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.section}>
            <Pressable
              onPress={openLockSheet}
              style={[styles.discreteCard, appLockEnabled && styles.appLockCardActive]}
            >
              <View style={styles.discreteLeft}>
                <View style={[styles.discreteIconWrap, appLockEnabled && styles.appLockIconWrapActive]}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color={appLockEnabled ? colors.white : colors.deepGreen}
                  />
                </View>
                <View style={styles.discreteTextWrap}>
                  <Text style={[styles.discreteTitle, appLockEnabled && styles.appLockTitleActive]}>
                    {wo ? 'Code bu app bi' : "Code de l'application"}
                  </Text>
                  <Text style={[styles.discreteDesc, appLockEnabled && styles.appLockDescActive]}>
                    {appLockEnabled
                      ? (wo
                          ? "Benn code bu nëbbu di aar léegi ubbite app bi"
                          : "Un code secret protege maintenant l'ouverture de l'app")
                      : (wo
                          ? "Bindal benn code bu nëbbu, 4 chiffre, ngir ubbi app bi"
                          : "Ajoute un code secret a 4 chiffres pour ouvrir l'app")}
                  </Text>
                </View>
              </View>

              <View style={[styles.discreteStatusPill, appLockEnabled && styles.appLockStatusPillActive]}>
                <Text style={[styles.discreteStatusText, appLockEnabled && styles.appLockStatusTextActive]}>
                  {appLockEnabled ? (wo ? 'Ànd na' : 'Actif') : 'Off'}
                </Text>
              </View>
            </Pressable>
          </View>

          <View style={styles.section}>
            <Pressable
              onPress={() => toggleWithAnimation(setFavoritesOpen, favoritesOpen)}
              style={styles.expandHeaderCard}
            >
              <Text style={styles.expandTitle}>{wo ? 'Sama Bànneex' : 'Mes Favoris'}</Text>
              <Animated.View style={{ transform: [{ rotate: rotateFromAnim(favChevron) }] }}>
                <Ionicons name="chevron-down" size={18} color={colors.deepGreen} />
              </Animated.View>
            </Pressable>

            {favoritesOpen && (
              <View style={styles.expandedBodyCard}>
                {favoriteArticles.length === 0 && (
                  <View style={styles.emptyWrap}>
                    <Ionicons name="bookmark-outline" size={20} color={colors.mutedSage} />
                    <Text style={styles.emptyText}>
                      {wo ? 'Amul benn bànneex léegi.' : 'Aucun favori pour le moment.'}
                    </Text>
                  </View>
                )}

                {favoriteArticles.map((article) => (
                  <View key={article.id} style={styles.favoriteRow}>
                    <Pressable
                      style={styles.favoriteTextWrap}
                      onPress={() => router.push(`/bibliotheque/${article.id}` as never)}
                    >
                      <Text style={styles.favoriteTitle}>{article.title}</Text>
                      <Text style={styles.favoriteMeta}>
                        {article.category} · {article.readTime}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => toggleFavorite(article.id)}
                      style={styles.removeBtn}
                      accessibilityRole="button"
                      accessibilityLabel={wo ? 'Dindi ci bànneex' : 'Retirer des favoris'}
                    >
                      <Ionicons name="close" size={16} color={colors.terracotta} />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.notificationsHeaderRow}>
              <Pressable
                style={styles.notificationsHeaderMain}
                onPress={() => toggleWithAnimation(setNotificationsOpen, notificationsOpen)}
              >
                <Text style={styles.expandTitle}>{wo ? 'Xibaar yi' : 'Notifications'}</Text>
                <View style={styles.badgeCount}>
                  <Text style={styles.badgeCountText}>{unreadCount}</Text>
                </View>
                <Animated.View style={{ transform: [{ rotate: rotateFromAnim(notifChevron) }] }}>
                  <Ionicons name="chevron-down" size={18} color={colors.deepGreen} />
                </Animated.View>
              </Pressable>
              <Pressable
                style={styles.notifGearBtn}
                onPress={() => toggleWithAnimation(setPreferencesOpen, preferencesOpen)}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Tànneef xibaar yi' : 'Préférences de notifications'}
              >
                <Ionicons name="settings-outline" size={18} color={colors.deepGreen} />
              </Pressable>
            </View>

            {notificationsOpen && (
              <View style={styles.expandedBodyCard}>
                {cycleNotifications.length === 0 && (
                  <View style={styles.emptyWrap}>
                    <Ionicons name="notifications-outline" size={20} color={colors.mutedSage} />
                    <Text style={styles.emptyText}>
                      {wo ? 'Amul xibaar léegi.' : 'Aucune notification pour le moment.'}
                    </Text>
                  </View>
                )}
                {cycleNotifications.map((item) => (
                  <View key={item.id} style={styles.notifItem}>
                    <View style={styles.notifDot} />
                    <View style={styles.notifTextWrap}>
                      <Text style={styles.notifTitle}>{item.message}</Text>
                      <Text style={styles.notifTime}>
                        {new Date(item.timestamp).toLocaleString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Text>
                    </View>
                  </View>
                ))}
                <Pressable style={styles.clearBtn} onPress={clearNotifications}>
                  <Text style={styles.clearBtnText}>
                    {wo ? 'Fassal xibaar yi' : 'Effacer les notifications'}
                  </Text>
                </Pressable>
              </View>
            )}

            <Pressable
              onPress={() => toggleWithAnimation(setPreferencesOpen, preferencesOpen)}
              style={styles.expandHeaderCard}
            >
              <Text style={styles.expandTitle}>{wo ? 'Tànnal say xalaatal' : 'Choisis tes rappels'}</Text>
              <Animated.View style={{ transform: [{ rotate: rotateFromAnim(prefChevron) }] }}>
                <Ionicons name="chevron-down" size={18} color={colors.deepGreen} />
              </Animated.View>
            </Pressable>

            {preferencesOpen && (
              <View style={[styles.expandedBodyCard, styles.preferencesList]}>
                <NotificationCategoryCard
                  title={wo ? 'Weer gi' : 'Cycle'}
                  description={
                    wo ? 'Xalaatal ci wottu ak fan yu am solo' : 'Rappels de suivi et fenêtres importantes'
                  }
                  enabled={notificationPreferences.cycles}
                  frequency={FREQ_TO_UI[notificationPreferences.frequencies.cycles]}
                  onToggle={() => toggleNotifPref('cycles')}
                  onChangeFrequency={(value) => setNotifFreq('cycles', value)}
                />
                <NotificationCategoryCard
                  title={wo ? 'Garab' : 'Médication'}
                  description={wo ? 'Xalaatal ngir naan garab bu wóor' : 'Rappels de prise et suivi régulier'}
                  enabled={notificationPreferences.contraception}
                  frequency={FREQ_TO_UI[notificationPreferences.frequencies.contraception]}
                  onToggle={() => toggleNotifPref('contraception')}
                  onChangeFrequency={(value) => setNotifFreq('contraception', value)}
                />
                <NotificationCategoryCard
                  title={wo ? 'Wér-gu-yaram' : 'Bien-être'}
                  description={wo ? 'Naan ndox, noppalu ak yaram wu sedd' : 'Hydratation, respiration et repos'}
                  enabled={notificationPreferences.dailyTip}
                  frequency={FREQ_TO_UI[notificationPreferences.frequencies.dailyTip]}
                  onToggle={() => toggleNotifPref('dailyTip')}
                  onChangeFrequency={(value) => setNotifFreq('dailyTip', value)}
                />
                <NotificationCategoryCard
                  title={wo ? 'Jubluwaay yu jëkk' : 'Prédictions'}
                  description={
                    wo
                      ? 'Xalaatal yu jubluji sa weer ak say symptôme'
                      : 'Alertes anticipées basées sur ton cycle et tes symptômes'
                  }
                  enabled={notificationPreferences.predictive}
                  frequency={FREQ_TO_UI[notificationPreferences.frequencies.predictive]}
                  onToggle={() => toggleNotifPref('predictive')}
                  onChangeFrequency={(value) => setNotifFreq('predictive', value)}
                />
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Pressable
              onPress={() => router.push('/orientation-sensible' as never)}
              style={styles.orientationCard}
            >
              <View>
                <Text style={styles.orientationTitle}>
                  {wo ? 'Jubluwaay bu nëbbu' : 'Orientation sensible'}
                </Text>
                <Text style={styles.orientationMeta}>
                  {wo ? 'Xët:' : 'Niveau:'} {sensitiveOrientation.level ?? (wo ? 'Amul' : 'Non défini')}{' '}
                  · {Object.keys(sensitiveOrientation.answers).length}{' '}
                  {wo ? 'tontu' : 'réponses'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.deepGreen} />
            </Pressable>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {wo ? "Taariix jubluwaay yi" : "Historique d'orientation"}
            </Text>
            <OrientationHistory maxItems={5} />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{wo ? 'Sama jiwu' : 'Mes graines'}</Text>
            <View style={styles.groupCard}>
              <ProfileRowItem
                icon="leaf-outline"
                title={wo ? `${seeds.balance} jiwu · ${seeds.level.current.wo}` : `${seeds.balance} graines · niveau ${seeds.level.current.fr}`}
                subtitle={wo ? 'Gis naka ngay am jiwu ak li ngay ci def' : 'Voir comment en gagner et les échanger'}
                onPress={() => router.push('/graines' as never)}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{wo ? 'Sutura' : 'Confidentialité'}</Text>
            <View style={styles.groupCard}>
              <ProfileRowItem
                icon="shield-checkmark-outline"
                title={wo ? 'Sama tànnéef ci sutura' : 'Mes choix de confidentialité'}
                subtitle={wo ? 'Assistante, statistiques, gëstu' : 'Assistante IA, statistiques, recherche'}
                onPress={() => router.push('/mes-choix' as never)}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{wo ? 'Ndimbal' : 'Aide et support'}</Text>
            <View style={styles.groupCard}>
              <ProfileRowItem
                icon="help-circle-outline"
                title={wo ? 'FAQ & Laaj yi' : 'FAQ & Questions'}
                onPress={() => router.push('/faq' as never)}
              />
              <View style={styles.rowDivider} />
              <ProfileRowItem
                icon="book-outline"
                title={wo ? 'Baatujaŋ Wér-gu-yaram' : 'Glossaire Santé'}
                onPress={() => router.push('/glossaire' as never)}
              />
              <View style={styles.rowDivider} />
              <ProfileRowItem
                icon="chatbubble-ellipses-outline"
                title={wo ? 'Sa xalaat & Retour' : 'Suggestions & Feedback'}
                onPress={() => router.push('/feedback' as never)}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{wo ? 'Yoon' : 'Légal'}</Text>
            <View style={styles.groupCard}>
              <ProfileRowItem
                icon="document-text-outline"
                title={wo ? 'Àndandoo yu jëfandikoo' : "Conditions générales d'utilisation"}
                onPress={() => router.push('/cgu' as never)}
              />
              <View style={styles.rowDivider} />
              <ProfileRowItem
                icon="shield-checkmark-outline"
                title={wo ? 'Suf-sellal' : 'Confidentialité'}
                onPress={() => router.push('/confidentialite' as never)}
              />
              <View style={styles.rowDivider} />
              <ProfileRowItem
                icon="business-outline"
                title={wo ? 'Xibaar ci sàrt yi' : 'Mentions légales'}
                onPress={() => router.push('/mentions-legales' as never)}
              />
              <View style={styles.rowDivider} />
              <ProfileRowItem
                icon="mail-outline"
                title={
                  wo
                    ? 'Bindal nu — contact@saxalwer.com'
                    : 'Nous écrire — contact@saxalwer.com'
                }
                onPress={() => Linking.openURL('mailto:contact@saxalwer.com')}
              />
              <View style={styles.rowDivider} />
              <ProfileRowItem
                icon="finger-print-outline"
                title={wo ? 'Sama identifiant technique' : 'Mon identifiant technique'}
                subtitle={
                  anonUserId
                    ? `${anonUserId.slice(0, 8)}… — ${wo ? 'ngir say laaj ci xibaar yi' : 'pour tes demandes sur tes données'}`
                    : wo
                      ? 'Amul fii'
                      : 'Aucun identifiant sur cet appareil'
                }
                onPress={() =>
                  notify(
                    wo ? 'Sama identifiant' : 'Mon identifiant',
                    anonUserId
                      ? `${anonUserId}\n\n${
                          wo
                            ? 'Yónnee ko contact@saxalwer.com ngir laaj gis walla far sa xibaar yi nekk ci sunu serveur.'
                            : "Indique-le à contact@saxalwer.com pour demander l'accès ou la suppression de tes données sur nos serveurs."
                        }`
                      : wo
                        ? 'App bi amul benn identifiant ci serveur bi ci telefon bii.'
                        : "L'application n'a aucun identifiant serveur sur cet appareil."
                  )
                }
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{wo ? 'Denc xibaar yi' : 'Sauvegarde'}</Text>
            <View style={styles.groupCard}>
              <ProfileRowItem
                icon="cloud-upload-outline"
                title={wo ? 'Export sama xibaar yi' : 'Exporter mes données'}
                subtitle={
                  wo
                    ? 'Denc benn fichier ngir jël walla wutsi ci beneen telefon'
                    : 'Garder un fichier de sauvegarde à conserver ou transférer sur un autre appareil'
                }
                onPress={handleExportData}
              />
              <View style={styles.rowDivider} />
              <ProfileRowItem
                icon="cloud-download-outline"
                title={wo ? 'Restorer benn sauvegarde' : 'Importer une sauvegarde'}
                subtitle={
                  wo
                    ? 'Delloosi say xibaar ci benn fichier bu jëkk a export'
                    : 'Restaurer tes données depuis un fichier exporté précédemment'
                }
                onPress={handleImportData}
              />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.legalStrip}>
              <Ionicons name="lock-closed" size={14} color={colors.deepGreen} />
              <Text style={styles.legalText}>
                {wo ? 'Say xibaar ñu nëbbu léegi ci telefon bi.' : 'Vos données restent stockées localement sur cet appareil.'}
              </Text>
            </View>
          </View>

          <View style={styles.sectionBottom}>
            <Pressable style={styles.dangerBtn} onPress={handleEraseData}>
              <Text style={styles.dangerText}>
                {wo ? 'Fassal sama xibaar te génn' : 'Effacer mes données et quitter'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>

        {menuOpen ? (
          <View pointerEvents="box-none" style={styles.menuLayer}>
            <Pressable style={styles.backdrop} onPress={() => setMenuOpen(false)} />
            <Animated.View
              style={[
                styles.settingsMenu,
                {
                  opacity: menuAnim,
                  transform: [
                    {
                      translateY: menuAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-8, 0],
                      }),
                    },
                    {
                      scale: menuAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.97, 1],
                      }),
                    },
                  ],
                },
              ]}
              pointerEvents="auto"
            >
              <ProfileRowItem
                icon="language"
                title={wo ? 'Soppi làkk bi' : 'Changer la langue'}
                subtitle={wo ? 'Wéeru ci Français ak Wolof' : 'Basculer entre Français et Wolof'}
                rightText={language === 'fr' ? 'Français' : 'Wolof'}
                onPress={() => {
                  setLanguage(language === 'fr' ? 'wo' : 'fr');
                  setMenuOpen(false);
                }}
              />
              <ProfileRowItem
                icon="person-outline"
                title={wo ? 'Soppi sama profil' : 'Modifier mon profil'}
                onPress={() => closeMenuAndNavigate('/edit-profile')}
              />
              <ProfileRowItem
                icon="refresh-circle-outline"
                title={wo ? 'Def onboarding bi de-nak' : 'Refaire onboarding'}
                onPress={() => {
                  resetOnboarding();
                  closeMenuAndNavigate('/onboarding/age');
                }}
              />
              <ProfileRowItem
                icon="at-outline"
                title={wo ? 'Turu-mbind ci mbokk yi' : 'Pseudonyme communauté'}
                subtitle={wo ? 'Tànnal walla soppi sa tur' : 'Choisir ou modifier mon pseudo'}
                onPress={() => closeMenuAndNavigate('/login')}
              />
              <ProfileRowItem
                icon="volume-high-outline"
                title={wo ? 'Mode wax' : 'Mode oral'}
                subtitle={wo ? 'Jàngal jataay yi ci baat' : 'Lecture vocale des contenus'}
                rightText={oralMode ? (wo ? 'Ànd na' : 'Actif') : 'Off'}
                onPress={() => {
                  toggleOralMode();
                  setMenuOpen(false);
                }}
              />
            </Animated.View>
          </View>
        ) : null}

        {lockSheetOpen ? (
          <View pointerEvents="box-none" style={styles.lockLayer}>
            <Pressable style={styles.lockBackdrop} onPress={closeLockSheet} />
            <View style={styles.lockSheet}>
              <View style={styles.lockHandle} />
              <Text style={styles.lockSheetTitle}>
                {appLockEnabled
                  ? (wo ? "Sarru app bi" : "Verrouillage de l'app")
                  : (wo ? 'Yokk benn code bu nëbbu' : 'Ajouter un code secret')}
              </Text>
              <Text style={styles.lockSheetSubtitle}>
                {appLockEnabled
                  ? (wo
                      ? 'Bindal sa code bu léegi ngir dindi sarr bi, walla sarru app bi léegi.'
                      : "Entre ton code actuel pour retirer le verrou, ou verrouille immédiatement l'application.")
                  : (wo
                      ? "Tànnal benn code bu nëbbu, 4 chiffre, ngir aar ubbite app bi ci sa telefon."
                      : "Choisis un code secret à 4 chiffres pour protéger l'ouverture de l'app sur cet appareil.")}
              </Text>

              <View style={styles.lockInputGroup}>
                <Text style={styles.lockInputLabel}>
                  {appLockEnabled ? (wo ? 'Code bu léegi' : 'Code actuel') : (wo ? 'Code bu nëbbu' : 'Code secret')}
                </Text>
                <TextInput
                  editable={!lockBusy}
                  keyboardType="number-pad"
                  maxLength={4}
                  onChangeText={(value) => {
                    setLockCode(value.replace(/[^0-9]/g, ''));
                    if (lockError) {
                      setLockError('');
                    }
                  }}
                  placeholder="0000"
                  placeholderTextColor="rgba(74,47,39,0.35)"
                  secureTextEntry
                  style={styles.lockInput}
                  textContentType="oneTimeCode"
                  value={lockCode}
                />
              </View>

              {!appLockEnabled ? (
                <View style={styles.lockInputGroup}>
                  <Text style={styles.lockInputLabel}>{wo ? 'Wóoral code bi' : 'Confirmer le code'}</Text>
                  <TextInput
                    editable={!lockBusy}
                    keyboardType="number-pad"
                    maxLength={4}
                    onChangeText={(value) => {
                      setLockConfirmCode(value.replace(/[^0-9]/g, ''));
                      if (lockError) {
                        setLockError('');
                      }
                    }}
                    placeholder="0000"
                    placeholderTextColor="rgba(74,47,39,0.35)"
                    secureTextEntry
                    style={styles.lockInput}
                    textContentType="oneTimeCode"
                    value={lockConfirmCode}
                  />
                </View>
              ) : null}

              {lockError ? <Text style={styles.lockErrorText}>{lockError}</Text> : null}

              <View style={styles.lockButtonsRow}>
                <Pressable
                  onPress={closeLockSheet}
                  style={({ pressed }) => [styles.lockSecondaryButton, pressed && styles.lockSecondaryButtonPressed]}
                >
                  <Text style={styles.lockSecondaryButtonText}>{wo ? 'Bàyyi' : 'Annuler'}</Text>
                </Pressable>
                <Pressable
                  onPress={() => void (appLockEnabled ? handleDisableAppLock() : handleEnableAppLock())}
                  style={({ pressed }) => [
                    styles.lockPrimaryButton,
                    lockBusy && styles.lockPrimaryButtonDisabled,
                    pressed && !lockBusy ? styles.lockPrimaryButtonPressed : null,
                  ]}
                >
                  <Text style={styles.lockPrimaryButtonText}>
                    {appLockEnabled
                      ? (wo ? 'Dindi code bi' : 'Retirer le code')
                      : (wo ? 'Activé code bi' : 'Activer le code')}
                  </Text>
                </Pressable>
              </View>

              {appLockEnabled ? (
                <Pressable
                  onPress={handleLockNow}
                  style={({ pressed }) => [styles.lockNowButton, pressed && styles.lockNowButtonPressed]}
                >
                  <Ionicons name="lock-closed" size={14} color={colors.deepGreen} />
                  <Text style={styles.lockNowButtonText}>
                    {wo ? 'Sarru léegi' : 'Verrouiller maintenant'}
                  </Text>
                </Pressable>
              ) : null}

              <Text style={styles.lockHintText}>
                {wo ? 'Code bi dafa nëbbu ci sa telefon rekk.' : 'Le code reste stocke localement sur cet appareil.'}
              </Text>
            </View>
          </View>
        ) : null}

      </View>
    </SafeAreaView>
  );
}

export default function ProfilScreen() {
  return <ProfilContent />;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.beige,
  },
  container: {
    flex: 1,
    backgroundColor: colors.beige,
    position: 'relative',
  },
  scrollContent: {
    paddingBottom: 34,
  },
  menuLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 40,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'transparent',
  },
  headerCard: {
    marginHorizontal: 14,
    marginTop: 10,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    paddingBottom: 20,
    backgroundColor: colors.cocoaDark,
    overflow: 'visible',
    zIndex: 25,
  },
  headerBlurOne: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: '#88695D',
    opacity: 0.26,
    top: -30,
    left: -16,
  },
  headerBlurTwo: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#6F544A',
    opacity: 0.25,
    right: -16,
    top: 20,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  avatarCard: {
    width: 74,
    height: 74,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#EFE6D8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.cocoa,
    fontSize: 22,
    fontWeight: '800',
  },
  badgeSparkle: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#EADFCF',
  },
  headerActions: {
    alignItems: 'flex-end',
    gap: 8,
  },
  settingsButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#6C4A40',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressedScale: {
    opacity: 0.85,
  },
  securePill: {
    height: 28,
    borderRadius: 999,
    paddingHorizontal: 10,
    backgroundColor: '#6C4A40',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  securePillText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '700',
  },
  headerTitle: {
    color: colors.white,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.3,
    fontFamily: Fonts.serif,
  },
  headerSubtitle: {
    marginTop: 4,
    color: '#E8D9CE',
    fontSize: 14,
    letterSpacing: 0.2,
  },
  settingsMenu: {
    position: 'absolute',
    top: 68,
    right: 30,
    width: 268,
    borderRadius: 18,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#EEE4D8',
    paddingVertical: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 8,
    zIndex: 40,
  },
  section: {
    paddingHorizontal: 14,
    marginTop: 12,
  },
  singleCardWrap: {
    width: '100%',
  },
  sectionBottom: {
    paddingHorizontal: 14,
    marginTop: 14,
    marginBottom: 24,
  },
  sectionTitle: {
    color: colors.cocoaDark,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
  },
  grid2: {
    flexDirection: 'row',
    gap: 10,
  },
  discreteCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.khaki,
    backgroundColor: colors.white,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  discreteCardActive: {
    backgroundColor: colors.terracotta,
    borderColor: colors.terracotta,
  },
  appLockCardActive: {
    backgroundColor: colors.deepGreen,
    borderColor: colors.deepGreen,
  },
  discreteLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 12,
  },
  discreteIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EEF3F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  discreteIconWrapActive: {
    backgroundColor: 'rgba(255,255,255,0.24)',
  },
  appLockIconWrapActive: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  discreteTextWrap: {
    flex: 1,
  },
  discreteTitle: {
    color: colors.cocoa,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2,
  },
  discreteTitleActive: {
    color: colors.white,
  },
  appLockTitleActive: {
    color: colors.white,
  },
  discreteDesc: {
    color: colors.mutedSage,
    fontSize: 12,
    lineHeight: 17,
  },
  discreteDescActive: {
    color: '#FFF7F2',
  },
  appLockDescActive: {
    color: 'rgba(255,255,255,0.84)',
  },
  discreteStatusPill: {
    minWidth: 54,
    minHeight: 30,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: '#F1E7DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  discreteStatusPillActive: {
    backgroundColor: '#9B4E34',
  },
  appLockStatusPillActive: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  discreteStatusText: {
    color: colors.cocoa,
    fontSize: 12,
    fontWeight: '800',
  },
  textSizeSettingsBtn: {
    minWidth: 54,
    minHeight: 30,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textSizeSettingsBtnText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '800',
  },
  discreteStatusTextActive: {
    color: colors.white,
  },
  appLockStatusTextActive: {
    color: colors.white,
  },
  expandHeaderCard: {
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.khaki,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  expandTitle: {
    color: colors.cocoaDark,
    fontSize: 16,
    fontWeight: '800',
  },
  expandedBodyCard: {
    marginTop: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.khaki,
    backgroundColor: colors.white,
    padding: 12,
    gap: 10,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 4,
  },
  emptyText: {
    color: colors.mutedSage,
    fontSize: 13,
  },
  favoriteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ECE2D6',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  favoriteTextWrap: {
    flex: 1,
  },
  favoriteTitle: {
    fontSize: 14,
    color: colors.cocoa,
    fontWeight: '700',
    marginBottom: 2,
  },
  favoriteMeta: {
    fontSize: 12,
    color: colors.mutedSage,
  },
  removeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FAEFEA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationsHeaderRow: {
    flexDirection: 'row',
    gap: 8,
  },
  notificationsHeaderMain: {
    flex: 1,
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.khaki,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badgeCount: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    backgroundColor: colors.terracotta,
  },
  badgeCountText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '700',
  },
  notifGearBtn: {
    width: 54,
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.khaki,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 60,
    justifyContent: 'flex-end',
  },
  lockBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(26,60,52,0.18)',
  },
  lockSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#FFF9F2',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#E9DCCB',
    gap: 12,
  },
  lockHandle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D7C9B8',
    marginBottom: 4,
  },
  lockSheetTitle: {
    color: colors.cocoaDark,
    fontSize: 20,
    fontWeight: '800',
  },
  lockSheetSubtitle: {
    color: colors.mutedSage,
    fontSize: 13,
    lineHeight: 20,
  },
  lockInputGroup: {
    gap: 6,
  },
  lockInputLabel: {
    color: colors.cocoaDark,
    fontSize: 13,
    fontWeight: '700',
  },
  lockInput: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.khaki,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    color: colors.cocoa,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 6,
  },
  lockErrorText: {
    color: '#8F3529',
    fontSize: 13,
    fontWeight: '700',
  },
  lockButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  lockSecondaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.khaki,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFDFC',
  },
  lockSecondaryButtonPressed: {
    opacity: 0.86,
  },
  lockSecondaryButtonText: {
    color: colors.cocoaDark,
    fontSize: 14,
    fontWeight: '700',
  },
  lockPrimaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.deepGreen,
  },
  lockPrimaryButtonDisabled: {
    opacity: 0.58,
  },
  lockPrimaryButtonPressed: {
    opacity: 0.9,
  },
  lockPrimaryButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '800',
  },
  lockNowButton: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE8E1',
    backgroundColor: '#E8F0EB',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  lockNowButtonPressed: {
    opacity: 0.88,
  },
  lockNowButtonText: {
    color: colors.cocoa,
    fontSize: 14,
    fontWeight: '800',
  },
  lockHintText: {
    color: colors.mutedSage,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ECE2D6',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  notifDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.copper,
  },
  notifTextWrap: {
    flex: 1,
  },
  notifTitle: {
    fontSize: 14,
    color: colors.cocoaDark,
    fontWeight: '700',
  },
  notifTime: {
    marginTop: 2,
    fontSize: 12,
    color: colors.mutedSage,
  },
  clearBtn: {
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F8EEE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    color: colors.terracotta,
    fontWeight: '800',
    fontSize: 13,
  },
  preferencesList: {
    gap: 8,
  },
  orientationCard: {
    minHeight: 64,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.khaki,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orientationTitle: {
    color: colors.cocoaDark,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 3,
  },
  orientationMeta: {
    color: colors.mutedSage,
    fontSize: 12,
  },
  groupCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.khaki,
    backgroundColor: colors.white,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  rowDivider: {
    height: 1,
    backgroundColor: '#EFE6D8',
    marginHorizontal: 12,
  },
  legalStrip: {
    minHeight: 42,
    borderRadius: 14,
    backgroundColor: '#E8F0EB',
    borderWidth: 1,
    borderColor: '#DCE8E1',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  legalText: {
    color: colors.cocoa,
    fontSize: 12,
    fontWeight: '600',
  },
  dangerBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: '#FAEDEA',
    borderWidth: 1,
    borderColor: '#F0D5CC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerText: {
    color: '#8F3529',
    fontSize: 14,
    fontWeight: '800',
  },
});
