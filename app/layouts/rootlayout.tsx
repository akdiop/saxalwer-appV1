import { Slot } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import BottomNav from '../../components/BottomNav';
import InitialFlowGate from '../../components/InitialFlowGate';
import QuickHideOverlay from '../../components/QuickHideOverlay';

export function RootLayout() {
  return (
    <InitialFlowGate>
      <View style={styles.root}>
        <View style={styles.content}>
          <Slot />
        </View>
        <BottomNav />
        <QuickHideOverlay />
      </View>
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
