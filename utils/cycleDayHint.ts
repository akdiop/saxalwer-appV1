/**
 * Repère court et non alarmiste du symptôme fréquent pour un jour de cycle.
 * Formulation générique : ce n'est pas un diagnostic.
 */
export function getCycleDayHint(cycleDay: number, wo: boolean): string | null {
	if (cycleDay === 1) {
		return wo
			? 'Bés 1 : mettit yi dañuy faral di gën a tar tey. Yoot ci biir mën na dimbali.'
			: 'Jour 1 : les crampes sont souvent les plus intenses aujourd’hui. Une bouillotte peut aider.';
	}
	if (cycleDay === 2) {
		return wo
			? 'Bés 2 : mën nga yëg mettit walla tàyyeel tey.'
			: 'Jour 2 : tu pourrais ressentir des crampes ou de la fatigue aujourd’hui.';
	}
	if (cycleDay === 3) {
		return wo
			? 'Bés 3 : sa flux dafay faral di wàññi. Ame ndox bu bari.'
			: 'Jour 3 : le flux commence souvent à s’alléger. Continue de bien t’hydrater.';
	}
	if (cycleDay === 4 || cycleDay === 5) {
		return wo
			? 'Sa règles yi dañuy faral di jeex. Topp sa boppam ak noflaay.'
			: 'Tes règles touchent souvent à leur fin. Sois douce avec toi-même.';
	}
	if (cycleDay >= 6 && cycleDay <= 13) {
		return wo
			? 'Sa doole dafay faral di dellusi ci bés yii ñëw.'
			: 'Ton énergie remonte généralement dans les jours qui viennent.';
	}
	if (cycleDay >= 14 && cycleDay <= 16) {
		return wo
			? 'Mën nga yëg metit bu ndaw ci wetu biir walla doole bu gën a bare — sa waxtu bu gën a fertile la.'
			: 'Tu pourrais ressentir une légère douleur d’un côté du bas-ventre ou plus d’énergie — c’est ta fenêtre fertile.';
	}
	if (cycleDay >= 17) {
		return wo
			? 'Biir buy foof, sensibilité walla tàyyeel dañuy faral di am balaa règles yi.'
			: 'Ballonnements, sensibilité ou irritabilité sont possibles avant tes règles.';
	}
	return null;
}
