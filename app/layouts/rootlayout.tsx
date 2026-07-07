import { Slot } from 'expo-router';

import InitialFlowGate from '../../components/InitialFlowGate';

export function RootLayout() {
  return (
    <InitialFlowGate>
      <Slot />
    </InitialFlowGate>
  );
}

export default RootLayout;
