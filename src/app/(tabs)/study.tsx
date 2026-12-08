import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '../../components/AppHeader';
import { GameCabinet } from '../../components/GameCabinet';
import { useReadingSize, useTheme } from '../../context/ThemeContext';
import { getDistractorMeanings } from '../../engine/dailySelection';
import { isWeakWord } from '../../engine/spacedRepetition';
import { useBookmarks } from '../../hooks/useBookmarks';
import { useDictionary } from '../../hooks/useDictionary';
import { useLearning } from '../../hooks/useLearning';
import { useReducedMotion } from '../../theme/motion';
import {
  ThemeColors,
  borderRadius,
  devanagariLineHeight,
  spacing,
  touchTargets,
  typography,
} from '../../theme/tokens';
import { DictionaryEntry } from '../../types/dictionary';
import { ReviewQuality } from '../../types/learning';

type StudyMode = 'daily' | 'weak';

function buildDeterministicOptions(
  target: DictionaryEntry,
  allEntries: DictionaryEntry[]
): string[] {
  const correct = target.meanings[0] ?? '';
  const distractors = getDistractorMeanings(target, allEntries, 3);
  const combined = [correct, ...distractors];
  const shift = target.id % combined.length;
  return [...combined.slice(shift), ...combined.slice(0, shift)];
}

export default function StudyScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { devanagariScale } = useReadingSize();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const { entries, isLoading: isDictLoading } = useDictionary();
  const { bookmarks } = useBookmarks();
  const {
    state,
    isLoading: isLearningLoading,
    getCounts,
    getDailyQueue,
    recordReview,
  } = useLearning();

  const [mode, setMode] = useState<StudyMode>('daily');
  const [weakIndex, setWeakIndex] = useState(0);
  const [weakDoneIds, setWeakDoneIds] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [contextRevealed, setContextRevealed] = useState(false);

  const cardAnim = useRef(new Animated.Value(1)).current;

  const counts = useMemo(() => getCounts(entries), [getCounts, entries]);
  const dailyQueue = useMemo(
    () => getDailyQueue(entries, bookmarks),
    [getDailyQueue, entries, bookmarks]
  );

  const weakWords = useMemo(
    () =>
      entries.filter((e) => isWeakWord(state.progressById[String(e.id)])),
    [entries, state.progressById]
  );

  const activeWords = mode === 'daily' ? dailyQueue.words : weakWords;
  const sessionIds = useMemo(
    () => dailyQueue.words.map((w) => w.id),
    [dailyQueue.words]
  );

  // Determine current card for Daily mode (first uncompleted word) or Weak mode
  const currentDailyIndex = useMemo(() => {
    const completedSet = new Set(dailyQueue.completedIds);
    return dailyQueue.words.findIndex((w) => !completedSet.has(w.id));
  }, [dailyQueue.words, dailyQueue.completedIds]);

  const activeIndex = mode === 'daily' ? currentDailyIndex : weakIndex;
  const isComplete =
    mode === 'daily'
      ? dailyQueue.isSessionComplete
      : weakWords.length === 0 || weakIndex >= weakWords.length;

  const currentWord =
    !isComplete && activeIndex >= 0 && activeIndex < activeWords.length
      ? activeWords[activeIndex]
      : null;

  const isContextualCard = activeIndex % 2 === 1;

  const matchOptions = useMemo(() => {
    if (!currentWord) return [];
    return buildDeterministicOptions(currentWord, entries);
  }, [currentWord, entries]);

  useEffect(() => {
    setSelectedOption(null);
    setContextRevealed(false);
    if (reducedMotion) {
      cardAnim.setValue(1);
      return;
    }
    cardAnim.setValue(0);
    const anim = Animated.timing(cardAnim, {
      toValue: 1,
      duration: 200,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [currentWord?.id, mode, reducedMotion, cardAnim]);

  const handleSelectMeaningOption = async (option: string) => {
    if (!currentWord || selectedOption !== null) return;
    setSelectedOption(option);
  };

  const handleConfirmMeaningMatch = async () => {
    if (!currentWord || selectedOption === null) return;
    const isCorrect = selectedOption === (currentWord.meanings[0] ?? '');
    const quality: ReviewQuality = isCorrect ? 'good' : 'again';
    await recordReview(currentWord.id, quality, sessionIds);

    if (mode === 'weak') {
      setWeakDoneIds((prev) =>
        prev.includes(currentWord.id) ? prev : [...prev, currentWord.id]
      );
      setWeakIndex((prev) => prev + 1);
    }
  };

  const handleRateContextual = async (quality: ReviewQuality) => {
    if (!currentWord) return;
    await recordReview(currentWord.id, quality, sessionIds);

    if (mode === 'weak') {
      setWeakDoneIds((prev) =>
        prev.includes(currentWord.id) ? prev : [...prev, currentWord.id]
      );
      setWeakIndex((prev) => prev + 1);
    }
  };

  const handleSwitchMode = (nextMode: StudyMode) => {
    setMode(nextMode);
    setWeakIndex(0);
    setWeakDoneIds([]);
    setSelectedOption(null);
    setContextRevealed(false);
  };

  if (isDictLoading || isLearningLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
        <AppHeader totalCount={entries.length || 70} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primaryCobalt} />
          <Text style={styles.loadingText}>Preparing study session...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const completedCount =
    mode === 'daily' ? dailyQueue.completedIds.length : weakDoneIds.length;
  const totalSessionCount = activeWords.length || 1;
  const progressRatio = Math.min(completedCount / totalSessionCount, 1);

  const headwordSize = Math.round(38 * devanagariScale);
  const headwordLineHeight = devanagariLineHeight(headwordSize);

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <AppHeader totalCount={entries.length || 70} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Study Dashboard Header */}
        <View style={styles.headerBlock}>
          <View style={styles.titleRow}>
            <View>
              <Text style={styles.kicker}>DAILY RECALL</Text>
              <Text style={styles.title} accessibilityRole="header">
                Study Session
              </Text>
            </View>
            <View style={styles.progressBadge}>
              <Text style={styles.progressBadgeText}>
                {completedCount} / {activeWords.length}
              </Text>
            </View>
          </View>

          {/* Lime Progress Rule */}
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.round(progressRatio * 100)}%` },
              ]}
            />
          </View>

          {/* Mode Pills: Daily 5-Word vs Weak-Word Review */}
          <View style={styles.modeRow}>
            <Pressable
              onPress={() => handleSwitchMode('daily')}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === 'daily' }}
              style={({ pressed }) => [
                styles.modePill,
                mode === 'daily' && styles.modePillSelected,
                pressed && styles.pressedDetent,
              ]}
            >
              <Text
                style={[
                  styles.modePillText,
                  mode === 'daily' && styles.modePillTextSelected,
                ]}
              >
                5-Word Daily
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleSwitchMode('weak')}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === 'weak' }}
              style={({ pressed }) => [
                styles.modePill,
                mode === 'weak' && styles.modePillSelected,
                pressed && styles.pressedDetent,
              ]}
            >
              <Text
                style={[
                  styles.modePillText,
                  mode === 'weak' && styles.modePillTextSelected,
                ]}
              >
                Weak Words ({counts.weak})
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Active Recall Card OR Session Ledger */}
        {currentWord ? (
          <Animated.View
            style={[
              styles.card,
              {
                opacity: cardAnim,
                transform: [
                  {
                    translateY: cardAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [10, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.cardMetaRow}>
              <Text style={styles.cardTypeBadge}>
                {isContextualCard ? 'CONTEXTUAL RECALL' : 'MEANING MATCH'}
              </Text>
              <Text style={styles.cardPos}>{currentWord.pos}</Text>
            </View>

            {!isContextualCard ? (
              <>
                <Text
                  style={[
                    styles.headword,
                    { fontSize: headwordSize, lineHeight: headwordLineHeight },
                  ]}
                >
                  {currentWord.headword}
                </Text>
                <Text style={styles.transliteration}>
                  {currentWord.transliteration}
                </Text>

                <Text style={styles.promptLabel}>
                  Select the matching English meaning:
                </Text>

                <View style={styles.optionsList}>
                  {matchOptions.map((option) => {
                    const isSelected = selectedOption === option;
                    const isCorrect = option === (currentWord.meanings[0] ?? '');
                    const showResult = selectedOption !== null;
                    return (
                      <Pressable
                        key={option}
                        onPress={() => handleSelectMeaningOption(option)}
                        disabled={selectedOption !== null}
                        accessibilityRole="button"
                        accessibilityLabel={`Meaning option: ${option}`}
                        style={({ pressed }) => [
                          styles.optionButton,
                          showResult && isCorrect && styles.optionCorrect,
                          showResult &&
                            isSelected &&
                            !isCorrect &&
                            styles.optionIncorrect,
                          pressed && !showResult && styles.pressedDetent,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            showResult && isCorrect && styles.optionCorrectText,
                          ]}
                        >
                          {option}
                        </Text>
                        {showResult && isCorrect && (
                          <MaterialIcons
                            name="check-circle"
                            size={18}
                            color={colors.semanticEmerald}
                          />
                        )}
                        {showResult && isSelected && !isCorrect && (
                          <MaterialIcons
                            name="cancel"
                            size={18}
                            color={colors.warningAmber}
                          />
                        )}
                      </Pressable>
                    );
                  })}
                </View>

                {selectedOption !== null && (
                  <Pressable
                    onPress={handleConfirmMeaningMatch}
                    accessibilityRole="button"
                    accessibilityLabel="Continue to next study word"
                    style={({ pressed }) => [
                      styles.primaryButton,
                      pressed && styles.pressedDetent,
                    ]}
                  >
                    <Text style={styles.primaryButtonText}>Continue →</Text>
                  </Pressable>
                )}
              </>
            ) : (
              <>
                <Text style={styles.promptLabel}>
                  Recall the meaning from this Hindi context:
                </Text>

                <View style={styles.contextQuoteBox}>
                  <Text
                    style={[
                      styles.contextSentence,
                      { lineHeight: devanagariLineHeight(20) },
                    ]}
                  >
                    {currentWord.example}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.headwordCompact,
                    { lineHeight: devanagariLineHeight(28) },
                  ]}
                >
                  {currentWord.headword} · {currentWord.transliteration}
                </Text>

                {!contextRevealed ? (
                  <Pressable
                    onPress={() => setContextRevealed(true)}
                    accessibilityRole="button"
                    accessibilityLabel="Reveal meaning"
                    style={({ pressed }) => [
                      styles.primaryButton,
                      pressed && styles.pressedDetent,
                    ]}
                  >
                    <Text style={styles.primaryButtonText}>Reveal Meaning</Text>
                  </Pressable>
                ) : (
                  <View style={styles.revealBlock}>
                    <Text style={styles.revealedMeaning}>
                      {currentWord.meanings.join(' · ')}
                    </Text>

                    <Text style={styles.ratingPrompt}>
                      How well did you recall this word?
                    </Text>
                    <View style={styles.ratingRow}>
                      <Pressable
                        onPress={() => handleRateContextual('again')}
                        accessibilityRole="button"
                        accessibilityLabel="Rate missed"
                        style={({ pressed }) => [
                          styles.rateButton,
                          styles.rateAgain,
                          pressed && styles.pressedDetent,
                        ]}
                      >
                        <Text style={styles.rateAgainText}>Missed</Text>
                      </Pressable>

                      <Pressable
                        onPress={() => handleRateContextual('good')}
                        accessibilityRole="button"
                        accessibilityLabel="Rate recalled"
                        style={({ pressed }) => [
                          styles.rateButton,
                          styles.rateGood,
                          pressed && styles.pressedDetent,
                        ]}
                      >
                        <Text style={styles.rateGoodText}>Recalled</Text>
                      </Pressable>

                      <Pressable
                        onPress={() => handleRateContextual('easy')}
                        accessibilityRole="button"
                        accessibilityLabel="Rate easy"
                        style={({ pressed }) => [
                          styles.rateButton,
                          styles.rateEasy,
                          pressed && styles.pressedDetent,
                        ]}
                      >
                        <Text style={styles.rateEasyText}>Easy</Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </>
            )}
          </Animated.View>
        ) : mode === 'weak' && weakWords.length === 0 ? (
          <View style={styles.ledgerCard}>
            <MaterialIcons
              name="verified"
              size={28}
              color={colors.semanticEmerald}
            />
            <Text style={styles.ledgerTitle}>No weak words right now</Text>
            <Text style={styles.ledgerSub}>
              Words you miss during Daily Recall will appear here for focused practice.
            </Text>
            <Pressable
              onPress={() => handleSwitchMode('daily')}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressedDetent,
              ]}
            >
              <Text style={styles.primaryButtonText}>Back to 5-Word Daily</Text>
            </Pressable>
          </View>
        ) : (
          /* Session Ledger (Completion Summary) */
          <View style={styles.ledgerCard}>
            <View style={styles.ledgerHeaderRow}>
              <View>
                <Text style={styles.kicker}>SESSION LEDGER</Text>
                <Text style={styles.ledgerTitle}>
                  Today&rsquo;s 5-Word Session Complete
                </Text>
              </View>
              <View style={styles.ledgerScorePill}>
                <Text style={styles.ledgerScoreText}>
                  {dailyQueue.correctIds.length}/{dailyQueue.words.length} Recalled
                </Text>
              </View>
            </View>

            <View style={styles.ledgerRows}>
              {dailyQueue.words.map((word) => {
                const isWeak = dailyQueue.weakIds.includes(word.id);
                return (
                  <Pressable
                    key={word.id}
                    onPress={() =>
                      router.push({
                        pathname: '/entry/[id]',
                        params: { id: String(word.id) },
                      })
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`Inspect ${word.headword}`}
                    style={({ pressed }) => [
                      styles.ledgerRow,
                      pressed && styles.pressedDetent,
                    ]}
                  >
                    <View style={styles.ledgerWordCol}>
                      <Text
                        style={[
                          styles.ledgerHeadword,
                          { lineHeight: devanagariLineHeight(20) },
                        ]}
                      >
                        {word.headword}
                      </Text>
                      <Text style={styles.ledgerMeaning} numberOfLines={1}>
                        {word.transliteration} · {word.meanings[0]}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusChip,
                        isWeak ? styles.statusChipWeak : styles.statusChipGood,
                      ]}
                    >
                      <Text
                        style={
                          isWeak
                            ? styles.statusChipWeakText
                            : styles.statusChipGoodText
                        }
                      >
                        {isWeak ? 'Review' : 'Recalled'}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {counts.weak > 0 && (
              <Pressable
                onPress={() => handleSwitchMode('weak')}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.pressedDetent,
                ]}
              >
                <Text style={styles.primaryButtonText}>
                  Drill {counts.weak} Weak {counts.weak === 1 ? 'Word' : 'Words'} →
                </Text>
              </Pressable>
            )}
          </View>
        )}

        {/* The Game Cabinet */}
        <GameCabinet entries={entries} />
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.canvasPaper,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.huge,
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
    headerBlock: {
      marginBottom: spacing.lg,
      gap: spacing.sm,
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
    progressBadge: {
      backgroundColor: colors.limeHighlight,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: borderRadius.pill,
    },
    progressBadgeText: {
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.bold,
      color: colors.textOnLime,
      fontVariant: ['tabular-nums'],
    },
    progressTrack: {
      height: 4,
      backgroundColor: colors.line,
      borderRadius: 2,
      overflow: 'hidden',
    },
    progressFill: {
      height: 4,
      backgroundColor: colors.limeHighlight,
    },
    modeRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginTop: spacing.xs,
    },
    modePill: {
      minHeight: 40,
      paddingHorizontal: spacing.md,
      borderRadius: borderRadius.pill,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.elevatedSurface,
      justifyContent: 'center',
      alignItems: 'center',
    },
    modePillSelected: {
      borderColor: colors.primaryCobalt,
      backgroundColor: colors.cobaltSurface,
    },
    modePillText: {
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.semibold,
      color: colors.muted,
    },
    modePillTextSelected: {
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.bold,
    },
    card: {
      backgroundColor: colors.elevatedSurface,
      borderWidth: 1,
      borderColor: colors.line,
      borderTopWidth: 3,
      borderTopColor: colors.primaryCobalt,
      borderRadius: borderRadius.md,
      padding: spacing.xl,
      gap: spacing.md,
    },
    cardMetaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    cardTypeBadge: {
      fontSize: typography.fontSize.badge - 1,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1,
      color: colors.primaryCobalt,
    },
    cardPos: {
      fontSize: typography.fontSize.badge,
      color: colors.muted,
      fontWeight: typography.fontWeight.semibold,
      textTransform: 'uppercase',
    },
    headword: {
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
    },
    headwordCompact: {
      fontSize: 22,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
    },
    transliteration: {
      fontSize: typography.fontSize.bodyLarge,
      color: colors.phoneticViolet,
      fontFamily: 'monospace',
      marginTop: -spacing.xs,
    },
    promptLabel: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
      fontWeight: typography.fontWeight.semibold,
    },
    optionsList: {
      gap: spacing.sm,
    },
    optionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: touchTargets.androidRecommended,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.sm,
      backgroundColor: colors.paperDeep,
    },
    optionCorrect: {
      borderColor: colors.semanticEmerald,
      backgroundColor: colors.elevatedSurface,
    },
    optionIncorrect: {
      borderColor: colors.warningAmber,
      backgroundColor: colors.amberSurface,
    },
    optionText: {
      flex: 1,
      fontSize: typography.fontSize.body,
      fontWeight: typography.fontWeight.medium,
      color: colors.primaryText,
    },
    optionCorrectText: {
      color: colors.semanticEmerald,
      fontWeight: typography.fontWeight.bold,
    },
    contextQuoteBox: {
      backgroundColor: colors.paperDeep,
      borderLeftWidth: 3,
      borderLeftColor: colors.limeHighlight,
      padding: spacing.md,
      borderRadius: borderRadius.sm,
    },
    contextSentence: {
      fontSize: typography.fontSize.subheading,
      color: colors.primaryText,
    },
    revealBlock: {
      gap: spacing.md,
      paddingTop: spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.line,
    },
    revealedMeaning: {
      fontSize: typography.fontSize.heading,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryCobalt,
    },
    ratingPrompt: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
    },
    ratingRow: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    rateButton: {
      flex: 1,
      minHeight: touchTargets.androidRecommended,
      borderRadius: borderRadius.sm,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rateAgain: {
      borderColor: colors.warningAmber,
      backgroundColor: colors.amberSurface,
    },
    rateAgainText: {
      color: colors.warningAmber,
      fontWeight: typography.fontWeight.bold,
      fontSize: typography.fontSize.caption,
    },
    rateGood: {
      borderColor: colors.primaryCobalt,
      backgroundColor: colors.cobaltSurface,
    },
    rateGoodText: {
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.bold,
      fontSize: typography.fontSize.caption,
    },
    rateEasy: {
      borderColor: colors.limeHighlight,
      backgroundColor: colors.limeHighlight,
    },
    rateEasyText: {
      color: colors.textOnLime,
      fontWeight: typography.fontWeight.bold,
      fontSize: typography.fontSize.caption,
    },
    primaryButton: {
      minHeight: touchTargets.androidRecommended,
      backgroundColor: colors.primaryCobalt,
      borderRadius: borderRadius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
      marginTop: spacing.xs,
    },
    primaryButtonText: {
      color: colors.onPrimary,
      fontSize: typography.fontSize.body,
      fontWeight: typography.fontWeight.bold,
    },
    ledgerCard: {
      backgroundColor: colors.elevatedSurface,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.md,
      padding: spacing.xl,
      gap: spacing.md,
    },
    ledgerHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: spacing.sm,
    },
    ledgerTitle: {
      fontSize: typography.fontSize.heading,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
      marginTop: 2,
    },
    ledgerSub: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
      lineHeight: 18,
    },
    ledgerScorePill: {
      backgroundColor: colors.limeHighlight,
      paddingHorizontal: spacing.sm + 2,
      paddingVertical: 4,
      borderRadius: borderRadius.pill,
    },
    ledgerScoreText: {
      fontSize: typography.fontSize.badge,
      fontWeight: typography.fontWeight.bold,
      color: colors.textOnLime,
    },
    ledgerRows: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.line,
    },
    ledgerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: spacing.sm + 2,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.line,
      minHeight: 52,
      gap: spacing.sm,
    },
    ledgerWordCol: {
      flex: 1,
      gap: 2,
    },
    ledgerHeadword: {
      fontSize: 20,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
    },
    ledgerMeaning: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
    },
    statusChip: {
      paddingHorizontal: spacing.sm + 2,
      paddingVertical: 4,
      borderRadius: borderRadius.xs,
    },
    statusChipGood: {
      backgroundColor: colors.cobaltSurface,
    },
    statusChipGoodText: {
      color: colors.primaryCobalt,
      fontSize: typography.fontSize.badge,
      fontWeight: typography.fontWeight.bold,
    },
    statusChipWeak: {
      backgroundColor: colors.amberSurface,
    },
    statusChipWeakText: {
      color: colors.warningAmber,
      fontSize: typography.fontSize.badge,
      fontWeight: typography.fontWeight.bold,
    },
    pressedDetent: {
      opacity: 0.85,
      transform: [{ scale: 0.975 }],
    },
  });
