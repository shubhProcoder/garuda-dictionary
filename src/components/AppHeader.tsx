import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { ThemeColors, borderRadius, spacing, typography } from '../theme/tokens';

export interface AppHeaderProps {
  totalCount?: number;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ totalCount = 70 }) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const styles = useMemo(() => createStyles(colors), [colors]);

  const handleOpenSettings = () => {
    router.push('/settings');
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: Math.max(insets.top, spacing.sm) + spacing.xs },
      ]}
      accessibilityRole="header"
    >
      {/* Left: Garuda Brand Emblem (Cobalt + Lime baseline seal) and Wordmark */}
      <View style={styles.brandRow}>
        <View style={styles.brandMark} accessibilityLabel="Garuda brand emblem">
          <Text style={styles.brandMarkText}>ग</Text>
        </View>
        <View style={styles.brandCopy}>
          <Text style={styles.brandTitle}>GARUDA</Text>
          <Text style={styles.brandSubtitle}>DICTIONARY</Text>
        </View>
      </View>

      {/* Right: Compact Offline Corpus Indicator & Settings Trigger (44dp+ touch target) */}
      <View style={styles.rightSection}>
        <View
          style={styles.statusBadge}
          accessibilityLabel={`${totalCount} entries, offline ready`}
        >
          <View style={styles.statusDot} />
          <Text style={styles.statusText} numberOfLines={1}>
            {totalCount} · Offline
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.settingsButton,
            pressed && styles.settingsButtonPressed,
          ]}
          onPress={handleOpenSettings}
          accessibilityRole="button"
          accessibilityLabel="Open settings"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialIcons name="settings" size={20} color={colors.muted} />
        </Pressable>
      </View>
    </View>
  );
};

function createStyles(theme: ThemeColors) {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.sm + 2,
      backgroundColor: theme.canvasPaper,
      borderBottomWidth: 1,
      borderBottomColor: theme.line,
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      flexShrink: 0,
    },
    brandMark: {
      width: 32,
      height: 32,
      borderRadius: borderRadius.sm + 2,
      backgroundColor: theme.primaryCobalt,
      borderBottomWidth: 3,
      borderBottomColor: theme.limeHighlight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandMarkText: {
      fontSize: typography.fontSize.subheading,
      lineHeight: 22,
      fontWeight: typography.fontWeight.bold,
      color: theme.onPrimary,
    },
    brandCopy: {
      justifyContent: 'center',
    },
    brandTitle: {
      fontSize: typography.fontSize.body,
      fontWeight: typography.fontWeight.bold,
      color: theme.primaryText,
      letterSpacing: 0.9,
      lineHeight: 16,
    },
    brandSubtitle: {
      fontSize: typography.fontSize.badge,
      fontWeight: typography.fontWeight.semibold,
      color: theme.primaryCobalt,
      letterSpacing: 1.3,
      lineHeight: 12,
    },
    rightSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      flexShrink: 1,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs + 2,
      backgroundColor: theme.paperDeep,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: borderRadius.pill,
      borderWidth: 1,
      borderColor: theme.line,
      flexShrink: 1,
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.semanticEmerald,
    },
    statusText: {
      fontSize: typography.fontSize.badge,
      color: theme.muted,
      fontWeight: typography.fontWeight.semibold,
      letterSpacing: 0.3,
      fontVariant: ['tabular-nums'],
    },
    settingsButton: {
      width: 36,
      height: 36,
      borderRadius: borderRadius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.paperDeep,
    },
    settingsButtonPressed: {
      backgroundColor: theme.pressedSurface,
      transform: [{ scale: 0.96 }],
    },
  });
}
