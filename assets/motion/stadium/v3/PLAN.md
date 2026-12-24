# Stadium motion v3: the plan

Written 2026-12-24, before any code. The brief is `../PROMPT-v3.md`; the history and rules are in `../HANDOFF.md`.

## 1. The idea

**A night game at The Ranch.** v1 and v2 were flat layouts on a wallpaper. v3 is one real 3D place that every piece happens in: a dark green field under two light towers, haze in the air, words and marks standing on the turf as solid objects. The camera moves through it. The wallpaper field is still there; its five hairline columns are now the yard lines, and its ghost horse is the sky.

### The shared language (every piece uses all of it)

| Part | What it is | Rule |
|---|---|---|
| **House frame** | The empty field, lights idling | Every full-screen piece starts and ends on the *same* frame, so any piece can follow any other without a jump |
| **The Rake** | Three slanted blades, from the three claw marks on Clawed | The only transition. It cuts in, it cuts out, and it splits scenes. Always leans `/`, always travels left to right |
| **The hit** | Frame 24 (0.40 s) | The first big thing lands here in every piece: camera kick, ring of light across the turf, one soft bloom |
| **Slabs** | Industry Black and the marks as solid, bevelled objects | One bevel, one depth, one set of lights. Fronts keep their exact brand colour; only edges and sides take light |
| **Echoes** | The call word repeated in rows behind itself, tone on tone | Scrolls in opposite directions, like v1's rows, now with real parallax |
| **The sweep** | A slanted bar of light crossing type and mark together | Once after the build, then once per loop |
| **Red budget** | Spirit Red | Full-frame only on Touchdown, Sack and Safety. Elsewhere: slab sides, one blade, one rule |

### How type moves
- It comes **out of the depth** at you, **up out of the field**, or **from behind a blade**. It never enters from outside the frame, so it can't be cut off by the edge.
- Landings have weight: fast in, 3 to 6% overshoot, settle inside 0.35 s, and whatever it lands on reacts.
- No shear and no uneven scaling. Tracking is 0.055 em everywhere, animated or not.
- **Size rule, stricter than v2:** the *capital letter itself* is at least 130 px tall at 1080 (12%). v2 measured the font size, so its "130 px" lines were really about 91 px on the board.

### Three forms, one build
| Form | What the operator gets |
|---|---|
| `full` | House frame, in, hold, out, house frame |
| `loop` | The hold, cycling forever. Its first frame is the frame `full` shows at its marked loop point |
| `overlay` | The word and mark in the lower part of the frame over transparency, ProRes 4444, top of the picture left open for the live shot |
| `in` (free extra) | `full` cut at the loop point, so `in` then `loop` plays as one continuous shot |

## 2. The pieces

Each has a treatment and three moments: **A** building, **B** the hold, **C** the move people remember.

**01 Welcome to The Ranch (12 s, loop 8 s).** The stadium wakes up. In near darkness the light towers fire one after another, and each one shows a little more of a giant LR standing on the field. The camera glides in low over the yard lines and rises to face it as a sweep rakes the emblem into full colour. WELCOME TO and THE RANCH push up out of the turf. Later the words sink and HOME OF THE MUSTANGS comes up in their place.
A: first tower on, LR in silhouette. B: emblem over WELCOME TO / THE RANCH. C: letters rising out of the ground with their reflections.

**02 Touchdown (8 s, loop 6 s).** Three hits. The Rake rips the frame to Spirit Red and TOUCH flies out of the depth and stops dead at 0.40 s. DOWN slams in under it at 0.90 s; the pair fill the board while red echoes trail behind and confetti fires. At 2.4 s the Rake turns the world green, the two halves slide together into one word, and the emblem drops on top hard enough to knock it down a notch.
A: TOUCH / DOWN filling the frame on red. B: emblem over TOUCHDOWN on green, confetti falling. C: the two halves locking into one word.

**03 It's Good (7 s, loop 6 s).** We are the ball. The camera flies up the middle from behind the kick, between two enormous lit uprights, and as it splits them the posts flare and IT'S GOOD lands between them.
A: uprights rushing past. B: IT'S GOOD hung between the posts, emblem on the crossbar. C: the instant of passing through.

**04 First Down (6 s, loop 4 s).** The camera runs down the sideline at turf height with yard numbers ticking by. The line to gain lights up red, FIRST DOWN plants on it, and the chain crew's markers become three chevrons driving on downfield.
A: yard lines streaking. B: FIRST DOWN planted on the line. C: the chevrons pushing the camera forward.

**05 Make Some Noise / Defense (8 s, loop 4 s).** A sound meter the size of the end zone. Bars rise out of the field on a two-a-second beat, NOISE grows with them, the top bars go red, and DEFENSE punches through on the last beat. Brightness never pulses; only size and height do.
A: first bars rising. B: NOISE at full size over a full meter. C: DEFENSE breaking through the bars.

**06 Turnover (7 s, loop 6 s).** A red slab carrying the other side's ball turns over in true 3D, with real thickness and light rolling across it, and lands green side up with TURNOVER cut into its face.
A: the slab edge-on, light on its rim. B: TURNOVER facing us. C: the turn itself.

**07 Sack (6 s, loop 4 s).** SACK stands alone on red. The Rake comes through as claws: three cuts open across the letters, the pieces separate in depth and hang there with light pouring through the gaps.
A: SACK whole, just landed. B: SACK clawed open. C: light through the cuts.

**08 Starting Lineup (8 s, loop 6 s, template).** A player card as a set piece: the photo on a standing panel, the number behind it at twice the height, the name in front. The three planes slide past each other as the camera arcs.
A: the number alone. B: card, number and name. C: the parallax arc.

**09 Halftime · The Mustang Band (10 s, loop 8 s).** Warmer and slower. The yard lines lift off the ground, bend into a five-line staff and flow around the band emblem while HALFTIME settles in.
A: yard lines lifting. B: band emblem and HALFTIME on the staff. C: the staff flowing like ribbon.

**10 Mustangs Win and 10-alt Go Mustangs (12 s, loop 8 s).** The big finish. MUSTANGS builds letter by letter like people standing up in the bleachers, WIN lands across the front, all the lights come up and confetti fills the depth of the stadium. The alt swaps the words and loses the confetti, so it works after any result.
A: MUSTANGS standing up. B: MUSTANGS / WIN with the emblem. C: the pull-back with all the lights on.

**11 Kickoff (6 s, loop 4 s).** The word is the ball: KICK sits on the turf, takes the hit at 0.40 s and OFF launches end over end, then drops into place.
A: KICK set on the line. B: KICKOFF lit up. C: OFF in the air.

**12 Interception (7 s, loop 6 s).** A white streak of a pass crosses the board; a green blade steps in front of it and the streak becomes the word.
A: the streak. B: INTERCEPTION with the Mustang. C: the blade cutting the pass off.

**13 Fumble Recovery (7 s, loop 6 s).** FUMBLE lands badly, its letters bouncing loose, then the Mustang's blade sweeps through and they snap into line as RECOVERY lands on top.
A: letters loose on the turf. B: FUMBLE / RECOVERY squared up. C: the snap into line.

**14 Safety (6 s, loop 4 s).** Two towers of light slam shut from both sides like doors, red, with SAFETY and a big 2 standing in the gap.
A: doors closing. B: SAFETY +2. C: the slam.

**15 3rd Down (8 s, loop 4 s).** A crowd prompt. A giant 3 fills the board, the camera drops back through its counter and DOWN stacks beneath it while the meter bars from 05 climb at the edges.
A: inside the 3. B: 3RD / DOWN with bars. C: pulling out through the numeral.

**16 Countdown to kickoff (template, 60 s and 10 s).** Numerals the height of the board, each one a slab that rolls over into the next on the second. The towers light one bank at a time, so at zero the whole stadium is on.
A: 10. B: 3, most lights on. C: the roll from one number to the next.

**17 Player of the Game (8 s, loop 6 s, template).** The lineup card grown up: photo panel, name, and up to three stat slabs that rise out of the turf at heights that match nothing but the layout, so no fake chart.
A: the panel turning to face us. B: name and stats. C: the stats rising.

**18 Senior Night (10 s, loop 8 s, template).** Slow, gold-free and respectful: the crest embossed in dark green, one warm light, the senior's name, activity and class year.
A: light finding the crest. B: name on the crest. C: the light crossing the emboss.

**19 Brand filler (30 s loop).** For dead time. A long slow flight past the marks standing on the field, one per yard line, ending where it began.
A: Emblem. B: Mustang. C: the turn back to the start.

**20 Hype intro (20 s).** The whole brand system in one take: through the LR, past the Mustang, under the wordmark, claws, crest and retro marks, faster each time, and out into GO MUSTANGS.
A: through the counter of the R. B: GO MUSTANGS. C: the run of marks.

## 3. What changes in the renderer

- **WebGL, not CSS.** three.js for geometry, with our own shaders. Chrome runs headless on the GPU but only draws into our own float buffers that we read back ourselves, so v2's two failures (sheared `rotateX`, dropped tiles at 8K) can't happen: the browser's compositor is never involved. Tested at a true 7680×4320 before writing this.
- **Exact marks.** The emblem's own SVG paths are extruded one by one in paint order. Shapes and colours are the file's; only the edges are lit.
- **Light in linear, finish in 10-bit.** Each frame is 16 or more sub-frames, each nudged by part of a pixel, averaged in floating point. That gives motion blur (180° shutter) and clean edges together. The shader writes 10-bit 4:2:2, or 4:4:4 with alpha, with dither, so gradients never pass through 8 bits.
- **One size per process**, frames streamed straight to the encoder, resumable, disk check: all kept from v2.
- **Checks that stop the build**: title-safe over the whole hold (not one frame), capital height, no word touching the frame edge at *any* frame, loop seam against normal frame-to-frame motion, house frame first and last, and a flash counter.
- v2's renderer stays where it is until the set is approved.

## 4. Decisions made
- **"Concept work · not affiliated with the school district"** goes on contact sheets, posters and the README, not on the board files. A line that small can't be read in a stadium, and it would break the overlays.
- **Alpha is straight (unmatted)**, which is what ProRes 4444 keyers expect by default. The README will say so.
- **Yellow** appears only where the Clawed mark already has it.

## 5. What changed while building it

The treatments above are the plan as first written. The pieces themselves, and the table in [README.md](README.md), are what was made. Lengths are in that table.

- **No 8K.** Dropped on 2026-12-24. Masters and delivery files are 4K, and the renderer has no 8K size any more.
- **The two heroes were approved first,** then the rest were built on the same kit.
- **The flip** joined the shared language. Anything that changes into something else turns over like the slab in Turnover: the countdown's numbers, Player of the Game's stats, the names on the overlays.
- **08 Starting Lineup:** the number is as big as the name, not twice its height. With both on the board, that is what leaves the name readable.
- **14 Safety:** the doors are near-black, not red. Red Rake, red doors and red room in under a second was more red flashes than the limit allows.
- **03 It's Good:** its opening Rake has no white blade, for the same reason.
- **16 Countdown:** two files, not a template. The 60-second one shares the 10-second one's title loop.
- **17 Player of the Game:** one big slab that flips through up to three stats. Three slabs side by side would have put every stat under the size limit.
- **18 Senior Night:** the crest is in its own colours on white paper, not embossed in dark green. Marks are used exactly as drawn.
- **19 and 20:** each mark appears as the one before it leaves, so only two are ever on the field.
- **The sweep** brightens a colour with more of itself. With white light the green LR turned grey as it passed.

### After the critique
A reviewer who hadn't seen the reasoning went through every sheet. What changed because of it:

- **The word comes sooner.** Safety used to slam two empty doors and say what they meant 0.8 s later. Now SAFETY is there on the hit. Turnover makes one half-turn, not three, and It's Good has one set of uprights to fly through, not two.
- **FUMBLE stands whole for a moment** before it falls apart. Nobody could read it on the way down.
- **Greens are Mustang Green.** The haze had too much white in it and the whole field went sage.
- **Sack's cuts are dark gaps, not glowing tubes,** and its red is the same red as Safety's.
- **The crest is printed on its card,** one flat layer. Stacked in relief, its inside edges showed and turned white letters black.
- **On the name cards the left light bank is turned down,** so no glare sits on a face.
- **The far lights travel with the camera** in Brand Filler and Hype Intro, as the stands do. Every stop is framed by both banks, and no mast stands behind a horse's ears.
- **Hype Intro is 3 s shorter,** and each mark fills more of the frame when it arrives.
- **The countdown's title is KICKOFF SOON.** KICKOFF IN with no number after it read as unfinished. It clears before the 1 lands.
- **Player of the Game's slab has a last face, GAME MVP,** for anyone who looks up after the title has gone.
- **First Down's arrows are inside title-safe,** and the check covers them now. The overlay went without them.
