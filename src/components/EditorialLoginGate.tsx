import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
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
import { motionCurves, useReducedMotion } from '../theme/motion';
import { borderRadius, spacing, touchTargets, typography } from '../theme/tokens';
import { GarudaWingEmblem } from './LaunchSignature';

export const EDITORIAL_SESSION_KEY = '@garuda:editorial_session:v1';

export interface EditorialLoginGateProps {
  /** Override visibility for testing or controlled flows. */
  forceVisible?: boolean;
  onAuthenticated?: () => void;
}

/**
 * Editorial Login Screen ("SIGN IN TO THE LEXICON")
 * Local/offline access gate matching Storyboard Frames 04 & 05.
 * Single-tap "LOG IN TO GARUDA" cross-dissolves in 150ms directly to Search Home.
 */
export function EditorialLoginGate({
  forceVisible,
  onAuthenticated,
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

    return () => {
      mountedRef.current = false;
    };
  }, [forceVisible]);

  const handleSignIn = () => {
    if (submittingRef.current) return;
    submittingRef.current = true;

    AsyncStorage.setItem(EDITORIAL_SESSION_KEY, 'true').catch(() => {});

    if (reducedMotion) {
      setIsVisible(false);
      onAuthenticated?.();
      return;
    }

    // Phase 05: 150ms cross-dissolve to Home
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 150,
      easing: motionCurves.easeInOut,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!mountedRef.current) return;
      if (finished) {
        setIsVisible(false);
        onAuthenticated?.();
      }
    });
  };

  if (isCheckingSession || !isVisible) {
    return null;
  }

  return (
    <Animated.View
      testID="editorial-login-gate"
      style={[
        styles.rootOverlay,
        {
          backgroundColor: colors.canvasPaper,
          opacity: fadeAnim,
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
              <View style={styles.crestHeader}>
                <GarudaWingEmblem compact />
                <Text style={styles.brandWordmark}>GARUDA</Text>
                <Text style={styles.brandSubtitle}>LEXICAL INSTRUMENT</Text>
              </View>

              <Text style={styles.headline}>SIGN IN TO THE LEXICON</Text>

              <View style={styles.formGroup}>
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
              </View>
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
    headline: {
      fontSize: 22,
      fontWeight: '700',
      letterSpacing: 0.4,
      textAlign: 'center',
      color: colors.primaryText,
      marginBottom: spacing.xl,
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
      opacity: 0.88,
      transform: [{ scale: 0.99 }],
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
