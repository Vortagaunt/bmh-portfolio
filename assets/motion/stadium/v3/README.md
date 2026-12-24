# Stadium motion v3

The video-board package for The Ranch: 21 pieces (22 files, the countdown comes in two lengths), one real 3D stadium, 4K at 59.94 fps, silent. The ideas behind it are in [PLAN.md](PLAN.md); the history and brand rules are in [../HANDOFF.md](../HANDOFF.md).

*Concept work · not affiliated with the school district.*

## What each piece comes as

| File | What it is | Use it for |
|---|---|---|
| `…-full-4k` | Starts on the empty stadium, plays, ends on the empty stadium | Play once. Every piece starts and ends on the same frame, so any piece can follow any other |
| `…-in-4k` then `…-loop-4k` | The opening, then a hold that repeats with no visible seam | Hold it on the board as long as you like. Cue `in`, then loop `loop` |
| `…-overlay-4k` | A lower third with a transparent background | Key it over live video |

`.mov` files are ProRes 422 HQ (overlays: ProRes 4444). `.mp4` files are H.264, for boards that can't play ProRes.

**Overlays have straight (unmatted) alpha.** If a dark or light fringe shows around the letters, the keyer is set to premultiplied: switch it to straight.

## The pieces

Lengths are in seconds.

| No. | Piece | Full | Loop | Overlay | When |
|---|---|---|---|---|---|
| 01 | Welcome to The Ranch | 12 | 8 | 7 | Gates open. The first thing on the board. |
| 02 | Touchdown | 8 | 6 | 6 | Straight after a Mustangs touchdown. |
| 03 | It’s Good | 7 | 6 | 6 | Field goal or extra point is good. |
| 04 | First Down | 6 | 4 | 5 | The Mustangs move the chains. |
| 05 | Make Some Noise / Defense | 8 | 4 | 6 | Defense on the field. The crowd prompt. |
| 06 | Turnover | 7 | 6 | 6 | Mustangs take the ball away, any way at all. |
| 07 | Sack | 6 | 4 | 5 | Quarterback sack. |
| 08 | Starting Lineup | 8 | 6 | 6 | Player introductions. One video per player, from the data file. |
| 09 | Halftime · The Mustang Band | 12 | 8 | 7 | Halftime, while the band takes the field. |
| 10-alt | Go Mustangs | 12 | 8 | 6 | Any time. Works after any result. |
| 10 | Mustangs Win | 12 | 8 | 8 | Final whistle, home win. |
| 11 | Kickoff | 6 | 4 | 5 | Opening kickoff, the second half, and after every Mustangs score. |
| 12 | Interception | 7 | 6 | 6 | Mustangs pick it off. |
| 13 | Fumble Recovery | 7 | 6 | 6 | Loose ball, Mustangs on it. |
| 14 | Safety | 6 | 4 | 5 | Tackled in the end zone. Two points and the ball back. |
| 15 | 3rd Down | 8 | 4 | 6 | Third down on defense. Get the crowd up. |
| 16 | Kickoff Countdown, 10 s | 16.4 | 4 | 12.4 | The last ten seconds before kickoff. Loop the title, then roll full: 10 lands at 3 s, zero at 13 s. |
| 16-60 | Kickoff Countdown, 60 s | 66.4 | same as 16 | 62.4 | The last minute before kickoff. 60 lands at 3 s, zero at 63 s. It uses the same title loop as the 10-second one. |
| 17 | Player of the Game | 13.1 | 8 | 9 | After the game, or at the end of the third quarter. One video per player, from the data file. |
| 18 | Senior Night | 16 | 8 | 9 | Senior introductions. One video per senior, from the data file. |
| 19 | Brand Filler | 13 | 30 | 7 | Dead time: timeouts, before gates, between quarters. Loop it as long as you like. |
| 20 | Hype Intro | 16 | 8 | 6 | The team runs out. Ends on GO MUSTANGS, which the loop holds. |

### Countdown timing
- **Full:** the first number lands 3 s in. Zero is **13 s** into the 10-second version and **63 s** into the 60-second one.
- **Overlay:** the first number lands 1 s in, so zero is at 11 s and 61 s.
- Hold on `16-countdown-10-loop` (KICKOFF SOON and the emblem) until it's time, then roll `full`.

## Names, numbers and photos

Starting Lineup, Player of the Game and Senior Night make one video for each entry in a data file. The files in `data/` hold placeholders, and **real student names and photos never go in this repo**. For a real game:

1. Copy the files from `data/` to a folder outside the repo.
2. Fill them in. Take out `"placeholder": true` and the file is named after the player. Put portrait photos (at least 1100 × 1600) in the same folder and give their file names.
3. Run it with `DATA` set to that folder. The videos and any previews go to `OUT_DIR`, never here.

A name too long to be read from the stands stops the build and says so.

## Rendering

```
node scripts/render-stadium-v3.mjs all            everything, 4K
node scripts/render-stadium-v3.mjs 08 17          only those pieces
PREVIEW=1 node scripts/render-stadium-v3.mjs all  contact sheets, no video
CHECK=1 node scripts/render-stadium-v3.mjs 02     only the checks
```

It needs Chrome, ffmpeg, a graphics card and `deck/fonts/industry-black.otf` (licensed, so not in git). Finished files are skipped until something they were drawn from changes. All the options are at the top of the script.

Before anything renders, each piece has to pass these checks:
- every word and mark stays inside title-safe (the centre 90%) for the whole hold
- capital letters are at least 130 px tall at 1080, 12% of the frame
- no word touches the edge of the frame, at any frame
- no more than 3 flashes, or 3 red flashes, in any one second
- the loop closes, and `full` starts and ends on the shared empty-stadium frame
- overlays are completely clear at both ends

## The site and the deck
The case study (chapter 07) and deck slide 22 both read `src/data/lrhs-stadium.json`. After a render, cut their copies from the 4K files, then rebuild the deck:

```
MASTERS="…/14 Stadium motion v3" node scripts/cut-stadium-site.mjs
```

## The folders
- `page/`: the stadium, the solid type and marks, the lighting, the shared moves
- `pieces/`: one file per piece
- `data/`: placeholder data for the templates
- `preview/`: contact sheets
