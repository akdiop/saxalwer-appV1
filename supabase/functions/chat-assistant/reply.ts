/**
 * Lecture de la réponse du modèle (JSON attendu) pour chat-assistant.
 * Logique pure, sans Deno ni import, testée par Jest (__tests__/chatAssistantReply.test.ts).
 */
import type { AssistantLanguage } from '../_shared/conversationRegister.ts';

// 5 paliers de sévérité (cf. constants/urgency.ts côté app et
// data/pathologyTriggers.ts, qui transcrit 02_Pathologies/04_Triggers_Chatbot
// de l'architecture de contenu). Remplace l'ancien normal/urgent binaire.
export type Severity = 'information' | 'prevention' | 'consultation' | 'prioritaire' | 'urgence';

export type ChatAssistantReply = {
  answer: string;
  topic: 'symptom' | 'orientation' | 'definition' | 'fallback';
  severity: Severity;
  articleIds: number[];
  locationTags: string[];
  referToProfessional: boolean;
  followUpOptions: { fr: string; wo: string }[];
};

const VALID_SEVERITIES: Severity[] = ['information', 'prevention', 'consultation', 'prioritaire', 'urgence'];

export const DEFAULT_REPLY: ChatAssistantReply = {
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


// Réponse de repli en wolof (orthographe officielle 2005, à faire relire).
const DEFAULT_ANSWER_WO =
  'Maa ngi fi ngir dimbali la ci xibaar yu wér-gu-yaram. Bu la neexee, wax ma li la jaaxal, walla laaj ma ma leeral la ko ci anam bu yomb.';

/** Réponse de repli dans la langue de la réponse attendue. */
export const fallbackReply = (language: AssistantLanguage): ChatAssistantReply =>
  language === 'wo' ? { ...DEFAULT_REPLY, answer: DEFAULT_ANSWER_WO } : DEFAULT_REPLY;

// Certains fournisseurs enveloppent le JSON dans des clôtures markdown malgré
// response_format : on les retire avant de parser plutôt que d'échouer.
export const parseModelJson = (content: string): unknown => {
  const trimmed = content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');

  try {
    return JSON.parse(trimmed);
  } catch {
    // Texte autour de l'objet (« Voici la réponse : {…} ») : on tente l'objet seul.
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start === -1 || end <= start) return null;
    try {
      return JSON.parse(trimmed.slice(start, end + 1));
    } catch {
      return null;
    }
  }
};

// Extrait la valeur (même incomplète) du champ "answer" d'un JSON partiel en
// cours de streaming, en gérant les échappements. Le schéma place "answer" en
// premier, donc son texte est disponible très tôt dans le flux.
export const extractPartialAnswer = (s: string): string => {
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


// Texte de "answer" seulement s'il est complet (guillemet fermant présent) :
// sert quand le reste du JSON est cassé ou tronqué.
export const extractCompleteAnswer = (s: string): string => {
  const m = s.match(/"answer"\s*:\s*"/);
  if (!m || m.index === undefined) return '';
  for (let i = m.index + m[0].length; i < s.length; i += 1) {
    if (s[i] === '\\') {
      i += 1;
      continue;
    }
    if (s[i] === '"') return extractPartialAnswer(s).trim();
  }
  return '';
};

export const normalizeReply = (
  raw: unknown,
  allowedArticleIds: Set<number>,
  fallback: ChatAssistantReply = DEFAULT_REPLY
): ChatAssistantReply => {
  if (!raw || typeof raw !== 'object') {
    return fallback;
  }

  const candidate = raw as Record<string, unknown>;
  const topic =
    candidate.topic === 'symptom' ||
    candidate.topic === 'orientation' ||
    candidate.topic === 'definition' ||
    candidate.topic === 'fallback'
      ? candidate.topic
      : fallback.topic;
  const severity = VALID_SEVERITIES.includes(candidate.severity as Severity)
    ? (candidate.severity as Severity)
    : fallback.severity;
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
    return fallback;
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
      followUpOptions.length > 0 ? followUpOptions : fallback.followUpOptions,
  };
};

export type ReplyOutcome = 'parsed' | 'salvaged' | 'fallback';

/**
 * JSON du modèle → réponse. Si le JSON est inexploitable, on garde le texte
 * de "answer" quand il est complet (c'est ce que l'utilisatrice a déjà vu
 * s'afficher en streaming), sinon la réponse de repli dans sa langue.
 */
export const replyFromModelContent = (
  content: unknown,
  allowedArticleIds: Set<number>,
  language: AssistantLanguage
): { reply: ChatAssistantReply; outcome: ReplyOutcome } => {
  const text = typeof content === 'string' ? content : '';
  const fallback = fallbackReply(language);
  const parsed = text ? parseModelJson(text) : null;
  if (parsed && typeof parsed === 'object') {
    const reply = normalizeReply(parsed, allowedArticleIds, fallback);
    if (reply !== fallback) return { reply, outcome: 'parsed' };
  }
  const answer = extractCompleteAnswer(text);
  if (answer) {
    return { reply: normalizeReply({ answer }, allowedArticleIds, fallback), outcome: 'salvaged' };
  }
  return { reply: fallback, outcome: 'fallback' };
};
