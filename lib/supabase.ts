import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

import { secureStorageAdapter } from '../utils/secureStorage';

const fallbackSupabaseUrl = 'https://placeholder.supabase.co';
const fallbackSupabaseKey = 'placeholder-publishable-key';

const projectId = process.env.EXPO_PUBLIC_SUPABASE_PROJECT_ID?.trim();

// A misconfigured env var (empty string, missing "https://", stray quotes
// from a copy-paste) must never crash the whole app at startup - fall back
// to the unconfigured state instead, same as if the var were absent.
const isValidHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const stripWrappingQuotes = (value: string) => value.replace(/^['"]+|['"]+$/g, '');

const resolveSupabaseUrl = () => {
  const explicitUrl = stripWrappingQuotes(process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '');

  if (explicitUrl && isValidHttpUrl(explicitUrl)) {
    return explicitUrl;
  }

  if (projectId) {
    const derivedUrl = `https://${projectId}.supabase.co`;
    return isValidHttpUrl(derivedUrl) ? derivedUrl : null;
  }

  return null;
};

const resolveSupabasePublicKey = () => {
  const explicitKey =
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.EXPO_PUBLIC_SUPABASE_PUBLIC_ANON_KEY?.trim() ||
    '';

  const cleaned = stripWrappingQuotes(explicitKey);
  return cleaned || null;
};

const url = resolveSupabaseUrl();
const publicKey = resolveSupabasePublicKey();

export const supabaseConfig = {
  url,
  publicKey,
  projectId: projectId ?? null,
  functionsBaseUrl: url ? `${url}/functions/v1` : null,
  isConfigured: Boolean(url && publicKey),
};

export const getSupabaseConfigError = () => {
  const missing: string[] = [];

  if (!supabaseConfig.url) {
    missing.push('EXPO_PUBLIC_SUPABASE_URL (ou EXPO_PUBLIC_SUPABASE_PROJECT_ID)');
  }

  if (!supabaseConfig.publicKey) {
    missing.push(
      'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (ou EXPO_PUBLIC_SUPABASE_ANON_KEY)'
    );
  }

  if (missing.length === 0) {
    return null;
  }

  return `Configuration Supabase manquante: ${missing.join(', ')}`;
};

export const supabase = createClient(
  supabaseConfig.url ?? fallbackSupabaseUrl,
  supabaseConfig.publicKey ?? fallbackSupabaseKey,
  {
    auth: {
      storage: secureStorageAdapter,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

// Session anonyme : donne à chaque appareil un vrai JWT utilisateur (sans
// création de compte ni saisie de données), ce qui permet des quotas et une
// traçabilité anti-abus PAR UTILISATRICE côté Edge Function, plutôt que par IP
// (plusieurs utilisatrices derrière une même IP partagée, fréquent au Sénégal,
// se retrouvaient sinon dans le même seau de rate-limit).
//
// ⚠️ Nécessite d'activer « Anonymous sign-ins » dans Supabase (Auth → Settings).
// Si ce n'est pas activé (ou en cas d'erreur réseau), on échoue en silence et
// tout continue de fonctionner avec la clé anon publique — jamais de blocage.
let anonSessionPromise: Promise<string | null> | null = null;

const requestAnonSession = async (): Promise<string | null> => {
  if (!supabaseConfig.isConfigured) {
    return null;
  }
  try {
    const { data: existing } = await supabase.auth.getSession();
    if (existing.session?.access_token) {
      return existing.session.access_token;
    }
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.session?.access_token) {
      return null;
    }
    return data.session.access_token;
  } catch {
    return null;
  }
};

/**
 * Renvoie le jeton d'accès de la session (anonyme) courante, en la créant au
 * besoin. Mémoïse la tentative en cours pour ne pas déclencher plusieurs
 * connexions anonymes en parallèle. Renvoie null si l'auth anonyme n'est pas
 * disponible — l'appelant doit alors se rabattre sur la clé anon publique.
 */
export const ensureAnonSession = (): Promise<string | null> => {
  if (!anonSessionPromise) {
    anonSessionPromise = requestAnonSession();
  }
  return anonSessionPromise;
};

/** Identifiant technique de la session anonyme, pour les demandes d'accès ou de suppression. */
export const getAnonUserId = async (): Promise<string | null> => {
  if (!supabaseConfig.isConfigured) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.user?.id ?? null;
  } catch {
    return null;
  }
};

/**
 * Supprime le compte anonyme et toutes ses données côté serveur
 * (fonction SQL delete_my_account), puis ferme la session sur l'appareil.
 * Sans réseau, seule la session locale est fermée : les données serveur
 * restantes sont purgées après 12 mois d'inactivité. Renvoie true si la
 * suppression serveur a abouti.
 */
export const deleteMyAccount = async (): Promise<boolean> => {
  if (!supabaseConfig.isConfigured) return false;
  let deleted = false;
  try {
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      const { error } = await supabase.rpc('delete_my_account');
      deleted = !error;
    }
  } catch {
    deleted = false;
  }
  try {
    await supabase.auth.signOut({ scope: 'local' });
  } catch {
    // La session locale est de toute façon effacée avec le stockage.
  }
  anonSessionPromise = null;
  return deleted;
};
