import { corsHeaders } from '../_shared/cors.ts';
import { getCallerUserId } from '../_shared/auth.ts';
import { checkRateLimit, getClientIp } from '../_shared/rateLimit.ts';

declare const Deno: {
  serve: (handler: (request: Request) => Promise<Response>) => void;
  env: {
    get: (key: string) => string | undefined;
  };
};

const EMAIL_RATE_LIMIT = 5;
const EMAIL_RATE_WINDOW_MS = 60 * 60 * 1000;

type EmailNotificationRequest = {
  subject?: string;
  message?: string;
  metadata?: Record<string, unknown>;
  replyTo?: string;
};

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

const buildHtml = (message: string, metadata?: Record<string, unknown>) => {
  const metadataHtml = metadata
    ? `<h2>Contexte</h2><pre>${escapeHtml(JSON.stringify(metadata, null, 2))}</pre>`
    : '';

  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1A3C34;">
      <h1>Notification SaxalWér</h1>
      <p>${escapeHtml(message).replaceAll('\n', '<br />')}</p>
      ${metadataHtml}
    </div>
  `;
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
    const callerUserId = await getCallerUserId(request);
    const bucketKey = callerUserId
      ? `send-email-notification:user:${callerUserId}`
      : `send-email-notification:ip:${getClientIp(request)}`;
    const withinLimit = await checkRateLimit(bucketKey, EMAIL_RATE_LIMIT, EMAIL_RATE_WINDOW_MS);

    if (!withinLimit) {
      return new Response(JSON.stringify({ error: 'Too many requests, please try again later' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const to = Deno.env.get('SAXALWER_NOTIFICATION_TO');
    const from = Deno.env.get('SAXALWER_NOTIFICATION_FROM');

    if (!resendApiKey || !to || !from) {
      return new Response(
        JSON.stringify({
          error:
            'Email notification is not configured. Required secrets: RESEND_API_KEY, SAXALWER_NOTIFICATION_TO, SAXALWER_NOTIFICATION_FROM.',
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const payload = (await request.json()) as EmailNotificationRequest;
    const subject = payload.subject?.trim();
    const message = payload.message?.trim();

    if (!subject || !message) {
      return new Response(JSON.stringify({ error: 'Missing subject or message' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const emailPayload: Record<string, unknown> = {
      from,
      to,
      subject: `[SaxalWér] ${subject}`,
      text: `${message}${payload.metadata ? `\n\nContexte:\n${JSON.stringify(payload.metadata, null, 2)}` : ''}`,
      html: buildHtml(message, payload.metadata),
    };

    if (payload.replyTo?.trim()) {
      emailPayload.reply_to = payload.replyTo.trim();
    }

    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailPayload),
    });

    const resendData = await resendResponse.json().catch(() => ({}));

    if (!resendResponse.ok) {
      console.error('send-email-notification: Resend request failed', resendResponse.status);
      return new Response(
        JSON.stringify({ error: 'Resend request failed' }),
        {
          status: 502,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(JSON.stringify({ ok: true, result: resendData }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('send-email-notification: unexpected error', String(error));
    return new Response(
      JSON.stringify({ error: 'Unexpected email notification error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
