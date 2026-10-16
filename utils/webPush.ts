import { Platform } from 'react-native';

import { supabaseConfig } from '../lib/supabase';
import { FALLBACK_MESSAGE, type DailyPlan } from './webPushPlan';

/**
 * Notifications de la version web installée sur l'écran d'accueil.
 *
 * Ce qui part au serveur : l'adresse technique d'envoi du navigateur
 * (fournie par Apple/Google), l'heure du rappel et le fuseau horaire. Rien
 * sur le cycle ni la santé : le texte du jour est préparé sur le téléphone
 * (utils/webPushPlan.ts) et lu localement par le service worker.
 */

const DB_NAME = 'saxalwer-sw';
const STORE = 'kv';
const SW_URL = '/sw.js';

export type WebPushStatus = 'unsupported' | 'needs-install' | 'denied' | 'off' | 'on';

const hasWindow = () => Platform.OS === 'web' && typeof window !== 'undefined';

export const isWebPushSupported = (): boolean =>
	hasWindow() && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export const isIOS = (): boolean => hasWindow() && /iPad|iPhone|iPod/.test(navigator.userAgent);

export const isStandalone = (): boolean =>
	hasWindow() &&
	(window.matchMedia?.('(display-mode: standalone)').matches ||
		(navigator as Navigator & { standalone?: boolean }).standalone === true);

const openDb = (): Promise<IDBDatabase> =>
	new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, 1);
		request.onupgradeneeded = () => request.result.createObjectStore(STORE);
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});

const idbSet = async (key: string, value: unknown) => {
	const db = await openDb();
	await new Promise<void>((resolve, reject) => {
		const tx = db.transaction(STORE, 'readwrite');
		if (value === undefined) tx.objectStore(STORE).delete(key);
		else tx.objectStore(STORE).put(value, key);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
	});
	db.close();
};

/** Plan des prochains jours, lu par le service worker. */
export async function saveDailyPlan(plan: DailyPlan): Promise<void> {
	if (!isWebPushSupported()) return;
	await idbSet('plan', { plan, fallback: FALLBACK_MESSAGE, savedAt: Date.now() }).catch(() => undefined);
}

export async function clearDailyPlan(): Promise<void> {
	if (!isWebPushSupported()) return;
	await idbSet('plan', undefined).catch(() => undefined);
}

const base64UrlToUint8Array = (value: string): Uint8Array => {
	const padding = '='.repeat((4 - (value.length % 4)) % 4);
	const raw = atob((value + padding).replace(/-/g, '+').replace(/_/g, '/'));
	return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

const registration = async () =>
	(await navigator.serviceWorker.getRegistration(SW_URL)) ?? navigator.serviceWorker.register(SW_URL);

export async function getWebPushStatus(): Promise<WebPushStatus> {
	if (!isWebPushSupported()) return isIOS() && !isStandalone() ? 'needs-install' : 'unsupported';
	if (isIOS() && !isStandalone()) return 'needs-install';
	if (Notification.permission === 'denied') return 'denied';
	const reg = await navigator.serviceWorker.getRegistration(SW_URL);
	const sub = await reg?.pushManager.getSubscription();
	return sub && Notification.permission === 'granted' ? 'on' : 'off';
}

const post = async (body: Record<string, unknown>): Promise<Response | null> => {
	if (!supabaseConfig.functionsBaseUrl || !supabaseConfig.publicKey) return null;
	// Clé publique seulement, sans session anonyme : l'abonnement n'est lié à
	// aucun compte, et « Effacer mes données » ne doit pas en recréer un.
	return fetch(`${supabaseConfig.functionsBaseUrl}/push-subscribe`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			apikey: supabaseConfig.publicKey,
		},
		body: JSON.stringify(body),
	}).catch(() => null);
};

const callServer = async (body: Record<string, unknown>): Promise<boolean> => Boolean((await post(body))?.ok);

// Clé publique VAPID, générée et gardée par le serveur.
const fetchPublicKey = async (): Promise<string> => {
	const response = await post({ action: 'config' });
	const data = response?.ok ? ((await response.json()) as { publicKey?: string }) : null;
	if (!data?.publicKey) throw new Error('push config unavailable');
	return data.publicKey;
};

const timeZone = () => {
	try {
		return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Dakar';
	} catch {
		return 'Africa/Dakar';
	}
};

/** À appeler depuis un geste de l'utilisatrice (exigé par Safari). */
export async function enableWebPush(hour: number): Promise<WebPushStatus> {
	if (!isWebPushSupported()) return getWebPushStatus();
	const permission = await Notification.requestPermission();
	if (permission !== 'granted') return permission === 'denied' ? 'denied' : 'off';
	const reg = await registration();
	await navigator.serviceWorker.ready;
	const sub =
		(await reg.pushManager.getSubscription()) ??
		(await reg.pushManager.subscribe({
			userVisibleOnly: true,
			applicationServerKey: base64UrlToUint8Array(await fetchPublicKey()) as BufferSource,
		}));
	const ok = await callServer({ action: 'subscribe', subscription: sub.toJSON(), hour, tz: timeZone() });
	if (!ok) {
		await sub.unsubscribe().catch(() => undefined);
		throw new Error('push-subscribe failed');
	}
	return 'on';
}

export async function updateWebPushHour(hour: number): Promise<boolean> {
	if (!isWebPushSupported()) return false;
	const reg = await navigator.serviceWorker.getRegistration(SW_URL);
	const sub = await reg?.pushManager.getSubscription();
	if (!sub) return false;
	return callServer({ action: 'subscribe', subscription: sub.toJSON(), hour, tz: timeZone() });
}

/** Désabonne ce téléphone et supprime son adresse côté serveur. */
export async function disableWebPush(): Promise<void> {
	if (!isWebPushSupported()) return;
	const reg = await navigator.serviceWorker.getRegistration(SW_URL);
	const sub = await reg?.pushManager.getSubscription();
	if (sub) {
		await callServer({ action: 'unsubscribe', endpoint: sub.endpoint });
		await sub.unsubscribe().catch(() => undefined);
	}
	await clearDailyPlan();
}
