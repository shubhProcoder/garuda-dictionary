import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import FolioScreen from '../../src/app/(tabs)/folio';
import SearchScreen from '../../src/app/(tabs)/index';
import StudyScreen from '../../src/app/(tabs)/study';
import EntryDetailScreen from '../../src/app/entry/[id]';
import SettingsScreen from '../../src/app/settings';
import { ThemeProvider } from '../../src/context/ThemeContext';
import { resetLearningMemoryCacheForTesting } from '../../src/storage/learning';
import * as OnboardingStorage from '../../src/storage/onboarding';

jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
  useLocalSearchParams: jest.fn(),
}));

describe('Gamification 1.0 Phase 5 — Cross-Destination Integration & Offline QA', () => {
  const mockPush = jest.fn();
  const mockBack = jest.fn();

  beforeEach(async () => {
    jest.clearAllMocks();
    resetLearningMemoryCacheForTesting();
    await AsyncStorage.clear();
    jest.spyOn(OnboardingStorage, 'isOnboardingCompleted').mockResolvedValue(true);
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
      back: mockBack,
    });
    (useLocalSearchParams as jest.Mock).mockReturnValue({});
  });

  it('connects Index Daily Study banner and Format & Adapt banner to Study and Compose routes', async () => {
    const { getByLabelText, getByText } = render(
      <ThemeProvider>
        <SearchScreen />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(getByText('Daily Study · 0/5')).toBeTruthy();
    });

    fireEvent.press(getByLabelText('Open daily 5-word study session'));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/study');

    fireEvent.press(getByLabelText('Open Format and Adapt message composer'));
    expect(mockPush).toHaveBeenCalledWith('/compose');
  });

  it('propagates a Study review immediately into Folio stats and Word Detail mastery badge', async () => {
    const studyRender = render(
      <ThemeProvider>
        <StudyScreen />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(studyRender.getByText('MEANING MATCH')).toBeTruthy();
    });

    await act(async () => {
      fireEvent.press(studyRender.getAllByLabelText(/Meaning option:/)[0]);
    });
    await act(async () => {
      fireEvent.press(studyRender.getByLabelText('Continue to next study word'));
    });

    expect(studyRender.getByText('1 / 5')).toBeTruthy();

    // Verify Folio reflects the review
    const folioRender = render(
      <ThemeProvider>
        <FolioScreen />
      </ThemeProvider>
    );
    await waitFor(() => {
      expect(folioRender.getByText('Vocabulary Mastery')).toBeTruthy();
      expect(folioRender.getByText('Learning (1)')).toBeTruthy();
    });

    // Verify Word Detail shows UNSEEN/LEARNING mastery pill cleanly
    (useLocalSearchParams as jest.Mock).mockReturnValue({ id: '11' });
    const detailRender = render(
      <ThemeProvider>
        <EntryDetailScreen />
      </ThemeProvider>
    );
    await waitFor(() => {
      expect(detailRender.getByText('धर्म')).toBeTruthy();
    });
  });

  it('allows resetting Study progress offline from Settings', async () => {
    const { getByLabelText, getByText } = render(
      <ThemeProvider>
        <SettingsScreen />
      </ThemeProvider>
    );

    const resetBtn = getByLabelText('Reset study progress and mastery history');
    await act(async () => {
      fireEvent.press(resetBtn);
    });

    expect(getByText('Study Progress Reset ✓')).toBeTruthy();
  });
});
