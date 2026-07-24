import type {
    PersonalizationContext,
    UserProfile,
} from '../context/appcontext';

/**
 * Mappe les donnees de personnalisation contextuelle vers le profil utilisateur.
 * Preremplit intelligemment les champs du profil bases sur les reponses de personnalisation.
 */
export function mapPersonalizationToProfile(
	personalization: PersonalizationContext,
	currentProfile: UserProfile
): Partial<UserProfile> {
	const updates: Partial<UserProfile> = {};

	// 1. AGE RANGE -> BIRTHDATE (estimation)
	if (personalization.ageRange && !currentProfile.birthdate) {
		const currentYear = new Date().getFullYear();
		let estimatedBirthYear = currentYear;

		switch (personalization.ageRange) {
			case '15-17':
				estimatedBirthYear = currentYear - 16; // Milieu de la tranche
				break;
			case '18-24':
				estimatedBirthYear = currentYear - 21;
				break;
			case '25-34':
				estimatedBirthYear = currentYear - 29;
				break;
			case '35-49':
				estimatedBirthYear = currentYear - 40;
				break;
			case '50+':
				estimatedBirthYear = currentYear - 50;
				break;
		}

		// Format: YYYY-MM-DD (1er janvier de l'annee estimee)
		updates.birthdate = `${estimatedBirthYear}-01-01`;
	}

	// 2. LIVING CONTEXT -> MARITAL STATUS
	if (personalization.livingContext && !currentProfile.maritalStatus) {
		switch (personalization.livingContext) {
			case 'partner':
				updates.maritalStatus = 'En couple';
				break;
			case 'alone':
				updates.maritalStatus = 'Célibataire';
				break;
			case 'parents':
				// Probabilite elevee d'etre celibataire si vit avec les parents
				updates.maritalStatus = 'Célibataire';
				break;
			case 'family':
				updates.maritalStatus = 'En famille';
				break;
			case 'roommates':
				updates.maritalStatus = 'Célibataire';
				break;
		}
	}

	// 3. SOCIAL NORMS -> RELIGIOUS FAITH (suggestion)
	if (personalization.socialNorms && !currentProfile.religiousFaith) {
		switch (personalization.socialNorms) {
			case 'conservative':
				// Environnement conservateur suggere souvent une pratique religieuse
				updates.religiousFaith = 'Pratiquante';
				break;
			case 'moderate':
				updates.religiousFaith = 'Modérée';
				break;
			case 'open':
				updates.religiousFaith = 'Ouverte';
				break;
		}
	}

	// 4. EDUCATION LEVEL -> PERSONALITY (suggestion ton)
	if (personalization.educationLevel && !currentProfile.personality) {
		switch (personalization.educationLevel) {
			case 'basic':
				updates.personality = 'Curieuse et attentive';
				break;
			case 'intermediate':
				updates.personality = 'Engagée et réfléchie';
				break;
			case 'advanced':
				updates.personality = 'Analytique et informée';
				break;
		}
	}

	// 5. PREFERRED TONE -> PERSONALITY (enrichissement)
	if (personalization.preferredTone && !currentProfile.personality) {
		switch (personalization.preferredTone) {
			case 'sisterly':
				updates.personality = 'Complice et chaleureuse';
				break;
			case 'friendly':
				updates.personality = 'Ouverte et bienveillante';
				break;
			case 'formal':
				updates.personality = 'Professionnelle et sérieuse';
				break;
		}
	}

	// 6. AGE RANGE + LIVING CONTEXT -> CHILDREN COUNT (estimation)
	if (personalization.ageRange && personalization.livingContext) {
		// Ne pas ecraser si deja renseigne
		if (currentProfile.childrenCount === 0) {
			const isYoung =
				personalization.ageRange === '15-17' || personalization.ageRange === '18-24';
			const livesWithParents = personalization.livingContext === 'parents';

			if (isYoung || livesWithParents) {
				updates.childrenCount = 0; // Probabilite elevee de ne pas avoir d'enfants
			}
		}
	}

	// 7. LIVING CONTEXT + AGE -> DESIRE CHILDREN
	if (
		personalization.livingContext &&
		personalization.ageRange &&
		!currentProfile.desireChildren
	) {
		const isYoung =
			personalization.ageRange === '15-17' || personalization.ageRange === '18-24';

		if (isYoung) {
			updates.desireChildren = 'Pas encore décidé';
		} else if (personalization.ageRange === '50+') {
			updates.desireChildren = 'Non applicable';
		} else {
			updates.desireChildren = 'Oui, dans le futur';
		}
	}

	return updates;
}
