import { usePathname } from 'expo-router';
import React from 'react';
import { Animated, AppState, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../constants/colors';
import { syncMyEntries } from '../utils/raffleApi';
import { secureStorage } from '../utils/secureStorage';
import {
  DISCOVERY_ROUTES,
  EMPTY_SEEDS,
  applyExpiry,
  award,
  balanceOf,
  buyTicket as buyTicketPure,
  expiresOn,
  isProfileComplete,
  levelOf,
  markSynced,
  pendingDraws,
  parseSeedState,
  recordOpen,
  type SeedAction,
  type SeedState,
} from '../utils/seeds';
import { earnSeeds, subscribeSeeds } from '../utils/seedsEvents';
import { useApp } from './appcontext';

export const SEEDS_STORAGE_KEY = 'saxalwer_seeds_v1';

interface SeedsContextValue {
  ready: boolean;
  balance: number;
  earned: number;
  /** Actions déjà récompensées (« action:clé »), pour Mes réussites et Mon apprentissage. */
  rewarded: string[];
  level: ReturnType<typeof levelOf>;
  todayCount(action: SeedAction): number;
  ticketsFor(drawId: string): number;
  /** Date d'expiration du solde (AAAA-MM-JJ), repoussée de 3 mois à chaque gain. */
  expiresOn: string | null;
  /** Échange 100 graines contre un ticket ; renvoie le nombre de tickets et s'il est déjà transmis, ou null. */
  buyTicket(drawId: string): Promise<{ count: number; synced: boolean } | null>;
  /** Transmet les tickets en attente (sans connexion au moment de l'échange). */
  syncTickets(): Promise<void>;
}

const SeedsContext = React.createContext<SeedsContextValue | null>(null);

export function useSeeds(): SeedsContextValue {
  const value = React.useContext(SeedsContext);
  if (!value) throw new Error('useSeeds doit être utilisé dans SeedsProvider');
  return value;
}

export function SeedsProvider({ children }: { children: React.ReactNode }) {
  const { discreteMode, language, isLoaded, isOnboarded, userProfile } = useApp();
  const wo = language === 'wo';
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const [state, setState] = React.useState<SeedState>(EMPTY_SEEDS);
  const [ready, setReady] = React.useState(false);
  const stateRef = React.useRef<SeedState>(EMPTY_SEEDS);
  const [toast, setToast] = React.useState<number | null>(null);
  const opacity = React.useRef(new Animated.Value(0)).current;
  const discreteRef = React.useRef(discreteMode);
  discreteRef.current = discreteMode;

  const commit = React.useCallback((next: SeedState) => {
    stateRef.current = next;
    setState(next);
    secureStorage.setItem(SEEDS_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const showGain = React.useCallback(
    (gained: number) => {
      // Mode discret : aucune animation ni message.
      if (gained <= 0 || discreteRef.current) return;
      setToast(gained);
      opacity.setValue(0);
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.delay(1400),
        Animated.timing(opacity, { toValue: 0, duration: 260, useNativeDriver: true }),
      ]).start(() => setToast(null));
    },
    [opacity]
  );

  // Chargement, puis série de jours d'ouverture.
  React.useEffect(() => {
    let active = true;
    secureStorage
      .getItem(SEEDS_STORAGE_KEY)
      .catch(() => null)
      .then((raw) => {
        if (!active) return;
        const loaded = applyExpiry(parseSeedState(raw), new Date()).state;
        const opened = recordOpen(loaded, new Date());
        commit(opened.state);
        setReady(true);
        showGain(opened.gained);
      });
    return () => {
      active = false;
    };
  }, [commit, showGain]);

  // Actions signalées par les écrans.
  React.useEffect(
    () =>
      subscribeSeeds((event) => {
        if (event.type === 'reset') {
          commit(EMPTY_SEEDS);
          return;
        }
        const result = award(stateRef.current, event.action, event.key, new Date());
        if (result.gained > 0) {
          commit(result.state);
          showGain(result.gained);
        }
      }),
    [commit, showGain]
  );

  // Accueil terminé, profil complété, rubriques découvertes.
  React.useEffect(() => {
    if (!ready || !isLoaded) return;
    if (isOnboarded) earnSeeds('onboarding', 'once');
    if (isProfileComplete(userProfile)) earnSeeds('profile_complete', 'once');
  }, [ready, isLoaded, isOnboarded, userProfile]);

  React.useEffect(() => {
    if (!ready || !pathname) return;
    const route = DISCOVERY_ROUTES.find((r) => pathname === r || pathname.startsWith(`${r}/`));
    if (route) earnSeeds('rubric_discovered', route);
  }, [ready, pathname]);

  // Tickets échangés sans connexion : renvoyés au démarrage, au retour dans
  // l'application et toutes les 2 minutes tant qu'il en reste.
  const syncingRef = React.useRef(false);
  const syncTickets = React.useCallback(async () => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    try {
      for (const drawId of pendingDraws(stateRef.current)) {
        const count = stateRef.current.ticketsByDraw[drawId] ?? 0;
        if (await syncMyEntries(drawId, count)) {
          commit(markSynced(stateRef.current, drawId, count));
        }
      }
    } finally {
      syncingRef.current = false;
    }
  }, [commit]);

  const hasPending = pendingDraws(state).length > 0;
  React.useEffect(() => {
    if (!ready) return;
    void syncTickets();
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') void syncTickets();
    });
    const timer = hasPending ? setInterval(() => void syncTickets(), 120_000) : null;
    return () => {
      sub.remove();
      if (timer) clearInterval(timer);
    };
  }, [ready, hasPending, syncTickets]);

  const value = React.useMemo<SeedsContextValue>(
    () => ({
      ready,
      balance: balanceOf(state),
      earned: state.earned,
      rewarded: state.rewarded,
      level: levelOf(state.earned),
      todayCount: (action) => (state.day ? state.dayCounts[action] ?? 0 : 0),
      ticketsFor: (drawId) => state.ticketsByDraw[drawId] ?? 0,
      expiresOn: expiresOn(state),
      buyTicket: async (drawId) => {
        const result = buyTicketPure(stateRef.current, drawId);
        if (!result.ok) return null;
        commit(result.state);
        await syncTickets();
        const count = stateRef.current.ticketsByDraw[drawId] ?? 0;
        return { count, synced: (stateRef.current.syncedByDraw[drawId] ?? 0) >= count };
      },
      syncTickets,
    }),
    [ready, state, commit, syncTickets]
  );

  return (
    <SeedsContext.Provider value={value}>
      {children}
      {toast !== null ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.toast, { top: insets.top + 12, opacity }]}
          accessibilityLiveRegion="polite"
        >
          <Text style={styles.toastText}>
            {wo ? `+${toast} doomi jiwu` : `+${toast} graines`}
          </Text>
        </Animated.View>
      ) : null}
    </SeedsContext.Provider>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: colors.deepGreen,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  toastText: { color: colors.beige, fontWeight: '700', fontSize: 14 },
});
