import { useCallback, useEffect, useState } from 'react';
import {
  DAILY_SESSION_SIZE,
  getLocalDateKey,
  selectDailyStudyWords,
} from '../engine/dailySelection';
import {
  computeMasteryCounts,
  computeNextProgress,
  getDefaultWordProgress,
} from '../engine/spacedRepetition';
import {
  createEmptyLearningState,
  getLearningState,
  resetLearningState,
  saveLearningState,
} from '../storage/learning';
import { DictionaryEntry } from '../types/dictionary';
import {
  DailySessionRecord,
  LearningState,
  MasteryCounts,
  MasteryState,
  ReviewQuality,
  WordProgress,
} from '../types/learning';

export interface MonthlyActivityDay {
  dateKey: string;
  reviewedCount: number;
  sessionCompleted: boolean;
}

export interface DailyQueueResult {
  dateKey: string;
  words: DictionaryEntry[];
  completedIds: number[];
  correctIds: number[];
  weakIds: number[];
  isSessionComplete: boolean;
}

type LearningListener = (nextState: LearningState) => void;
const learningListeners = new Set<LearningListener>();

function broadcastLearningState(next: LearningState): void {
  learningListeners.forEach((listener) => listener(next));
}

export function useLearning() {
  const [state, setState] = useState<LearningState>(() =>
    createEmptyLearningState()
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const listener: LearningListener = (next) => {
      if (mounted) {
        setState(next);
        setIsLoading(false);
      }
    };
    learningListeners.add(listener);

    getLearningState().then((loaded) => {
      if (mounted) {
        setState(loaded);
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
      learningListeners.delete(listener);
    };
  }, []);

  const getWordProgress = useCallback(
    (entryId: number): WordProgress => {
      return (
        state.progressById[String(entryId)] ?? getDefaultWordProgress(entryId)
      );
    },
    [state.progressById]
  );

  const getWordMastery = useCallback(
    (entryId: number): MasteryState => {
      return state.progressById[String(entryId)]?.mastery ?? 'unseen';
    },
    [state.progressById]
  );

  const getCounts = useCallback(
    (entries: DictionaryEntry[], now: Date = new Date()): MasteryCounts => {
      return computeMasteryCounts(entries, state.progressById, now);
    },
    [state.progressById]
  );

  const getDailyQueue = useCallback(
    (
      entries: DictionaryEntry[],
      bookmarkedIds: number[],
      now: Date = new Date()
    ): DailyQueueResult => {
      const dateKey = getLocalDateKey(now);
      const existingSession = state.dailySessions[dateKey];

      let words: DictionaryEntry[];
      if (existingSession && existingSession.wordIds.length > 0) {
        const entryMap = new Map(entries.map((e) => [e.id, e]));
        words = existingSession.wordIds
          .map((id) => entryMap.get(id))
          .filter((e): e is DictionaryEntry => Boolean(e));
      } else {
        words = selectDailyStudyWords(
          entries,
          state.progressById,
          bookmarkedIds,
          now,
          DAILY_SESSION_SIZE
        );
      }

      const completedIds = existingSession?.completedIds ?? [];
      const correctIds = existingSession?.correctIds ?? [];
      const weakIds = existingSession?.weakIds ?? [];
      const isSessionComplete =
        words.length > 0 && completedIds.length >= words.length;

      return {
        dateKey,
        words,
        completedIds,
        correctIds,
        weakIds,
        isSessionComplete,
      };
    },
    [state.dailySessions, state.progressById]
  );

  const recordReview = useCallback(
    async (
      entryId: number,
      quality: ReviewQuality,
      sessionWordIds?: number[],
      now: Date = new Date()
    ): Promise<void> => {
      const latest = await getLearningState();
      const dateKey = getLocalDateKey(now);

      const prevProgress = latest.progressById[String(entryId)];
      const nextProgress = computeNextProgress(
        prevProgress,
        entryId,
        quality,
        now
      );

      const prevSession: DailySessionRecord = latest.dailySessions[dateKey] ?? {
        dateKey,
        wordIds: sessionWordIds ?? [entryId],
        completedIds: [],
        correctIds: [],
        weakIds: [],
        completedAt: null,
      };

      const wordIds =
        prevSession.wordIds.length > 0
          ? prevSession.wordIds
          : sessionWordIds ?? [entryId];

      const completedSet = new Set(prevSession.completedIds);
      completedSet.add(entryId);

      const correctSet = new Set(prevSession.correctIds);
      const weakSet = new Set(prevSession.weakIds);
      if (quality === 'again') {
        weakSet.add(entryId);
        correctSet.delete(entryId);
      } else {
        correctSet.add(entryId);
        weakSet.delete(entryId);
      }

      const completedIds = Array.from(completedSet);
      const isDone = wordIds.length > 0 && completedIds.length >= wordIds.length;

      const nextSession: DailySessionRecord = {
        dateKey,
        wordIds,
        completedIds,
        correctIds: Array.from(correctSet),
        weakIds: Array.from(weakSet),
        completedAt:
          prevSession.completedAt ?? (isDone ? now.toISOString() : null),
      };

      const nextState: LearningState = {
        progressById: {
          ...latest.progressById,
          [String(entryId)]: nextProgress,
        },
        dailySessions: {
          ...latest.dailySessions,
          [dateKey]: nextSession,
        },
      };

      await saveLearningState(nextState);
      broadcastLearningState(nextState);
    },
    []
  );

  const getMonthlyActivity = useCallback(
    (year: number, monthZeroIndexed: number): MonthlyActivityDay[] => {
      const daysInMonth = new Date(year, monthZeroIndexed + 1, 0).getDate();
      const result: MonthlyActivityDay[] = [];

      for (let day = 1; day <= daysInMonth; day++) {
        const key = `${year}-${String(monthZeroIndexed + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const session = state.dailySessions[key];
        result.push({
          dateKey: key,
          reviewedCount: session?.completedIds.length ?? 0,
          sessionCompleted: Boolean(session?.completedAt),
        });
      }

      return result;
    },
    [state.dailySessions]
  );

  const resetProgress = useCallback(async () => {
    const empty = await resetLearningState();
    broadcastLearningState(empty);
  }, []);

  return {
    state,
    isLoading,
    getWordProgress,
    getWordMastery,
    getCounts,
    getDailyQueue,
    recordReview,
    getMonthlyActivity,
    resetProgress,
  };
}
