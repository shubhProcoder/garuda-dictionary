import * as Clipboard from 'expo-clipboard';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import ComposeScreen from '../../src/app/compose';
import { ThemeProvider } from '../../src/context/ThemeContext';

jest.mock('expo-router', () => ({
  useRouter: jest.fn(),
  useLocalSearchParams: jest.fn(),
}));

describe('ComposeScreen (Format & Adapt)', () => {
  const mockBack = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({ back: mockBack });
    (useLocalSearchParams as jest.Mock).mockReturnValue({});
  });

  it('renders intent starters, tone/region selectors, and Use-vs-Avoid guidance', () => {
    const { getByText } = render(
      <ThemeProvider>
        <ComposeScreen />
      </ThemeProvider>
    );

    expect(getByText('Format & Adapt Message')).toBeTruthy();
    expect(getByText('Greeting')).toBeTruthy();
    expect(getByText('Follow-Up')).toBeTruthy();
    expect(getByText('UP · Bihar')).toBeTruthy();
    expect(getByText('Kashmir')).toBeTruthy();
    expect(getByText('South')).toBeTruthy();
    expect(getByText('WORD CHOICE · USE ✓ / AVOID ✗')).toBeTruthy();
  });

  it('switches region to Kashmir and updates Devanagari & cultural phrasing', () => {
    const { getByLabelText, getByText, getAllByText } = render(
      <ThemeProvider>
        <ComposeScreen />
      </ThemeProvider>
    );

    fireEvent.press(getByLabelText('Clear draft'));
    fireEvent.press(getByText('Kashmir'));

    expect(getByText(/Aadaab \/ Saadar Namaskar/)).toBeTruthy();
    expect(getAllByText(/आदाब/).length).toBeGreaterThanOrEqual(1);
  });

  it('applies detected rough-phrase swap and copies adapted message', async () => {
    const { getByLabelText, getByText } = render(
      <ThemeProvider>
        <ComposeScreen />
      </ThemeProvider>
    );

    fireEvent.press(getByText('Follow-Up'));
    const applyBtn = getByLabelText('Replace reply fast in draft');
    fireEvent.press(applyBtn);

    expect(getByText('Updated phrasing in draft')).toBeTruthy();

    fireEvent.press(getByLabelText('Copy adapted message'));
    await waitFor(() => {
      expect(Clipboard.setStringAsync).toHaveBeenCalledTimes(1);
    });
  });

  it('navigates back when ← BACK is pressed', () => {
    const { getByText } = render(
      <ThemeProvider>
        <ComposeScreen />
      </ThemeProvider>
    );

    fireEvent.press(getByText('← BACK'));
    expect(mockBack).toHaveBeenCalledTimes(1);
  });
});
