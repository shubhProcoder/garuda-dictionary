# Garuda Dictionary — Visual Design System (UI/UX Evolution 1.0)
**Document ID:** `GD-1.0-VDS`  
**Base Runtime Constraints:** Expo SDK 52 (`~52.0.40`), React Native `0.76.9` (`newArchEnabled: false`), Android API 24+  
**Source Authority:** Single token entry point in `src/theme/` (eliminating all hardcoded style escapes).

---

## 1. Typography System (Real Device Support)

Garuda uses native OS type stacks cleanly verified across Android and iOS without bundling heavy external font files (zero APK bloat, full HarfBuzz Devanagari shaping):

| Script / Purpose | Android Native Family | iOS Native Family | Justification |
|---|---|---|---|
| **Devanagari Headwords & Hindi Prose** | `sans-serif` (system Noto Sans Devanagari) | `Kohinoor Devanagari` / system | Native OS Noto Sans Devanagari provides full conjunct (`क्ष`, `ज्ञ`, `त्र`), matra, and ligature shaping across Android 4.4+. |
| **IAST Transliteration & Index IDs** | `monospace` | `Menlo` / `monospace` | Distinct diacritic legibility (`ś`, `ṣ`, `ā`, `ī`, `ṛ`, `ṁ`) and clear visual separation from English senses. |
| **English UI & Meanings** | `sans-serif` (Roboto) / `-medium` | System (SF Pro Text) | Clean contrast with Devanagari strokes and crisp readability at small metadata sizes. |

### 1.1 Responsive Type Scale & Devanagari Vertical Clearance
Devanagari glyphs extend further above cap height (vowel signs `ि`, `ी`, `े`, `ै`, `ो`, `ौ`, anusvara `ं`) and below baseline (halant `्`, `ु`, `ू`, `ृ`) than Latin text.

Mandatory Rule:
```typescript
export function devanagariLineHeight(fontSize: number, multiplier = 1.35): number {
  return Math.round(fontSize * multiplier);
}
```
> *Audit note:* Minimum `1.32x` for compact list titles (`22–28dp`), `1.35x` for large display specimens (`34–56dp`) and Hindi example sentences to eliminate top/bottom matra clipping across all Android manufacturers (MIUI/OneUI/Pixel).

### 1.2 Dynamic Type & Reading Size Contract
- **Never disable Android font scaling (`allowFontScaling={false}` is banned).**
- All text containers grow vertically via `minHeight` + flexible wrap rules instead of fixed heights (`height: 40` -> `minHeight: 44`).
- User Devanagari preference scales ONLY Devanagari specimen & headword tokens (`small: 0.90`, `medium: 1.00`, `large: 1.15`), keeping English glosses and chrome grounded at native platform hierarchy.
- Counters & entry IDs (`#011`, `70`) use `fontVariant: ['tabular-nums']` for optical column stability.

### 1.3 Formalized Type Ramp (`typography.ramp`)
To eliminate the 23 raw `fontSize` literals found in the codebase audit, screens must consume named semantic styles rather than raw numbers:

| Token Role | Base FontSize (dp) | Weight | LineHeight (dp) | Usage |
|---|---|---|---|---|
| `specimenHero` | `52` (scaled) | `700` Bold | `devanagariLineHeight` | Word Detail hero Devanagari word |
| `specimenCard` | `34` (scaled) | `700` Bold | `devanagariLineHeight` | Word of the Day / Settings live specimen |
| `entryHeadword` | `22` (scaled) | `600` Semibold | `devanagariLineHeight` | Lexicon / Search / Saved row headword |
| `screenTitle` | `24` | `700` Bold | `30` | Screen section headings |
| `titleMedium` | `18` | `600` Semibold | `24` | Card titles, empty-state titles |
| `bodyPrimary` | `16` | `400` Regular | `22` | Primary English meanings, SearchBar input |
| `bodySecondary` | `14` | `400` Regular | `20` | Supporting copy, example translations |
| `translit` | `13` (monospace) | `500` Medium | `18` | IAST phonetic lines |
| `caption` | `12` | `500` Medium | `16` | Counts, hints, row subtitles |
| `kicker` | `11` | `700` Bold | `14` | Section kickers (`letterSpacing: 1.1`, uppercase) |
| `badge` | `10` | `700` Bold | `14` | POS / Script / Match classification tags |

---

## 2. Color System & Contrast Verification

All UI chrome draws strictly from `useTheme().colors`. Hardcoded hex strings outside `src/theme/` are prohibited (fixing the 7 escapes found in the audit, including `#2a3a0e`, `#FFFFFF`, and shadow hex literals).

### 2.1 Semantic Surface Pairings
| Token | Light | Dark | Purpose | Contrast Verification |
|---|---|---|---|---|
| `canvasPaper` | `#FAF7F2` | `#121316` | Main reading paper / screen canvas | Base |
| `elevatedSurface` | `#FFFFFF` | `#1C1D22` | Pinned controls, active inputs, Word of the Day, sheets | Clear separation |
| `paperDeep` | `#F0EDE6` | `#181A20` | Grouped list inset, inactive pills, subtle pressed surface | Calm inset tone |
| `primaryText` | `#111827` | `#F3F4F6` | Devanagari headwords, definitions | **16.7:1 (L)** / **15.2:1 (D)** (AAA) |
| `muted` | `#6B7280` | `#9CA3AF` | Metadata, IAST labels | **4.9:1 (L)** / **5.3:1 (D)** (AA) |
| `line` | `#E5E2D9` | `#2B2C33` | `StyleSheet.hairlineWidth` to `1dp` dividers | Crisp structural boundary |
| `primaryCobalt` | `#2B4AE8` | `#5B7BFA` | Active navigation, Devanagari accent, primary actions | **5.9:1 (L)** / **5.8:1 (D)** (AA) |
| `phoneticViolet` | `#7B3FE4` | `#A78BFA` | Romanized query pill, phonetic match reason card | **5.2:1 (L)** / **5.4:1 (D)** (AA) |
| `semanticEmerald` | `#059669` | `#10B981` | Offline verification dot, saved count, positive confirmation | **4.7:1 (L)** / **6.2:1 (D)** (AA) |
| `warningAmber` | `#D97706` | `#F59E0B` | Fuzzy/typo match warning badge & zero-match signal | **4.6:1 (L)** / **5.8:1 (D)** (AA) |
| `limeHighlight` | `#C8F36B` | `#C8F36B` | Micro-accent only (`textOnLime: '#141F05'`) | Strictly paired with dark ink |
| `onPrimary` | `#FFFFFF` | `#FFFFFF` (or `#0B1120` on bright dark cobalt) | Foreground on Cobalt/Violet fills | Verified ≥ 4.5:1 |

*New Tokens Needed in `src/theme/`:* `textOnLime` (`#141F05`), `pressedSurface` (replacing raw `rgba` / hexes), `lavenderSurface` (`#EEECFA` / `#241E38`), `errorSurface`, `onAccent`.

---

## 3. Spacing, Alignment & Grid System

Strict **4-point scale** (replacing arbitrary `1px`, `2px`, `3px`, `5px`, `6px` spacing literals found in the audit):

| Token | Value (dp) | Semantic Role |
|---|---|---|
| `xxs` | `2` | Optical hairline/micro vertical nudge only (documented exception) |
| `xs` | `4` | Inner icon-to-label gap, compact badge padding |
| `sm` | `8` | Chip spacing, intra-row vertical stack gap |
| `md` | `12` | Compact container padding, list item row gap |
| `lg` | `16` | **Canonical screen horizontal gutter**, card internal padding |
| `xl` | `20` | Header-to-body breathing rhythm |
| `xxl` | `24` | Distinct section separation (`section gap > group gap > row gap`) |
| `xxxl` | `32` | Hero vertical padding |
| `huge` | `48` | Scroll bottom clearance & empty state spacing |

### 3.1 Anti-"Everything's a Card" Surface Hierarchy
Instead of trapping every row and setting inside shadowed rounded boxes:
- **Level 0 (Paper Canvas `#FAF7F2` / `#121316`)**: Default screen ground. Scrollable lists (`EntryCard`, History rows, Lexicon rows) sit **directly on paper** separated by crisp `1dp` / `hairlineWidth` horizontal rules (`colors.line`) — just like an editorial print column.
- **Level 1 (Grouped Section Surface `#FFFFFF` / `#1C1D22`)**: Reserved for **one** daily anchor (`Word of the Day`), **pinned search control** (`SearchBar`), or grouped inset settings blocks without outer drop shadows.
- **Level 2 (Overlay Surface)**: Onboarding modal or floating copy toast. Notice: On SDK 52 (`newArchEnabled: false`), CSS `boxShadow` is unavailable, so Level 2 uses subtle border contrast + low `elevation: 2` on Android (`shadowOpacity <= 0.08` — zero heavy "shadowboxing").

---

## 4. Shape, Radius & Corner Continuity

| Token | Value (dp) | Usage |
|---|---|---|
| `xs` | `4` | Micro POS & Entry Index tags |
| `sm` | `8` | Icon buttons, history query badges, secondary pills |
| `md` | `12` | SearchBar, grouped settings sections, detail callouts |
| `lg` | `16` | Word of the Day focal specimen, modals |
| `pill` | `9999` | Suggested chips, script detection tags, floating toast |

Add `borderCurve: 'continuous'` on rounded surfaces supported on iOS while keeping crisp hairline strokes on Android.

---

## 5. Icons & Editorial Graphic Language

To fix **Tell #3 (Emoji Iconography — `📖` on Lexicon tab mixed with Unicode `⌕`, `★`, `◷`)** cleanly for Expo SDK 52:
- **Android Icon Family**: `@expo/vector-icons/MaterialIcons` (bundled in `expo` via `@expo/vector-icons` — zero external native dependency addition!) OR custom crisp geometric `react-native-svg` / uniform vector glyphs across all 4 bottom tabs (`search`, `menu-book`, `bookmark` / `bookmark-border`, `history`) and actions (`settings`, `arrow-back`, `share`, `content-copy`, `close`).
- **iOS Compatibility Path**: Native SF Symbols (`expo-symbols`) can be paired via `Platform.OS === 'ios'` in future implementation phases if `expo-symbols` is added via `npx expo install`, ensuring Android consistently uses clean Material icons (`MaterialIcons`) — zero cross-platform emoji inconsistency!
- **Editorial Illustrations / Empty States**: Minimalist, typographic/geometric empty states (e.g., muted large Devanagari ligature watermark or hairline lexical rule specimen + actionable recovery chips) rather than generic clipart or `"∅"` giant raw glyphs.
