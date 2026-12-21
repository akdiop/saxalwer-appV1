import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import SafeAreaView from '../../components/SafeAreaView';

import NoticeCard from '../../components/NoticeCard';
import { COMMUNITY_COLORS, CommunityMessage, isRoomAllowed } from '../../data/community';
import { confirmAction, notify } from '../../utils/confirm';
import {
    communityHasRemoteApi,
    ensureCommunityProfile,
    getCommunityUserId,
    joinCommunityRoom,
    loadRoomMessages,
    reportMessage,
    roomById,
    sendRoomMessage,
    syncQueuedRoomMessages,
} from '../../utils/communityApi';
import { useApp } from '../../context/appcontext';
import { useSpeak } from '../../hooks/usespeak';
import { useCommunityAudience } from '../../hooks/useCommunityAudience';
import BackButton from '../../components/BackButton';

const TEXT = {
  fr: {
    roomNotFound: 'Salon introuvable',
    roomRestricted: 'Ce salon est réservé à une autre tranche d’âge.',
    anonymous: 'Anonyme',
    visible: 'Visible',
    messagesCount: 'messages',
    firstMessage: 'Sois la première à partager dans cet espace.',
    inputPlaceholder: 'Écris ton message...',
    send: 'Envoyer',
    reportTitle: 'Signaler ce message ?',
    reportDesc:
      'Ce message sera signale pour moderation. Merci de contribuer a un espace sur.',
    cancel: 'Annuler',
    report: 'Signaler',
    reportDone: 'Message signale',
    blockTitle: 'Bloquer cette personne ?',
    blockDesc:
      "Tu ne verras plus ses messages dans ce salon. Elle ne sera pas prévenue. Tu peux la débloquer à tout moment.",
    block: 'Bloquer',
    blockDone: 'Personne bloquée',
    blockedListTitle: 'Personnes bloquées',
    blockedEmpty: "Tu n'as bloqué personne pour le moment.",
    unblock: 'Débloquer',
    unknownUser: 'Utilisateur',
    sendDone: 'Message envoye',
    roomGuideTitle: 'Cadre du salon',
    roomGuideDesc: 'Bienveillance, anonymat au choix et échanges utiles entre femmes concernées.',
    moderationTitle: 'Modération active',
    moderationDesc: 'Les messages signalés sont revus pour protéger un espace respectueux et sans pression.',
    offlineTitle: 'Hors ligne: messages gardés localement',
    offlineDesc:
      'Tu peux lire le salon et continuer à écrire. Les nouveaux messages seront synchronisés dès le retour de la connexion.',
    localOnlyTitle: 'Mode local sur cet appareil',
    localOnlyDesc:
      'Dans cette version, les échanges restent stockés localement sur cet appareil.',
    pendingQueueTitle: 'Synchronisation à reprendre',
    syncing: 'Synchronisation en cours...',
    pendingLabel: 'En attente de sync',
    moderationPendingLabel: 'En attente de validation',
    localLabel: 'Local seulement',
    starterTitle: 'Sujets pour commencer',
    safetyRules: [
      'Parle depuis ton vécu, sans juger celui des autres',
      'Ne partage pas d’informations trop identifiantes si tu veux rester discrète',
      'En cas d’urgence médicale, consulte un professionnel rapidement',
    ],
  },
  wo: {
    roomNotFound: 'Salon bi amul',
    // Wolof à valider.
    roomRestricted: 'Salon bii, ñeneen ñu am at yu wuute lañu ko jagleel.',
    anonymous: 'Anonyme',
    visible: 'Visible',
    messagesCount: 'bataaxal',
    firstMessage: 'Yaa ngi njëkk a bind ci bérab bii.',
    inputPlaceholder: 'Bindal sa bataaxal...',
    send: 'Yónne',
    reportTitle: 'Yégal bataaxal bii ?',
    reportDesc: 'Dinañu yónne bataaxal bii ñiy saytu. Jërëjëf ci li ngay dimbali ngir bérab bi des ci kaaraange.',
    cancel: 'Neenal',
    report: 'Yégal',
    reportDone: 'Yégal nañu bataaxal bi',
    blockTitle: 'Tëj nit kii ?',
    blockDesc:
      "Doo gis ay bataaxalam ci benn salon. Du ko xam. Mën nga ko ubbiwaat saa su la neexee.",
    block: 'Bloquer',
    blockDone: 'Tëj nañu nit ki',
    blockedListTitle: 'Ñi nga tëj',
    blockedEmpty: 'Tëjuloo kenn ba léegi.',
    unblock: 'Débloquer',
    unknownUser: 'Jëfandikukat',
    sendDone: 'Bataaxal bi dem na',
    roomGuideTitle: 'Sàrti salon bi',
    roomGuideDesc: 'Yërmande, nga man a nëbb sa tur su la neexee, ak waxtaan yu am njariñ ci diggante jigéen ñi ko soxla.',
    moderationTitle: 'Am na ñuy saytu',
    moderationDesc: 'Bataaxal yi ñu yégal, dañu leen di xool ngir bérab bi des ci teggin te kenn du ci sëkk keneen.',
    offlineTitle: 'Internet amul : bataaxal yi ci telefon bi lañuy des',
    offlineDesc:
      'Mën nga jàng salon bi te wéy di bind. Bataaxal yu bees yi dinañu dem bu internet bi dellusee.',
    localOnlyTitle: 'Ci telefon bii rekk',
    localOnlyDesc:
      'Ci sumb bii, waxtaan yi ci telefon bii rekk lañuy des.',
    pendingQueueTitle: 'Yónne yi war nañu dellu',
    syncing: 'Mu ngi yónne...',
    pendingLabel: 'Mu ngi xaar ngir yónne',
    // Wolof à valider.
    moderationPendingLabel: 'Mu ngi xaar ñu ko nangu',
    localLabel: 'Ci telefon bi rekk',
    starterTitle: 'Ay mbir ngir tàmbali',
    safetyRules: [
      'Waxal li nga jaar, te bul àtte li keneen jaar',
      'Bul séddoo xibaar yu man a xamle ki nga doon, soo bëggee des ci sutura',
      'Su amee lu jamp ci sa wér-gu-yaram, seetil ab liggéeykatu wér-gu-yaram bu gaaw',
    ],
  },
} as const;

const ROOM_STARTERS: Record<
  string,
  {
    fr: string[];
    wo: string[];
  }
> = {
  endometriose: {
    fr: [
      'Comment gérez-vous les jours de douleur intense ?',
      'Quels signes vous ont poussées à consulter ?',
      'Qu’est-ce qui vous aide au quotidien ?',
    ],
    wo: [
      'Naka ngeen di def bés yi metit bi tar ?',
      'Ban màndarga moo leen tax ngeen seeti doktoor ?',
      'Lan moo leen di dimbali bés bu nekk ?',
    ],
  },
  contraception: {
    fr: [
      'Quels critères comptent le plus pour choisir une méthode ?',
      'Comment parler contraception avec un professionnel ?',
      'Quels effets secondaires avez-vous observés ?',
    ],
    wo: [
      'Lan moo leen gën a am solo ngir tànn ab méthode ?',
      'Naka ngeen di waxtaane contraception ak ab liggéeykatu wér-gu-yaram ?',
      'Ban effets secondaires ngeen gis ?',
    ],
  },
  maternite: {
    fr: [
      'Comment vivez-vous votre projet de grossesse ?',
      'Quels conseils vous ont rassurée au début ?',
      'Comment vous préparez-vous à la maternité ?',
    ],
    wo: [
      'Naka ngeen di dunde seen yéeney ëmb ?',
      'Ban digal moo leen dalal xel ci tàmbali gi ?',
      'Naka ngeen di waajale nekk yaay ?',
    ],
  },
  menopause: {
    fr: [
      'Quels changements ressentez-vous le plus ?',
      'Qu’est-ce qui améliore votre sommeil ou votre confort ?',
      'Comment en parlez-vous autour de vous ?',
    ],
    wo: [
      'Ban coppite ngeen gën a yëg ?',
      'Lan moo leen di gën a nelawal walla gën a jàmmal seen yaram ?',
      'Naka ngeen di ko waxtaane ak ñi leen wër ?',
    ],
  },
  intimite: {
    fr: [
      'Comment parler de santé intime sans gêne ?',
      'Quelles questions aimeriez-vous poser en consultation ?',
      'Quels sujets restent les plus sensibles pour vous ?',
    ],
    wo: [
      'Naka lañuy waxe ci wér-gu-yaramu bérab yu nëbbu te bañ a rus ?',
      'Ban laaj ngeen bëgg a laaj ci consultation ?',
      'Ban mbir moo leen gën a jafe a wax ?',
    ],
  },
  soutien: {
    fr: [
      'De quoi as-tu besoin en ce moment ?',
      'Qu’est-ce qui te ferait du bien aujourd’hui ?',
      'Comment la communauté peut-elle te soutenir ?',
    ],
    wo: [
      'Lan nga soxla ci jamono jii ?',
      'Lan moo la man a neexal tey ?',
      'Naka la mbootaay mi man a jàppalee ?',
    ],
  },
};

function getPendingQueueText(language: 'fr' | 'wo', count: number) {
  if (count <= 0) {
    return '';
  }

  if (language === 'fr') {
    return `${count} message${count > 1 ? 's' : ''} en attente de synchronisation.`;
  }

  return `${count} message${count > 1 ? 's' : ''} ngi ci xaar sync.`;
}

export default function CommunityRoomScreen() {
  const { roomId } = useLocalSearchParams<{ roomId?: string }>();
  const router = useRouter();
  const {
    language,
    oralMode,
    discreteMode,
    isOffline,
    isOnline,
    markRoomSeen,
    blockedUsers,
    blockCommunityUser,
    unblockCommunityUser,
  } = useApp();
  const { speak } = useSpeak();

  const copy = TEXT[language];
  const selectedRoomId = typeof roomId === 'string' ? roomId : '';
  const room = roomById(selectedRoomId);
  // Cloisonnement par âge (également appliqué par le serveur) : une 15-17 ans
  // n'ouvre que les salons ados, une adulte que les autres ; âge non déclaré
  // ou compte banni : aucun salon (écran « salon réservé »).
  const { audience, needsAgeConfirmation } = useCommunityAudience();
  const roomAllowed = room ? isRoomAllowed(room.id, audience) : false;
  // Lien direct vers un salon sans confirmation d'âge : retour à l'entrée
  // de la communauté, où la question est posée.
  useEffect(() => {
    if (needsAgeConfirmation) {
      router.replace('/communaute' as never);
    }
  }, [needsAgeConfirmation, router]);

  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reportingMessageId, setReportingMessageId] = useState<string | null>(null);
  const [showBlockedList, setShowBlockedList] = useState(false);
  const [communityPseudo, setCommunityPseudo] = useState('');
  // Pseudonyme attribué par le serveur pour CE salon (différent ailleurs).
  const [roomPseudonym, setRoomPseudonym] = useState<string | null>(null);
  const [userId, setUserId] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [syncingQueued, setSyncingQueued] = useState(false);

  const scrollRef = useRef<ScrollView | null>(null);
  // Garde contre le double envoi (BUG-08) : double appui, ou bouton +
  // touche « Envoyer » du clavier avant le rendu de `loading`.
  const sendingRef = useRef(false);

  const currentDisplayName = useMemo(() => {
    if (isAnonymous) {
      return copy.anonymous;
    }

    return roomPseudonym || communityPseudo || copy.anonymous;
  }, [communityPseudo, copy.anonymous, isAnonymous, roomPseudonym]);

  const pendingMessagesCount = useMemo(
    () => messages.filter((message) => message.syncStatus === 'pending').length,
    [messages]
  );
  // Filtre d'affichage uniquement : `messages` reste complet pour les
  // décomptes (pendingMessagesCount...) et pour retrouver le pseudo d'une
  // personne bloquée dans la liste de gestion des blocages.
  const visibleMessages = useMemo(
    () => messages.filter((message) => !blockedUsers.includes(message.userId)),
    [messages, blockedUsers]
  );
  const blockedUsersWithNames = useMemo(
    () =>
      blockedUsers.map((blockedId) => ({
        userId: blockedId,
        userName: messages.find((m) => m.userId === blockedId)?.userName ?? copy.unknownUser,
      })),
    [blockedUsers, messages, copy.unknownUser]
  );
  const pendingQueueText = useMemo(
    () => getPendingQueueText(language, pendingMessagesCount),
    [language, pendingMessagesCount]
  );
  const modeInfo = useMemo(() => {
    if (!communityHasRemoteApi) {
      return {
        color: COMMUNITY_COLORS.deepGreen,
        icon: 'phone-portrait-outline' as const,
        title: copy.localOnlyTitle,
        description: copy.localOnlyDesc,
      };
    }

    if (isOffline) {
      return {
        color: COMMUNITY_COLORS.copper,
        icon: 'cloud-offline-outline' as const,
        title: copy.offlineTitle,
        description: copy.offlineDesc,
      };
    }

    if (syncingQueued) {
      return {
        color: room?.color ?? COMMUNITY_COLORS.deepGreen,
        icon: 'sync-outline' as const,
        title: copy.pendingQueueTitle,
        description: copy.syncing,
      };
    }

    if (pendingMessagesCount > 0) {
      return {
        color: COMMUNITY_COLORS.copper,
        icon: 'time-outline' as const,
        title: copy.pendingQueueTitle,
        description: pendingQueueText,
      };
    }

    return null;
  }, [
    copy.localOnlyDesc,
    copy.localOnlyTitle,
    copy.offlineDesc,
    copy.offlineTitle,
    copy.pendingQueueTitle,
    copy.syncing,
    isOffline,
    pendingMessagesCount,
    pendingQueueText,
    room?.color,
    syncingQueued,
  ]);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      const profile = await ensureCommunityProfile();
      const nextUserId = await getCommunityUserId(profile.pseudonym);

      if (!mounted) {
        return;
      }

      setCommunityPseudo(profile.pseudonym || '');
      setUserId(nextUserId);
      setIsLoaded(true);
    };

    bootstrap().catch(() => setIsLoaded(true));

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedRoomId || !isLoaded || !roomAllowed) {
      return;
    }

    let active = true;

    const syncMessages = async () => {
      const nextMessages = await loadRoomMessages(selectedRoomId, { offline: isOffline });
      if (active) {
        setMessages(nextMessages);
        markRoomSeen(selectedRoomId, Date.now());
      }
    };

    syncMessages().catch(() => undefined);

    const interval = setInterval(() => {
      syncMessages().catch(() => undefined);
    }, 5000);

    return () => {
      active = false;
      clearInterval(interval);
    };
    // markRoomSeen est un appel impératif, pas une entrée réactive de l'effet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isOffline, roomAllowed, selectedRoomId]);

  useEffect(() => {
    if (!selectedRoomId || !isLoaded || !roomAllowed || !communityHasRemoteApi || !isOnline) {
      return;
    }

    let active = true;

    const flushQueuedMessages = async () => {
      setSyncingQueued(true);

      try {
        await syncQueuedRoomMessages();
        const nextMessages = await loadRoomMessages(selectedRoomId);

        if (active) {
          setMessages(nextMessages);
        }
      } catch {
        // Next polling cycle will retry.
      } finally {
        if (active) {
          setSyncingQueued(false);
        }
      }
    };

    flushQueuedMessages().catch(() => undefined);

    return () => {
      active = false;
    };
  }, [isLoaded, isOnline, roomAllowed, selectedRoomId]);

  useEffect(() => {
    if (!selectedRoomId || !roomAllowed) {
      return;
    }

    let active = true;
    joinCommunityRoom(selectedRoomId, { offline: isOffline })
      .then((pseudonym) => {
        if (active && pseudonym) {
          setRoomPseudonym(pseudonym);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [isOffline, roomAllowed, selectedRoomId]);

  useEffect(() => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
  }, [messages]);

  const handleSendMessage = async () => {
    const content = newMessage.trim();
    if (sendingRef.current || !content || !selectedRoomId || !userId || !room || !roomAllowed) {
      return;
    }

    sendingRef.current = true;
    setLoading(true);
    try {
      const next = await sendRoomMessage({
        roomId: selectedRoomId,
        userId,
        userName: currentDisplayName,
        text: content,
        isAnonymous,
      }, { offline: isOffline });

      if (next) {
        setMessages((prev) => [...prev, next]);
      }

      setNewMessage('');
      if (oralMode) {
        speak(copy.sendDone);
      }
    } catch {
      notify('SaxalWér', language === 'wo' ? 'Mënunu yónne bataaxal bi léegi.' : 'Impossible d’envoyer le message pour le moment.');
    } finally {
      sendingRef.current = false;
      setLoading(false);
    }
  };

  const handleReport = async (messageId: string) => {
    if (!userId) {
      return;
    }

    try {
      const hidden = await reportMessage(messageId, userId, { offline: isOffline });
      if (hidden) {
        // 3 signalements : retiré par le serveur, en attente de modération.
        setMessages((prev) => prev.filter((message) => message.id !== messageId));
      }
      setReportingMessageId(null);
      if (oralMode) {
        speak(copy.reportDone);
      }
    } catch {
      notify('SaxalWér', language === 'wo' ? 'Mënunu yégal bataaxal bii léegi.' : 'Impossible de signaler ce message maintenant.');
    }
  };

  const handleBlock = async (blockedUserId: string) => {
    const confirmed = await confirmAction({
      title: copy.blockTitle,
      message: copy.blockDesc,
      confirmLabel: copy.block,
      cancelLabel: copy.cancel,
    });
    if (!confirmed) {
      return;
    }
    blockCommunityUser(blockedUserId);
    if (oralMode) {
      speak(copy.blockDone);
    }
  };

  const handleAnonymousToggle = async () => {
    const next = !isAnonymous;
    setIsAnonymous(next);

    if (!next && !communityPseudo.trim()) {
      const profile = await ensureCommunityProfile();
      setCommunityPseudo(profile.pseudonym);
    }
  };

  if (!room || !roomAllowed) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.notFoundWrap}>
          <Text style={styles.notFoundText}>{room ? copy.roomRestricted : copy.roomNotFound}</Text>
          <Pressable style={styles.notFoundButton} onPress={() => router.replace('/communaute' as never)}>
            <Text style={styles.notFoundButtonText}>{language === 'wo' ? 'Dellu' : 'Retour'}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <View style={[styles.roomHeader, { backgroundColor: room.color }]}> 
          <BackButton onPress={() => router.replace('/communaute' as never)} variant="onDark" />

          <Ionicons name={room.iconName} size={22} color={COMMUNITY_COLORS.warmWhite} />

          <View style={styles.roomHeaderTextWrap}>
            <Text style={styles.roomHeaderTitle}>{language === 'fr' ? room.titleFr : room.titleWo}</Text>
            <Text style={styles.roomHeaderMeta}>
              {messages.length} {copy.messagesCount}
            </Text>
          </View>

          <Pressable
            onPress={handleAnonymousToggle}
            style={[styles.visibilityToggle, isAnonymous && styles.visibilityToggleOn]}
          >
            <Ionicons
              name={isAnonymous ? 'eye-off-outline' : 'eye-outline'}
              size={13}
              color={COMMUNITY_COLORS.warmWhite}
            />
            <Text style={styles.visibilityToggleText}>{isAnonymous ? copy.anonymous : copy.visible}</Text>
          </Pressable>
        </View>

        <View style={styles.messagesAreaWrap}>
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.roomGuideCard}>
              <View style={styles.roomGuideHeader}>
                <View style={styles.roomGuideIconWrap}>
                  <Ionicons name="shield-checkmark-outline" size={16} color={room.color} />
                </View>
                <View style={styles.roomGuideTextWrap}>
                  <Text style={styles.roomGuideTitle}>{copy.roomGuideTitle}</Text>
                  <Text style={styles.roomGuideDesc}>{copy.roomGuideDesc}</Text>
                </View>
              </View>

              <View style={styles.safetyList}>
                {copy.safetyRules.map((rule) => (
                  <View key={rule} style={styles.safetyRow}>
                    <View style={[styles.safetyDot, { backgroundColor: room.color }]} />
                    <Text style={styles.safetyText}>{rule}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.moderationCard}>
              <Ionicons name="flag-outline" size={17} color={COMMUNITY_COLORS.terracotta} />
            <View style={styles.moderationTextWrap}>
              <Text style={styles.moderationTitle}>{copy.moderationTitle}</Text>
              <Text style={styles.moderationDesc}>{copy.moderationDesc}</Text>
            </View>
          </View>

          {modeInfo ? (
            <NoticeCard
              title={modeInfo.title}
              description={modeInfo.description}
              iconName={modeInfo.icon}
              accentColor={modeInfo.color}
              style={styles.syncCard}
            />
          ) : null}

          {blockedUsers.length > 0 ? (
            <Pressable onPress={() => setShowBlockedList(true)} style={styles.blockedLinkRow}>
              <Ionicons name="person-remove-outline" size={14} color={COMMUNITY_COLORS.cacao} />
              <Text style={styles.blockedLinkText}>
                {copy.blockedListTitle} ({blockedUsers.length})
              </Text>
            </Pressable>
          ) : null}

            <View style={styles.startersSection}>
              <Text style={styles.startersTitle}>{copy.starterTitle}</Text>
              <View style={styles.startersWrap}>
                {(language === 'fr'
                  ? ROOM_STARTERS[selectedRoomId]?.fr
                  : ROOM_STARTERS[selectedRoomId]?.wo
                )?.map((starter) => (
                  <Pressable
                    key={starter}
                    onPress={() => setNewMessage(starter)}
                    style={styles.starterChip}
                  >
                    <Text style={styles.starterChipText}>{starter}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {visibleMessages.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Ionicons name="chatbubble-ellipses-outline" size={48} color={room.color} />
                <Text style={styles.emptyText}>{copy.firstMessage}</Text>
              </View>
            ) : (
              visibleMessages.map((message) => {
                // Messages synchronisés : `isOwn` vient du serveur (aucun
                // identifiant stable n'est partagé). Messages locaux : id local.
                const isOwn = message.isOwn ?? message.userId === userId;
                const isPending = message.syncStatus === 'pending';
                const isLocalOnly = message.syncStatus === 'local-only';
                // En attente de modération : seule l'autrice le reçoit du serveur.
                const isAwaitingModeration = message.moderation === 'pending';

                return (
                  <View key={message.id} style={[styles.messageWrap, isOwn && styles.messageWrapOwn]}>
                    <View
                      style={[
                        styles.messageBubble,
                        isOwn
                          ? [styles.messageBubbleOwn, { backgroundColor: room.color }]
                          : styles.messageBubbleOther,
                      ]}
                    >
                      <View style={styles.messageAuthorRow}>
                        <Text style={[styles.authorText, isOwn && styles.authorTextOwn]}>
                          {message.isAnonymous ? copy.anonymous : message.userName}
                        </Text>

                        {!isOwn ? (
                          <View style={styles.messageActionsRow}>
                            <Pressable
                              onPress={() => handleBlock(message.userId)}
                              style={styles.reportButton}
                              accessibilityRole="button"
                              accessibilityLabel={language === 'wo' ? 'Tëj nit kii' : 'Bloquer cette personne'}
                            >
                              <Ionicons name="person-remove-outline" size={12} color={COMMUNITY_COLORS.cacao} />
                            </Pressable>
                            <Pressable
                              onPress={() => setReportingMessageId(message.id)}
                              style={styles.reportButton}
                              accessibilityRole="button"
                              accessibilityLabel={language === 'wo' ? 'Yégal bataaxal bii' : 'Signaler ce message'}
                            >
                              <Ionicons name="flag-outline" size={12} color={COMMUNITY_COLORS.cacao} />
                            </Pressable>
                          </View>
                        ) : null}
                      </View>

                      <Text style={[styles.messageText, isOwn && styles.messageTextOwn]}>{message.text}</Text>

                      <View style={styles.messageMetaRow}>
                        <Text style={[styles.timeText, isOwn && styles.timeTextOwn]}>
                          {new Date(message.timestamp).toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Text>

                        {isPending ? (
                          <View style={[styles.messageStatusPill, isOwn && styles.messageStatusPillOwn]}>
                            <Text style={[styles.messageStatusText, isOwn && styles.messageStatusTextOwn]}>
                              {copy.pendingLabel}
                            </Text>
                          </View>
                        ) : null}

                        {isAwaitingModeration ? (
                          <View style={[styles.messageStatusPill, isOwn && styles.messageStatusPillOwn]}>
                            <Text style={[styles.messageStatusText, isOwn && styles.messageStatusTextOwn]}>
                              {copy.moderationPendingLabel}
                            </Text>
                          </View>
                        ) : null}

                        {isLocalOnly ? (
                          <View style={[styles.messageStatusPill, isOwn && styles.messageStatusPillOwn]}>
                            <Text style={[styles.messageStatusText, isOwn && styles.messageStatusTextOwn]}>
                              {copy.localLabel}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>

          {discreteMode ? <View style={styles.discreteVeil} pointerEvents="none" /> : null}
        </View>

        <View style={styles.inputArea}>
          <TextInput
            value={newMessage}
            onChangeText={setNewMessage}
            placeholder={copy.inputPlaceholder}
            placeholderTextColor="rgba(74,47,39,0.55)"
            style={styles.input}
            editable={!loading}
            onSubmitEditing={handleSendMessage}
            returnKeyType="send"
          />

          <Pressable
            onPress={handleSendMessage}
            disabled={loading || !newMessage.trim()}
            style={({ pressed }) => [
              styles.sendButton,
              (loading || !newMessage.trim()) && styles.sendButtonDisabled,
              pressed && styles.sendButtonPressed,
              { backgroundColor: room.color },
            ]}
            accessibilityRole="button"
            accessibilityLabel={language === 'wo' ? 'Yónne bataaxal bi' : 'Envoyer le message'}
          >
            <Ionicons name="send" size={18} color={COMMUNITY_COLORS.warmWhite} />
          </Pressable>
        </View>

        <Modal
          animationType="fade"
          transparent
          visible={!!reportingMessageId}
          onRequestClose={() => setReportingMessageId(null)}
        >
          <Pressable style={styles.reportOverlay} onPress={() => setReportingMessageId(null)}>
            <Pressable style={styles.reportCard} onPress={() => undefined}>
              <View style={styles.reportHeadRow}>
                <Ionicons name="alert-circle-outline" size={28} color="#d4183d" />
                <Text style={styles.reportTitle}>{copy.reportTitle}</Text>
              </View>

              <Text style={styles.reportDesc}>{copy.reportDesc}</Text>

              <View style={styles.reportActions}>
                <Pressable onPress={() => setReportingMessageId(null)} style={styles.cancelButton}>
                  <Text style={styles.cancelButtonText}>{copy.cancel}</Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    if (!reportingMessageId) {
                      return;
                    }
                    handleReport(reportingMessageId);
                  }}
                  style={styles.reportButtonDanger}
                >
                  <Text style={styles.reportButtonDangerText}>{copy.report}</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>

        <Modal
          animationType="fade"
          transparent
          visible={showBlockedList}
          onRequestClose={() => setShowBlockedList(false)}
        >
          <Pressable style={styles.reportOverlay} onPress={() => setShowBlockedList(false)}>
            <Pressable style={styles.reportCard} onPress={() => undefined}>
              <View style={styles.reportHeadRow}>
                <Ionicons name="person-remove-outline" size={24} color={COMMUNITY_COLORS.cacao} />
                <Text style={styles.reportTitle}>{copy.blockedListTitle}</Text>
              </View>

              {blockedUsersWithNames.length === 0 ? (
                <Text style={styles.reportDesc}>{copy.blockedEmpty}</Text>
              ) : (
                <View style={styles.blockedListWrap}>
                  {blockedUsersWithNames.map((entry) => (
                    <View key={entry.userId} style={styles.blockedListRow}>
                      <Text style={styles.blockedListName}>{entry.userName}</Text>
                      <Pressable
                        onPress={() => unblockCommunityUser(entry.userId)}
                        style={styles.unblockButton}
                      >
                        <Text style={styles.unblockButtonText}>{copy.unblock}</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.reportActions}>
                <Pressable onPress={() => setShowBlockedList(false)} style={styles.cancelButton}>
                  <Text style={styles.cancelButtonText}>{copy.cancel}</Text>
                </Pressable>
              </View>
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
    backgroundColor: COMMUNITY_COLORS.warmWhite,
  },
  screen: {
    flex: 1,
    backgroundColor: COMMUNITY_COLORS.warmWhite,
  },
  notFoundWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  notFoundText: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 16,
    fontWeight: '700',
  },
  notFoundButton: {
    backgroundColor: COMMUNITY_COLORS.deepGreen,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  notFoundButtonText: {
    color: COMMUNITY_COLORS.warmWhite,
    fontWeight: '700',
  },
  roomHeader: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerBackButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  roomHeaderTextWrap: {
    flex: 1,
  },
  roomHeaderTitle: {
    color: COMMUNITY_COLORS.warmWhite,
    fontSize: 16,
    fontWeight: '700',
  },
  roomHeaderMeta: {
    marginTop: 2,
    color: 'rgba(253,250,245,0.9)',
    fontSize: 11,
  },
  visibilityToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.32)',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  visibilityToggleOn: {
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  visibilityToggleText: {
    color: COMMUNITY_COLORS.warmWhite,
    fontSize: 11,
    fontWeight: '700',
  },
  messagesAreaWrap: {
    flex: 1,
    backgroundColor: COMMUNITY_COLORS.beige,
  },
  messagesContent: {
    padding: 14,
    gap: 10,
    paddingBottom: 30,
  },
  roomGuideCard: {
    backgroundColor: COMMUNITY_COLORS.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(194,106,61,0.16)',
    padding: 14,
  },
  roomGuideHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  roomGuideIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(15,61,46,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomGuideTextWrap: {
    flex: 1,
  },
  roomGuideTitle: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 3,
  },
  roomGuideDesc: {
    color: COMMUNITY_COLORS.cacao,
    fontSize: 12,
    lineHeight: 18,
  },
  safetyList: {
    gap: 8,
  },
  safetyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  safetyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 5,
  },
  safetyText: {
    flex: 1,
    color: 'rgba(74,47,39,0.82)',
    fontSize: 12,
    lineHeight: 18,
  },
  moderationCard: {
    backgroundColor: 'rgba(184,112,80,0.08)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(184,112,80,0.18)',
    padding: 12,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  moderationTextWrap: {
    flex: 1,
  },
  moderationTitle: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  moderationDesc: {
    color: COMMUNITY_COLORS.cacao,
    fontSize: 12,
    lineHeight: 17,
  },
  syncCard: {
    marginBottom: 4,
  },
  startersSection: {
    marginBottom: 4,
  },
  startersTitle: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  startersWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  starterChip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(194,106,61,0.16)',
  },
  starterChipText: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 12,
    fontWeight: '600',
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 36,
  },
  emptyText: {
    marginTop: 10,
    color: COMMUNITY_COLORS.cacao,
    fontSize: 14,
    textAlign: 'center',
  },
  messageWrap: {
    alignItems: 'flex-start',
  },
  messageWrapOwn: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '76%',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  messageBubbleOther: {
    backgroundColor: COMMUNITY_COLORS.warmWhite,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  messageBubbleOwn: {
    borderTopRightRadius: 4,
  },
  messageAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  authorText: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 11,
    fontWeight: '700',
  },
  authorTextOwn: {
    color: COMMUNITY_COLORS.warmWhite,
  },
  reportButton: {
    paddingHorizontal: 2,
    paddingVertical: 1,
  },
  messageActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  messageText: {
    color: COMMUNITY_COLORS.cacao,
    fontSize: 14,
    lineHeight: 21,
  },
  messageTextOwn: {
    color: COMMUNITY_COLORS.warmWhite,
  },
  messageMetaRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  timeText: {
    color: 'rgba(74,47,39,0.72)',
    fontSize: 10,
  },
  timeTextOwn: {
    color: 'rgba(253,250,245,0.78)',
  },
  messageStatusPill: {
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 3,
    backgroundColor: 'rgba(15,61,46,0.08)',
  },
  messageStatusPillOwn: {
    backgroundColor: 'rgba(253,250,245,0.18)',
  },
  messageStatusText: {
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 9,
    fontWeight: '700',
  },
  messageStatusTextOwn: {
    color: COMMUNITY_COLORS.warmWhite,
  },
  discreteVeil: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(253,250,245,0.96)',
  },
  inputArea: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(194,106,61,0.16)',
    backgroundColor: COMMUNITY_COLORS.warmWhite,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    borderWidth: 2,
    borderColor: 'rgba(194,106,61,0.2)',
    borderRadius: 20,
    backgroundColor: COMMUNITY_COLORS.beige,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: COMMUNITY_COLORS.cacao,
    fontSize: 14,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.46,
  },
  sendButtonPressed: {
    opacity: 0.84,
  },
  reportOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  reportCard: {
    backgroundColor: COMMUNITY_COLORS.warmWhite,
    borderRadius: 16,
    padding: 16,
    width: '100%',
    maxWidth: 420,
  },
  reportHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  reportTitle: {
    flex: 1,
    color: COMMUNITY_COLORS.deepGreen,
    fontSize: 18,
    fontWeight: '700',
  },
  reportDesc: {
    color: COMMUNITY_COLORS.cacao,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 16,
  },
  reportActions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: COMMUNITY_COLORS.sand,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: COMMUNITY_COLORS.cacao,
    fontWeight: '700',
  },
  blockedLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  blockedLinkText: {
    fontSize: 12,
    fontWeight: '600',
    color: COMMUNITY_COLORS.cacao,
    textDecorationLine: 'underline',
  },
  blockedListWrap: {
    gap: 10,
    marginTop: 4,
    marginBottom: 4,
  },
  blockedListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  blockedListName: {
    fontSize: 14,
    fontWeight: '600',
    color: COMMUNITY_COLORS.cacao,
    flex: 1,
  },
  unblockButton: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COMMUNITY_COLORS.cacao,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  unblockButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: COMMUNITY_COLORS.cacao,
  },
  reportButtonDanger: {
    flex: 1,
    backgroundColor: '#d4183d',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  reportButtonDangerText: {
    color: COMMUNITY_COLORS.warmWhite,
    fontWeight: '700',
  },
});
