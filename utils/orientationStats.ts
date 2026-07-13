import { supabase, supabaseConfig } from '../lib/supabase';

export type OrientationStat = {
  level: 'surveillance' | 'recommended' | 'priority';
  riskDimensions: string[];
  privacyRisk: boolean;
  language: 'fr' | 'wo';
};

/**
 * Envoie une statistique anonymisée d'orientation sensible.
 * Volontairement sans identifiant utilisateur ni réponses brutes :
 * seuls le niveau, les dimensions de risque et la langue partent,
 * pour piloter le contenu et les conseils de l'app en agrégé.
 * Best-effort : un échec (hors ligne, non configuré) est silencieux
 * et ne bloque jamais le parcours de l'utilisatrice.
 */
export const submitOrientationStat = async (stat: OrientationStat): Promise<boolean> => {
  if (!supabaseConfig.isConfigured) {
    return false;
  }

  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      return false;
    }

    const { error } = await supabase.from('sensitive_orientation_stats').insert({
      level: stat.level,
      risk_dimensions: stat.riskDimensions.slice(0, 12),
      privacy_risk: stat.privacyRisk,
      language: stat.language,
    });

    return !error;
  } catch {
    return false;
  }
};
