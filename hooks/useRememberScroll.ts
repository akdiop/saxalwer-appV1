import React from 'react';
import { Platform, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollView } from 'react-native';

import { getScrollKey, saveNativeScroll, takeNativeRestore } from '../utils/scrollMemory';

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

/**
 * Hauteur de page au retour, dans l'app installée (iOS/Android) : à étaler
 * sur la zone de défilement principale d'un écran.
 *
 *   const scrollProps = useRememberScroll({ ref: monRef, onScroll: monOnScroll });
 *   <ScrollView {...scrollProps} … />
 *
 * Sur le web, rien n'est ajouté (utils/scrollMemory.ts s'en charge pour tous
 * les écrans) : la ref et le onScroll éventuels sont rendus tels quels.
 */
export function useRememberScroll(options: {
  ref?: React.RefObject<ScrollView | null>;
  onScroll?: (event: ScrollEvent) => void;
} = {}) {
  const ownRef = React.useRef<ScrollView | null>(null);
  const ref = options.ref ?? ownRef;
  const onScrollRef = React.useRef(options.onScroll);
  onScrollRef.current = options.onScroll;
  const key = React.useRef('');
  const target = React.useRef<number | null>(null);
  const native = Platform.OS !== 'web';

  const tryRestore = React.useCallback(
    (contentHeight?: number) => {
      const y = target.current;
      if (y == null || !ref.current) return;
      if (contentHeight !== undefined && contentHeight < y) return; // Contenu pas encore assez long.
      ref.current.scrollTo({ y, animated: false });
      target.current = null;
    },
    [ref]
  );

  React.useEffect(() => {
    if (!native) return;
    // Les effets de l'écran passent après ceux du layout racine : la clé de
    // l'écran et l'éventuel retour sont déjà connus.
    key.current = getScrollKey();
    target.current = takeNativeRestore(key.current);
    if (target.current == null) return;
    const timer = setTimeout(() => tryRestore(), 50);
    const giveUp = setTimeout(() => {
      target.current = null;
    }, 2500);
    return () => {
      clearTimeout(timer);
      clearTimeout(giveUp);
    };
  }, [native, tryRestore]);

  const onScroll = React.useCallback(
    (event: ScrollEvent) => {
      if (native && key.current) saveNativeScroll(key.current, event.nativeEvent.contentOffset.y);
      onScrollRef.current?.(event);
    },
    [native]
  );

  const onContentSizeChange = React.useCallback((_w: number, h: number) => tryRestore(h), [tryRestore]);

  if (!native) return { ref, onScroll: options.onScroll };
  return { ref, onScroll, onContentSizeChange, scrollEventThrottle: 32 };
}
