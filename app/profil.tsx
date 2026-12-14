import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import OrientationHistory from '../components/OrientationHistory';
import ProfileRowItem from '../components/profile/ProfileRowItem';
import ProfileStatCard from '../components/profile/ProfileStatCard';
import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { useSeeds } from '../context/SeedsContext';
import { ARTICLES } from '../data/articles';
import { secureStorage } from '../utils/secureStorage';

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
    selectedAge,
    selectedNeeds,
    selectedGoals,
    userProfile,
    sensitiveOrientation,
    resetOnboarding,
    knowledgeScore,
    cycleData,
    favorites,
    toggleFavorite,
  } = app;

  const firstName = userProfile.name?.trim().split(/\s+/)[0] || '';
  const wo = language === 'wo';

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

  const [favoritesOpen, setFavoritesOpen] = useState(true);
  const favChevron = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(favChevron, {
      toValue: favoritesOpen ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [favChevron, favoritesOpen]);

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
                  onPress={() => router.push('/parametres' as never)}
                  style={({ pressed }) => [styles.settingsButton, pressed && styles.pressedScale]}
                  accessibilityRole="button"
                  accessibilityLabel={wo ? 'Ubbi Paramètres yi' : 'Ouvrir les paramètres'}
                >
                  <Ionicons name="settings-outline" size={18} color={colors.white} />
                </Pressable>
                <View style={styles.securePill}>
                  <Ionicons name="shield-checkmark" size={12} color={colors.white} />
                  <Text style={styles.securePillText}>{wo ? 'Jokkoo bu kaaraange am' : 'Session Sécurisée'}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.headerTitle}>{profileTitle}</Text>
            <Text style={styles.headerSubtitle}>{wo ? 'Sa bérab bu nëbbu' : 'Ton Sanctuaire Personnel'}</Text>
          </View>

          <View style={styles.section}>
            <View style={styles.grid2}>
              <ProfileStatCard
                icon="leaf-outline"
                title={wo ? 'Fi nga tollu ci sa dund' : 'Étape de vie'}
                value={selectedAge || (wo ? 'Bindu ko' : 'Non renseigné')}
                subtitle={wo ? 'Soppi' : 'Modifier'}
                onPress={() => router.push('/onboarding/age' as never)}
              />
              <ProfileStatCard
                icon="heart-outline"
                title={wo ? 'Li nga denc (favoris)' : 'Favoris'}
                value={wo ? `${favorites.length} article` : `${favorites.length} articles`}
                subtitle={wo ? 'Xool' : 'Voir'}
                onPress={() => toggleWithAnimation(setFavoritesOpen, favoritesOpen)}
              />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.grid2}>
              <ProfileStatCard
                icon="fitness-outline"
                title={wo ? 'Profil wér-gu-yaram' : 'Profil santé'}
                value={userProfile.healthConditions[0] || (wo ? 'Amul' : 'Vide')}
                subtitle={wo ? 'Soppi' : 'Modifier'}
                onPress={() => router.push('/edit-profile' as never)}
              />
              <ProfileStatCard
                icon="layers-outline"
                title={wo ? 'Sama dund' : 'Mon contexte'}
                value={selectedNeeds[0] || (wo ? 'Bindu ko' : 'Non rempli')}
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
                  title={wo ? 'Saytu ëmb' : 'Suivi grossesse'}
                  value={
                    userProfile.pregnancyStatus === 'pregnant'
                      ? wo
                        ? `${userProfile.pregnancyWeeks || '?'} ayubés`
                        : `${userProfile.pregnancyWeeks || '?'} semaines`
                      : userProfile.pregnancyStatus === 'trying'
                        ? wo
                          ? 'Yéeney ëmb'
                          : 'Projet de grossesse'
                        : userProfile.pregnancyStatus === 'difficulty'
                          ? wo
                            ? 'Yoonu man a am doom (fertilité)'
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
                        ? 'Topp sa ëmb, ayubés ci ayubés'
                        : 'Suis ta grossesse, semaine après semaine'
                      : wo
                        ? 'Bindal sa mbir ak sa diirub ëmb ci profil bi'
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
                title={wo ? 'Statistik yi' : 'Statistiques'}
                value={`${trackingConsistency}%`}
                subtitle={wo ? 'Wottu ci 30 fan' : 'Suivi sur 30 jours'}
                onPress={() => router.push('/suivi' as never)}
              />
              <ProfileStatCard
                icon="calendar-outline"
                title={wo ? 'Calendrier' : 'Calendrier'}
                value={
                  upcomingReminderCount > 0
                    ? wo
                      ? `${upcomingReminderCount} fàttali`
                      : `${upcomingReminderCount} rappel${upcomingReminderCount > 1 ? 's' : ''}`
                    : wo
                      ? 'Amul benn fàttali'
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
                value={wo ? `${knowledgeScore} poñ` : `${knowledgeScore} points`}
                subtitle={wo ? 'Mythes & fiches' : 'Mythes & fiches'}
                onPress={() => router.push('/mythe-ou-realite' as never)}
              />
              <ProfileStatCard
                icon="gift-outline"
                title={wo ? 'Ay neexal (récompenses)' : 'Récompenses'}
                value={wo ? 'Tegu (tirage au sort)' : 'Tirage au sort'}
                subtitle={wo ? 'Kits, consultations, invitations' : "Kits, consultations, invitations"}
                onPress={() => router.push('/fiches-educatives' as never)}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Pressable
              onPress={() => toggleWithAnimation(setFavoritesOpen, favoritesOpen)}
              style={styles.expandHeaderCard}
            >
              <Text style={styles.expandTitle}>{wo ? 'Li ma denc (favoris)' : 'Mes Favoris'}</Text>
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
                      {wo ? 'Dencagulo dara.' : 'Aucun favori pour le moment.'}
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
                      accessibilityLabel={wo ? 'Dindi ko ci li ma denc' : 'Retirer des favoris'}
                    >
                      <Ionicons name="close" size={16} color={colors.terracotta} />
                    </Pressable>
                  </View>
                ))}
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
                  {wo ? 'Orientation sensible' : 'Orientation sensible'}
                </Text>
                <Text style={styles.orientationMeta}>
                  {wo ? 'Dayo :' : 'Niveau:'} {sensitiveOrientation.level ?? (wo ? 'Amul' : 'Non défini')}{' '}
                  · {Object.keys(sensitiveOrientation.answers).length}{' '}
                  {wo ? 'tontu' : 'réponses'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.deepGreen} />
            </Pressable>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {wo ? "Jubbal yi weesu" : "Historique d'orientation"}
            </Text>
            <OrientationHistory maxItems={5} />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{wo ? 'Samay doomi jiwu (graines)' : 'Mes graines'}</Text>
            <View style={styles.groupCard}>
              <ProfileRowItem
                icon="leaf-outline"
                title={wo ? `${seeds.balance} doomi jiwu · ${seeds.level.current.wo}` : `${seeds.balance} graines · niveau ${seeds.level.current.fr}`}
                subtitle={wo ? 'Gis naka ngay leen ame ak li nga leen man a weccee' : 'Voir comment en gagner et les échanger'}
                onPress={() => router.push('/graines' as never)}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{wo ? 'Sama profil' : 'Mon profil'}</Text>
            <View style={styles.groupCard}>
              <ProfileRowItem
                icon="person-outline"
                title={wo ? 'Soppi sama profil' : 'Modifier mon profil'}
                onPress={() => router.push('/edit-profile' as never)}
              />
              <View style={styles.rowDivider} />
              <ProfileRowItem
                icon="at-outline"
                title={wo ? 'Tur bu nëbbu ci mbootaay mi' : 'Pseudonyme communauté'}
                subtitle={wo ? 'Tànn walla soppi sama tur bu nëbbu' : 'Choisir ou modifier mon pseudo'}
                onPress={() => router.push('/login' as never)}
              />
              <View style={styles.rowDivider} />
              <ProfileRowItem
                icon="refresh-circle-outline"
                title={wo ? 'Defaraat dalal bi (onboarding)' : "Refaire l'accueil (onboarding)"}
                onPress={() => {
                  resetOnboarding();
                  router.push('/onboarding/age' as never);
                }}
              />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.groupCard}>
              <ProfileRowItem
                icon="settings-outline"
                title={wo ? 'Paramètres yi' : 'Paramètres'}
                subtitle={wo ? 'Code, làkk, mode yi, yégle yi, xibaar yi' : 'Code, langue, modes, notifications, données'}
                onPress={() => router.push('/parametres' as never)}
              />
            </View>
          </View>
        </ScrollView>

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
    fontSize: 19,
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
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    marginTop: 4,
    color: '#E8D9CE',
    fontSize: 14,
    letterSpacing: 0.2,
  },
  section: {
    paddingHorizontal: 14,
    marginTop: 12,
  },
  singleCardWrap: {
    width: '100%',
  },
  sectionTitle: {
    color: colors.cocoaDark,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 8,
  },
  grid2: {
    flexDirection: 'row',
    gap: 10,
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
});
