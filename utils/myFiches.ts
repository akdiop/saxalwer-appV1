import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Article } from '../data/articles';
import { getFicheHighlight } from '../data/ficheHighlights';

const MY_FICHES_KEY = 'saxalwer_my_fiches';
const MAX_FICHES = 60;

export interface MyFiche {
  id: string;
  articleId: number;
  title: string;
  pill: string;
  intro: string;
  points: string[];
  retain?: string;
  consult?: string;
  createdAt: number;
  language?: 'fr' | 'wo';
}

/**
 * Construit la fiche synthétique d'un article : à partir de la fiche
 * éditoriale (ficheHighlights) quand elle existe, sinon automatiquement
 * depuis le contenu (description, première liste, encadrés). Respecte la
 * langue de l'appli au moment de la création, sinon une utilisatrice en
 * wolof se retrouverait avec une fiche en français.
 */
export const buildFicheFromArticle = (
  article: Article,
  wo = false
): Omit<MyFiche, 'id' | 'createdAt'> => {
  const highlight = getFicheHighlight(article.id);

  if (highlight) {
    return {
      articleId: article.id,
      title: wo ? article.titleWo || article.title : article.title,
      pill: wo ? highlight.pillWo || highlight.pill : highlight.pill,
      intro: wo ? highlight.introWo || highlight.intro : highlight.intro,
      points: highlight.points.map((point) => (wo ? point.textWo || point.text : point.text)),
      retain: wo ? highlight.retainWo || highlight.retain : highlight.retain,
      consult: wo ? highlight.consultWo || highlight.consult : highlight.consult,
      language: wo ? 'wo' : 'fr',
    };
  }

  const firstList = article.content.find(
    (section) => section.type === 'list' && (section.itemsFr?.length || section.itemsWo?.length || section.items?.length)
  );
  const firstWarning = article.content.find((section) => section.type === 'warning');
  const firstTip = article.content.find((section) => section.type === 'tip');

  return {
    articleId: article.id,
    title: wo ? article.titleWo || article.title : article.title,
    pill: wo ? article.categoryWo || article.category : article.category,
    intro: wo ? article.descriptionWo || article.description : article.description,
    points: (wo
      ? firstList?.itemsWo ?? firstList?.itemsFr ?? firstList?.items
      : firstList?.itemsFr ?? firstList?.items ?? []
    )?.slice(0, 5) ?? [],
    retain: wo ? firstTip?.wo || firstTip?.fr || firstTip?.content : firstTip?.fr ?? firstTip?.content,
    consult: wo
      ? firstWarning?.wo || firstWarning?.fr || firstWarning?.content
      : firstWarning?.fr ?? firstWarning?.content,
    language: wo ? 'wo' : 'fr',
  };
};

export const listMyFiches = async (): Promise<MyFiche[]> => {
  try {
    const raw = await AsyncStorage.getItem(MY_FICHES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveMyFiche = async (article: Article, language: 'fr' | 'wo' = 'fr'): Promise<MyFiche> => {
  const fiches = await listMyFiches();
  const existing = fiches.find((fiche) => fiche.articleId === article.id);
  if (existing) {
    return existing;
  }

  const fiche: MyFiche = {
    ...buildFicheFromArticle(article, language === 'wo'),
    id: `fiche_${Date.now()}`,
    createdAt: Date.now(),
  };
  const updated = [fiche, ...fiches].slice(0, MAX_FICHES);
  await AsyncStorage.setItem(MY_FICHES_KEY, JSON.stringify(updated));
  return fiche;
};

export const removeMyFiche = async (id: string): Promise<void> => {
  const fiches = await listMyFiches();
  await AsyncStorage.setItem(
    MY_FICHES_KEY,
    JSON.stringify(fiches.filter((fiche) => fiche.id !== id))
  );
};

export const ficheToText = (fiche: MyFiche): string => {
  const wo = fiche.language === 'wo';
  const lines = [
    `FICHE SAXALWÉR — ${fiche.pill.toUpperCase()}`,
    fiche.title,
    '',
    fiche.intro,
    '',
    wo ? 'LU AM SOLO' : "L'ESSENTIEL",
    ...fiche.points.map((point) => `• ${point}`),
  ];
  if (fiche.retain) {
    lines.push('', wo ? 'BÀYYI CI XOL' : 'À RETENIR', fiche.retain);
  }
  if (fiche.consult) {
    lines.push('', wo ? 'KAÑ NGA WARA WËR DOKTOOR ?' : 'QUAND CONSULTER ?', fiche.consult);
  }
  lines.push(
    '',
    wo
      ? 'Xibaar jàng — waxul ne dafa wuutu benn consultation médical.'
      : 'Information éducative — ne remplace pas une consultation médicale.',
    'www.saxalwer.com'
  );
  return lines.join('\n');
};

/** HTML imprimable (export PDF via la boîte d'impression du navigateur). */
export const ficheToHtml = (fiche: MyFiche): string => {
  const wo = fiche.language === 'wo';
  return `<!DOCTYPE html>
<html lang="${wo ? 'wo' : 'fr'}"><head><meta charset="utf-8"><title>${fiche.title}</title>
<style>
  body { font-family: Georgia, serif; color: #4A2F27; background: #F5F1E6; margin: 0; padding: 32px; }
  .card { background: #FFF9F1; border: 1px solid #E8DCCB; border-radius: 16px; padding: 28px; max-width: 640px; margin: 0 auto; }
  .pill { display: inline-block; background: rgba(181,98,42,0.12); color: #B5622A; font-size: 12px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; border-radius: 999px; padding: 6px 14px; }
  h1 { color: #1A3C34; font-size: 26px; margin: 14px 0 8px; }
  .intro { font-size: 15px; line-height: 1.6; }
  h2 { color: #B5622A; font-size: 13px; letter-spacing: 1.2px; text-transform: uppercase; margin-top: 22px; }
  li { margin-bottom: 8px; line-height: 1.5; }
  .retain { background: #1A3C34; color: #F5F1E6; border-radius: 12px; padding: 14px 16px; margin-top: 18px; }
  .consult { background: #F5F1E6; border-left: 4px solid #B5622A; border-radius: 8px; padding: 14px 16px; margin-top: 12px; }
  .footer { font-size: 11px; opacity: 0.7; margin-top: 24px; font-style: italic; }
</style></head><body><div class="card">
<span class="pill">${fiche.pill}</span>
<h1>${fiche.title}</h1>
<p class="intro">${fiche.intro}</p>
<h2>${wo ? 'Lu am solo' : "L'essentiel"}</h2>
<ul>${fiche.points.map((point) => `<li>${point}</li>`).join('')}</ul>
${fiche.retain ? `<div class="retain"><strong>${wo ? 'Bàyyi ci xol —' : 'À retenir —'}</strong> ${fiche.retain}</div>` : ''}
${fiche.consult ? `<div class="consult"><strong>${wo ? 'Kañ nga wara wër doktoor ?' : 'Quand consulter ?'}</strong> ${fiche.consult}</div>` : ''}
<p class="footer">${wo ? 'Fiche SaxalWér — xibaar jàng, waxul ne dafa wuutu benn consultation médical. www.saxalwer.com' : 'Fiche SaxalWér — information éducative, ne remplace pas une consultation médicale. www.saxalwer.com'}</p>
</div><script>window.onload = () => window.print();</script></body></html>`;
};
