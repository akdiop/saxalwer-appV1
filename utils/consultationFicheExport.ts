import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import type { DeclaredSymptom, SavedQuestion } from '../context/ActionTrackingContext';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildConsultationFicheHtml(
  symptoms: DeclaredSymptom[],
  questions: SavedQuestion[],
  wo: boolean
): string {
  const dateLabel = new Date().toLocaleDateString(wo ? 'fr-SN' : 'fr-FR');

  const symptomsHtml = symptoms.length
    ? symptoms
        .map(
          (symptom) => `
      <div class="symptom">
        <h3>${escapeHtml(symptom.label)}</h3>
        <ul>
          ${symptom.qa
            .filter((entry) => entry.answer.trim().length > 0)
            .map((entry) => `<li><strong>${escapeHtml(entry.question)}</strong> — ${escapeHtml(entry.answer)}</li>`)
            .join('')}
        </ul>
      </div>`
        )
        .join('')
    : `<p class="empty">${wo ? 'Amul benn màndarga bu ñu bind' : 'Aucun symptôme enregistré'}</p>`;

  const questionsHtml = questions.length
    ? `<ul>${questions.map((question) => `<li>${escapeHtml(question.question)}</li>`).join('')}</ul>`
    : `<p class="empty">${wo ? 'Amul benn laaj bu ñu bind' : 'Aucune question enregistrée'}</p>`;

  return `<!doctype html>
<html lang="${wo ? 'wo' : 'fr'}">
  <head>
    <meta charset="utf-8" />
    <title>${wo ? 'Fiche ngir seetu doktoor' : 'Fiche de consultation'}</title>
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
      h1 { font-size: 24px; color: #1A3C34; margin: 0 0 4px; }
      .date { font-size: 13px; color: #8A7A6E; margin-bottom: 24px; }
      h2 { font-size: 16px; color: #B5622A; margin: 24px 0 10px; }
      h3 { font-size: 14px; color: #1A3C34; margin: 16px 0 6px; }
      ul { padding-left: 18px; margin: 0 0 12px; }
      li { font-size: 13px; line-height: 1.5; margin-bottom: 6px; }
      .symptom {
        background: #F5F1E6;
        border-left: 4px solid #B5622A;
        border-radius: 8px;
        padding: 12px 16px;
        margin-bottom: 12px;
      }
      .empty { font-size: 13px; font-style: italic; color: #8A7A6E; }
      .disclaimer {
        font-size: 11px;
        font-style: italic;
        color: #8A7A6E;
        margin-top: 24px;
        border-top: 1px solid #E8DCCB;
        padding-top: 12px;
      }
      @media print {
        body { padding: 12mm; }
      }
    </style>
  </head>
  <body>
    <div class="brand">${wo ? 'SaxalWér — Fiche ngir seetu doktoor' : 'SaxalWér — Fiche de consultation'}</div>
    <h1>${wo ? 'Sama fiche ngir doktoor bi' : 'Ma fiche pour le médecin'}</h1>
    <div class="date">${dateLabel}</div>

    <h2>${wo ? 'Màndarga yi' : 'Symptômes'}</h2>
    ${symptomsHtml}

    <h2>${wo ? 'Sama laaj ak li may xaar-xaarlu' : 'Mes questions et doutes'}</h2>
    ${questionsHtml}

    <p class="disclaimer">${
      wo
        ? 'Fiche bii ab fàttalikaay bu sa bopp la, du wuutu xamal jàngoro bu doktoor (diagnostic). Wone ko sa doktoor ni lu ngeen di tàmbalee seetu bi.'
        : "Cette fiche est un aide-mémoire personnel, elle ne remplace pas un diagnostic médical. Présente-la à ton médecin comme point de départ pour la consultation."
    }</p>
  </body>
</html>`;
}

/**
 * Génère et partage en PDF la fiche de consultation issue du chatbot
 * (même mécanique que shareFicheAsPdf dans ficheExport.ts).
 */
export async function downloadConsultationFiche(
  symptoms: DeclaredSymptom[],
  questions: SavedQuestion[],
  wo = false
): Promise<void> {
  const html = buildConsultationFicheHtml(symptoms, questions, wo);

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
      dialogTitle: wo ? 'Fiche ngir seetu doktoor' : 'Fiche de consultation',
      UTI: 'com.adobe.pdf',
    });
  } else {
    await Print.printAsync({ uri });
  }
}

/**
 * Imprime ou partage en PDF une page HTML déjà construite (fiche de
 * consultation de l'article, utils/consultationSheet.ts).
 */
export async function printOrShareHtml(html: string, title: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 300);
    return;
  }
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: title, UTI: 'com.adobe.pdf' });
  } else {
    await Print.printAsync({ uri });
  }
}
