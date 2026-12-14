/**
 * Repère court et non alarmiste du symptôme fréquent pour un jour de cycle.
 * Formulation générique : ce n'est pas un diagnostic.
 */
export function getCycleDayHint(cycleDay: number, wo: boolean): string | null {
	if (cycleDay === 1) {
		return wo
			? 'Fan 1 : metitu biir yi lu ëpp tey lañuy gën a tar. Butéelu ndox mu tàng mën na dimbali.'
			: 'Jour 1 : les crampes sont souvent les plus intenses aujourd’hui. Une bouillotte peut aider.';
	}
	if (cycleDay === 2) {
		return wo
			? 'Fan 2 : mën nga yëg metitu biir walla sonn tey.'
			: 'Jour 2 : tu pourrais ressentir des crampes ou de la fatigue aujourd’hui.';
	}
	if (cycleDay === 3) {
		return wo
			? 'Fan 3 : deret bi lu ëpp dafay tàmbali di wàññeeku. Wéyal di naan ndox bu doy.'
			: 'Jour 3 : le flux commence souvent à s’alléger. Continue de bien t’hydrater.';
	}
	if (cycleDay === 4 || cycleDay === 5) {
		return wo
			? 'Sa weer wi lu ëpp mi ngi jeex. Lewetal sa bopp.'
			: 'Tes règles touchent souvent à leur fin. Sois douce avec toi-même.';
	}
	if (cycleDay >= 6 && cycleDay <= 13) {
		return wo
			? 'Lu ëpp sa doole dafay dellusi ci fan yii di ñëw.'
			: 'Ton énergie remonte généralement dans les jours qui viennent.';
	}
	if (cycleDay >= 14 && cycleDay <= 16) {
		return wo
			? 'Mën nga yëg metit bu tuuti ci benn wetu suufu biir walla doole bu gën a bare — sa jamonoy jur la.'
			: 'Tu pourrais ressentir une légère douleur d’un côté du bas-ventre ou plus d’énergie — c’est ta fenêtre fertile.';
	}
	if (cycleDay >= 17) {
		return wo
			? 'Biir buy fuuf, yaram bu yomb a metti walla mer bu gaaw mën nañu am balaa sa weer.'
			: 'Ballonnements, sensibilité ou irritabilité sont possibles avant tes règles.';
	}
	return null;
}
