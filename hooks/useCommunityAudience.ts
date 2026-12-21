import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

import { useApp } from '../context/appcontext';
import { CommunityAccess, communityAudienceForAge } from '../data/community';
import { syncCommunityAudience } from '../utils/communityApi';
import {
  DeclaredCommunityAge,
  getDeclaredCommunityAge,
  isDeclaredCommunityAgeLoaded,
  loadDeclaredCommunityAge,
  setDeclaredCommunityAge,
  subscribeDeclaredCommunityAge,
} from '../utils/communityDeclaredAge';

/** Réponses proposées à la confirmation d'âge, à la première entrée. */
export type DeclarableAgeRange = DeclaredCommunityAge;

/**
 * Accès aux salons : 'teen' (15-17 ans), 'adult', 'none' (âge non confirmé,
 * ou moins de 15 ans : aucun salon), 'banned' ou 'locked' (compte enregistré
 * adulte qui demande ensuite les salons 15-17 ans : aucun salon).
 *
 * L'âge est TOUJOURS confirmé à la première entrée dans la communauté, même
 * si le profil contient déjà une tranche : tant que la question n'a pas de
 * réponse, aucun salon (audience 'none', `needsAgeConfirmation` vrai). Une
 * réponse « 15-17 ans » renvoie vers les salons ados ; « moins de 15 ans »
 * ferme la communauté (`underMinimumAge`). Par prudence, 'teen' l'emporte
 * dès qu'une source l'indique (profil, réponse, serveur), et le serveur
 * reste l'autorité.
 */
export function useCommunityAudience(): {
  audience: CommunityAccess;
  declareAge: (ageRange: DeclarableAgeRange) => Promise<void>;
  needsAgeConfirmation: boolean;
  underMinimumAge: boolean;
  declaredAge: DeclaredCommunityAge | null;
} {
  const { personalization, selectedAge, isOffline } = useApp();
  const ageRange = personalization?.ageRange ?? selectedAge ?? null;
  const localAudience = communityAudienceForAge(ageRange);
  const declaredAge = useSyncExternalStore(
    subscribeDeclaredCommunityAge,
    getDeclaredCommunityAge,
    getDeclaredCommunityAge
  );
  const loaded = useSyncExternalStore(
    subscribeDeclaredCommunityAge,
    isDeclaredCommunityAgeLoaded,
    isDeclaredCommunityAgeLoaded
  );
  const [serverAudience, setServerAudience] = useState<CommunityAccess | null>(null);

  useEffect(() => {
    loadDeclaredCommunityAge();
  }, []);

  // Tranche envoyée au serveur : 15-17 dès que le profil ou la réponse
  // l'indique (le serveur verrouille alors le compte en ados) ; sinon la
  // tranche du profil, ou la réponse « 18 ans ou plus ». Moins de 15 ans ou
  // pas encore de réponse : rien n'est envoyé.
  const confirmedAdult = declaredAge === '18-24';
  const rangeToSync =
    declaredAge === '15-17' || ageRange === '15-17'
      ? '15-17'
      : confirmedAdult
        ? (ageRange ?? '18-24')
        : null;

  useEffect(() => {
    let active = true;
    syncCommunityAudience(rangeToSync, { offline: isOffline })
      .then((audience) => {
        if (active) {
          setServerAudience(audience);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [rangeToSync, isOffline]);

  const declareAge = useCallback(async (range: DeclarableAgeRange) => {
    // Le changement relance la synchronisation ci-dessus dans chaque écran.
    setDeclaredCommunityAge(range);
  }, []);

  const underMinimumAge = declaredAge === 'under15';
  const needsAgeConfirmation = loaded && declaredAge === null;

  let audience: CommunityAccess = 'none';
  if (serverAudience === 'banned' || serverAudience === 'locked') {
    // Le serveur fait foi : compte banni, ou enregistré adulte puis déclaré
    // 15-17 ans (verrou de prudence, aucun salon).
    audience = serverAudience;
  } else if (declaredAge === null || underMinimumAge) {
    audience = 'none';
  } else if (
    declaredAge === '15-17' ||
    localAudience === 'teen' ||
    serverAudience === 'teen'
  ) {
    audience = 'teen';
  } else {
    audience = 'adult';
  }

  return { audience, declareAge, needsAgeConfirmation, underMinimumAge, declaredAge };
}
