# Garuda Dictionary — Design DNA
**Document ID:** `GD-1.0-DNA`  
**Phase:** UI/UX Evolution 1.0 — Phase 0 (Setup & Direction)  
**Concept Thesis:** **A Modern Indian Lexical Instrument**

---

## 1. Product Positioning & Emotional Posture

Garuda Dictionary is a focused, offline-first Hindi and Sanskrit-root vocabulary instrument. Its core promise — **"Find a word. Understand it. Remember it."** — puts intellectual clarity ahead of superficial friendliness.

Garuda should feel like an object made by serious typographers and linguistic editors in Bengaluru, Delhi, or Mumbai today:
- **Editorial, intelligent, culturally grounded** — confident in Indian script morphology without nostalgia.
- **Contemporary instrument, not heritage souvenir** — clean Swiss-editorial grid precision applied to Devanagari and Latin diacritics.
- **Expressive in measured places** — bold Devanagari specimen headlines balanced by calm, high-density reading rows.
- **Built for daily intellectual comfort** — effortless single-hand Android lookup, zero clutter, zero visual fatigue across long study sessions.

### What Garuda Is NOT
- Not a pastel language-learning game with streaks, cartoon Mascots, or celebratory confetti.
- Not a generic SaaS/AI white-cards-on-grey dashboard.
- Not a clichéd "orientalist" artifact covered in lotus mandalas, saffron gradients, calligraphic borders, or temple arch motifs.

---

## 2. The Central Visual Idea: The Lexical Instrument

In a dictionary, **language itself is the material and the ornament**. Instead of importing decorative illustrations or ornamental ethnic borders, Garuda constructs visual distinction directly out of typography, indexing mechanics, and phonetic structure:

1. **Devanagari Letterforms as Structural Anchor**
   - Headwords carry clear sculptural presence — anchored cleanly along the upper **Shirorekha** (the horizontal top bar of Devanagari script, e.g., `धर्म`, `भाषा`, `शिक्षा`, `प्रकाश`).
   - Rather than boxing every entry inside thick rounded borders, we treat the Shirorekha, subtle vertical hairline rules, and right-aligned grammatical indexes as a native print-meets-mobile grid.

2. **Tri-Script Typographic Specimen Contrast**
   Every Sanskrit-Hindi word in Garuda sits at the intersection of three notations:
   - **Devanagari** (`धर्म`) — Primary form, high visual authority, generous matra vertical clearance.
   - **IAST Academic** (`dharma`, `śikṣā`, `bhāṣā`, `prakāśa`) — Monospace/technical phonetic precision with clear diacritics.
   - **Colloquial Roman + English** (`dharm` / `duty, religion`) — Plain scannable Latin readability.
   Exposing this tri-script anatomy cleanly turns even a list row or Word Detail header into a genuinely distinctive graphic composition.

3. **Editorial Indexing & Marginalia**
   - Numbered entry indexes (`#011`, `#001`), concise grammatical tags (`noun · m.`, `noun · f.`), and explicit search match badges (`EXACT DEVANAGARI`, `ROMAN PHONETIC`, `ENGLISH SENSE`, `TYPO RECOVERY`) serve the user as real navigational instruments — not decorative badges.

4. **Linguistic Micro-Diagrams (Where Helpful)**
   - Vector-clean, precision hairline diagrams (built with pure View geometry / lightweight SVG rules) — e.g., script-detection waves/glyph calipers, local-midnight clock tick for Word of the Day, minimalist empty-state lexical crosshairs — communicate function cleanly without bulky bitmap artwork.

---

## 3. Approved Brand Color Identity

Garuda retains its verified editorial palette (warm book paper + cobalt ink + violet phonetic accent + restrained lime index mark):

| Token Role | Light Mode | Dark Mode | Editorial Meaning |
|---|---|---|---|
| **Paper Canvas** | `#FAF7F2` | `#121316` | Unbleached archival book stock / low-glare charcoal folio |
| **Elevated Sheet** | `#FFFFFF` | `#1C1D22` | Crisp specimen sheet / tonal surface elevation |
| **Paper Tint (Inset)** | `#F0EDE6` | `#16171B` | Grouped utility surface, chip ground, pressed row tint |
| **Primary Ink** | `#111827` | `#F3F4F6` | Devanagari headwords, primary English senses |
| **Muted Annotation** | `#6B7280` | `#9CA3AF` | Diacritics, secondary glosses, metadata |
| **Hairline Rule** | `#E5E2D9` | `#2B2C33` | Structural ledger dividers (replacing heavy card borders) |
| **Cobalt Ink** | `#2B4AE8` | `#5B7BFA` | Active navigation, Devanagari match indicator, primary action |
| **Phonetic Violet** | `#7B3FE4` | `#A78BFA` | Romanized phonetic lookup indicator & match explanation |
| **Semantic Emerald** | `#059669` | `#10B981` | Saved/offline ready verification & positive status |
| **Warning Amber** | `#D97706` | `#F59E0B` | Fuzzy/typo recovery signal & zero-match diagnostic |
| **Index Lime** | `#C8F36B` | `#C8F36B` | Razor-thin editorial highlighter / brand seal accent only (paired strictly with dark ink `#111827` / `#1E2B07`, never pale white text) |

---

## 4. Product Pillars Across Screens

| Surface | Instrument Role | Primary Experience Priority |
|---|---|---|
| **Search** | Fast Lookup Console | Sticky input bar at top; instant tri-script detection; clean specimen idle state with Word of the Day. |
| **Lexicon** | Curated Index Volume | Clean alphabetical index grouped with subtle hairline separators and effortless POS segmentation. |
| **Saved** | Personal Vocabulary Folio | Synchronized collection updated in real time across every screen with reversible unsave feedback. |
| **History** | Recent Lookup Trail | Chronological query log resolving quick previews; one-tap re-execution in Search. |
| **Word Detail** | Unhurried Word Specimen | Full-screen editorial folio with large Devanagari display, transparent match reason, meanings, real usage sentence, phonetic chips, copy/share. |
| **Settings** | Optical Calibration | Clean grouped list (no nested box clutter) for Light/Dark/System theme and live-scaled Devanagari calibration. |
