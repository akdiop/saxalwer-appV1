import { supabase, supabaseConfig } from '../lib/supabase';

export type RaffleDraw = {
	id: string;
	labelFr: string;
	labelWo: string | null;
	prizeFr: string;
	prizeWo: string | null;
	redemptionLocationFr: string | null;
	redemptionLocationWo: string | null;
	opensAt: string;
	closesAt: string;
	drawnAt: string | null;
};

export type RaffleWin = {
	drawId: string;
	redemptionCode: string;
	redeemedAt: string | null;
};

const mapDraw = (row: Record<string, unknown>): RaffleDraw => ({
	id: row.id as string,
	labelFr: row.label_fr as string,
	labelWo: (row.label_wo as string | null) ?? null,
	prizeFr: row.prize_fr as string,
	prizeWo: (row.prize_wo as string | null) ?? null,
	redemptionLocationFr: (row.redemption_location_fr as string | null) ?? null,
	redemptionLocationWo: (row.redemption_location_wo as string | null) ?? null,
	opensAt: row.opens_at as string,
	closesAt: row.closes_at as string,
	drawnAt: (row.drawn_at as string | null) ?? null,
});

/**
 * Tirage actuellement ouvert (le plus proche de sa clôture), s'il y en a un.
 * Best-effort : une erreur réseau ou un projet non configuré renvoie null
 * plutôt que de bloquer l'écran.
 */
export const fetchOpenDraw = async (): Promise<RaffleDraw | null> => {
	if (!supabaseConfig.isConfigured) return null;
	try {
		const nowIso = new Date().toISOString();
		const { data, error } = await supabase
			.from('raffle_draws')
			.select('*')
			.lte('opens_at', nowIso)
			.gt('closes_at', nowIso)
			.order('closes_at', { ascending: true })
			.limit(1);
		if (error || !data || data.length === 0) return null;
		return mapDraw(data[0]);
	} catch {
		return null;
	}
};

/**
 * Enregistre (ou met à jour) le nombre de chances de l'utilisatrice pour ce
 * tirage, à partir de son score de connaissance local. Le plafond de 500 est
 * appliqué côté base (contrainte CHECK), en filet de sécurité supplémentaire.
 */
export const syncMyEntries = async (drawId: string, entries: number): Promise<boolean> => {
	if (!supabaseConfig.isConfigured || entries <= 0) return false;
	try {
		const { data: session } = await supabase.auth.getSession();
		const userId = session.session?.user?.id;
		if (!userId) return false;

		const { error } = await supabase
			.from('raffle_entries')
			.upsert(
				{ draw_id: drawId, user_id: userId, entries: Math.min(entries, 500), updated_at: new Date().toISOString() },
				{ onConflict: 'draw_id,user_id' }
			);
		return !error;
	} catch {
		return false;
	}
};

export const fetchMyEntries = async (drawId: string): Promise<number | null> => {
	if (!supabaseConfig.isConfigured) return null;
	try {
		const { data, error } = await supabase
			.from('raffle_entries')
			.select('entries')
			.eq('draw_id', drawId)
			.maybeSingle();
		if (error || !data) return null;
		return data.entries as number;
	} catch {
		return null;
	}
};

/**
 * Résultats où l'utilisatrice est gagnante (RLS ne renvoie de toute façon que
 * ses propres lignes). Aucune coordonnée n'est jamais échangée : le code de
 * retrait se présente en personne au lieu indiqué par le tirage.
 */
export const fetchMyWins = async (): Promise<RaffleWin[]> => {
	if (!supabaseConfig.isConfigured) return [];
	try {
		const { data, error } = await supabase
			.from('raffle_winners')
			.select('draw_id, redemption_code, redeemed_at');
		if (error || !data) return [];
		return data.map((row) => ({
			drawId: row.draw_id as string,
			redemptionCode: row.redemption_code as string,
			redeemedAt: (row.redeemed_at as string | null) ?? null,
		}));
	} catch {
		return [];
	}
};
