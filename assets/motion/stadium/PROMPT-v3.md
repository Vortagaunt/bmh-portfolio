# Prompt for Claude Code: stadium motion v3

Paste everything below the line into Claude Code, opened in `my-clone` on the home PC.

---

I want to remake the Lakewood Ranch High School stadium video-board motion graphics, and I want the new set to be dramatically better than anything we've made so far: broadcast-package quality, the kind of thing a college or NFL stadium would run.

**Read first, in this order:**
1. `assets/motion/stadium/HANDOFF.md`: both earlier versions, the brand rules and every mistake we already made. Don't repeat any of them.
2. `assets/motion/stadium/kit.mjs`, `pieces.mjs` and `scripts/render-stadium-motion.mjs`: v2, the current renderer.
3. `assets/motion/stadium/v1-python/` and `reference/v1-contact-sheet.jpg`: v1, for its ideas (scrolling Industry Black rows, the noise meter, the goalpost draw-on, confetti).
4. `src/data/lrhs-stadium.json`, `src/data/lrhs-marks.json`, and `assets/motion/stadium/Image-Playbook.md` (brand tokens and the quality checklist).
5. Look at the current output before you plan: `assets/motion/stadium/preview/` and the hold frames in `public/images/lrhs-stadium/`.

**What "better" means here:**
- **Real depth.** Layered parallax, light sweeps across the emblem, a lit or embossed LR, volumetric light rays, camera moves through the space. Do it in a way that renders correctly headless. v2's CSS `rotateX` sheared, so test any 3D frame by frame, or use WebGL/three.js or your own projection math.
- **Kinetic typography in Industry Black.** Every call word should feel engineered: masked reveals, stacked echoes, slam-ins with real weight and overshoot, type that interacts with the marks. Never shear the glyphs, keep the tracking that stops the letters touching, and never let a word clip at any frame.
- **Motion that reads from the stands.** Bold silhouettes, a clear hit within the first 0.5 s, and a readable hold. Title-safe is the centre 90%, and display type is at least 12% of frame height.
- **A real game-day package, not ten one-offs.** One shared visual language: transitions, a recurring light or stripe motif, a consistent hit frame, and a family resemblance between every piece.
- **Every piece in three forms:**
  - a full-screen version
  - a seamless loop for holding on the board
  - an overlay with an alpha channel (ProRes 4444) that the board operator can key over live video
- **Pieces:** keep the v2 set (Welcome to The Ranch, Touchdown, It's Good, First Down, Make Some Noise / Defense, Turnover, Sack, Starting Lineup, Halftime with the Mustang Band, Mustangs Win and the Go Mustangs alt). Then propose more a real board uses: Kickoff, Interception, Fumble Recovery, Safety, 3rd Down, Countdown to kickoff, a player-of-the-game template, a senior-night template, a brand filler loop for dead time, and a hype intro that tours the whole brand system.
- **Templates driven by data,** like Starting Lineup, for anything with names or numbers. Placeholder data only: never real student names or photos in the repo.

**Brand, non-negotiable:**
- Marks come from `public/images/lrhs-marks/` exactly as drawn. The only recolour is the white knockout.
- Colours come from `kit.mjs` `T`. Spirit Red is for accents and game-day hits only.
- Industry Black (`deck/fonts/industry-black.otf`, licensed, keep it out of git) plus Hanken Grotesk.
- Silent: no audio tracks.
- Photosensitivity: no more than 3 flashes a second, no full-frame alternating strobes, and soft, short white hits.

**Technical bar:**
- Native rendering at every size, never upscaled. Masters are 8K and 4K at 59.94 fps, ProRes 422 HQ, plus ProRes 4444 with alpha for the overlays. Delivery files are H.264 4K and H.265 8K, 10-bit wherever the format allows.
- Keep v2's motion blur, grain/dither, resumable runs and the `PREVIEW` contact sheets. Add a per-piece title-safe and type-size check that fails the build when something breaks the rules.
- Don't run out of memory at 8K: one size per encoder process, frames streamed, nothing held in RAM.

**How to work:**
1. Before writing code, write a short plan: the shared visual language, a one-paragraph treatment and a 3-moment storyboard for each piece, and what changes in the renderer. Use the AskUserQuestion tool if the direction is genuinely open; otherwise pick and go.
2. Build the shared kit first, then two hero pieces (Touchdown and Welcome to The Ranch) all the way to finished. Show me `PREVIEW` contact sheets and a 4K render of those two before doing the rest.
3. For every piece, check stills at 100% on text edges, the first and last frames for loop seams, and the alpha versions over a checkerboard. Have a separate reviewer agent, one that hasn't seen your reasoning, critique the contact sheets against this brief, and fix what it finds.
4. When the set is done, update `src/data/lrhs-stadium.json`, the site loops and hold frames, deck slide 22 and the PDFs together (the three-surfaces rule). Then commit and push to `master`. If the push fails, tell me and give me the one command to run.
5. Final renders go into `D:\Projects\LRHS Redesign - Bronx Hanratty\14 Stadium motion v3\`. Don't overwrite v2's `13 Stadium motion`.
