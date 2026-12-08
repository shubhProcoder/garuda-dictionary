import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { motionCurves, motionDurations, useReducedMotion } from '../theme/motion';
import { borderRadius, spacing, touchTargets, typography } from '../theme/tokens';
import { GarudaWingEmblem } from './LaunchSignature';

export const EDITORIAL_SESSION_KEY = '@garuda:editorial_session:v1';

const AGENCY_EASE = Easing.bezier(0.16, 1, 0.3, 1);

const loginLockListeners = new Set<() => void>();

export async function lockEditorialSession(): Promise<void> {
  try {
    await AsyncStorage.removeItem(EDITORIAL_SESSION_KEY);
  } catch {
    // ignore storage failures
  }
  loginLockListeners.forEach((listener) => listener());
}

export interface EditorialLoginGateProps {
  /** Override visibility for testing or controlled flows. */
  forceVisible?: boolean;
  onAuthenticated?: () => void;
  onBlockingChange?: (blocking: boolean) => void;
}

/**
 * Editorial Login Screen ("SIGN IN TO THE LEXICON")
 * Agency-grade depth entrance + masked headline reveal + 150ms cross-dissolve handoff.
 */
export function EditorialLoginGate({
  forceVisible,
  onAuthenticated,
  onBlockingChange,
}: EditorialLoginGateProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [isCheckingSession, setIsCheckingSession] = useState(
    forceVisible === undefined
  );
  const [isVisible, setIsVisible] = useState(Boolean(forceVisible));
  const [scholarId, setScholarId] = useState('');
  const [passkey, setPasskey] = useState('');
  const [showPasskey, setShowPasskey] = useState(false);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const exitScale = useRef(new Animated.Value(1)).current;
  const crestAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const headlineAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const fieldsAnim = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;

  const submittingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    if (forceVisible !== undefined) {
      setIsVisible(forceVisible);
      setIsCheckingSession(false);
      return () => {
        mountedRef.current = false;
      };
    }

    AsyncStorage.getItem(EDITORIAL_SESSION_KEY)
      .then((val) => {
        if (!mountedRef.current) return;
        setIsVisible(val !== 'true');
        setIsCheckingSession(false);
      })
      .catch(() => {
        if (!mountedRef.current) return;
        setIsVisible(true);
        setIsCheckingSession(false);
      });

    const handleLock = () => {
      if (!mountedRef.current) return;
      submittingRef.current = false;
      fadeAnim.setValue(1);
      exitScale.setValue(1);
      setIsCheckingSession(false);
      setIsVisible(true);
    };
    loginLockListeners.add(handleLock);

    return () => {
      mountedRef.current = false;
      loginLockListeners.delete(handleLock);
    };
  }, [forceVisible, fadeAnim, exitScale]);

  useEffect(() => {
    onBlockingChange?.(isCheckingSession || isVisible);
  }, [isCheckingSession, isVisible, onBlockingChange]);

  useEffect(() => {
    if (!isVisible || isCheckingSession) return;
    if (reducedMotion) {
      crestAnim.setValue(1);
      headlineAnim.setValue(1);
      fieldsAnim.setValue(1);
      return;
    }

    const entrance = Animated.stagger(55, [
      Animated.timing(crestAnim, {
        toValue: 1,
        duration: 240,
        easing: AGENCY_EASE,
        useNativeDriver: true,
      }),
      Animated.timing(headlineAnim, {
        toValue: 1,
        duration: 260,
        easing: AGENCY_EASE,
        useNativeDriver: true,
      }),
      Animated.timing(fieldsAnim, {
        toValue: 1,
        duration: 280,
        easing: AGENCY_EASE,
        useNativeDriver: true,
      }),
    ]);
    entrance.start();
    return () => entrance.stop();
  }, [isVisible, isCheckingSession, reducedMotion, crestAnim, headlineAnim, fieldsAnim]);

  const handleSignIn = useCallback(() => {
    if (submittingRef.current) return;
    submittingRef.current = true;

    AsyncStorage.setItem(EDITORIAL_SESSION_KEY, 'true').catch(() => {});

    if (reducedMotion) {
      setIsVisible(false);
      onAuthenticated?.();
      return;
    }

    // 150ms depth cross-dissolve to Search Home
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: motionDurations.feedback,
        easing: motionCurves.easeInOut,
        useNativeDriver: true,
      }),
      Animated.timing(exitScale, {
        toValue: 0.985,
        duration: motionDurations.feedback,
        easing: AGENCY_EASE,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (!mountedRef.current) return;
      if (finished) {
        setIsVisible(false);
        onAuthenticated?.();
      }
    });
  }, [reducedMotion, fadeAnim, exitScale, onAuthenticated]);

  useEffect(() => {
    if (!isVisible || isCheckingSession) return;
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        handleSignIn();
        return true;
      }
    );
    return () => subscription.remove();
  }, [isVisible, isCheckingSession, handleSignIn]);

  if (isCheckingSession || !isVisible) {
    return null;
  }

  const crestTranslateY = crestAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 0],
  });
  const headlineTranslateY = headlineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [22, 0],
  });
  const fieldsTranslateY = fieldsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });

  return (
    <Animated.View
      testID="editorial-login-gate"
      style={[
        styles.rootOverlay,
        {
          backgroundColor: colors.canvasPaper,
          opacity: fadeAnim,
          transform: [{ scale: exitScale }],
        },
      ]}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.sheetOuter}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.sheetContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.mainBlock}>
              {/* Header Crest */}
              <Animated.View
                style={[
                  styles.crestHeader,
                  {
                    opacity: crestAnim,
                    transform: [{ translateY: crestTranslateY }],
                  },
                ]}
              >
                <GarudaWingEmblem compact />
                <Text style={styles.brandWordmark}>GARUDA</Text>
                <Text style={styles.brandSubtitle}>LEXICAL INSTRUMENT</Text>
              </Animated.View>

              {/* Masked Editorial Headline */}
              <View style={styles.headlineMask}>
                <Animated.Text
                  style={[
                    styles.headline,
                    {
                      opacity: headlineAnim,
                      transform: [{ translateY: headlineTranslateY }],
                    },
                  ]}
                >
                  SIGN IN TO THE LEXICON
                </Animated.Text>
              </View>

              <Animated.View
                style={[
                  styles.formGroup,
                  {
                    opacity: fieldsAnim,
                    transform: [{ translateY: fieldsTranslateY }],
                  },
                ]}
              >
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>EMAIL / SCHOLAR ID</Text>
                  <TextInput
                    style={styles.input}
                    value={scholarId}
                    onChangeText={setScholarId}
                    placeholder="scholar@garudalexicon.org"
                    placeholderTextColor={colors.muted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    accessibilityLabel="Email or Scholar ID"
                    returnKeyType="next"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>PASSWORD / PASSKEY</Text>
                  <View style={styles.passwordWrap}>
                    <TextInput
                      style={styles.passwordInput}
                      value={passkey}
                      onChangeText={setPasskey}
                      placeholder="••••••••••••"
                      placeholderTextColor={colors.muted}
                      secureTextEntry={!showPasskey}
                      autoCapitalize="none"
                      autoCorrect={false}
                      accessibilityLabel="Password or Passkey"
                      returnKeyType="done"
                      onSubmitEditing={handleSignIn}
                    />
                    <Pressable
                      onPress={() => setShowPasskey((prev) => !prev)}
                      style={styles.eyeButton}
                      accessibilityRole="button"
                      accessibilityLabel={
                        showPasskey ? 'Hide passkey' : 'Show passkey'
                      }
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <MaterialIcons
                        name={showPasskey ? 'visibility-off' : 'visibility'}
                        size={20}
                        color={colors.muted}
                      />
                    </Pressable>
                  </View>
                </View>

                <Pressable
                  onPress={handleSignIn}
                  accessibilityRole="button"
                  accessibilityLabel="Log in to Garuda"
                  style={({ pressed }) => [
                    styles.loginButton,
                    pressed && styles.loginButtonPressed,
                  ]}
                >
                  <Text style={styles.loginButtonText}>LOG IN TO GARUDA</Text>
                  <MaterialIcons
                    name="check"
                    size={16}
                    color={colors.limeHighlight}
                  />
                </Pressable>

                <Pressable
                  onPress={handleSignIn}
                  accessibilityRole="button"
                  accessibilityLabel="Continue without signing in"
                  style={({ pressed }) => [
                    styles.guestButton,
                    pressed && styles.guestButtonPressed,
                  ]}
                >
                  <Text style={styles.guestButtonText}>Continue as Guest</Text>
                </Pressable>
              </Animated.View>
            </View>

            <Text style={styles.editionFooter}>
              ACCESS EDITION 01 · FOUNDATION ARCHIVE
            </Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Animated.View>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>['colors']) =>
  StyleSheet.create({
    rootOverlay: {
      ...StyleSheet.absoluteFillObject,
      zIndex: 900,
    },
    safeArea: {
      flex: 1,
    },
    sheetOuter: {
      flex: 1,
      backgroundColor: colors.canvasPaper,
    },
    sheetContent: {
      flexGrow: 1,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xl,
      paddingBottom: spacing.lg,
      justifyContent: 'space-between',
    },
    mainBlock: {
      flex: 1,
      justifyContent: 'center',
    },
    crestHeader: {
      alignItems: 'center',
      marginBottom: spacing.xxl,
      gap: 3,
    },
    brandWordmark: {
      fontSize: 12,
      fontWeight: '800',
      letterSpacing: 2.5,
      color: colors.primaryText,
    },
    brandSubtitle: {
      fontSize: 8,
      fontWeight: '600',
      letterSpacing: 2,
      color: colors.muted,
    },
    headlineMask: {
      overflow: 'hidden',
      marginBottom: spacing.xl,
    },
    headline: {
      fontSize: 22,
      fontWeight: '700',
      letterSpacing: 0.4,
      textAlign: 'center',
      color: colors.primaryText,
    },
    formGroup: {
      gap: spacing.lg,
    },
    fieldGroup: {
      gap: 6,
    },
    fieldLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 1.2,
      color: colors.muted,
    },
    input: {
      minHeight: touchTargets.androidRecommended,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.sm,
      backgroundColor: colors.elevatedSurface,
      paddingHorizontal: spacing.md,
      fontSize: typography.fontSize.body,
      color: colors.primaryText,
    },
    passwordWrap: {
      minHeight: touchTargets.androidRecommended,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: borderRadius.sm,
      backgroundColor: colors.elevatedSurface,
      paddingLeft: spacing.md,
      paddingRight: spacing.xs,
    },
    passwordInput: {
      flex: 1,
      minHeight: touchTargets.androidRecommended,
      fontSize: typography.fontSize.body,
      color: colors.primaryText,
    },
    eyeButton: {
      width: touchTargets.min,
      height: touchTargets.min,
      alignItems: 'center',
      justifyContent: 'center',
    },
    loginButton: {
      minHeight: touchTargets.androidRecommended,
      backgroundColor: colors.primaryCobalt,
      borderRadius: borderRadius.sm,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginTop: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
    loginButtonPressed: {
      opacity: 0.9,
      transform: [{ scale: 0.975 }],
    },
    loginButtonText: {
      fontSize: 13,
      fontWeight: '800',
      letterSpacing: 1.2,
      color: colors.onPrimary,
    },
    guestButton: {
      minHeight: touchTargets.min,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: borderRadius.sm,
    },
    guestButtonPressed: {
      backgroundColor: colors.pressedSurface,
      transform: [{ scale: 0.985 }],
    },
    guestButtonText: {
      fontSize: typography.fontSize.caption,
      fontWeight: '600',
      color: colors.muted,
    },
    editionFooter: {
      fontSize: 11,
      fontWeight: '600',
      letterSpacing: 0.8,
      textAlign: 'center',
      color: colors.muted,
      marginTop: spacing.xl,
    },
  });
