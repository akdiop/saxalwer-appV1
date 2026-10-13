// @ts-nocheck

import { corsHeaders } from '../_shared/cors.ts';
import { getCallerUserId } from '../_shared/auth.ts';
import { checkRateLimit, getClientIp } from '../_shared/rateLimit.ts';
import { layeredRules, withinAll } from '../_shared/limits.ts';

// Transcription des messages vocaux du chat ("pose ta question à l'oral").
// Reçoit l'audio en base64, le transmet à l'API de transcription OpenAI et
// renvoie le texte, que l'app affiche et traite comme une question écrite.

// ~8 Mo d'audio après décodage (le base64 pèse ~33 % de plus).
const MAX_AUDIO_BASE64_LENGTH = 11 * 1024 * 1024;

type TranscribeRequest = {
  audioBase64?: string;
  mimeType?: string;
  language?: 'fr' | 'wo';
};

const EXTENSION_BY_MIME: Record<string, string> = {
  'audio/mp4': 'm4a',
  'audio/m4a': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/aac': 'aac',
  'audio/mpeg': 'mp3',
  'audio/webm': 'webm',
  'video/webm': 'webm',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/ogg': 'ogg',
};

const jsonResponse = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const callerUserId = await getCallerUserId(request);
    // Quotas par session, par IP et global (_shared/limits.ts).
    const limits = await withinAll(
      layeredRules('transcribe-audio', { userId: callerUserId, ip: getClientIp(request) }),
      checkRateLimit
    );

    if (!limits.ok) {
      return jsonResponse({ error: 'Too many requests, please try again later' }, 429);
    }

    const payload = (await request.json()) as TranscribeRequest;
    const audioBase64 = payload.audioBase64?.trim();
    const mimeType = payload.mimeType?.trim() || 'audio/mp4';

    if (!audioBase64) {
      return jsonResponse({ error: 'Missing audioBase64' }, 400);
    }

    if (audioBase64.length > MAX_AUDIO_BASE64_LENGTH) {
      return jsonResponse({ error: 'Audio too large' }, 413);
    }

    const openAiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAiApiKey) {
      return jsonResponse({ error: 'OPENAI_API_KEY is not configured' }, 500);
    }

    const binary = Uint8Array.from(atob(audioBase64), (char) => char.charCodeAt(0));
    const extension = EXTENSION_BY_MIME[mimeType] ?? 'm4a';

    const form = new FormData();
    form.append('file', new Blob([binary], { type: mimeType }), `voice-question.${extension}`);
    form.append('model', Deno.env.get('OPENAI_TRANSCRIBE_MODEL')?.trim() || 'whisper-1');
    // Whisper ne connaît pas le wolof : on ne force la langue qu'en français,
    // sinon on le laisse détecter (les messages wolof mêlent souvent du français).
    if (payload.language === 'fr') {
      form.append('language', 'fr');
    }

    const openAiResponse = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${openAiApiKey}` },
      body: form,
    });

    if (!openAiResponse.ok) {
      console.error('transcribe-audio: transcription failed', openAiResponse.status);
      return jsonResponse({ error: 'Transcription failed' }, 502);
    }

    const result = (await openAiResponse.json()) as { text?: string };
    const text = typeof result.text === 'string' ? result.text.trim() : '';

    if (!text) {
      return jsonResponse({ error: 'Empty transcription' }, 422);
    }

    return jsonResponse({ text }, 200);
  } catch (error) {
    console.error('transcribe-audio: unexpected error', error instanceof Error ? error.message : 'Unknown error');
    return jsonResponse({ error: 'Unexpected server error' }, 500);
  }
});
