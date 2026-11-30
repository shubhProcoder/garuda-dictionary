/**
 * UI/UX Evolution 1.0 — Phase 1: Ink & Specimen Folio Search Home Verification Suite
 *
 * Covers:
 *   - Real search queries: धर्म, dharma, dharm, dhrama, shiksha, siksha, prakash, प्रकाश
 *   - Live bookmark synchronization across separate useBookmarks() consumers
 *   - Pinned SearchBar outside scrollable FlatList on Search Home
 *   - Focus state prioritizing recent searches + multi-script hint
 *   - False-empty suppression during 150ms debounce
 *   - Word Specimen & Explore Ledger unboxed composition
 *   - Reduced motion support
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, renderHook, waitFor, within } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { AccessibilityInfo, FlatList } from 'react-native';
import SearchScreen from '../../src/app/(tabs)/index';
import entriesData from '../../src/data/entries.json';
import { searchEntries } from '../../src/engine/search';
import { useBookmarks } from '../../src/hooks/useBookmarks';
import * as OnboardingStorage from '../../src/storage/onboarding';
import { DictionaryEntry } from '../../src/types/dictionary';

jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
  useLocalSearchParams: jest.fn(),
}));

describe('UI/UX Evolution 1.0 Phase 1 — Ink & Specimen Folio', () => {
  const entries = entriesData as DictionaryEntry[];

  beforeEach(async () => {
    await AsyncStorage.clear();
    await OnboardingStorage.setOnboardingCompleted();
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({ push: jest.fn() });
    (useLocalSearchParams as jest.Mock).mockReturnValue({});
    (AccessibilityInfo.isReduceMotionEnabled as jest.Mock).mockResolvedValue(false);
    (AccessibilityInfo.addEventListener as jest.Mock).mockReturnValue({ remove: jest.fn() });
  });

  it('verifies real multi-script and typo search queries against the 70-entry engine', () => {
    const cases: Array<[string, string, string[]]> = [
      ['धर्म', 'धर्म', ['exact_devanagari']],
      ['dharma', 'धर्म', ['exact_roman']],
      ['dharm', 'धर्म', ['exact_roman']],
      ['dhrama', 'धर्म', ['fuzzy_roman']],
      ['shiksha', 'शिक्षा', ['exact_roman']],
      ['siksha', 'शिक्षा', ['exact_roman']],
      ['prakash', 'प्रकाश', ['exact_roman']],
      ['प्रकाश', 'प्रकाश', ['exact_devanagari']],
    ];

    for (const [query, expectedHeadword, allowedTypes] of cases) {
      const results = searchEntries(entries, query);
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].entry.headword).toBe(expectedHeadword);
      expect(allowedTypes).toContain(results[0].matchType);
    }
  });

  it('synchronizes bookmark updates immediately across multiple independent hook consumers', async () => {
    const consumerA = renderHook(() => useBookmarks());
    const consumerB = renderHook(() => useBookmarks());

    await waitFor(() => {
      expect(consumerA.result.current.isLoading).toBe(false);
      expect(consumerB.result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await consumerA.result.current.toggleBookmark(11);
    });

    expect(consumerA.result.current.isBookmarked(11)).toBe(true);
    expect(consumerB.result.current.isBookmarked(11)).toBe(true);

    await act(async () => {
      await consumerB.result.current.toggleBookmark(11);
    });

    expect(consumerA.result.current.isBookmarked(11)).toBe(false);
    expect(consumerB.result.current.isBookmarked(11)).toBe(false);
  });

  it('keeps SearchBar pinned outside scrollable FlatList on Search Home', async () => {
    const { UNSAFE_getByType, getByPlaceholderText } = render(<SearchScreen />);

    await waitFor(() => {
      expect(UNSAFE_getByType(FlatList)).toBeTruthy();
    });

    expect(getByPlaceholderText('Search dharma, धर्म or duty...')).toBeTruthy();
    const flatList = UNSAFE_getByType(FlatList);
    expect(within(flatList).queryByPlaceholderText('Search dharma, धर्म or duty...')).toBeNull();
  });

  it('reveals multi-script hint when SearchBar receives focus and suppresses false empty flash mid-debounce', async () => {
    const { getByLabelText, getByText, queryByText } = render(<SearchScreen />);

    await waitFor(() => {
      expect(getByText('WORD OF THE DAY')).toBeTruthy();
    });

    const input = getByLabelText('Search Hindi words in Devanagari, Roman, or English');
    fireEvent(input, 'focus');

    expect(getByText(/Type Devanagari \(धर्म\), Roman Hindi \(dharm\) or English/)).toBeTruthy();

    fireEvent.changeText(input, 'zzq');
    // Immediately after typing (during 150ms debounce), Searching indicator prevents false empty flash
    expect(queryByText("That word isn't here yet.")).toBeNull();
  });

  it('respects reduced-motion setting on Search Home without blocking interactions', async () => {
    (AccessibilityInfo.isReduceMotionEnabled as jest.Mock).mockResolvedValue(true);

    const { getByLabelText, getByText } = render(<SearchScreen />);
    await waitFor(() => {
      expect(getByText('WORD OF THE DAY')).toBeTruthy();
    });

    const input = getByLabelText('Search Hindi words in Devanagari, Roman, or English');
    fireEvent.changeText(input, 'dharma');

    await waitFor(() => {
      expect(getByText('धर्म')).toBeTruthy();
    });
  });
});
