import { supabase, supabaseConfig } from '../lib/supabase';

export type RemoteFeedback = {
  type: 'suggestion' | 'bug' | 'appreciation' | 'request' | 'temoignage';
  message: string;
  rating?: number;
  displayName?: string;
  language: 'fr' | 'wo';
};

/**
 * Envoie le retour/témoignage à l'équipe, via l'Edge Function qui relaie
 * vers Airtable (tables Feedback / Bugs) - canal réservé aux testeuses.
 * Best-effort : le retour est de toute façon conservé localement par
 * addFeedback, donc un échec réseau est silencieux et non bloquant.
 */
export const submitFeedbackRemote = async (feedback: RemoteFeedback): Promise<boolean> => {
  if (!supabaseConfig.isConfigured) {
    return false;
  }

  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      return false;
    }

    const { error } = await supabase.functions.invoke('submit-airtable-feedback', {
      body: {
        type: feedback.type,
        message: feedback.message.slice(0, 2000),
        rating: feedback.rating,
        displayName: feedback.displayName?.trim().slice(0, 40) || undefined,
        language: feedback.language,
      },
    });

    return !error;
  } catch {
    return false;
  }
};
