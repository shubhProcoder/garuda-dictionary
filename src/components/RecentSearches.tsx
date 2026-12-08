import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, borderRadius, devanagariLineHeight, spacing, typography } from '../theme/tokens';

export interface RecentSearchesProps {
  recents: string[];
  onSelectQuery: (query: string) => void;
  onClear?: () => void;
}

export const RecentSearches: React.FC<RecentSearchesProps> = ({
  recents,
  onSelectQuery,
  onClear,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (recents.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.label} accessibilityRole="header">
          RECENT SEARCHES
        </Text>
        {onClear && (
          <Pressable
            onPress={onClear}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel="Clear recents"
            style={({ pressed }) => [
              styles.clearButton,
              pressed && styles.clearPressed,
            ]}
          >
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        )}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {recents.map((item, index) => (
          <Pressable
            key={`${item}-${index}`}
            style={({ pressed }) => [
              styles.chip,
              pressed && styles.chipPressed,
            ]}
            onPress={() => onSelectQuery(item)}
            accessibilityRole="button"
            accessibilityLabel={`Search recent query ${item}`}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
          >
            <MaterialIcons name="history" size={14} color={colors.muted} />
            <Text style={styles.chipText}>{item}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
};

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      marginBottom: spacing.lg,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.xs,
    },
    label: {
      fontSize: typography.fontSize.badge,
      color: colors.muted,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1.1,
    },
    clearButton: {
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.xs,
    },
    clearPressed: {
      opacity: 0.65,
    },
    clearText: {
      fontSize: typography.fontSize.caption,
      color: colors.primaryCobalt,
      fontWeight: typography.fontWeight.semibold,
    },
    scrollContent: {
      flexDirection: 'row',
      gap: spacing.sm,
      paddingVertical: 2,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs + 2,
      paddingHorizontal: spacing.sm + 4,
      paddingVertical: spacing.xs + 2,
      minHeight: 36,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.elevatedSurface,
      borderRadius: borderRadius.pill,
    },
    chipPressed: {
      backgroundColor: colors.pressedSurface,
      borderColor: colors.primaryCobalt,
      transform: [{ scale: 0.97 }],
    },
    chipText: {
      fontSize: typography.fontSize.caption,
      color: colors.primaryText,
      lineHeight: devanagariLineHeight(typography.fontSize.caption),
      fontWeight: typography.fontWeight.medium,
    },
  });
}
