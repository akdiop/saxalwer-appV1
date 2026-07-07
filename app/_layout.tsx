import { SafeAreaProvider } from 'react-native-safe-area-context';

import '../utils/storageKeyMigration';
import { ActionTrackingProvider } from '../context/ActionTrackingContext';
import { AppProvider } from '../context/appcontext';
import { OnboardingProvider } from '../context/OnboardingContext';
import { ProfileMockProvider } from '../context/ProfileMockContext';
import { RootLayout } from './layouts/rootlayout';

export default function Layout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <ProfileMockProvider>
          <OnboardingProvider>
            <ActionTrackingProvider>
              <RootLayout />
            </ActionTrackingProvider>
          </OnboardingProvider>
        </ProfileMockProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
