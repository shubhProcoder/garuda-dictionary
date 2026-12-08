# Garuda Dictionary — शब्दकोश

An offline-first Hindi–English lexical instrument built with **Expo SDK 52**, **React Native**, and **Expo Router**. Designed around a **"Modern Indian Lexical Instrument"** aesthetic (Crisp Alabaster `#F6F8FC`, Cool Slate `#0F172A`, Cobalt `#2B4AE8`, and Lime `#C8F36B`), Garuda pairs deterministic Devanagari/IAST/Roman search with spaced-repetition study, editorial mini-games, and offline register adaptation.

---

## Key Features

### 1. Deterministic Multi-Script Search (`Index`)
- **70 curated Hindi–English entries** (`src/data/entries.json`) validated with Zod schemas.
- **Script-agnostic lookup**: Devanagari (`धर्म`), IAST (`dharma`), and everyday Roman variants (`dharm`) resolve to the exact same entry.
- **Normalizer & ranking (`src/engine/`)**: folds diacritics (`ā`, `ī`, `ū`), `ś`/`ṣ`/`sh`, `v`/`w`, optional trailing inherent `a`, prefix/substring matches, and Levenshtein typo tolerance, with honest match-reason explanations.
- **Pinned Search Console**: `<SearchBar>`, script indicator, POS filter pills, Word of the Day, recent searches, inline bookmarking, and quick links to **Lexicon**, **Saved**, **History**, and **Format & Adapt**.

### 2. Spaced Repetition & Study (`Study` + `Folio`)
- **Daily 5-word sessions** (`src/engine/dailySelection.ts`, `src/engine/spacedRepetition.ts`) with Meaning Match, Contextual Recall, Weak-Word Review, hints, skip, and Session Ledger.
- **The Game Cabinet** (`src/components/GameCabinet.tsx`, `src/engine/gameCabinet.ts`):
  - **Word Detective**: 3-clue progressive deduction using verified dictionary meanings, parts of speech, and examples.
  - **Folio Flip**: 4×3 tactile memory match pairing Devanagari headwords with English meanings.
  - **Akshara Forge**: Devanagari orthographic word reconstruction using grapheme/akshara-aware segmentation.
- **Folio** (`src/app/(tabs)/folio.tsx`): Mastery breakdown (*Unseen*, *Learning*, *Familiar*, *Mastered*), due-review queue, and monthly activity calendar.

### 3. Register & Usage Composer (`Format & Adapt`)
- Offline register adapter (`src/app/compose.tsx`, `src/engine/registerAdapter.ts`) with Casual / Neutral / Formal guidance and Use-vs-Avoid usage notes integrated into Word Detail.

### 4. Launch Motion, Onboarding & Accessibility
- **3-Slice Eagle Wing Launch (`LaunchSignature`)**: 4.0s slow-to-fast wing unfold, 1.0s hold, and 0.5s lift/dissolve transition with Tap-to-Skip, Night Cobalt (`#1A2E9C`) dark backdrop, and `useReducedMotion()` support.
- **Editorial Login Gate & First-Run Welcome**: Local session gate with Android hardware `BackHandler` support and specimen-ledger onboarding.
- **Adaptive Typography & Theme**: Light (`#F6F8FC`) and Dark (`#121316`) themes, `devanagariLineHeight()` scaling, `react-native-safe-area-context` safe areas, and `44×44pt` minimum touch targets.

---

## Tech Stack

- **Runtime**: Expo SDK `~52.0.40`, React Native `0.76.9` (`newArchEnabled: false`), React `18.3.1`
- **Navigation**: Expo Router `~4.0.17` (3 primary tabs: `Index`, `Study`, `Folio` + secondary routes)
- **Persistence**: `@react-native-async-storage/async-storage` (bookmarks, history, study progress, settings, session)
- **Validation & Testing**: TypeScript `^5.3.3` (strict), Jest `^29.7.0`, `jest-expo`, `@testing-library/react-native`

---

## Getting Started

**Requirements:** Node.js 18+ (Node 20 recommended) and npm.

```bash
npm install
```

Start the Expo Metro dev server:

```bash
npm start
```

Platform shortcuts:

```bash
npm run android   # Android device or emulator
npm run ios       # iOS simulator (macOS) or Expo Go QR
npm run web       # Expo Web
```

---

## Testing & Verification

Run the full Jest test suite and TypeScript typecheck:

```bash
npm test -- --silent
npx tsc --noEmit
```

- **Current baseline**: 44 Jest test suites, 377 tests passing, 0 TypeScript errors.
- Additional scripts: `npm run test:watch`, `npm run test:coverage`.

---

## EAS Build & OTA Updates

The project is configured with `expo-updates` (`runtimeVersion` policy `appVersion` at `1.0.0`):

```bash
# Publish JS + asset OTA update to preview channel
npx eas-cli update --branch preview --message "<summary>" --non-interactive

# Build Android preview APK
npx eas-cli build --platform android --profile preview
```

---

## Project Structure

```text
src/
├── app/
│   ├── (tabs)/        # Index, Study, Folio + hidden Lexicon, Saved, History routes
│   ├── entry/[id].tsx # Word Detail with match explanation, register, mastery badge
│   ├── compose.tsx    # Offline Format & Adapt Composer
│   └── settings.tsx   # Theme, Devanagari reading size, study reset
├── components/        # SearchBar, EntryCard, LaunchSignature, EditorialLoginGate, GameCabinet, etc.
├── data/              # entries.json (70 curated entries)
├── engine/            # Search, normalizer, spaced repetition, daily selection, game cabinet, register adapter
├── hooks/             # useSearch, useLearning, etc.
├── storage/           # AsyncStorage persistence modules
└── theme/             # Light/Dark tokens, typography, motion curves
__tests__/             # Engine, storage, component, screen, and regression test suites
product-design/        # Phase 1.0 Design DNA, Visual/Motion systems, and QA checklists
```
