# LAUNCH MOTION QA & REGRESSION CHECKLIST

## 1. Functional & Lifecycle Gates
- [ ] Cold launch plays `LaunchSignature` once and unmounts cleanly (`onComplete` callback fires).
- [ ] Background -> foreground resume (`AppState` `'background'` -> `'active'`) does NOT replay `LaunchSignature`.
- [ ] Tab switches (`Search`, `Lexicon`, `Saved`, `History`) and stack pushes (`Word Detail`, `Settings`) do NOT replay `LaunchSignature`.
- [ ] `ThemeContext` dark-mode preference (`#121316`) is hydrated before `LaunchSignature` reveals the underlying screen — zero `#FAF7F2` light flash.
- [ ] `FirstRunWelcome` coordinates cleanly with `LaunchSignature` on first launch (no competing double-flash).

## 2. Motion & Performance Gates
- [ ] All `Animated` calls use `useNativeDriver: true`.
- [ ] `useReducedMotion()` enabled: skips spatial/scale motion and completes via `120ms` opacity dissolve.
- [ ] `pointerEvents="none"` prevents touch blocking during reveal.
- [ ] Unmounting mid-animation stops `Animated.CompositeAnimation` cleanly with zero console warnings.

## 3. Verification Matrix
- Jest lifecycle & regression tests (`__tests__/regression/launch_motion_1_0.test.tsx`).
- Full Jest suite (`npm test -- --silent`) + TypeScript (`npx tsc --noEmit`) + `npx -y expo-doctor`.
- Headless Chrome CDP frame capture on exported web bundle (`npx expo export -p web`) across Light, Dark, Reduced Motion, and Onboarding states.
