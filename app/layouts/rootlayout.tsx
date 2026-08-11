import { Slot } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import AppAlertHost from '../../components/AppAlertHost';
import AppLockGate from '../../components/AppLockGate';
import BottomNav from '../../components/BottomNav';
import ErrorBoundary from '../../components/ErrorBoundary';
import InitialFlowGate from '../../components/InitialFlowGate';
import QuickHideOverlay from '../../components/QuickHideOverlay';
import SplashScreen from '../../screens/splash';

export function RootLayout() {
  const [showBootSplash, setShowBootSplash] = useState(true);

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
          </View>
          <BottomNav />
          <QuickHideOverlay />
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
