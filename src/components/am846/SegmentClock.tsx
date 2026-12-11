/* "8:46 AM" in segments, after the clock lettering on the film's poster
   and title card. Drawn as SVG so no display font has to ship. */

type Seg = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "m1" | "m2";

const DIGIT_W = 64;
const DIGIT_H = 116;
const T = 14; // stroke thickness
const GAP = 2.2; // gap between segments
const ADV = 84; // advance per glyph

const GLYPHS: Record<string, { segs: Seg[]; w?: number }> = {
  "8": { segs: ["a", "b", "c", "d", "e", "f", "g"] },
  "4": { segs: ["b", "c", "f", "g"] },
  "6": { segs: ["a", "c", "d", "e", "f", "g"] },
  A: { segs: ["a", "b", "c", "e", "f", "g"] },
  M: { segs: ["a", "b", "c", "e", "f", "m1", "m2"], w: 92 },
};

/** A horizontal segment with pointed ends, from x1 to x2 centred on y. */
function hSeg(x1: number, x2: number, y: number) {
  const h = T / 2;
  return `M${x1 + GAP} ${y} L${x1 + GAP + h} ${y - h} L${x2 - GAP - h} ${y - h} L${x2 - GAP} ${y} L${x2 - GAP - h} ${y + h} L${x1 + GAP + h} ${y + h} Z`;
}
/** A vertical segment with pointed ends, from y1 to y2 centred on x. */
function vSeg(x: number, y1: number, y2: number) {
  const h = T / 2;
  return `M${x} ${y1 + GAP} L${x + h} ${y1 + GAP + h} L${x + h} ${y2 - GAP - h} L${x} ${y2 - GAP} L${x - h} ${y2 - GAP - h} L${x - h} ${y1 + GAP + h} Z`;
}

function glyphPaths(ch: string, ox: number) {
  const g = GLYPHS[ch];
  const w = g.w ?? DIGIT_W;
  const L = ox + T / 2;
  const R = ox + w - T / 2;
  const top = T / 2;
  const mid = DIGIT_H / 2;
  const bot = DIGIT_H - T / 2;
  const C = ox + w / 2;
  const map: Record<Seg, string> = {
    a: hSeg(L, R, top),
    b: vSeg(R, top, mid),
    c: vSeg(R, mid, bot),
    d: hSeg(L, R, bot),
    e: vSeg(L, mid, bot),
    f: vSeg(L, top, mid),
    g: hSeg(L, R, mid),
    m1: vSeg(C, top, mid),
    m2: vSeg(C, mid, bot),
  };
  return g.segs.map((s) => map[s]);
}

export function SegmentClock({
  className = "",
  color = "#fff",
  ghost = "rgba(255,255,255,0.06)",
  glow = "rgba(255,255,255,0.35)",
  title = "8:46 AM",
}: {
  className?: string;
  color?: string;
  /** The unlit segments behind the lit ones, like a real display. */
  ghost?: string;
  glow?: string;
  title?: string;
}) {
  // 8 : 4 6 _ A M
  const layout: { ch: string; x: number }[] = [];
  let x = 0;
  const push = (ch: string) => {
    layout.push({ ch, x });
    x += (GLYPHS[ch].w ?? DIGIT_W) + (ADV - DIGIT_W);
  };
  push("8");
  const colonX = x + 4;
  x += 34;
  push("4");
  push("6");
  x += 34;
  push("A");
  push("M");
  const width = x - (ADV - DIGIT_W);

  const lit = layout.flatMap(({ ch, x: gx }) => glyphPaths(ch, gx));
  const all = layout.flatMap(({ ch, x: gx }) => glyphPaths(ch === "M" ? "M" : "8", gx));

  return (
    <svg viewBox={`-8 -8 ${width + 16} ${DIGIT_H + 16}`} className={className} role="img" aria-label={title}>
      <title>{title}</title>
      <g fill={ghost}>
        {all.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g fill={color} style={{ filter: `drop-shadow(0 0 10px ${glow}) drop-shadow(0 0 2px ${glow})` }}>
        {lit.map((d, i) => (
          <path key={i} d={d} />
        ))}
        <rect x={colonX} y={DIGIT_H * 0.28} width={T} height={T} />
        <rect x={colonX} y={DIGIT_H * 0.62} width={T} height={T} />
      </g>
    </svg>
  );
}
