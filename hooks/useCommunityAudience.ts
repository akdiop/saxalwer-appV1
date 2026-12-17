import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

import { useApp } from '../context/appcontext';
import { CommunityAccess, communityAudienceForAge } from '../data/community';
import { syncCommunityAudience } from '../utils/communityApi';
import {
  getDeclaredCommunityAge,
  setDeclaredCommunityAge,
  subscribeDeclaredCommunityAge,
} from '../utils/communityDeclaredAge';

/** Tranches proposées à l'entrée de la communauté quand l'âge est inconnu. */
export type DeclarableAgeRange = '15-17' | '18-24';

/**
 * Accès aux salons : 'teen' (15-17 ans), 'adult', 'none' (tranche d'âge non
 * déclarée : aucun salon) ou 'banned'. Valeur locale immédiate, puis
 * confirmée par le serveur, qui reste l'autorité. Par prudence, 'teen'
 * l'emporte dès qu'une source l'indique.
 *
 * `declareAge` : choix fait à l'entrée de la communauté quand l'appareil ne
 * connaît aucune tranche ; envoyé au serveur (POST /community/age). Le choix
 * « 18 ans ou plus » est enregistré comme '18-24', la plus jeune tranche
 * adulte. La tranche générale de l'application n'est pas modifiée. Le
 * choix est partagé entre les écrans (liste des salons, salon ouvert), même
 * hors connexion.
 */
export function useCommunityAudience(): {
  audience: CommunityAccess;
  declareAge: (ageRange: DeclarableAgeRange) => Promise<void>;
} {
  const { personalization, selectedAge, isOffline } = useApp();
  const ageRange = personalization?.ageRange ?? selectedAge ?? null;
  const localAudience = communityAudienceForAge(ageRange);
  const declaredAge = useSyncExternalStore(
    subscribeDeclaredCommunityAge,
    getDeclaredCommunityAge,
    getDeclaredCommunityAge
  );
  const declaredAudience = declaredAge ? communityAudienceForAge(declaredAge) : null;
  const [serverAudience, setServerAudience] = useState<CommunityAccess | null>(null);

  useEffect(() => {
    let active = true;
    // Sans tranche dans le profil, la déclaration faite à l'entrée de la
    // communauté est envoyée au serveur.
    syncCommunityAudience(ageRange ?? declaredAge, { offline: isOffline })
      .then((audience) => {
        if (active) {
          setServerAudience(audience);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [ageRange, declaredAge, isOffline]);

  const declareAge = useCallback(async (range: DeclarableAgeRange) => {
    // Le changement relance la synchronisation ci-dessus dans chaque écran.
    setDeclaredCommunityAge(range);
  }, []);

  const sources = [localAudience, declaredAudience, serverAudience];
  let audience: CommunityAccess = 'none';
  if (serverAudience === 'banned') {
    audience = 'banned';
  } else if (sources.includes('teen')) {
    audience = 'teen';
  } else if (sources.includes('adult')) {
    audience = 'adult';
  }

  return { audience, declareAge };
}
