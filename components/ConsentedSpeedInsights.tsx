import { SpeedInsights } from '@vercel/speed-insights/react';
import React from 'react';
import { Platform } from 'react-native';

import { getConsentState, subscribeConsent } from '../lib/datalab';
import { getTestModeActive, loadTestMode, subscribeTestMode } from '../utils/testMode';
import { toSectionUrl } from '../utils/webAnalytics';

type BeforeSend = NonNullable<React.ComponentProps<typeof SpeedInsights>['beforeSend']>;
type BeforeSendEvent = Parameters<BeforeSend>[0];

/**
 * Vercel Speed Insights (vitesse de chargement) sur la version web uniquement,
 * et seulement si l'utilisatrice a accepté les statistiques anonymes. Comme
 * pour ConsentedWebAnalytics : l'adresse est réduite à la rubrique, et un
 * retrait d'accord bloque aussitôt tout envoi (le script chargé ne se retire
 * pas au démontage, d'où le filtre beforeSend).
 */
export default function ConsentedSpeedInsights() {
  const [granted, setGranted] = React.useState(false);
  const grantedRef = React.useRef(false);
  // Mode test (équipe) : rien n'est envoyé.
  const testMode = React.useSyncExternalStore(subscribeTestMode, getTestModeActive, getTestModeActive);
  React.useEffect(() => loadTestMode(), []);

  React.useEffect(() => {
    if (Platform.OS !== 'web') return;
    let active = true;
    const apply = (value: boolean) => {
      grantedRef.current = value;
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

  const beforeSend = React.useCallback((event: BeforeSendEvent): BeforeSendEvent | null => {
    if (!grantedRef.current || getTestModeActive()) return null;
    const url = toSectionUrl(event.url);
    if (!url) return null;
    return { ...event, url, route: new URL(url).pathname };
  }, []);

  if (Platform.OS !== 'web' || !granted || testMode) return null;
  return <SpeedInsights beforeSend={beforeSend} />;
}
