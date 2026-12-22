import { Analytics, type BeforeSendEvent } from '@vercel/analytics/react';
import React from 'react';
import { Platform } from 'react-native';

import { getConsentState, subscribeConsent } from '../lib/datalab';
import { getTestModeActive, loadTestMode, subscribeTestMode } from '../utils/testMode';
import { toSectionUrl } from '../utils/webAnalytics';

/**
 * Vercel Analytics sur la version web uniquement (il manipule `document`),
 * et seulement si l'utilisatrice a accepté les statistiques anonymes. Un
 * retrait d'accord bloque aussitôt tout envoi, même si le script est chargé.
 */
export default function ConsentedWebAnalytics() {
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
    return url ? { ...event, url } : null;
  }, []);

  if (Platform.OS !== 'web' || !granted || testMode) return null;
  return <Analytics beforeSend={beforeSend} />;
}
