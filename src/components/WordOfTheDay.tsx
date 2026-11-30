/**
 * WordOfTheDay — Ink & Specimen Folio ("Word Specimen")
 *
 * Deterministic local-calendar date selection:
 *   dayNumber = floor(Date.UTC(localYear, localMonth, localDate) / 86_400_000)
 *   entryIndex = ((dayNumber % total) + total) % total
 *
 * Same word stays selected for the entire local calendar day and rotates at local midnight.
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReadingSize, useTheme } from '../context/ThemeContext';
import { useBookmarks } from '../hooks/useBookmarks';
import { motionCurves, motionDurations, useReducedMotion } from '../theme/motion';
import {
  ThemeColors,
  borderRadius,
  devanagariLineHeight,
  scaleDevanagari,
  spacing,
  typography,
} from '../theme/tokens';
import { DictionaryEntry } from '../types/dictionary';

interface WordOfTheDayProps {
  entries: DictionaryEntry[];
  onPress: (entry: DictionaryEntry) => void;
}

export function getLocalDayNumber(date: Date = new Date()): number {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  return Math.floor(Date.UTC(year, month, day) / 86_400_000);
}

export function getTodayIndex(total: number, date: Date = new Date()): number {
  if (total <= 0) return 0;
  const dayNumber = getLocalDayNumber(date);
  return ((dayNumber % total) + total) % total;
}

export const WordOfTheDay: React.FC<WordOfTheDayProps> = ({ entries, onPress }) => {
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { colors, isDark } = useTheme();
  const { devanagariScale } = useReadingSize();
  const isReducedMotion = useReducedMotion();

  const styles = useMemo(() => createStyles(colors, devanagariScale), [colors, devanagariScale]);
  const bookmarkScale = useRef(new Animated.Value(1)).current;
  const entryFade = useRef(new Animated.Value(isReducedMotion ? 1 : 0.92)).current;

  useEffect(() => {
    if (isReducedMotion) {
      entryFade.setValue(1);
      return;
    }
    const anim = Animated.timing(entryFade, {
      toValue: 1,
      duration: motionDurations.collapse,
      easing: motionCurves.easeOut,
      useNativeDriver: true,
    });
    anim.start();
    return () => {
      anim.stop();
    };
  }, [isReducedMotion, entryFade]);

  if (entries.length === 0) return null;

  const entry = entries[getTodayIndex(entries.length)];
  if (!entry) return null;

  const primaryMeaning = entry.meanings[0] ?? '';
  const secondMeaning = entry.meanings[1];
  const cleanPos = entry.pos.replace(/\s*\([^)]*\)/g, '');
  const specimenId = String(entry.id).padStart(3, '0');
  const bookmarked = isBookmarked(entry.id);
  const watermarkGlyph = Array.from(entry.headword)[0] ?? '';

  const handleBookmarkPress = (e: any) => {
    e?.stopPropagation?.();
    if (!isReducedMotion) {
      bookmarkScale.setValue(0.86);
      Animated.spring(bookmarkScale, {
        toValue: 1,
        friction: 6,
        tension: 180,
        useNativeDriver: true,
      }).start();
    }
    toggleBookmark(entry.id);
  };

  return (
    <Animated.View style={{ opacity: entryFade }}>
      <Pressable
        style={({ pressed }) => [styles.specimenCard, pressed && styles.cardPressed]}
        onPress={() => onPress(entry)}
        accessibilityRole="button"
        accessibilityLabel={`Word of the day: ${entry.headword}, ${entry.transliteration}, meaning: ${primaryMeaning}`}
      >
        {/* Clipped decorative Devanagari typographic composition */}
        {watermarkGlyph.length > 0 && (
          <View
            style={styles.watermarkClip}
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Text
              style={[
                styles.watermarkText,
                { opacity: isDark ? 0.06 : 0.045 },
              ]}
            >
              {watermarkGlyph}
            </Text>
          </View>
        )}

        {/* Specimen header: Lime index tick + kicker + #ID + Bookmark */}
        <View style={styles.headerRow}>
          <View style={styles.kickerGroup}>
            <View style={styles.limeIndexTick} />
            <Text style={styles.kicker} accessibilityRole="header">
              WORD OF THE DAY
            </Text>
            <Text style={styles.specimenNumber}>#{specimenId}</Text>
          </View>

          <Pressable
            onPress={handleBookmarkPress}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityState={{ selected: bookmarked }}
            accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark this word'}
            style={({ pressed }) => [
              styles.bookmarkButton,
              pressed && styles.bookmarkButtonPressed,
            ]}
          >
            <Animated.View style={{ transform: [{ scale: bookmarkScale }] }}>
              <MaterialIcons
                name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                size={22}
                color={bookmarked ? colors.primaryCobalt : colors.muted}
                testID="wotd-bookmark-icon"
              />
            </Animated.View>
          </Pressable>
        </View>

        {/* Expressive Devanagari Word Specimen */}
        <Text style={styles.headword}>{entry.headword}</Text>

        {/* Pronunciation & Grammatical Tag */}
        <View style={styles.metaRow}>
          <Text style={styles.transliteration}>{entry.transliteration}</Text>
          <View style={styles.metaDot} />
          <View style={styles.posBadge}>
            <Text style={styles.posText}>{cleanPos}</Text>
          </View>
        </View>

        {/* Verified Dictionary Meanings */}
        <Text style={styles.meaning}>
          {primaryMeaning}
          {secondMeaning ? `, ${secondMeaning}` : ''}
        </Text>

        {/* Authentic Usage Specimen Line */}
        {!!entry.example && (
          <View style={styles.exampleBox}>
            <Text style={styles.exampleText} numberOfLines={2}>
              {entry.example}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
};

function createStyles(colors: ThemeColors, devanagariScale: number) {
  const scaledHeadwordSize = scaleDevanagari(typography.fontSize.display + 4, devanagariScale);
  const exampleFontSize = typography.fontSize.body;

  return StyleSheet.create({
    specimenCard: {
      backgroundColor: colors.elevatedSurface,
      borderRadius: borderRadius.lg + 2,
      padding: spacing.lg,
      marginBottom: spacing.xl,
      borderWidth: 1,
      borderColor: colors.line,
      overflow: 'hidden',
      position: 'relative',
    },
    cardPressed: {
      backgroundColor: colors.paperDeep,
      borderColor: colors.primaryCobalt,
    },
    watermarkClip: {
      position: 'absolute',
      right: -6,
      top: -10,
      width: 120,
      height: 120,
      alignItems: 'flex-end',
      justifyContent: 'flex-start',
    },
    watermarkText: {
      fontSize: 96,
      lineHeight: 112,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    kickerGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs + 2,
    },
    limeIndexTick: {
      width: 14,
      height: 4,
      borderRadius: borderRadius.xs,
      backgroundColor: colors.limeHighlight,
      borderWidth: 1,
      borderColor: colors.line,
    },
    kicker: {
      fontSize: typography.fontSize.badge,
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1.1,
    },
    specimenNumber: {
      fontSize: typography.fontSize.badge,
      color: colors.muted,
      fontFamily: 'monospace',
      fontVariant: ['tabular-nums'],
    },
    bookmarkButton: {
      width: 34,
      height: 34,
      borderRadius: borderRadius.pill,
      justifyContent: 'center',
      alignItems: 'center',
    },
    bookmarkButtonPressed: {
      backgroundColor: colors.paperDeep,
      transform: [{ scale: 0.94 }],
    },
    headword: {
      fontSize: scaledHeadwordSize,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
      marginBottom: spacing.xs,
      lineHeight: devanagariLineHeight(scaledHeadwordSize, 1.34),
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.md,
    },
    transliteration: {
      fontSize: typography.fontSize.body,
      color: colors.muted,
      fontFamily: 'monospace',
      fontWeight: typography.fontWeight.medium,
    },
    metaDot: {
      width: 3,
      height: 3,
      borderRadius: 2,
      backgroundColor: colors.muted,
    },
    posBadge: {
      backgroundColor: colors.paperDeep,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: borderRadius.xs,
    },
    posText: {
      fontSize: typography.fontSize.badge,
      color: colors.muted,
      textTransform: 'uppercase',
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 0.4,
    },
    meaning: {
      fontSize: typography.fontSize.subheading,
      color: colors.primaryText,
      fontWeight: typography.fontWeight.semibold,
      lineHeight: 24,
      marginBottom: spacing.md,
    },
    exampleBox: {
      borderLeftWidth: 2,
      borderLeftColor: colors.primaryCobalt,
      paddingLeft: spacing.sm + 2,
      paddingVertical: spacing.xs,
    },
    exampleText: {
      fontSize: exampleFontSize,
      lineHeight: devanagariLineHeight(exampleFontSize, 1.35),
      color: colors.muted,
    },
  });
}
