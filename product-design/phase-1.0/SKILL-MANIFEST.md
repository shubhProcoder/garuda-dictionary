# Garuda Dictionary — Expo Skill Manifest
**Document ID:** `GD-1.0-MANIFEST`  
**Phase:** UI/UX Evolution 1.0 — Phase 0 (Workflow Setup)  
**Verified App Runtime:** Expo SDK `~52.0.40` | React Native `0.76.9` (`newArchEnabled: false`) | Expo Router `~4.0.17`  

---

## 1. Upstream Repository & Source Revision

| Field | Value |
|---|---|
| **Upstream Repository** | [`https://github.com/expo/skills`](https://github.com/expo/skills) |
| **Upstream Copyright / License** | MIT License — Copyright (c) 2025-present 650 Industries, Inc. (aka Expo) |
| **Pinned Upstream Commit** | `73052129b6d06f19b5687235cda582ab8d085cf3` (`HEAD` on `main`, verified 2026-12-08) |
| **Workspace Install Root** | `.agents/skills/` (Antigravity hierarchical workspace discovery path) |
| **Rule Anchor** | `AGENTS.md` (Repository root) |

---

## 2. Installation Record & Fallback Verification

### Primary CLI Attempt
Commands executed from project root `/Users/shubh2008mehrotragmail.com/Downloads/garuda-dictionary`:
```bash
npx skills@latest add expo/skills --skill expo-overview --agent antigravity
```
**Observed Failure:**
`skills@1.10.1` aborted before fetching skills due to an incompatible Node.js runtime engine requirement:
```text
npm warn EBADENGINE Unsupported engine {
  package: 'skills@1.10.1',
  required: { node: '>=22.20.0' },
  current: { node: 'v20.20.2', npm: '10.8.2' }
}
SyntaxError: The requested module 'fs/promises' does not provide an export named 'glob'
    at .../skills/dist/cli.mjs:10
```

### Verified Upstream Fallback Installation
Per project instructions, the upstream GitHub repository (`https://github.com/expo/skills` @ `73052129b6d06f19b5687235cda582ab8d085cf3`) was cloned cleanly, verified, and the exact five skill directories from `plugins/expo/skills/` were installed into `.agents/skills/` for native Antigravity workspace discovery:

| Skill Name | Install Status | Local Path (`SKILL.md`) | Verified Reference Files | Upstream Attribution |
|---|---|---|---|---|
| `expo-overview` | Installed (Fallback) | `.agents/skills/expo-overview/SKILL.md` | `references/launch-without-dev-menu.md` | Expo (`expo/skills`, MIT) |
| `expo-design-system` | Installed (Fallback) | `.agents/skills/expo-design-system/SKILL.md` | `references/audit.md`, `references/native-slop.md` | Expo (`expo/skills`, MIT) |
| `expo-native-ui` | Installed (Fallback) | `.agents/skills/expo-native-ui/SKILL.md` | `controls.md`, `gradients.md`, `icons.md`, `media.md`, `storage.md`, `visual-effects.md`, `webgpu-three.md` | Expo (`expo/skills`, MIT) |
| `expo-animation` | Installed (Fallback) | `.agents/skills/expo-animation/SKILL.md` | `RECIPES.md`, `LICENSE` | Expo & Emil Kowalski (`expo/skills`, MIT) |
| `expo-router` | Installed (Fallback) | `.agents/skills/expo-router/SKILL.md` | `form-sheet.md`, `route-structure.md`, `search.md`, `tabs.md`, `toolbar-and-headers.md`, `zoom-transitions.md` | Expo (`expo/skills`, MIT) |

---

## 3. Skill Application Hierarchy for Garuda

| Design Responsibility | Primary Reference Skill | Binding Precedence Rule |
|---|---|---|
| Design tokens, drift audits, component contracts | `expo-design-system` | **Garuda Design DNA & Tokens win** on visual identity, brand palette, and Devanagari typography scale. |
| Platform idioms, Material 3 vs HIG, icons, safe areas, shadows | `expo-native-ui` | Adapt to **Expo SDK 52 / `newArchEnabled: false`** (no CSS `boxShadow`, no `@expo/ui`, no `Color` API from SDK 55+). |
| Motion frequency gates, curves, gesture handoffs, reduced motion | `expo-animation` | Apply timing/purpose rules with built-in **RN `Animated` (`useNativeDriver: true`) + Native Stack** on SDK 52 (Reanimated 4 / `react-native-worklets` require SDK 54+ / New Arch). |
| Route groups, stack options, tab state, Android keyboard mode | `expo-router` | Keep existing 4-tab + stack topology; enforce stack headers over hand-rolled duplicate back buttons. |
| Compatibility gating, install method, SDK boundary checks | `expo-overview` | Mandatory check before adopting any skill snippet referencing SDK 54–56+ APIs. |

---

## 4. SDK 52 Compatibility Guardrails (Critical)

Upstream `expo/skills` examples frequently target Expo SDK 55–56+ and the New Architecture. The rules below prevent incompatible upgrades inside UI/UX Evolution 1.0:

1. **Do NOT use `expo/ui` (`@expo/ui`), `NativeTabs` (`expo-router/unstable-native-tabs`), or `Color` from `expo-router` v5+**: Those APIs require SDK 54–56+ and/or React Compiler / New Architecture runtime bindings absent in Expo SDK `~52.0.40`.
2. **Do NOT install `react-native-reanimated` v4 or `react-native-worklets`**: `app.json` has `"newArchEnabled": false`. Keep core `Animated` with `useNativeDriver: true` + `motion.ts` unless a separate Engineering ADR approves New Architecture migration.
3. **Do NOT replace `elevation` with CSS `boxShadow`**: CSS `boxShadow` in React Native 0.76 requires Fabric (`newArchEnabled: true`). Instead, reduce visual reliance on shadows via paper tone + hairline borders, reserving restrained `elevation: 1–2` for floating toasts/overlays.
4. **DO adopt SDK-52-safe native improvements from the skills**:
   - `SafeAreaView` from `react-native-safe-area-context` (already installed at `4.12.0`).
   - Vector icons cleanly rendered per platform (`@expo/vector-icons/MaterialIcons` or custom crisp monochrome SVG/vector icons via existing Expo dependencies, zero emoji icons).
   - Native Stack header configuration instead of duplicate manual back buttons.
   - `userInterfaceStyle: "automatic"` in `app.json` (when implementation begins) so Android System Dark Mode propagates cleanly.
   - `keyboardShouldPersistTaps="handled"` + pinned search input + frequency-gated restraint in animation.
