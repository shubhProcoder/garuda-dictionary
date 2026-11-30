/**
 * ExploreDictionary — Ink & Specimen Folio ("Editorial Corpus Ledger")
 *
 * Replaces multi-card horizontal boxes with an unboxed ledger separated by crisp
 * hairline rules, directly on canvas paper, prioritizing Devanagari headwords
 * alongside transliteration, primary meaning, POS tag, and synchronized bookmarking.
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReadingSize, useTheme } from '../context/ThemeContext';
import { useBookmarks } from '../hooks/useBookmarks';
import {
  ThemeColors,
  borderRadius,
  devanagariLineHeight,
  scaleDevanagari,
  spacing,
  typography,
} from '../theme/tokens';
import { DictionaryEntry } from '../types/dictionary';

interface ExploreDictionaryProps {
  entries: DictionaryEntry[];
  onViewAll: () => void;
  onSelectEntry: (entry: DictionaryEntry) => void;
  excludeId?: number;
}

const SAMPLE_SIZE = 5;

function getSampleEntries(
  entries: DictionaryEntry[],
  excludeId: number | undefined,
  count: number
): DictionaryEntry[] {
  if (entries.length === 0) return [];
  const pool = excludeId !== undefined ? entries.filter((e) => e.id !== excludeId) : entries;
  if (pool.length === 0) return [];
  const offset = Math.floor(pool.length / 3);
  const result: DictionaryEntry[] = [];
  for (let i = 0; i < count && i < pool.length; i++) {
    result.push(pool[(offset + i) % pool.length]);
  }
  return result;
}

export const ExploreDictionary: React.FC<ExploreDictionaryProps> = ({
  entries,
  onViewAll,
  onSelectEntry,
  excludeId,
}) => {
  const { colors } = useTheme();
  const { devanagariScale } = useReadingSize();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const styles = useMemo(() => createStyles(colors, devanagariScale), [colors, devanagariScale]);

  const sample = getSampleEntries(entries, excludeId, SAMPLE_SIZE);
  if (sample.length === 0) return null;

  return (
    <View style={styles.container}>
      {/* Section Heading */}
      <View style={styles.headerRow}>
        <Text style={styles.heading} accessibilityRole="header">
          EXPLORE THE DICTIONARY
        </Text>
        <Pressable
          onPress={onViewAll}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="View all dictionary entries in Lexicon tab"
          style={({ pressed }) => [
            styles.viewAllButton,
            pressed && styles.viewAllButtonPressed,
          ]}
        >
          <Text style={styles.viewAll}>View all →</Text>
        </Pressable>
      </View>

      {/* Editorial Ledger List */}
      <View style={styles.ledgerContainer}>
        {sample.map((entry, idx) => {
          const cleanPos = entry.pos.replace(/\s*\([^)]*\)/g, '');
          const primaryMeaning = entry.meanings[0] ?? '';
          const saved = isBookmarked(entry.id);
          const isLast = idx === sample.length - 1;

          return (
            <Pressable
              key={entry.id}
              style={({ pressed }) => [
                styles.ledgerRow,
                !isLast && styles.ledgerRowBorder,
                pressed && styles.ledgerRowPressed,
              ]}
              onPress={() => onSelectEntry(entry)}
              accessibilityRole="button"
              accessibilityLabel={`${entry.headword}, ${entry.transliteration}, ${primaryMeaning}`}
            >
              <View style={styles.headwordCol}>
                <Text style={styles.headword}>{entry.headword}</Text>
              </View>

              <View style={styles.bodyCol}>
                <View style={styles.metaTopRow}>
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
              </View>

              <Pressable
                onPress={(e) => {
                  e?.stopPropagation?.();
                  toggleBookmark(entry.id);
                }}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                accessibilityRole="button"
                accessibilityState={{ selected: saved }}
                accessibilityLabel={saved ? `Remove ${entry.headword} bookmark` : `Bookmark ${entry.headword}`}
                style={({ pressed }) => [
                  styles.bookmarkBtn,
                  pressed && styles.bookmarkBtnPressed,
                ]}
              >
                <MaterialIcons
                  name={saved ? 'bookmark' : 'bookmark-outline'}
                  size={19}
                  color={saved ? colors.primaryCobalt : colors.muted}
                />
              </Pressable>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

function createStyles(colors: ThemeColors, devanagariScale: number) {
  const scaledHeadwordSize = scaleDevanagari(typography.fontSize.heading, devanagariScale);

  return StyleSheet.create({
    container: {
      marginTop: spacing.lg,
      marginBottom: spacing.xl,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.xs,
    },
    heading: {
      fontSize: typography.fontSize.badge,
      color: colors.muted,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1.1,
    },
    viewAllButton: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: spacing.xs,
    },
    viewAllButtonPressed: {
      opacity: 0.65,
    },
    viewAll: {
      fontSize: typography.fontSize.caption,
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.semibold,
    },
    ledgerContainer: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.line,
    },
    ledgerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xs,
      minHeight: 68,
      gap: spacing.md,
    },
    ledgerRowBorder: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.line,
    },
    ledgerRowPressed: {
      backgroundColor: colors.pressedSurface,
    },
    headwordCol: {
      minWidth: 80,
      maxWidth: 116,
      justifyContent: 'center',
    },
    headword: {
      fontSize: scaledHeadwordSize,
      fontWeight: typography.fontWeight.semibold,
      color: colors.primaryText,
      lineHeight: devanagariLineHeight(scaledHeadwordSize, 1.34),
    },
    bodyCol: {
      flex: 1,
      minWidth: 0,
      gap: spacing.xs,
    },
    metaTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    transliteration: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
      fontFamily: 'monospace',
      flexShrink: 1,
    },
    posBadge: {
      backgroundColor: colors.paperDeep,
      paddingHorizontal: spacing.xs + 2,
      paddingVertical: 2,
      borderRadius: borderRadius.xs,
    },
    posText: {
      fontSize: typography.fontSize.badge - 1,
      color: colors.muted,
      textTransform: 'uppercase',
      fontWeight: typography.fontWeight.bold,
    },
    meaning: {
      fontSize: typography.fontSize.body,
      color: colors.primaryText,
      fontWeight: typography.fontWeight.medium,
    },
    bookmarkBtn: {
      width: 34,
      height: 34,
      borderRadius: borderRadius.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    bookmarkBtnPressed: {
      backgroundColor: colors.paperDeep,
      transform: [{ scale: 0.94 }],
    },
  });
}
