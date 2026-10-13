import { corsHeaders } from '../_shared/cors.ts';
import { getCallerUserId } from '../_shared/auth.ts';
import { checkRateLimit } from '../_shared/rateLimit.ts';

declare const Deno: {
  serve: (handler: (request: Request) => Promise<Response>) => void;
  env: { get: (key: string) => string | undefined };
};

const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60 * 60 * 1000;

const FEEDBACK_TABLE = 'Feedback';
const BUGS_TABLE = 'Bugs';

type FeedbackRequest = {
  type?: string;
  message?: string;
  rating?: number;
  displayName?: string;
  language?: string;
};

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    // Réservé aux utilisatrices connectées (compte réel ou session anonyme) -
    // c'est le canal Bugs/Feedback destiné aux testeuses, pas un formulaire public.
    const callerUserId = await getCallerUserId(request);
    if (!callerUserId) {
      return new Response(JSON.stringify({ error: 'Authentication required' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const withinLimit = await checkRateLimit(
      `submit-airtable-feedback:user:${callerUserId}`,
      RATE_LIMIT,
      RATE_WINDOW_MS
    );

    if (!withinLimit) {
      return new Response(JSON.stringify({ error: 'Too many requests, please try again later' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const apiKey = Deno.env.get('AIRTABLE_API_KEY');
    const baseId = Deno.env.get('AIRTABLE_BASE_ID');

    if (!apiKey || !baseId) {
      return new Response(
        JSON.stringify({
          error: 'Airtable is not configured. Required secrets: AIRTABLE_API_KEY, AIRTABLE_BASE_ID.',
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const payload = (await request.json()) as FeedbackRequest;
    const message = payload.message?.trim().slice(0, 2000);

    if (!payload.type || !message) {
      return new Response(JSON.stringify({ error: 'Missing type or message' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const table = payload.type === 'bug' ? BUGS_TABLE : FEEDBACK_TABLE;

    const fields: Record<string, unknown> = {
      Type: payload.type,
      Message: message,
      Langue: payload.language ?? 'fr',
      'Testeuse (ID)': callerUserId,
      Statut: 'Nouveau',
    };

    if (typeof payload.rating === 'number') {
      fields.Note = payload.rating;
    }
    if (payload.displayName?.trim()) {
      fields['Nom affiché'] = payload.displayName.trim().slice(0, 40);
    }

    const airtableResponse = await fetch(
      `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(table)}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fields }),
      }
    );

    if (!airtableResponse.ok) {
      console.error('submit-airtable-feedback: Airtable request failed', airtableResponse.status);
      return new Response(
        JSON.stringify({ error: 'Airtable request failed' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('submit-airtable-feedback: unexpected error', String(error));
    return new Response(
      JSON.stringify({ error: 'Unexpected error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
