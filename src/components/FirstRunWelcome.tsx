import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { motionCurves, motionDurations, useReducedMotion } from '../theme/motion';
import {
  borderRadius,
  devanagariLineHeight,
  spacing,
  touchTargets,
  typography,
} from '../theme/tokens';

export interface FirstRunWelcomeProps {
  visible: boolean;
  onStartExploring: () => void;
  onSkip: () => void;
}

export function FirstRunWelcome({
  visible,
  onStartExploring,
  onSkip,
}: FirstRunWelcomeProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const dismissedRef = useRef(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    if (!visible) {
      dismissedRef.current = false;
      return;
    }

    if (reducedMotion) {
      fadeAnim.setValue(1);
      slideAnim.setValue(0);
      return;
    }

    fadeAnim.setValue(0);
    slideAnim.setValue(12);
    const anim = Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: motionDurations.modal,
        easing: motionCurves.easeOut,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: motionDurations.modal,
        easing: motionCurves.easeOut,
        useNativeDriver: true,
      }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [visible, reducedMotion, fadeAnim, slideAnim]);

  if (!visible) {
    return null;
  }

  const handleStart = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    onStartExploring();
  };

  const handleSkip = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    onSkip();
  };

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={handleSkip}
    >
      <SafeAreaView style={styles.safeArea}>
        <Animated.View
          style={[
            styles.container,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Editorial Brand Header */}
            <View style={styles.brandRow}>
              <View style={styles.brandMark}>
                <Text style={styles.brandGlyph}>ग</Text>
              </View>
              <View style={styles.brandTextWrap}>
                <Text style={styles.brandEyebrow}>GARUDA</Text>
                <Text style={styles.brandSub}>LEXICAL INSTRUMENT</Text>
              </View>
            </View>

            <View style={styles.shirorekhaRule}>
              <View style={styles.limeTick} />
              <View style={styles.hairline} />
            </View>

            {/* Headline */}
            <Text style={styles.headline}>Welcome to Garuda</Text>
            <Text style={styles.subheadline}>
              One dictionary. Three ways to search.
            </Text>
            <Text style={styles.bodyCopy}>
              Find Hindi words using Devanagari, Romanized Hindi or English meanings.
            </Text>

            {/* Ink & Specimen Ledger (3 Search Modes) */}
            <View style={styles.ledgerContainer}>
              <View style={styles.ledgerRow}>
                <View style={[styles.modeBadge, styles.modeBadgeCobalt]}>
                  <Text style={styles.modeBadgeCobaltText}>हिं</Text>
                </View>
                <View style={styles.ledgerText}>
                  <Text style={styles.ledgerLabel}>DEVANAGARI SCRIPT</Text>
                  <Text style={styles.ledgerSpecimenDevanagari}>धर्म</Text>
                </View>
                <MaterialIcons
                  name="translate"
                  size={18}
                  color={colors.primaryCobalt}
                />
              </View>

              <View style={styles.rowDivider} />

              <View style={styles.ledgerRow}>
                <View style={[styles.modeBadge, styles.modeBadgeLime]}>
                  <Text style={styles.modeBadgeLimeText}>Aa</Text>
                </View>
                <View style={styles.ledgerText}>
                  <Text style={styles.ledgerLabel}>ROMANIZED SPELLING</Text>
                  <Text style={styles.ledgerSpecimenRoman}>dharma / dharam</Text>
                </View>
                <MaterialIcons
                  name="spellcheck"
                  size={18}
                  color={colors.muted}
                />
              </View>

              <View style={styles.rowDivider} />

              <View style={styles.ledgerRow}>
                <View style={[styles.modeBadge, styles.modeBadgeAmber]}>
                  <Text style={styles.modeBadgeAmberText}>EN</Text>
                </View>
                <View style={styles.ledgerText}>
                  <Text style={styles.ledgerLabel}>ENGLISH MEANING</Text>
                  <Text style={styles.ledgerSpecimenRoman}>duty</Text>
                </View>
                <MaterialIcons
                  name="menu-book"
                  size={18}
                  color={colors.muted}
                />
              </View>
            </View>

            {/* Offline Assurance */}
            <View style={styles.assuranceRow}>
              <MaterialIcons
                name="offline-pin"
                size={16}
                color={colors.primaryCobalt}
              />
              <Text style={styles.assuranceText}>
                70 curated entries · 100% offline · zero tracking
              </Text>
            </View>
          </ScrollView>

          {/* Pinned Footer Actions */}
          <View style={styles.footer}>
            <Pressable
              onPress={handleStart}
              accessibilityRole="button"
              accessibilityLabel="Start exploring Garuda Dictionary"
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.primaryButtonPressed,
              ]}
            >
              <Text style={styles.primaryButtonText}>Start Exploring →</Text>
            </Pressable>

            <Pressable
              onPress={handleSkip}
              accessibilityRole="button"
              accessibilityLabel="Skip introduction"
              style={({ pressed }) => [
                styles.skipButton,
                pressed && styles.skipButtonPressed,
              ]}
            >
              <Text style={styles.skipButtonText}>Skip introduction</Text>
            </Pressable>
          </View>
        </Animated.View>
      </SafeAreaView>
    </Modal>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>['colors']) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.canvasPaper,
    },
    container: {
      flex: 1,
      backgroundColor: colors.canvasPaper,
      justifyContent: 'space-between',
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xl,
      paddingBottom: spacing.lg,
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: spacing.md,
    },
    brandMark: {
      width: 44,
      height: 44,
      borderRadius: borderRadius.sm,
      backgroundColor: colors.primaryCobalt,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandGlyph: {
      fontSize: 24,
      fontWeight: '700',
      color: colors.onPrimary,
      lineHeight: devanagariLineHeight(24),
      fontFamily: Platform.select({
        ios: 'Kohinoor Devanagari',
        android: 'Noto Sans Devanagari',
        default: 'sans-serif',
      }),
    },
    brandTextWrap: {
      gap: 2,
    },
    brandEyebrow: {
      fontSize: 13,
      fontWeight: '800',
      letterSpacing: 3,
      color: colors.primaryText,
    },
    brandSub: {
      fontSize: 10,
      fontWeight: '600',
      letterSpacing: 1.5,
      color: colors.muted,
    },
    shirorekhaRule: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    limeTick: {
      width: 28,
      height: 3,
      backgroundColor: colors.limeHighlight,
    },
    hairline: {
      flex: 1,
      height: 1,
      backgroundColor: colors.line,
    },
    headline: {
      fontSize: 28,
      fontWeight: '800',
      letterSpacing: -0.5,
      color: colors.primaryText,
      marginBottom: 6,
    },
    subheadline: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.primaryCobalt,
      marginBottom: 8,
    },
    bodyCopy: {
      fontSize: typography.fontSize.body,
      lineHeight: 22,
      color: colors.muted,
      marginBottom: spacing.lg,
    },
    ledgerContainer: {
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.elevatedSurface,
      borderRadius: borderRadius.md,
      marginBottom: spacing.md,
      overflow: 'hidden',
    },
    ledgerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 14,
      gap: 12,
    },
    rowDivider: {
      height: 1,
      backgroundColor: colors.line,
      marginHorizontal: 14,
    },
    modeBadge: {
      width: 36,
      height: 36,
      borderRadius: borderRadius.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modeBadgeCobalt: {
      backgroundColor: colors.cobaltSurface,
    },
    modeBadgeCobaltText: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.primaryCobalt,
    },
    modeBadgeLime: {
      backgroundColor: colors.limeHighlight,
    },
    modeBadgeLimeText: {
      fontSize: 13,
      fontWeight: '800',
      color: colors.textOnLime,
    },
    modeBadgeAmber: {
      backgroundColor: colors.amberSurface,
    },
    modeBadgeAmberText: {
      fontSize: 12,
      fontWeight: '800',
      color: colors.primaryText,
    },
    ledgerText: {
      flex: 1,
      gap: 2,
    },
    ledgerLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 1,
      color: colors.muted,
    },
    ledgerSpecimenDevanagari: {
      fontSize: 22,
      fontWeight: '700',
      color: colors.primaryText,
      lineHeight: devanagariLineHeight(22),
      fontFamily: Platform.select({
        ios: 'Kohinoor Devanagari',
        android: 'Noto Sans Devanagari',
        default: 'sans-serif',
      }),
    },
    ledgerSpecimenRoman: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.primaryText,
    },
    assuranceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 4,
    },
    assuranceText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.muted,
    },
    footer: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
      paddingBottom: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.line,
      backgroundColor: colors.canvasPaper,
      gap: 8,
    },
    primaryButton: {
      minHeight: touchTargets.min,
      backgroundColor: colors.primaryCobalt,
      borderRadius: borderRadius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      paddingHorizontal: 20,
    },
    primaryButtonPressed: {
      opacity: 0.88,
    },
    primaryButtonText: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.onPrimary,
      letterSpacing: 0.3,
    },
    skipButton: {
      minHeight: touchTargets.min,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: borderRadius.sm,
    },
    skipButtonPressed: {
      backgroundColor: colors.pressedSurface,
    },
    skipButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.muted,
    },
  });
