import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import {
  buildAksharaForgePuzzle,
  buildFolioFlipDeck,
  buildWordDetectiveCase,
} from '../engine/gameCabinet';
import {
  ThemeColors,
  borderRadius,
  devanagariLineHeight,
  spacing,
  touchTargets,
  typography,
} from '../theme/tokens';
import { DictionaryEntry } from '../types/dictionary';

export const GAME_CABINET_SOLVED_KEY = '@garuda:game_cabinet_solved:v1';

type ActiveGame = 'none' | 'detective' | 'flip' | 'forge';

export interface GameCabinetProps {
  entries: DictionaryEntry[];
}

export function GameCabinet({ entries }: GameCabinetProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [activeGame, setActiveGame] = useState<ActiveGame>('none');
  const [seed, setSeed] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);

  // Word Detective state
  const [clueCount, setClueCount] = useState(1);
  const [detectiveGuessId, setDetectiveGuessId] = useState<number | null>(null);

  // Folio Flip state
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedEntryIds, setMatchedEntryIds] = useState<number[]>([]);
  const [flipMisses, setFlipMisses] = useState(0);

  // Akshara Forge state
  const [placedIndices, setPlacedIndices] = useState<number[]>([]);
  const [forgeResult, setForgeResult] = useState<'idle' | 'correct' | 'wrong'>('idle');

  useEffect(() => {
    AsyncStorage.getItem(GAME_CABINET_SOLVED_KEY)
      .then((val) => {
        const num = val ? Number(val) : 0;
        if (Number.isFinite(num) && num >= 0) setSolvedCount(num);
      })
      .catch(() => {});
  }, []);

  const incrementSolved = () => {
    setSolvedCount((prev) => {
      const next = prev + 1;
      AsyncStorage.setItem(GAME_CABINET_SOLVED_KEY, String(next)).catch(() => {});
      return next;
    });
  };

  const detectiveCase = useMemo(
    () => buildWordDetectiveCase(entries, seed * 3 + 1),
    [entries, seed]
  );

  const flipDeck = useMemo(
    () => buildFolioFlipDeck(entries, seed * 5 + 2),
    [entries, seed]
  );

  const forgePuzzle = useMemo(
    () => buildAksharaForgePuzzle(entries, seed * 4 + 3),
    [entries, seed]
  );

  const resetRoundState = () => {
    setClueCount(1);
    setDetectiveGuessId(null);
    setFlippedUids([]);
    setMatchedEntryIds([]);
    setFlipMisses(0);
    setPlacedIndices([]);
    setForgeResult('idle');
  };

  const openGame = (game: ActiveGame) => {
    resetRoundState();
    setActiveGame(game);
  };

  const nextRound = () => {
    resetRoundState();
    setSeed((prev) => prev + 1);
  };

  const handleDetectiveGuess = (entryId: number) => {
    if (!detectiveCase || detectiveGuessId !== null) return;
    setDetectiveGuessId(entryId);
    if (entryId === detectiveCase.target.id) {
      incrementSolved();
    }
  };

  const handleFlipCard = (uid: string, entryId: number) => {
    if (matchedEntryIds.includes(entryId) || flippedUids.includes(uid)) return;
    if (flippedUids.length >= 2) return;

    const nextFlipped = [...flippedUids, uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      const first = flipDeck.find((c) => c.uid === nextFlipped[0]);
      const second = flipDeck.find((c) => c.uid === nextFlipped[1]);
      if (first && second && first.entryId === second.entryId) {
        const nextMatched = [...matchedEntryIds, first.entryId];
        setMatchedEntryIds(nextMatched);
        setFlippedUids([]);
        if (nextMatched.length === 6) {
          incrementSolved();
        }
      } else {
        setFlipMisses((m) => m + 1);
        setTimeout(() => {
          setFlippedUids([]);
        }, 650);
      }
    }
  };

  const handleTapPoolTile = (poolIdx: number) => {
    if (forgeResult === 'correct') return;
    if (placedIndices.includes(poolIdx)) return;
    setForgeResult('idle');
    setPlacedIndices((prev) => [...prev, poolIdx]);
  };

  const handleRemovePlacedTile = (placedPos: number) => {
    if (forgeResult === 'correct') return;
    setForgeResult('idle');
    setPlacedIndices((prev) => prev.filter((_, idx) => idx !== placedPos));
  };

  const handleCheckForge = () => {
    if (!forgePuzzle) return;
    const built = placedIndices
      .map((idx) => forgePuzzle.tilePool[idx])
      .join('');
    if (built === forgePuzzle.target.headword) {
      setForgeResult('correct');
      incrementSolved();
    } else {
      setForgeResult('wrong');
    }
  };

  if (entries.length < 6) {
    return null;
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.sectionHeader}>
        <Text style={styles.kicker}>GARUDA · STUDY DEPARTMENT</Text>
        <Text style={styles.heading} accessibilityRole="header">
          The Game Cabinet
        </Text>
        <Text style={styles.subtext}>Play with the words you collect.</Text>
      </View>

      {activeGame === 'none' ? (
        <View style={styles.cabinetList}>
          <Pressable
            onPress={() => openGame('detective')}
            accessibilityRole="button"
            accessibilityLabel="Play Word Detective"
            style={({ pressed }) => [
              styles.gameTile,
              styles.featuredTile,
              pressed && styles.pressedDetent,
            ]}
          >
            <View style={styles.tileIconCobalt}>
              <MaterialIcons name="help-outline" size={20} color={colors.primaryCobalt} />
            </View>
            <View style={styles.tileBody}>
              <Text style={styles.tileTitle}>Word Detective</Text>
              <Text style={styles.tileSub}>Solve 3-clue lexical cases</Text>
            </View>
            <MaterialIcons name="chevron-right" size={18} color={colors.muted} />
          </Pressable>

          <Pressable
            onPress={() => openGame('flip')}
            accessibilityRole="button"
            accessibilityLabel="Play Folio Flip"
            style={({ pressed }) => [
              styles.gameTile,
              pressed && styles.pressedDetent,
            ]}
          >
            <View style={styles.tileIconLime}>
              <MaterialIcons name="grid-view" size={20} color={colors.textOnLime} />
            </View>
            <View style={styles.tileBody}>
              <Text style={styles.tileTitle}>Folio Flip</Text>
              <Text style={styles.tileSub}>4×3 memory match · 6 pairs</Text>
            </View>
            <MaterialIcons name="chevron-right" size={18} color={colors.muted} />
          </Pressable>

          <Pressable
            onPress={() => openGame('forge')}
            accessibilityRole="button"
            accessibilityLabel="Play Akshara Forge"
            style={({ pressed }) => [
              styles.gameTile,
              pressed && styles.pressedDetent,
            ]}
          >
            <View style={styles.tileIconCobalt}>
              <Text style={styles.aksharaGlyph}>अ</Text>
            </View>
            <View style={styles.tileBody}>
              <Text style={styles.tileTitle}>Akshara Forge</Text>
              <Text style={styles.tileSub}>Reconstruct Devanagari words</Text>
            </View>
            <MaterialIcons name="chevron-right" size={18} color={colors.muted} />
          </Pressable>

          <View style={styles.recordFooter}>
            <Text style={styles.recordText}>
              PERSONAL GAME RECORD · {solvedCount}{' '}
              {solvedCount === 1 ? 'case' : 'cases'} solved
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.activeGameCard}>
          <View style={styles.gameTopBar}>
            <Pressable
              onPress={() => openGame('none')}
              accessibilityRole="button"
              accessibilityLabel="Back to Game Cabinet"
              style={({ pressed }) => [
                styles.backLink,
                pressed && styles.pressedDetent,
              ]}
            >
              <Text style={styles.backLinkText}>← Cabinet</Text>
            </Pressable>
            <Text style={styles.activeGameTitle}>
              {activeGame === 'detective'
                ? 'WORD DETECTIVE'
                : activeGame === 'flip'
                ? 'FOLIO FLIP'
                : 'AKSHARA FORGE'}
            </Text>
          </View>

          {/* 1. WORD DETECTIVE */}
          {activeGame === 'detective' && detectiveCase && (
            <View style={styles.gameContent}>
              <Text style={styles.promptText}>
                Identify the dictionary specimen from the clues:
              </Text>

              <View style={styles.clueList}>
                {detectiveCase.clues.slice(0, clueCount).map((clue, idx) => (
                  <View key={idx} style={styles.clueBox}>
                    <Text style={styles.clueLabel}>CLUE {idx + 1}</Text>
                    <Text style={styles.clueText}>{clue}</Text>
                  </View>
                ))}
              </View>

              {clueCount < 3 && detectiveGuessId === null && (
                <Pressable
                  onPress={() => setClueCount((c) => Math.min(c + 1, 3))}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    pressed && styles.pressedDetent,
                  ]}
                >
                  <Text style={styles.secondaryButtonText}>
                    Reveal Clue {clueCount + 1}
                  </Text>
                </Pressable>
              )}

              <View style={styles.specimenGrid}>
                {detectiveCase.candidates.map((cand) => {
                  const isTarget = cand.id === detectiveCase.target.id;
                  const isPicked = detectiveGuessId === cand.id;
                  const resolved = detectiveGuessId !== null;
                  return (
                    <Pressable
                      key={cand.id}
                      onPress={() => handleDetectiveGuess(cand.id)}
                      disabled={resolved}
                      accessibilityRole="button"
                      accessibilityLabel={`Specimen ${cand.headword}`}
                      style={({ pressed }) => [
                        styles.specimenOption,
                        resolved && isTarget && styles.optionCorrect,
                        resolved && isPicked && !isTarget && styles.optionWrong,
                        pressed && !resolved && styles.pressedDetent,
                      ]}
                    >
                      <Text
                        style={[
                          styles.specimenHeadword,
                          { lineHeight: devanagariLineHeight(22) },
                        ]}
                      >
                        {cand.headword}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {detectiveGuessId !== null && (
                <View style={styles.explanationBox}>
                  <Text style={styles.explanationTitle}>
                    {detectiveGuessId === detectiveCase.target.id
                      ? 'Case Solved ✓'
                      : `Answer: ${detectiveCase.target.headword}`}
                  </Text>
                  <Text style={styles.explanationText}>
                    {detectiveCase.target.transliteration} ({detectiveCase.target.pos}) —{' '}
                    {detectiveCase.target.meanings.join(', ')}
                  </Text>
                  <Pressable
                    onPress={nextRound}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.primaryButton,
                      pressed && styles.pressedDetent,
                    ]}
                  >
                    <Text style={styles.primaryButtonText}>Next Case →</Text>
                  </Pressable>
                </View>
              )}
            </View>
          )}

          {/* 2. FOLIO FLIP */}
          {activeGame === 'flip' && (
            <View style={styles.gameContent}>
              <Text style={styles.promptText}>
                Match 6 Devanagari words with their meanings ({matchedEntryIds.length}/6 · {flipMisses} misses)
              </Text>

              <View style={styles.flipGrid}>
                {flipDeck.map((card) => {
                  const isMatched = matchedEntryIds.includes(card.entryId);
                  const isFaceUp = isMatched || flippedUids.includes(card.uid);
                  return (
                    <Pressable
                      key={card.uid}
                      onPress={() => handleFlipCard(card.uid, card.entryId)}
                      accessibilityRole="button"
                      accessibilityLabel={
                        isFaceUp ? card.label : 'Hidden specimen tile'
                      }
                      style={({ pressed }) => [
                        styles.flipCell,
                        isFaceUp && styles.flipCellOpen,
                        isMatched && styles.flipCellMatched,
                        pressed && !isFaceUp && styles.pressedDetent,
                      ]}
                    >
                      <Text
                        numberOfLines={2}
                        style={[
                          styles.flipCellText,
                          isMatched && styles.flipCellMatchedText,
                          card.kind === 'headword' &&
                            isFaceUp && { lineHeight: devanagariLineHeight(15) },
                        ]}
                      >
                        {isFaceUp ? card.label : 'ग'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {matchedEntryIds.length === 6 && (
                <Pressable
                  onPress={nextRound}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && styles.pressedDetent,
                  ]}
                >
                  <Text style={styles.primaryButtonText}>Play Again →</Text>
                </Pressable>
              )}
            </View>
          )}

          {/* 3. AKSHARA FORGE */}
          {activeGame === 'forge' && forgePuzzle && (
            <View style={styles.gameContent}>
              <Text style={styles.promptText}>
                Build the word meaning &ldquo;{forgePuzzle.target.meanings[0]}&rdquo; (
                {forgePuzzle.target.transliteration}):
              </Text>

              {/* Answer Area */}
              <View style={styles.answerArea}>
                {placedIndices.length === 0 ? (
                  <Text style={styles.answerPlaceholder}>
                    Tap akshara tiles below to build
                  </Text>
                ) : (
                  placedIndices.map((poolIdx, pos) => (
                    <Pressable
                      key={`${poolIdx}-${pos}`}
                      onPress={() => handleRemovePlacedTile(pos)}
                      accessibilityRole="button"
                      style={styles.placedTile}
                    >
                      <Text
                        style={[
                          styles.tileText,
                          { lineHeight: devanagariLineHeight(22) },
                        ]}
                      >
                        {forgePuzzle.tilePool[poolIdx]}
                      </Text>
                    </Pressable>
                  ))
                )}
              </View>

              {/* Available Pool */}
              <View style={styles.poolRow}>
                {forgePuzzle.tilePool.map((akshara, idx) => {
                  const used = placedIndices.includes(idx);
                  return (
                    <Pressable
                      key={`${akshara}-${idx}`}
                      onPress={() => handleTapPoolTile(idx)}
                      disabled={used}
                      accessibilityRole="button"
                      accessibilityLabel={`Akshara tile ${akshara}`}
                      style={({ pressed }) => [
                        styles.poolTile,
                        used && styles.poolTileUsed,
                        pressed && !used && styles.pressedDetent,
                      ]}
                    >
                      <Text
                        style={[
                          styles.tileText,
                          used && styles.poolTileUsedText,
                          { lineHeight: devanagariLineHeight(22) },
                        ]}
                      >
                        {akshara}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {forgeResult === 'correct' ? (
                <View style={styles.explanationBox}>
                  <Text style={styles.explanationTitle}>
                    Forged: {forgePuzzle.target.headword} ✓
                  </Text>
                  <Pressable
                    onPress={nextRound}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.primaryButton,
                      pressed && styles.pressedDetent,
                    ]}
                  >
                    <Text style={styles.primaryButtonText}>Next Word →</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.forgeActions}>
                  {forgeResult === 'wrong' && (
                    <Text style={styles.wrongNote}>
                      Not quite — tap a placed tile to adjust.
                    </Text>
                  )}
                  <Pressable
                    onPress={handleCheckForge}
                    disabled={placedIndices.length === 0}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.primaryButton,
                      placedIndices.length === 0 && styles.buttonDisabled,
                      pressed && styles.pressedDetent,
                    ]}
                  >
                    <Text style={styles.primaryButtonText}>Check Word</Text>
                  </Pressable>
                </View>
              )}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    wrapper: {
      marginTop: spacing.xxl,
      paddingTop: spacing.xl,
      borderTopWidth: 1,
      borderTopColor: colors.line,
    },
    sectionHeader: {
      marginBottom: spacing.md,
    },
    kicker: {
      fontSize: typography.fontSize.badge,
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1.2,
    },
    heading: {
      fontSize: typography.fontSize.heading + 2,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
      marginTop: 2,
    },
    subtext: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
      marginTop: 2,
    },
    cabinetList: {
      gap: spacing.sm,
    },
    gameTile: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: colors.elevatedSurface,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.md,
      padding: spacing.md,
      minHeight: 64,
    },
    featuredTile: {
      borderLeftWidth: 3,
      borderLeftColor: colors.primaryCobalt,
    },
    tileIconCobalt: {
      width: 38,
      height: 38,
      borderRadius: borderRadius.sm,
      backgroundColor: colors.cobaltSurface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tileIconLime: {
      width: 38,
      height: 38,
      borderRadius: borderRadius.sm,
      backgroundColor: colors.limeHighlight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    aksharaGlyph: {
      fontSize: 18,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryCobalt,
    },
    tileBody: {
      flex: 1,
      gap: 2,
    },
    tileTitle: {
      fontSize: typography.fontSize.body,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
    },
    tileSub: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
    },
    recordFooter: {
      paddingTop: spacing.xs,
      alignItems: 'center',
    },
    recordText: {
      fontSize: typography.fontSize.badge - 1,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 0.8,
      color: colors.muted,
    },
    activeGameCard: {
      backgroundColor: colors.elevatedSurface,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.md,
      padding: spacing.lg,
      gap: spacing.md,
    },
    gameTopBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingBottom: spacing.xs,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.line,
    },
    backLink: {
      minHeight: 36,
      justifyContent: 'center',
      paddingRight: spacing.sm,
    },
    backLinkText: {
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryCobalt,
    },
    activeGameTitle: {
      fontSize: typography.fontSize.badge,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1,
      color: colors.muted,
    },
    gameContent: {
      gap: spacing.md,
    },
    promptText: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
      fontWeight: typography.fontWeight.semibold,
    },
    clueList: {
      gap: spacing.xs,
    },
    clueBox: {
      backgroundColor: colors.paperDeep,
      borderLeftWidth: 3,
      borderLeftColor: colors.limeHighlight,
      padding: spacing.sm + 2,
      borderRadius: borderRadius.xs,
      gap: 2,
    },
    clueLabel: {
      fontSize: 9,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 0.8,
      color: colors.primaryCobalt,
    },
    clueText: {
      fontSize: typography.fontSize.body,
      color: colors.primaryText,
    },
    specimenGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    specimenOption: {
      width: '48%',
      minHeight: 54,
      backgroundColor: colors.paperDeep,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.sm,
    },
    specimenHeadword: {
      fontSize: 20,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
    },
    optionCorrect: {
      borderColor: colors.semanticEmerald,
      backgroundColor: colors.elevatedSurface,
    },
    optionWrong: {
      borderColor: colors.warningAmber,
      backgroundColor: colors.amberSurface,
    },
    explanationBox: {
      backgroundColor: colors.cobaltSurface,
      padding: spacing.md,
      borderRadius: borderRadius.sm,
      gap: spacing.xs,
    },
    explanationTitle: {
      fontSize: typography.fontSize.body,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryCobalt,
    },
    explanationText: {
      fontSize: typography.fontSize.caption,
      color: colors.primaryText,
      lineHeight: 18,
    },
    flipGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    flipCell: {
      width: '31%',
      minHeight: 62,
      backgroundColor: colors.paperDeep,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 6,
    },
    flipCellOpen: {
      backgroundColor: colors.cobaltSurface,
      borderColor: colors.primaryCobalt,
    },
    flipCellMatched: {
      backgroundColor: colors.limeHighlight,
      borderColor: colors.limeHighlight,
    },
    flipCellText: {
      fontSize: 13,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
      textAlign: 'center',
    },
    flipCellMatchedText: {
      color: colors.textOnLime,
    },
    answerArea: {
      minHeight: 64,
      borderWidth: 1,
      borderColor: colors.line,
      borderStyle: 'dashed',
      borderRadius: borderRadius.sm,
      backgroundColor: colors.paperDeep,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      padding: spacing.sm,
    },
    answerPlaceholder: {
      fontSize: typography.fontSize.caption,
      color: colors.muted,
    },
    placedTile: {
      minWidth: 44,
      minHeight: 44,
      paddingHorizontal: 12,
      backgroundColor: colors.cobaltSurface,
      borderWidth: 1,
      borderColor: colors.primaryCobalt,
      borderRadius: borderRadius.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    poolRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 8,
    },
    poolTile: {
      minWidth: 48,
      minHeight: 48,
      paddingHorizontal: 14,
      backgroundColor: colors.elevatedSurface,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    poolTileUsed: {
      opacity: 0.35,
    },
    poolTileUsedText: {
      color: colors.muted,
    },
    tileText: {
      fontSize: 20,
      fontWeight: typography.fontWeight.bold,
      color: colors.primaryText,
    },
    forgeActions: {
      gap: spacing.xs,
    },
    wrongNote: {
      fontSize: typography.fontSize.caption,
      color: colors.warningAmber,
      textAlign: 'center',
    },
    primaryButton: {
      minHeight: touchTargets.androidRecommended,
      backgroundColor: colors.primaryCobalt,
      borderRadius: borderRadius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
    },
    primaryButtonText: {
      color: colors.onPrimary,
      fontSize: typography.fontSize.body,
      fontWeight: typography.fontWeight.bold,
    },
    secondaryButton: {
      minHeight: 42,
      borderWidth: 1,
      borderColor: colors.primaryCobalt,
      borderRadius: borderRadius.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    secondaryButtonText: {
      color: colors.primaryCobalt,
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.bold,
    },
    buttonDisabled: {
      opacity: 0.45,
    },
    pressedDetent: {
      opacity: 0.85,
      transform: [{ scale: 0.975 }],
    },
  });
