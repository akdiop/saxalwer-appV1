import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import type { FicheHighlight } from '../data/ficheHighlights';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildFicheHtml(fiche: FicheHighlight, articleTitle: string, wo: boolean): string {
  const pointsHtml = fiche.points
    .map((point) => `<li>${escapeHtml(wo ? point.textWo || point.text : point.text)}</li>`)
    .join('');
  const pill = wo ? fiche.pillWo || fiche.pill : fiche.pill;
  const subtitle = wo ? fiche.subtitleWo || fiche.subtitle : fiche.subtitle;
  const intro = wo ? fiche.introWo || fiche.intro : fiche.intro;
  const retain = wo ? fiche.retainWo || fiche.retain : fiche.retain;
  const consult = wo ? fiche.consultWo || fiche.consult : fiche.consult;

  return `<!doctype html>
<html lang="${wo ? 'wo' : 'fr'}">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(articleTitle)}</title>
    <style>
      body {
        font-family: -apple-system, Helvetica, Arial, sans-serif;
        color: #4A2F27;
        padding: 32px;
        max-width: 680px;
        margin: 0 auto;
      }
      .brand {
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 1px;
        text-transform: uppercase;
        color: #A65D40;
        margin-bottom: 8px;
      }
      .pill {
        display: inline-block;
        background: #B5622A;
        color: #FFFFFF;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.6px;
        text-transform: uppercase;
        padding: 6px 14px;
        border-radius: 20px;
        margin-bottom: 14px;
      }
      h1 { font-size: 24px; color: #1A3C34; margin: 0 0 6px; }
      .subtitle { font-style: italic; color: #A65D40; margin-bottom: 16px; }
      .intro { font-size: 15px; line-height: 1.5; margin-bottom: 20px; }
      h2 { font-size: 16px; color: #B5622A; margin-bottom: 10px; }
      ul { padding-left: 18px; margin-bottom: 20px; }
      li { font-size: 14px; line-height: 1.5; margin-bottom: 8px; }
      .retain {
        background: #1A3C34;
        color: #F3EEE2;
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 16px;
        font-size: 13px;
        line-height: 1.5;
      }
      .retain strong { font-size: 15px; }
      .consult {
        background: #F5F1E6;
        border-left: 4px solid #B5622A;
        border-radius: 8px;
        padding: 14px 16px;
        margin-bottom: 20px;
      }
      .consult h2 { color: #B5622A; margin-bottom: 6px; }
      .consult p { font-size: 13px; line-height: 1.5; margin: 0; }
      .disclaimer { font-size: 11px; font-style: italic; color: #8A7A6E; }
      @media print {
        body { padding: 12mm; }
      }
    </style>
  </head>
  <body>
    <div class="brand">${wo ? 'SaxalWér — Fiche jàng' : 'SaxalWér — Fiche éducative'}</div>
    <div class="pill">${escapeHtml(pill)}</div>
    <h1>${escapeHtml(articleTitle)}</h1>
    <div class="subtitle">${escapeHtml(subtitle)}</div>
    <p class="intro">${escapeHtml(intro)}</p>
    <h2>${wo ? 'Lu am solo' : "L'essentiel"}</h2>
    <ul>${pointsHtml}</ul>
    <div class="retain"><strong>${wo ? 'Bàyyi ci xol.' : 'À retenir.'}</strong> ${escapeHtml(retain)}</div>
    <div class="consult">
      <h2>${wo ? 'Kañ nga wara wër doktoor ?' : 'Quand consulter ?'}</h2>
      <p>${escapeHtml(consult)}</p>
    </div>
    <p class="disclaimer">${wo ? 'Xibaar jàng. Waxul ne dafa wuutu benn consultation médical.' : 'Information à visée éducative. Ne remplace pas une consultation médicale.'}</p>
  </body>
</html>`;
}

export async function shareFicheAsPdf(fiche: FicheHighlight, articleTitle: string, wo = false): Promise<void> {
  const html = buildFicheHtml(fiche, articleTitle, wo);

  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') {
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      return;
    }
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 300);
    return;
  }

  const { uri } = await Print.printToFileAsync({ html });
  const canShare = await Sharing.isAvailableAsync();

  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: articleTitle,
      UTI: 'com.adobe.pdf',
    });
  } else {
    await Print.printAsync({ uri });
  }
}
