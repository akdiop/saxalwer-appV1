/**
 * SafeAreaView de React Native, corrigé pour la version web.
 *
 * Sur le web, celui de React Native ajoute en bas la hauteur de la zone du
 * trait d'accueil de l'iPhone (env(safe-area-inset-bottom)). La barre de
 * navigation du bas la compte déjà : la marge était donc doublée et laissait
 * une bande beige au-dessus de la barre. Ici, le bas n'est réservé que quand
 * la barre de navigation est masquée (onboarding, écrans plein écran) et
 * clavier fermé. Sur iOS et Android, rien ne change.
 */
import { useSegments } from 'expo-router';
import React from 'react';
import { Platform, SafeAreaView as NativeSafeAreaView, View, type ViewProps } from 'react-native';

import { shouldHideBottomNav } from './BottomNav';
import { useWebKeyboardOpen } from '../utils/webViewport';

const WEB_INSETS = {
  paddingTop: 'env(safe-area-inset-top)',
  paddingLeft: 'env(safe-area-inset-left)',
  paddingRight: 'env(safe-area-inset-right)',
} as const;

function WebSafeAreaView({ style, ...rest }: ViewProps) {
  const segments = useSegments();
  const keyboardOpen = useWebKeyboardOpen();
  // Clavier ouvert : il recouvre la zone du trait d'accueil, rien à réserver
  // (sinon une bande vide apparaît entre le champ de saisie et le clavier).
  const reserveBottom = !keyboardOpen && shouldHideBottomNav(segments as string[]);
  const insets = reserveBottom ? { ...WEB_INSETS, paddingBottom: 'env(safe-area-inset-bottom)' } : WEB_INSETS;
  // Valeurs CSS env() : acceptées par react-native-web, pas par le typage RN.
  return <View {...rest} style={[insets as object, style]} />;
}

const SafeAreaView = Platform.OS === 'web' ? WebSafeAreaView : NativeSafeAreaView;

export default SafeAreaView as React.ComponentType<ViewProps>;
