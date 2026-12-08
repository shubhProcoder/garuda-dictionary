import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import React from 'react';
import FolioScreen from '../../../src/app/(tabs)/folio';
import { ThemeProvider } from '../../../src/context/ThemeContext';
import { computeNextProgress } from '../../../src/engine/spacedRepetition';
import { toggleBookmark } from '../../../src/storage/bookmarks';
import {
  resetLearningMemoryCacheForTesting,
  saveLearningState,
} from '../../../src/storage/learning';

jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
}));

describe('FolioScreen (Gamification 1.0 Phase 4)', () => {
  const mockPush = jest.fn();

  beforeEach(async () => {
    jest.clearAllMocks();
    resetLearningMemoryCacheForTesting();
    await AsyncStorage.clear();
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
  });

  it('renders statistics strip, monthly activity calendar, and mastery filter chips', async () => {
    const { getByText } = render(
      <ThemeProvider>
        <FolioScreen />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(getByText('Vocabulary Mastery')).toBeTruthy();
    });

    expect(getByText('SPECIMEN FOLIO')).toBeTruthy();
    expect(getByText('MASTERED')).toBeTruthy();
    expect(getByText('DUE REVIEW')).toBeTruthy();
    expect(getByText('REVIEWS')).toBeTruthy();
    expect(getByText('All (70)')).toBeTruthy();
    expect(getByText('Due (0)')).toBeTruthy();
    expect(getByText('Unseen (70)')).toBeTruthy();
  });

  it('filters entries by Learning, Due, and Saved states accurately', async () => {
    const now = new Date();
    const lapsed = computeNextProgress(undefined, 11, 'again', now);

    await saveLearningState({
      progressById: { '11': lapsed },
      dailySessions: {},
    });
    await toggleBookmark(4);

    const { getByText, queryByText } = render(
      <ThemeProvider>
        <FolioScreen />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(getByText('Learning (1)')).toBeTruthy();
      expect(getByText('Due (1)')).toBeTruthy();
    });

    fireEvent.press(getByText('Due (1)'));
    expect(getByText('धर्म')).toBeTruthy();
    expect(queryByText('शिक्षा')).toBeNull();

    // Tap "Saved (1)" filter while Due is active -> empty filter state, then reset
    fireEvent.press(getByText('Saved (1)'));
    expect(getByText('No words in this filter')).toBeTruthy();

    fireEvent.press(getByText('Show all words'));
    expect(getByText('शिक्षा')).toBeTruthy();
  });

  it('navigates to Study when DUE REVIEW card is tapped and Word Detail when an entry row is pressed', async () => {
    const { getByLabelText, getByText } = render(
      <ThemeProvider>
        <FolioScreen />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(getByText('शिक्षा')).toBeTruthy();
    });

    fireEvent.press(getByLabelText('0 words due for review, open Study'));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/study');

    fireEvent.press(getByText('शिक्षा'));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/entry/[id]',
      params: { id: '1' },
    });
  });
});
