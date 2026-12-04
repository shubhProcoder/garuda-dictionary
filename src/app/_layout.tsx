import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { EditorialLoginGate } from '../components/EditorialLoginGate';
import {
  LaunchSignature,
  hasLaunchSignaturePlayed,
} from '../components/LaunchSignature';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { setRootOverlayActive } from '../storage/startupCoordinator';

// Prevent native splash screen from auto-hiding until initial layout is ready
SplashScreen.preventAutoHideAsync().catch(() => {
  /* reloading the app might cause some race conditions, ignore */
});

function RootNavigation() {
  const { colors, isDark, isReady } = useTheme();
  const [launchDone, setLaunchDone] = useState(() => hasLaunchSignaturePlayed());
  const [loginBlocking, setLoginBlocking] = useState(true);

  useEffect(() => {
    setRootOverlayActive(!launchDone || loginBlocking);
    return () => {
      setRootOverlayActive(false);
    };
  }, [launchDone, loginBlocking]);

  useEffect(() => {
    // Hide native splash screen once the theme and initial preferences are ready
    if (isReady) {
      SplashScreen.hideAsync().catch((err) => {
        console.warn('Failed to hide splash screen:', err);
      });
    }
  }, [isReady]);

  // Prevent flashing unhydrated content before stored preferences are ready
  if (!isReady) {
    return null;
  }

  return (
    <>
      <StatusBar
        style={isDark ? 'light' : 'dark'}
        backgroundColor={colors.canvasPaper}
      />
      <Stack
        screenOptions={{
          animation: 'slide_from_right',
          headerStyle: {
            backgroundColor: colors.canvasPaper,
          },
          headerTintColor: colors.primaryCobalt,
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 16,
            color: colors.primaryText,
          },
          contentStyle: {
            backgroundColor: colors.canvasPaper,
          },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="entry/[id]"
          options={{
            headerShown: false,
            title: 'WORD DETAIL',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="settings"
          options={{
            headerShown: false,
            title: 'SETTINGS',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="compose"
          options={{
            headerShown: false,
            title: 'FORMAT & ADAPT',
            headerBackTitle: 'Back',
          }}
        />
      </Stack>
      <EditorialLoginGate onBlockingChange={setLoginBlocking} />
      <LaunchSignature onComplete={() => setLaunchDone(true)} />
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootNavigation />
    </ThemeProvider>
  );
}
