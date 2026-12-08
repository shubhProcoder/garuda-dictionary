import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import React from 'react';
import StudyScreen from '../../../src/app/(tabs)/study';
import { ThemeProvider } from '../../../src/context/ThemeContext';
import { resetLearningMemoryCacheForTesting } from '../../../src/storage/learning';

jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
}));

describe('StudyScreen (Gamification 1.0 Phase 3)', () => {
  const mockPush = jest.fn();

  beforeEach(async () => {
    jest.clearAllMocks();
    resetLearningMemoryCacheForTesting();
    await AsyncStorage.clear();
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
  });

  it('renders Daily Recall dashboard with 0/5 progress and first Meaning Match card', async () => {
    const { getByText } = render(
      <ThemeProvider>
        <StudyScreen />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(getByText('Study Session')).toBeTruthy();
    });

    expect(getByText('0 / 5')).toBeTruthy();
    expect(getByText('MEANING MATCH')).toBeTruthy();
    expect(getByText('5-Word Daily')).toBeTruthy();
    expect(getByText('Weak Words (0)')).toBeTruthy();
  });

  it('completes a full 5-word Daily Recall session and renders Session Ledger', async () => {
    const { getAllByLabelText, getByLabelText, getByText } = render(
      <ThemeProvider>
        <StudyScreen />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(getByText('MEANING MATCH')).toBeTruthy();
    });

    // Card 1 (Meaning Match)
    await act(async () => {
      fireEvent.press(getAllByLabelText(/Meaning option:/)[0]);
    });
    await act(async () => {
      fireEvent.press(getByLabelText('Continue to next study word'));
    });

    // Card 2 (Contextual Recall)
    await waitFor(() => {
      expect(getByText('CONTEXTUAL RECALL')).toBeTruthy();
    });
    await act(async () => {
      fireEvent.press(getByLabelText('Reveal meaning'));
    });
    await act(async () => {
      fireEvent.press(getByLabelText('Rate recalled'));
    });

    // Card 3 (Meaning Match)
    await waitFor(() => {
      expect(getByText('MEANING MATCH')).toBeTruthy();
    });
    await act(async () => {
      fireEvent.press(getAllByLabelText(/Meaning option:/)[0]);
    });
    await act(async () => {
      fireEvent.press(getByLabelText('Continue to next study word'));
    });

    // Card 4 (Contextual Recall)
    await waitFor(() => {
      expect(getByText('CONTEXTUAL RECALL')).toBeTruthy();
    });
    await act(async () => {
      fireEvent.press(getByLabelText('Reveal meaning'));
    });
    await act(async () => {
      fireEvent.press(getByLabelText('Rate easy'));
    });

    // Card 5 (Meaning Match)
    await waitFor(() => {
      expect(getByText('MEANING MATCH')).toBeTruthy();
    });
    await act(async () => {
      fireEvent.press(getAllByLabelText(/Meaning option:/)[0]);
    });
    await act(async () => {
      fireEvent.press(getByLabelText('Continue to next study word'));
    });

    await waitFor(() => {
      expect(getByText('SESSION LEDGER')).toBeTruthy();
      expect(getByText('5 / 5')).toBeTruthy();
    });
  });

  it('shows empty weak-words state when Weak Words pill is selected with 0 weak words', async () => {
    const { getByText } = render(
      <ThemeProvider>
        <StudyScreen />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(getByText('Weak Words (0)')).toBeTruthy();
    });

    fireEvent.press(getByText('Weak Words (0)'));
    expect(getByText('No weak words right now')).toBeTruthy();
  });
});
