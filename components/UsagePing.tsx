import React from 'react';
import { AppState } from 'react-native';

import { getConsentState, subscribeConsent } from '../lib/datalab';
import { supabaseConfig } from '../lib/supabase';
import { recordOpenAndPing, type UsageBucket, type UsagePlatform } from '../utils/usagePing';

const send = async (payload: { platform: UsagePlatform; first: boolean; bucket: UsageBucket }) => {
	if (!supabaseConfig.functionsBaseUrl || !supabaseConfig.publicKey) return false;
	const response = await fetch(`${supabaseConfig.functionsBaseUrl}/usage-ping`, {
		method: 'POST',
		// Clé publique seule : pas de session, pas d'identifiant.
		headers: { 'Content-Type': 'application/json', apikey: supabaseConfig.publicKey },
		body: JSON.stringify(payload),
	}).catch(() => null);
	return Boolean(response?.ok);
};

/** Compteur d'usage anonyme (utils/usagePing.ts) : à l'ouverture et au retour au premier plan. */
export default function UsagePing() {
	React.useEffect(() => {
		const run = () => {
			getConsentState()
				.then((consent) => recordOpenAndPing({ consent: consent.analytics, send }))
				.catch(() => undefined);
		};
		run();
		const subscription = AppState.addEventListener('change', (state) => {
			if (state === 'active') run();
		});
		// Accord donné en cours de route : le signal du jour part aussitôt.
		const unsubscribe = subscribeConsent((consent) => {
			if (consent.analytics) run();
		});
		return () => {
			subscription.remove();
			unsubscribe();
		};
	}, []);
	return null;
}
