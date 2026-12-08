import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useMemo, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReadingSize, useTheme } from '../context/ThemeContext';
import { useReducedMotion } from '../theme/motion';
import { ThemeColors, borderRadius, devanagariLineHeight, spacing, typography } from '../theme/tokens';
import { DictionaryEntry, MatchType, SearchResult } from '../types/dictionary';

export interface EntryCardProps {
  entry: DictionaryEntry;
  searchResult?: SearchResult;
  isBookmarked?: boolean;
  onPress: () => void;
  onToggleBookmark?: () => void;
}

function getMatchPillColors(matchType: MatchType | undefined, theme: ThemeColors) {
  switch (matchType) {
    case 'exact_devanagari':
    case 'partial_devanagari':
      return { bg: theme.cobaltSurface, fg: theme.primaryCobalt };
    case 'fuzzy_roman':
      return { bg: theme.amberSurface, fg: theme.warningAmber };
    default:
      return { bg: theme.lavenderSurface, fg: theme.phoneticViolet };
  }
}

export const EntryCard: React.FC<EntryCardProps> = ({
  entry,
  searchResult,
  isBookmarked = false,
  onPress,
  onToggleBookmark,
}) => {
  const { colors } = useTheme();
  const { devanagariScale } = useReadingSize();
  const isReducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const bookmarkScale = useRef(new Animated.Value(1)).current;

  const handleBookmarkToggle = (e: any) => {
    e?.stopPropagation?.();
    if (!isReducedMotion) {
      bookmarkScale.setValue(0.84);
      Animated.spring(bookmarkScale, {
        toValue: 1,
        friction: 6,
        tension: 180,
        useNativeDriver: true,
      }).start();
    }
    onToggleBookmark?.();
  };

  const primaryMeaning = entry.meanings[0] ?? '';
  const cleanPos = entry.pos.replace(/\s*\([^)]*\)/g, '');

  const headwordFontSize = Math.round(typography.fontSize.heading * devanagariScale);
  const headwordLineHeight = devanagariLineHeight(headwordFontSize, 1.34);

  const matchPillColors = getMatchPillColors(searchResult?.matchType, colors);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${entry.headword}, ${entry.transliteration}, meaning: ${primaryMeaning}`}
    >
      <View style={styles.headwordContainer}>
        <Text
          style={[
            styles.headword,
            { fontSize: headwordFontSize, lineHeight: headwordLineHeight },
          ]}
        >
          {entry.headword}
        </Text>
      </View>

      <View style={styles.contentContainer}>
        <View style={styles.topRow}>
          <Text style={styles.transliteration} numberOfLines={1}>
            {entry.transliteration}
          </Text>
          <View style={styles.posBadge}>
            <Text style={styles.posText}>{cleanPos}</Text>
          </View>
        </View>

        <Text style={styles.meaning} numberOfLines={1}>
          {primaryMeaning}
        </Text>

        {searchResult?.matchExplanation && (
          <View style={[styles.matchPill, { backgroundColor: matchPillColors.bg }]}>
            <Text style={[styles.matchExplanation, { color: matchPillColors.fg }]} numberOfLines={1}>
              {searchResult.matchExplanation}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.trailingActions}>
        {onToggleBookmark ? (
          <Animated.View style={{ transform: [{ scale: bookmarkScale }] }}>
            <Pressable
              onPress={handleBookmarkToggle}
              accessibilityRole="button"
              accessibilityState={{ selected: isBookmarked }}
              accessibilityLabel={
                isBookmarked
                  ? `Remove ${entry.headword} from saved words`
                  : `Save ${entry.headword}`
              }
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={({ pressed }) => [
                styles.bookmarkButton,
                pressed && styles.bookmarkButtonPressed,
              ]}
            >
              <MaterialIcons
                name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                size={20}
                color={isBookmarked ? colors.primaryCobalt : colors.muted}
                testID={`entry-bookmark-icon-${entry.id}`}
              />
            </Pressable>
          </Animated.View>
        ) : isBookmarked ? (
          <View style={styles.staticBookmarkWrap} accessibilityLabel="Saved word">
            <MaterialIcons name="bookmark" size={18} color={colors.primaryCobalt} />
          </View>
        ) : null}

        <MaterialIcons name="chevron-right" size={18} color={colors.muted} />
      </View>
    </Pressable>
  );
};

function createStyles(theme: ThemeColors) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xs,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.line,
      backgroundColor: 'transparent',
      minHeight: 72,
      gap: spacing.md,
    },
    cardPressed: {
      backgroundColor: theme.pressedSurface,
      transform: [{ scale: 0.99 }],
    },
    headwordContainer: {
      minWidth: 80,
      maxWidth: 120,
      justifyContent: 'center',
    },
    headword: {
      fontWeight: typography.fontWeight.semibold,
      color: theme.primaryText,
    },
    contentContainer: {
      flex: 1,
      minWidth: 0,
      justifyContent: 'center',
      gap: spacing.xs,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    transliteration: {
      fontSize: typography.fontSize.caption,
      color: theme.muted,
      fontFamily: 'monospace',
      flexShrink: 1,
    },
    posBadge: {
      backgroundColor: theme.paperDeep,
      paddingHorizontal: spacing.xs + 2,
      paddingVertical: 2,
      borderRadius: borderRadius.xs,
    },
    posText: {
      fontSize: typography.fontSize.badge - 1,
      color: theme.muted,
      textTransform: 'uppercase',
      fontWeight: typography.fontWeight.bold,
    },
    meaning: {
      fontSize: typography.fontSize.body,
      color: theme.primaryText,
      fontWeight: typography.fontWeight.medium,
    },
    matchPill: {
      alignSelf: 'flex-start',
      paddingHorizontal: spacing.xs + 2,
      paddingVertical: 2,
      borderRadius: borderRadius.xs,
    },
    matchExplanation: {
      fontSize: typography.fontSize.badge,
      fontWeight: typography.fontWeight.semibold,
    },
    trailingActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    bookmarkButton: {
      width: 32,
      height: 32,
      borderRadius: borderRadius.pill,
      justifyContent: 'center',
      alignItems: 'center',
    },
    bookmarkButtonPressed: {
      backgroundColor: theme.paperDeep,
      transform: [{ scale: 0.94 }],
    },
    staticBookmarkWrap: {
      width: 24,
      alignItems: 'center',
    },
  });
}
