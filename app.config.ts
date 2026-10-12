import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'SaxalWér',
  slug: 'saxalwer-app-v1',
  version: '1.0.0',
  sdkVersion: '55.0.0',
  orientation: 'portrait',
  icon: './app/assets/images/logo-saxalwer.png',
  scheme: 'saxalwer',
  userInterfaceStyle: 'automatic',
  ios: {
    supportsTablet: true,
    config: {
      usesNonExemptEncryption: false,
    },
  },
  android: {
    adaptiveIcon: {
      backgroundColor: '#F5F1E6',
      foregroundImage: './app/assets/images/logo-saxalwer.png',
    },
    predictiveBackGestureEnabled: false,
    // Les données de l'app (dont la partie non chiffrée d'AsyncStorage) ne
    // partent pas dans les sauvegardes Google ni via adb backup.
    allowBackup: false,
  },
  web: {
    output: 'single',
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    [
      'expo-splash-screen',
      {
        image: './app/assets/images/logo-saxalwer.png',
        imageWidth: 200,
        resizeMode: 'contain',
        backgroundColor: '#F5F1E6',
      },
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          "SaxalWér utilise votre position pour trouver et trier les centres de santé les plus proches de vous.",
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission:
          "SaxalWér a besoin d'accéder à tes photos pour joindre une image à l'Assistant IA ou à un retour d'expérience.",
        cameraPermission:
          "SaxalWér a besoin de la caméra pour prendre une photo à envoyer à l'Assistant IA.",
      },
    ],
    [
      'expo-av',
      {
        microphonePermission:
          "SaxalWér a besoin du microphone pour enregistrer un message vocal dans l'Assistant IA.",
      },
    ],
    [
      'expo-notifications',
      {
        icon: './app/assets/images/logo-saxalwer.png',
        color: '#A65D40',
      },
    ],
    [
      '@sentry/react-native/expo',
      {
        organization: 'saxalwer-sarl',
        project: 'saxalwer-app',
        // Le token d'upload des source maps (EXPO_PUBLIC_SENTRY... non, un
        // token privé SENTRY_AUTH_TOKEN côté CI) n'est pas requis pour que
        // le suivi d'erreurs fonctionne : sans lui, les builds EAS sautent
        // juste l'étape d'upload et les traces restent minifiées côté
        // Sentry. À ajouter plus tard dans les secrets EAS si besoin de
        // stack traces lisibles sur les builds de production.
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
