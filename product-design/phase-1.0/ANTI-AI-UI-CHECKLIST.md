# Garuda Dictionary — Anti-AI UI & Craft Quality Checklist
**Document ID:** `GD-1.0-ANTI-SLOP`  
**References:** `.agents/skills/expo-design-system/references/native-slop.md` + Garuda Editorial Product Brief

Every PR and screen implementation in UI/UX Evolution 1.0 must pass all gates below before sign-off.

---

## 1. Visual & Layout Anti-Patterns to Reject

| Pattern Name | What To Reject | Garuda Approved Replacement |
|---|---|---|
| **Everything's a Card** | Wrapping every list item, every settings row, or every meaning inside a rounded `#FFFFFF` bordered shadowed box (`borderRadius`, `elevation`). | Print-inspired editorial grouping: list rows (`EntryCard`, `History`, `Settings` items) sit directly on canvas or in cleanly grouped inset sections separated by `1dp`/`hairlineWidth` dividers (`colors.line`). Reserve raised cards for `WordOfTheDay` and pinned `SearchBar`. |
| **Decorative Purple/Saffron Gradients** | Gradient hero banners, glowing blurs, or pastel backdrops pushing search below the fold. | Search Home opens directly with the functional header, pinned search input, and editorial Word Specimen. Zero decorative gradients. |
| **Generic Cultural Clichés** | Random lotus icons, OM symbols, mandala dividers, temple arches, or comic Sans-like Hindi styling. | Typography-led visual language: crisp Shirorekha alignments, IAST diacritic contrast, `#011` index numerals, restrained Lime highlighter bar. |
| **Emoji Iconography** | Using colored OS emojis (`📖`, `⚙️`, `🔥`, `✨`, `⭐`) in tabs, buttons, or empty states (detected in `TabIcon.tsx:16`). | Consistent geometric monochrome Material vector icons (`MaterialIcons`) sized evenly (20–24dp) across all tabs, headers, and action bars. |
| **Shadowboxing** | Heavy ambient drop shadows (`shadowOpacity >= 0.15`, `elevation >= 4`) doing hierarchy's job on white surfaces. | Hierarchy driven by **type scale weight + spatial gaps (`gap`) + paper tonal shift** (`canvasPaper` vs `paperDeep`). |
| **16-Everything Uniformity** | Equal 16px gaps everywhere breaking visual proximity. | Strict proximity hierarchy: `row gap (4–8dp) < card padding (12–16dp) < section gap (24dp)`. |
| **Floating Pill Web Tab Bar** | Custom floating rounded pill dock hovering over content. | Anchored platform-idiomatic bottom tab bar respecting bottom gesture navigation inset. |

---

## 2. Mobile Interaction & Android Engineering Anti-Patterns

| Pattern Name | What To Reject | Garuda Approved Replacement |
|---|---|---|
| **Hand-Rolled Duplicate Headers** | Enabling a Stack header (`headerShown: true`) in `_layout.tsx` AND rendering a second `← BACK` button inside `EntryDetail.tsx` or `settings.tsx`. | Single authoritative Stack header configured via `Stack.Screen` options, or dedicated top-bar without duplicate Stack chrome. |
| **Scrollable Primary Search Input** | Embedding `<SearchBar>` inside `<FlatList ListHeaderComponent>` (`src/app/(tabs)/index.tsx:174`) so it scrolls off-screen during list browsing. | Pinned / sticky `<SearchBar>` fixed below `AppHeader` (or top area), remaining visible while scrolling long search results. |
| **The Web Modal Dialog** | Using React Native centered `<Modal>` or generic `Alert.alert()` for multi-step pickers or routine actions. | Native stack modals / sheets where appropriate; keep native confirmation alerts **strictly** for irreversible destructive clears (clearing search history). |
| **Safe-Area Guessing / RN `SafeAreaView`** | Importing `SafeAreaView` from `'react-native'` (which silently fails on Android notch/gesture bars; detected in 5 screen files) or adding hardcoded `marginTop: 50`. | `SafeAreaView` from `'react-native-safe-area-context'` + explicit `useSafeAreaInsets()` on sticky footers, bottom tabs, and floating toasts. |
| **The Squish Reflex** | Scaling entire full-width list rows (`scale: 0.96`) on press or using legacy `TouchableOpacity` washed-out flash. | `Pressable` with background highlight (`colors.paperDeep`) for list rows, and restrained `120ms` `scale: 0.97` ONLY for discrete chips and action buttons. |
| **The Grand Entrance (List Stagger)** | Applying staggered `FadeInDown` per `FlatList` row (causes flicker during cell recycling). | Render list rows immediately; crossfade only the list container on major empty-to-content transitions when `!reduceMotion`. |
| **Keyboard Blindness** | Keyboard covering results or requiring two taps to tap a search result / clear button. | `windowSoftInputMode="resize"` / `softwareKeyboardLayoutMode: "resize"`, `keyboardShouldPersistTaps="handled"`, `keyboardDismissMode="on-drag"`, and `onSubmitEditing` dismissal. |
| **Dark-Mode Amnesia / Hardcoded Hexes** | Hardcoded `#FFFFFF`, `#000000`, `#2a3a0e` (`saved.tsx:165`), or `userInterfaceStyle: "light"` in `app.json`. | 100% theme-token driven colors (`useTheme().colors`) + `userInterfaceStyle: "automatic"` in `app.json`. |

---

## 3. Devanagari & Dictionary Integrity Quality Gates

- [ ] **Shirorekha & Matra Clearance**: All Devanagari text uses `devanagariLineHeight(fontSize, 1.32–1.35)`; zero clipped top vowels (`ी`, `ै`, `ौ`) or subscripts (`ु`, `ू`, `ृ`, `्`) at Large (115%) + Android 200% font scale.
- [ ] **Truthful Match Reasons**: Cards display genuine engine `matchType` (`exact_devanagari`, `exact_roman`, `meaning_exact`, `fuzzy_roman`) — never fake relevance percentages or misleading ambiguity banners on score ties.
- [ ] **Live Bookmark Synchronization**: Tapping `☆`/`★` anywhere (`WordOfTheDay`, `EntryCard`, `EntryDetail`, `Lexicon`, `Saved`) reflects across every screen immediately via shared context.
- [ ] **Real Touch Target Bounds**: Every small control (`☆/★`, `×`, `⚙`, back arrow) reaches `>= 44×44pt` (`48dp` recommended Android) via `hitSlop`, not bloated visual boxes.
