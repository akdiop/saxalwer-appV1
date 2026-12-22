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
    // Version web : chaque écran est chargé à la demande (fichier JS séparé),
    // au lieu d'un seul gros fichier au premier chargement. Sans effet sur
    // l'app installée (iOS/Android).
    ['expo-router', { asyncRoutes: { web: 'production', default: 'development' } }],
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
        // SENTRY_AUTH_TOKEN (secret EAS, facultatif) : sans lui, pas d'upload
        // des source maps et les traces restent minifiées.
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
