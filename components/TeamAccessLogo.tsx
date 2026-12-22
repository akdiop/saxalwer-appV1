import { useRouter } from 'expo-router';
import React from 'react';
import { Image, type ImageStyle, Platform, Pressable, type StyleProp, View } from 'react-native';

/**
 * Logo SaxalWér qui ouvre l'accès équipe (mode test) après un appui long de
 * 3 secondes. Aucun texte, rien d'annoncé au lecteur d'écran : seule
 * l'équipe sait qu'il existe. Présent sur l'écran de bienvenue et sur
 * l'accueil (la bienvenue ne s'affiche qu'à la première ouverture).
 *
 * Version web : le menu du navigateur sur une image (« Enregistrer l'image »
 * sur iPhone, menu contextuel sur Android) interromprait l'appui ; il est
 * désactivé sur ce logo seulement.
 *
 * L'écran ne s'ouvre qu'une fois le doigt levé (et un court instant après) :
 * sinon le relâchement « touche » le bouton Retour de l'écran d'accès, placé
 * au même endroit que le logo de l'accueil, et ramène aussitôt à l'accueil.
 */
export default function TeamAccessLogo({ style, testID }: { style: StyleProp<ImageStyle>; testID?: string }) {
  const router = useRouter();
  const ref = React.useRef<unknown>(null);
  const armed = React.useRef(false);

  React.useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = ref.current as HTMLElement | null;
    if (!node || typeof node.addEventListener !== 'function') return;
    const block = (event: Event) => event.preventDefault();
    node.addEventListener('contextmenu', block);
    return () => node.removeEventListener('contextmenu', block);
  }, []);

  return (
    <Pressable
      ref={ref as never}
      onLongPress={() => {
        armed.current = true;
      }}
      onPressOut={() => {
        if (!armed.current) return;
        armed.current = false;
        setTimeout(() => router.push('/acces-equipe' as never), 400);
      }}
      delayLongPress={3000}
      accessible={false}
      testID={testID}
      style={Platform.OS === 'web' ? (WEB_NO_CALLOUT as never) : undefined}
    >
      {/* L'image ne reçoit pas le toucher : pas de menu « image » du navigateur. */}
      <View pointerEvents="none">
        <Image
          source={require('../assets/brand/SAXALWER_Logo_fond-transparent.png')}
          style={style}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
      </View>
    </Pressable>
  );
}

const WEB_NO_CALLOUT = {
  WebkitTouchCallout: 'none',
  WebkitUserSelect: 'none',
  userSelect: 'none',
};
