import '../lib/sentry';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import ConsentedSpeedInsights from '../components/ConsentedSpeedInsights';
import ConsentedWebAnalytics from '../components/ConsentedWebAnalytics';
import { ActionTrackingProvider } from '../context/ActionTrackingContext';
import { AppProvider } from '../context/appcontext';
import { OnboardingProvider } from '../context/OnboardingContext';
import { SeedsProvider } from '../context/SeedsContext';
import { SupabaseAuthProvider } from '../context/SupabaseAuthContext';
import { RootLayout } from './layouts/rootlayout';

export default function Layout() {
  return (
    <SafeAreaProvider>
      <SupabaseAuthProvider>
        <AppProvider>
          <OnboardingProvider>
            <ActionTrackingProvider>
              <SeedsProvider>
                <RootLayout />
              </SeedsProvider>
              <ConsentedWebAnalytics />
              <ConsentedSpeedInsights />
            </ActionTrackingProvider>
          </OnboardingProvider>
        </AppProvider>
      </SupabaseAuthProvider>
    </SafeAreaProvider>
  );
}
