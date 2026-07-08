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
