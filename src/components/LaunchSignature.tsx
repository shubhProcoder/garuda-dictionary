import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { motionCurves, motionDurations, useReducedMotion } from '../theme/motion';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const GARUDA_EMBLEM = require('../../assets/garuda-emblem.png');

export const LAST_LAUNCH_DATE_KEY = '@garuda:last_launch_date:v1';

let hasPlayedColdLaunch = false;

export function resetLaunchSignatureForTesting(): void {
  hasPlayedColdLaunch = false;
}

export function hasLaunchSignaturePlayed(): boolean {
  return hasPlayedColdLaunch;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Renders the high-resolution Garuda Wing + गरुड Emblem.
 */
export function GarudaWingEmblem({
  scale = 1,
  translateY = 0,
  compact = false,
}: {
  scale?: Animated.AnimatedInterpolation<number> | number;
  translateY?: Animated.AnimatedInterpolation<number> | number;
  compact?: boolean;
}) {
  return (
    <Animated.View
      style={[
        styles.emblemWrap,
        compact ? styles.emblemWrapCompact : styles.emblemWrapFull,
        {
          transform: [{ scale }, { translateY }],
        },
      ]}
    >
      <Image
        source={GARUDA_EMBLEM}
        accessibilityLabel="Garuda emblem"
        resizeMode="contain"
        style={compact ? styles.emblemImageCompact : styles.emblemImageFull}
      />
    </Animated.View>
  );
}

export interface LaunchSignatureProps {
  onComplete?: () => void;
}

/**
 * "The Opening Signature" — Adaptive daily-aware launch choreography:
 * - First launch of the day: 3.0s (3000ms) full enhanced quality animation
 * - Subsequent launches same day: 1.5s (1500ms) snappy daily-use animation
 * - Reduced motion: 120ms simple dissolve
 */
export function LaunchSignature({ onComplete }: LaunchSignatureProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();

  const [visible, setVisible] = useState(() => !hasPlayedColdLaunch);
  const mountedRef = useRef(true);
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  const emblemOpacity = useRef(new Animated.Value(reducedMotion ? 1 : 0.72)).current;
  const wingProgress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const lockupProgress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const veilOpacity = useRef(new Animated.Value(1)).current;
  const veilTranslateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    mountedRef.current = true;
    if (!visible) {
      return () => {
        mountedRef.current = false;
      };
    }

    hasPlayedColdLaunch = true;

    const runAnimation = async () => {
      if (reducedMotion) {
        const fastFade = Animated.timing(veilOpacity, {
          toValue: 0,
          duration: motionDurations.fast,
          easing: motionCurves.easeOut,
          useNativeDriver: true,
        });
        animRef.current = fastFade;
        fastFade.start(({ finished }) => {
          if (!mountedRef.current) return;
          if (finished) {
            setVisible(false);
            onComplete?.();
          }
        });
        return;
      }

      const todayKey = getLocalDateKey();
      let isFirstLaunchToday = true;
      try {
        const lastDate = await AsyncStorage.getItem(LAST_LAUNCH_DATE_KEY);
        isFirstLaunchToday = lastDate !== todayKey;
        if (isFirstLaunchToday) {
          await AsyncStorage.setItem(LAST_LAUNCH_DATE_KEY, todayKey);
        }
      } catch {
        isFirstLaunchToday = true;
      }

      if (!mountedRef.current) return;

      // 3000ms Enhanced Daily Signature vs 1500ms Intraday Signature
      const timings = isFirstLaunchToday
        ? {
            seed: 350,
            wings: 900,
            lockup: 600,
            hold: 750,
            dissolve: 400,
          }
        : {
            seed: 200,
            wings: 450,
            lockup: 300,
            hold: 300,
            dissolve: 250,
          };

      const sequence = Animated.sequence([
        // Beat 1: Native Seed Settle
        Animated.timing(emblemOpacity, {
          toValue: 1,
          duration: timings.seed,
          easing: motionCurves.easeOut,
          useNativeDriver: true,
        }),
        // Beat 2: Emblem Expansion & Rise
        Animated.timing(wingProgress, {
          toValue: 1,
          duration: timings.wings,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
          useNativeDriver: true,
        }),
        // Beat 3: Shirorekha & Wordmark Draw-In
        Animated.timing(lockupProgress, {
          toValue: 1,
          duration: timings.lockup,
          easing: motionCurves.decelerate,
          useNativeDriver: true,
        }),
        // Beat 4: Optical Hold
        Animated.delay(timings.hold),
        // Beat 5: Dissolve & Lift Handoff
        Animated.parallel([
          Animated.timing(veilOpacity, {
            toValue: 0,
            duration: timings.dissolve,
            easing: motionCurves.easeOut,
            useNativeDriver: true,
          }),
          Animated.timing(veilTranslateY, {
            toValue: -18,
            duration: timings.dissolve,
            easing: motionCurves.easeOut,
            useNativeDriver: true,
          }),
        ]),
      ]);

      animRef.current = sequence;
      sequence.start(({ finished }) => {
        if (!mountedRef.current) return;
        if (finished) {
          setVisible(false);
          onComplete?.();
        }
      });
    };

    runAnimation();

    return () => {
      mountedRef.current = false;
      animRef.current?.stop();
    };
  }, [
    visible,
    reducedMotion,
    emblemOpacity,
    wingProgress,
    lockupProgress,
    veilOpacity,
    veilTranslateY,
    onComplete,
  ]);

  if (!visible) {
    return null;
  }

  const emblemScale = wingProgress.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [0.74, 1.02, 1],
  });
  const emblemTranslateY = wingProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0],
  });
  const lockupTranslateY = lockupProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 0],
  });

  return (
    <Animated.View
      testID="launch-signature-overlay"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.overlay,
        {
          backgroundColor: colors.primaryCobalt,
          opacity: veilOpacity,
          transform: [{ translateY: veilTranslateY }],
        },
      ]}
    >
      <View style={styles.lockup}>
        <Animated.View style={{ opacity: emblemOpacity }}>
          <GarudaWingEmblem
            scale={emblemScale}
            translateY={emblemTranslateY}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.wordmarkBlock,
            {
              opacity: lockupProgress,
              transform: [{ translateY: lockupTranslateY }],
            },
          ]}
        >
          <Animated.View
            style={[
              styles.shirorekhaRow,
              {
                transform: [{ scaleX: lockupProgress }],
              },
            ]}
          >
            <View
              style={[styles.hairlineRule, { backgroundColor: colors.onPrimary }]}
            />
            <View
              style={[styles.limeTick, { backgroundColor: colors.limeHighlight }]}
            />
          </Animated.View>

          <Text style={[styles.wordmarkTitle, { color: colors.onPrimary }]}>
            GARUDA
          </Text>
          <Text
            style={[styles.wordmarkSubtitle, { color: colors.limeHighlight }]}
          >
            LEXICAL INSTRUMENT
          </Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockup: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 260,
  },
  emblemWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemWrapFull: {
    width: 220,
    height: 140,
    marginBottom: 14,
  },
  emblemWrapCompact: {
    width: 120,
    height: 76,
    marginBottom: 4,
  },
  emblemImageFull: {
    width: 220,
    height: 140,
  },
  emblemImageCompact: {
    width: 120,
    height: 76,
  },
  shirorekhaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 156,
    height: 2,
    marginBottom: 10,
  },
  hairlineRule: {
    flex: 1,
    height: 2,
  },
  limeTick: {
    width: 10,
    height: 2,
  },
  wordmarkBlock: {
    alignItems: 'center',
    gap: 4,
  },
  wordmarkTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 3.5,
  },
  wordmarkSubtitle: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 3,
  },
});
