import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EntryDetail, MatchContext } from '../../components/EntryDetail';
import { useTheme } from '../../context/ThemeContext';
import { useBookmarks } from '../../hooks/useBookmarks';
import { useDictionary } from '../../hooks/useDictionary';
import { useLearning } from '../../hooks/useLearning';
import { ThemeColors, borderRadius, spacing, typography } from '../../theme/tokens';
import { MatchType, MatchedField } from '../../types/dictionary';

export default function EntryDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    query?: string;
    matchType?: MatchType;
    matchedField?: MatchedField;
    matchExplanation?: string;
  }>();

  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const numericId = params.id ? Number(params.id) : NaN;

  const { getEntryById, isLoading: isDictLoading } = useDictionary();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { getWordMastery } = useLearning();

  if (isDictLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primaryCobalt} />
      </View>
    );
  }

  const isValidId = Number.isInteger(numericId) && numericId > 0;
  const entry = isValidId ? getEntryById(numericId) : undefined;

  if (!entry) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <MaterialIcons
            name="search-off"
            size={36}
            color={colors.muted}
            style={styles.errorIcon}
          />
          <Text style={styles.errorTitle}>Word not found</Text>
          <Text style={styles.errorSubtitle}>
            {params.id
              ? `Entry #${params.id} does not exist in the dictionary.`
              : 'No entry ID was specified.'}
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.backButtonPressed,
            ]}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.backButtonText}>← Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const matchContext: MatchContext | undefined =
    params.query && (params.matchExplanation || params.matchType)
      ? {
          query: params.query,
          matchType: params.matchType,
          matchedField: params.matchedField,
          matchExplanation: params.matchExplanation ?? '',
        }
      : undefined;

  return (
    <SafeAreaView style={styles.safeArea}>
      <EntryDetail
        entry={entry}
        isBookmarked={isBookmarked(entry.id)}
        onToggleBookmark={() => toggleBookmark(entry.id)}
        onBack={() => router.back()}
        matchContext={matchContext}
        mastery={getWordMastery(entry.id)}
        onOpenCompose={(seed) =>
          router.push({ pathname: '/compose', params: { seed } })
        }
      />
    </SafeAreaView>
  );
}

function createStyles(theme: ThemeColors) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.canvasPaper,
    },
    centerContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.canvasPaper,
      padding: spacing.xl,
    },
    errorIcon: {
      fontSize: 48,
      color: theme.muted,
      marginBottom: spacing.md,
    },
    errorTitle: {
      fontSize: typography.fontSize.heading,
      fontWeight: typography.fontWeight.bold,
      color: theme.primaryText,
      marginBottom: spacing.xs,
    },
    errorSubtitle: {
      fontSize: typography.fontSize.body,
      color: theme.muted,
      textAlign: 'center',
      marginBottom: spacing.xl,
    },
    backButton: {
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.lg,
      minHeight: 44,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.primaryCobalt,
      borderRadius: borderRadius.sm,
    },
    backButtonPressed: {
      backgroundColor: theme.paperDeep,
    },
    backButtonText: {
      color: theme.primaryCobalt,
      fontSize: typography.fontSize.caption,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1,
    },
  });
}
