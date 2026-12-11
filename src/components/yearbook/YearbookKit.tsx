import type { CSSProperties } from "react";
import { Reveal } from "../Reveal";

/* ─────────────────────────────────────────────────────────────────────
   "One kit, every page" for the DMJ Wrapped case study. Taken from the
   final 112-page proof (cover + pages 1–112, Apr 9 2026):

   - BOOK: every page, in order, by section. Counts add up to 112.
   - KIT: the page types the book is built from, drawn as schematics
     (no real photos or names, so no student faces end up on the site).
   ───────────────────────────────────────────────────────────────────── */

const ORANGE = "#ff6b1a";
const BLUE = "#2f6bff";

type Section = { name: string; pages: number; color: string };

/** The book, front to back. */
export const BOOK: Section[] = [
  { name: "Opening", pages: 2, color: "#ff3fa4" },
  { name: "Staff", pages: 4, color: "#ffb020" },
  { name: "8th grade", pages: 13, color: "#ff6b1a" },
  { name: "7th grade", pages: 6, color: "#ff9452" },
  { name: "6th grade", pages: 7, color: "#ffbd94" },
  { name: "Our classes", pages: 21, color: "#2f6bff" },
  { name: "Sports + clubs", pages: 13, color: "#7aa6ff" },
  { name: "Fun times", pages: 5, color: "#b56cff" },
  { name: "ABCs + MASH", pages: 3, color: "#ff7ac2" },
  { name: "Superlatives", pages: 3, color: "#19d3c5" },
  { name: "The whole school", pages: 2, color: "#ffffff" },
  { name: "Family shout-outs", pages: 28, color: "#5d5d66" },
  { name: "Autographs", pages: 5, color: "#c9c9d1" },
];

export const BOOK_PAGES = BOOK.reduce((n, s) => n + s.pages, 0); // 112
export const PORTRAIT_PAGES = BOOK.filter((s) => s.name.endsWith("grade")).reduce((n, s) => n + s.pages, 0); // 26

/* ── Schematic shapes, in % of the page ─────────────────────────────── */

type Kind = "photo" | "ribbon" | "ribbonBlue" | "title" | "pill" | "portrait" | "icon" | "card" | "logo" | "burst" | "lines" | "step" | "stepWarm";
type Shape = { k: Kind; x: number; y: number; w: number; h: number; r?: number };
type PageType = { name: string; where: string; note: string; paper?: "black" | "white"; shapes: Shape[]; spread?: boolean };

const grid = (k: Kind, x0: number, y0: number, cols: number, rows: number, w: number, h: number, gx: number, gy: number): Shape[] =>
  Array.from({ length: cols * rows }, (_, i) => ({ k, x: x0 + (i % cols) * (w + gx), y: y0 + Math.floor(i / cols) * (h + gy), w, h }));

const KIT: PageType[] = [
  {
    name: "Your Wrapped is here",
    where: "Page 1",
    note: "The opener, like the app's: fill in your name and grade.",
    shapes: [
      { k: "ribbon", x: 52, y: -6, w: 62, h: 14, r: 28 },
      { k: "title", x: 22, y: 30, w: 56, h: 4 },
      { k: "title", x: 36, y: 36, w: 28, h: 4 },
      { k: "pill", x: 10, y: 44, w: 80, h: 9 },
      { k: "pill", x: 10, y: 57, w: 80, h: 9 },
      { k: "ribbonBlue", x: -12, y: 84, w: 46, h: 16, r: -24 },
    ],
  },
  {
    name: "Portrait grid",
    where: "Staff + all three grades",
    note: "The grade on a ribbon, school photos in a tight grid, a name under each.",
    shapes: [
      { k: "ribbon", x: 30, y: -2, w: 80, h: 7, r: -4 },
      { k: "title", x: 34, y: 1.5, w: 30, h: 3.5 },
      ...grid("portrait", 6, 9, 6, 5, 13, 14.5, 2.2, 3.4),
      { k: "ribbonBlue", x: -8, y: 93, w: 60, h: 8, r: -6 },
    ],
  },
  {
    name: "Section opener",
    where: "Our Classes, Sports + Clubs",
    note: "The big title rides a full-width ribbon, a mosaic underneath.",
    shapes: [
      { k: "ribbonBlue", x: -6, y: -3, w: 112, h: 15, r: -3 },
      { k: "title", x: 8, y: 3, w: 84, h: 6 },
      { k: "photo", x: 4, y: 16, w: 28, h: 22 },
      { k: "photo", x: 34, y: 16, w: 62, h: 30 },
      { k: "photo", x: 4, y: 40, w: 28, h: 22 },
      { k: "photo", x: 34, y: 48, w: 30, h: 22 },
      { k: "photo", x: 66, y: 48, w: 30, h: 22 },
      { k: "photo", x: 4, y: 64, w: 28, h: 30 },
      { k: "photo", x: 34, y: 72, w: 62, h: 22 },
    ],
  },
  {
    name: "Class page",
    where: "19 classes",
    note: "Title tucked top-left on the ribbon, rounded photos packed to the edges.",
    shapes: [
      { k: "ribbonBlue", x: -8, y: 1, w: 50, h: 11, r: -10 },
      { k: "title", x: 4, y: 5, w: 26, h: 4 },
      { k: "photo", x: 42, y: 3, w: 26, h: 16 },
      { k: "photo", x: 70, y: 3, w: 26, h: 16 },
      ...grid("photo", 4, 21, 2, 1, 44, 22, 4, 0),
      ...grid("photo", 4, 45, 3, 1, 28.6, 18, 4, 0),
      ...grid("photo", 4, 65, 2, 1, 44, 28, 4, 0),
    ],
  },
  {
    name: "Club page",
    where: "TSA, FFA, FCA, FBLA…",
    note: "The club's own mark leads, with a starburst and pixel ribbon.",
    shapes: [
      { k: "logo", x: 6, y: 5, w: 50, h: 16 },
      { k: "lines", x: 6, y: 23, w: 44, h: 2.4 },
      { k: "ribbon", x: 70, y: 0, w: 30, h: 10, r: 18 },
      { k: "burst", x: 70, y: 8, w: 22, h: 16 },
      { k: "photo", x: 4, y: 29, w: 50, h: 26 },
      { k: "photo", x: 56, y: 29, w: 40, h: 26 },
      ...grid("photo", 4, 57, 3, 1, 28.6, 16, 4, 0),
      { k: "photo", x: 4, y: 75, w: 44, h: 19 },
      { k: "photo", x: 52, y: 75, w: 44, h: 19 },
    ],
  },
  {
    name: "Group page",
    where: "Yearbook, honor society",
    note: "One big group photo up top; on the yearbook staff page, every first name underneath.",
    shapes: [
      { k: "ribbonBlue", x: -4, y: -2, w: 108, h: 12, r: -2 },
      { k: "title", x: 12, y: 2, w: 76, h: 5.5 },
      { k: "photo", x: 6, y: 13, w: 88, h: 46 },
      { k: "lines", x: 14, y: 62, w: 72, h: 2 },
      { k: "lines", x: 10, y: 65.5, w: 80, h: 2 },
      { k: "lines", x: 18, y: 69, w: 64, h: 2 },
      { k: "photo", x: 6, y: 74, w: 43, h: 21 },
      { k: "photo", x: 51, y: 74, w: 43, h: 21 },
      { k: "ribbon", x: -8, y: 88, w: 30, h: 10, r: -20 },
    ],
  },
  {
    name: "Fun times",
    where: "5 pages",
    note: "Dress-up days and hallway moments, the loosest mosaic in the book.",
    shapes: [
      { k: "ribbon", x: -6, y: 0, w: 42, h: 13, r: -8 },
      { k: "title", x: 4, y: 3, w: 22, h: 6 },
      { k: "photo", x: 36, y: 2, w: 30, h: 22 },
      { k: "photo", x: 68, y: 2, w: 28, h: 22 },
      { k: "photo", x: 4, y: 16, w: 30, h: 24 },
      { k: "photo", x: 36, y: 26, w: 60, h: 22 },
      { k: "photo", x: 4, y: 42, w: 50, h: 34 },
      { k: "photo", x: 56, y: 50, w: 40, h: 26 },
      ...grid("photo", 4, 78, 4, 1, 21, 16, 4, 0),
    ],
  },
  {
    name: "ABCs of the year",
    where: "2 pages",
    note: "The year’s trends as app icons, each with its own label.",
    shapes: [
      { k: "burst", x: 34, y: 4, w: 22, h: 14 },
      { k: "title", x: 30, y: 16, w: 40, h: 6 },
      { k: "title", x: 8, y: 23, w: 74, h: 6 },
      ...grid("icon", 6, 52, 5, 2, 15.6, 18, 2.8, 4),
    ],
  },
  {
    name: "Play page",
    where: "MASH",
    note: "A page to write on: the MASH fortune game, ready to fill in.",
    paper: "white",
    shapes: [
      { k: "card", x: 4, y: 3, w: 92, h: 94 },
      { k: "logo", x: 10, y: 8, w: 14, h: 10 },
      { k: "title", x: 26, y: 8, w: 62, h: 10 },
      ...grid("ribbonBlue", 10, 25, 3, 1, 25, 4, 2.5, 0),
      ...grid("lines", 10, 31, 1, 4, 80, 1, 0, 4.2),
      ...grid("ribbon", 10, 50, 3, 1, 25, 4, 2.5, 0),
      ...grid("lines", 10, 56, 1, 4, 80, 1, 0, 4.2),
      ...grid("lines", 10, 76, 1, 4, 46, 1, 0, 3.4),
      { k: "pill", x: 66, y: 74, w: 22, h: 17 },
    ],
  },
  {
    name: "Superlatives",
    where: "3 pages",
    note: "Best Smile to Most Likely: framed portraits with a blue or orange stripe.",
    shapes: [
      { k: "title", x: 5, y: 8, w: 9, h: 84 },
      ...grid("portrait", 22, 6, 3, 4, 20, 17, 6, 6.4),
    ],
  },
  {
    name: "The whole school",
    where: "Pages 78–79",
    note: "Everyone in the gym, one photo across the spread.",
    spread: true,
    shapes: [{ k: "photo", x: 0, y: 0, w: 100, h: 100 }],
  },
  {
    name: "Autographs",
    where: "5 pages",
    note: "White pages to sign, framed by stepped pixel ribbons.",
    paper: "white",
    shapes: [
      { k: "step", x: 0, y: 0, w: 22, h: 14 },
      { k: "step", x: 78, y: 0, w: 22, h: 14, r: 90 },
      { k: "stepWarm", x: 0, y: 86, w: 22, h: 14, r: 270 },
      { k: "stepWarm", x: 78, y: 86, w: 22, h: 14, r: 180 },
      { k: "lines", x: 32, y: 4, w: 36, h: 2.6 },
    ],
  },
];

function shapeStyle(s: Shape, paper: "black" | "white"): CSSProperties {
  const base: CSSProperties = {
    left: `${s.x}%`,
    top: `${s.y}%`,
    width: `${s.w}%`,
    height: `${s.h}%`,
    transform: s.r && s.k !== "step" && s.k !== "stepWarm" ? `rotate(${s.r}deg)` : undefined,
  };
  const dark = paper === "black";
  switch (s.k) {
    case "photo":
      return { ...base, background: dark ? "#3b3b40" : "#cfcfd4", borderRadius: "6%/8%" };
    case "portrait":
      return {
        ...base,
        background: "linear-gradient(to bottom, #5a6b8c 0 60%, #3b3b40 60%)",
        borderRadius: "8%",
        boxShadow: `inset 0 -${Math.round(s.h * 0.18)}px 0 rgba(255,255,255,0.14)`,
      };
    case "ribbon":
      return { ...base, background: `linear-gradient(100deg, ${ORANGE}, #ff9a3d)`, borderRadius: "3px" };
    case "ribbonBlue":
      return { ...base, background: `linear-gradient(100deg, ${BLUE}, #5ac8ff)`, borderRadius: "3px" };
    case "title":
      return { ...base, background: dark ? "#f4f4f4" : "#141414", borderRadius: "2px" };
    case "pill":
      return { ...base, background: "#e9e9ea", borderRadius: "999px" };
    case "icon":
      return { ...base, background: `linear-gradient(to bottom, #4b4b52 0 66%, ${BLUE} 66%)`, borderRadius: "16%" };
    case "card":
      return { ...base, background: "#fff", borderRadius: "7%/5%", boxShadow: `inset 0 0 0 2px ${ORANGE}` };
    case "logo":
      return { ...base, background: dark ? "#f4f4f4" : BLUE, borderRadius: "4px", clipPath: "polygon(0 0, 100% 0, 92% 100%, 0 100%)" };
    case "burst":
      return {
        ...base,
        background: "#f4f4f4",
        clipPath:
          "polygon(50% 0, 58% 34%, 92% 12%, 66% 46%, 100% 56%, 64% 62%, 80% 100%, 50% 72%, 22% 100%, 36% 62%, 0 56%, 34% 46%, 8% 12%, 42% 34%)",
      };
    case "lines":
      return { ...base, background: dark ? "rgba(255,255,255,0.38)" : "rgba(0,0,0,0.3)", borderRadius: "2px" };
    case "step":
    case "stepWarm": {
      const c = s.k === "step" ? `${BLUE}, #5ac8ff` : `${ORANGE}, #ffb020`;
      return {
        ...base,
        background: `linear-gradient(135deg, ${c})`,
        clipPath: "polygon(0 0, 100% 0, 100% 18%, 70% 18%, 70% 38%, 46% 38%, 46% 60%, 24% 60%, 24% 82%, 12% 82%, 12% 100%, 0 100%)",
        transform: s.r ? `rotate(${s.r}deg)` : undefined,
      };
    }
  }
}

function Schematic({ t }: { t: PageType }) {
  const paper = t.paper ?? "black";
  const page = (
    <div
      className="relative h-full w-full overflow-hidden rounded-[5px] ring-1 ring-white/10"
      style={{ background: paper === "black" ? "#151517" : "#f7f7f8" }}
    >
      {t.shapes.map((s, i) => (
        <span key={i} className="absolute" style={shapeStyle(s, paper)} />
      ))}
    </div>
  );
  return (
    <div className="mx-auto flex h-full w-full items-center justify-center" style={{ aspectRatio: "17 / 22" }}>
      {t.spread ? (
        // two pages side by side, one photo across both
        <div className="relative flex w-full gap-[2px]" style={{ aspectRatio: "34 / 22" }}>
          {page}
          <span aria-hidden className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-black/50" />
        </div>
      ) : (
        page
      )}
    </div>
  );
}

/** Every page of the book as a cell, coloured by section. */
const CELLS = BOOK.flatMap((s) => Array.from({ length: s.pages }, () => s)).map((section, i) => ({ page: i + 1, section }));

export function BookMap() {
  const cells = CELLS;
  return (
    <div>
      <ol className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-[3px] sm:grid-cols-[repeat(28,minmax(0,1fr))] sm:gap-1">
        {cells.map(({ page: p, section }) => (
          <li
            key={p}
            title={`Page ${p} · ${section.name}`}
            className="aspect-[17/22] rounded-[2px] sm:rounded-[3px]"
            style={{ background: section.color }}
          />
        ))}
      </ol>
      <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5 sm:mt-8">
        {BOOK.map((s) => (
          <li key={s.name} className="flex items-center gap-2 text-[13px] text-white/75">
            <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: s.color }} />
            {s.name}
            <span className="text-white/40 tabular-nums">{s.pages}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PageKit() {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-4 lg:gap-y-14">
      {KIT.map((t, i) => (
        <li key={t.name}>
          <Reveal variant="up" delay={(i % 4) * 90} duration={1000}>
            <div className="mx-auto w-full max-w-[230px]">
              <Schematic t={t} />
            </div>
            <p className="mt-5 text-center text-[15px] font-semibold tracking-tight text-white">{t.name}</p>
            <p className="mt-0.5 text-center text-[12px] tracking-[0.08em] text-white/45 uppercase">{t.where}</p>
            <p className="mx-auto mt-2 max-w-[28ch] text-center text-[13.5px] leading-[1.5] text-white/60">{t.note}</p>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

export const KIT_COUNT = KIT.length;
