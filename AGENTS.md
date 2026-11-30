# Garuda Dictionary — Project Design & Engineering Rules

Always consult these verified workspace guides before modifying UI, styling, navigation, animations, or adding dependencies in this repository.

## 1. Runtime & SDK Boundaries (Critical)
- **Framework Baseline**: Expo SDK `~52.0.40`, React Native `0.76.9` (`newArchEnabled: false`), Expo Router `~4.0.17`, TypeScript strict mode.
- **Do NOT upgrade** Expo SDK, React Native, or Expo Router unless explicitly instructed in a dedicated migration phase.
- **Do NOT install** `react-native-reanimated` v4, `react-native-worklets`, `@expo/ui`, or `NativeTabs` (`expo-router/unstable-native-tabs`) on SDK 52 — they require newer Expo SDKs and/or New Architecture (`newArchEnabled: true`).
- Always use `npx expo install <pkg>` when adding Expo-compatible packages; never use raw `npm install` for native packages.

## 2. Installed Design & Engineering Skills
The official Expo skills (from `github.com/expo/skills`, commit `73052129`, MIT license) are installed locally in `.agents/skills/`:
- **Design Language & Token Audits**: `.agents/skills/expo-design-system/SKILL.md` (and `references/audit.md`, `references/native-slop.md`)
- **Native Screen & Android UI**: `.agents/skills/expo-native-ui/SKILL.md` (and `references/icons.md`)
- **Motion & Interaction Restraint**: `.agents/skills/expo-animation/SKILL.md` (and `RECIPES.md`)
- **Expo Router Navigation**: `.agents/skills/expo-router/SKILL.md`
- **SDK Compatibility Router**: `.agents/skills/expo-overview/SKILL.md`

Garuda's established identity and architecture take precedence over generic skill examples.

## 3. Garuda Design Playbook (`product-design/phase-1.0/`)
Before writing or reviewing UI code, read the active Garuda specifications:
- `product-design/phase-1.0/DESIGN-DNA.md` — **"Modern Indian Lexical Instrument"** visual direction
- `product-design/phase-1.0/VISUAL-DESIGN-SYSTEM.md` — Approved Light (`#FAF7F2`) / Dark (`#121316`) tokens, `devanagariLineHeight()`, 4-pt grid, vector icon policy (zero emojis)
- `product-design/phase-1.0/MOTION-DESIGN-SYSTEM.md` — Frequency gates, core `Animated` (`useNativeDriver: true`) specs, reduced-motion contract
- `product-design/phase-1.0/ANTI-AI-UI-CHECKLIST.md` — Mandatory quality gates rejecting card-slop, duplicate headers, RN `SafeAreaView`, and hardcoded hexes
- `product-design/phase-1.0/DESIGN-REVIEW.md` — Verified audit findings for remediation

## 4. Non-Negotiable UI Implementation Standards
- Keep `<SearchBar>` pinned cleanly on Search Home so it never scrolls out of reach.
- Always import `SafeAreaView` from `react-native-safe-area-context`, never from `react-native`.
- Never disable font scaling (`allowFontScaling={false}` is prohibited); compute Devanagari line heights with `devanagariLineHeight(fontSize)`.
- Ensure every interactive control meets `44×44pt` (`48dp` Android) via `hitSlop`, has `accessibilityRole`/`accessibilityLabel`, and shows explicit `Pressable` pressed feedback.
- Keep `src/data/entries.json` (70 entries) and the deterministic search ranking intact; display honest engine match reasons only.
