import { Platform } from 'react-native';

/**
 * Hauteur de page au retour (version web).
 *
 * Retient, pour chaque écran (clé de utils/navHistory.ts), la position de
 * défilement de ses zones qui défilent verticalement. Au retour sur cet
 * écran, la position est remise dès que le contenu est assez long (le
 * contenu peut arriver un peu après l'écran). Si la personne fait défiler,
 * touche ou tape pendant ce temps, on la laisse faire.
 *
 * Une zone est reconnue par sa place dans la page (indices depuis <body>) :
 * le même écran, remonté, a la même structure. Rien n'est stocké hors de la
 * mémoire de l'onglet ouvert.
 */

const saved = new Map<string, Map<string, number>>();
let currentKey = '';
let installed = false;
let restoreRun = 0;

const DOC_ID = 'document';
const RESTORE_MAX_MS = 2500;

const isWeb = () => Platform.OS === 'web' && typeof document !== 'undefined';

function elementId(el: Element): string | null {
  if (el === document.scrollingElement || el === document.documentElement || el === document.body) return DOC_ID;
  const parts: number[] = [];
  let node: Element | null = el;
  while (node && node !== document.body) {
    const parent: Element | null = node.parentElement;
    if (!parent) return null; // Détachée de la page.
    parts.push(Array.prototype.indexOf.call(parent.children, node));
    node = parent;
  }
  return node === document.body ? parts.reverse().join('/') : null;
}

function resolveId(id: string): Element | null {
  if (id === DOC_ID) return document.scrollingElement ?? document.documentElement;
  let node: Element | null = document.body;
  for (const part of id.split('/')) {
    node = node?.children[Number(part)] ?? null;
    if (!node) return null;
  }
  return node;
}

function onScroll(event: Event) {
  const target = event.target === document ? document.scrollingElement : event.target;
  if (!(target instanceof Element) || !currentKey) return;
  const id = elementId(target);
  if (!id) return;
  let positions = saved.get(currentKey);
  if (!positions) {
    positions = new Map();
    saved.set(currentKey, positions);
  }
  if (target.scrollTop > 0) positions.set(id, target.scrollTop);
  else positions.delete(id);
}

const stopRestore = () => {
  restoreRun += 1;
};

/** Installe l'écoute (une fois, web uniquement). */
export function installScrollMemory(): void {
  if (installed || !isWeb()) return;
  installed = true;
  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
  // Un geste de la personne arrête une remise en place en cours.
  for (const type of ['wheel', 'touchstart', 'keydown', 'mousedown']) {
    document.addEventListener(type, stopRestore, { capture: true, passive: true });
  }
}

/** Écran affiché maintenant (les défilements sont rangés sous cette clé). */
export function setScrollKey(key: string): void {
  currentKey = key;
}

/** Nouvelle visite d'un écran : il repart du haut. */
export function forgetScroll(key: string): void {
  saved.delete(key);
  nativeSaved.delete(key);
}

// App installée (iOS/Android) : pas de page web à observer. Les écrans
// principaux branchent leur zone de défilement avec useRememberScroll
// (hooks/useRememberScroll.ts), qui passe par ces fonctions.
const nativeSaved = new Map<string, number>();
let pendingNativeRestore: string | null = null;

export const getScrollKey = (): string => currentKey;

export function saveNativeScroll(key: string, y: number): void {
  if (!key) return;
  if (y > 0) nativeSaved.set(key, y);
  else nativeSaved.delete(key);
}

/** Hauteur à retrouver pour cet écran, si l'on vient d'y revenir (une seule fois). */
export function takeNativeRestore(key: string): number | null {
  if (pendingNativeRestore !== key) return null;
  pendingNativeRestore = null;
  return nativeSaved.get(key) ?? null;
}

/** Retour sur un écran : remet ses zones à la hauteur où on les avait laissées. */
export function restoreScroll(key: string): void {
  if (!isWeb()) {
    pendingNativeRestore = key;
    return;
  }
  const positions = saved.get(key);
  if (!positions || positions.size === 0) return;
  const pending = new Map(positions);
  const run = ++restoreRun;
  const start = Date.now();
  const step = () => {
    if (run !== restoreRun || currentKey !== key) return;
    const timeUp = Date.now() - start > RESTORE_MAX_MS;
    for (const [id, top] of pending) {
      const el = resolveId(id);
      if (!el) continue;
      const max = el.scrollHeight - el.clientHeight;
      if (max >= top - 1 || timeUp) {
        el.scrollTop = Math.min(top, Math.max(max, 0));
        pending.delete(id);
      }
    }
    if (pending.size > 0 && !timeUp) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Pour les tests. */
export function resetScrollMemoryForTests(): void {
  saved.clear();
  nativeSaved.clear();
  pendingNativeRestore = null;
  currentKey = '';
  restoreRun = 0;
}
