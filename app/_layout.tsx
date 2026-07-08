import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ActionTrackingProvider } from '../context/ActionTrackingContext';
import { AppProvider } from '../context/appcontext';
import { OnboardingProvider } from '../context/OnboardingContext';
import { ProfileMockProvider } from '../context/ProfileMockContext';
import { SupabaseAuthProvider } from '../context/SupabaseAuthContext';
import { RootLayout } from './layouts/rootlayout';

export default function Layout() {
  return (
    <SafeAreaProvider>
      <SupabaseAuthProvider>
        <AppProvider>
          <ProfileMockProvider>
            <OnboardingProvider>
              <ActionTrackingProvider>
                <RootLayout />
              </ActionTrackingProvider>
            </OnboardingProvider>
          </ProfileMockProvider>
        </AppProvider>
      </SupabaseAuthProvider>
    </SafeAreaProvider>
  );
}
