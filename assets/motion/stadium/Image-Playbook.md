# Image Playbook — how Bronx's images get made
For the Claude Project. Every spec below comes from the scripts that made the real files, so new images should match them exactly. Last updated 2026-10-07.

---

## 0. How to make images from this Project

1. **Code execution must be on:** Settings → Capabilities → "Code execution and file creation". That lets Claude run Python (Pillow, numpy) and hand back real PNG/JPG files.
2. **Upload `LRHS-Image-Kit.zip` to the chat** whenever you want an image. It holds:
   - every live mark as a transparent PNG
   - the wallpaper field
   - the ghost horse
   - the 8:46 AM and signage photos
   - the Adobe Certified Professional badges
   - the fonts (Bricolage Grotesque, Inter, Instrument Serif)
   Claude unzips it and builds from those files. Never redraw a mark from memory.
3. **How Claude builds it:**
   - Python + Pillow at 2× the final size, then downscale with LANCZOS for clean edges.
   - Gradients come from numpy.
   - Type uses the kit's TTFs.
   - For a layout that needs trying out first, Claude can show an HTML artifact preview. Google Fonts has Bricolage Grotesque, Inter and Instrument Serif, so the preview matches. Then it renders the final file in Python.
4. **Hand some jobs off to Claude Code on the home PC:**
   - anything that must come out of the repo pipeline: deck slides, the PowerPoint, the PDF, site images, board renders
   - edits to the master SVG marks (e.g. the corner rounding)
   - anything set in Industry Black (licensed, only installed on the PC)
   For those, the Project gives the exact request to paste into Claude Code.
5. **Never fake Industry Black.** For "MUSTANGS / AHEAD / GO MUSTANGS / LRHS" lettering, use the existing mark PNGs that already contain it, or hand off to Claude Code. No look-alike fonts on brand material.

---

## 1. Brand tokens

### LRHS — deck and site
| Token | Hex | Use |
|---|---|---|
| Mustang Green (deck) | `#003C24` | dark slides, badges on light slides |
| Deep green | `#05281A` | darkest slide ground |
| Documented brand green | `#033922` | the colour the guidelines name (the marks drift between ~5 greens; flagged, not fixed) |
| Spirit Red | `#A82424` | accent only: "Redrawn / After / New" tags, badges on dark slides, game day |
| LR Paper | `#F1F2F0` | light slide ground |
| Paper | `#F5F5F3` | portfolio paper ground |
| Ink | `#0C0C0C` | headlines on light |
| Body grey | `#5A6A61` | body copy, captions, kicker on light |
| Muted green-grey | `#7E958A` | kicker/caps on dark; dashed marker boxes |
| On-green text | `#D6E2DA` | body copy on green |
| Card white | `#FEFEFE` | cards behind artwork (matches a near-white image edge) |

### The wallpaper field (used on wallpapers, the podcast badge, the splash, posters)
Layers, bottom to top:
1. `linear-gradient(146deg, #04482A 0%, #003C24 44%, #05281A 100%)`
2. Radial light, top left: `#0A5733` at (22%, 12%), size 120% × 90%, fading to transparent by 62%.
3. Radial shade, bottom right: `#021A10` at (88%, 96%), size 110% × 100%, fading by 58%.
4. Ghost horse (`marks/horse-ghost-white.png`, pure white), opacity **4.2%**. Width ≈ 83% of the canvas, pushed off the right edge by ≈ 23% of the width, top at ≈ 22% of the height. (The slide variant sits at ≈ 12.5% from the top.)
5. Faint grid: white 1px lines at 5% alpha, layer opacity 50%. Five equal columns between an 8% margin on each side.
6. Vignette: radial at (50%, 45%), size 130% × 105%. Transparent to 38%, then rgba(0,0,0,.34) at the edge.
7. Emblem (optional): `marks/LR-emblem-white-knockout.png`, width ≈ 33.6% of the canvas, centred at 48% of the height (35% and ≈ 28% width on the slide variant).

`backgrounds/wallpaper-field-4k.jpg` is layers 1–6 already done. Use it directly when the size is 16:9.

### 8:46 AM — the film's flyers and the email signature
| Token | Hex |
|---|---|
| Ground (near-black) | `#0A0A0B` |
| Ink | `#F4F3F1` |
| Muted | `#8B8B86` |
| Faint | `#5C5C58` |
| Clock red (sampled from the clock digits) | `#DC030F` |
| Signature red (light version) | `#C1121C` |

### Type
- **Display:** Bricolage Grotesque, weight 700, letter-spacing −0.035em, line-height 0.98 (0.95 on the flyers).
- **Text:** Inter. Captions and kickers at weight 600, UPPERCASE, letter-spacing 0.14–0.28em.
- **Accent:** Instrument Serif Italic (8:46 dedications, the deck's italic asides).
- **Industry Black:** LRHS lettering only, via the marks (see §0.5).

---

## 2. Recipes (one per image type we've made)

### A. Deck slide / board (16:9, 3840×2160)
- **Ground:** LR Paper or Mustang/deep green. Padding 150px top/bottom, 200px left/right.
- **Grid:** five hairline columns, 2px wide, at x = 200 + 688·i. Black at 5% alpha on light, white at 5.5% on dark. Cards and panels need a solid fill, or the grid shows through them.
- **Header:**
  - Kicker: a round numbered badge (green on light, red on dark; the title slide gets none), then an uppercase label at 34px, letter-spacing 0.28em, weight 600.
  - Display headline: 120–190px.
  - Optional one or two lines of body at 40–52px, line-height 1.5, Body grey, max width ~3300px.
- **Captions under artwork:**
  - tag: 26px, uppercase, 0.24em, weight 600; grey, or red for "Redrawn / After / New"
  - name: 40px, weight 600, Ink
  - use line: 28px, uppercase, 0.14em, Body grey
- **Cards:**
  - Card white, radius 36px, shadow `0 40px 100px -40px rgba(12,12,12,.35)`.
  - Posters and photos: shadow `0 40px 100px -30px rgba(12,12,12,.55)`.
  - Artwork is always contained (whole), never cropped. Photos may cover-crop.
- **Copy voice:** short, concrete, proud without selling. British spellings ("colour", "programme").
- No single-word last lines; balance the wrap.

### B. Before/after comparison board (the corner-rounding one)
- Deck shell (recipe A), LR Paper ground. Kicker "LR EMBLEM · CORNERS", a display headline, one line of body.
- **Two columns, 1660px each, 120px gap.**
  - **Row 1:** the whole artwork, same size, in panels (LR Paper fill, 2px border at rgba(12,12,12,.08), radius 28px), with the tag/name/use caption under each.
    - left tag: "Original" in grey
    - right tag: the new version (e.g. "Slightly rounded") in red
  - **Row 2:** the same crop of both at the same zoom (≈ 7×), with a caption like "TOP OF THE L · 7× CLOSER".
- A dashed box (3px, `#7E958A`, radius 8) on the row-1 art marks where the crop came from.
- Never overwrite an earlier comparison; save it under a new name next to the old one.

### C. Instagram — 8:46 AM style
- **Sizes:** feed **1080×1350**, story **1080×1920**. Export JPG q90, roughly 150–470 KB.
- **One shell for every cut,** so a carousel doesn't jump as you swipe:
  1. Kicker: 21px, uppercase, 0.28em, weight 600, Muted, followed by a 1px hairline at 18% Ink.
  2. Display pair: Bricolage 92px, line-height 0.95.
  3. Image: still or poster, faded into the ground with a gradient top and bottom.
  4. Subtitle: 46px.
  5. Body: 25px, line-height 1.58, Muted, max width 880, with bold bits in Ink.
  6. A rule.
  7. Dedication: Instrument Serif Italic 27px, with a 3px clock-red bar on its left.
  8. Footer: title 25px weight 600 on the left; an uppercase 18px 0.16em Faint line on the right.
- **Tone is restrained.** These post on a day of mourning, so the occasion leads, the film follows, and the festival win sits at the bottom in the smallest type.
- **The dedication is copied exactly from the film's poster** (it names 2/26/1993 as well as 9/11/2001) and repeats on every cut.
- **Cuts made so far:** clock-still opener, story, poster, banner, Carol Lin, CNN WTC broadcast, and "Watch it here" with a QR code on a white card (radius 24) pointing to the 846-am case study.

### D. Email signature
- Drawn at **3×** (2040px wide) and shown at 680px. Dark and light versions.
- The PNG is palette-quantised, so it stays tiny (about 40 KB) and sharp on retina.
- Same type language as the 8:46 cards, with the three Adobe Certified Professional badges from `badges/`.
- **Recommend the HTML version for Gmail/Outlook:** clickable links, selectable text, and it survives image blocking.
- Contact details: ask Bronx or use the ones they give. Don't store them anywhere public.

### E. Circular badge (LRHS Podcasts — Mustangs Ahead)
- 1:1, 3000×3000 PNG master.
- Wallpaper field inside the circle, ghost horse, vignette.
- Lettering hierarchy: "LRHS PODCASTS" eyebrow over MUSTANGS / AHEAD set to one shared width, in Industry Black, so use the `LRHS-Mustangs-Ahead-*.png` marks or hand off to Claude Code.
- The SVG master is fully outlined, with no fonts and no filters.

### F. Wallpapers
- **Variants:**
  - 4K 3840×2160
  - 1440p 2560×1440
  - slide 3840×2160 (emblem raised to 35%)
  - **12K print master**: the 4K layout at 3× scale, 300 dpi, no emblem
- Recipe in §1. PNG for the masters, JPG q90 for web.

### G. "Go Mustangs" splash
- **Sizes:** 16:9 (site gallery) and a 3840×1330 band (deck).
- **Layout:** wallpaper field; Wordmark 3 + Mustang 4 lockup at the top; GO MUSTANGS in Industry Black; a small glass chip reading "BRAND SYSTEM / One source of truth".

### H. Site case-study images
- **3:2, 1920×1280,** JPG q90 (mozjpeg).
- The frames cover-crop, so design natively at 3:2. To reuse a 16:9 slide, extend its top and bottom edges by copying them, so nothing gets cut.
- Alt text describes the content plainly.

### I. Posters / signage concepts
- 16:9 at 2400×1350 for the deck.
- Built on the wallpaper field + horse.
- Lettering in Industry Black (hand-off).

---

## 3. Quality checklist (run before sending anything)
1. **Pixel size** and format are exactly right.
2. **Art and colours:** every mark is used as-is (no stretching, no recolouring except the approved white knockout), and colours come from §1.
3. **Text:** no orphan words, nothing clipped, nothing overlapping.
4. **Zoom check:** look at it at 100% and zoomed in on edges, corners and text. Fix slivers, halos, banding and grid lines showing through panels.
5. **Before/after:** for a change to existing art, send a labelled before/after, not just the file.
6. **Honest summary:** say what you checked, what you couldn't (e.g. no Industry Black here), and what to hand off.
7. **Naming:** descriptive lowercase-with-dashes names (`846am-25th-story.jpg`, `lr-emblem-original-vs-slightly-rounded.jpg`). Never overwrite an older version unless asked.
8. **LRHS work outside the deck** keeps the line "Concept work · not affiliated with the school district".

---

## 4. Handy asks
- "Make an Instagram story in the 8:46 style announcing <thing>." (kit + recipe C)
- "Make a before/after board of <A> vs <B> in deck style." (recipe B)
- "Put the white LR on the green field at 1440p for my desktop." (recipe F)
- "Make a 3:2 case-study image of <thing>." (recipe H)
- "Write me the Claude Code request to re-render <slide/board/site image>." (hand-off)
