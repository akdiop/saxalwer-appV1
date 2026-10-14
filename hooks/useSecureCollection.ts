import React from 'react';

import { secureStorage } from '../utils/secureStorage';

/** Liste enregistrée chiffrée sur l'appareil, relue avec un analyseur tolérant. */
export function useSecureCollection<T>(key: string, parse: (raw: unknown) => T[]) {
  const [items, setItems] = React.useState<T[]>([]);
  const [ready, setReady] = React.useState(false);
  const itemsRef = React.useRef<T[]>([]);
  const parseRef = React.useRef(parse);

  React.useEffect(() => {
    let active = true;
    secureStorage
      .getJSON<unknown>(key)
      .catch(() => null)
      .then((raw) => {
        if (!active) return;
        const loaded = parseRef.current(raw);
        itemsRef.current = loaded;
        setItems(loaded);
        setReady(true);
      });
    return () => {
      active = false;
    };
  }, [key]);

  const update = React.useCallback(
    (change: (current: T[]) => T[]) => {
      const next = change(itemsRef.current);
      itemsRef.current = next;
      setItems(next);
      secureStorage.setJSON(key, next).catch((error) => console.error(`Failed to save ${key}`, error));
      return next;
    },
    [key]
  );

  return { items, ready, update };
}
