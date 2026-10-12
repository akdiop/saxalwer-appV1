declare const Deno: {
  serve: (handler: (request: Request) => Promise<Response>) => void;
  env: {
    get: (key: string) => string | undefined;
  };
};

import { corsHeaders } from '../_shared/cors.ts';

// Action interne à l'équipe (pas un utilisateur de l'app) : protégée par un
// secret partagé plutôt que par une session utilisatrice, sur le modèle des
// autres secrets d'Edge Function déjà en place (RESEND_API_KEY etc.).
// Appel prévu depuis un outil interne (Postman/curl), pas depuis l'app
// mobile — il n'existe pas d'interface d'administration dans ce projet.
//
// Tirage pondéré par le nombre de tickets (obtenus en échangeant des graines
// sur le téléphone, plafonnés à 20 par la contrainte de la table) : proportionné à des lots
// communautaires non monétaires, pas un système anti-fraude strict.
//
// Aucune coordonnée (email/téléphone) n'est jamais utilisée : la gagnante
// découvre son gain en ouvrant l'écran "Mes chances" de l'app, qui affiche
// le code de retrait à présenter en personne au lieu indiqué.

type RunDrawRequest = {
  draw_id?: string;
};

// Hasard cryptographique (crypto.getRandomValues) : un tirage équitable ne
// doit pas reposer sur Math.random, prévisible.
const randomBelow = (max: number): number => {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % max;
};

const sameSecret = (a: string, b: string): boolean => {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

const generateRedemptionCode = (): string => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sans caractères ambigus (0/O, 1/I/L)
  let code = '';
  for (let i = 0; i < 8; i += 1) {
    code += alphabet[randomBelow(alphabet.length)];
    if (i === 3) code += '-';
  }
  return code;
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

  const adminKey = Deno.env.get('RAFFLE_ADMIN_KEY');
  const providedKey = request.headers.get('x-raffle-admin-key');

  if (!adminKey || !providedKey || !sameSecret(providedKey, adminKey)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: 'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const restHeaders = {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    'Content-Type': 'application/json',
  };

  try {
    const { draw_id: drawId } = (await request.json()) as RunDrawRequest;

    if (!drawId) {
      return new Response(JSON.stringify({ error: 'Missing draw_id' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const drawResponse = await fetch(
      `${supabaseUrl}/rest/v1/raffle_draws?id=eq.${encodeURIComponent(drawId)}&select=id,closes_at,drawn_at`,
      { headers: restHeaders }
    );
    const draws = (await drawResponse.json().catch(() => [])) as Array<{
      id: string;
      closes_at: string;
      drawn_at: string | null;
    }>;
    const draw = draws[0];

    if (!draw) {
      return new Response(JSON.stringify({ error: 'Draw not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (new Date(draw.closes_at).getTime() > Date.now()) {
      return new Response(JSON.stringify({ error: 'This draw is still open' }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (draw.drawn_at) {
      return new Response(JSON.stringify({ error: 'This draw has already been run' }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const entriesResponse = await fetch(
      `${supabaseUrl}/rest/v1/raffle_entries?draw_id=eq.${encodeURIComponent(drawId)}&select=user_id,entries`,
      { headers: restHeaders }
    );
    const entries = (await entriesResponse.json().catch(() => [])) as Array<{
      user_id: string;
      entries: number;
    }>;

    if (entries.length === 0) {
      return new Response(JSON.stringify({ error: 'No entries for this draw' }), {
        status: 422,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const totalWeight = entries.reduce((sum, e) => sum + e.entries, 0);
    let ticket = randomBelow(totalWeight) + 1;
    let winnerUserId = entries[entries.length - 1].user_id;
    for (const entry of entries) {
      ticket -= entry.entries;
      if (ticket <= 0) {
        winnerUserId = entry.user_id;
        break;
      }
    }

    const redemptionCode = generateRedemptionCode();

    const insertResponse = await fetch(`${supabaseUrl}/rest/v1/raffle_winners`, {
      method: 'POST',
      headers: { ...restHeaders, Prefer: 'return=representation' },
      body: JSON.stringify({
        draw_id: drawId,
        user_id: winnerUserId,
        redemption_code: redemptionCode,
      }),
    });

    if (!insertResponse.ok) {
      const details = await insertResponse.json().catch(() => ({}));
      return new Response(JSON.stringify({ error: 'Failed to record winner', details }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    await fetch(`${supabaseUrl}/rest/v1/raffle_draws?id=eq.${encodeURIComponent(drawId)}`, {
      method: 'PATCH',
      headers: restHeaders,
      body: JSON.stringify({ drawn_at: new Date().toISOString() }),
    });

    return new Response(
      JSON.stringify({
        ok: true,
        draw_id: drawId,
        total_entries: entries.length,
        total_weight: totalWeight,
        winner_user_id: winnerUserId,
        redemption_code: redemptionCode,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Unexpected error', details: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
