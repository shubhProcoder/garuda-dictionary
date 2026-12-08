import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityProps,
  Animated,
  Keyboard,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { motionCurves, motionDurations, useReducedMotion } from '../theme/motion';
import { ThemeColors, borderRadius, spacing, typography } from '../theme/tokens';

export interface SearchBarProps extends AccessibilityProps {
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  onSubmitEditing?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  onClear,
  placeholder = 'Search dharma, धर्म or duty...',
  autoFocus = false,
  onSubmitEditing,
  onFocus,
  onBlur,
  ...accessibilityProps
}) => {
  const { colors } = useTheme();
  const isReducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [isFocused, setIsFocused] = useState(false);
  const hasText = value.length > 0;
  const clearAnim = useRef(new Animated.Value(hasText ? 1 : 0)).current;

  useEffect(() => {
    if (isReducedMotion) {
      clearAnim.setValue(hasText ? 1 : 0);
      return;
    }
    const anim = Animated.timing(clearAnim, {
      toValue: hasText ? 1 : 0,
      duration: motionDurations.fast,
      easing: motionCurves.easeOut,
      useNativeDriver: true,
    });
    anim.start();
    return () => {
      anim.stop();
    };
  }, [hasText, isReducedMotion, clearAnim]);

  const handleSubmit = () => {
    Keyboard.dismiss();
    onSubmitEditing?.();
  };

  const clearScale = clearAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1],
  });

  return (
    <View
      style={[
        styles.container,
        isFocused && styles.containerFocused,
      ]}
      {...accessibilityProps}
    >
      <MaterialIcons
        name="search"
        size={21}
        color={isFocused ? colors.primaryCobalt : colors.muted}
        style={styles.searchIcon}
      />
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel="Search Hindi words in Devanagari, Roman, or English"
        accessibilityRole="search"
        returnKeyType="search"
        onFocus={() => {
          setIsFocused(true);
          onFocus?.();
        }}
        onBlur={() => {
          setIsFocused(false);
          onBlur?.();
        }}
        onSubmitEditing={handleSubmit}
      />
      {hasText && (
        <Animated.View
          style={{
            opacity: clearAnim,
            transform: isReducedMotion ? [] : [{ scale: clearScale }],
          }}
        >
          <Pressable
            onPress={onClear}
            style={({ pressed }) => [
              styles.clearButton,
              pressed && styles.clearButtonPressed,
            ]}
            accessibilityLabel="Clear search text"
            accessibilityRole="button"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MaterialIcons name="close" size={18} color={colors.muted} />
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
};

function createStyles(themeColors: ThemeColors) {
  return StyleSheet.create({
    container: {
      minHeight: 50,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColors.elevatedSurface,
      borderColor: themeColors.line,
      borderWidth: 1,
      borderRadius: borderRadius.md + 2,
      paddingHorizontal: spacing.md,
      gap: spacing.sm,
    },
    containerFocused: {
      borderColor: themeColors.primaryCobalt,
      borderWidth: 1.5,
    },
    searchIcon: {
      flexShrink: 0,
    },
    input: {
      flex: 1,
      fontSize: typography.fontSize.bodyLarge,
      color: themeColors.primaryText,
      paddingVertical: spacing.sm,
      minHeight: 44,
      outlineWidth: 0,
    } as any,
    clearButton: {
      width: 28,
      height: 28,
      borderRadius: borderRadius.pill,
      backgroundColor: themeColors.paperDeep,
      justifyContent: 'center',
      alignItems: 'center',
    },
    clearButtonPressed: {
      backgroundColor: themeColors.pressedSurface,
      transform: [{ scale: 0.94 }],
    },
  });
}
