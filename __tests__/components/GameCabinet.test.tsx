import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { GameCabinet } from '../../src/components/GameCabinet';
import { ThemeProvider } from '../../src/context/ThemeContext';
import entriesData from '../../src/data/entries.json';
import { DictionaryEntry } from '../../src/types/dictionary';

const ENTRIES = entriesData as DictionaryEntry[];

describe('GameCabinet UI', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it('renders The Game Cabinet launcher with all 3 mini-games', () => {
    const { getByText } = render(
      <ThemeProvider>
        <GameCabinet entries={ENTRIES} />
      </ThemeProvider>
    );

    expect(getByText('The Game Cabinet')).toBeTruthy();
    expect(getByText('Word Detective')).toBeTruthy();
    expect(getByText('Folio Flip')).toBeTruthy();
    expect(getByText('Akshara Forge')).toBeTruthy();
  });

  it('opens Word Detective, reveals progressive clues, and navigates back', () => {
    const { getByLabelText, getByText } = render(
      <ThemeProvider>
        <GameCabinet entries={ENTRIES} />
      </ThemeProvider>
    );

    fireEvent.press(getByLabelText('Play Word Detective'));
    expect(getByText('WORD DETECTIVE')).toBeTruthy();
    expect(getByText('CLUE 1')).toBeTruthy();

    fireEvent.press(getByText('Reveal Clue 2'));
    expect(getByText('CLUE 2')).toBeTruthy();

    fireEvent.press(getByLabelText('Back to Game Cabinet'));
    expect(getByText('Word Detective')).toBeTruthy();
  });

  it('opens Folio Flip (4x3 grid of 12 tiles) and Akshara Forge', () => {
    const { getAllByLabelText, getByLabelText, getByText } = render(
      <ThemeProvider>
        <GameCabinet entries={ENTRIES} />
      </ThemeProvider>
    );

    fireEvent.press(getByLabelText('Play Folio Flip'));
    expect(getByText('FOLIO FLIP')).toBeTruthy();
    expect(getAllByLabelText('Hidden specimen tile')).toHaveLength(12);

    fireEvent.press(getByLabelText('Back to Game Cabinet'));
    fireEvent.press(getByLabelText('Play Akshara Forge'));
    expect(getByText('AKSHARA FORGE')).toBeTruthy();
    expect(getByText('Check Word')).toBeTruthy();
  });
});
