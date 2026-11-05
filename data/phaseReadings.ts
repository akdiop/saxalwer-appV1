// « En fonction de ton cycle actuel » (screens/tracker.tsx) : lectures de la
// bibliothèque choisies pour chaque phase (après les règles : autopalpation,
// dépistage ; autour de l'ovulation : fertilité, pertes, contraception ; avant
// les règles : symptômes prémenstruels, émotions, douleurs, bien-être).
export const PHASE_ARTICLE_IDS: Record<string, number[]> = {
  menstruation: [25, 101, 125, 19, 129],
  folliculaire: [245, 102, 236, 108],
  ovulation: [3, 102, 1, 218],
  luteale: [25, 135, 101, 108],
};
