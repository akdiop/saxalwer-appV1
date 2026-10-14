import { SpeedInsights } from '@vercel/speed-insights/react';
import React from 'react';
import { Platform } from 'react-native';

import { getConsentState, subscribeConsent } from '../lib/datalab';

/**
 * Vercel Speed Insights sur la version web uniquement,
 * et seulement si l'utilisatrice a accepté les statistiques anonymes. Un
 * retrait d'accord empêche le chargement du composant.
 */
export default function ConsentedSpeedInsights() {
  const [granted, setGranted] = React.useState(false);

  React.useEffect(() => {
    if (Platform.OS !== 'web') return;
    let active = true;
    const apply = (value: boolean) => {
      if (active) setGranted(value);
    };
    getConsentState()
      .then((c) => apply(c.analytics))
      .catch(() => apply(false));
    const unsubscribe = subscribeConsent((c) => apply(c.analytics));
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (Platform.OS !== 'web' || !granted) return null;
  return <SpeedInsights />;
}
