# Stadium video-board motion: handoff

Everything we've made for the Lakewood Ranch video board so far, what was learned the hard way, and where it all lives. Read this before touching the stadium pieces. `PROMPT-v3.md` beside it is the brief to paste into Claude Code for the next version.

Written 2026-12-24.

---

**Version 3 is done and is the current set:** [`v3/README.md`](v3/README.md) says what it is and how to run it, [`v3/PLAN.md`](v3/PLAN.md) says why. It is 4K only, by decision. What follows is the history up to v2, and the rules, which still hold.

## 1. The versions so far

### v1: Python / Pillow (Oct 25, 2026), in `v1-python/`
The first set, made in a Claude chat linked to the PC. It's kept here as a reference and still runs.

- **Ten pieces, 8 s each, 30 fps, 16:9, silent:** 01 Mustangs intro · 02 Touchdown · 03 First Down · 04 Defense · 05 Make Some Noise · 06 It's Good · 07 Turnover · 08 Halftime (Mustang Band) · 09 Welcome → Go Mustangs · 10 Mustangs Win.
- **Outputs:** 4K (3840×2160) and 8K (7680×4320) H.264 MP4. They were in `LRHS Redesign - Bronx Hanratty\LRHS-Stadium-Motion-4K` and `-8K`, and that folder now lives in `D:\Projects`.
- **How it draws:**
  - Every scene is a pure function of time on a 3840×2160 design grid, drawn natively at 8K with Pillow and numpy and piped to ffmpeg as rgb24.
  - The 4K version is scaled down from the 8K master.
- **Look:**
  - The wallpaper field: green gradient, two radial lights, a 4.2% ghost horse, a faint grid and a vignette.
  - White LR knockout emblem.
  - Industry Black on every call word and kicker line.
  - Slow-scrolling Industry Black background rows at 4–7% opacity.
  - Spirit Red only as the accent: rules, Touchdown's full-red frame, the top of the noise meter.
- **Run it:**
  - `python v1-python/preview.py 960 all` writes contact-sheet stills into `previews/`.
  - `python v1-python/render.py <0-9>` renders the 8K and 4K MP4s into `out/`.
  - It needs Pillow, numpy and ffmpeg. It finds Industry Black in `deck/fonts/` by itself, or you can set `IB_FONT`.
- `reference/v1-contact-sheet.jpg` shows 4 moments from each of the 10 finished videos.

### v2: Node / Playwright (Oct 27, 2026), the current one
`scripts/render-stadium-motion.mjs` + `assets/motion/stadium/kit.mjs` + `pieces.mjs` (commit `24ac8c2`).

- **Pieces "for The Ranch", in game order:**
  - 01 Welcome to The Ranch (12 s)
  - 02 Touchdown
  - 03 It's Good
  - 04 First Down
  - 05 Make Some Noise / Defense
  - 06 Turnover (the card turns over)
  - 07 Sack (impact frame, then claws tear through the word)
  - 08 Starting Lineup (one video per player from `lineup.json`)
  - 09 Halftime · The Mustang Band
  - 10 Mustangs Win, plus a 10-alt Go Mustangs
- **How it draws:**
  - Each piece is HTML/CSS laid out at 1920×1080 and rendered at device scale 2 (4K) or 4 (8K), so every size is native.
  - Motion blur comes from 6 sub-frames averaged inside a 180° shutter.
  - Static seeded grain at 5% hides banding in the gradients.
  - Holds are drawn once.
  - The disk check and `.done` markers make runs resumable.
- **Outputs:** ProRes 422 HQ `.mov` at 4K and 8K, H.264 4K MP4, H.265 8K MP4, and a poster PNG. 01 and 10 also get `-once` versions that stop on the hold. GIFs for the site come from `GIF=1280`. The default frame rate is 59.94, and the 8K run uses 29.97 (`render-8k.cmd`).
- **Where it's used:**
  - The case study's chapter 08 and deck slide 23, "Game day, on the big board". Both read `src/data/lrhs-stadium.json`.
  - 1080p loops in `public/videos/stadium/` and hold frames in `public/images/lrhs-stadium/`.
  - 8K masters in `13 Stadium motion\` inside the LRHS Redesign folder.
- **Mustang Studio's Video board group** (11 templates, 1920×1080, title-safe box, readability check) is a separate, editable cousin. It uses the app's own motion presets, not these renders.

---

## 2. Brand rules the board work must keep
- **Colours** (from `kit.mjs` `T`):
  - Mustang Green `#003C24`
  - Deep `#05281A`
  - Documented green `#033922`
  - Spirit Red `#A82424` (accent and game day only)
  - Paper `#F1F2F0`
  - Ink `#0C0C0C`
  - On-green text `#D6E2DA`
  - Muted `#7E958A`
- **Type:** Industry Black for every call word, with Hanken Grotesk as the plain sans. Industry Black is licensed: it's in `deck/fonts/` locally and not tracked in git, so keep it that way.
- **Marks:** use the catalogued SVGs in `public/images/lrhs-marks/` (`src/data/lrhs-marks.json`) exactly as drawn. The only recolour allowed is the approved white knockout. Don't use the retired "Old LRHS" files.
- **Board geometry:** title-safe is the centre 90%. Display type should be at least about 12% of frame height (130 px at 1080) so it reads from the stands.
- **No audio:** the stadium runs its own sound.
- **Lineup privacy:** `lineup.json` holds placeholders only. Never commit real student names or photos.
- **Three surfaces:** any change to the set goes to the site case study, the deck (slide 22) and the PDFs together, through `lrhs-stadium.json`.
- **Open question:** the Image Playbook wants "Concept work · not affiliated with the school district" on LRHS work outside the deck. v1 left it off the board itself. Decide whether it goes in a corner, on the poster frames only, or nowhere.

---

## 3. Lessons learned the hard way
1. **Clipped tops on round letters.** Text cropped to the cap height cuts off the overshoot of O, S, G and C. Crop to the real ink with a little padding. This was the main thing Bronx called out on v1.
2. **Industry Black letters touch.** Its sidebearings are zero, so with no tracking the pairs collide (A and N in MUSTANGS). v1 adds 0.055 × font size between letters. Per-letter animation has to use the same advances, or the word shifts when it settles.
3. **Don't fake italics on Industry Black.** Shearing the licensed face looked wrong, so v1 keeps it upright. If a slanted look is wanted, slant the layout (bars, panels, motion paths), not the glyphs.
4. **Zoom-ins can push words off the frame.** Slam-ins that start at 1.3–1.7× scale run past the frame edge on wide words. v1 caps the start scale at the frame width.
5. **3D transforms in headless Chrome.** v2's Turnover used `rotateX` and rendered sheared frames, so it was redrawn as a flat flip. Any new 3D needs checking frame by frame, or should be done another way (WebGL, or by the math directly).
6. **Memory at 8K.** One 7680×4320 frame is about 100 MB raw. Encoding 8K and 4K in the same ffmpeg process ran out of memory on an 8 GB container. Encode 8K first, then make 4K from it, or encode one size per process.
7. **Banding.** Big green gradients band in 8-bit H.264. v1 adds ±0.6 of dither and v2 adds 5% grain. Keep one or the other, and use 10-bit (ProRes or HEVC Main10) for the masters.
8. **Flashes.** Full-frame white flashes above about 30% opacity were too harsh on a huge LED board, so keep them short and soft. Strobing alternating frames (v1 Defense alternated green and red every 0.5 s) is risky for viewers. Check against photosensitivity guidance: no more than 3 flashes a second.
9. **Moving big files to the PC.** Files over about 30 MB had to be split into parts and joined back together on the PC. Media sent through the link gains a C2PA block, so it isn't byte-identical; send repo media inside a git bundle instead.
10. **Checking.** Make a contact sheet of several moments per piece before any long render, zoom to 100% on text edges in the 8K, and compare the first and last frames for loop seams.

---

## 4. Where things live
| What | Where |
|---|---|
| **v3 (current)** | `scripts/render-stadium-v3.mjs`, `assets/motion/stadium/v3/`; site copies: `scripts/cut-stadium-site.mjs` |
| v2 renderer | `scripts/render-stadium-motion.mjs` |
| v2 kit and pieces | `assets/motion/stadium/kit.mjs`, `pieces.mjs`, `lineup.json`, `preview/` |
| v2 batch files | `assets/motion/stadium/render-8k.cmd`, `render-lineup.cmd` |
| v1 (this handoff) | `assets/motion/stadium/v1-python/` |
| Reference sheet | `assets/motion/stadium/reference/v1-contact-sheet.jpg` |
| Site and deck data | `src/data/lrhs-stadium.json`; `public/videos/stadium/`, `public/images/lrhs-stadium/`; `deck/slides-lrhs.js` (stadium slide) |
| Rendered masters | `D:\Projects\LRHS Redesign - Bronx Hanratty\14 Stadium motion v3\` (v3), `13 Stadium motion\` (v2) and `LRHS-Stadium-Motion-4K` / `-8K` (v1) |
| Fonts | `deck/fonts/industry-black.otf` (licensed, untracked); Hanken Grotesk in Windows Fonts and in `v1-python/fonts/` |
| Brand rules | `assets/motion/stadium/Image-Playbook.md` (copy of the Project doc) |
