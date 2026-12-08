import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { motionCurves, motionDurations, useReducedMotion } from '../theme/motion';
import { ThemeColors, borderRadius, devanagariLineHeight, spacing, typography } from '../theme/tokens';

export interface EmptyStateProps {
  type?: 'no_matches' | 'no_saved' | 'no_history';
  onClearSearch?: () => void;
  query?: string;
  onSelectSuggestion?: (suggestion: string) => void;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

// Verified entries in src/data/entries.json
const SUGGESTIONS = ['dharma', 'धर्म', 'shiksha', 'karma', 'bhaasha'];

export const EmptyState: React.FC<EmptyStateProps> = ({
  type = 'no_matches',
  onClearSearch,
  query,
  onSelectSuggestion,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  const { colors } = useTheme();
  const isReducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const fadeAnim = useRef(new Animated.Value(isReducedMotion ? 1 : 0)).current;

  useEffect(() => {
    if (isReducedMotion) {
      fadeAnim.setValue(1);
      return;
    }
    const anim = Animated.timing(fadeAnim, {
      toValue: 1,
      duration: motionDurations.collapse,
      easing: motionCurves.easeOut,
      useNativeDriver: true,
    });
    anim.start();
    return () => {
      anim.stop();
    };
  }, [type, query, isReducedMotion, fadeAnim]);

  const isNoMatches = type === 'no_matches';
  const isNoSaved = type === 'no_saved';
  const isNoHistory = type === 'no_history';

  const defaultKicker = isNoMatches
    ? 'NO MATCHES FOUND'
    : isNoSaved
    ? 'YOUR SAVED WORDS'
    : 'NO RECENT SEARCHES';

  const defaultTitle = isNoMatches
    ? "That word isn't here yet."
    : isNoSaved
    ? 'Your collection starts here.'
    : 'Your search history is empty.';

  const defaultDescription = isNoMatches
    ? query?.trim()
      ? `No entry matched "${query.trim()}". Try a shorter spelling, drop extra vowels, or search in देवनागरी or English.`
      : 'Try a shorter spelling, drop extra vowels, or search in देवनागरी or English.'
    : isNoSaved
    ? 'Save words while exploring Garuda and they will appear here.'
    : 'Your recent dictionary searches will appear here.';

  const defaultActionLabel = isNoMatches
    ? 'Clear search ↗'
    : isNoSaved
    ? 'Explore the dictionary ↗'
    : 'Start searching ↗';

  const handleAction = onAction || onClearSearch;

  return (
    <Animated.View
      style={[styles.container, { opacity: fadeAnim }]}
      accessibilityLiveRegion="polite"
    >
      {/* Editorial Specimen Empty Glyph Artwork (no emoji, pure native geometry) */}
      <View style={styles.emblemWrap} accessibilityElementsHidden>
        <View style={styles.specimenBox}>
          <View style={styles.specimenRule} />
          <Text style={styles.specimenWord}>
            {isNoHistory ? 'इति' : isNoSaved ? 'स्मृति' : 'शब्द'}
          </Text>
        </View>
        <View style={[styles.statusBadge, isNoMatches ? styles.amberBadge : styles.cobaltBadge]}>
          <MaterialIcons
            name={isNoHistory ? 'history' : isNoSaved ? 'bookmark-outline' : 'search-off'}
            size={14}
            color={isNoMatches ? colors.warningAmber : colors.primaryCobalt}
          />
        </View>
      </View>

      <Text style={styles.kicker}>{defaultKicker}</Text>
      <Text style={styles.title}>{title || defaultTitle}</Text>
      <Text style={styles.description}>{description || defaultDescription}</Text>

      {handleAction && (
        <Pressable
          style={({ pressed }) => [
            styles.clearButton,
            pressed && styles.clearButtonPressed,
          ]}
          onPress={handleAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel || defaultActionLabel}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.clearButtonText}>
            {actionLabel || defaultActionLabel}
          </Text>
        </Pressable>
      )}

      {isNoMatches && onSelectSuggestion && (
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsLabel}>Verified words to explore:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.suggestionsRow}
          >
            {SUGGESTIONS.map((s) => (
              <Pressable
                key={s}
                onPress={() => onSelectSuggestion(s)}
                style={({ pressed }) => [
                  styles.suggestionChip,
                  pressed && styles.suggestionChipPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Try searching ${s}`}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={styles.suggestionText}>{s}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
    </Animated.View>
  );
};

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      paddingVertical: spacing.xxxl,
      paddingHorizontal: spacing.lg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emblemWrap: {
      position: 'relative',
      width: 76,
      height: 60,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.md,
    },
    specimenBox: {
      width: 68,
      height: 52,
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.elevatedSurface,
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: spacing.xs,
    },
    specimenRule: {
      width: 34,
      height: 3,
      borderRadius: borderRadius.xs,
      backgroundColor: colors.primaryCobalt,
      marginBottom: spacing.xs,
    },
    specimenWord: {
      fontSize: typography.fontSize.subheading,
      lineHeight: devanagariLineHeight(typography.fontSize.subheading),
      color: colors.muted,
      fontWeight: typography.fontWeight.bold,
    },
    statusBadge: {
      position: 'absolute',
      right: -2,
      bottom: -2,
      width: 24,
      height: 24,
      borderRadius: borderRadius.pill,
      backgroundColor: colors.canvasPaper,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
    },
    amberBadge: {
      borderColor: colors.warningAmber,
    },
    cobaltBadge: {
      borderColor: colors.primaryCobalt,
    },
    kicker: {
      fontSize: typography.fontSize.badge,
      color: colors.warningAmber,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1.2,
      marginBottom: spacing.xs,
    },
    title: {
      fontSize: typography.fontSize.heading,
      fontWeight: typography.fontWeight.semibold,
      color: colors.primaryText,
      textAlign: 'center',
      marginBottom: spacing.sm,
    },
    description: {
      fontSize: typography.fontSize.body,
      color: colors.muted,
      textAlign: 'center',
      lineHeight: 20,
      maxWidth: 290,
    },
    clearButton: {
      marginTop: spacing.lg,
      minHeight: 44,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.lg,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: borderRadius.md,
      backgroundColor: colors.paperDeep,
      borderWidth: 1,
      borderColor: colors.line,
    },
    clearButtonPressed: {
      backgroundColor: colors.pressedSurface,
      transform: [{ scale: 0.97 }],
    },
    clearButtonText: {
      fontSize: typography.fontSize.body,
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.semibold,
    },
    suggestionsContainer: {
      marginTop: spacing.xl,
      alignItems: 'center',
      width: '100%',
    },
    suggestionsLabel: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
      marginBottom: spacing.sm,
    },
    suggestionsRow: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    suggestionChip: {
      backgroundColor: colors.elevatedSurface,
      borderColor: colors.line,
      borderWidth: 1,
      borderRadius: borderRadius.pill,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      minHeight: 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    suggestionChipPressed: {
      backgroundColor: colors.paperDeep,
      borderColor: colors.primaryCobalt,
      transform: [{ scale: 0.97 }],
    },
    suggestionText: {
      fontSize: typography.fontSize.body,
      color: colors.primaryText,
      lineHeight: devanagariLineHeight(typography.fontSize.body),
    },
  });
}
