import { useEffect, useState } from 'react';

import { useApp } from '../context/appcontext';
import { CommunityAudience, communityAudienceForAge } from '../data/community';
import { syncCommunityAudience } from '../utils/communityApi';

/**
 * Public des salons accessibles : 'teen' (15-17 ans, ou âge inconnu par
 * prudence) ou 'adult'. Valeur locale immédiate, puis confirmée par le
 * serveur, qui reste l'autorité : on retient 'teen' dès que l'un des deux
 * l'indique.
 */
export function useCommunityAudience(): CommunityAudience {
  const { personalization, selectedAge, isOffline } = useApp();
  const ageRange = personalization?.ageRange ?? selectedAge ?? null;
  const localAudience = communityAudienceForAge(ageRange);
  const [serverAudience, setServerAudience] = useState<CommunityAudience | null>(null);

  useEffect(() => {
    let active = true;
    syncCommunityAudience(ageRange, { offline: isOffline })
      .then((audience) => {
        if (active) {
          setServerAudience(audience);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [ageRange, isOffline]);

  return localAudience === 'teen' || serverAudience === 'teen' ? 'teen' : 'adult';
}
