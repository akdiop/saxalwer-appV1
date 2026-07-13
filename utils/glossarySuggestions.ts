import { supabase, supabaseConfig } from '../lib/supabase';
import { secureStorage } from './secureStorage';

const PENDING_SUGGESTIONS_KEY = 'saxalwer_glossary_suggestions_pending';
const MAX_PENDING = 30;

export type GlossarySuggestion = {
  term: string;
  details?: string;
  language: 'fr' | 'wo';
};

type PendingSuggestion = GlossarySuggestion & { queuedAt: number };

const normalizeTerm = (value: string) => value.trim().replace(/\s+/g, ' ').slice(0, 80);

const readPending = async (): Promise<PendingSuggestion[]> => {
  try {
    const raw = await secureStorage.getItem(PENDING_SUGGESTIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writePending = async (items: PendingSuggestion[]) => {
  try {
    await secureStorage.setItem(PENDING_SUGGESTIONS_KEY, JSON.stringify(items.slice(-MAX_PENDING)));
  } catch {
    // Stockage local indisponible : la proposition de cette session est perdue,
    // mais l'UX reste non bloquante.
  }
};

const insertRemote = async (suggestion: GlossarySuggestion): Promise<boolean> => {
  if (!supabaseConfig.isConfigured) {
    return false;
  }

  try {
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user?.id;
    if (!userId) {
      return false;
    }

    const { error } = await supabase.from('glossary_suggestions').insert({
      term: suggestion.term,
      details: suggestion.details || null,
      language: suggestion.language,
      suggested_by: userId,
    });

    // Un doublon (même terme déjà proposé par cette utilisatrice) compte
    // comme un envoi réussi.
    return !error || error.code === '23505';
  } catch {
    return false;
  }
};

/**
 * Envoie une proposition de terme. Si l'envoi distant échoue (hors ligne,
 * Supabase non configuré, pas de session), la proposition est gardée en
 * file locale et retentée au prochain envoi.
 */
export const submitGlossarySuggestion = async (
  suggestion: GlossarySuggestion,
): Promise<{ ok: boolean; queued: boolean }> => {
  const term = normalizeTerm(suggestion.term);
  if (term.length < 2) {
    return { ok: false, queued: false };
  }

  const cleaned: GlossarySuggestion = {
    term,
    details: suggestion.details?.trim().slice(0, 500) || undefined,
    language: suggestion.language,
  };

  // Retente d'abord la file en attente, sans bloquer sur les échecs.
  const pending = await readPending();
  if (pending.length > 0) {
    const stillPending: PendingSuggestion[] = [];
    for (const item of pending) {
      const sent = await insertRemote(item);
      if (!sent) {
        stillPending.push(item);
      }
    }
    await writePending(stillPending);
  }

  const sent = await insertRemote(cleaned);
  if (sent) {
    return { ok: true, queued: false };
  }

  const remaining = await readPending();
  await writePending([...remaining, { ...cleaned, queuedAt: Date.now() }]);
  return { ok: true, queued: true };
};
