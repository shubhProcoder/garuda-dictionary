import { render } from '@testing-library/react-native';
import React from 'react';
import { TabIcon } from '../../src/components/TabIcon';

describe('TabIcon', () => {
  it('renders unified Material icons for each tab', () => {
    const { getByText: getSearch } = render(
      <TabIcon name="search" color="#2B4AE8" focused={true} />
    );
    expect(getSearch('search')).toBeTruthy();

    const { getByText: getLexicon } = render(
      <TabIcon name="lexicon" color="#2B4AE8" focused={true} />
    );
    expect(getLexicon('menu-book')).toBeTruthy();

    const { getByText: getSavedFocused } = render(
      <TabIcon name="saved" color="#2B4AE8" focused={true} />
    );
    expect(getSavedFocused('bookmark')).toBeTruthy();

    const { getByText: getSavedUnfocused } = render(
      <TabIcon name="saved" color="#77796F" focused={false} />
    );
    expect(getSavedUnfocused('bookmark-outline')).toBeTruthy();

    const { getByText: getHistory } = render(
      <TabIcon name="history" color="#2B4AE8" focused={true} />
    );
    expect(getHistory('history')).toBeTruthy();
  });
});
