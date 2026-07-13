import type { Session, User } from '@supabase/supabase-js';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { getSupabaseConfigError, supabase, supabaseConfig } from '../lib/supabase';

type AuthResult = {
  error: string | null;
};

type SupabaseAuthContextValue = {
  initialized: boolean;
  isConfigured: boolean;
  configurationError: string | null;
  session: Session | null;
  user: User | null;
  signOut: () => Promise<AuthResult>;
};

const SupabaseAuthContext = createContext<SupabaseAuthContextValue | undefined>(undefined);

export function SupabaseAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [initialized, setInitialized] = useState(!supabaseConfig.isConfigured);

  useEffect(() => {
    if (!supabaseConfig.isConfigured) {
      setInitialized(true);
      return;
    }

    let isMounted = true;

    // No account creation in this app: every install gets a silent, unique
    // anonymous Supabase identity (no screen, no input) so RLS-protected
    // features (community, personal data sync) have a stable auth.uid()
    // without ever asking for an email/password/phone number.
    supabase.auth.getSession().then(async ({ data, error }) => {
      if (error) {
        console.warn('Unable to restore Supabase session', error.message);
      }

      let nextSession = data.session ?? null;

      if (!nextSession) {
        const { data: anonData, error: anonError } = await supabase.auth.signInAnonymously();

        if (anonError) {
          console.warn('Unable to create anonymous session', anonError.message);
        } else {
          nextSession = anonData.session ?? null;
        }
      }

      if (!isMounted) {
        return;
      }

      setSession(nextSession);
      setInitialized(true);
    });

    if (AppState.currentState === 'active') {
      supabase.auth.startAutoRefresh();
    }

    const authListener = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setInitialized(true);
    });

    const appStateListener = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        supabase.auth.startAutoRefresh();
        return;
      }

      supabase.auth.stopAutoRefresh();
    });

    return () => {
      isMounted = false;
      authListener.data.subscription.unsubscribe();
      appStateListener.remove();
      supabase.auth.stopAutoRefresh();
    };
  }, []);

  const configurationError = getSupabaseConfigError();
  const user = session?.user ?? null;

  const value = useMemo<SupabaseAuthContextValue>(
    () => ({
      initialized,
      isConfigured: supabaseConfig.isConfigured,
      configurationError,
      session,
      user,
      signOut: async () => {
        if (!supabaseConfig.isConfigured) {
          return { error: configurationError ?? "Supabase n'est pas configuré." };
        }

        const { error } = await supabase.auth.signOut();
        return { error: error?.message ?? null };
      },
    }),
    [configurationError, initialized, session, user]
  );

  return <SupabaseAuthContext.Provider value={value}>{children}</SupabaseAuthContext.Provider>;
}

export function useSupabaseAuth() {
  const context = useContext(SupabaseAuthContext);

  if (!context) {
    throw new Error('useSupabaseAuth must be used within SupabaseAuthProvider');
  }

  return context;
}
