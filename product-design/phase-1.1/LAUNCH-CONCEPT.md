# GARUDA DICTIONARY — LAUNCH MOTION 1.0
## Concept: "The Opening Signature"

### 1. Creative Thesis
Garuda is a **modern Indian lexical instrument** — not a generic utility app or a playful mascot brand.
The opening signature bridges the native Android/iOS splash (`#2B4AE8` Cobalt) into the **Ink & Specimen Folio** editorial canvas (`#FAF7F2` warm paper / `#121316` deep slate) in under half a second.

It expresses three ideas strictly through typography, proportion, and disciplined motion:
1. **Language** — The Devanagari *Shirorekha* (headline bar) and the sculptural glyph **`ग`** (*ga*, for Garuda) anchor the cultural and linguistic identity.
2. **Precision** — A 2px hairline rule and a crisp `#C8F36B` lime index tick register like a typesetting ruler / dictionary thumb-index.
3. **Discovery** — A quiet typographic folio wipe reveals the live Search Home underneath without blocking interaction.

### 2. Anti-Cliche Guardrails
- **No** flying birds, feathers, particles, glowing blobs, or bouncing icons.
- **No** artificial `setTimeout` loading screen or splash delay.
- **No** Lottie, Reanimated 4, or heavy runtime dependencies — pure React Native `Animated` (`useNativeDriver: true`).
- **No** sound or haptic buzz on cold launch.
- **Cold-launch only:** Plays once per JS process startup (`hasPlayedColdLaunch`), never on background-to-foreground resume or tab/stack navigation.
- **Non-blocking:** Once the reveal begins, `pointerEvents="none"` ensures taps and search input on the underlying screen are never intercepted.

### 3. Continuity with Native Splash & First-Run Onboarding
- **Native Splash (`app.json`):** `#2B4AE8` Cobalt background with centered mark.
- **Returning Users:** As soon as `ThemeContext.isReady` is `true` and `SplashScreen.hideAsync()` runs, `LaunchSignature` mounts in the exact `#2B4AE8` Cobalt field, executes a ~440ms choreographed signature, and dissolves/lifts cleanly onto the Search Home canvas (respecting Light or Dark mode with zero white/light flash).
- **First-Time Users:** `LaunchSignature` runs its concise opening beat and hands off smoothly to `FirstRunWelcome` so the user experiences one continuous branded arrival rather than two competing modals.
- **Reduced Motion (`useReducedMotion()`):** Skips spatial travel and scale choreography; performs a clean, instant-ready 120ms opacity dissolve straight to the active canvas.
