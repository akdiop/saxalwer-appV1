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
}

/**
 * Construit la fiche synthétique d'un article : à partir de la fiche
 * éditoriale (ficheHighlights) quand elle existe, sinon automatiquement
 * depuis le contenu (description, première liste, encadrés).
 */
export const buildFicheFromArticle = (article: Article): Omit<MyFiche, 'id' | 'createdAt'> => {
  const highlight = getFicheHighlight(article.id);

  if (highlight) {
    return {
      articleId: article.id,
      title: article.title,
      pill: highlight.pill,
      intro: highlight.intro,
      points: highlight.points.map((point) => point.text),
      retain: highlight.retain,
      consult: highlight.consult,
    };
  }

  const firstList = article.content.find(
    (section) => section.type === 'list' && (section.itemsFr?.length || section.items?.length)
  );
  const firstWarning = article.content.find((section) => section.type === 'warning');
  const firstTip = article.content.find((section) => section.type === 'tip');

  return {
    articleId: article.id,
    title: article.title,
    pill: article.category,
    intro: article.description,
    points: (firstList?.itemsFr ?? firstList?.items ?? []).slice(0, 5),
    retain: firstTip?.fr ?? firstTip?.content,
    consult: firstWarning?.fr ?? firstWarning?.content,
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

export const saveMyFiche = async (article: Article): Promise<MyFiche> => {
  const fiches = await listMyFiches();
  const existing = fiches.find((fiche) => fiche.articleId === article.id);
  if (existing) {
    return existing;
  }

  const fiche: MyFiche = {
    ...buildFicheFromArticle(article),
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
  const lines = [
    `FICHE SAXALWÉR — ${fiche.pill.toUpperCase()}`,
    fiche.title,
    '',
    fiche.intro,
    '',
    "L'ESSENTIEL",
    ...fiche.points.map((point) => `• ${point}`),
  ];
  if (fiche.retain) {
    lines.push('', 'À RETENIR', fiche.retain);
  }
  if (fiche.consult) {
    lines.push('', 'QUAND CONSULTER ?', fiche.consult);
  }
  lines.push('', 'Information éducative — ne remplace pas une consultation médicale.', 'www.saxalwer.com');
  return lines.join('\n');
};

/** HTML imprimable (export PDF via la boîte d'impression du navigateur). */
export const ficheToHtml = (fiche: MyFiche): string => `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>${fiche.title}</title>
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
<h2>L'essentiel</h2>
<ul>${fiche.points.map((point) => `<li>${point}</li>`).join('')}</ul>
${fiche.retain ? `<div class="retain"><strong>À retenir —</strong> ${fiche.retain}</div>` : ''}
${fiche.consult ? `<div class="consult"><strong>Quand consulter ?</strong> ${fiche.consult}</div>` : ''}
<p class="footer">Fiche SaxalWér — information éducative, ne remplace pas une consultation médicale. www.saxalwer.com</p>
</div><script>window.onload = () => window.print();</script></body></html>`;
