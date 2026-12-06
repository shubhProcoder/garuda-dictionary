import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export interface TabIconProps {
  name: 'search' | 'lexicon' | 'study' | 'folio' | 'saved' | 'history';
  color: string;
  focused: boolean;
}

const ICON_NAME_MAP: Record<
  TabIconProps['name'],
  { focused: keyof typeof MaterialIcons.glyphMap; unfocused: keyof typeof MaterialIcons.glyphMap }
> = {
  search: { focused: 'search', unfocused: 'search' },
  lexicon: { focused: 'menu-book', unfocused: 'menu-book' },
  study: { focused: 'school', unfocused: 'school' },
  folio: { focused: 'auto-stories', unfocused: 'auto-stories' },
  saved: { focused: 'bookmark', unfocused: 'bookmark-outline' },
  history: { focused: 'history', unfocused: 'history' },
};

export const TabIcon: React.FC<TabIconProps> = ({ name, color, focused }) => {
  const iconName = focused ? ICON_NAME_MAP[name].focused : ICON_NAME_MAP[name].unfocused;

  return (
    <View style={styles.container}>
      <MaterialIcons
        name={iconName}
        size={22}
        color={color}
        testID={`tab-icon-${name}`}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
