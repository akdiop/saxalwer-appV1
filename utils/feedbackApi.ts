import { supabase, supabaseConfig } from '../lib/supabase';

export type RemoteFeedback = {
  type: 'suggestion' | 'bug' | 'appreciation' | 'request' | 'temoignage';
  message: string;
  rating?: number;
  displayName?: string;
  language: 'fr' | 'wo';
};

/**
 * Envoie le retour/témoignage à l'équipe (table insert-only).
 * Best-effort : le retour est de toute façon conservé localement par
 * addFeedback, donc un échec réseau est silencieux et non bloquant.
 */
export const submitFeedbackRemote = async (feedback: RemoteFeedback): Promise<boolean> => {
  if (!supabaseConfig.isConfigured) {
    return false;
  }

  try {
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user?.id;
    if (!userId) {
      return false;
    }

    const { error } = await supabase.from('user_feedback').insert({
      type: feedback.type,
      message: feedback.message.slice(0, 2000),
      rating: feedback.rating ?? null,
      display_name: feedback.displayName?.trim().slice(0, 40) || null,
      language: feedback.language,
      submitted_by: userId,
    });

    return !error;
  } catch {
    return false;
  }
};
