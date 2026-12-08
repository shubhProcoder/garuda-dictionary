import entriesData from '../../src/data/entries.json';
import {
  buildAksharaForgePuzzle,
  buildFolioFlipDeck,
  buildWordDetectiveCase,
  segmentDevanagariAksharas,
} from '../../src/engine/gameCabinet';
import { DictionaryEntry } from '../../src/types/dictionary';

const ENTRIES = entriesData as DictionaryEntry[];

describe('gameCabinet engine', () => {
  it('segments Devanagari words into intact akshara units without breaking conjuncts', () => {
    expect(segmentDevanagariAksharas('ज्ञान')).toEqual(['ज्ञा', 'न']);
    expect(segmentDevanagariAksharas('धर्म')).toEqual(['ध', 'र्म']);
    expect(segmentDevanagariAksharas('शिक्षा')).toEqual(['शि', 'क्षा']);
    expect(segmentDevanagariAksharas('प्रकृति')).toEqual(['प्र', 'कृ', 'ति']);
  });

  it('builds a valid 3-clue Word Detective case with 4 distinct candidates', () => {
    const c = buildWordDetectiveCase(ENTRIES, 0);
    expect(c).not.toBeNull();
    expect(c?.clues).toHaveLength(3);
    expect(c?.candidates).toHaveLength(4);
    expect(c?.candidates.some((x) => x.id === c.target.id)).toBe(true);
  });

  it('builds a 12-card Folio Flip deck with 6 word-meaning pairs', () => {
    const deck = buildFolioFlipDeck(ENTRIES, 1);
    expect(deck).toHaveLength(12);
    const headwords = deck.filter((c) => c.kind === 'headword');
    const meanings = deck.filter((c) => c.kind === 'meaning');
    expect(headwords).toHaveLength(6);
    expect(meanings).toHaveLength(6);
  });

  it('builds an Akshara Forge puzzle whose target aksharas reconstruct the headword', () => {
    const puzzle = buildAksharaForgePuzzle(ENTRIES, 2);
    expect(puzzle).not.toBeNull();
    expect(puzzle?.targetAksharas.join('')).toBe(puzzle?.target.headword);
    expect((puzzle?.tilePool.length ?? 0)).toBeGreaterThanOrEqual(
      puzzle?.targetAksharas.length ?? 0
    );
  });
});
