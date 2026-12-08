import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { motionCurves, motionDurations, useReducedMotion } from '../theme/motion';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const GARUDA_EMBLEM = require('../../assets/garuda-emblem.png');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const GARUDA_WING_LEFT = require('../../assets/garuda-wing-left.png');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const GARUDA_CREST_CENTER = require('../../assets/garuda-crest-center.png');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const GARUDA_WING_RIGHT = require('../../assets/garuda-wing-right.png');

export const LAST_LAUNCH_DATE_KEY = '@garuda:last_launch_date:v1';

// Slow-to-fast acceleration curve: starts tucked & gentle, sweeps swiftly to full wingspan
const SLOW_TO_FAST_EASE = Easing.bezier(0.65, 0, 0.9, 0.45);
const SETTLE_EASE = Easing.bezier(0.16, 1, 0.3, 1);
const NIGHT_COBALT = '#1A2E9C';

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
 * Renders the 3-part pixel-aligned Garuda Wing + गरुड Emblem (zero crossfade ghosting)
 * or compact single-image crest for EditorialLoginGate.
 */
export function GarudaWingEmblem({
  scale = 1,
  translateY = 0,
  wingOpenProgress,
  compact = false,
}: {
  scale?: Animated.AnimatedInterpolation<number> | number;
  translateY?: Animated.AnimatedInterpolation<number> | number;
  wingOpenProgress?: Animated.Value;
  compact?: boolean;
}) {
  if (compact || !wingOpenProgress) {
    return (
      <Animated.View
        style={[
          styles.emblemWrap,
          compact ? styles.emblemWrapCompact : styles.emblemWrapFull,
          { transform: [{ scale }, { translateY }] },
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

  const leftWingRotate = wingOpenProgress.interpolate({
    inputRange: [0, 0.85, 1],
    outputRange: ['-40deg', '-5deg', '0deg'],
  });
  const rightWingRotate = wingOpenProgress.interpolate({
    inputRange: [0, 0.85, 1],
    outputRange: ['40deg', '5deg', '0deg'],
  });
  const wingSpreadX = wingOpenProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 1],
  });
  const leftTranslateX = wingOpenProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0],
  });
  const rightTranslateX = wingOpenProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-16, 0],
  });

  return (
    <Animated.View
      style={[
        styles.emblemWrap,
        styles.emblemWrapFull,
        { transform: [{ scale }, { translateY }] },
      ]}
    >
      <Animated.Image
        source={GARUDA_WING_LEFT}
        resizeMode="contain"
        accessibilityElementsHidden
        style={[
          styles.emblemImageFull,
          styles.sliceLayer,
          {
            transform: [
              { translateX: leftTranslateX },
              { rotate: leftWingRotate },
              { scaleX: wingSpreadX },
            ],
          },
        ]}
      />

      <Animated.Image
        source={GARUDA_WING_RIGHT}
        resizeMode="contain"
        accessibilityElementsHidden
        style={[
          styles.emblemImageFull,
          styles.sliceLayer,
          {
            transform: [
              { translateX: rightTranslateX },
              { rotate: rightWingRotate },
              { scaleX: wingSpreadX },
            ],
          },
        ]}
      />

      <Image
        source={GARUDA_CREST_CENTER}
        accessibilityLabel="Garuda emblem"
        resizeMode="contain"
        style={[styles.emblemImageFull, styles.sliceLayer]}
      />
    </Animated.View>
  );
}

export interface LaunchSignatureProps {
  onComplete?: () => void;
}

/**
 * "The Opening Signature" — Exact 4.0-second cold-launch eagle wing sequence:
 * - 0ms – 2500ms (2.5s): Slow-to-fast 3-slice wing opening + Shirorekha & wordmark settle
 * - 2500ms – 3500ms (1.0s): Crisp full-wingspan hold for 1 full second
 * - 3500ms – 4000ms (0.5s): Depth curtain transition to Editorial Login / Search Home
 * - Supports tap-to-skip, night-safe Dark Cobalt backdrop, and Reduced Motion.
 */
export function LaunchSignature({ onComplete }: LaunchSignatureProps) {
  const { colors, isDark } = useTheme();
  const reducedMotion = useReducedMotion();

  const [visible, setVisible] = useState(() => !hasPlayedColdLaunch);
  const [isExiting, setIsExiting] = useState(false);
  const mountedRef = useRef(true);
  const skippingRef = useRef(false);
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  const wingProgress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const ruleProgress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const wordmarkProgress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const veilOpacity = useRef(new Animated.Value(1)).current;
  const veilTranslateY = useRef(new Animated.Value(0)).current;
  const veilScale = useRef(new Animated.Value(1)).current;

  const handleSkip = useCallback(() => {
    if (skippingRef.current || !visible) return;
    skippingRef.current = true;
    setIsExiting(true);
    animRef.current?.stop();

    const quickExit = Animated.parallel([
      Animated.timing(veilOpacity, {
        toValue: 0,
        duration: 280,
        easing: motionCurves.easeOut,
        useNativeDriver: true,
      }),
      Animated.timing(veilTranslateY, {
        toValue: -20,
        duration: 280,
        easing: SETTLE_EASE,
        useNativeDriver: true,
      }),
    ]);

    animRef.current = quickExit;
    quickExit.start(({ finished }) => {
      if (!mountedRef.current) return;
      if (finished) {
        setVisible(false);
        onComplete?.();
      }
    });
  }, [visible, veilOpacity, veilTranslateY, onComplete]);

  useEffect(() => {
    mountedRef.current = true;
    if (!visible) {
      return () => {
        mountedRef.current = false;
      };
    }

    hasPlayedColdLaunch = true;

    const sequence = reducedMotion
      ? Animated.timing(veilOpacity, {
          toValue: 0,
          duration: motionDurations.fast,
          easing: motionCurves.easeOut,
          useNativeDriver: true,
        })
      : Animated.sequence([
          // Beat 1 (0ms – 2500ms): Slow-to-fast 3-slice wing opening + Shirorekha & lockup
          Animated.parallel([
            Animated.timing(wingProgress, {
              toValue: 1,
              duration: 2100,
              easing: SLOW_TO_FAST_EASE,
              useNativeDriver: true,
            }),
            Animated.sequence([
              Animated.delay(1700),
              Animated.timing(ruleProgress, {
                toValue: 1,
                duration: 450,
                easing: SETTLE_EASE,
                useNativeDriver: true,
              }),
            ]),
            Animated.sequence([
              Animated.delay(1950),
              Animated.timing(wordmarkProgress, {
                toValue: 1,
                duration: 550,
                easing: SETTLE_EASE,
                useNativeDriver: true,
              }),
            ]),
          ]),

          // Beat 2 (2500ms – 3500ms): Stop cleanly for 1.0 full second
          Animated.delay(1000),

          // Beat 3 (3500ms – 4000ms): Transition smoothly to Login / Home
          Animated.parallel([
            Animated.timing(veilOpacity, {
              toValue: 0,
              duration: 500,
              easing: motionCurves.easeOut,
              useNativeDriver: true,
            }),
            Animated.timing(veilTranslateY, {
              toValue: -24,
              duration: 500,
              easing: SETTLE_EASE,
              useNativeDriver: true,
            }),
            Animated.timing(veilScale, {
              toValue: 1.03,
              duration: 500,
              easing: SETTLE_EASE,
              useNativeDriver: true,
            }),
          ]),
        ]);

    animRef.current = sequence;
    sequence.start(({ finished }) => {
      if (!mountedRef.current || skippingRef.current) return;
      if (finished) {
        setIsExiting(true);
        setVisible(false);
        onComplete?.();
      }
    });

    return () => {
      mountedRef.current = false;
      animRef.current?.stop();
    };
  }, [
    visible,
    reducedMotion,
    wingProgress,
    ruleProgress,
    wordmarkProgress,
    veilOpacity,
    veilTranslateY,
    veilScale,
    onComplete,
  ]);

  if (!visible) {
    return null;
  }

  const emblemScale = wingProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.68, 1],
  });
  const emblemTranslateY = wingProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });
  const wordmarkTranslateY = wordmarkProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });

  const backdropColor = isDark ? NIGHT_COBALT : colors.primaryCobalt;

  return (
    <Animated.View
      testID="launch-signature-overlay"
      pointerEvents={isExiting ? 'none' : 'auto'}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.overlay,
        {
          backgroundColor: backdropColor,
          opacity: veilOpacity,
          transform: [{ translateY: veilTranslateY }, { scale: veilScale }],
        },
      ]}
    >
      <Pressable
        onPress={handleSkip}
        accessibilityRole="button"
        accessibilityLabel="Skip launch animation"
        style={styles.skipTouchable}
      >
        <View style={styles.lockup}>
          <GarudaWingEmblem
            scale={emblemScale}
            translateY={emblemTranslateY}
            wingOpenProgress={wingProgress}
          />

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
                    opacity: wordmarkProgress,
                    transform: [{ translateY: wordmarkTranslateY }],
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
                    opacity: wordmarkProgress,
                    transform: [{ translateY: wordmarkTranslateY }],
                  },
                ]}
              >
                LEXICAL INSTRUMENT
              </Animated.Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
  },
  skipTouchable: {
    flex: 1,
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
    width: 224,
    height: 144,
    marginBottom: 14,
  },
  emblemWrapCompact: {
    width: 120,
    height: 76,
    marginBottom: 4,
  },
  emblemImageFull: {
    width: 224,
    height: 144,
  },
  emblemImageCompact: {
    width: 120,
    height: 76,
  },
  sliceLayer: {
    ...StyleSheet.absoluteFillObject,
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
