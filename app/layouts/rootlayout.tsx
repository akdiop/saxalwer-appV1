import { Slot, useGlobalSearchParams, usePathname, useSegments } from 'expo-router';
import { useEffect, useLayoutEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import AppAlertHost from '../../components/AppAlertHost';
import AppLockGate from '../../components/AppLockGate';
import BottomNav from '../../components/BottomNav';
import DiscreteModeGate from '../../components/DiscreteModeGate';
import DiscreteScreenGuard from '../../components/DiscreteScreenGuard';
import ErrorBoundary from '../../components/ErrorBoundary';
import InitialFlowGate from '../../components/InitialFlowGate';
import QuickHideOverlay from '../../components/QuickHideOverlay';
import TestModeBadge from '../../components/TestModeBadge';
import SplashScreen from '../../screens/splash';
import { buildNavKey, recordPath } from '../../utils/navHistory';
import { forgetScroll, installScrollMemory, restoreScroll, setScrollKey } from '../../utils/scrollMemory';
import { installVisualViewportFix } from '../../utils/webViewport';

export function RootLayout() {
  const [showBootSplash, setShowBootSplash] = useState(true);
  // Version web : l'app suit la zone visible quand le clavier s'ouvre.
  useEffect(() => installVisualViewportFix(), []);
  // Parcours, pour le bouton retour (utils/navHistory.ts), et hauteur de
  // page retrouvée au retour (utils/scrollMemory.ts, version web).
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const segments = useSegments();
  const navKey = buildNavKey(pathname, params as Record<string, string | string[] | undefined>, segments as string[]);
  useEffect(() => installScrollMemory(), []);
  useLayoutEffect(() => {
    setScrollKey(navKey);
    const kind = recordPath(navKey);
    if (kind === 'back') restoreScroll(navKey);
    else if (kind !== 'same') forgetScroll(navKey);
  }, [navKey]);

  if (showBootSplash) {
    return <SplashScreen onFinish={() => setShowBootSplash(false)} />;
  }

  return (
    <InitialFlowGate>
      <AppLockGate>
        <View style={styles.root}>
          <View style={styles.content}>
            <ErrorBoundary>
              <Slot />
            </ErrorBoundary>
            <DiscreteScreenGuard />
          </View>
          <BottomNav />
          <QuickHideOverlay />
          <DiscreteModeGate />
          <AppAlertHost />
          <TestModeBadge />
        </View>
      </AppLockGate>
    </InitialFlowGate>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});

export default RootLayout;
