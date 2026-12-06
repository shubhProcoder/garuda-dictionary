import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '../../components/AppHeader';
import { EmptyState } from '../../components/EmptyState';
import { EntryCard } from '../../components/EntryCard';
import { ExploreDictionary } from '../../components/ExploreDictionary';
import { FirstRunWelcome } from '../../components/FirstRunWelcome';
import { RecentSearches } from '../../components/RecentSearches';
import { ScriptIndicator } from '../../components/ScriptIndicator';
import { SearchBar } from '../../components/SearchBar';
import { SuggestedQueries } from '../../components/SuggestedQueries';
import { WordOfTheDay, getTodayIndex } from '../../components/WordOfTheDay';
import { useTheme } from '../../context/ThemeContext';
import { useBookmarks } from '../../hooks/useBookmarks';
import { useDictionary } from '../../hooks/useDictionary';
import { useLearning } from '../../hooks/useLearning';
import { useRecentSearches } from '../../hooks/useRecentSearches';
import { useSearch } from '../../hooks/useSearch';
import {
  isOnboardingCompleted,
  setOnboardingCompleted,
  subscribeOnboardingReset,
} from '../../storage/onboarding';
import { useRootOverlayActive } from '../../storage/startupCoordinator';
import { motionCurves, motionDurations, useReducedMotion } from '../../theme/motion';
import { ThemeColors, borderRadius, spacing, typography } from '../../theme/tokens';
import { DictionaryEntry, SearchResult } from '../../types/dictionary';

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const { colors } = useTheme();
  const isReducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const { entries, index, isLoading: isDictLoading, error } = useDictionary();
  const { bookmarks, isBookmarked, toggleBookmark } = useBookmarks();
  const { getCounts, getDailyQueue } = useLearning();
  const { recents, addRecent, clearRecents } = useRecentSearches();

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const isRootOverlayActive = useRootOverlayActive();

  // Subtle crossfade when swapping between idle discovery and active search results
  const contentFadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let mounted = true;
    isOnboardingCompleted()
      .then((completed) => {
        if (mounted && !completed) {
          setShowOnboarding(true);
        }
      })
      .catch((err) => {
        console.warn('Failed to check onboarding status:', err);
      });
    const unsubscribe = subscribeOnboardingReset(() => {
      if (mounted) {
        setShowOnboarding(true);
      }
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const handleDismissOnboarding = async () => {
    setShowOnboarding(false);
    await setOnboardingCompleted();
  };

  const {
    query,
    setQuery,
    clearQuery,
    results,
    isSearching,
    hasQuery,
  } = useSearch({ index });

  useEffect(() => {
    if (params.q && typeof params.q === 'string' && params.q.trim()) {
      setQuery(params.q.trim());
    }
  }, [params.q, setQuery]);

  // Trigger restrained container transition when toggling idle <-> active search
  useEffect(() => {
    if (isReducedMotion) {
      contentFadeAnim.setValue(1);
      return;
    }
    contentFadeAnim.setValue(0.92);
    const anim = Animated.timing(contentFadeAnim, {
      toValue: 1,
      duration: motionDurations.collapse,
      easing: motionCurves.easeOut,
      useNativeDriver: true,
    });
    anim.start();
    return () => {
      anim.stop();
    };
  }, [hasQuery, isReducedMotion, contentFadeAnim]);

  const totalCount = entries.length > 0 ? entries.length : 70;

  const wotdEntry = useMemo(() => {
    if (entries.length === 0) return null;
    return entries[getTodayIndex(entries.length)] ?? null;
  }, [entries]);

  const learningCounts = useMemo(() => getCounts(entries), [getCounts, entries]);
  const dailyQueue = useMemo(
    () => getDailyQueue(entries, bookmarks),
    [getDailyQueue, entries, bookmarks]
  );

  const displayedItems = useMemo(() => {
    if (hasQuery) {
      return results;
    }
    return [];
  }, [hasQuery, results]);

  const handleSelectEntry = useCallback(
    (entry: DictionaryEntry) => {
      if (query.trim()) {
        addRecent(query.trim());
      }
      router.push({
        pathname: '/entry/[id]',
        params: { id: String(entry.id) },
      });
    },
    [query, addRecent, router]
  );

  const handleSelectSearchResult = useCallback(
    (result: SearchResult) => {
      if (query.trim()) {
        addRecent(query.trim());
      }
      router.push({
        pathname: '/entry/[id]',
        params: {
          id: String(result.entry.id),
          query: query.trim(),
          matchType: result.matchType,
          matchedField: result.matchedField,
          matchExplanation: result.matchExplanation,
        },
      });
    },
    [query, addRecent, router]
  );

  const handleSelectRecentQuery = useCallback(
    (selectedQuery: string) => {
      setQuery(selectedQuery);
    },
    [setQuery]
  );

  const handleNavigateToLexicon = useCallback(() => {
    router.push('/(tabs)/lexicon');
  }, [router]);

  if (isDictLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primaryCobalt} />
        <Text style={styles.loadingText}>Loading dictionary...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Error loading dictionary</Text>
        <Text style={styles.errorSubtext}>{error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <AppHeader totalCount={totalCount} />

      {/* ── PINNED SEARCH CONSOLE (Never scrolls out of reach) ── */}
      <View style={styles.pinnedSearchConsole}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          onClear={clearQuery}
          placeholder="Search dharma, धर्म or duty..."
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
        />

        {hasQuery ? (
          <View style={styles.activeMetaRow}>
            <ScriptIndicator query={query} />
            <Text style={styles.sectionCount}>
              {isSearching
                ? 'Searching…'
                : `${displayedItems.length} ${displayedItems.length === 1 ? 'word' : 'words'}`}
            </Text>
          </View>
        ) : isSearchFocused ? (
          <Text style={styles.focusScriptHint}>
            Type Devanagari (धर्म), Roman Hindi (dharm) or English (duty)
          </Text>
        ) : null}
      </View>

      {/* ── SCROLLABLE DISCOVERY & RESULTS AREA ── */}
      <Animated.View style={[styles.flexBody, { opacity: contentFadeAnim }]}>
        <FlatList
          data={displayedItems}
          keyExtractor={(item) => String(item.entry.id)}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          ListHeaderComponent={
            <View style={styles.listHeader}>
              {!hasQuery ? (
                <View style={styles.idleDiscoveryContainer}>
                  {/* When focused with soft keyboard visible, surface recents & prompts first */}
                  {isSearchFocused ? (
                    <>
                      <RecentSearches
                        recents={recents}
                        onSelectQuery={handleSelectRecentQuery}
                        onClear={clearRecents}
                      />
                      <SuggestedQueries onSelect={setQuery} />
                      {wotdEntry && (
                        <WordOfTheDay
                          entries={entries}
                          onPress={handleSelectEntry}
                        />
                      )}
                    </>
                  ) : (
                    <>
                      <SuggestedQueries onSelect={setQuery} />
                      {wotdEntry && (
                        <WordOfTheDay
                          entries={entries}
                          onPress={handleSelectEntry}
                        />
                      )}
                      <RecentSearches
                        recents={recents}
                        onSelectQuery={handleSelectRecentQuery}
                        onClear={clearRecents}
                      />

                      <Pressable
                        onPress={() => router.push('/(tabs)/study')}
                        accessibilityRole="button"
                        accessibilityLabel="Open daily 5-word study session"
                        style={({ pressed }) => [
                          styles.composeBanner,
                          styles.studyBanner,
                          pressed && styles.composeBannerPressed,
                        ]}
                      >
                        <View style={styles.studyBannerIcon}>
                          <MaterialIcons
                            name="school"
                            size={18}
                            color={colors.textOnLime}
                          />
                        </View>
                        <View style={styles.composeBannerText}>
                          <Text style={styles.composeBannerTitle}>
                            Daily Study · {dailyQueue.completedIds.length}/{dailyQueue.words.length}
                          </Text>
                          <Text style={styles.composeBannerSub}>
                            {learningCounts.mastered} mastered · {learningCounts.due} due for recall
                          </Text>
                        </View>
                        <MaterialIcons
                          name="chevron-right"
                          size={18}
                          color={colors.muted}
                        />
                      </Pressable>

                      <Pressable
                        onPress={() => router.push('/compose')}
                        accessibilityRole="button"
                        accessibilityLabel="Open Format and Adapt message composer"
                        style={({ pressed }) => [
                          styles.composeBanner,
                          pressed && styles.composeBannerPressed,
                        ]}
                      >
                        <View style={styles.composeBannerIcon}>
                          <MaterialIcons
                            name="translate"
                            size={18}
                            color={colors.primaryCobalt}
                          />
                        </View>
                        <View style={styles.composeBannerText}>
                          <Text style={styles.composeBannerTitle}>
                            Format & Adapt Message
                          </Text>
                          <Text style={styles.composeBannerSub}>
                            Polish rough drafts & adapt tone across Indian regions
                          </Text>
                        </View>
                        <MaterialIcons
                          name="chevron-right"
                          size={18}
                          color={colors.muted}
                        />
                      </Pressable>
                    </>
                  )}

                  {entries.length > 0 && (
                    <ExploreDictionary
                      entries={entries}
                      onViewAll={handleNavigateToLexicon}
                      onSelectEntry={handleSelectEntry}
                      excludeId={wotdEntry?.id}
                    />
                  )}
                </View>
              ) : (
                <View style={styles.sectionHeadingRow}>
                  <Text style={styles.sectionKicker} accessibilityRole="header">
                    SEARCH RESULTS
                  </Text>
                </View>
              )}
            </View>
          }
          renderItem={({ item }) => (
            <EntryCard
              entry={item.entry}
              searchResult={hasQuery ? item : undefined}
              isBookmarked={isBookmarked(item.entry.id)}
              onPress={() => handleSelectSearchResult(item)}
              onToggleBookmark={() => toggleBookmark(item.entry.id)}
            />
          )}
          ListEmptyComponent={
            // Avoid false-empty flash during 150ms debounce while results resolve
            hasQuery && !isSearching ? (
              <EmptyState
                type="no_matches"
                onClearSearch={clearQuery}
                query={query}
                onSelectSuggestion={setQuery}
              />
            ) : null
          }
        />
      </Animated.View>

      {/* First-Run Onboarding Modal Overlay (waits for Launch & Login overlays) */}
      <FirstRunWelcome
        visible={showOnboarding && !isRootOverlayActive}
        onStartExploring={handleDismissOnboarding}
        onSkip={handleDismissOnboarding}
      />
    </SafeAreaView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.canvasPaper,
    },
    flexBody: {
      flex: 1,
    },
    pinnedSearchConsole: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.sm + 2,
      backgroundColor: colors.canvasPaper,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.line,
    },
    activeMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: spacing.sm,
    },
    focusScriptHint: {
      marginTop: spacing.xs + 2,
      fontSize: typography.fontSize.caption,
      color: colors.muted,
    },
    listContent: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.huge,
    },
    listHeader: {
      paddingTop: spacing.md,
    },
    centerContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.canvasPaper,
      padding: spacing.xl,
    },
    loadingText: {
      marginTop: spacing.md,
      fontSize: typography.fontSize.body,
      color: colors.muted,
    },
    errorText: {
      fontSize: typography.fontSize.heading,
      fontWeight: typography.fontWeight.bold,
      color: colors.error,
    },
    errorSubtext: {
      marginTop: spacing.xs,
      fontSize: typography.fontSize.caption,
      color: colors.muted,
      textAlign: 'center',
    },
    sectionHeadingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.xs,
    },
    sectionKicker: {
      fontSize: typography.fontSize.badge,
      color: colors.muted,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1.1,
    },
    sectionCount: {
      fontSize: typography.fontSize.caption,
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.semibold,
      fontVariant: ['tabular-nums'],
    },
    composeBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      marginTop: spacing.md,
      marginBottom: spacing.sm,
      padding: spacing.md,
      minHeight: 56,
      backgroundColor: colors.elevatedSurface,
      borderWidth: 1,
      borderColor: colors.line,
      borderLeftWidth: 3,
      borderLeftColor: colors.primaryCobalt,
      borderRadius: borderRadius.md,
    },
    composeBannerPressed: {
      backgroundColor: colors.pressedSurface,
      transform: [{ scale: 0.99 }],
    },
    composeBannerIcon: {
      width: 36,
      height: 36,
      borderRadius: borderRadius.sm,
      backgroundColor: colors.cobaltSurface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    composeBannerText: {
      flex: 1,
      gap: 2,
    },
    composeBannerTitle: {
      fontSize: typography.fontSize.body,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
    },
    composeBannerSub: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
    },
    studyBanner: {
      borderLeftColor: colors.limeHighlight,
      marginBottom: 0,
    },
    studyBannerIcon: {
      width: 36,
      height: 36,
      borderRadius: borderRadius.sm,
      backgroundColor: colors.limeHighlight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    idleDiscoveryContainer: {
      paddingTop: spacing.xs,
    },
  });
}
