import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import {
    Animated,
    Easing,
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { getPostSplashRoute } from '../../utils/splashUtils';

const LOGO_SOURCE = require('../../assets/brand/SAXALWER_Logo_fond-transparent.png');

const COLORS = {
  creamLight: '#FBF3E7',
  cream: '#F5EFE0',
  beige: '#EEE0C4',
  cocoa: '#4A2F27',
  terracotta: '#C26A3D',
};

const RAY_ANGLES = [0, 30, -30, 60, -60, 90, -90];

type SplashScreenProps = {
  /** Quand fourni, appelé a la fin au lieu de naviguer (usage "overlay au demarrage"). */
  onFinish?: () => void;
  durationMs?: number;
};

export default function SplashScreen({ onFinish, durationMs = 2100 }: SplashScreenProps) {
  const router = useRouter();

  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslateY = useRef(new Animated.Value(14)).current;
  const medallionScale = useRef(new Animated.Value(0.94)).current;
  const rayOpacity = useRef(new Animated.Value(0.25)).current;
  const barFill = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 750,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(contentTranslateY, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    const breatheLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(medallionScale, {
          toValue: 1.045,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(medallionScale, {
          toValue: 0.94,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    const rayLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(rayOpacity, {
          toValue: 0.85,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(rayOpacity, {
          toValue: 0.25,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    breatheLoop.start();
    rayLoop.start();

    Animated.timing(barFill, {
      toValue: 1,
      duration: durationMs - 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();

    const timeout = setTimeout(() => {
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 260,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        if (onFinish) {
          onFinish();
        } else {
          router.replace(getPostSplashRoute() as never);
        }
      });
    }, durationMs);

    return () => {
      clearTimeout(timeout);
      breatheLoop.stop();
      rayLoop.stop();
    };
  }, [barFill, contentOpacity, contentTranslateY, durationMs, medallionScale, onFinish, rayOpacity, router, screenOpacity]);

  return (
    <Animated.View style={[styles.root, { opacity: screenOpacity }]}>
      <SafeAreaView style={styles.safeArea}>
        <LinearGradient
          colors={[COLORS.creamLight, COLORS.cream, COLORS.beige]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.container}
        >
          <View style={styles.raysWrap} pointerEvents="none">
            {RAY_ANGLES.map((angle) => (
              <Animated.View
                key={angle}
                style={[
                  styles.ray,
                  {
                    opacity: rayOpacity,
                    transform: [{ rotate: `${angle}deg` }, { translateY: -46 }],
                  },
                ]}
              />
            ))}
          </View>

          <Animated.View
            style={[
              styles.content,
              {
                opacity: contentOpacity,
                transform: [{ translateY: contentTranslateY }],
              },
            ]}
          >
            <Animated.View style={[styles.medallion, { transform: [{ scale: medallionScale }] }]}>
              <Image source={LOGO_SOURCE} style={styles.logo} resizeMode="contain" />
            </Animated.View>

            <Text style={styles.title}>SAXALWÉR</Text>
            <Text style={styles.tagline}>Un espace discret pour comprendre ton corps.</Text>
          </Animated.View>

          <View style={styles.barTrack}>
            <Animated.View
              style={[
                styles.barFill,
                {
                  width: barFill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                },
              ]}
            />
          </View>
        </LinearGradient>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.creamLight,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  raysWrap: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ray: {
    position: 'absolute',
    width: 1.5,
    height: 130,
    borderRadius: 1,
    backgroundColor: COLORS.terracotta,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  medallion: {
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 1,
    borderColor: 'rgba(194,106,61,0.3)',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
    shadowColor: COLORS.cocoa,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 4,
  },
  logo: {
    width: 84,
    height: 84,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    color: COLORS.cocoa,
    letterSpacing: 3,
    textAlign: 'center',
    fontWeight: '700',
  },
  tagline: {
    marginTop: 14,
    maxWidth: 260,
    textAlign: 'center',
    color: 'rgba(74,47,39,0.72)',
    fontSize: 14,
    lineHeight: 21,
  },
  barTrack: {
    position: 'absolute',
    bottom: 56,
    width: 130,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(74,47,39,0.14)',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: COLORS.terracotta,
    borderRadius: 1,
  },
});
