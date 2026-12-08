# Garuda Dictionary — Motion Design System (UI/UX Evolution 1.0)
**Document ID:** `GD-1.0-MOTION`  
**Primary Reference:** `expo-animation` skill (`plugins/expo/skills/expo-animation/SKILL.md` + `RECIPES.md`)  
**Runtime Strategy:** Core `Animated` (`useNativeDriver: true`) + Native Stack Navigator on Expo SDK 52 (`newArchEnabled: false`).

---

## 1. The Gatekeeper Framework (`expo-animation` §1 & §2)

Before adding or tuning any animation in Garuda, it must pass two mandatory gates:

### Gate 1: Frequency Budget
| Interaction Frequency | Policy | Garuda Examples |
|---|---|---|
| **100+ times/day** | **Zero motion.** Instantaneous. | Bottom tab switching (`animation: 'none'`), keyboard typing, scroll-list rendering, Settings segmented switches. |
| **Tens of times/day** | **Near-imperceptible only (< 150ms).** | Button/chip press feedback (`scale: 0.97` over `120ms`), SearchBar clear icon fade (`120ms`), bookmark toggle response (`150ms`), list row highlight (background color swap — *never squish row scale*). |
| **Occasional** | **Standard restrained motion (180–260ms).** | Discovery-to-Results transition (`180ms`), Script indicator pill reveal (`150ms`), Copy toast enter/exit (`180ms`/`140ms`), First-run welcome modal (`260ms`). |
| **Rare / First-Time** | **Expressive signature moment.** | First-run welcome glyph entrance (`ग`), rare Word-of-the-Day reveal shimmer/entry focus. |

### Gate 2: Single-Word Purpose
Every animated transition must answer with **one word**: `feedback` · `spatial-continuity` · `state-indication` · `clarification` · `delight` (rare tier only). If it cannot be named cleanly, cut the animation.

---

## 2. Motion Constants & Easing Curves

Aligning with `expo-animation` timing standards (`Ease-Out` only — **never `Ease-In`** which delays initial visual response when the user is watching):

```typescript
// SDK 52-compatible (RN Animated API)
export const motionCurves = {
  // Strong ease-out for entering UI, clear buttons, toasts, and press settlement
  easeOut: Easing.bezier(0.23, 1, 0.32, 1),
  // Smooth ease-in-out for horizontal/repositioning movement across screen
  easeInOut: Easing.bezier(0.77, 0, 0.175, 1),
  // Crisp sheet curve for modal sheets
  sheet: Easing.bezier(0.32, 0.72, 0, 1),
} as const;

export const motionDurations = {
  press: 120,      // Physical button/chip tactile feedback
  fast: 140,       // Clear icon show/hide, toast exit (20% faster than entrance)
  feedback: 150,   // Bookmark star tactile pop, script badge reveal
  toastEnter: 180, // Copy/saved toast slide & fade in
  collapse: 200,   // Discovery collapse -> search results transition
  screen: 200,     // Word Detail / Settings native stack transition
  modal: 260,      // First-run welcome modal sheet entrance
} as const;
```

---

## 3. Complete Component Motion Specification

| Interaction | Trigger | Purpose | Duration & Curve | Animated Properties | Interruption Behavior | Reduced-Motion Alternative | Performance Notes (Mid-Range Android) |
|---|---|---|---|---|---|---|---|
| **Bottom Tab Switch** | Tap tab bar slot | Clarity (peer context) | `0ms` (`animation: 'none'`) | Instant content switch | Instant switch | Identical (zero motion) | Zero frame drop; preserves FlatList scroll offset cleanly. |
| **Stack Push / Pop (Word Detail, Settings)** | Tap `EntryCard` or Settings `⚙` | Spatial continuity | Platform default / `200ms` Native Stack `slide_from_right` | Native hardware stack transition | Native gesture/hardware back interrupts smoothly | Switch `animation` to `'fade'` when reduced motion is enabled | Runs completely on native Android Window/Fragment thread. Zero JS cost. |
| **Interactive Pill / Chip / Button Press** | `onPressIn` -> `onPressOut` | Feedback (finger tactile) | `120ms` `easeOut` | `transform: [{ scale: 0.97 }]` on buttons/chips only | Cancels immediately on `onPressOut` or finger drag past `pressRetentionOffset` | Skip scale; retain subtle background/opacity tint only | **Never scale full-width list rows** (`EntryCard`, `HistoryRow`); list rows change background fill instead. |
| **SearchBar Focus Highlight** | TextInput `onFocus` / `onBlur` | State indication | `0ms–120ms` | Border color transition (`line` -> `primaryCobalt`) | Immediate state flip | Identical | Instantaneous; avoids layout jumps inside sticky search header. |
| **SearchBar Clear Button (`×`)** | `query.length` `0` <-> `>0` | State indication | `120ms` `easeOut` | `opacity` (`0 -> 1`), `transform: [{ scale: 0.92 -> 1 }]` (never `scale(0)`) | Stops active `Animated.timing` on reverse (`anim.stop()`) | Instant `setValue(0 or 1)` | Uses `useNativeDriver: true`. Cleanup stops animation on unmount. |
| **Script Indicator Reveal** | First non-whitespace char typed | Explanation (Devanagari vs Roman) | `150ms` `easeOut` | `opacity` (`0 -> 1`), `translateY` (`-4 -> 0`) | Stops cleanly if query cleared mid-flight | Instant fade (`opacity: 1`), `translateY: 0` | Zero Yoga layout thrash (reserved container height or smooth transition). |
| **Discovery <-> Results View Swap** | Debounced `hasQuery` flips `false` <-> `true` | Preventing jarring swap | `180ms` `easeOut` | Container `opacity` crossfade (`0.96 -> 1` opacity on list container — **never** per-row stagger in `FlatList`) | Previous query results swap immediately without stagger lock | Instant swap (`0ms`) | **Anti-slop rule:** Never put `FadeInDown.delay(i * 40)` on `FlatList` rows (recycled rows flicker on scroll). |
| **Bookmark Toggle (`☆` <-> `★`)** | Tap Bookmark star | Feedback | `150ms` `easeOut` | Star glyph scale pulse (`0.9 -> 1.15 -> 1.0`) + color flip | Re-tap reverses target immediately | Instant glyph & color swap without scale | Synchronized via global `BookmarksContext` so tap reflects across every mounted tab instantly. |
| **Copy / Save Floating Toast** | Tap Copy word / Copy entry / Share | State confirmation | Enter `180ms` `easeOut`, Hold `2000ms`, Exit `140ms` `easeOut` | `opacity` (`0 <-> 1`), `translateY` (`+12 <-> 0`) anchored to `insets.bottom + 16` | New copy action resets timer and updates text in place | Fade only (`opacity: 0 <-> 1`), zero `translateY` | Positioned above gesture home bar (`useSafeAreaInsets`). Timer cleared strictly on unmount. |
| **First-Run Welcome Modal** | First launch (`!completed`) | Spatial onboarding entry | Enter `260ms` `sheet` (`0.32, 0.72, 0, 1`) | Backdrop `opacity` + Sheet `translateY` (`100% -> 0`) | Closing triggers clean exit before unmount | Backdrop fade + sheet instant position (`translateY: 0`) | `useNativeDriver: true` exclusively on backdrop opacity and sheet transform. |

---

## 4. Technical Strategy & Future SDK Upgrade Boundary

1. **Current SDK 52 Implementation (Phase 1.0 UI/UX Evolution)**:
   - Retain React Native `Animated` with `useNativeDriver: true` via centralized helpers in [`src/theme/motion.ts`](file:///Users/shubh2008mehrotragmail.com/Downloads/garuda-dictionary/src/theme/motion.ts).
   - Never animate `height`, `width`, `padding`, `margin`, `top`, `elevation`, or `BlurView` intensity — animate **`transform` and `opacity` only**.
   - Never call `setState` inside scroll handlers or `Keyboard.addListener` loops.
   - Always check `useReducedMotion()` at hook level and provide non-translating, non-scaling alternatives.
2. **Future SDK 54–56+ Upgrade Track (Separate Engineering ADR)**:
   - Adopting `expo-animation`'s full `react-native-reanimated` v4 + `react-native-worklets` + `react-native-gesture-handler` stack requires enabling the New Architecture (`newArchEnabled: true`) and upgrading Expo SDK. Until that migration executes separately, all animations stay 100% compatible with SDK 52 / RN 0.76.9 Legacy Architecture.
