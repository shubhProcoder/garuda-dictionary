import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { motionCurves, motionDurations, useReducedMotion } from '../theme/motion';
import { devanagariLineHeight } from '../theme/tokens';

let hasPlayedColdLaunch = false;

export function resetLaunchSignatureForTesting(): void {
  hasPlayedColdLaunch = false;
}

export function hasLaunchSignaturePlayed(): boolean {
  return hasPlayedColdLaunch;
}

export const GARUDA_CRIMSON = '#D32F2F';

/**
 * Pure React Native geometric Garuda Wing Emblem (#D32F2F Crimson).
 * Supports tucked-to-unfurled symmetric wing rotation without native SVG deps.
 */
export function GarudaWingEmblem({
  leftRotate = '0deg',
  rightRotate = '0deg',
  scale = 1,
  compact = false,
}: {
  leftRotate?: Animated.AnimatedInterpolation<string> | string;
  rightRotate?: Animated.AnimatedInterpolation<string> | string;
  scale?: Animated.AnimatedInterpolation<number> | number;
  compact?: boolean;
}) {
  const emblemWidth = compact ? 112 : 200;
  const emblemHeight = compact ? 44 : 84;
  const wingWidth = compact ? 44 : 80;
  const wingHeight = compact ? 22 : 42;

  return (
    <Animated.View
      style={[
        styles.emblemContainer,
        {
          width: emblemWidth,
          height: emblemHeight,
          transform: [{ scale }],
        },
      ]}
    >
      {/* Left Wing */}
      <Animated.View
        style={[
          styles.wingGroup,
          styles.leftWing,
          {
            width: wingWidth,
            height: wingHeight,
            transform: [{ rotate: leftRotate }],
          },
        ]}
      >
        <View style={[styles.featherPrimary, compact && styles.featherPrimaryCompact]} />
        <View style={[styles.featherSecondary, compact && styles.featherSecondaryCompact]} />
        <View style={[styles.featherTertiary, compact && styles.featherTertiaryCompact]} />
      </Animated.View>

      {/* Center Garuda Crest */}
      <View style={[styles.crestCore, compact && styles.crestCoreCompact]}>
        <View style={[styles.crestDiamond, compact && styles.crestDiamondCompact]} />
        <View style={[styles.crestBase, compact && styles.crestBaseCompact]} />
      </View>

      {/* Right Wing */}
      <Animated.View
        style={[
          styles.wingGroup,
          styles.rightWing,
          {
            width: wingWidth,
            height: wingHeight,
            transform: [{ rotate: rightRotate }],
          },
        ]}
      >
        <View style={[styles.featherPrimary, styles.featherMirror, compact && styles.featherPrimaryCompact]} />
        <View style={[styles.featherSecondary, styles.featherMirror, compact && styles.featherSecondaryCompact]} />
        <View style={[styles.featherTertiary, styles.featherMirror, compact && styles.featherTertiaryCompact]} />
      </Animated.View>
    </Animated.View>
  );
}

export interface LaunchSignatureProps {
  onComplete?: () => void;
}

/**
 * "The Opening Signature" — 320ms Wing Unfurl -> 80ms Dissolve.
 * Phase 01 (0–100ms): Native Seed (tucked wings, scale 0.7, #2B4AE8 Cobalt)
 * Phase 02 (100–220ms): Kinetic Wing Unfurl (CubicBezier(0.22, 1, 0.36, 1), -35/35deg -> 0deg, scale 0.7 -> 1.0)
 * Phase 03 (220–320ms): Shirorekha & Lockup Settle (गरुड + GARUDA / LEXICAL INSTRUMENT)
 * Phase 04 (320–400ms): 80ms dissolve revealing Editorial Login / Search Home
 */
export function LaunchSignature({ onComplete }: LaunchSignatureProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();

  const [visible, setVisible] = useState(() => !hasPlayedColdLaunch);
  const mountedRef = useRef(true);
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  const wingProgress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const lockupProgress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const veilOpacity = useRef(new Animated.Value(1)).current;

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
          // Phase 01: Native Seed (0ms - 100ms)
          Animated.delay(100),
          // Phase 02: Wing Unfurl (100ms - 220ms)
          Animated.timing(wingProgress, {
            toValue: 1,
            duration: 120,
            easing: Easing.bezier(0.22, 1, 0.36, 1),
            useNativeDriver: true,
          }),
          // Phase 03: Shirorekha & Lockup Settle (220ms - 320ms)
          Animated.timing(lockupProgress, {
            toValue: 1,
            duration: 100,
            easing: motionCurves.decelerate,
            useNativeDriver: true,
          }),
          // Phase 04: Dissolve Handoff (320ms - 400ms)
          Animated.timing(veilOpacity, {
            toValue: 0,
            duration: 80,
            easing: motionCurves.easeOut,
            useNativeDriver: true,
          }),
        ]);

    animRef.current = sequence;
    sequence.start(({ finished }) => {
      if (!mountedRef.current) return;
      if (finished) {
        setVisible(false);
        onComplete?.();
      }
    });

    return () => {
      mountedRef.current = false;
      animRef.current?.stop();
    };
  }, [visible, reducedMotion, wingProgress, lockupProgress, veilOpacity, onComplete]);

  if (!visible) {
    return null;
  }

  const emblemScale = wingProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.72, 1],
  });
  const leftWingRotate = wingProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['-35deg', '0deg'],
  });
  const rightWingRotate = wingProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['35deg', '0deg'],
  });
  const lockupTranslateY = lockupProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 0],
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
        },
      ]}
    >
      <View style={styles.lockup}>
        <GarudaWingEmblem
          leftRotate={leftWingRotate}
          rightRotate={rightWingRotate}
          scale={emblemScale}
        />

        <Animated.View
          style={[
            styles.wordmarkBlock,
            {
              opacity: lockupProgress,
              transform: [{ translateY: lockupTranslateY }],
            },
          ]}
        >
          <Text
            style={[
              styles.devanagariWordmark,
              {
                color: colors.onPrimary,
                lineHeight: devanagariLineHeight(30),
              },
            ]}
          >
            गरुड
          </Text>

          <Animated.View
            style={[
              styles.shirorekhaRow,
              {
                transform: [{ scaleX: lockupProgress }],
              },
            ]}
          >
            <View style={[styles.hairlineRule, { backgroundColor: colors.onPrimary }]} />
            <View style={[styles.limeTick, { backgroundColor: colors.limeHighlight }]} />
          </Animated.View>

          <Text style={[styles.wordmarkTitle, { color: colors.onPrimary }]}>
            GARUDA
          </Text>
          <Text style={[styles.wordmarkSubtitle, { color: colors.limeHighlight }]}>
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
    width: 240,
  },
  emblemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  wingGroup: {
    justifyContent: 'center',
    gap: 4,
  },
  leftWing: {
    alignItems: 'flex-end',
    paddingRight: 4,
  },
  rightWing: {
    alignItems: 'flex-start',
    paddingLeft: 4,
  },
  featherPrimary: {
    width: 68,
    height: 10,
    backgroundColor: GARUDA_CRIMSON,
    borderTopLeftRadius: 10,
    borderBottomRightRadius: 4,
    transform: [{ skewY: '-8deg' }],
  },
  featherPrimaryCompact: {
    width: 38,
    height: 6,
  },
  featherSecondary: {
    width: 52,
    height: 8,
    backgroundColor: GARUDA_CRIMSON,
    borderTopLeftRadius: 8,
    borderBottomRightRadius: 3,
    opacity: 0.9,
    transform: [{ skewY: '-5deg' }],
  },
  featherSecondaryCompact: {
    width: 28,
    height: 5,
  },
  featherTertiary: {
    width: 34,
    height: 6,
    backgroundColor: GARUDA_CRIMSON,
    borderTopLeftRadius: 6,
    borderBottomRightRadius: 2,
    opacity: 0.8,
  },
  featherTertiaryCompact: {
    width: 18,
    height: 4,
  },
  featherMirror: {
    borderTopLeftRadius: 4,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 4,
    borderBottomLeftRadius: 4,
    transform: [{ skewY: '8deg' }],
  },
  crestCore: {
    width: 24,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  crestCoreCompact: {
    width: 16,
    height: 26,
    gap: 2,
  },
  crestDiamond: {
    width: 14,
    height: 14,
    backgroundColor: GARUDA_CRIMSON,
    transform: [{ rotate: '45deg' }],
  },
  crestDiamondCompact: {
    width: 9,
    height: 9,
  },
  crestBase: {
    width: 10,
    height: 16,
    backgroundColor: GARUDA_CRIMSON,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },
  crestBaseCompact: {
    width: 6,
    height: 10,
  },
  shirorekhaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 152,
    height: 2,
    marginTop: 2,
    marginBottom: 8,
  },
  hairlineRule: {
    flex: 1,
    height: 2,
  },
  limeTick: {
    width: 8,
    height: 2,
  },
  wordmarkBlock: {
    alignItems: 'center',
    gap: 4,
  },
  devanagariWordmark: {
    fontSize: 30,
    fontWeight: '700',
    fontFamily: Platform.select({
      ios: 'Kohinoor Devanagari',
      android: 'Noto Sans Devanagari',
      default: 'sans-serif',
    }),
  },
  wordmarkTitle: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 3,
    opacity: 0.92,
  },
  wordmarkSubtitle: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 3,
  },
});
