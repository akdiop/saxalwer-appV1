// @ts-nocheck
declare const Deno: {
  env: { get(name: string): string | undefined };
};

// Resolves the caller's Supabase user id from the Authorization header by
// asking GoTrue directly. Never trust a client-supplied userId field for
// anything that grants access or gets written under RLS ownership checks -
// the anon key alone (shipped in every app build) is not proof of identity.
export const getCallerUserId = async (request: Request): Promise<string | null> => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')?.trim();
  const authorization = request.headers.get('authorization') ?? '';
  const token = authorization.replace(/^Bearer\s+/i, '').trim();

  if (!supabaseUrl || !token || !anonKey || token === anonKey) {
    return null;
  }

  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: anonKey,
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as { id?: string };
    return data.id ?? null;
  } catch {
    return null;
  }
};
