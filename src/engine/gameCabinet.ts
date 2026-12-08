import { DictionaryEntry } from '../types/dictionary';

/**
 * Segments a Devanagari word into intact orthographic akshara (syllable) units
 * so halant conjuncts (e.g. ज्ञ, क्ष, र्म) and vowel matras never split into
 * broken dotted-circle glyphs.
 */
export function segmentDevanagariAksharas(word: string): string[] {
  const trimmed = word.trim();
  if (!trimmed) return [];

  // Match an optional leading consonant+halant chain (conjuncts), base char,
  // optional nukta, optional dependent vowel sign, and trailing diacritics.
  const aksharaRegex =
    /(?:[\u0915-\u0939\u0958-\u095F]\u093C?\u094D)*[\u0904-\u0939\u0958-\u0961]\u093C?(?:[\u093E-\u094C\u094E\u094F\u0955-\u0957\u0962\u0963])?[\u0900-\u0903\u0951-\u0954]?/g;

  const matches = trimmed.match(aksharaRegex);
  if (!matches || matches.length === 0) {
    return Array.from(trimmed);
  }
  return matches;
}

export interface WordDetectiveCase {
  target: DictionaryEntry;
  candidates: DictionaryEntry[];
  clues: [string, string, string];
}

export function buildWordDetectiveCase(
  entries: DictionaryEntry[],
  seedIndex: number
): WordDetectiveCase | null {
  if (entries.length < 4) return null;
  const idx = ((seedIndex % entries.length) + entries.length) % entries.length;
  const target = entries[idx];

  const candidates: DictionaryEntry[] = [target];
  for (let offset = 1; offset < entries.length && candidates.length < 4; offset++) {
    const candidate = entries[(idx + offset * 7) % entries.length];
    if (!candidates.some((c) => c.id === candidate.id)) {
      candidates.push(candidate);
    }
  }

  const shift = target.id % candidates.length;
  const orderedCandidates = [
    ...candidates.slice(shift),
    ...candidates.slice(0, shift),
  ];

  const secondaryMeaning = target.meanings[1] ?? target.meanings[0] ?? '';
  const primaryMeaning = target.meanings[0] ?? '';

  return {
    target,
    candidates: orderedCandidates,
    clues: [
      `Part of speech: ${target.pos}.`,
      `Related sense: "${secondaryMeaning}".`,
      `Core meaning: "${primaryMeaning}".`,
    ],
  };
}

export interface FolioFlipCard {
  uid: string;
  entryId: number;
  kind: 'headword' | 'meaning';
  label: string;
}

export function buildFolioFlipDeck(
  entries: DictionaryEntry[],
  seedIndex: number
): FolioFlipCard[] {
  if (entries.length < 6) return [];
  const start = ((seedIndex % entries.length) + entries.length) % entries.length;
  const picked: DictionaryEntry[] = [];

  for (let i = 0; i < entries.length && picked.length < 6; i++) {
    const candidate = entries[(start + i * 3) % entries.length];
    if (!picked.some((p) => p.id === candidate.id)) {
      picked.push(candidate);
    }
  }

  const cards: FolioFlipCard[] = [];
  for (const entry of picked) {
    cards.push({
      uid: `hw-${entry.id}`,
      entryId: entry.id,
      kind: 'headword',
      label: entry.headword,
    });
    cards.push({
      uid: `mn-${entry.id}`,
      entryId: entry.id,
      kind: 'meaning',
      label: entry.meanings[0] ?? '',
    });
  }

  // Deterministic interleave shuffle for 4x3 grid
  const shuffled = [...cards];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = (i * 5 + seedIndex) % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export interface AksharaForgePuzzle {
  target: DictionaryEntry;
  targetAksharas: string[];
  tilePool: string[];
}

export function buildAksharaForgePuzzle(
  entries: DictionaryEntry[],
  seedIndex: number
): AksharaForgePuzzle | null {
  if (entries.length === 0) return null;
  const start = ((seedIndex % entries.length) + entries.length) % entries.length;

  let target = entries[start];
  let targetAksharas = segmentDevanagariAksharas(target.headword);
  for (let i = 0; i < entries.length; i++) {
    const candidate = entries[(start + i) % entries.length];
    const parts = segmentDevanagariAksharas(candidate.headword);
    if (parts.length >= 2 && parts.length <= 5) {
      target = candidate;
      targetAksharas = parts;
      break;
    }
  }

  const distractors: string[] = [];
  for (let i = 1; i < entries.length && distractors.length < 2; i++) {
    const other = entries[(start + i * 5) % entries.length];
    const parts = segmentDevanagariAksharas(other.headword);
    for (const p of parts) {
      if (!targetAksharas.includes(p) && !distractors.includes(p)) {
        distractors.push(p);
        break;
      }
    }
  }

  const pool = [...targetAksharas, ...distractors];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = (i * 3 + seedIndex) % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return {
    target,
    targetAksharas,
    tilePool: pool,
  };
}
