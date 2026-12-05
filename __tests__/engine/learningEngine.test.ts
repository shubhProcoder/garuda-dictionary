import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import entriesData from '../../src/data/entries.json';
import {
  DAILY_SESSION_SIZE,
  getDistractorMeanings,
  getLocalDateKey,
  selectDailyStudyWords,
} from '../../src/engine/dailySelection';
import {
  computeMasteryCounts,
  computeNextProgress,
  isWeakWord,
  isWordDue,
} from '../../src/engine/spacedRepetition';
import { useLearning } from '../../src/hooks/useLearning';
import {
  LEARNING_STATE_KEY,
  getLearningState,
  resetLearningMemoryCacheForTesting,
  resetLearningState,
} from '../../src/storage/learning';
import { DictionaryEntry } from '../../src/types/dictionary';

const ENTRIES = entriesData as DictionaryEntry[];

describe('Gamification 1.0 Phase 2 — Learning Engine', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    resetLearningMemoryCacheForTesting();
    await AsyncStorage.clear();
  });

  describe('Spaced Repetition Scheduler', () => {
    it('progresses unseen -> learning -> familiar -> mastered across good recalls', () => {
      const t0 = new Date('2026-12-08T08:00:00.000Z');
      const p1 = computeNextProgress(undefined, 11, 'good', t0);
      expect(p1.mastery).toBe('learning');
      expect(p1.streak).toBe(1);
      expect(p1.intervalDays).toBe(1);

      const p2 = computeNextProgress(p1, 11, 'good', t0);
      expect(p2.mastery).toBe('familiar');
      expect(p2.streak).toBe(2);
      expect(p2.intervalDays).toBe(3);

      const p3 = computeNextProgress(p2, 11, 'good', t0);
      expect(p3.mastery).toBe('mastered');
      expect(p3.streak).toBe(3);
      expect(p3.intervalDays).toBe(7);
    });

    it('resets streak, increments lapses, and marks immediately due on "again"', () => {
      const t0 = new Date('2026-12-08T08:00:00.000Z');
      const p1 = computeNextProgress(undefined, 11, 'easy', t0);
      expect(p1.mastery).toBe('familiar');

      const lapsed = computeNextProgress(p1, 11, 'again', t0);
      expect(lapsed.mastery).toBe('learning');
      expect(lapsed.streak).toBe(0);
      expect(lapsed.lapses).toBe(1);
      expect(lapsed.intervalDays).toBe(0);
      expect(isWeakWord(lapsed)).toBe(true);
      expect(isWordDue(lapsed, t0)).toBe(true);
    });

    it('computes accurate mastery, due, and weak counts across all 70 entries', () => {
      const t0 = new Date('2026-12-08T08:00:00.000Z');
      const p11 = computeNextProgress(undefined, 11, 'again', t0);
      const p4 = computeNextProgress(
        computeNextProgress(computeNextProgress(undefined, 4, 'good', t0), 4, 'good', t0),
        4,
        'good',
        t0
      );

      const counts = computeMasteryCounts(ENTRIES, { '11': p11, '4': p4 }, t0);
      expect(counts.total).toBe(70);
      expect(counts.learning).toBe(1);
      expect(counts.mastered).toBe(1);
      expect(counts.unseen).toBe(68);
      expect(counts.weak).toBe(1);
      expect(counts.due).toBe(1);
    });
  });

  describe('Daily Word Selection & Distractors', () => {
    it('selects 5 words prioritizing due weak words, due words, and bookmarked unseen words', () => {
      const t0 = new Date('2026-12-08T08:00:00.000Z');
      const weakEntry = ENTRIES[10];
      const bookmarkedEntry = ENTRIES[25];

      const weakProgress = computeNextProgress(undefined, weakEntry.id, 'again', t0);
      const selected = selectDailyStudyWords(
        ENTRIES,
        { [String(weakEntry.id)]: weakProgress },
        [bookmarkedEntry.id],
        t0,
        DAILY_SESSION_SIZE
      );

      expect(selected).toHaveLength(5);
      expect(selected[0].id).toBe(weakEntry.id);
      expect(selected.some((e) => e.id === bookmarkedEntry.id)).toBe(true);
    });

    it('generates 3 unique distractor meanings excluding the target entry', () => {
      const target = ENTRIES[0];
      const distractors = getDistractorMeanings(target, ENTRIES, 3);
      expect(distractors).toHaveLength(3);
      expect(
        distractors.map((d) => d.toLowerCase())
      ).not.toContain((target.meanings[0] ?? '').toLowerCase());
    });
  });

  describe('Storage & Zod Recovery', () => {
    it('recovers gracefully from corrupt JSON in AsyncStorage', async () => {
      await AsyncStorage.setItem(LEARNING_STATE_KEY, '{corrupt-json');
      const loaded = await getLearningState();
      expect(loaded.progressById).toEqual({});
      expect(loaded.dailySessions).toEqual({});
    });
  });

  describe('useLearning Hook & Pub-Sub Synchronization', () => {
    it('records reviews, updates daily session, computes monthly activity, and syncs consumers', async () => {
      const t0 = new Date(2026, 11, 8, 9, 0, 0);
      const dateKey = getLocalDateKey(t0);

      const { result: hookA } = renderHook(() => useLearning());
      const { result: hookB } = renderHook(() => useLearning());

      await waitFor(() => {
        expect(hookA.current.isLoading).toBe(false);
        expect(hookB.current.isLoading).toBe(false);
      });

      const queue = hookA.current.getDailyQueue(ENTRIES, [], t0);
      expect(queue.words).toHaveLength(5);

      const sessionIds = queue.words.map((w) => w.id);

      await act(async () => {
        await hookA.current.recordReview(sessionIds[0], 'good', sessionIds, t0);
      });

      expect(hookB.current.getWordMastery(sessionIds[0])).toBe('learning');

      const updatedQueue = hookB.current.getDailyQueue(ENTRIES, [], t0);
      expect(updatedQueue.completedIds).toContain(sessionIds[0]);
      expect(updatedQueue.correctIds).toContain(sessionIds[0]);
      expect(updatedQueue.isSessionComplete).toBe(false);

      const decActivity = hookB.current.getMonthlyActivity(2026, 11);
      const todayCell = decActivity.find((d) => d.dateKey === dateKey);
      expect(todayCell?.reviewedCount).toBe(1);

      await act(async () => {
        await resetLearningState();
      });
    });
  });
});
