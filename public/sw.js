/* SaxalWér : service worker des notifications web.
 *
 * Le serveur envoie un signal neutre, sans contenu de santé. Le texte du
 * jour a été préparé par l'app sur ce téléphone (utils/webPushPlan.ts) et
 * rangé dans IndexedDB : on l'affiche tel quel. */

const DB_NAME = 'saxalwer-sw';
const STORE = 'kv';
const FALLBACK = { title: 'SaxalWér', body: 'Ton petit moment SaxalWér du jour.' };

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

function readPlan() {
  return new Promise((resolve) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onerror = () => resolve(null);
    request.onsuccess = () => {
      const db = request.result;
      try {
        const get = db.transaction(STORE, 'readonly').objectStore(STORE).get('plan');
        get.onsuccess = () => resolve(get.result || null);
        get.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    };
  });
}

function todayKey() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

self.addEventListener('push', (event) => {
  event.waitUntil(
    readPlan().then((stored) => {
      const message = (stored && stored.plan && stored.plan[todayKey()]) || (stored && stored.fallback) || FALLBACK;
      return self.registration.showNotification(message.title, {
        body: message.body,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: 'saxalwer-daily',
      });
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) return client.focus();
      }
      return self.clients.openWindow('/');
    })
  );
});
