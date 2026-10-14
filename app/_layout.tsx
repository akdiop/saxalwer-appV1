import '../lib/sentry';

import { Analytics } from '@vercel/analytics/react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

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
              {/* Vercel Analytics manipule `document` : version web uniquement. */}
              {Platform.OS === 'web' ? <Analytics /> : null}
            </ActionTrackingProvider>
          </OnboardingProvider>
        </AppProvider>
      </SupabaseAuthProvider>
    </SafeAreaProvider>
  );
}
