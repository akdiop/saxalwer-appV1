import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import BackButton from '../../components/BackButton';
import SafeAreaView from '../../components/SafeAreaView';
import { COMMUNITY_COLORS } from '../../data/community';
import { useApp } from '../../context/appcontext';
import { confirmAction, notify } from '../../utils/confirm';
import {
    CommunityApiError,
    ModerationAction,
    ModerationItem,
    loadModerationQueue,
    moderateMessage,
    roomById,
} from '../../utils/communityApi';

// Écran de modération minimal. L'accès est décidé par le SERVEUR : la file
// et les actions sont refusées (403) à toute personne qui n'est pas inscrite
// dans community_moderators. Aucune identité d'autrice n'est jamais reçue.

const TEXT = {
  fr: {
    title: 'Modération',
    subtitle: 'Messages en attente de validation',
    empty: 'Aucun message en attente.',
    forbidden: 'Accès réservé aux modératrices.',
    error: 'Impossible de charger la file pour le moment.',
    actionError: 'Action impossible pour le moment.',
    approve: 'Approuver',
    reject: 'Refuser',
    ban: 'Bannir',
    reasonTeen: 'Salon ados',
    reasonGrooming:
      'Signal à vérifier : demande d’âge, d’école, de photo, de secret, de cadeau ou de contact ailleurs. Voir la fiche de repérage.',
    reasonContact: 'Contact ou rencontre détecté',
    reasonReports: 'Signalé',
    anonymous: 'Anonyme',
    reports: 'signalement(s)',
    rejectTitle: 'Refuser ce message',
    rejectPlaceholder: 'Motif court (facultatif)',
    banTitle: 'Bannir l’autrice ?',
    banDesc:
      'Son compte ne pourra plus lire ni écrire dans les salons, et tous ses messages seront retirés. Son identité ne t’est pas communiquée.',
    cancel: 'Annuler',
    confirm: 'Confirmer',
  },
  // Wolof à valider.
  wo: {
    title: 'Saytu',
    subtitle: 'Bataaxal yu ngi xaar ñu leen nangu',
    empty: 'Amul bataaxal buy xaar.',
    forbidden: 'Ñiy saytu rekk ñoo ci mën a dugg.',
    error: 'Mënunu yeb li léegi.',
    actionError: 'Mënunu ko def léegi.',
    approve: 'Nangu',
    reject: 'Bañ',
    ban: 'Dàq',
    reasonTeen: 'Salon ndaw ñi',
    // Wolof à valider.
    reasonGrooming: 'Seetal bu baax : laaj at, daara, nataal, sutura, may walla jokkoo feneen.',
    reasonContact: 'Jokkoo walla daje lañu gis',
    reasonReports: 'Yégal nañu ko',
    anonymous: 'Anonyme',
    reports: 'yégal',
    rejectTitle: 'Bañ bataaxal bii',
    rejectPlaceholder: 'Lu tax (su la neexee)',
    banTitle: 'Dàq ki ko bind ?',
    banDesc:
      'Du mën a jàng walla bind ci salon yi, te dinañu dindi ay bataaxalam yépp. Doo xam kan la.',
    cancel: 'Neenal',
    confirm: 'Dëggal',
  },
} as const;

export default function CommunityModerationScreen() {
  const router = useRouter();
  const { language } = useApp();
  const copy = TEXT[language];

  const [items, setItems] = useState<ModerationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<'ok' | 'forbidden' | 'error'>('ok');
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  // Une action à la fois (évite les doubles appuis).
  const busyRef = useRef(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await loadModerationQueue());
      setStatus('ok');
    } catch (error) {
      setItems([]);
      setStatus(
        error instanceof CommunityApiError && (error.status === 403 || error.status === 401)
          ? 'forbidden'
          : 'error'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh().catch(() => undefined);
  }, [refresh]);

  const run = async (messageId: string, action: ModerationAction, reason = '') => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    try {
      await moderateMessage(messageId, action, reason);
      setItems((prev) => prev.filter((item) => item.id !== messageId));
    } catch {
      notify('SaxalWér', copy.actionError);
    } finally {
      busyRef.current = false;
    }
  };

  const handleBan = async (messageId: string) => {
    const confirmed = await confirmAction({
      title: copy.banTitle,
      message: copy.banDesc,
      confirmLabel: copy.ban,
      cancelLabel: copy.cancel,
    });
    if (confirmed) {
      await run(messageId, 'ban');
      // Les autres messages de la même autrice quittent aussi la file.
      await refresh();
    }
  };

  const reasonLabel = (reason: string | null) => {
    if (reason === 'grooming') return copy.reasonGrooming;
    if (reason === 'teen_review') return copy.reasonTeen;
    if (reason === 'contact') return copy.reasonContact;
    if (reason === 'reports') return copy.reasonReports;
    return null;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <BackButton onPress={() => router.replace('/communaute' as never)} />
        <View style={styles.headerText}>
          <Text style={styles.title}>{copy.title}</Text>
          <Text style={styles.subtitle}>{copy.subtitle}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {loading ? <ActivityIndicator color={COMMUNITY_COLORS.deepGreen} /> : null}
        {!loading && status === 'forbidden' ? <Text style={styles.info}>{copy.forbidden}</Text> : null}
        {!loading && status === 'error' ? <Text style={styles.info}>{copy.error}</Text> : null}
        {!loading && status === 'ok' && items.length === 0 ? <Text style={styles.info}>{copy.empty}</Text> : null}

        {items.map((item) => {
          const room = roomById(item.roomId);
          const label = reasonLabel(item.reason);
          return (
            <View key={item.id} style={styles.card}>
              <Text style={styles.meta}>
                {(room ? (language === 'fr' ? room.titleFr : room.titleWo) : item.roomId)}
                {' · '}
                {new Date(item.timestamp).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                {item.isAnonymous ? ` · ${copy.anonymous}` : ''}
              </Text>
              {label ? (
                <Text style={[styles.reason, item.reason === 'grooming' && styles.reasonAlert]}>
                  {item.reason === 'grooming' ? '⚠ ' : ''}
                  {label}
                  {item.reportCount > 0 ? ` · ${item.reportCount} ${copy.reports}` : ''}
                </Text>
              ) : null}
              <Text style={styles.body}>{item.text}</Text>
              <View style={styles.actions}>
                <Pressable
                  onPress={() => run(item.id, 'approve')}
                  style={[styles.button, styles.approve]}
                  accessibilityRole="button"
                >
                  <Text style={styles.buttonTextLight}>{copy.approve}</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setRejectReason('');
                    setRejecting(item.id);
                  }}
                  style={[styles.button, styles.reject]}
                  accessibilityRole="button"
                >
                  <Text style={styles.buttonTextDark}>{copy.reject}</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleBan(item.id)}
                  style={[styles.button, styles.ban]}
                  accessibilityRole="button"
                >
                  <Text style={styles.buttonTextLight}>{copy.ban}</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Modal
        animationType="fade"
        transparent
        visible={!!rejecting}
        onRequestClose={() => setRejecting(null)}
      >
        <Pressable style={styles.overlay} onPress={() => setRejecting(null)}>
          <Pressable style={styles.modalCard} onPress={() => undefined}>
            <Text style={styles.modalTitle}>{copy.rejectTitle}</Text>
            <TextInput
              value={rejectReason}
              onChangeText={setRejectReason}
              placeholder={copy.rejectPlaceholder}
              placeholderTextColor="rgba(74,47,39,0.45)"
              maxLength={160}
              style={styles.input}
            />
            <View style={styles.actions}>
              <Pressable onPress={() => setRejecting(null)} style={[styles.button, styles.reject]}>
                <Text style={styles.buttonTextDark}>{copy.cancel}</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  const id = rejecting;
                  setRejecting(null);
                  if (id) {
                    run(id, 'reject', rejectReason).catch(() => undefined);
                  }
                }}
                style={[styles.button, styles.ban]}
              >
                <Text style={styles.buttonTextLight}>{copy.confirm}</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COMMUNITY_COLORS.beige,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COMMUNITY_COLORS.deepGreen,
  },
  subtitle: {
    fontSize: 13,
    color: COMMUNITY_COLORS.cacao,
  },
  content: {
    padding: 16,
    gap: 12,
  },
  info: {
    fontSize: 14,
    color: COMMUNITY_COLORS.cacao,
    textAlign: 'center',
    marginTop: 12,
  },
  card: {
    backgroundColor: COMMUNITY_COLORS.warmWhite,
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  meta: {
    fontSize: 12,
    color: COMMUNITY_COLORS.cacao,
  },
  reason: {
    fontSize: 12,
    fontWeight: '600',
    color: COMMUNITY_COLORS.copper,
  },
  reasonAlert: {
    fontSize: 13,
    fontWeight: '700',
    color: COMMUNITY_COLORS.terracotta,
  },
  body: {
    fontSize: 15,
    color: COMMUNITY_COLORS.cacao,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  approve: {
    backgroundColor: COMMUNITY_COLORS.deepGreen,
  },
  reject: {
    backgroundColor: COMMUNITY_COLORS.sand,
  },
  ban: {
    backgroundColor: '#d4183d',
  },
  buttonTextLight: {
    color: COMMUNITY_COLORS.warmWhite,
    fontWeight: '700',
  },
  buttonTextDark: {
    color: COMMUNITY_COLORS.cacao,
    fontWeight: '700',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: COMMUNITY_COLORS.warmWhite,
    borderRadius: 16,
    padding: 18,
    gap: 10,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COMMUNITY_COLORS.cacao,
  },
  input: {
    borderWidth: 1,
    borderColor: COMMUNITY_COLORS.sand,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COMMUNITY_COLORS.cacao,
  },
});
