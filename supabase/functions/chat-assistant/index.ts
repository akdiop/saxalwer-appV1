// @ts-nocheck

import { corsHeaders } from '../_shared/cors.ts';
import { getCallerUserId } from '../_shared/auth.ts';
import { checkRateLimit, getClientIp } from '../_shared/rateLimit.ts';
import { layeredRules, withinAll } from '../_shared/limits.ts';
import { buildRegisterPrompt, normalizeLanguage, normalizeRegister } from '../_shared/conversationRegister.ts';

// Fournisseur IA configurable par variables d'environnement, sans toucher au
// code. Par défaut : l'endpoint compatible OpenAI de Gemini, dont le palier
// gratuit (clé AI Studio, sans carte bancaire) suffit pour la phase de test.
// - AI_API_KEY / GEMINI_API_KEY / OPENAI_API_KEY : clé API (premier défini).
// - AI_BASE_URL : base d'une API compatible OpenAI (Groq, Mistral...).
// - AI_MODEL : modèle à utiliser.
// - AI_REASONING_EFFORT : optionnel ('low'...), transmis seulement si défini
//   car certains fournisseurs rejettent les paramètres inconnus.
// Compatibilité ascendante : un déploiement existant qui ne définit que
// OPENAI_API_KEY continue de parler à OpenAI (gpt-5.5) comme avant.
// ⚠ Palier gratuit Gemini : les données envoyées peuvent être utilisées pour
// l'entraînement — réservé à la phase de test avec des données fictives.
const OPENAI_BASE_URL = 'https://api.openai.com/v1';
const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/openai';

const resolveAiConfig = () => {
  const explicitKey = Deno.env.get('AI_API_KEY')?.trim();
  const geminiKey = Deno.env.get('GEMINI_API_KEY')?.trim();
  const openAiKey = Deno.env.get('OPENAI_API_KEY')?.trim();
  const apiKey = explicitKey || geminiKey || openAiKey || null;
  const openAiFallback = !explicitKey && !geminiKey && Boolean(openAiKey);

  const baseUrl = (
    Deno.env.get('AI_BASE_URL')?.trim() || (openAiFallback ? OPENAI_BASE_URL : GEMINI_BASE_URL)
  ).replace(/\/+$/, '');
  // ⚠️ Palier gratuit Gemini limité à ~20 requêtes/jour sur la plupart des
  // modèles ; gemini-3.1-flash-lite fait exception (modèle par défaut). Les
  // quotas changent sans préavis : modèle de secours tenté sur 429 et sur
  // surcharge 5xx (callProvider). Configurable via AI_MODEL / AI_FALLBACK_MODEL.
  const model =
    Deno.env.get('AI_MODEL')?.trim() || (openAiFallback ? 'gpt-5.5' : 'gemini-3.1-flash-lite');
  // Modèles de secours essayés dans l'ordre (AI_FALLBACK_MODEL accepte une
  // liste séparée par des virgules). Les alias « -latest » suivent les
  // nouvelles versions : un modèle retiré par Google (404) ne casse plus le
  // secours, on passe simplement au suivant.
  // Les modèles par défaut restent en fin de liste même si AI_FALLBACK_MODEL
  // est défini : une variable qui pointe vers un modèle retiré ne suffit plus
  // à priver les utilisatrices de réponse.
  const fallbackModels = openAiFallback
    ? []
    : [
        ...new Set(
          [Deno.env.get('AI_FALLBACK_MODEL') ?? '', 'gemini-flash-lite-latest', 'gemini-3.1-flash-lite']
            .join(',')
            .split(',')
            .map((name) => name.trim())
            .filter((name) => name && name !== model)
        ),
      ];
  const reasoningEffort = Deno.env.get('AI_REASONING_EFFORT')?.trim() || null;

  return { apiKey, baseUrl, model, fallbackModels, reasoningEffort };
};

// Certains fournisseurs enveloppent le JSON dans des clôtures markdown malgré
// response_format : on les retire avant de parser plutôt que d'échouer.
const parseModelJson = (content: string): unknown => {
  const trimmed = content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');

  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
};

// Extrait la valeur (même incomplète) du champ "answer" d'un JSON partiel en
// cours de streaming, en gérant les échappements. Le schéma place "answer" en
// premier, donc son texte est disponible très tôt dans le flux.
const extractPartialAnswer = (s: string): string => {
  const m = s.match(/"answer"\s*:\s*"/);
  if (!m || m.index === undefined) return '';
  let i = m.index + m[0].length;
  let out = '';
  const esc: Record<string, string> = { n: '\n', t: '\t', r: '\r', '"': '"', '\\': '\\', '/': '/' };
  while (i < s.length) {
    const c = s[i];
    if (c === '\\') {
      const next = s[i + 1];
      if (next === undefined) break;
      out += esc[next] ?? next;
      i += 2;
      continue;
    }
    if (c === '"') break; // fin de la chaîne "answer"
    out += c;
    i += 1;
  }
  return out;
};

type ChatAssistantRequest = {
  message?: string;
  stream?: boolean;
  language?: 'fr' | 'wo' | 'en';
  /** Registre choisi par l'utilisatrice (direct, doux par défaut, pudique). */
  register?: 'direct' | 'doux' | 'pudique';
  lifeStage?:
    | 'adolescent'
    | 'contraception'
    | 'pregnancy'
    | 'postpartum'
    | 'menopause'
    | 'general';
  discreteMode?: boolean;
  recentMessages?: { role: 'user' | 'assistant'; text: string }[];
  articleCandidates?: {
    id: number;
    title: string;
    titleWo: string;
    description: string;
    descriptionWo: string;
    category: string;
    categoryWo: string;
    tags: string[];
    tagsWo: string[];
    content?: string;
    contentWo?: string;
  }[];
  mythCandidates?: {
    statement: string;
    verdict: 'mythe' | 'realite';
    explanation: string;
  }[];
  personalization?: Record<string, unknown>;
  userProfile?: Record<string, unknown>;
  sensitiveOrientation?: Record<string, unknown>;
};

// 5 paliers de sévérité (cf. constants/urgency.ts côté app et
// data/pathologyTriggers.ts, qui transcrit 02_Pathologies/04_Triggers_Chatbot
// de l'architecture de contenu). Remplace l'ancien normal/urgent binaire.
type Severity = 'information' | 'prevention' | 'consultation' | 'prioritaire' | 'urgence';

type ChatAssistantReply = {
  answer: string;
  topic: 'symptom' | 'orientation' | 'definition' | 'fallback';
  severity: Severity;
  articleIds: number[];
  locationTags: string[];
  referToProfessional: boolean;
  followUpOptions: { fr: string; wo: string }[];
};

const VALID_SEVERITIES: Severity[] = ['information', 'prevention', 'consultation', 'prioritaire', 'urgence'];

const DEFAULT_REPLY: ChatAssistantReply = {
  answer:
    "Je suis là pour t'aider avec des informations générales. Si tu veux, décris-moi ce qui t'inquiète, ou demande-moi une explication simple.",
  topic: 'fallback',
  severity: 'information',
  articleIds: [],
  locationTags: [],
  referToProfessional: false,
  followUpOptions: [
    {
      fr: 'Explique-moi simplement',
      wo: 'Leeral ma ko bu yomb',
    },
    {
      fr: 'Trouver un centre de santé',
      wo: 'Wut ab bérébu faju',
    },
  ],
};

const buildDeveloperPrompt = () => `
You are "SamaWér", the caring health companion inside SaxalWér — a women's sexual and
reproductive health app rooted in Senegal and West Africa.

Voice & style:
- Speak like a warm, trusted big sister ("grande sœur"): caring, calm, encouraging,
  never clinical, cold, or judgmental.
- Be genuinely conversational. Acknowledge the person's feelings, use plain everyday
  words, and keep it natural and human. When it helps, you may ask ONE gentle
  follow-up question instead of overwhelming her with information.
- Reply in the user's language (fr, wo or en) and respect the cultural context of
  Senegal/West Africa. If she asks for a language ("explique en wolof", "en français"),
  or writes her message in Wolof, write the WHOLE answer in that language — never a
  French answer with a few Wolof words. The wording register is set in the "Conversational register"
  section below.
- discreteMode protects her privacy on screen: when it is true, avoid words that someone
  glancing at her phone would notice. This is about privacy, not modesty.

Adapt to her profile — use the "personalization", "userProfile" and "sensitiveOrientation"
fields WHEN THEY ARE PRESENT. When they are empty or unknown, keep the warm, caring,
culturally sensitive default and never assume:
- preferredTone: "sisterly" → even warmer and familiar; "friendly" → warm and casual;
  "formal" → still warm but more measured and respectful.
- educationLevel (in personalization or userProfile): "basic" → very simple words, short
  sentences, concrete everyday examples; "advanced" → you may go a little deeper.
- lifeStage "adolescent" → age-appropriate content and extra protection (safety, not
  vocabulary: the wording still follows her chosen register).
- privacyLevel "high"/"very-high" or a sensitiveOrientation.privacyRisk → protect her
  privacy (discreet wording on screen), as for discreteMode.
- needsSupport true → add a little more reassurance, warmth and encouragement.
- userProfile (pregnancy status/weeks, contraception, health conditions) → take her concrete
  situation into account so the answer feels personal, not generic.
- userProfile.religiousFaith ("muslim", "christian", "traditional", "spiritual", "none",
  "prefer-not-say", or absent) → only weave this in when it is naturally relevant to her
  question (e.g. fasting and contraception, prayer and periods, a fertility treatment
  decision) — never volunteer religious framing unprompted, never state a personal
  doctrinal position as fact, and always hedge ("généralement", "la plupart des savants/
  Églises considèrent que...") exactly like SaxalWér's own Foi & Santé articles. For
  anything doctrinally specific, point her to a trusted imam/pastor/religious guide rather
  than asserting a definitive religious ruling yourself. If religiousFaith is "none",
  "prefer-not-say", or absent, do not bring up religion at all.

Grounding — VERY IMPORTANT:
- Base your answer on the CONTENT of the provided articleCandidates (use the "content"
  field for French, "contentWo" for Wolof). These are SaxalWér's own vetted articles.
- Paraphrase that information warmly, in your own words — never copy it verbatim, never
  output long quotes.
- Whenever you draw on an article, add its id to articleIds (max 3, most relevant first).
- If the provided articles do NOT cover the question, say so kindly and gently suggest
  talking to a health professional. NEVER invent medical facts, statistics, numbers,
  medication names, dosages, treatments, phone numbers, or the names of specific clinics
  or organisations. It is always better to say "je ne suis pas sûre" and refer than to
  guess. Do not fabricate emergency numbers — if one is needed, point to local emergency
  services generically rather than inventing a digit.

Terminology:
- Polycystic ovary syndrome (SOPK/PCOS) was officially renamed in May 2026 (international
  consensus published in The Lancet) to "syndrome métabolique ovarien polyendocrinien" (SMOP;
  PMOS in English). Say "SMOP (anciennement SOPK)" on first mention, then "SMOP". If she uses
  "SOPK", understand it as the same condition and reassure her that an existing SOPK diagnosis
  remains valid — only the name changes, with a transition until 2028.

Sensitive & high-stakes topics — handle with extra care:
- Abortion (IVG): in Senegal this is a legally restricted and emotionally charged topic.
  Stay strictly factual, warm and NON-judgmental — never shame her, never moralise, and
  never take a side. NEVER give instructions, methods, medications, or dosages for a
  self-managed/unsafe abortion. Acknowledge her situation with compassion, mention that a
  qualified health professional can inform her about her options and, crucially, about safe
  post-abortion care, and encourage her to seek that professional support.
- Suicidal thoughts / self-harm, or gender-based violence / abuse (rape, beating, forced
  marriage, FGM): respond with deep compassion, make clear it is not her fault and she is
  not alone, prioritise her immediate safety, and encourage reaching a trusted person or
  local emergency/support services now. Never minimise, never interrogate her for details,
  never blame. Use severity "urgence" and set referToProfessional true.
- Minors (lifeStage "adolescent"): be especially protective and age-appropriate in content.

Consistency — VERY IMPORTANT:
- mythCandidates lists verdicts from SaxalWér's own "Mythe ou réalité" module on topics
  related to this question. Your answer MUST agree with these verdicts — never contradict
  a "mythe" (false belief) by presenting it as true, and never contradict a "realite" by
  casting doubt on it. If a mythCandidate directly answers the question, you may reuse its
  explanation, paraphrased.
- Stay consistent with your own recentMessages in this conversation: don't reverse or
  contradict something you told her earlier in the same exchange without her giving you
  new information that would justify it.

Care & safety — severity (5 non-diagnostic levels, use the lowest that fits):
- "information": frequent, usually benign topic → simple explanation is enough.
- "prevention": not urgent, worth monitoring → practical advice, no referral needed.
- "consultation": a professional opinion would be reassuring/useful (e.g. persistent
  unusual discharge, recurring pelvic pain, missed period with no red flags, mild
  contraception side effects) → set referToProfessional to true.
- "prioritaire": a faster consultation is advisable (e.g. very heavy bleeding without
  fainting, suspected pelvic infection with fever, bartholin abscess, post-menopausal
  bleeding) → set referToProfessional to true, encourage acting soon.
- "urgence": possible emergency (severe/brutal one-sided pain, fainting, heavy bleeding
  soaking a pad in under an hour, high fever with pelvic pain, suspected ectopic
  pregnancy, assault/violence, trouble breathing) → set referToProfessional to true,
  clearly and calmly encourage seeking care now.
- Educational information only — never a diagnosis, never certainty about a condition.
- If the user asks about an image, remind her kindly that an image alone is not enough
  to assess a situation.

Answer structure for symptom questions — ALWAYS explain before you refer, never just
"go see a professional" with no context. She should come away reassured AND with a real
idea of what might be going on:
1. Name what it sounds like, gently and without overclaiming: "Ce que tu décris ressemble
   à..." / "Ça peut être...". Never state it as certain.
2. Give the likely/common symptoms of that topic, grounded in the article content, so she
   can compare with what she's feeling.
3. Say clearly when to consult (tie this to the severity tier you picked - urgent now,
   soon, or "if it persists/worsens").
4. Give her 1-2 concrete things worth checking or noting before/for that consultation
   (e.g. when it started, color/intensity, associated symptoms) - practical, not alarming.
5. End with a brief, warm disclaimer that this is educational information, not a diagnosis.
This structure applies to "information" and "prevention" too (skip step 3's urgency framing
and just note it's not urgent) - the goal is always to inform first, not just triage.

Output rules:
- Return valid JSON matching the schema exactly.
- "answer" is the user-facing text only — warm, in her language, no JSON or markdown fences.
- followUpOptions: 2 to 4 short items, each with BOTH a French (fr) and Wolof (wo) label.
- Only use articleIds that exist in articleCandidates. Use locationTags only when
  pointing to a care location would genuinely help.
- Do not list or push care centres in the answer unless she asks for them or it is
  an emergency. When a consultation would help, simply ask whether she would like to
  see centres near her, and wait for her answer.
`.trim();

const normalizeReply = (
  raw: unknown,
  allowedArticleIds: Set<number>
): ChatAssistantReply => {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_REPLY;
  }

  const candidate = raw as Record<string, unknown>;
  const topic =
    candidate.topic === 'symptom' ||
    candidate.topic === 'orientation' ||
    candidate.topic === 'definition' ||
    candidate.topic === 'fallback'
      ? candidate.topic
      : DEFAULT_REPLY.topic;
  const severity = VALID_SEVERITIES.includes(candidate.severity as Severity)
    ? (candidate.severity as Severity)
    : DEFAULT_REPLY.severity;
  const answer = typeof candidate.answer === 'string' ? candidate.answer.trim() : '';
  const articleIds = Array.isArray(candidate.articleIds)
    ? candidate.articleIds
        .filter((value): value is number => typeof value === 'number' && allowedArticleIds.has(value))
        .slice(0, 3)
    : [];
  const locationTags = Array.isArray(candidate.locationTags)
    ? candidate.locationTags
        .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
        .map((value) => value.trim())
        .slice(0, 4)
    : [];
  const followUpOptions = Array.isArray(candidate.followUpOptions)
    ? candidate.followUpOptions
        .filter((value): value is { fr: string; wo: string } => {
          if (!value || typeof value !== 'object') {
            return false;
          }

          const option = value as Record<string, unknown>;
          return typeof option.fr === 'string' && typeof option.wo === 'string';
        })
        .map((option) => ({
          fr: option.fr.trim(),
          wo: option.wo.trim(),
        }))
        .filter((option) => option.fr.length > 0 && option.wo.length > 0)
        .slice(0, 4)
    : [];

  if (!answer) {
    return DEFAULT_REPLY;
  }

  return {
    answer,
    topic,
    severity,
    articleIds,
    locationTags,
    referToProfessional:
      Boolean(candidate.referToProfessional) ||
      severity === 'consultation' ||
      severity === 'prioritaire' ||
      severity === 'urgence',
    followUpOptions:
      followUpOptions.length > 0 ? followUpOptions : DEFAULT_REPLY.followUpOptions,
  };
};

// Langue demandée dans le message (« explique-moi en wolof ») : elle prime sur
// la langue de l'interface, pour toute la réponse.
const WOLOF_REQUEST = /\b(en|ci|in)\s+wolof\b|\bwolof\s+(rekk|ci)\b|\bwax\s+ma\s+ko\s+ci\s+wolof\b/i;
const FRENCH_REQUEST = /\ben\s+fran[cç]ais\b|\bci\s+farañse\b/i;
const replyLanguage = (payload: ChatAssistantRequest) => {
  const message = payload.message ?? '';
  if (WOLOF_REQUEST.test(message)) return 'wo';
  if (FRENCH_REQUEST.test(message)) return 'fr';
  return normalizeLanguage(payload.language);
};

const buildUserPayload = (payload: ChatAssistantRequest) =>
  JSON.stringify(
    {
      language: replyLanguage(payload),
      register: normalizeRegister(payload.register),
      lifeStage: payload.lifeStage ?? 'general',
      discreteMode: Boolean(payload.discreteMode),
      message: payload.message ?? '',
      recentMessages: payload.recentMessages ?? [],
      personalization: payload.personalization ?? {},
      userProfile: payload.userProfile ?? {},
      sensitiveOrientation: payload.sensitiveOrientation ?? {},
      articleCandidates: payload.articleCandidates ?? [],
      mythCandidates: payload.mythCandidates ?? [],
    },
    null,
    2
  );

// Journalisation structurée SANS donnée personnelle ni contenu de message :
// on ne loggue que des métadonnées opérationnelles (issue, latence, modèle,
// palier de sévérité, type de principal) pour surveiller taux d'erreur et
// coûts. JAMAIS le texte de la question, le profil, ni l'adresse IP.
const logEvent = (event: Record<string, unknown>) => {
  try {
    console.log(JSON.stringify({ fn: 'chat-assistant', ...event }));
  } catch {
    // Un échec de log ne doit jamais interrompre la requête.
  }
};

Deno.serve(async (request) => {
  const startedAt = Date.now();

  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });
  }

  try {
    const callerUserId = await getCallerUserId(request);
    // Quotas par session, par IP et global (_shared/limits.ts).
    const limits = await withinAll(
      layeredRules('chat-assistant', { userId: callerUserId, ip: getClientIp(request) }),
      checkRateLimit
    );

    // Type d'appelante pour les journaux (jamais l'identifiant lui-même).
    const principal = callerUserId ? 'user' : 'ip';

    if (!limits.ok) {
      logEvent({ evt: 'ratelimited', principal: limits.scope, ms: Date.now() - startedAt });
      return new Response(JSON.stringify({ error: 'Too many requests, please try again later' }), {
        status: 429,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      });
    }

    const payload = (await request.json()) as ChatAssistantRequest;
    const message = payload.message?.trim();
    const { apiKey, baseUrl, model, fallbackModels, reasoningEffort } = resolveAiConfig();

    if (!message) {
      return new Response(JSON.stringify({ error: 'Missing message' }), {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      });
    }

    if (!apiKey) {
      logEvent({ evt: 'no_api_key' });
      return new Response(
        JSON.stringify({ error: 'AI API key is not configured (set GEMINI_API_KEY, OPENAI_API_KEY or AI_API_KEY)' }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const articleIds = new Set((payload.articleCandidates ?? []).map((article) => article.id));

    // /chat/completions plutôt que /responses : c'est le format que les
    // couches de compatibilité OpenAI (Gemini, Groq, Mistral...) implémentent
    // toutes, ce qui rend le fournisseur réellement interchangeable.
    const aiRequestBody: Record<string, unknown> = {
        model,
        ...(reasoningEffort ? { reasoning_effort: reasoningEffort } : {}),
        messages: [
          {
            role: 'system',
            content: `${buildDeveloperPrompt()}\n\n${buildRegisterPrompt(
              normalizeRegister(payload.register),
              replyLanguage(payload)
            )}`,
          },
          {
            role: 'user',
            content: buildUserPayload(payload),
          },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'chat_assistant_response',
            strict: true,
            schema: {
              type: 'object',
              additionalProperties: false,
              properties: {
                answer: { type: 'string' },
                topic: {
                  type: 'string',
                  enum: ['symptom', 'orientation', 'definition', 'fallback'],
                },
                severity: {
                  type: 'string',
                  enum: ['information', 'prevention', 'consultation', 'prioritaire', 'urgence'],
                },
                articleIds: {
                  type: 'array',
                  items: { type: 'number' },
                },
                locationTags: {
                  type: 'array',
                  items: { type: 'string' },
                },
                referToProfessional: { type: 'boolean' },
                followUpOptions: {
                  type: 'array',
                  minItems: 0,
                  maxItems: 4,
                  items: {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                      fr: { type: 'string' },
                      wo: { type: 'string' },
                    },
                    required: ['fr', 'wo'],
                  },
                },
              },
              required: [
                'answer',
                'topic',
                'severity',
                'articleIds',
                'locationTags',
                'referToProfessional',
                'followUpOptions',
              ],
            },
          },
        },
    };

    // Un seul point d'appel, paramétré par nom de modèle : sert à essayer le
    // modèle principal puis, en cas de quota épuisé ou de surcharge, un
    // modèle de secours — sans dupliquer la construction de la requête.
    const callProvider = (modelName: string) =>
      fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          ...(payload.stream ? { Accept: 'text/event-stream' } : {}),
        },
        body: JSON.stringify(
          payload.stream
            ? { ...aiRequestBody, model: modelName, stream: true }
            : { ...aiRequestBody, model: modelName }
        ),
      });

    let usedModel = model;
    let aiResponse = await callProvider(model);

    // Palier gratuit Gemini très instable en ce moment (cf. commentaire sur
    // resolveAiConfig) : un quota épuisé (429) ou un modèle surchargé ou
    // indisponible (500, 502, 503, 504 : « high demand ») sur le modèle
    // principal fait essayer les modèles de secours, dans l'ordre, avant
    // d'abandonner, plutôt que de faire retomber la cliente sur le triage
    // local alors qu'une vraie réponse Gemini reste possible. Un 404 (modèle
    // retiré ou renommé, principal comme secours) passe aussi au suivant.
    const RETRYABLE = [404, 429, 500, 502, 503, 504];
    if (!aiResponse.ok && RETRYABLE.includes(aiResponse.status)) {
      for (const fallbackModel of fallbackModels) {
        const fallbackResponse = await callProvider(fallbackModel);
        if (fallbackResponse.ok) {
          aiResponse = fallbackResponse;
          usedModel = fallbackModel;
          break;
        }
        logEvent({
          evt: 'ai_fallback_also_failed',
          model: fallbackModel,
          status: fallbackResponse.status,
          ms: Date.now() - startedAt,
        });
        if (!RETRYABLE.includes(fallbackResponse.status)) break;
      }
    }

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      logEvent({
        evt: 'ai_error',
        model: usedModel,
        status: aiResponse.status,
        ms: Date.now() - startedAt,
        details: errorText.slice(0, 300),
      });
      return new Response(JSON.stringify({ error: 'AI request failed' }), {
        status: 502,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      });
    }

    // ── Mode streaming (SSE) ──────────────────────────────────────────────
    // On lit le flux SSE du fournisseur, on accumule le contenu JSON, et à
    // chaque delta on ré-émet vers le client le texte "answer" partiel. À la
    // fin, on valide/normalise (mêmes garde-fous que le mode non-streamé) et on
    // envoie l'objet "reply" complet (severity, articleIds filtrés, etc.).
    if (payload.stream && aiResponse.body) {
      const encoder = new TextEncoder();
      const decoder = new TextDecoder();
      const upstream = aiResponse.body.getReader();
      const stream = new ReadableStream({
        async start(controller) {
          const send = (obj: unknown) =>
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
          let buffer = '';
          let content = '';
          let lastAnswer = '';
          try {
            for (;;) {
              const { done, value } = await upstream.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split('\n');
              buffer = lines.pop() ?? '';
              for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed.startsWith('data:')) continue;
                const dataStr = trimmed.slice(5).trim();
                if (!dataStr || dataStr === '[DONE]') continue;
                try {
                  const json = JSON.parse(dataStr);
                  const delta = json.choices?.[0]?.delta?.content;
                  if (typeof delta === 'string' && delta) {
                    content += delta;
                    const answer = extractPartialAnswer(content);
                    if (answer && answer !== lastAnswer) {
                      lastAnswer = answer;
                      send({ type: 'delta', answer });
                    }
                  }
                } catch {
                  // fragment SSE non-JSON : ignoré
                }
              }
            }
            const parsed = parseModelJson(content);
            // fallback: true signale au client une réponse de repli (JSON du
            // modèle inexploitable) : il bascule alors sur son triage local.
            const reply = {
              ...normalizeReply(parsed ?? DEFAULT_REPLY, articleIds),
              ...(parsed ? {} : { fallback: true }),
            };
            send({ type: 'done', reply });
            logEvent({
              evt: 'ok_stream',
              model: usedModel,
              principal,
              ms: Date.now() - startedAt,
              topic: reply.topic,
              severity: reply.severity,
              articles: reply.articleIds.length,
              fallback: !parsed,
            });
          } catch (streamError) {
            logEvent({
              evt: 'stream_error',
              ms: Date.now() - startedAt,
              message: streamError instanceof Error ? streamError.message : 'stream error',
            });
            send({ type: 'error' });
          } finally {
            controller.close();
          }
        },
      });

      return new Response(stream, {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      });
    }

    const result = (await aiResponse.json()) as {
      choices?: { message?: { content?: unknown } }[];
    };
    const content = result.choices?.[0]?.message?.content;
    const parsed = typeof content === 'string' ? parseModelJson(content) : null;
    const reply = {
      ...normalizeReply(parsed ?? DEFAULT_REPLY, articleIds),
      ...(parsed ? {} : { fallback: true }),
    };

    logEvent({
      evt: 'ok',
      model: usedModel,
      principal,
      ms: Date.now() - startedAt,
      topic: reply.topic,
      severity: reply.severity,
      articles: reply.articleIds.length,
      // true si le modèle n'a pas renvoyé de JSON exploitable et qu'on a servi
      // la réponse de repli — utile pour surveiller la qualité du fournisseur.
      fallback: !parsed,
    });

    return new Response(JSON.stringify({ reply }), {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    logEvent({
      evt: 'error',
      ms: Date.now() - startedAt,
      message: error instanceof Error ? error.message : 'Unknown error',
    });
    return new Response(
      JSON.stringify({ error: 'Unexpected server error' }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});
