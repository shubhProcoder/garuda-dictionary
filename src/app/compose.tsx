import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import {
  INTENT_TEMPLATES,
  IntentId,
  REGION_OPTIONS,
  RegionOption,
  TONE_OPTIONS,
  ToneOption,
  formatAndAdaptDraft,
} from '../engine/registerAdapter';
import { motionCurves, motionDurations, useReducedMotion } from '../theme/motion';
import {
  ThemeColors,
  borderRadius,
  devanagariLineHeight,
  spacing,
  touchTargets,
  typography,
} from '../theme/tokens';

export default function ComposeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ seed?: string }>();
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [selectedIntent, setSelectedIntent] = useState<IntentId>('greeting');
  const [draft, setDraft] = useState(() =>
    typeof params.seed === 'string' && params.seed.trim()
      ? `Please review "${params.seed.trim()}" in this context.`
      : INTENT_TEMPLATES[0].defaultDraft
  );
  const [tone, setTone] = useState<ToneOption>('formal');
  const [region, setRegion] = useState<RegionOption>('standard');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!toastMessage) return;
    if (reducedMotion) {
      toastAnim.setValue(1);
    } else {
      Animated.timing(toastAnim, {
        toValue: 1,
        duration: motionDurations.toast,
        easing: motionCurves.decelerate,
        useNativeDriver: true,
      }).start();
    }

    const timer = setTimeout(() => {
      if (reducedMotion) {
        toastAnim.setValue(0);
        setToastMessage(null);
      } else {
        Animated.timing(toastAnim, {
          toValue: 0,
          duration: motionDurations.toastExit,
          easing: motionCurves.accelerate,
          useNativeDriver: true,
        }).start(() => setToastMessage(null));
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [toastMessage, reducedMotion, toastAnim]);

  const activeTemplate = useMemo(
    () =>
      INTENT_TEMPLATES.find((t) => t.id === selectedIntent) ??
      INTENT_TEMPLATES[0],
    [selectedIntent]
  );

  const activeVariant = activeTemplate.variants[region];

  const adapted = useMemo(
    () => formatAndAdaptDraft(draft, tone, region),
    [draft, tone, region]
  );

  const hasCustomDraft = draft.trim().length > 0;
  const outputMessage = hasCustomDraft ? adapted.formattedText : activeVariant.text;

  const handleSelectIntent = (intentId: IntentId) => {
    setSelectedIntent(intentId);
    const found = INTENT_TEMPLATES.find((t) => t.id === intentId);
    if (found) {
      setDraft(found.defaultDraft);
    }
  };

  const handleApplySwap = (trigger: string, recommended: string) => {
    const cleanReplacement = recommended.split(' (')[0];
    const escaped = trigger.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const updated = draft.replace(new RegExp(escaped, 'gi'), cleanReplacement);
    setDraft(updated);
    setToastMessage('Updated phrasing in draft');
  };

  const handleCopyOutput = async () => {
    const fullText = activeVariant.devanagari
      ? `${outputMessage}\n\n${activeVariant.devanagari}\n(${activeVariant.romanized})`
      : outputMessage;
    try {
      await Clipboard.setStringAsync(fullText);
      setToastMessage('Adapted message copied');
    } catch {
      setToastMessage('Copy failed');
    }
  };

  const handleShareOutput = async () => {
    try {
      await Share.share({
        title: 'Garuda Adapted Message',
        message: `${outputMessage}\n\n${activeVariant.devanagari}`,
      });
    } catch {
      // ignore share cancel
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      {/* Unified Editorial Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressedDetent,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.backButtonText}>← BACK</Text>
        </Pressable>

        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>FORMAT & ADAPT</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.kicker}>REGISTER & REGIONAL BRIDGE</Text>
        <Text style={styles.title} accessibilityRole="header">
          Format & Adapt Message
        </Text>
        <Text style={styles.subtitle}>
          Polish rough drafts and adapt tone for regional courtesy across India.
        </Text>

        {/* 1. Quick Intent Starters */}
        <Text style={styles.sectionLabel}>MESSAGE INTENT</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {INTENT_TEMPLATES.map((item) => {
            const active = selectedIntent === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => handleSelectIntent(item.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.pillChip,
                  active && styles.pillChipSelected,
                  pressed && styles.pressedDetent,
                ]}
              >
                <Text
                  style={[
                    styles.pillChipText,
                    active && styles.pillChipTextSelected,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* 2. Rough Draft Input */}
        <View style={styles.draftHeader}>
          <Text style={styles.sectionLabel}>YOUR DRAFT</Text>
          {draft.length > 0 && (
            <Pressable
              onPress={() => setDraft('')}
              accessibilityRole="button"
              accessibilityLabel="Clear draft"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.clearLink}>Clear</Text>
            </Pressable>
          )}
        </View>
        <TextInput
          style={styles.draftInput}
          value={draft}
          onChangeText={setDraft}
          multiline
          placeholder="Paste or type a rough message (e.g. pls send fast)..."
          placeholderTextColor={colors.muted}
          accessibilityLabel="Draft message input"
          textAlignVertical="top"
        />

        {/* 3. Tone Selector */}
        <Text style={styles.sectionLabel}>TONE</Text>
        <View style={styles.segmentedRow}>
          {TONE_OPTIONS.map((opt) => {
            const active = tone === opt.id;
            return (
              <Pressable
                key={opt.id}
                onPress={() => setTone(opt.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.segmentButton,
                  active && styles.segmentButtonSelected,
                  pressed && styles.pressedDetent,
                ]}
              >
                <Text
                  style={[
                    styles.segmentLabel,
                    active && styles.segmentLabelSelected,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* 4. Target Region Selector */}
        <Text style={styles.sectionLabel}>TARGET REGION</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {REGION_OPTIONS.map((reg) => {
            const active = region === reg.id;
            return (
              <Pressable
                key={reg.id}
                onPress={() => setRegion(reg.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.pillChip,
                  active && styles.pillChipSelected,
                  pressed && styles.pressedDetent,
                ]}
              >
                <Text
                  style={[
                    styles.pillChipText,
                    active && styles.pillChipTextSelected,
                  ]}
                >
                  {reg.shortLabel}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* 5. Formatted Output Specimen */}
        <View style={styles.outputCard}>
          <View style={styles.outputMetaRow}>
            <Text style={styles.outputKicker}>
              {adapted.regionMeta.label.toUpperCase()} · {adapted.toneLabel.toUpperCase()}
            </Text>
          </View>

          <Text style={styles.outputText} selectable>
            {outputMessage}
          </Text>

          <View style={styles.devanagariBlock}>
            <Text
              style={[
                styles.devanagariLine,
                { lineHeight: devanagariLineHeight(19) },
              ]}
            >
              {activeVariant.devanagari}
            </Text>
            <Text style={styles.romanizedLine}>{activeVariant.romanized}</Text>
          </View>

          <Text style={styles.culturalNote}>{activeVariant.note}</Text>

          <View style={styles.outputActions}>
            <Pressable
              onPress={handleCopyOutput}
              accessibilityRole="button"
              accessibilityLabel="Copy adapted message"
              style={({ pressed }) => [
                styles.actionButton,
                pressed && styles.pressedDetent,
              ]}
            >
              <MaterialIcons
                name="content-copy"
                size={15}
                color={colors.primaryText}
              />
              <Text style={styles.actionButtonText}>Copy message</Text>
            </Pressable>

            <Pressable
              onPress={handleShareOutput}
              accessibilityRole="button"
              accessibilityLabel="Share adapted message"
              style={({ pressed }) => [
                styles.actionButton,
                pressed && styles.pressedDetent,
              ]}
            >
              <MaterialIcons
                name="share"
                size={15}
                color={colors.primaryText}
              />
              <Text style={styles.actionButtonText}>Share</Text>
            </Pressable>
          </View>
        </View>

        {/* 6. Word Choice Guide (Use vs Avoid) */}
        <Text style={styles.sectionLabel}>WORD CHOICE · USE ✓ / AVOID ✗</Text>

        {/* Intent Regional Register Pair */}
        <View style={styles.choiceCard}>
          <View style={styles.choiceRow}>
            <MaterialIcons
              name="check-circle"
              size={16}
              color={colors.semanticEmerald}
            />
            <Text style={styles.choiceUseText}>Use: {activeVariant.useWord}</Text>
          </View>
          <View style={styles.choiceRow}>
            <MaterialIcons
              name="cancel"
              size={16}
              color={colors.warningAmber}
            />
            <Text style={styles.choiceAvoidText}>
              Avoid: {activeVariant.avoidWord}
            </Text>
          </View>
          <Text style={styles.choiceReason}>{adapted.regionMeta.culturalNote}</Text>
        </View>

        {/* Detected Draft Trigger Swaps */}
        {adapted.matches.map((match) => (
          <View key={match.ruleId} style={styles.choiceCard}>
            <View style={styles.swapHeaderRow}>
              <Text style={styles.detectedTag}>
                DETECTED: &ldquo;{match.trigger}&rdquo;
              </Text>
              <Pressable
                onPress={() => handleApplySwap(match.trigger, match.useWord)}
                accessibilityRole="button"
                accessibilityLabel={`Replace ${match.trigger} in draft`}
                style={({ pressed }) => [
                  styles.applyButton,
                  pressed && styles.pressedDetent,
                ]}
              >
                <Text style={styles.applyButtonText}>Apply</Text>
              </Pressable>
            </View>
            <View style={styles.choiceRow}>
              <MaterialIcons
                name="check-circle"
                size={16}
                color={colors.semanticEmerald}
              />
              <Text style={styles.choiceUseText}>Use: {match.useWord}</Text>
            </View>
            <View style={styles.choiceRow}>
              <MaterialIcons
                name="cancel"
                size={16}
                color={colors.warningAmber}
              />
              <Text style={styles.choiceAvoidText}>Avoid: {match.avoidWord}</Text>
            </View>
            <Text style={styles.choiceReason}>{match.reason}</Text>
          </View>
        ))}
      </ScrollView>

      {toastMessage && (
        <Animated.View
          style={[
            styles.toastContainer,
            {
              opacity: toastAnim,
              transform: [
                {
                  translateY: toastAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [12, 0],
                  }),
                },
                {
                  scale: toastAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.94, 1],
                  }),
                },
              ],
            },
          ]}
          accessibilityLiveRegion="polite"
        >
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.canvasPaper,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.line,
    },
    backButton: {
      minHeight: touchTargets.min,
      justifyContent: 'center',
      paddingRight: spacing.md,
    },
    backButtonText: {
      color: colors.primaryCobalt,
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1,
    },
    headerBadge: {
      backgroundColor: colors.cobaltSurface,
      paddingHorizontal: spacing.sm + 2,
      paddingVertical: 4,
      borderRadius: borderRadius.xs,
    },
    headerBadgeText: {
      color: colors.primaryCobalt,
      fontSize: typography.fontSize.badge - 1,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.huge,
    },
    kicker: {
      fontSize: typography.fontSize.badge,
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1.2,
      marginBottom: 4,
    },
    title: {
      fontSize: typography.fontSize.display - 6,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
      marginBottom: 4,
    },
    subtitle: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
      lineHeight: 18,
      marginBottom: spacing.lg,
    },
    sectionLabel: {
      fontSize: typography.fontSize.badge - 1,
      color: colors.muted,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1,
      marginBottom: spacing.xs,
      marginTop: spacing.sm,
    },
    chipRow: {
      flexDirection: 'row',
      gap: spacing.xs + 2,
      paddingBottom: spacing.sm,
    },
    pillChip: {
      minHeight: 42,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs + 2,
      borderRadius: borderRadius.pill,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.elevatedSurface,
      justifyContent: 'center',
      alignItems: 'center',
    },
    pillChipSelected: {
      borderColor: colors.primaryCobalt,
      backgroundColor: colors.cobaltSurface,
    },
    pillChipText: {
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.semibold,
      color: colors.muted,
    },
    pillChipTextSelected: {
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.bold,
    },
    draftHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    clearLink: {
      fontSize: typography.fontSize.caption,
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.semibold,
    },
    draftInput: {
      minHeight: 88,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.sm,
      backgroundColor: colors.elevatedSurface,
      padding: spacing.md,
      fontSize: typography.fontSize.body,
      color: colors.primaryText,
      marginBottom: spacing.md,
    },
    segmentedRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginBottom: spacing.md,
    },
    segmentButton: {
      flex: 1,
      minHeight: 44,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.sm,
      backgroundColor: colors.paperDeep,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segmentButtonSelected: {
      borderColor: colors.primaryCobalt,
      backgroundColor: colors.cobaltSurface,
    },
    segmentLabel: {
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.semibold,
      color: colors.primaryText,
    },
    segmentLabelSelected: {
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.bold,
    },
    outputCard: {
      marginTop: spacing.md,
      marginBottom: spacing.lg,
      backgroundColor: colors.elevatedSurface,
      borderWidth: 1,
      borderColor: colors.line,
      borderLeftWidth: 3,
      borderLeftColor: colors.limeHighlight,
      borderRadius: borderRadius.md,
      padding: spacing.lg,
      gap: spacing.sm,
    },
    outputMetaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    outputKicker: {
      fontSize: typography.fontSize.badge - 1,
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1,
    },
    outputText: {
      fontSize: typography.fontSize.bodyLarge,
      lineHeight: 24,
      color: colors.primaryText,
      fontWeight: typography.fontWeight.medium,
    },
    devanagariBlock: {
      paddingTop: spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.line,
      gap: 2,
    },
    devanagariLine: {
      fontSize: 19,
      fontWeight: typography.fontWeight.semibold,
      color: colors.primaryText,
    },
    romanizedLine: {
      fontSize: typography.fontSize.caption,
      color: colors.phoneticViolet,
      fontFamily: 'monospace',
    },
    culturalNote: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
      lineHeight: 18,
      fontStyle: 'italic',
    },
    outputActions: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginTop: spacing.xs,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 44,
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.sm,
      backgroundColor: colors.paperDeep,
    },
    actionButtonText: {
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.semibold,
      color: colors.primaryText,
    },
    choiceCard: {
      backgroundColor: colors.elevatedSurface,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.sm,
      padding: spacing.md,
      marginBottom: spacing.sm,
      gap: 6,
    },
    swapHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 2,
    },
    detectedTag: {
      fontSize: typography.fontSize.badge - 1,
      fontWeight: typography.fontWeight.bold,
      color: colors.warningAmber,
      letterSpacing: 0.8,
    },
    applyButton: {
      backgroundColor: colors.primaryCobalt,
      paddingHorizontal: spacing.md,
      paddingVertical: 6,
      borderRadius: borderRadius.xs,
      minHeight: 32,
      justifyContent: 'center',
    },
    applyButtonText: {
      color: colors.onPrimary,
      fontSize: typography.fontSize.badge,
      fontWeight: typography.fontWeight.bold,
    },
    choiceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    choiceUseText: {
      flex: 1,
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.semibold,
      color: colors.primaryText,
    },
    choiceAvoidText: {
      flex: 1,
      fontSize: typography.fontSize.caption,
      color: colors.muted,
    },
    choiceReason: {
      fontSize: typography.fontSize.caption - 1,
      color: colors.muted,
      lineHeight: 16,
      marginTop: 2,
    },
    pressedDetent: {
      opacity: 0.85,
      transform: [{ scale: 0.975 }],
    },
    toastContainer: {
      position: 'absolute',
      bottom: spacing.xxl,
      alignSelf: 'center',
      backgroundColor: colors.primaryText,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm + 2,
      borderRadius: borderRadius.pill,
      borderWidth: 1,
      borderColor: colors.line,
    },
    toastText: {
      color: colors.elevatedSurface,
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.semibold,
    },
  });
