# MOTION STORYBOARD — "THE OPENING SIGNATURE"

Total active duration (standard motion): **~440ms** (non-blocking; `pointerEvents="none"` throughout exit).
Total duration (reduced motion): **120ms** simple opacity dissolve.

## Beat-by-Beat Breakdown

### Beat 0 — Native Continuity (`0ms`)
- **State:** `ThemeContext.isReady` flips `true`; `SplashScreen.hideAsync()` is called.
- **Visual:** Full-screen Cobalt veil (`#2B4AE8`) matching `app.json` `splash.backgroundColor`.
- **Center Lockup:** Sculptural Devanagari specimen `ग` (`72pt`, white `#FFFFFF`, `devanagariLineHeight(72)`) sits centered above a collapsed `2px` Shirorekha rule (`scaleX: 0`).

### Beat 1 — Shirorekha Registration (`0ms – 160ms`)
- **Motion:**
  - The horizontal Shirorekha hairline (`#FFFFFF` at 35% opacity) + crisp `#C8F36B` Lime index tick (`28px` width) draws outward (`scaleX: 0 -> 1`, `160ms`, `motionCurves.decelerate`).
  - Editorial wordmark `GARUDA` + `DICTIONARY` (tracked uppercase) settles `8px -> 0px` upward with `opacity: 0 -> 1` (`160ms`, `motionCurves.decelerate`).
- **Meaning:** Precision typesetting & lexical registration.

### Beat 2 — Specimen Hold (`160ms – 240ms`)
- **Motion:** Brief `80ms` optical settle so the eye registers the lockup (`ग` + Shirorekha + Lime index + `GARUDA / DICTIONARY`) cleanly without feeling rushed or stalled.

### Beat 3 — Folio Curtain Reveal (`240ms – 440ms`)
- **Motion:**
  - Cobalt veil translates subtly upward (`translateY: 0 -> -24px`) while fading (`opacity: 1 -> 0`) over `200ms` (`motionCurves.easeOut`, `motionDurations.screen`).
  - Center lockup scales subtly (`1 -> 0.96`) and fades (`opacity: 1 -> 0`) in lockstep.
  - Underlying Search Home (already mounted and hydrated in the user's Light `#FAF7F2` or Dark `#121316` theme) is revealed immediately.
- **Completion:** Component sets internal `finished = true` and unmounts cleanly from the tree (`return null`), leaving zero overlay nodes in the hierarchy.
