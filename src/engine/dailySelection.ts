import { getTodayIndex } from '../components/WordOfTheDay';
import { DictionaryEntry } from '../types/dictionary';
import { WordProgress } from '../types/learning';
import { isWeakWord, isWordDue } from './spacedRepetition';

export const DAILY_SESSION_SIZE = 5;

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Deterministically selects up to `limit` (default 5) words for today's Study session:
 * 1. Due weak words (highest lapses first)
 * 2. Other due words (earliest nextReviewAt first)
 * 3. Bookmarked unseen words
 * 4. Remaining unseen words (rotated deterministically by local calendar day)
 * 5. Fallback review words (lowest intervalDays first) if all entries are familiar/mastered
 */
export function selectDailyStudyWords(
  entries: DictionaryEntry[],
  progressById: Record<string, WordProgress>,
  bookmarkedIds: number[],
  now: Date = new Date(),
  limit: number = DAILY_SESSION_SIZE
): DictionaryEntry[] {
  if (entries.length === 0 || limit <= 0) return [];

  const bookmarkSet = new Set(bookmarkedIds);
  const dueWeak: Array<{ entry: DictionaryEntry; lapses: number; dueMs: number }> = [];
  const dueOther: Array<{ entry: DictionaryEntry; dueMs: number }> = [];
  const bookmarkedUnseen: DictionaryEntry[] = [];
  const otherUnseen: DictionaryEntry[] = [];
  const fallbackPool: Array<{ entry: DictionaryEntry; intervalDays: number; lastMs: number }> = [];

  // Deterministic daily rotation over entries so unseen picks vary each day
  const startOffset = getTodayIndex(entries.length, now);
  const rotatedEntries = [
    ...entries.slice(startOffset),
    ...entries.slice(0, startOffset),
  ];

  for (const entry of rotatedEntries) {
    const progress = progressById[String(entry.id)];
    const due = isWordDue(progress, now);
    const weak = isWeakWord(progress);

    if (due && weak && progress) {
      dueWeak.push({
        entry,
        lapses: progress.lapses,
        dueMs: Date.parse(progress.nextReviewAt ?? '') || 0,
      });
    } else if (due && progress) {
      dueOther.push({
        entry,
        dueMs: Date.parse(progress.nextReviewAt ?? '') || 0,
      });
    } else if (!progress || progress.mastery === 'unseen') {
      if (bookmarkSet.has(entry.id)) {
        bookmarkedUnseen.push(entry);
      } else {
        otherUnseen.push(entry);
      }
    } else {
      fallbackPool.push({
        entry,
        intervalDays: progress.intervalDays,
        lastMs: Date.parse(progress.lastReviewedAt ?? '') || 0,
      });
    }
  }

  dueWeak.sort((a, b) => b.lapses - a.lapses || a.dueMs - b.dueMs);
  dueOther.sort((a, b) => a.dueMs - b.dueMs);
  fallbackPool.sort(
    (a, b) => a.intervalDays - b.intervalDays || a.lastMs - b.lastMs
  );

  const ordered: DictionaryEntry[] = [
    ...dueWeak.map((x) => x.entry),
    ...dueOther.map((x) => x.entry),
    ...bookmarkedUnseen,
    ...otherUnseen,
    ...fallbackPool.map((x) => x.entry),
  ];

  const seenIds = new Set<number>();
  const result: DictionaryEntry[] = [];
  for (const entry of ordered) {
    if (seenIds.has(entry.id)) continue;
    seenIds.add(entry.id);
    result.push(entry);
    if (result.length >= limit) break;
  }

  return result;
}

/**
 * Picks deterministic distractor English meanings for a Meaning-Matching card.
 */
export function getDistractorMeanings(
  target: DictionaryEntry,
  allEntries: DictionaryEntry[],
  count: number = 3
): string[] {
  const targetPrimary = (target.meanings[0] ?? '').toLowerCase();
  const seen = new Set<string>([targetPrimary]);
  const distractors: string[] = [];

  const startIdx = (target.id * 7) % Math.max(allEntries.length, 1);
  const rotated = [
    ...allEntries.slice(startIdx),
    ...allEntries.slice(0, startIdx),
  ];

  for (const candidate of rotated) {
    if (candidate.id === target.id) continue;
    const meaning = candidate.meanings[0]?.trim();
    if (!meaning) continue;
    const normalized = meaning.toLowerCase();
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    distractors.push(meaning);
    if (distractors.length >= count) break;
  }

  return distractors;
}
