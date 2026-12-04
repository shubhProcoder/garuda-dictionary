import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { borderRadius, devanagariLineHeight, spacing, ThemeColors, typography } from '../theme/tokens';

interface SuggestedQueriesProps {
  onSelect: (query: string) => void;
}

const SUGGESTED_QUERIES = [
  'dharma',
  'धर्म',
  'duty',
  'bhaasha',
  'शिक्षा',
  'education',
];

export const SuggestedQueries: React.FC<SuggestedQueriesProps> = ({ onSelect }) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <Text style={styles.heading} accessibilityRole="header">
        Try a sample query
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipContainer}
      >
        {SUGGESTED_QUERIES.map((q) => (
          <Pressable
            key={q}
            onPress={() => onSelect(q)}
            style={({ pressed }) => [
              styles.chip,
              pressed && styles.chipPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Search for ${q}`}
            hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
          >
            <Text style={styles.chipText}>{q}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
};

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      marginBottom: spacing.md,
    },
    heading: {
      marginBottom: spacing.xs + 2,
      color: colors.muted,
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.semibold,
      letterSpacing: 0.3,
    },
    chipContainer: {
      flexDirection: 'row',
      gap: spacing.sm,
      paddingVertical: 2,
    },
    chip: {
      backgroundColor: colors.paperDeep,
      borderColor: colors.line,
      borderWidth: 1,
      borderRadius: borderRadius.pill,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs + 4,
      minHeight: 42,
      justifyContent: 'center',
      alignItems: 'center',
    },
    chipPressed: {
      backgroundColor: colors.pressedSurface,
      borderColor: colors.primaryCobalt,
      transform: [{ scale: 0.97 }],
    },
    chipText: {
      color: colors.primaryText,
      fontSize: typography.fontSize.body,
      lineHeight: devanagariLineHeight(typography.fontSize.body),
      fontWeight: typography.fontWeight.medium,
    },
  });
}
