// @ts-nocheck
declare const Deno: {
  env: { get(name: string): string | undefined };
};

// Best-effort abuse/cost control for Edge Functions that call paid third-party
// APIs (OpenAI, Resend). Uses the service_role key against the api_rate_limits
// table, which has RLS enabled with zero client-facing policies - only this
// server-side code can read or write it. Not perfectly atomic under heavy
// concurrency, which is an acceptable trade-off for a cost/abuse guard rather
// than a strict security boundary.
export const getClientIp = (request: Request): string => {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('cf-connecting-ip') ?? 'unknown';
};

/**
 * Clé de limitation sans adresse IP en clair : empreinte SHA-256 de l'IP.
 * (Les compteurs sont de toute façon purgés après 24 h par la tâche
 * saxalwer-purge-personal-data.)
 */
export const hashedIpKey = async (prefix: string, request: Request): Promise<string> => {
  const bytes = new TextEncoder().encode(getClientIp(request));
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const hex = Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}:${hex.slice(0, 32)}`;
};

export const checkRateLimit = async (
  bucketKey: string,
  limit: number,
  windowMs: number
): Promise<boolean> => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    // Rate limiting can't be evaluated (misconfigured project); don't block
    // the request over it, the caller is still subject to auth checks.
    return true;
  }

  const headers = {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    'Content-Type': 'application/json',
  };

  try {
    const selectResponse = await fetch(
      `${supabaseUrl}/rest/v1/api_rate_limits?bucket_key=eq.${encodeURIComponent(bucketKey)}&select=window_start,request_count`,
      { headers }
    );

    const rows = selectResponse.ok
      ? ((await selectResponse.json()) as { window_start: string; request_count: number }[])
      : [];
    const existing = rows[0];
    const now = Date.now();
    const windowExpired = !existing || now - new Date(existing.window_start).getTime() > windowMs;

    if (windowExpired) {
      await fetch(`${supabaseUrl}/rest/v1/api_rate_limits?on_conflict=bucket_key`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({
          bucket_key: bucketKey,
          window_start: new Date().toISOString(),
          request_count: 1,
          updated_at: new Date().toISOString(),
        }),
      });
      return true;
    }

    if (existing.request_count >= limit) {
      return false;
    }

    await fetch(`${supabaseUrl}/rest/v1/api_rate_limits?bucket_key=eq.${encodeURIComponent(bucketKey)}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({
        request_count: existing.request_count + 1,
        updated_at: new Date().toISOString(),
      }),
    });

    return true;
  } catch {
    // Fail open on infrastructure errors so a rate-limit outage doesn't take
    // down the whole feature; the abuse window is bounded and low-severity.
    return true;
  }
};
