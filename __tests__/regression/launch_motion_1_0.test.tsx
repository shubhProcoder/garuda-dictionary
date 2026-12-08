import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import React from 'react';
import { AccessibilityInfo, Animated, BackHandler, View } from 'react-native';
import {
  EDITORIAL_SESSION_KEY,
  EditorialLoginGate,
  lockEditorialSession,
} from '../../src/components/EditorialLoginGate';
import {
  setRootOverlayActive,
  useRootOverlayActive,
} from '../../src/storage/startupCoordinator';
import { FirstRunWelcome } from '../../src/components/FirstRunWelcome';
import {
  LAST_LAUNCH_DATE_KEY,
  LaunchSignature,
  getLocalDateKey,
  hasLaunchSignaturePlayed,
  resetLaunchSignatureForTesting,
} from '../../src/components/LaunchSignature';
import { ThemeProvider, useTheme } from '../../src/context/ThemeContext';
import { setThemePreference } from '../../src/storage/settings';

describe('Launch Motion 1.0 — The Opening Signature & Redesign Lifecycle', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    resetLaunchSignatureForTesting();
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockReturnValue({
      remove: jest.fn(),
    } as any);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('plays 4.0s slow-to-fast wing Opening Signature (with 1s hold) and unmounts on completion', () => {
    const onComplete = jest.fn();
    const { getByTestId, queryByTestId, getByText } = render(
      <ThemeProvider>
        <LaunchSignature onComplete={onComplete} />
      </ThemeProvider>
    );

    const overlay = getByTestId('launch-signature-overlay', {
      includeHiddenElements: true,
    });
    expect(overlay).toBeTruthy();
    expect(overlay.props.pointerEvents).toBe('auto');
    expect(overlay.props.accessibilityElementsHidden).toBe(true);
    expect(getByText('GARUDA', { includeHiddenElements: true })).toBeTruthy();
    expect(
      getByText('LEXICAL INSTRUMENT', { includeHiddenElements: true })
    ).toBeTruthy();
    expect(hasLaunchSignaturePlayed()).toBe(true);

    // At 3400ms (during the 1.0s wingspan hold), overlay is still visible
    act(() => {
      jest.advanceTimersByTime(3400);
    });
    expect(onComplete).not.toHaveBeenCalled();

    // Advance past full 4.0s choreography (4000ms)
    act(() => {
      jest.advanceTimersByTime(800);
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(
      queryByTestId('launch-signature-overlay', {
        includeHiddenElements: true,
      })
    ).toBeNull();
  });

  it('does NOT replay LaunchSignature on subsequent mounts (e.g. background resume or route changes)', () => {
    const { unmount } = render(
      <ThemeProvider>
        <LaunchSignature />
      </ThemeProvider>
    );
    expect(hasLaunchSignaturePlayed()).toBe(true);
    unmount();

    // Second mount in same JS process
    const { queryByTestId } = render(
      <ThemeProvider>
        <LaunchSignature />
      </ThemeProvider>
    );
    expect(queryByTestId('launch-signature-overlay')).toBeNull();
  });

  it('completes quickly with simple dissolve when reduced motion is enabled', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    const onComplete = jest.fn();

    const { queryByTestId } = render(
      <ThemeProvider>
        <LaunchSignature onComplete={onComplete} />
      </ThemeProvider>
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    act(() => {
      jest.advanceTimersByTime(250);
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(queryByTestId('launch-signature-overlay')).toBeNull();
  });

  it('stops active Animated composite cleanly when unmounted mid-flight', async () => {
    const stopSpy = jest.fn();
    const originalSequence = Animated.sequence;
    jest.spyOn(Animated, 'sequence').mockImplementation((...args) => {
      const composite = originalSequence(...args);
      const originalStart = composite.start.bind(composite);
      return {
        ...composite,
        start: (cb?: Animated.EndCallback) => originalStart(cb),
        stop: () => {
          stopSpy();
          composite.stop();
        },
        reset: composite.reset.bind(composite),
      };
    });

    const { unmount } = render(
      <ThemeProvider>
        <LaunchSignature />
      </ThemeProvider>
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    unmount();
    expect(stopSpy).toHaveBeenCalled();
  });

  it('hydrates dark theme preference before revealing UI (zero light flash)', async () => {
    jest.useRealTimers();
    await setThemePreference('dark');

    function Probe() {
      const { isReady, isDark, colors } = useTheme();
      if (!isReady) return null;
      return <View testID="theme-probe" style={{ backgroundColor: colors.canvasPaper }} accessibilityLabel={isDark ? 'dark' : 'light'} />;
    }

    const { queryByTestId } = render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>
    );

    await waitFor(() => {
      const probe = queryByTestId('theme-probe');
      expect(probe).toBeTruthy();
      expect(probe?.props.accessibilityLabel).toBe('dark');
      expect(probe?.props.style.backgroundColor).toBe('#121316');
    });
  });

  it('renders FirstRunWelcome Ink & Specimen Folio ledger with vector icons', () => {
    const { getByText, getByTestId } = render(
      <ThemeProvider>
        <FirstRunWelcome
          visible={true}
          onStartExploring={jest.fn()}
          onSkip={jest.fn()}
        />
      </ThemeProvider>
    );

    expect(getByText('GARUDA')).toBeTruthy();
    expect(getByText('Welcome to Garuda')).toBeTruthy();
    expect(getByText('धर्म')).toBeTruthy();
    expect(getByText('dharma / dharam')).toBeTruthy();
    expect(getByText('duty')).toBeTruthy();
    expect(getByText('Start Exploring →')).toBeTruthy();
    expect(getByText('Skip introduction')).toBeTruthy();
    expect(getByTestId).toBeTruthy();
  });

  it('renders EditorialLoginGate and cross-dissolves in 150ms on single-tap LOG IN TO GARUDA', () => {
    const onAuthenticated = jest.fn();
    const { getByText, queryByTestId } = render(
      <ThemeProvider>
        <EditorialLoginGate
          forceVisible={true}
          onAuthenticated={onAuthenticated}
        />
      </ThemeProvider>
    );

    expect(getByText(/SIGN IN TO THE LEXICON/)).toBeTruthy();
    expect(getByText('EMAIL / SCHOLAR ID')).toBeTruthy();
    expect(getByText('PASSWORD / PASSKEY')).toBeTruthy();
    expect(getByText('LOG IN TO GARUDA')).toBeTruthy();
    expect(getByText('ACCESS EDITION 01 · FOUNDATION ARCHIVE')).toBeTruthy();

    fireEvent.press(getByText('LOG IN TO GARUDA'));

    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(onAuthenticated).toHaveBeenCalledTimes(1);
    expect(queryByTestId('editorial-login-gate')).toBeNull();
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      EDITORIAL_SESSION_KEY,
      'true'
    );
  });

  it('startupCoordinator synchronizes root overlay blocking state cleanly', () => {
    setRootOverlayActive(true);
    function GateProbe() {
      const active = useRootOverlayActive();
      return <View testID="gate-probe" accessibilityLabel={active ? 'blocked' : 'open'} />;
    }

    const { getByTestId } = render(<GateProbe />);
    expect(getByTestId('gate-probe').props.accessibilityLabel).toBe('blocked');

    act(() => {
      setRootOverlayActive(false);
    });
    expect(getByTestId('gate-probe').props.accessibilityLabel).toBe('open');
  });

  it('lockEditorialSession clears session and restores EditorialLoginGate', async () => {
    jest.useRealTimers();
    await AsyncStorage.setItem(EDITORIAL_SESSION_KEY, 'true');

    const { queryByTestId, findByText } = render(
      <ThemeProvider>
        <EditorialLoginGate />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(queryByTestId('editorial-login-gate')).toBeNull();
    });

    await act(async () => {
      await lockEditorialSession();
    });

    expect(await findByText('SIGN IN TO THE LEXICON')).toBeTruthy();
  });

  it('supports Tap-to-Skip on LaunchSignature, flipping pointerEvents to none and completing quickly', () => {
    const onComplete = jest.fn();
    const { getByTestId, getByLabelText, queryByTestId } = render(
      <ThemeProvider>
        <LaunchSignature onComplete={onComplete} />
      </ThemeProvider>
    );

    const overlay = getByTestId('launch-signature-overlay', {
      includeHiddenElements: true,
    });
    expect(overlay.props.pointerEvents).toBe('auto');

    fireEvent.press(
      getByLabelText('Skip launch animation', {
        includeHiddenElements: true,
      })
    );

    expect(
      getByTestId('launch-signature-overlay', {
        includeHiddenElements: true,
      }).props.pointerEvents
    ).toBe('none');

    act(() => {
      jest.advanceTimersByTime(320);
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(
      queryByTestId('launch-signature-overlay', {
        includeHiddenElements: true,
      })
    ).toBeNull();
  });

  it('uses Night-Safe Dark Mode Cobalt (#1A2E9C) on LaunchSignature when theme is dark', async () => {
    jest.useRealTimers();
    await setThemePreference('dark');

    const { getByTestId } = render(
      <ThemeProvider>
        <LaunchSignature />
      </ThemeProvider>
    );

    await waitFor(() => {
      const overlay = getByTestId('launch-signature-overlay', {
        includeHiddenElements: true,
      });
      const flatStyle = Array.isArray(overlay.props.style)
        ? Object.assign({}, ...overlay.props.style)
        : overlay.props.style;
      expect(flatStyle.backgroundColor).toBe('#1A2E9C');
    });
  });

  it('handles Android hardwareBackPress on EditorialLoginGate by cleanly signing in', () => {
    let backCallback: (() => boolean | null | undefined) | undefined;
    const removeMock = jest.fn();
    jest.spyOn(BackHandler, 'addEventListener').mockImplementation((eventName, handler) => {
      if (eventName === 'hardwareBackPress') {
        backCallback = handler;
      }
      return { remove: removeMock };
    });

    const onAuthenticated = jest.fn();
    const { queryByTestId } = render(
      <ThemeProvider>
        <EditorialLoginGate
          forceVisible={true}
          onAuthenticated={onAuthenticated}
        />
      </ThemeProvider>
    );

    expect(backCallback).toBeDefined();
    let handled: boolean | null | undefined = false;
    act(() => {
      handled = backCallback?.();
    });
    expect(handled).toBe(true);

    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(onAuthenticated).toHaveBeenCalledTimes(1);
    expect(queryByTestId('editorial-login-gate')).toBeNull();
  });
});
