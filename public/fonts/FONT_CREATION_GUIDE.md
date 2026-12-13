# How to Make Your Own Installable Mekhia Font (`.ttf` / `.woff2`)

All **56 individual Mekhia vector glyphs** traced from `mekhia_script_final.png` are exported into `public/fonts/mekhia-svgs/`:
- `consonants/` — 24 consonants (`ga sorr` through `xa nu`)
- `vowels/` — Empty Vowel carrier + 7 short (`lawh`) & 7 long (`im`) diacritics
- `numerals/` — 0–9 (`zil` through `li`)
- `marks/` — `lokh bas`, `grot bas`, `un bas`, `lu bas`, `fer bas`, `ye bas`, `fe bas`

You can refine any glyph's calligraphy in **Inkscape** (free), **Affinity Designer**, or **Procreate** (trace over the SVG), then compile an installable font using either workflow below.

---

## Path A: FontForge (Recommended — True Abugida with Combining Vowels)

FontForge (free, open-source: https://fontforge.org) lets you build a real OpenType font where vowel marks (`ya e`, `ya i`, `ya o`, `ya u`, `ya aw`) automatically stack above or below any consonant.

### Step 1: Convert Strokes to Filled Outlines (Inkscape)
FontForge expects **filled shapes**, not open strokes:
1. Open each SVG in **Inkscape** (free: https://inkscape.org).
2. Select the path → **Path → Stroke to Path** (`Ctrl+Alt+C`).
   - *(Tip: To give it the tapered calligraphic pen look from `intro_final.png`, apply **Path Effects → Power Stroke** before converting to path!)*
3. For vowel diacritics in `vowels/`, delete the dashed guide circle before saving.
4. Save as **Plain SVG**.

### Step 2: Import into FontForge & Assign Unicode Slots
1. Create a new font in FontForge (`Em Size: 1000`, `Ascent: 800`, `Descent: 200`).
2. Map your **24 consonants** to standard Latin keys (or Private Use Area `U+E000–U+E03F` if you prefer):
   - Single-letter consonants: `g`, `k`, `b`, `p`, `d`, `t`, `f`, `v`, `m`, `n`, `s`, `z`, `h`, `j`, `l`, `r`, `w`, `y`, `x`
   - Digraph consonants (e.g. shifted uppercase or dedicated keys): `K` (`kh`), `T` (`th`), `S` (`sh`), `R` (`rr`), `N` (`ng`), `O` (Empty Vowel carrier)
3. Map your **above/below vowel diacritics** (`ya e`, `ya i`, `ya o`, `ya u`, `ya aw` + long `im` variants) with **Advance Width = 0** so they combine directly over/under the preceding consonant!
4. Map **numerals `0–9`** and **Hol Bas** (`.`, `!`, `?`, `"`) to their matching ASCII slots.

### Step 3: Add OpenType Anchor Points (`mark` GPOS)
1. In FontForge: **Element → Font Info → Lookups → GPOS → Add Lookup** (`Mark Positioning`, feature `mark`).
2. Add two Anchor Classes: `top` (for `ya e` / `ya i`) and `bottom` (for `ya o` / `ya u` / `ya aw`).
3. Place a `base` anchor on each consonant and a matching `mark` anchor on each vowel diacritic. Now typing `k` + `i` snaps `ya i` cleanly centered above `ka le` in Word, Figma, and browsers!

### Step 4: Export `.ttf` and `.woff2`
1. **File → Generate Fonts** → export `Mekhia.ttf` (install on Windows/Mac/iPad) and `Mekhia.woff2` (for the web).
2. Drop `Mekhia.woff2` into `public/fonts/Mekhia.woff2`.
3. In `<MekhiaScript />`, pass `useFontFace={true}` (or toggle the default) to render directly with your custom font!

---

## Path B: Calligraphr (Fastest Hand-Drawn Workflow — 15 Minutes)

If you prefer drawing every letter fresh with your Apple Pencil in Procreate:
1. Go to https://www.calligraphr.com (free tier supports 75 glyphs — enough for all 24 consonants + 14 vowels + 10 numerals + 7 Hol Bas = 55 glyphs!).
2. Download a custom template PNG, import it into Procreate alongside `mekhia_script_final.png`, and ink each glyph cleanly in black.
3. Upload the completed sheet to Calligraphr → click **Build Font** → download `Mekhia.ttf` (convert to `.woff2` via any converter or FontForge).

---

## Regenerating the SVG Library
Whenever you update paths in `src/lib/mekhia/glyphs.ts`, run:
```powershell
npx tsx scripts/export-mekhia-svgs.ts
```
