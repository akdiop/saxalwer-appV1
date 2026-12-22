import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';
import ScreenHeader from '../../components/ScreenHeader';
import SafeAreaView from '../../components/SafeAreaView';

import CommunityTestimonials from '../../components/CommunityTestimonials';
import NoticeCard from '../../components/NoticeCard';
import {
    COMMUNITY_COLORS,
    CommunityProfile,
    DEFAULT_COMMUNITY_PROFILE,
    isRoomAllowed,
    roomsForAudience,
} from '../../data/community';
import {
  communityHasRemoteApi,
  ensureCommunityProfile,
  generateCommunityPseudonym,
  getCommunitySession,
  loadRoomMessages,
  saveCommunityProfile,
} from '../../utils/communityApi';
import { useApp } from '../../context/appcontext';
import { useSpeak } from '../../hooks/usespeak';
import { useCommunityAudience } from '../../hooks/useCommunityAudience';

const TEXT = {
  fr: {
    title: 'Espace de discussion',
    subtitle: 'Connecte-toi avec des femmes qui te comprennent',
    secureTitle: 'Espace sécurisé et confidentiel',
    secureDesc:
      "Tes échanges sont privés. Tu peux choisir d'être anonyme. Signale tout message inapproprié.",
    thematic: 'Salons thématiques',
    profileTitle: 'Profil communautaire',
    profileDesc: 'Choisis ce que tu partages avec la communauté',
    pseudoLabel: 'Pseudonyme (optionnel)',
    pseudoPlaceholder: 'Ex: BaobabCalme247',
    pseudoHint:
      'Si tu laisses ce champ vide, un pseudonyme local sera généré automatiquement. Tu peux le modifier à tout moment. Dans les salons en ligne, un pseudonyme différent t’est attribué dans chaque salon pour protéger ton anonymat.',
    visibleInfo: 'Informations visibles',
    showAge: 'Afficher mon âge',
    showSituation: 'Afficher ma situation',
    showNeeds: 'Afficher mes besoins',
    empty: 'Non renseigné',
    emptyFemale: 'Non renseignée',
    privacyHint:
      "Ces informations sont facultatives et t'aident à te connecter avec d'autres femmes dans des situations similaires. Tu peux les modifier à tout moment.",
    save: 'Enregistrer',
    matchingTitle: 'Matching intelligent',
    matchingDesc:
      'Découvre des profils et salons proches de ton vécu : âge, situation, besoins et sujets de santé.',
    matchingWhy: 'Pourquoi on te les suggère',
    socialSafeTitle: 'Modération active',
    socialSafeDesc:
      'Règles claires, signalement rapide et surveillance continue pour protéger les échanges.',
    moderationItems: [
      'Signalement simple des messages inappropriés',
      'Protection de l’anonymat et des données partagées',
      'Tolérance zéro pour les jugements, insultes et pressions',
    ],
    sixRoomsTitle: '6 salons thématiques',
    sixRoomsDesc:
      'Endométriose, contraception, maternité, ménopause, intimité et soutien émotionnel.',
    teenRoomsTitle: '3 salons pour les 15-17 ans',
    teenRoomsDesc:
      'Règles et corps, questions santé, écoute et entraide : des salons réservés aux filles de ton âge.',
    offlineTitle: 'Mode hors ligne',
    offlineDesc:
      'Tu peux continuer à lire les salons. Les nouveaux messages partiront dès le retour de la connexion.',
    localOnlyTitle: 'Mode local',
    localOnlyDesc:
      'Cette version conserve les échanges de communauté sur cet appareil.',
    suggestedForYou: 'Suggestions pour toi',
    ageGateTitle: 'Avant d’entrer : as-tu 18 ans ou plus ?',
    ageGateDesc:
      'Les salons sont séparés par âge pour protéger les plus jeunes. Les salons pour adultes sont réservés aux 18 ans et plus ; les 15-17 ans ont leurs propres salons. Réponds honnêtement : sur ce téléphone, une réponse « 15-17 ans » ne pourra passer aux salons adultes que trois ans plus tard.',
    ageGateTeen: 'Non, j’ai entre 15 et 17 ans',
    ageGateAdult: 'Oui, j’ai 18 ans ou plus',
    ageGateUnder15: 'J’ai moins de 15 ans',
    teenRedirectTitle: 'Salons 15-17 ans',
    teenRedirectDesc: 'Tu as accès aux salons réservés aux filles de 15 à 17 ans, modérés avant publication.',
    under15Title: 'Communauté réservée aux 15 ans et plus',
    under15Desc:
      'Tu peux continuer à utiliser le reste de SaxalWér : les fiches santé et l’assistante. En cas de danger, appelle le 1515 (gratuit).',
    bannedTitle: 'Accès suspendu',
    bannedDesc: 'L’accès aux salons a été suspendu pour ce compte par la modération.',
    lockedTitle: 'Salons fermés sur ce compte',
    lockedDesc:
      'Ce compte avait d’abord indiqué 18 ans ou plus. Pour protéger les plus jeunes, il ne peut pas passer aux salons 15-17 ans. Si tu t’es trompée, tu peux repartir de zéro : Paramètres, « Effacer toutes mes données » (tout sera effacé de ce téléphone), puis indique ton âge à nouveau.',
    moderationLinkTitle: 'Modération des salons',
    moderationLinkDesc: 'Messages en attente de validation.',
    openRoom: 'Ouvrir',
    similarProfiles: 'Profils similaires',
    ageLabel: 'Âge',
    situationLabel: 'Situation',
    needsLabel: 'Besoins',
  },
  wo: {
    title: 'Bérebu waxtaan',
    subtitle: 'Jokkool ak jigéen ñu la xam',
    secureTitle: 'Bérab bu kaaraange am te sutura',
    secureDesc: 'Say waxtaan, ci sutura lañu. Mën nga nëbb sa tur. Yégal bépp bataaxal bu jaaduwul.',
    thematic: 'Salon yi ci ay mbir',
    profileTitle: 'Profil communautaire',
    profileDesc: 'Tànnal li ngay séddoo ak mbootaay mi',
    pseudoLabel: 'Tur bu nëbbu (pseudonyme, su la neexee)',
    pseudoPlaceholder: 'Misaal: BaobabCalme247',
    // Phrase ajoutée en wolof : à valider.
    pseudoHint:
      'Soo bindul dara fii, app bi dina la sosal ab tur bu nëbbu. Mën nga ko soppi saa su la neexee. Ci salons yi ci internet, salon bu nekk dañu la ciy jox pseudonyme bu wuute ngir aar sa sutura.',
    visibleInfo: 'Xibaar yi ñuy gis',
    showAge: 'Wone sama at',
    showSituation: 'Wone sama mbir',
    showNeeds: 'Wone li ma soxla',
    empty: 'Bindu ko',
    emptyFemale: 'Amul',
    privacyHint:
      'Xibaar yii, warul, waaye dañu lay dimbali nga jokkoo ak yeneen jigéen ñu nekk ci mbir yu mel ni yaw. Mën nga leen soppi saa su la neexee.',
    save: 'Denc',
    matchingTitle: 'Méngale gu xereñ',
    matchingDesc:
      'Gis ay profil ak ay salon yu jege sa dund : at, mbir, aajo ak mbiri wér-gu-yaram.',
    matchingWhy: 'Lu tax ñu la koy digal',
    socialSafeTitle: 'Am na ñuy saytu',
    socialSafeDesc:
      'Sàrt yu leer, yégal bu gaaw ak saytu bu dul dakk ngir aar waxtaan yi.',
    moderationItems: [
      'Yégal bu yomb ngir bataaxal yu jaaduwul',
      'Aar tur yu nëbbu yi ak xibaar yi ñuy séddoo',
      'Duñu nangu mukk ñuy àtte, saaga walla sëkk keneen',
    ],
    sixRoomsTitle: '6 salons thématiques',
    sixRoomsDesc:
      'Endométriose, contraception, nekk yaay, ménopause, dund gu nëbbu ak ndimbal ci xel.',
    // Wolof à valider.
    teenRoomsTitle: '3 salons ngir ñi am 15 ba 17 at',
    teenRoomsDesc:
      'Règles ak yaram, laaj yu wér-gu-yaram, déglu ak jappale : salons yu ñu jagleel janq yu am sa at.',
    offlineTitle: 'Mode hors ligne',
    offlineDesc:
      'Mën nga wéy di jàng salon yi. Bataaxal yu bees yi dinañu dem bu internet bi dellusee.',
    localOnlyTitle: 'Mode local',
    localOnlyDesc:
      'Ci sumb bii, waxtaani mbootaay mi ci telefon bii lañuy des.',
    suggestedForYou: 'Li ñu la digal',
    // Wolof à valider.
    // Wolof à valider (confirmation d'âge).
    ageGateTitle: 'Bala ngay dugg : ndax am nga 18 at walla lu ko ëpp ?',
    ageGateDesc:
      'Salon yi dañu leen xaajale ci at ngir aar ñi gën a ndaw. Salon yu mag ñi, ñi am 18 at walla lu ko ëpp rekk ; ñi am 15 ba 17 at am nañu seen salon. Waxal dëgg : doo ko mën a soppi ngir yokk sa at ci telefon bii.',
    ageGateTeen: 'Déedéet, am naa 15 ba 17 at',
    ageGateAdult: 'Waaw, am naa 18 at walla lu ko ëpp',
    ageGateUnder15: 'Amaguma 15 at',
    teenRedirectTitle: 'Salon yu 15 ba 17 at',
    teenRedirectDesc: 'Mën nga dugg ci salon yi ñu jagleel janq yi am 15 ba 17 at ; ñu ngi leen saytu bala ñu leen di won.',
    under15Title: 'Mbooloo mi, ñi am 15 at ak lu ko ëpp rekk',
    under15Desc:
      'Mën nga jëfandikoo li des ci SaxalWér : xibaar yi ci wér-gi-yaramu ak ndimbal li. Su am musiba, wootal 1515 (amul fey).',
    bannedTitle: 'Dugg gi dakk na',
    bannedDesc: 'Ñiy saytu dakkal nañu dugg ci salon yi ci kont bii.',
    // Wolof à valider.
    lockedTitle: 'Salon yi tëju nañu ci kont bii',
    lockedDesc:
      'Kont bii wax na ci njëlbéen ne am na 18 at walla lu ko ëpp. Ngir aar ndaw ñi, mënul dugg ci salon yu 15 ba 17 at. Soo juumee, mën nga tàmbaliwaat : Paramètres, « Far sama xibaar yépp » (lépp dina far ci telefon bii), te nga waxaat sa at.',
    moderationLinkTitle: 'Saytu salon yi',
    moderationLinkDesc: 'Bataaxal yu ngi xaar ñu leen nangu.',
    openRoom: 'Ubbi',
    similarProfiles: 'Profil yu mel ni yaw',
    ageLabel: 'At',
    situationLabel: 'Mbir',
    needsLabel: 'Aajo',
  },
} as const;

type MatchCard = {
  id: string;
  title: string;
  subtitle: string;
  reason: string;
  roomId: string;
  color: string;
  iconName: React.ComponentProps<typeof Ionicons>['name'];
};

export default function CommunityRoomsScreen() {
  const router = useRouter();
  const {
    language,
    oralMode,
    selectedAge,
    lifeSituation,
    selectedNeeds,
    userProfile,
    isOffline,
    followedRooms,
    toggleFollowRoom,
    roomLastSeen,
  } = useApp();
  const { speak } = useSpeak();

  const copy = TEXT[language];
  // Cloisonnement par âge (aussi appliqué par le serveur) : 15-17 ans ou âge
  // inconnu -> salons ados uniquement ; adultes -> salons adultes uniquement.
  const { audience, declareAge, needsAgeConfirmation, underMinimumAge } = useCommunityAudience();
  const [declaringAge, setDeclaringAge] = useState(false);
  const handleDeclareAge = async (range: '15-17' | '18-24' | 'under15') => {
    if (declaringAge) {
      return;
    }
    setDeclaringAge(true);
    try {
      await declareAge(range);
    } finally {
      setDeclaringAge(false);
    }
  };
  const visibleRooms = useMemo(() => roomsForAudience(audience), [audience]);
  // Accès à l'écran de modération : seulement si le serveur l'indique (les
  // RPC de modération revérifient le rôle de toute façon).
  const [isModerator, setIsModerator] = useState(false);
  useEffect(() => {
    let active = true;
    if (isOffline) {
      return undefined;
    }
    getCommunitySession()
      .then((session) => {
        if (active) {
          setIsModerator(session?.isModerator === true);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [isOffline]);
  const visibleFollowedRooms = useMemo(
    () => followedRooms.filter((roomId) => isRoomAllowed(roomId, audience)),
    [audience, followedRooms]
  );
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [communityProfile, setCommunityProfile] = useState<CommunityProfile>(DEFAULT_COMMUNITY_PROFILE);
  const [unreadByRoom, setUnreadByRoom] = useState<Record<string, number>>({});

  useEffect(() => {
    ensureCommunityProfile()
      .then(setCommunityProfile)
      .catch(() => setCommunityProfile(DEFAULT_COMMUNITY_PROFILE));
  }, []);

  // Une "bulle" de notification pour les sujets suivis : on ne pousse rien
  // en arriere-plan (pas d'infra push cote app), mais a chaque ouverture de
  // l'espace discussion on recompte les messages recus depuis la derniere
  // visite de chaque salon suivi.
  useEffect(() => {
    let active = true;

    const checkFollowedRooms = async () => {
      const entries = await Promise.all(
        visibleFollowedRooms.map(async (roomId) => {
          try {
            const messages = await loadRoomMessages(roomId, { offline: isOffline });
            const lastSeen = roomLastSeen[roomId] ?? 0;
            const unread = messages.filter((message) => message.timestamp > lastSeen).length;
            return [roomId, unread] as const;
          } catch {
            return [roomId, 0] as const;
          }
        })
      );

      if (active) {
        setUnreadByRoom(Object.fromEntries(entries));
      }
    };

    if (visibleFollowedRooms.length > 0) {
      checkFollowedRooms();
    } else {
      setUnreadByRoom({});
    }

    return () => {
      active = false;
    };
  }, [visibleFollowedRooms, isOffline, roomLastSeen]);

  const needsSummary = useMemo(() => {
    if (!selectedNeeds || selectedNeeds.length === 0) {
      return copy.empty;
    }

    return selectedNeeds.join(', ');
  }, [copy.empty, selectedNeeds]);

  const localizedSituation = useMemo(() => {
    if (!lifeSituation) {
      return copy.emptyFemale;
    }

    const labels = {
      curious: language === 'fr' ? 'Découverte' : 'Xam-xam',
      cycles: language === 'fr' ? 'Cycle & règles' : 'Cycle ak règle',
      contraception: language === 'fr' ? 'Contraception' : 'Contraception',
      pregnant: language === 'fr' ? 'Grossesse' : 'Gàtt',
      trying: language === 'fr' ? 'Projet de grossesse' : 'Xalaat doom',
      postpartum: language === 'fr' ? 'Post-partum' : 'Ginnaaw wasin',
      menopause: language === 'fr' ? 'Ménopause' : 'Ménopause',
      general: language === 'fr' ? 'Santé générale' : 'Wér gu yëpp',
      'prefer-not-say': copy.emptyFemale,
    } as const;

    return labels[lifeSituation] ?? lifeSituation;
  }, [copy.emptyFemale, language, lifeSituation]);

  const suggestedMatches = useMemo<MatchCard[]>(() => {
    const matches: MatchCard[] = [];

    const addMatch = (roomId: string, title: string, subtitle: string, reason: string, color: string, iconName: MatchCard['iconName']) => {
      if (!matches.some((item) => item.roomId === roomId)) {
        matches.push({ id: `${roomId}-${matches.length}`, roomId, title, subtitle, reason, color, iconName });
      }
    };

    if (lifeSituation === 'trying' || selectedNeeds.some((need) => /grossesse|fertilit|matern/i.test(need))) {
      addMatch(
        'maternite',
        language === 'fr' ? 'Projet maternel' : 'Xalaat ci yaay',
        language === 'fr' ? 'Échanger avec des femmes en désir ou projet de grossesse.' : 'Waxtaan ak jigéen yu am bëgg-bëgg walla projet gàtt.',
        language === 'fr' ? 'Basé sur ton intérêt pour la maternité et la fertilité.' : 'Mi ngi aju ci sa soxla maternité ak fertilité.',
        COMMUNITY_COLORS.gold,
        'sparkles-outline'
      );
    }

    if (lifeSituation === 'menopause' || selectedAge === '50+') {
      addMatch(
        'menopause',
        language === 'fr' ? 'Transitions et ménopause' : 'Jall yi ak ménopause',
        language === 'fr' ? 'Un espace calme pour parler bouffées, sommeil et confort.' : 'Bereb bu dal ngir wax bouffées, nelaw ak jàmm.',
        language === 'fr' ? 'Basé sur ta tranche d’âge ou ton étape de vie.' : 'Mi ngi aju ci sa at walla sa étape de vie.',
        COMMUNITY_COLORS.green2,
        'leaf-outline'
      );
    }

    if (selectedNeeds.some((need) => /douleur|endom|sympt/i.test(need)) || userProfile.healthConditions.includes('endometriosis')) {
      addMatch(
        'endometriose',
        language === 'fr' ? "Douleurs et endométriose" : 'Mettit ak endométriose',
        language === 'fr' ? 'Partager des repères utiles avec des femmes concernées.' : 'Sédd repères yu jariñ ak jigéen yu ko dund.',
        language === 'fr' ? 'Basé sur les douleurs ou symptômes que tu as indiqués.' : 'Mi ngi aju ci metit walla xàmmiukaay yi nga wax.',
        COMMUNITY_COLORS.terracotta,
        'heart-outline'
      );
    }

    if (selectedNeeds.some((need) => /contracep|planning/i.test(need)) || lifeSituation === 'contraception') {
      addMatch(
        'contraception',
        language === 'fr' ? 'Contraception et choix' : 'Contraception ak tànn',
        language === 'fr' ? 'Comparer les méthodes avec des retours d’expérience.' : 'Melooy méthodes yi ak dégg seede yu dund.',
        language === 'fr' ? 'Basé sur ton contexte de contraception.' : 'Mi ngi aju ci sa mbirum contraception.',
        COMMUNITY_COLORS.deepGreen,
        'shield-checkmark-outline'
      );
    }

    addMatch(
      'soutien',
      language === 'fr' ? 'Écoute et soutien' : 'Déglu ak ndimbal',
      language === 'fr' ? 'Pour trouver un espace doux, anonyme et bienveillant.' : 'Ngir am bereb bu lewet, anonyme te am yërmandé.',
      language === 'fr' ? 'Toujours utile quand on veut être comprise sans jugement.' : 'Dafa jariñ saa su nekk bu nit bëggee ñu ko dégg te xastewul.',
      COMMUNITY_COLORS.cacao,
      'people-outline'
    );

    if (audience === 'none' || audience === 'banned' || audience === 'locked') {
      // Aucun salon accessible : aucune suggestion.
      return [];
    }

    if (audience === 'teen') {
      // Aucune suggestion de salon adulte pour une 15-17 ans.
      const teenRoom = visibleRooms.find((room) => room.id === 'ados-soutien') ?? visibleRooms[0];
      return teenRoom
        ? [{
            id: `${teenRoom.id}-0`,
            roomId: teenRoom.id,
            title: language === 'fr' ? teenRoom.titleFr : teenRoom.titleWo,
            subtitle: language === 'fr' ? teenRoom.descFr : teenRoom.descWo,
            // Wolof à valider.
            reason: language === 'fr' ? 'Un salon réservé aux filles de ton âge.' : 'Salon bu ñu jagleel janq yu am sa at.',
            color: teenRoom.color,
            iconName: 'people-outline' as const,
          }]
        : [];
    }

    return matches.slice(0, 3);
  }, [audience, language, lifeSituation, selectedAge, selectedNeeds, userProfile.healthConditions, visibleRooms]);

  const visibleProfileSignals = useMemo(() => {
    return [
      { label: copy.ageLabel, value: selectedAge ?? copy.empty },
      { label: copy.situationLabel, value: localizedSituation },
      { label: copy.needsLabel, value: needsSummary },
    ];
  }, [copy.ageLabel, copy.empty, copy.needsLabel, copy.situationLabel, localizedSituation, needsSummary, selectedAge]);

  const saveProfile = async () => {
    const nextProfile = await saveCommunityProfile({
      ...communityProfile,
      pseudonym: communityProfile.pseudonym.trim() || generateCommunityPseudonym(),
    });
    setCommunityProfile(nextProfile);
    setShowProfileSettings(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <ScreenHeader style={{ flex: 1 }} title={copy.title} subtitle={copy.subtitle} />

          <Pressable
            onPress={() => setShowProfileSettings(true)}
            style={styles.headerCircleButtonCopper}
            accessibilityRole="button"
            accessibilityLabel={language === 'fr' ? 'Réglages du profil' : 'Paramètres bu profil'}
          >
            <Ionicons name="settings-outline" size={19} color={COMMUNITY_COLORS.warmWhite} />
          </Pressable>

          {oralMode ? (
            <Pressable
              onPress={() => speak(copy.title)}
              style={[styles.headerCircleButtonCopper, styles.headerCircleButtonVoice]}
              accessibilityRole="button"
              accessibilityLabel={language === 'fr' ? 'Écouter le titre' : 'Dégluu tur bi'}
            >
              <Ionicons name="volume-high-outline" size={19} color={COMMUNITY_COLORS.warmWhite} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.privacyNotice}>
            <Ionicons name="lock-closed-outline" size={20} color={COMMUNITY_COLORS.deepGreen} style={styles.noticeIcon} />
            <View style={styles.noticeTextWrap}>
              <Text style={styles.noticeTitle}>{copy.secureTitle}</Text>
              <Text style={styles.noticeDesc}>{copy.secureDesc}</Text>
            </View>
          </View>

          {(!communityHasRemoteApi || isOffline) ? (
            <NoticeCard
              title={communityHasRemoteApi ? copy.offlineTitle : copy.localOnlyTitle}
              description={communityHasRemoteApi ? copy.offlineDesc : copy.localOnlyDesc}
              iconName={communityHasRemoteApi ? 'cloud-offline-outline' : 'phone-portrait-outline'}
              accentColor={communityHasRemoteApi ? COMMUNITY_COLORS.copper : COMMUNITY_COLORS.deepGreen}
              style={styles.syncNotice}
              liveRegion={isOffline}
            />
          ) : null}

          {isModerator ? (
            <Pressable
              onPress={() => router.push('/communaute/moderation' as never)}
              accessibilityRole="button"
              accessibilityLabel={copy.moderationLinkTitle}
            >
              <NoticeCard
                title={copy.moderationLinkTitle}
                description={copy.moderationLinkDesc}
                iconName="shield-checkmark-outline"
                accentColor={COMMUNITY_COLORS.deepGreen}
                style={styles.syncNotice}
              />
            </Pressable>
          ) : null}

          {needsAgeConfirmation && audience !== 'banned' && audience !== 'locked' ? (
            <View style={styles.featurePanel} accessibilityRole="summary">
              <Text style={styles.featureTitle} accessibilityRole="header">{copy.ageGateTitle}</Text>
              <Text style={styles.featureDesc}>{copy.ageGateDesc}</Text>
              <Pressable
                onPress={() => handleDeclareAge('18-24')}
                disabled={declaringAge}
                style={styles.saveButton}
                accessibilityRole="button"
              >
                <Text style={styles.saveButtonText}>{copy.ageGateAdult}</Text>
              </Pressable>
              <Pressable
                onPress={() => handleDeclareAge('15-17')}
                disabled={declaringAge}
                style={styles.saveButton}
                accessibilityRole="button"
              >
                <Text style={styles.saveButtonText}>{copy.ageGateTeen}</Text>
              </Pressable>
              <Pressable
                onPress={() => handleDeclareAge('under15')}
                disabled={declaringAge}
                style={styles.saveButton}
                accessibilityRole="button"
              >
                <Text style={styles.saveButtonText}>{copy.ageGateUnder15}</Text>
              </Pressable>
            </View>
          ) : null}

          {underMinimumAge && audience !== 'banned' && audience !== 'locked' ? (
            <NoticeCard
              title={copy.under15Title}
              description={copy.under15Desc}
              iconName="information-circle-outline"
              accentColor={COMMUNITY_COLORS.deepGreen}
              style={styles.syncNotice}
            />
          ) : null}

          {audience === 'teen' ? (
            <NoticeCard
              title={copy.teenRedirectTitle}
              description={copy.teenRedirectDesc}
              iconName="shield-checkmark-outline"
              accentColor={COMMUNITY_COLORS.deepGreen}
              style={styles.syncNotice}
            />
          ) : null}

          {audience === 'locked' ? (
            <NoticeCard
              title={copy.lockedTitle}
              description={copy.lockedDesc}
              iconName="lock-closed-outline"
              accentColor={COMMUNITY_COLORS.terracotta}
              style={styles.syncNotice}
            />
          ) : null}

          {audience === 'banned' ? (
            <NoticeCard
              title={copy.bannedTitle}
              description={copy.bannedDesc}
              iconName="lock-closed-outline"
              accentColor={COMMUNITY_COLORS.terracotta}
              style={styles.syncNotice}
            />
          ) : null}

          <Text style={styles.thematicTitle}>{copy.thematic}</Text>

          <View style={styles.roomsWrap}>
            {visibleRooms.map((room) => (
              <Pressable
                key={room.id}
                onPress={() => {
                  router.push(`/communaute/${room.id}` as never);
                  if (oralMode) {
                    speak(language === 'fr' ? room.titleFr : room.titleWo);
                  }
                }}
                style={({ pressed }) => [
                  styles.roomCard,
                  { borderColor: `${room.color}40` },
                  pressed && styles.roomCardPressed,
                ]}
              >
                <View style={[styles.roomIconWrap, { backgroundColor: `${room.color}22` }]}>
                  <Ionicons name={room.iconName} size={24} color={room.color} />
                  {unreadByRoom[room.id] > 0 ? (
                    <View style={styles.roomUnreadBubble}>
                      <Text style={styles.roomUnreadBubbleText}>
                        {unreadByRoom[room.id] > 9 ? '9+' : unreadByRoom[room.id]}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.roomTextWrap}>
                  <Text style={styles.roomTitle}>{language === 'fr' ? room.titleFr : room.titleWo}</Text>
                  <Text style={styles.roomDesc}>{language === 'fr' ? room.descFr : room.descWo}</Text>
                </View>

                <Pressable
                  onPress={(event) => {
                    event.stopPropagation();
                    toggleFollowRoom(room.id);
                  }}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={
                    followedRooms.includes(room.id) ? 'Ne plus suivre ce salon' : 'Suivre ce salon'
                  }
                  style={styles.followButton}
                >
                  <Ionicons
                    name={followedRooms.includes(room.id) ? 'notifications' : 'notifications-outline'}
                    size={20}
                    color={followedRooms.includes(room.id) ? room.color : `${COMMUNITY_COLORS.cacao}66`}
                  />
                </Pressable>
              </Pressable>
            ))}
          </View>

          <CommunityTestimonials />

          <View style={styles.featurePanel}>
            <View style={styles.featurePanelHeader}>
              <View style={[styles.featureIconWrap, { backgroundColor: 'rgba(26,60,52,0.10)' }]}>
                <Ionicons name="grid-outline" size={18} color={COMMUNITY_COLORS.deepGreen} />
              </View>
              <View style={styles.featureTextWrap}>
                <Text style={styles.featureTitle}>
                  {audience === 'teen' ? copy.teenRoomsTitle : copy.sixRoomsTitle}
                </Text>
                <Text style={styles.featureDesc}>
                  {audience === 'teen' ? copy.teenRoomsDesc : copy.sixRoomsDesc}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.featurePanel}>
            <View style={styles.featurePanelHeader}>
              <View style={[styles.featureIconWrap, { backgroundColor: 'rgba(194,106,61,0.10)' }]}>
                <Ionicons name="git-network-outline" size={18} color={COMMUNITY_COLORS.copper} />
              </View>
              <View style={styles.featureTextWrap}>
                <Text style={styles.featureTitle}>{copy.matchingTitle}</Text>
                <Text style={styles.featureDesc}>{copy.matchingDesc}</Text>
              </View>
            </View>

            <Text style={styles.matchingSectionTitle}>{copy.suggestedForYou}</Text>
            <View style={styles.matchCardsWrap}>
              {suggestedMatches.map((match) => (
                <Pressable
                  key={match.id}
                  onPress={() => router.push(`/communaute/${match.roomId}` as never)}
                  style={[styles.matchCard, { borderColor: `${match.color}38` }]}
                >
                  <View style={[styles.matchIconWrap, { backgroundColor: `${match.color}18` }]}>
                    <Ionicons name={match.iconName} size={18} color={match.color} />
                  </View>
                  <View style={styles.matchBody}>
                    <Text style={styles.matchTitle}>{match.title}</Text>
                    <Text style={styles.matchSubtitle}>{match.subtitle}</Text>
                    <Text style={styles.matchReasonLabel}>{copy.matchingWhy}</Text>
                    <Text style={styles.matchReason}>{match.reason}</Text>
                  </View>
                  <View style={styles.matchActionPill}>
                    <Text style={styles.matchActionText}>{copy.openRoom}</Text>
                  </View>
                </Pressable>
              ))}
            </View>

            <Text style={styles.matchingSectionTitle}>{copy.similarProfiles}</Text>
            <View style={styles.profileSignalsRow}>
              {visibleProfileSignals.map((signal) => (
                <View key={signal.label} style={styles.signalChip}>
                  <Text style={styles.signalLabel}>{signal.label}</Text>
                  <Text style={styles.signalValue}>{signal.value}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.featurePanel}>
            <View style={styles.featurePanelHeader}>
              <View style={[styles.featureIconWrap, { backgroundColor: 'rgba(184,112,80,0.10)' }]}>
                <Ionicons name="shield-checkmark-outline" size={18} color={COMMUNITY_COLORS.terracotta} />
              </View>
              <View style={styles.featureTextWrap}>
                <Text style={styles.featureTitle}>{copy.socialSafeTitle}</Text>
                <Text style={styles.featureDesc}>{copy.socialSafeDesc}</Text>
              </View>
            </View>

            <View style={styles.moderationList}>
              {copy.moderationItems.map((item) => (
                <View key={item} style={styles.moderationRow}>
                  <View style={styles.moderationDot} />
                  <Text style={styles.moderationText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        <Modal
          animationType="slide"
          transparent
          visible={showProfileSettings}
          onRequestClose={() => setShowProfileSettings(false)}
        >
          <Pressable style={styles.modalBackdrop} onPress={() => setShowProfileSettings(false)}>
            <Pressable style={styles.modalSheet} onPress={() => undefined}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>{copy.profileTitle}</Text>
                  <Text style={styles.modalSubtitle}>{copy.profileDesc}</Text>
                </View>
                <Pressable
                  onPress={() => setShowProfileSettings(false)}
                  style={styles.modalCloseButton}
                  accessibilityRole="button"
                  accessibilityLabel={language === 'fr' ? 'Fermer' : 'Tëj'}
                >
                  <Ionicons name="close" size={20} color={COMMUNITY_COLORS.deepGreen} />
                </Pressable>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.inputLabel}>{copy.pseudoLabel}</Text>
                <TextInput
                  value={communityProfile.pseudonym}
                  onChangeText={(value) =>
                    setCommunityProfile((prev) => ({
                      ...prev,
                      pseudonym: value,
                    }))
                  }
                  placeholder={copy.pseudoPlaceholder}
                  placeholderTextColor="rgba(74,47,39,0.45)"
                  style={styles.textInput}
                />
                <Text style={styles.inputHint}>{copy.pseudoHint}</Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.modalSection}>
                <Text style={styles.sectionTitle}>{copy.visibleInfo}</Text>

                <View style={styles.settingRow}>
                  <View style={styles.settingTextWrap}>
                    <Text style={styles.settingTitle}>{copy.showAge}</Text>
                    <Text style={styles.settingValue}>{selectedAge ?? copy.empty}</Text>
                  </View>
                  <Switch
                    value={communityProfile.shareAge}
                    onValueChange={(value) =>
                      setCommunityProfile((prev) => ({
                        ...prev,
                        shareAge: value,
                      }))
                    }
                    thumbColor={communityProfile.shareAge ? COMMUNITY_COLORS.copper : '#f4f3f4'}
                    trackColor={{ false: '#d8d8d8', true: '#e4b79f' }}
                  />
                </View>

                <View style={styles.settingRow}>
                  <View style={styles.settingTextWrap}>
                    <Text style={styles.settingTitle}>{copy.showSituation}</Text>
                    <Text style={styles.settingValue}>{lifeSituation ?? copy.emptyFemale}</Text>
                  </View>
                  <Switch
                    value={communityProfile.shareSituation}
                    onValueChange={(value) =>
                      setCommunityProfile((prev) => ({
                        ...prev,
                        shareSituation: value,
                      }))
                    }
                    thumbColor={communityProfile.shareSituation ? COMMUNITY_COLORS.copper : '#f4f3f4'}
                    trackColor={{ false: '#d8d8d8', true: '#e4b79f' }}
                  />
                </View>

                <View style={styles.settingRow}>
                  <View style={styles.settingTextWrap}>
                    <Text style={styles.settingTitle}>{copy.showNeeds}</Text>
                    <Text style={styles.settingValue}>{needsSummary}</Text>
                  </View>
                  <Switch
                    value={communityProfile.shareNeeds}
                    onValueChange={(value) =>
                      setCommunityProfile((prev) => ({
                        ...prev,
                        shareNeeds: value,
                      }))
                    }
                    thumbColor={communityProfile.shareNeeds ? COMMUNITY_COLORS.copper : '#f4f3f4'}
                    trackColor={{ false: '#d8d8d8', true: '#e4b79f' }}
                  />
                </View>
              </View>

              <View style={styles.infoPanel}>
                <Ionicons name="lock-closed-outline" size={18} color={COMMUNITY_COLORS.deepGreen} />
                <Text style={styles.infoText}>{copy.privacyHint}</Text>
              </View>

              <Pressable onPress={saveProfile} style={styles.saveButton}>
                <Ionicons name="checkmark" size={18} color={COMMUNITY_COLORS.warmWhite} />
                <Text style={styles.saveButtonText}>{copy.save}</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COMMUNITY_COLORS.beige,
  },
  screen: {
    flex: 1,
    backgroundColor: COMMUNITY_COLORS.beige,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(194,106,61,0.14)',
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 19,
    fontWeight: '700',
  },
  headerSubtitle: {
    marginTop: 3,
    color: COMMUNITY_COLORS.cacao,
    fontSize: 12,
  },
  headerCircleButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COMMUNITY_COLORS.deepGreen,
  },
  headerCircleButtonCopper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COMMUNITY_COLORS.copper,
  },
  headerCircleButtonVoice: {
    marginLeft: -2,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 120,
  },
  privacyNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: 'rgba(15,61,46,0.08)',
    borderLeftWidth: 3,
    borderLeftColor: COMMUNITY_COLORS.deepGreen,
    borderRadius: 10,
    padding: 14,
    marginBottom: 18,
  },
  syncNotice: {
    marginBottom: 18,
  },
  noticeIcon: {
    marginTop: 2,
  },
  noticeTextWrap: {
    flex: 1,
  },
  noticeTitle: {
    color: COMMUNITY_COLORS.deepGreen,
    fontWeight: '700',
    marginBottom: 4,
    fontSize: 14,
  },
  noticeDesc: {
    color: COMMUNITY_COLORS.cacao,
    fontSize: 12,
    lineHeight: 18,
  },
  thematicTitle: {
    marginTop: 4,
    marginBottom: 12,
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 16,
    fontWeight: '700',
  },
  featurePanel: {
    backgroundColor: COMMUNITY_COLORS.warmWhite,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(194,106,61,0.12)',
    padding: 14,
    marginBottom: 14,
  },
  featurePanelHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  featureIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTextWrap: {
    flex: 1,
  },
  featureTitle: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  featureDesc: {
    color: COMMUNITY_COLORS.cacao,
    fontSize: 12,
    lineHeight: 18,
  },
  matchingSectionTitle: {
    marginTop: 14,
    marginBottom: 10,
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 13,
    fontWeight: '700',
  },
  matchCardsWrap: {
    gap: 10,
  },
  matchCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    backgroundColor: COMMUNITY_COLORS.beige,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  matchIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchBody: {
    flex: 1,
  },
  matchTitle: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 3,
  },
  matchSubtitle: {
    color: COMMUNITY_COLORS.cacao,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 8,
  },
  matchReasonLabel: {
    color: COMMUNITY_COLORS.copper,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  matchReason: {
    color: 'rgba(74,47,39,0.78)',
    fontSize: 11,
    lineHeight: 16,
  },
  matchActionPill: {
    borderRadius: 999,
    backgroundColor: 'rgba(15,61,46,0.09)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  matchActionText: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 11,
    fontWeight: '700',
  },
  profileSignalsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  signalChip: {
    minWidth: '30%',
    flexGrow: 1,
    borderRadius: 14,
    backgroundColor: 'rgba(15,61,46,0.06)',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  signalLabel: {
    color: 'rgba(74,47,39,0.72)',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  signalValue: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 12,
    fontWeight: '700',
  },
  moderationList: {
    marginTop: 12,
    gap: 10,
  },
  moderationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  moderationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COMMUNITY_COLORS.terracotta,
    marginTop: 5,
  },
  moderationText: {
    flex: 1,
    color: COMMUNITY_COLORS.cacao,
    fontSize: 12,
    lineHeight: 18,
  },
  roomsWrap: {
    gap: 12,
  },
  roomCard: {
    backgroundColor: COMMUNITY_COLORS.warmWhite,
    borderWidth: 2,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  roomCardPressed: {
    transform: [{ translateX: 4 }],
  },
  roomIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  roomUnreadBubble: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: COMMUNITY_COLORS.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COMMUNITY_COLORS.warmWhite,
  },
  roomUnreadBubbleText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  followButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomTextWrap: {
    flex: 1,
  },
  roomTitle: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 3,
  },
  roomDesc: {
    color: COMMUNITY_COLORS.cacao,
    fontSize: 12,
    lineHeight: 18,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.48)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COMMUNITY_COLORS.warmWhite,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  modalTitle: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 21,
    fontWeight: '700',
  },
  modalSubtitle: {
    marginTop: 4,
    color: COMMUNITY_COLORS.cacao,
    fontSize: 12,
  },
  modalCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COMMUNITY_COLORS.sand,
  },
  modalSection: {
    marginBottom: 16,
  },
  inputLabel: {
    color: COMMUNITY_COLORS.deepGreen,
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '700',
  },
  textInput: {
    borderWidth: 2,
    borderColor: 'rgba(194,106,61,0.2)',
    borderRadius: 12,
    backgroundColor: COMMUNITY_COLORS.beige,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: COMMUNITY_COLORS.cacao,
    fontSize: 14,
  },
  inputHint: {
    marginTop: 8,
    color: 'rgba(74,47,39,0.72)',
    fontSize: 11,
    lineHeight: 16,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(194,106,61,0.16)',
    marginBottom: 16,
  },
  sectionTitle: {
    color: COMMUNITY_COLORS.deepGreen,
    marginBottom: 10,
    fontSize: 15,
    fontWeight: '700',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COMMUNITY_COLORS.beige,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 14,
    marginBottom: 10,
  },
  settingTextWrap: {
    flex: 1,
    paddingRight: 12,
  },
  settingTitle: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 14,
    fontWeight: '700',
  },
  settingValue: {
    marginTop: 2,
    color: 'rgba(74,47,39,0.72)',
    fontSize: 11,
  },
  infoPanel: {
    borderWidth: 1,
    borderColor: 'rgba(15,61,46,0.16)',
    borderRadius: 12,
    backgroundColor: 'rgba(15,61,46,0.06)',
    padding: 12,
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  infoText: {
    flex: 1,
    color: COMMUNITY_COLORS.cacao,
    fontSize: 11,
    lineHeight: 16,
  },
  saveButton: {
    backgroundColor: COMMUNITY_COLORS.deepGreen,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  saveButtonText: {
    color: COMMUNITY_COLORS.warmWhite,
    fontSize: 15,
    fontWeight: '700',
  },
});
