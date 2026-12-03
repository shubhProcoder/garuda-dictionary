import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { motionCurves, motionDurations, useReducedMotion } from '../theme/motion';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const GARUDA_EMBLEM = require('../../assets/garuda-emblem.png');

export const LAST_LAUNCH_DATE_KEY = '@garuda:last_launch_date:v1';

const AGENCY_EASE = Easing.bezier(0.16, 1, 0.3, 1);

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
 * "The Opening Signature" — Agency-grade overlapping Launch Choreography:
 * - Overlapping exponential curves (Easing.bezier(0.16, 1, 0.3, 1))
 * - Masked baseline typography reveals (overflow: 'hidden' cuts)
 * - Live micro-breath hold & depth curtain exit (scale 1 -> 1.03, translateY 0 -> -24)
 * - First launch of the day: 3.0s (3000ms); subsequent same-day launches: 1.5s (1500ms)
 */
export function LaunchSignature({ onComplete }: LaunchSignatureProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();

  const [visible, setVisible] = useState(() => !hasPlayedColdLaunch);
  const mountedRef = useRef(true);
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  const emblemOpacity = useRef(new Animated.Value(reducedMotion ? 1 : 0.72)).current;
  const wingProgress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const ruleProgress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const titleProgress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const subtitleProgress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const breathProgress = useRef(new Animated.Value(0)).current;
  const veilOpacity = useRef(new Animated.Value(1)).current;
  const veilTranslateY = useRef(new Animated.Value(0)).current;
  const veilScale = useRef(new Animated.Value(1)).current;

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

      // Overlapping 3000ms Daily-First vs 1500ms Intraday Timeline
      const plan = isFirstLaunchToday
        ? {
            seed: 280,
            wingDur: 950,
            ruleDelay: 720,
            ruleDur: 520,
            titleDelay: 980,
            titleDur: 460,
            subDelay: 1120,
            subDur: 420,
            breathStart: 300,
            breathDur: 2300,
            exitDelay: 2600,
            exitDur: 400,
          }
        : {
            seed: 150,
            wingDur: 520,
            ruleDelay: 360,
            ruleDur: 300,
            titleDelay: 480,
            titleDur: 280,
            subDelay: 560,
            subDur: 260,
            breathStart: 150,
            breathDur: 1100,
            exitDelay: 1250,
            exitDur: 250,
          };

      const composite = Animated.parallel([
        // Track A: Emblem opacity + Wing expansion
        Animated.sequence([
          Animated.timing(emblemOpacity, {
            toValue: 1,
            duration: plan.seed,
            easing: motionCurves.easeOut,
            useNativeDriver: true,
          }),
          Animated.timing(wingProgress, {
            toValue: 1,
            duration: plan.wingDur,
            easing: AGENCY_EASE,
            useNativeDriver: true,
          }),
        ]),

        // Track B: Overlapping Shirorekha rule draw
        Animated.sequence([
          Animated.delay(plan.ruleDelay),
          Animated.timing(ruleProgress, {
            toValue: 1,
            duration: plan.ruleDur,
            easing: AGENCY_EASE,
            useNativeDriver: true,
          }),
        ]),

        // Track C: Overlapping masked GARUDA title rise
        Animated.sequence([
          Animated.delay(plan.titleDelay),
          Animated.timing(titleProgress, {
            toValue: 1,
            duration: plan.titleDur,
            easing: AGENCY_EASE,
            useNativeDriver: true,
          }),
        ]),

        // Track D: Overlapping masked LEXICAL INSTRUMENT subtitle rise
        Animated.sequence([
          Animated.delay(plan.subDelay),
          Animated.timing(subtitleProgress, {
            toValue: 1,
            duration: plan.subDur,
            easing: AGENCY_EASE,
            useNativeDriver: true,
          }),
        ]),

        // Track E: Live optical micro-breath so frame never stalls flat
        Animated.sequence([
          Animated.delay(plan.breathStart),
          Animated.timing(breathProgress, {
            toValue: 1,
            duration: plan.breathDur,
            easing: motionCurves.easeInOut,
            useNativeDriver: true,
          }),
        ]),

        // Track F: Depth curtain exit handoff
        Animated.sequence([
          Animated.delay(plan.exitDelay),
          Animated.parallel([
            Animated.timing(veilOpacity, {
              toValue: 0,
              duration: plan.exitDur,
              easing: motionCurves.easeOut,
              useNativeDriver: true,
            }),
            Animated.timing(veilTranslateY, {
              toValue: -24,
              duration: plan.exitDur,
              easing: AGENCY_EASE,
              useNativeDriver: true,
            }),
            Animated.timing(veilScale, {
              toValue: 1.03,
              duration: plan.exitDur,
              easing: AGENCY_EASE,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ]);

      animRef.current = composite;
      composite.start(({ finished }) => {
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
    ruleProgress,
    titleProgress,
    subtitleProgress,
    breathProgress,
    veilOpacity,
    veilTranslateY,
    veilScale,
    onComplete,
  ]);

  if (!visible) {
    return null;
  }

  const baseScale = wingProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.76, 1],
  });
  const breathScale = breathProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.02],
  });
  const emblemTranslateY = wingProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });
  const titleTranslateY = titleProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0],
  });
  const subtitleTranslateY = subtitleProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0],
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
          transform: [{ translateY: veilTranslateY }, { scale: veilScale }],
        },
      ]}
    >
      <Animated.View
        style={[
          styles.lockup,
          { transform: [{ scale: breathScale }] },
        ]}
      >
        <Animated.View style={{ opacity: emblemOpacity }}>
          <GarudaWingEmblem
            scale={baseScale}
            translateY={emblemTranslateY}
          />
        </Animated.View>

        <View style={styles.wordmarkBlock}>
          <Animated.View
            style={[
              styles.shirorekhaRow,
              {
                opacity: ruleProgress,
                transform: [{ scaleX: ruleProgress }],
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

          <View style={styles.textMask}>
            <Animated.Text
              style={[
                styles.wordmarkTitle,
                {
                  color: colors.onPrimary,
                  opacity: titleProgress,
                  transform: [{ translateY: titleTranslateY }],
                },
              ]}
            >
              GARUDA
            </Animated.Text>
          </View>

          <View style={styles.textMask}>
            <Animated.Text
              style={[
                styles.wordmarkSubtitle,
                {
                  color: colors.limeHighlight,
                  opacity: subtitleProgress,
                  transform: [{ translateY: subtitleTranslateY }],
                },
              ]}
            >
              LEXICAL INSTRUMENT
            </Animated.Text>
          </View>
        </View>
      </Animated.View>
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
  textMask: {
    overflow: 'hidden',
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
