# v1: Python / Pillow stadium motion (Oct 25, 2026)

The first ten LRHS video-board pieces. See `../HANDOFF.md` for the full story.

- `python preview.py 960 all` writes stills into `previews/`.
- `python render.py <0-9>` renders an 8K MP4, then a 4K MP4 from it, into `out/`.

It needs Pillow, numpy and ffmpeg on PATH. Industry Black is picked up from `deck/fonts/industry-black.otf`, or set `IB_FONT`. Without it, the call words fall back to Hanken Grotesk Black.
