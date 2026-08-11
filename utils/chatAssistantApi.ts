import type {
  PersonalizationContext,
  SensitiveOrientationSession,
  UserProfile,
} from '../context/appcontext';
import type { Article } from '../data/articles';
import { ensureAnonSession, supabaseConfig } from '../lib/supabase';

export type ChatAssistantTopic = 'symptom' | 'orientation' | 'definition' | 'fallback';
export type ChatAssistantSeverity =
  | 'information'
  | 'prevention'
  | 'consultation'
  | 'prioritaire'
  | 'urgence';
export type ChatAssistantLanguage = 'fr' | 'wo';
export type ChatAssistantLifeStage =
  | 'adolescent'
  | 'contraception'
  | 'pregnancy'
  | 'postpartum'
  | 'menopause'
  | 'general';

export type ChatAssistantReply = {
  answer: string;
  topic: ChatAssistantTopic;
  severity: ChatAssistantSeverity;
  articleIds: number[];
  locationTags: string[];
  referToProfessional: boolean;
  followUpOptions: { fr: string; wo: string }[];
  sources: { title: string; url: string }[];
};

type ChatAssistantRequest = {
  message: string;
  stream?: boolean;
  language: ChatAssistantLanguage;
  lifeStage: ChatAssistantLifeStage;
  discreteMode: boolean;
  recentMessages: { role: 'user' | 'assistant'; text: string }[];
  articleCandidates: Array<{
    id: number;
    title: string;
    titleWo: string;
    description: string;
    descriptionWo: string;
    category: string;
    categoryWo: string;
    tags: string[];
    tagsWo: string[];
    content: string;
    contentWo: string;
  }>;
  glossaryCandidates: Array<{
    term: string;
    definition: string;
    definitionWo: string;
  }>;
  mythCandidates: Array<{
    statement: string;
    verdict: 'mythe' | 'realite';
    explanation: string;
  }>;
  personalization: Pick<
    PersonalizationContext,
    | 'ageRange'
    | 'privacyLevel'
    | 'socialNorms'
    | 'educationLevel'
    | 'preferredTone'
    | 'needsSupport'
    | 'audioPreference'
  >;
  userProfile: Pick<
    UserProfile,
    | 'pregnancyStatus'
    | 'pregnancyWeeks'
    | 'pregnancyDueDate'
    | 'contraceptionActive'
    | 'contraceptionMethod'
    | 'healthConditions'
    | 'educationLevel'
    | 'religiousFaith'
  >;
  sensitiveOrientation: Pick<
    SensitiveOrientationSession,
    'privacyRisk' | 'riskDimensions' | 'level'
  >;
};

const CHAT_ASSISTANT_FUNCTION_NAME = 'chat-assistant';
const VALID_TOPICS: ChatAssistantTopic[] = ['symptom', 'orientation', 'definition', 'fallback'];
const VALID_SEVERITIES: ChatAssistantSeverity[] = [
  'information',
  'prevention',
  'consultation',
  'prioritaire',
  'urgence',
];

export const chatAssistantHasRemoteApi = Boolean(
  supabaseConfig.functionsBaseUrl && supabaseConfig.publicKey
);

const buildFunctionUrl = () => {
  if (!supabaseConfig.functionsBaseUrl) {
    return null;
  }

  return `${supabaseConfig.functionsBaseUrl}/${CHAT_ASSISTANT_FUNCTION_NAME}`;
};

const sanitizeArticleCandidates = (articles: Article[]) =>
  articles.slice(0, 4).map((article) => ({
    id: article.id,
    title: article.title,
    titleWo: article.titleWo,
    description: article.description,
    descriptionWo: article.descriptionWo,
    category: article.category,
    categoryWo: article.categoryWo,
    tags: article.tags.slice(0, 6),
    tagsWo: article.tagsWo.slice(0, 6),
    content: article.content
      .map((section) => section.fr)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1600),
    contentWo: article.content
      .map((section) => section.wo)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1600),
  }));

// Minimisation renforcée : on retire les identifiants directs (e-mails,
// numéros de téléphone) du texte AVANT tout envoi au fournisseur d'IA tiers.
// On vise les identifiants, pas les nombres cliniques (« 38°C », « 3 mois »,
// « 5/5 ») — seules les longues séquences de chiffres et formats téléphoniques
// (dont le format sénégalais 7X XXX XX XX) sont masquées.
const scrubPii = (text: string): string =>
  text
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[email]')
    .replace(/(?:\+?221[\s.-]?)?\b7[05678][\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}\b/g, '[numéro]')
    .replace(/\+?\d(?:[\s.-]?\d){7,}/g, '[numéro]');

const sanitizeRecentMessages = (
  messages: { role: 'user' | 'assistant'; text: string }[]
) =>
  messages
    .map((message) => ({
      role: message.role,
      text: scrubPii(message.text.trim()).slice(0, 800),
    }))
    .filter((message) => message.text.length > 0)
    .slice(-12);

const isFollowUpOption = (value: unknown): value is { fr: string; wo: string } => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return typeof candidate.fr === 'string' && typeof candidate.wo === 'string';
};

const normalizeReply = (raw: unknown): ChatAssistantReply | null => {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  const answer = typeof candidate.answer === 'string' ? candidate.answer.trim() : '';
  const topic = VALID_TOPICS.includes(candidate.topic as ChatAssistantTopic)
    ? (candidate.topic as ChatAssistantTopic)
    : 'fallback';
  const severity = VALID_SEVERITIES.includes(candidate.severity as ChatAssistantSeverity)
    ? (candidate.severity as ChatAssistantSeverity)
    : 'information';
  const articleIds = Array.isArray(candidate.articleIds)
    ? candidate.articleIds
        .filter((value): value is number => typeof value === 'number' && Number.isFinite(value))
        .slice(0, 3)
    : [];
  const locationTags = Array.isArray(candidate.locationTags)
    ? candidate.locationTags
        .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
        .map((value) => value.trim())
        .slice(0, 4)
    : [];
  const followUpOptions = Array.isArray(candidate.followUpOptions)
    ? candidate.followUpOptions.filter(isFollowUpOption).slice(0, 4)
    : [];

  if (!answer) {
    return null;
  }

  const sources = Array.isArray(candidate.sources)
    ? candidate.sources
        .map((value) => {
          const item = (value ?? {}) as Record<string, unknown>;
          const url = typeof item.url === 'string' ? item.url.trim() : '';
          const title = typeof item.title === 'string' && item.title.trim() ? item.title.trim() : url;
          return url.startsWith('http') ? { title, url } : null;
        })
        .filter((source): source is { title: string; url: string } => Boolean(source))
        .slice(0, 4)
    : [];

  return {
    answer,
    topic,
    severity,
    articleIds,
    locationTags,
    referToProfessional: Boolean(candidate.referToProfessional),
    followUpOptions,
    sources,
  };
};

export type AssistantInput = {
  message: string;
  language: ChatAssistantLanguage;
  lifeStage: ChatAssistantLifeStage;
  discreteMode: boolean;
  recentMessages: { role: 'user' | 'assistant'; text: string }[];
  articleCandidates: Article[];
  glossaryCandidates?: { term: string; definition: string; definitionWo: string }[];
  mythCandidates?: { statement: string; verdict: 'mythe' | 'realite'; explanation: string }[];
  personalization: PersonalizationContext;
  userProfile: UserProfile;
  sensitiveOrientation: SensitiveOrientationSession;
};

const buildPayload = (input: AssistantInput): ChatAssistantRequest => ({
  message: scrubPii(input.message.trim()),
  language: input.language,
  lifeStage: input.lifeStage,
  discreteMode: input.discreteMode,
  recentMessages: sanitizeRecentMessages(input.recentMessages),
  articleCandidates: sanitizeArticleCandidates(input.articleCandidates),
  glossaryCandidates: (input.glossaryCandidates ?? []).slice(0, 5),
  mythCandidates: (input.mythCandidates ?? []).slice(0, 3),
  personalization: {
    ageRange: input.personalization.ageRange,
    privacyLevel: input.personalization.privacyLevel,
    socialNorms: input.personalization.socialNorms,
    educationLevel: input.personalization.educationLevel,
    preferredTone: input.personalization.preferredTone,
    needsSupport: input.personalization.needsSupport,
    audioPreference: input.personalization.audioPreference,
  },
  userProfile: {
    pregnancyStatus: input.userProfile.pregnancyStatus,
    pregnancyWeeks: input.userProfile.pregnancyWeeks,
    pregnancyDueDate: input.userProfile.pregnancyDueDate,
    contraceptionActive: input.userProfile.contraceptionActive,
    contraceptionMethod: input.userProfile.contraceptionMethod,
    healthConditions: input.userProfile.healthConditions.slice(0, 6),
    educationLevel: input.userProfile.educationLevel,
    religiousFaith: input.userProfile.religiousFaith,
  },
  sensitiveOrientation: {
    privacyRisk: input.sensitiveOrientation.privacyRisk,
    riskDimensions: input.sensitiveOrientation.riskDimensions.slice(0, 6),
    level: input.sensitiveOrientation.level,
  },
});

const resolveBearer = async (): Promise<string> => {
  // Jeton de session anonyme si disponible (quotas par utilisatrice côté
  // fonction), sinon la clé anon publique. Le header `apikey` reste toujours la
  // clé publique — c'est ce que la passerelle Supabase attend.
  const sessionToken = await ensureAnonSession();
  return sessionToken ?? supabaseConfig.publicKey ?? '';
};

export async function requestChatAssistantReply(
  input: AssistantInput
): Promise<ChatAssistantReply | null> {
  if (!chatAssistantHasRemoteApi) {
    return null;
  }

  const functionUrl = buildFunctionUrl();

  if (!functionUrl || !supabaseConfig.publicKey) {
    return null;
  }

  const payload = buildPayload(input);

  if (!payload.message) {
    return null;
  }

  const bearer = await resolveBearer();

  const response = await fetch(functionUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearer}`,
      apikey: supabaseConfig.publicKey,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Chat assistant request failed with status ${response.status}`);
  }

  const data = (await response.json()) as { reply?: unknown };
  return normalizeReply(data.reply);
}

/**
 * Variante STREAMING : la réponse arrive au fil de l'eau. `onDelta` est appelé
 * avec le texte « answer » cumulé à chaque fragment ; la promesse se résout avec
 * la réponse complète (métadonnées : severity, articles, followUps...) une fois
 * le flux terminé. Renvoie null si le streaming n'est pas disponible / échoue —
 * l'appelant doit alors se rabattre sur requestChatAssistantReply (non-streamé).
 *
 * Utilise expo/fetch, qui expose un corps de réponse streamable sur natif ET
 * web (contrairement au fetch RN standard). Tout échec (streaming non supporté,
 * réseau, TextDecoder absent) renvoie null sans jeter → repli propre.
 */
export async function streamChatAssistantReply(
  input: AssistantInput,
  onDelta: (answer: string) => void
): Promise<ChatAssistantReply | null> {
  if (!chatAssistantHasRemoteApi || typeof TextDecoder === 'undefined') {
    return null;
  }

  const functionUrl = buildFunctionUrl();
  if (!functionUrl || !supabaseConfig.publicKey) {
    return null;
  }

  const payload = buildPayload(input);
  if (!payload.message) {
    return null;
  }
  payload.stream = true;

  try {
    const { fetch: streamingFetch } = await import('expo/fetch');
    const bearer = await resolveBearer();
    const response = await streamingFetch(functionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearer}`,
        apikey: supabaseConfig.publicKey,
        Accept: 'text/event-stream',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok || !response.body) {
      return null;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let finalReply: ChatAssistantReply | null = null;
    let sawDelta = false;

    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop() ?? '';
      for (const evt of events) {
        const dataLine = evt.split('\n').find((line) => line.startsWith('data:'));
        if (!dataLine) continue;
        const dataStr = dataLine.slice(5).trim();
        if (!dataStr) continue;
        try {
          const json = JSON.parse(dataStr) as {
            type?: string;
            answer?: string;
            reply?: unknown;
          };
          if (json.type === 'delta' && typeof json.answer === 'string') {
            sawDelta = true;
            onDelta(json.answer);
          } else if (json.type === 'done') {
            finalReply = normalizeReply(json.reply);
          } else if (json.type === 'error') {
            return sawDelta ? finalReply : null;
          }
        } catch {
          // fragment SSE incomplet/non-JSON : ignoré
        }
      }
    }

    return finalReply;
  } catch {
    return null;
  }
}
