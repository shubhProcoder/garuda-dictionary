# Garuda Dictionary — Existing Application Design & Codebase Audit
**Document ID:** `GD-1.0-REVIEW`  
**Audit Method:** `.agents/skills/expo-design-system/references/audit.md` & `native-slop.md`  
**Audited Codebase:** `src/` (`6,181` SLOC across 39 TypeScript/TSX files) at commit `600421a`  

---

## 1. Executive Audit Summary

Garuda Dictionary has a solid offline foundation: deterministic multi-script indexing, persistent settings/bookmarks/history, non-clipping `devanagariLineHeight()` math, and thorough accessibility roles. However, applying `expo-design-system`, `expo-native-ui`, `expo-router`, and `expo-animation` quality checks against the actual files in `src/` surfaces clear visual, structural, and state-synchronization gaps that explain why the app still feels slightly fragmented and prototype-bound.

### Token Coverage Metrics (`src/`, 6,181 SLOC)

| Category | Escapes Outside `src/theme/` | Score / 100 SLOC | Rating | Worst Offending Files |
|---|---|---|---|---|
| **Colors (Hex Escapes)** | `7` hits | `0.11` | Healthy (fix inline) | `saved.tsx:165` (`#2a3a0e`), `AppHeader.tsx:100` (`#FFFFFF`), `EntryDetail.tsx:504` (`#FFFFFF`), `SearchBar.tsx`, `WordOfTheDay.tsx`, `FirstRunWelcome.tsx` (shadow hexes) |
| **Typography (Raw `fontSize`)** | `24` raw literals | `0.39` | Healthy (needs `type` ramp) | `TabIcon.tsx` (`18,20,22`), `EntryCard.tsx` (`12,14`), `EmptyState.tsx:160` (`48`), `entry/[id].tsx:112` (`48`), `AppHeader.tsx` (`18`) |
| **Spacing (`1,2,3,5,6dp` off-grid)** | `28` hits | `0.45` | Mild Drift | `EntryCard.tsx` (`1,2,4`), `POSFilter.tsx` (`1,5`), `history.tsx` (`2`), `RecentSearches.tsx` (`2`), `AppHeader.tsx` (`3,5`) |
| **Legacy Shadow / Elevation** | `38` lines | `0.61` | **Drifting** | `SearchBar.tsx`, `WordOfTheDay.tsx`, `FirstRunWelcome.tsx`, `EntryDetail.tsx`, `AppHeader.tsx` |
| **Icons & Emojis** | `1` color emoji + mixed Unicode | — | **Visual Defect** | `TabIcon.tsx:16` renders full-color `📖` beside monochrome Unicode `⌕`, `★`, `◷` |
| **SafeAreaView Import Bug** | `5` screens | — | **Android Runtime Defect** | `index.tsx`, `lexicon.tsx`, `saved.tsx`, `history.tsx`, `entry/[id].tsx` import `SafeAreaView` from `'react-native'` instead of `'react-native-safe-area-context'` |

---

## 2. Critical Functional & Architectural UX Findings (P0 / P1)

### Finding 1 (P0): Disconnected Bookmark State Across Screens
- **Observed Code**: `src/hooks/useBookmarks.ts:17-60` manages `bookmarks` inside a local `useState<number[]>([])` per hook invocation.
- **User Impact**: `SearchScreen`, `WordOfTheDay`, `LexiconScreen`, `SavedScreen`, and `EntryDetailScreen` each maintain isolated component state. Bookmarking a word in `WordOfTheDay` or `EntryDetail` does **not** update the star on `SearchScreen` cards or `SavedScreen` until remounting/focus refresh. `useRecentSearches.ts` suffers from the identical per-component `useState` isolation.
- **Required Fix**: Lift bookmark and recent-search subscriptions into shared React Context providers (or lightweight subscriber store) mounted in `_layout.tsx`.

### Finding 2 (P0): Primary Search Input Scrolls Away on Search Home
- **Observed Code**: `src/app/(tabs)/index.tsx:164-186` places `<SearchBar>` inside `<FlatList ListHeaderComponent={...}>`.
- **User Impact**: Scrolling through Search Results or discovery sections pushes the search bar off-screen, forcing users to scroll all the way back to refine a query or tap Clear (`×`).
- **Required Fix**: Keep `<SearchBar>` pinned statically below `AppHeader` (outside the scrolling `FlatList`), with search results and idle discovery scrolling underneath. Also evaluate `LexiconScreen` filter bar pinning.

### Finding 3 (P0): `SafeAreaView` Imported from `react-native` Instead of `react-native-safe-area-context`
- **Observed Code**: `src/app/(tabs)/index.tsx:6`, `lexicon.tsx:6`, `saved.tsx:6`, `history.tsx:8`, `entry/[id].tsx:6` import `{ SafeAreaView } from 'react-native'`.
- **User Impact**: `SafeAreaView` from core `react-native` is iOS-only and fails to pad Android display cutouts or edge-to-edge navigation bars properly (`expo-native-ui` explicitly bans RN `SafeAreaView`).
- **Required Fix**: Migrate all 5 screens to `SafeAreaView` from `'react-native-safe-area-context'` (using explicit `edges` where `AppHeader` already handles `insets.top`).

### Finding 4 (P0): `app.json` Locks System Theme to `"light"`
- **Observed Code**: `app.json:9` declares `"userInterfaceStyle": "light"`.
- **User Impact**: Even though `ThemeContext.tsx:128-133` implements `'system'` mode via `useColorScheme()`, Android/iOS production builds with `"userInterfaceStyle": "light"` report `'light'` to `useColorScheme()` regardless of OS dark mode!
- **Required Fix**: Change `app.json` `"userInterfaceStyle"` to `"automatic"` in implementation Phase 1.

### Finding 5 (P1): Duplicate Back Affordances on Word Detail & Settings
- **Observed Code**: `src/app/_layout.tsx:59-72` enables native Stack headers (`title: 'WORD DETAIL'`, `title: 'SETTINGS'`), while `src/components/EntryDetail.tsx:174-186` AND `src/app/settings.tsx:59-70` ALSO render custom `← BACK` buttons inside the scroll body!
- **User Impact**: Users see a native Stack header bar with a back arrow at the top AND a second uppercase `← BACK` button below it — violating Android Material / HIG expectations (`native-slop.md` Tell #11).
- **Required Fix**: Remove the duplicate in-scroll `← BACK` buttons and configure the single authoritative native Stack header (moving the Bookmark toggle into `headerRight` on Word Detail, or hiding the Stack header cleanly if custom editorial chrome is chosen — never both).

---

## 3. Visual Craft & Native Slop Audit (`src/` UI Inspection)

### 3.1 Icon Inconsistency & "Emoji Slop"
- `TabIcon.tsx:16` uses full-color emoji `📖` on Lexicon while neighboring tabs use crisp black-and-white Unicode geometric glyphs (`⌕`, `★`/`☆`, `◷`). Notice `EntryDetail.tsx`, `AppHeader.tsx` (`⚙`), and `EmptyState.tsx` (`∅`, `◷`) rely on system font glyphs whose optical weight and vertical alignment vary across Android OEMs (Samsung OneUI vs Pixel Roboto vs Xiaomi MIUI).
- **Direction**: Replace mixed emoji/Unicode icons with unified crisp monochrome `@expo/vector-icons/MaterialIcons` / SVG glyphs.

### 3.2 "Everything's a Card" & Borders + Shadows
- `AppHeader.tsx:90-94` puts a literal `#C8F36B` offset pixel shadow (`shadowOffset: { width: 2, height: 2 }, shadowOpacity: 1`) on the `"ग"` emblem plus `elevation: 2`.
- `SearchBar.tsx:122-133`, `WordOfTheDay.tsx:136`, and `settings.tsx:83-233` place thick white cards with borders and shadows (`elevation: 2`) on `#FAF7F2` canvas — especially noticeable in `settings.tsx` which stacks **four** boxed bordered cards.
- **Direction**: Replace nested boxed cards in Settings and Entry lists with editorial typographic grouping: clean horizontal `1dp` rules (`colors.line`) and calm paper contrast (`canvasPaper` vs `paperDeep`). Reserve elevated sheet surface (`#FFFFFF` / `#1C1D22`) strictly for pinned search & featured daily word specimens.

### 3.3 Micro-Typography & Visual Hierarchy
- **EntryCard (`src/components/EntryCard.tsx`)**: Good non-clipping `minWidth: 80, maxWidth: 120` headword container, *but* lacks bookmark quick-toggle visibility on `SearchScreen` (`SearchScreen` omits `onToggleBookmark` on `EntryCard`, only passing `isBookmarked`, whereas `SavedScreen` passes `onToggleBookmark`!). Users cannot save directly from Search Results rows without navigating into Word Detail!
- **Search Discovery Header**: On `AppHeader.tsx:44-47`, `"70 Entries · Offline Ready"` pill badge adds permanent chrome clutter next to `"ग GARUDA DICTIONARY"` on every single tab, shrinking space for real screen titles and risking truncation at 200% font scale on `360dp` narrow phones.
- **Empty & Zero-Results State**: Centered `48px` `"∅"` text math symbol feels clinical rather than lexical or editorial.
- **Word of the Day (`WordOfTheDay.tsx:120`)**: Ends with generic `"Tap to explore →"` hint text instead of showing a crisp contextual usage snippet or phonetic rhythm.
- **Consistent Bookmark Availability**: Currently `WordOfTheDay` lets you toggle bookmark, `SavedScreen` lets you toggle bookmark, and `EntryDetail` lets you toggle bookmark — while Search Results and Lexicon cards show a static star or nothing at all! Unifying Bookmark access cleanly across lists solves one of the core retention promises ("Remember it").
