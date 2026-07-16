import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

export type DeviceLocationStatus = 'loading' | 'success' | 'denied' | 'error';

export interface DeviceLocation {
	lat: number | null;
	lng: number | null;
	status: DeviceLocationStatus;
}

/**
 * Demande la position de l'appareil une fois au montage. Réutilisé par tous
 * les écrans affichant une distance réelle (carte, fiche centre, etc.) pour
 * éviter de dupliquer la logique déjà en place dans app/pages/map.tsx.
 */
export function useDeviceLocation(): DeviceLocation {
	const [lat, setLat] = useState<number | null>(null);
	const [lng, setLng] = useState<number | null>(null);
	const [status, setStatus] = useState<DeviceLocationStatus>('loading');

	useEffect(() => {
		let cancelled = false;

		(async () => {
			try {
				const { status: permission } = await Location.requestForegroundPermissionsAsync();
				if (cancelled) return;
				if (permission !== 'granted') {
					setStatus('denied');
					return;
				}

				const loc = await Location.getCurrentPositionAsync({});
				if (cancelled) return;
				setLat(loc.coords.latitude);
				setLng(loc.coords.longitude);
				setStatus('success');
			} catch {
				if (!cancelled) setStatus('error');
			}
		})();

		return () => {
			cancelled = true;
		};
	}, []);

	return { lat, lng, status };
}
