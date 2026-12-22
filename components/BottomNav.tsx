import { Feather } from '@expo/vector-icons';
import { useRouter, useSegments } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../constants/colors';
import { startFromTab } from '../utils/navHistory';
import { useWebKeyboardOpen } from '../utils/webViewport';

type TabDef = {
  key: string;
  label: string;
  route: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  match: (segments: string[]) => boolean;
};

const TABS: TabDef[] = [
  {
    key: 'accueil',
    label: 'Accueil',
    route: '/',
    icon: 'home',
    match: (segments) => segments.length === 0,
  },
  {
    key: 'explorer',
    label: 'Explorer',
    route: '/bibliotheque',
    icon: 'search',
    match: (segments) => segments[0] === 'bibliotheque' || segments[0] === 'article' || segments[0] === 'ressources',
  },
  {
    key: 'assistant',
    label: 'Assistant',
    route: '/chat',
    icon: 'message-circle',
    match: (segments) => segments[0] === 'chat',
  },
  {
    key: 'localiser',
    label: 'Localiser',
    route: '/carte',
    icon: 'map-pin',
    match: (segments) => segments[0] === 'carte' || segments[0] === 'medecins',
  },
  {
    key: 'profil',
    label: 'Profil',
    route: '/samawer',
    icon: 'user',
    match: (segments) => segments[0] === 'samawer' || segments[0] === 'profil' || segments[0] === 'mes-fiches',
  },
];

const HIDDEN_ROOTS = new Set([
  'onboarding',
  'welcome',
  'login',
  'signup',
  'splash',
  'profile-selection',
  'dev',
  'test',
  'test-simple',
]);

export function shouldHideBottomNav(segments: string[]) {
  return segments.length > 0 && HIDDEN_ROOTS.has(segments[0]);
}

export default function BottomNav() {
  const router = useRouter();
  const segments = useSegments();
  const insets = useSafeAreaInsets();
  // Version web : la barre laisse la place au clavier quand on écrit.
  const keyboardOpen = useWebKeyboardOpen();

  if (keyboardOpen || shouldHideBottomNav(segments as string[])) {
    return null;
  }

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 6) }]}>
      {TABS.map((tab) => {
        const active = tab.match(segments as string[]);
        return (
          <Pressable
            key={tab.key}
            onPress={() => {
              // Un onglet repart de zéro (utils/navHistory.ts).
              startFromTab(tab.route);
              router.push(tab.route as never);
            }}
            style={styles.tab}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: active }}
          >
            <Feather name={tab.icon} size={22} color={active ? colors.deepGreen : '#9C8E80'} />
            <Text style={[styles.label, active && styles.labelActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const BOTTOM_NAV_HEIGHT = 64;

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    minHeight: BOTTOM_NAV_HEIGHT,
    paddingTop: 6,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9C8E80',
  },
  labelActive: {
    color: colors.deepGreen,
  },
});
