import { Slot } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import AppAlertHost from '../../components/AppAlertHost';
import AppLockGate from '../../components/AppLockGate';
import BottomNav from '../../components/BottomNav';
import DiscreteModeGate from '../../components/DiscreteModeGate';
import DiscreteScreenGuard from '../../components/DiscreteScreenGuard';
import ErrorBoundary from '../../components/ErrorBoundary';
import InitialFlowGate from '../../components/InitialFlowGate';
import QuickHideOverlay from '../../components/QuickHideOverlay';
import SplashScreen from '../../screens/splash';
import { installVisualViewportFix } from '../../utils/webViewport';

export function RootLayout() {
  const [showBootSplash, setShowBootSplash] = useState(true);
  // Version web : l'app suit la zone visible quand le clavier s'ouvre.
  useEffect(() => installVisualViewportFix(), []);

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
