# ANIMATION SPECIFICATION — `LaunchSignature.tsx`

## 1. Technical Architecture
- **Component:** `src/components/LaunchSignature.tsx`
- **Host:** `src/app/_layout.tsx` (`RootNavigation`, rendered inside `<ThemeProvider>` once `isReady === true`)
- **Animation Engine:** React Native `Animated` (`useNativeDriver: true` for all animated properties).
- **Animated Properties Only:** `opacity`, `transform: [{ translateY }, { scaleX }, { scale }]`. Zero layout-property (`width`, `height`, `top`, `left`) animations.

## 2. State & Lifecycle Rules
- **Module-level guard:** `let hasPlayedColdLaunch = false;` (with exported `resetLaunchSignatureForTesting()` helper strictly for Jest tests).
- **Cold-launch guarantee:**
  - On mount, if `hasPlayedColdLaunch` is already `true`, `LaunchSignature` returns `null` immediately without creating or running animations.
  - Once started, `hasPlayedColdLaunch = true` is set immediately so re-renders, route changes, or `AppState` background->foreground transitions never replay the sequence.
- **Cleanup:** `useEffect` cleanup calls `.stop()` on the active `Animated.CompositeAnimation` and clears any fallback timer so unmounting mid-flight never leaks or triggers `setState` after unmount.
- **Touch pass-through:** Root container uses `pointerEvents="none"` from mount (or as soon as reveal begins — in fact, `pointerEvents="none"` from `t=0` guarantees the user's immediate tap on Search Home is never swallowed).

## 3. Token Alignment (`src/theme/motion.ts` & `src/theme/tokens.ts`)
- `backgroundColor`: `colors.primaryCobalt` (`#2B4AE8`) — matches `app.json` native splash.
- `indexAccent`: `colors.limeHighlight` (`#C8F36B`).
- `glyphColor`: `colors.onPrimary` (`#FFFFFF`).
- `Durations`:
  - Registration: `160ms` (`motionCurves.decelerate`)
  - Optical hold: `80ms`
  - Reveal/dissolve: `motionDurations.screen` (`200ms`, `motionCurves.easeOut`)
  - Reduced motion dissolve: `motionDurations.fast` (`120ms`, `motionCurves.easeOut`)

## 4. Accessibility
- Reads `useReducedMotion()` from `src/theme/motion.ts`.
- Root container marked `accessibilityElementsHidden={true}` and `importantForAccessibility="no-hide-descendants"` so screen readers focus directly on the live Search Home screen without announcing a decorative launch veil.
