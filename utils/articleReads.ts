import AsyncStorage from '@react-native-async-storage/async-storage';

import { hasAnalyticsConsent } from '../lib/datalab';
import { supabase, supabaseConfig } from '../lib/supabase';

const COUNTED_ARTICLES_KEY = 'saxalwer_counted_articles';

let cachedCounts: Record<number, number> | null = null;
let cachedAt = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

const readCountedSet = async (): Promise<Set<number>> => {
  try {
    const raw = await AsyncStorage.getItem(COUNTED_ARTICLES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
};

const writeCountedSet = async (counted: Set<number>) => {
  try {
    await AsyncStorage.setItem(COUNTED_ARTICLES_KEY, JSON.stringify([...counted]));
  } catch {
    // Non bloquant : au pire l'article sera recompté à la prochaine ouverture.
  }
};

/**
 * Comptabilise une lecture d'article, une seule fois par installation, et
 * seulement avec le consentement « statistiques » (désactivé par défaut).
 * Best-effort : sans réseau ou sans session, on n'enregistre rien et on
 * réessaiera à la prochaine ouverture de l'article.
 */
export const recordArticleRead = async (articleId: number): Promise<void> => {
  if (!supabaseConfig.isConfigured || !Number.isFinite(articleId)) {
    return;
  }
  if (!(await hasAnalyticsConsent())) {
    return;
  }

  try {
    const counted = await readCountedSet();
    if (counted.has(articleId)) {
      return;
    }

    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      return;
    }

    const { error } = await supabase.rpc('increment_article_read', {
      target_article_id: articleId,
    });

    if (!error) {
      counted.add(articleId);
      await writeCountedSet(counted);
    }
  } catch {
    // Silencieux : le compteur est purement informatif.
  }
};

/**
 * Récupère les compteurs agrégés de lecture (cache mémoire 5 min).
 * Retourne null quand ils sont indisponibles : l'UI masque alors le
 * chiffre plutôt que d'afficher un nombre inventé.
 */
export const fetchArticleReadCounts = async (): Promise<Record<number, number> | null> => {
  if (!supabaseConfig.isConfigured) {
    return null;
  }

  if (cachedCounts && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedCounts;
  }

  try {
    const { data, error } = await supabase
      .from('article_reads')
      .select('article_id, reads');

    if (error || !data) {
      return cachedCounts;
    }

    const counts: Record<number, number> = {};
    for (const row of data) {
      counts[row.article_id] = Number(row.reads) || 0;
    }

    cachedCounts = counts;
    cachedAt = Date.now();
    return counts;
  } catch {
    return cachedCounts;
  }
};
