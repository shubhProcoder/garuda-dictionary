import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '../../components/AppHeader';
import { useReadingSize, useTheme } from '../../context/ThemeContext';
import { getLocalDateKey } from '../../engine/dailySelection';
import { isWordDue } from '../../engine/spacedRepetition';
import { useBookmarks } from '../../hooks/useBookmarks';
import { useDictionary } from '../../hooks/useDictionary';
import { useLearning } from '../../hooks/useLearning';
import {
  ThemeColors,
  borderRadius,
  devanagariLineHeight,
  spacing,
  typography,
} from '../../theme/tokens';
import { DictionaryEntry } from '../../types/dictionary';
import { MasteryState } from '../../types/learning';

type FolioFilter = 'all' | 'due' | MasteryState;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAY_HEADERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function getMasteryStyle(
  mastery: MasteryState,
  colors: ThemeColors
): { bg: string; fg: string; label: string } {
  switch (mastery) {
    case 'mastered':
      return {
        bg: colors.limeHighlight,
        fg: colors.textOnLime,
        label: 'MASTERED',
      };
    case 'familiar':
      return {
        bg: colors.cobaltSurface,
        fg: colors.primaryCobalt,
        label: 'FAMILIAR',
      };
    case 'learning':
      return {
        bg: colors.amberSurface,
        fg: colors.warningAmber,
        label: 'LEARNING',
      };
    default:
      return {
        bg: colors.paperDeep,
        fg: colors.muted,
        label: 'UNSEEN',
      };
  }
}

export default function FolioScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { devanagariScale } = useReadingSize();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const { entries, isLoading: isDictLoading } = useDictionary();
  const { bookmarks, isBookmarked, toggleBookmark } = useBookmarks();
  const {
    state,
    isLoading: isLearningLoading,
    getCounts,
    getWordProgress,
    getMonthlyActivity,
  } = useLearning();

  const [filter, setFilter] = useState<FolioFilter>('all');
  const [savedOnly, setSavedOnly] = useState(false);

  const now = useMemo(() => new Date(), []);
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayKey = getLocalDateKey(now);

  const counts = useMemo(() => getCounts(entries, now), [getCounts, entries, now]);
  const monthlyActivity = useMemo(
    () => getMonthlyActivity(year, month),
    [getMonthlyActivity, year, month]
  );

  const firstWeekdayOffset = useMemo(
    () => new Date(year, month, 1).getDay(),
    [year, month]
  );

  const stats = useMemo(() => {
    const totalReviews = Object.values(state.progressById).reduce(
      (sum, p) => sum + p.reviewCount,
      0
    );
    const activeDays = Object.values(state.dailySessions).filter(
      (s) => s.completedIds.length > 0
    ).length;
    return { totalReviews, activeDays };
  }, [state.progressById, state.dailySessions]);

  const filteredEntries = useMemo(() => {
    const bookmarkSet = new Set(bookmarks);
    return entries.filter((entry) => {
      if (savedOnly && !bookmarkSet.has(entry.id)) {
        return false;
      }
      const progress = state.progressById[String(entry.id)];
      if (filter === 'all') return true;
      if (filter === 'due') return isWordDue(progress, now);
      const mastery: MasteryState = progress?.mastery ?? 'unseen';
      return mastery === filter;
    });
  }, [entries, bookmarks, savedOnly, state.progressById, filter, now]);

  const filterChips: Array<{ id: FolioFilter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: counts.total },
    { id: 'due', label: 'Due', count: counts.due },
    { id: 'learning', label: 'Learning', count: counts.learning },
    { id: 'familiar', label: 'Familiar', count: counts.familiar },
    { id: 'mastered', label: 'Mastered', count: counts.mastered },
    { id: 'unseen', label: 'Unseen', count: counts.unseen },
  ];

  const handleOpenEntry = (entry: DictionaryEntry) => {
    router.push({
      pathname: '/entry/[id]',
      params: { id: String(entry.id) },
    });
  };

  if (isDictLoading || isLearningLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
        <AppHeader totalCount={entries.length || 70} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primaryCobalt} />
          <Text style={styles.loadingText}>Loading vocabulary folio...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const headwordSize = Math.round(typography.fontSize.heading * devanagariScale);
  const headwordLineHeight = devanagariLineHeight(headwordSize, 1.32);

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <AppHeader totalCount={entries.length || 70} />

      <FlatList
        data={filteredEntries}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerSection}>
            {/* Title Row */}
            <View style={styles.titleRow}>
              <View>
                <Text style={styles.kicker}>SPECIMEN FOLIO</Text>
                <Text style={styles.title} accessibilityRole="header">
                  Vocabulary Mastery
                </Text>
              </View>
              <Pressable
                onPress={() => setSavedOnly((prev) => !prev)}
                accessibilityRole="button"
                accessibilityState={{ selected: savedOnly }}
                accessibilityLabel="Filter by saved words only"
                style={({ pressed }) => [
                  styles.savedToggle,
                  savedOnly && styles.savedToggleActive,
                  pressed && styles.pressedDetent,
                ]}
              >
                <MaterialIcons
                  name={savedOnly ? 'bookmark' : 'bookmark-outline'}
                  size={15}
                  color={savedOnly ? colors.primaryCobalt : colors.muted}
                />
                <Text
                  style={[
                    styles.savedToggleText,
                    savedOnly && styles.savedToggleTextActive,
                  ]}
                >
                  Saved ({bookmarks.length})
                </Text>
              </Pressable>
            </View>

            {/* Learning Statistics Strip */}
            <View style={styles.statsCard}>
              <View style={styles.statCell}>
                <Text style={styles.statNumber}>{counts.mastered}</Text>
                <Text style={styles.statLabel}>MASTERED</Text>
              </View>
              <View style={styles.statDivider} />
              <Pressable
                style={styles.statCell}
                onPress={() => router.push('/(tabs)/study')}
                accessibilityRole="button"
                accessibilityLabel={`${counts.due} words due for review, open Study`}
              >
                <Text
                  style={[
                    styles.statNumber,
                    counts.due > 0 && { color: colors.primaryCobalt },
                  ]}
                >
                  {counts.due}
                </Text>
                <Text style={styles.statLabel}>DUE REVIEW</Text>
              </Pressable>
              <View style={styles.statDivider} />
              <View style={styles.statCell}>
                <Text style={styles.statNumber}>{stats.totalReviews}</Text>
                <Text style={styles.statLabel}>REVIEWS</Text>
              </View>
            </View>

            {/* Monthly Activity Calendar (Reading Rhythm) */}
            <View style={styles.calendarCard}>
              <View style={styles.calendarHeader}>
                <Text style={styles.calendarTitle}>
                  {MONTH_NAMES[month]} {year}
                </Text>
                <Text style={styles.calendarMeta}>
                  {stats.activeDays} active {stats.activeDays === 1 ? 'day' : 'days'}
                </Text>
              </View>

              <View style={styles.weekdayRow}>
                {WEEKDAY_HEADERS.map((d, idx) => (
                  <Text key={idx} style={styles.weekdayText}>
                    {d}
                  </Text>
                ))}
              </View>

              <View style={styles.calendarGrid}>
                {Array.from({ length: firstWeekdayOffset }).map((_, idx) => (
                  <View key={`pad-${idx}`} style={styles.dayCellSpacer} />
                ))}
                {monthlyActivity.map((day, idx) => {
                  const isToday = day.dateKey === todayKey;
                  const hasPartial = day.reviewedCount > 0 && !day.sessionCompleted;
                  return (
                    <View
                      key={day.dateKey}
                      accessibilityLabel={`${day.dateKey}, ${day.reviewedCount} reviewed`}
                      style={[
                        styles.dayCell,
                        day.sessionCompleted && styles.dayCellComplete,
                        hasPartial && styles.dayCellPartial,
                        isToday && styles.dayCellToday,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          day.sessionCompleted && styles.dayTextComplete,
                          hasPartial && styles.dayTextPartial,
                        ]}
                      >
                        {idx + 1}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Mastery & Due Filter Chips */}
            <Text style={styles.filterHeading}>FILTER BY MASTERY</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {filterChips.map((chip) => {
                const selected = filter === chip.id;
                return (
                  <Pressable
                    key={chip.id}
                    onPress={() => setFilter(chip.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={({ pressed }) => [
                      styles.filterChip,
                      selected && styles.filterChipSelected,
                      pressed && styles.pressedDetent,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        selected && styles.filterChipTextSelected,
                      ]}
                    >
                      {chip.label} ({chip.count})
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => {
          const progress = getWordProgress(item.id);
          const masteryMeta = getMasteryStyle(progress.mastery, colors);
          const isDue = isWordDue(progress, now);
          const bookmarked = isBookmarked(item.id);

          return (
            <Pressable
              onPress={() => handleOpenEntry(item)}
              accessibilityRole="button"
              accessibilityLabel={`${item.headword}, mastery ${progress.mastery}`}
              style={({ pressed }) => [
                styles.wordRow,
                pressed && styles.pressedDetent,
              ]}
            >
              <View style={styles.headwordCol}>
                <Text
                  style={[
                    styles.headword,
                    { fontSize: headwordSize, lineHeight: headwordLineHeight },
                  ]}
                >
                  {item.headword}
                </Text>
              </View>

              <View style={styles.wordBody}>
                <View style={styles.wordTopRow}>
                  <Text style={styles.transliteration} numberOfLines={1}>
                    {item.transliteration}
                  </Text>
                  <View
                    style={[
                      styles.masteryBadge,
                      { backgroundColor: masteryMeta.bg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.masteryBadgeText,
                        { color: masteryMeta.fg },
                      ]}
                    >
                      {masteryMeta.label}
                    </Text>
                  </View>
                  {isDue && (
                    <View style={styles.duePill}>
                      <Text style={styles.duePillText}>DUE</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.meaning} numberOfLines={1}>
                  {item.meanings[0] ?? ''}
                </Text>
              </View>

              <Pressable
                onPress={(e) => {
                  e?.stopPropagation?.();
                  toggleBookmark(item.id);
                }}
                accessibilityRole="button"
                accessibilityLabel={
                  bookmarked
                    ? `Remove ${item.headword} from saved`
                    : `Save ${item.headword}`
                }
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.bookmarkBtn}
              >
                <MaterialIcons
                  name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                  size={20}
                  color={bookmarked ? colors.primaryCobalt : colors.muted}
                />
              </Pressable>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <MaterialIcons
              name="auto-stories"
              size={28}
              color={colors.muted}
            />
            <Text style={styles.emptyTitle}>No words in this filter</Text>
            <Text style={styles.emptySub}>
              Complete a Study session or switch filters to explore your collection.
            </Text>
            <Pressable
              onPress={() => {
                setFilter('all');
                setSavedOnly(false);
              }}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.resetButton,
                pressed && styles.pressedDetent,
              ]}
            >
              <Text style={styles.resetButtonText}>Show all words</Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.canvasPaper,
    },
    centerContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
    },
    loadingText: {
      fontSize: typography.fontSize.body,
      color: colors.muted,
    },
    listContent: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.huge,
    },
    headerSection: {
      paddingTop: spacing.md,
      gap: spacing.md,
    },
    titleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    kicker: {
      fontSize: typography.fontSize.badge,
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1.2,
    },
    title: {
      fontSize: typography.fontSize.heading + 2,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
      marginTop: 2,
    },
    savedToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      minHeight: 38,
      paddingHorizontal: spacing.md,
      borderRadius: borderRadius.pill,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.elevatedSurface,
    },
    savedToggleActive: {
      borderColor: colors.primaryCobalt,
      backgroundColor: colors.cobaltSurface,
    },
    savedToggleText: {
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.semibold,
      color: colors.muted,
    },
    savedToggleTextActive: {
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.bold,
    },
    statsCard: {
      flexDirection: 'row',
      backgroundColor: colors.elevatedSurface,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.md,
      paddingVertical: spacing.md,
    },
    statCell: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
    },
    statDivider: {
      width: 1,
      backgroundColor: colors.line,
    },
    statNumber: {
      fontSize: typography.fontSize.heading + 2,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
      fontVariant: ['tabular-nums'],
    },
    statLabel: {
      fontSize: typography.fontSize.badge - 1,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 0.8,
      color: colors.muted,
    },
    calendarCard: {
      backgroundColor: colors.elevatedSurface,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.md,
      padding: spacing.md,
      gap: spacing.xs,
    },
    calendarHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    calendarTitle: {
      fontSize: typography.fontSize.body,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
    },
    calendarMeta: {
      fontSize: typography.fontSize.caption,
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.semibold,
    },
    weekdayRow: {
      flexDirection: 'row',
      marginBottom: 2,
    },
    weekdayText: {
      width: '14.28%',
      textAlign: 'center',
      fontSize: typography.fontSize.badge - 1,
      fontWeight: typography.fontWeight.bold,
      color: colors.muted,
    },
    calendarGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    dayCellSpacer: {
      width: '14.28%',
      height: 30,
    },
    dayCell: {
      width: '14.28%',
      height: 30,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: borderRadius.xs,
    },
    dayCellComplete: {
      backgroundColor: colors.limeHighlight,
    },
    dayCellPartial: {
      backgroundColor: colors.cobaltSurface,
    },
    dayCellToday: {
      borderWidth: 1.5,
      borderColor: colors.primaryCobalt,
    },
    dayText: {
      fontSize: typography.fontSize.caption - 1,
      color: colors.muted,
      fontVariant: ['tabular-nums'],
    },
    dayTextComplete: {
      color: colors.textOnLime,
      fontWeight: typography.fontWeight.bold,
    },
    dayTextPartial: {
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.bold,
    },
    filterHeading: {
      fontSize: typography.fontSize.badge - 1,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1,
      color: colors.muted,
      marginTop: spacing.xs,
    },
    filterRow: {
      flexDirection: 'row',
      gap: spacing.xs + 2,
      paddingBottom: spacing.sm,
    },
    filterChip: {
      minHeight: 40,
      paddingHorizontal: spacing.md,
      borderRadius: borderRadius.pill,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.elevatedSurface,
      justifyContent: 'center',
      alignItems: 'center',
    },
    filterChipSelected: {
      borderColor: colors.primaryCobalt,
      backgroundColor: colors.cobaltSurface,
    },
    filterChipText: {
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.semibold,
      color: colors.muted,
    },
    filterChipTextSelected: {
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.bold,
    },
    wordRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.line,
      minHeight: 68,
      gap: spacing.md,
    },
    headwordCol: {
      minWidth: 76,
      maxWidth: 112,
    },
    headword: {
      fontWeight: typography.fontWeight.semibold,
      color: colors.primaryText,
    },
    wordBody: {
      flex: 1,
      gap: 3,
    },
    wordTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      flexWrap: 'wrap',
    },
    transliteration: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
      fontFamily: 'monospace',
    },
    masteryBadge: {
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: borderRadius.xs,
    },
    masteryBadgeText: {
      fontSize: 9,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 0.6,
    },
    duePill: {
      backgroundColor: colors.amberSurface,
      paddingHorizontal: 5,
      paddingVertical: 1,
      borderRadius: borderRadius.xs,
    },
    duePillText: {
      fontSize: 9,
      fontWeight: typography.fontWeight.bold,
      color: colors.warningAmber,
    },
    meaning: {
      fontSize: typography.fontSize.body,
      color: colors.primaryText,
      fontWeight: typography.fontWeight.medium,
    },
    bookmarkBtn: {
      minWidth: 40,
      minHeight: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyBox: {
      alignItems: 'center',
      paddingVertical: spacing.xxl,
      gap: spacing.sm,
    },
    emptyTitle: {
      fontSize: typography.fontSize.heading,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
    },
    emptySub: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
      textAlign: 'center',
      maxWidth: 260,
      lineHeight: 18,
    },
    resetButton: {
      marginTop: spacing.xs,
      minHeight: 42,
      paddingHorizontal: spacing.lg,
      borderRadius: borderRadius.sm,
      backgroundColor: colors.cobaltSurface,
      justifyContent: 'center',
    },
    resetButtonText: {
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.bold,
      fontSize: typography.fontSize.caption,
    },
    pressedDetent: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
  });
