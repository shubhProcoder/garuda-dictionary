import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabIcon } from '../../components/TabIcon';
import { useTheme } from '../../context/ThemeContext';
import { typography } from '../../theme/tokens';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 0);
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryCobalt,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.elevatedSurface,
          borderTopColor: colors.line,
          borderTopWidth: 1,
          height: 72 + bottomInset,
          paddingBottom: Math.max(bottomInset, 8),
          paddingTop: 4,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
          justifyContent: 'center',
        },
        tabBarLabelStyle: {
          fontSize: 11,
          lineHeight: 15,
          marginBottom: 2,
          fontWeight: typography.fontWeight.semibold,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Index',
          tabBarLabel: 'Index',
          tabBarAccessibilityLabel: 'Search and discover dictionary index tab',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="search" color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="study"
        options={{
          title: 'Study',
          tabBarLabel: 'Study',
          tabBarAccessibilityLabel: 'Daily study and recall tab',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="study" color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="folio"
        options={{
          title: 'Folio',
          tabBarLabel: 'Folio',
          tabBarAccessibilityLabel: 'Vocabulary mastery folio and calendar tab',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="folio" color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="lexicon"
        options={{
          href: null,
          title: 'Lexicon',
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          href: null,
          title: 'Saved',
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          href: null,
          title: 'History',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({});
