import { DictionaryEntry } from '../types/dictionary';
import {
  MasteryCounts,
  MasteryState,
  ReviewQuality,
  WordProgress,
} from '../types/learning';

const MS_PER_DAY = 86_400_000;
const INTERVAL_LADDER = [0, 1, 3, 7, 14, 30, 60];

export function getDefaultWordProgress(entryId: number): WordProgress {
  return {
    entryId,
    mastery: 'unseen',
    streak: 0,
    lapses: 0,
    reviewCount: 0,
    intervalDays: 0,
    lastReviewedAt: null,
    nextReviewAt: null,
  };
}

export function isWordDue(
  progress: WordProgress | undefined,
  now: Date = new Date()
): boolean {
  if (!progress || progress.mastery === 'unseen' || !progress.nextReviewAt) {
    return false;
  }
  const dueMs = Date.parse(progress.nextReviewAt);
  if (Number.isNaN(dueMs)) return false;
  return dueMs <= now.getTime();
}

export function isWeakWord(progress: WordProgress | undefined): boolean {
  if (!progress) return false;
  return progress.lapses > 0 && progress.mastery !== 'mastered';
}

function nextIntervalDays(currentDays: number, stepBoost: 1 | 2): number {
  const currentIdx = INTERVAL_LADDER.findIndex((d) => d >= currentDays);
  const baseIdx = currentIdx === -1 ? INTERVAL_LADDER.length - 1 : currentIdx;
  const targetIdx = Math.min(baseIdx + stepBoost, INTERVAL_LADDER.length - 1);
  return INTERVAL_LADDER[targetIdx];
}

function deriveMastery(streak: number, intervalDays: number): MasteryState {
  if (streak >= 3 && intervalDays >= 7) {
    return 'mastered';
  }
  if (streak >= 2 || intervalDays >= 3) {
    return 'familiar';
  }
  return 'learning';
}

/**
 * Computes the next spaced-repetition state for a dictionary entry after a recall attempt.
 */
export function computeNextProgress(
  current: WordProgress | undefined,
  entryId: number,
  quality: ReviewQuality,
  now: Date = new Date()
): WordProgress {
  const prev = current ?? getDefaultWordProgress(entryId);
  const nowIso = now.toISOString();

  if (quality === 'again') {
    return {
      entryId,
      mastery: 'learning',
      streak: 0,
      lapses: prev.lapses + 1,
      reviewCount: prev.reviewCount + 1,
      intervalDays: 0,
      lastReviewedAt: nowIso,
      // Due immediately for weak-word re-review
      nextReviewAt: nowIso,
    };
  }

  const stepBoost: 1 | 2 = quality === 'easy' ? 2 : 1;
  const nextStreak = prev.streak + (quality === 'easy' ? 2 : 1);
  const intervalDays = nextIntervalDays(prev.intervalDays, stepBoost);
  const nextReviewDate = new Date(now.getTime() + intervalDays * MS_PER_DAY);

  return {
    entryId,
    mastery: deriveMastery(nextStreak, intervalDays),
    streak: nextStreak,
    lapses: prev.lapses,
    reviewCount: prev.reviewCount + 1,
    intervalDays,
    lastReviewedAt: nowIso,
    nextReviewAt: nextReviewDate.toISOString(),
  };
}

export function computeMasteryCounts(
  entries: DictionaryEntry[],
  progressById: Record<string, WordProgress>,
  now: Date = new Date()
): MasteryCounts {
  const counts: MasteryCounts = {
    unseen: 0,
    learning: 0,
    familiar: 0,
    mastered: 0,
    due: 0,
    weak: 0,
    total: entries.length,
  };

  for (const entry of entries) {
    const progress = progressById[String(entry.id)];
    const mastery: MasteryState = progress?.mastery ?? 'unseen';
    counts[mastery] += 1;
    if (isWordDue(progress, now)) {
      counts.due += 1;
    }
    if (isWeakWord(progress)) {
      counts.weak += 1;
    }
  }

  return counts;
}
