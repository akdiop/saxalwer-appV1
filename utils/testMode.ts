import AsyncStorage from '@react-native-async-storage/async-storage';

import { resetAnonSessionCache, supabase, supabaseConfig } from '../lib/supabase';
import { TEST_MODE_KEY } from './usagePing';

/**
 * Mode test réservé à l'équipe (écran non référencé /acces-equipe).
 *
 * Connexion e-mail + mot de passe à un compte créé par l'équipe dans
 * Supabase ET inscrit dans public.test_accounts. Tout autre compte est
 * aussitôt déconnecté, avec le même message qu'un mot de passe faux : rien
 * n'indique que l'écran existe ni à qui il sert. En mode test :
 *   - les données sont rattachées au compte de test (exclu des chiffres,
 *     voir account_stats) au lieu de créer un compte anonyme de plus ;
 *   - le compteur d'usage n'envoie rien (utils/usagePing.ts) ;
 *   - Vercel Web Analytics et Speed Insights n'envoient rien
 *     (components/ConsentedWebAnalytics.tsx, ConsentedSpeedInsights.tsx) ;
 *   - un badge « Mode test » discret s'affiche (components/TestModeBadge.tsx).
 * La clé locale n'est pas effacée par « Effacer mes données ».
 *
 * L'état est partagé entre les écrans (getTestModeActive /
 * subscribeTestMode) ; loadTestMode() le lit au démarrage. Tant qu'il n'est
 * pas lu, le drapeau local seul suffit à couper les statistiques : mieux vaut
 * ne rien envoyer une seconde de trop que compter une visite de l'équipe.
 */

let active = false;
let loadStarted = false;
const listeners = new Set<() => void>();

const setActive = (value: boolean) => {
  if (active === value) return;
  active = value;
  listeners.forEach((listener) => listener());
};

export const getTestModeActive = (): boolean => active;

export const subscribeTestMode = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Lit l'état au démarrage (une seule fois). */
export const loadTestMode = (): void => {
  if (loadStarted) return;
  loadStarted = true;
  AsyncStorage.getItem(TEST_MODE_KEY)
    .then((flag) => {
      if (flag !== '1') return;
      // Drapeau présent : statistiques coupées tout de suite, puis
      // confirmation par la session (compte non anonyme).
      setActive(true);
      return isTestModeOn().then(setActive);
    })
    .catch(() => undefined);
};

/** Tests uniquement. */
export const resetTestModeForTests = (): void => {
  active = false;
  loadStarted = false;
  listeners.clear();
};

export type TestSignInResult = 'ok' | 'refused' | 'unavailable';

const backToAnonymous = async () => {
  try {
    await supabase.auth.signOut({ scope: 'local' });
  } catch {
    // Session locale effacée de toute façon.
  }
  resetAnonSessionCache();
  try {
    await supabase.auth.signInAnonymously();
  } catch {
    // Sans réseau : la session anonyme sera créée à la prochaine ouverture.
  }
};

export async function isTestModeOn(): Promise<boolean> {
  try {
    if ((await AsyncStorage.getItem(TEST_MODE_KEY)) !== '1') return false;
    const { data } = await supabase.auth.getSession();
    return Boolean(data.session && data.session.user && !data.session.user.is_anonymous);
  } catch {
    return false;
  }
}

export async function signInTestAccount(email: string, password: string): Promise<TestSignInResult> {
  if (!supabaseConfig.isConfigured) return 'unavailable';
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) return 'refused';
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error || !data.session) return 'refused';
    const { data: isTester, error: rpcError } = await supabase.rpc('am_i_test_account');
    if (rpcError || isTester !== true) {
      await backToAnonymous();
      return 'refused';
    }
    resetAnonSessionCache();
    await AsyncStorage.setItem(TEST_MODE_KEY, '1');
    setActive(true);
    return 'ok';
  } catch {
    return 'unavailable';
  }
}

export async function signOutTestAccount(): Promise<void> {
  await AsyncStorage.removeItem(TEST_MODE_KEY).catch(() => undefined);
  setActive(false);
  await backToAnonymous();
}
