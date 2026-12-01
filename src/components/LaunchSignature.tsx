import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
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

export interface LaunchSignatureProps {
  onComplete?: () => void;
}

/**
 * "The Opening Signature" — Cold-launch branded opening veil.
 * Bridges the native #2B4AE8 Cobalt splash into the Ink & Specimen Folio canvas
 * using pure React Native Animated (useNativeDriver: true).
 *
 * Plays once per JS process cold start, never blocks touch input,
 * and respects OS reduced-motion preferences.
 */
export function LaunchSignature({ onComplete }: LaunchSignatureProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();

  const [visible, setVisible] = useState(() => !hasPlayedColdLaunch);
  const mountedRef = useRef(true);
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  const veilOpacity = useRef(new Animated.Value(1)).current;
  const veilTranslateY = useRef(new Animated.Value(0)).current;
  const ruleScaleX = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const wordmarkOpacity = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const wordmarkTranslateY = useRef(new Animated.Value(reducedMotion ? 0 : 8)).current;
  const lockupScale = useRef(new Animated.Value(1)).current;
  const lockupOpacity = useRef(new Animated.Value(1)).current;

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
          Animated.parallel([
            Animated.timing(ruleScaleX, {
              toValue: 1,
              duration: 160,
              easing: motionCurves.decelerate,
              useNativeDriver: true,
            }),
            Animated.timing(wordmarkOpacity, {
              toValue: 1,
              duration: 160,
              easing: motionCurves.decelerate,
              useNativeDriver: true,
            }),
            Animated.timing(wordmarkTranslateY, {
              toValue: 0,
              duration: 160,
              easing: motionCurves.decelerate,
              useNativeDriver: true,
            }),
          ]),
          Animated.delay(80),
          Animated.parallel([
            Animated.timing(veilOpacity, {
              toValue: 0,
              duration: motionDurations.screen,
              easing: motionCurves.easeOut,
              useNativeDriver: true,
            }),
            Animated.timing(veilTranslateY, {
              toValue: -24,
              duration: motionDurations.screen,
              easing: motionCurves.easeOut,
              useNativeDriver: true,
            }),
            Animated.timing(lockupScale, {
              toValue: 0.96,
              duration: motionDurations.screen,
              easing: motionCurves.easeOut,
              useNativeDriver: true,
            }),
            Animated.timing(lockupOpacity, {
              toValue: 0,
              duration: motionDurations.screen,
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

    return () => {
      mountedRef.current = false;
      animRef.current?.stop();
    };
  }, [
    visible,
    reducedMotion,
    veilOpacity,
    veilTranslateY,
    ruleScaleX,
    wordmarkOpacity,
    wordmarkTranslateY,
    lockupScale,
    lockupOpacity,
    onComplete,
  ]);

  if (!visible) {
    return null;
  }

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
      <Animated.View
        style={[
          styles.lockup,
          {
            opacity: lockupOpacity,
            transform: [{ scale: lockupScale }],
          },
        ]}
      >
        <View style={styles.specimenWrap}>
          <Text
            style={[
              styles.specimenGlyph,
              {
                color: colors.onPrimary,
                lineHeight: devanagariLineHeight(72),
              },
            ]}
          >
            ग
          </Text>
        </View>

        <Animated.View
          style={[
            styles.shirorekhaRow,
            {
              transform: [{ scaleX: ruleScaleX }],
            },
          ]}
        >
          <View style={[styles.limeTick, { backgroundColor: colors.limeHighlight }]} />
          <View style={styles.hairlineRule} />
        </Animated.View>

        <Animated.View
          style={[
            styles.wordmarkBlock,
            {
              opacity: wordmarkOpacity,
              transform: [{ translateY: wordmarkTranslateY }],
            },
          ]}
        >
          <Text style={[styles.wordmarkTitle, { color: colors.onPrimary }]}>
            GARUDA
          </Text>
          <Text style={styles.wordmarkSubtitle}>LEXICAL INSTRUMENT</Text>
        </Animated.View>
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
    width: 220,
  },
  specimenWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  specimenGlyph: {
    fontSize: 72,
    fontWeight: '700',
    fontFamily: Platform.select({
      ios: 'Kohinoor Devanagari',
      android: 'Noto Sans Devanagari',
      default: 'sans-serif',
    }),
  },
  shirorekhaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 164,
    height: 3,
    marginBottom: 14,
  },
  limeTick: {
    width: 32,
    height: 3,
  },
  hairlineRule: {
    flex: 1,
    height: 1.5,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  wordmarkBlock: {
    alignItems: 'center',
    gap: 4,
  },
  wordmarkTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 5,
  },
  wordmarkSubtitle: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 2.5,
    color: 'rgba(255, 255, 255, 0.72)',
  },
});
