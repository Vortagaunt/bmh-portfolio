import Image from "next/image";
import type { CSSProperties } from "react";
import { RichText } from "../CaseStudyLayout";
import { Reveal } from "../Reveal";
import { ZoomImage, type ZoomItem } from "../ZoomImage";
import { Chapter, MetaAndOverview, NextProject, Stage, StatRow } from "../cs/Kit";

/* ─────────────────────────────────────────────────────────────────────
   DMJ Yearbook 2025-2026 — "DMJ Wrapped". Rebuilt Dec 2026 in the same
   shape as the Grand Theft CarPlay and LRHS pages, in the book's own
   colours: black pages, the orange and electric-blue ribbons, hot pink.
   The page as it was is kept at /case-study/yearbook-2025/classic.
   ───────────────────────────────────────────────────────────────────── */

const BLACK = "#0b0b0c";
const ORANGE = "#ff6b1a";
const BLUE = "#2f6bff";
const PINK = "#ff3fa4";
const ACCENT = `linear-gradient(135deg, ${PINK}, ${ORANGE} 60%, #ffb020)`;

const PAGES: ZoomItem[] = [
  { src: "/images/yearbook-fun-times.png", alt: "Fun Times — the dress-up days page", title: "Fun Times", description: "Dress-up days: one big photo, a stack of small ones, the ribbon over the title." },
  { src: "/images/yearbook-science.png", alt: "Science — page of classroom photos", title: "Science", description: "A grid of classroom photos under the orange ribbon." },
  { src: "/images/yearbook-soccer.png", alt: "Boys Soccer — page of match photos", title: "Boys Soccer", description: "Match photos at night, set on the same grid." },
  { src: "/images/yearbook-tsa.png", alt: "Technology Student Association page", title: "TSA", description: "The Technology Student Association, with its own mark at the top." },
  { src: "/images/yearbook-mash.png", alt: "MASH — a fortune game page to fill in", title: "MASH", description: "A page to play on: the MASH fortune game, ready to fill in." },
];

/** The three layouts every page was built from, drawn as tiny schematics. */
const PRIMITIVES: { name: string; note: string; tiles: { c: string; style: CSSProperties }[] }[] = [
  {
    name: "Full-bleed",
    note: "One photo runs off the page, the title rides the ribbon.",
    tiles: [{ c: "photo", style: { inset: "0" } }, { c: "ribbon", style: { left: "-6%", top: "6%", width: "70%", height: "16%" } }],
  },
  {
    name: "Half-spread",
    note: "A lead photo and a stack, split down the grid.",
    tiles: [
      { c: "ribbon", style: { left: "-6%", top: "5%", width: "60%", height: "14%" } },
      { c: "photo", style: { left: "6%", top: "25%", width: "52%", height: "70%" } },
      { c: "photo", style: { left: "62%", top: "6%", width: "32%", height: "28%" } },
      { c: "photo", style: { left: "62%", top: "37%", width: "32%", height: "28%" } },
      { c: "photo", style: { left: "62%", top: "68%", width: "32%", height: "27%" } },
    ],
  },
  {
    name: "Quote callout",
    note: "A big quote card, like the lyrics card in the app.",
    tiles: [
      { c: "photo", style: { left: "6%", top: "6%", width: "88%", height: "40%" } },
      { c: "quote", style: { left: "6%", top: "52%", width: "88%", height: "42%" } },
    ],
  },
];

export function YearbookCaseStudy() {
  return (
    <article className="relative pb-24 sm:pb-32">
      {/* ── Banner: black page, ribbons, three pages fanned out ───────── */}
      <header className="relative mx-auto max-w-[1440px] px-3 pt-3 sm:px-6 sm:pt-6">
        <div className="relative isolate overflow-hidden rounded-[28px] text-white sm:rounded-[36px]" style={{ background: BLACK }}>
          {/* the cover's ribbon art, blurred into light */}
          <Image
            src="/images/yearbook-2025.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-20 scale-110 object-cover opacity-50 blur-[60px]"
          />
          <div aria-hidden className="absolute inset-0 -z-10" style={{ background: `linear-gradient(100deg, ${BLACK} 0%, rgba(11,11,12,0.92) 42%, rgba(11,11,12,0.35) 100%)` }} />

          <div className="relative grid grid-cols-12 gap-x-6 px-6 pt-6 pb-8 sm:px-10 sm:pt-9 lg:min-h-[min(860px,calc(100vh-100px))] lg:px-14 lg:pt-12 lg:pb-12">
            <div className="col-span-12 flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-3.5 py-1.5 text-[13px] font-medium tracking-tight ring-1 ring-white/15">
                <span className="h-2 w-2 rounded-full" style={{ background: ORANGE }} />
                Dr. Mona Jain Middle School · 2025–2026
              </span>
              <span className="text-[13px] tracking-tight text-white/60">(01) · Editorial · Print</span>
            </div>

            <div className="col-span-12 mt-14 flex flex-col lg:col-span-6 lg:mt-0 lg:justify-end">
              <Reveal variant="up" duration={1100}>
                <p className="text-[13px] font-semibold tracking-[0.22em] uppercase" style={{ color: ORANGE }}>
                  The yearbook, as a playlist
                </p>
              </Reveal>
              <Reveal variant="blur" delay={100} duration={1300}>
                <h1
                  className="mt-5 font-display text-white"
                  style={{ fontSize: "clamp(60px, 9.6vw, 150px)", fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 0.84 }}
                >
                  DMJ
                  <br />
                  Wrapped
                </h1>
              </Reveal>
              <Reveal variant="up" delay={240} duration={1100}>
                <p className="mt-7 max-w-[32em] text-[17px] leading-[1.5] text-white/80 sm:text-[19px]">
                  <RichText>
                    {
                      "The cover, the opening spreads and the layout system for the *DMJ 2025–2026* yearbook — a 112-page hardcover that looks and feels like *Spotify Wrapped*."
                    }
                  </RichText>
                </p>
              </Reveal>
              {/* a now-playing bar, like the one on the cover */}
              <Reveal variant="up" delay={360} duration={1100}>
                <div className="mt-9 w-full max-w-[420px] rounded-[16px] bg-white/[0.07] p-3.5 ring-1 ring-white/10 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[8px] bg-black">
                      <Image src="/images/yearbook-2025.png" alt="" fill sizes="44px" className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold tracking-tight">DMJ Wrapped</p>
                      <p className="truncate text-[12.5px] text-white/55">2025–2026 · Bull Pride, Together We Rise!</p>
                    </div>
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/15">
                    <div className="h-full w-[64%] rounded-full bg-white" />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[10.5px] text-white/45 tabular-nums">
                    <span>2025</span>
                    <span>2026</span>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* three pages, fanned */}
            <div className="relative col-span-12 mt-12 h-[400px] sm:h-[520px] lg:col-span-6 lg:mt-4 lg:h-auto lg:min-h-[600px]">
              {[
                { i: 1, rot: -8, x: "2%", y: "14%", z: 1 },
                { i: 2, rot: 7, x: "52%", y: "12%", z: 1 },
                { i: 0, rot: 0, x: "26%", y: "2%", z: 2 },
              ].map((p, k) => (
                <Reveal
                  key={p.i}
                  variant="up"
                  delay={300 + k * 140}
                  duration={1300}
                  className="absolute w-[46%] max-w-[330px]"
                  style={{ left: p.x, top: p.y, zIndex: p.z }}
                >
                  <div style={{ transform: `rotate(${p.rot}deg)` }}>
                    <div className="relative w-full overflow-hidden rounded-[6px] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/10" style={{ aspectRatio: "1700 / 2200" }}>
                      <Image src={PAGES[p.i].src} alt={PAGES[p.i].alt} fill priority={k === 2} sizes="330px" className="object-cover" />
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <StatRow
              className="relative col-span-12 mt-12 lg:mt-14"
              stats={[
                ["112", "pages, hardcover"],
                ["12", "column grid"],
                ["3", "layouts every page is built from"],
                ["1", "theme: *Spotify Wrapped*"],
              ]}
            />
          </div>
        </div>
      </header>

      <MetaAndOverview
        meta={[
          ["Year", "2026"],
          ["Role", "Lead Designer"],
          ["Tools", "*Pictavo*, *Photoshop*"],
          ["Format", "Hardcover · 112 pages"],
        ]}
        overview="For the *DMJ 25-26* yearbook the theme had to be represented in the best way possible. The goal was to fully recreate the *Spotify Wrapped* look and feel — while capturing the school year in the most memorable way possible."
      />

      {/* ── 01 The brief ──────────────────────────────────────────────── */}
      <Chapter
        n={1}
        id="brief"
        accent={ACCENT}
        title="Wrapped, for a whole school year"
        lede="Help design the yearbook from the cover down: a fresh identity, a flexible grid and type rules that anyone on the yearbook staff could follow. It had to feel photographic and unmistakably from this year — not a recycled template."
      >
        <Reveal variant="up" duration={1100}>
          <figure>
            <div className="media-elevated relative w-full overflow-hidden rounded-[20px] bg-black" style={{ aspectRatio: "2560 / 1440" }}>
              <ZoomImage src="/images/yearbook-brief.jpg" alt="Spotify 2024 Wrapped — the visual reference for the DMJ Wrapped concept" fill sizes="(min-width: 1440px) 1380px, 100vw" className="object-cover" />
            </div>
            <figcaption className="mt-3 text-[13px] text-ink/55">The reference: Spotify’s 2024 Wrapped — loud 3D ribbons, heavy type, black.</figcaption>
          </figure>
        </Reveal>
      </Chapter>

      {/* ── 02 The system ─────────────────────────────────────────────── */}
      <Chapter
        n={2}
        id="system"
        accent={ACCENT}
        title="One kit, every page"
        lede="A 12-column grid and three layouts — full-bleed, half-spread and quote callout — that combine into any page type. A tight display sans for the sections, an italic serif for the moments. Every spread comes from the same kit, so the book reads as one document."
      >
        <Stage background={BLACK} className="p-5 sm:p-10">
          <ul className="grid gap-8 sm:grid-cols-3 sm:gap-8">
            {PRIMITIVES.map((p, i) => (
              <li key={p.name}>
                <Reveal variant="up" delay={i * 110} duration={1000}>
                  <div className="relative mx-auto w-full max-w-[280px] overflow-hidden rounded-[6px] bg-[#151517] ring-1 ring-white/10" style={{ aspectRatio: "1700 / 2200" }}>
                    {/* 12-column grid, faint */}
                    <div aria-hidden className="absolute inset-[6%] grid grid-cols-12 gap-[3%] opacity-[0.05]">
                      {Array.from({ length: 12 }, (_, k) => (
                        <span key={k} className="bg-white" />
                      ))}
                    </div>
                    {p.tiles.map((tile, k) => (
                      <span
                        key={k}
                        className="absolute rounded-[4px]"
                        style={{
                          ...tile.style,
                          background:
                            tile.c === "ribbon"
                              ? `linear-gradient(100deg, ${ORANGE}, #ff9a3d)`
                              : tile.c === "quote"
                                ? `linear-gradient(160deg, ${ORANGE}, ${BLUE})`
                                : "#3b3b40",
                          transform: tile.c === "ribbon" ? "rotate(-6deg)" : undefined,
                        }}
                      />
                    ))}
                  </div>
                  <p className="mt-5 text-center text-[15px] font-semibold tracking-tight text-white">{p.name}</p>
                  <p className="mx-auto mt-1 max-w-[30ch] text-center text-[13.5px] leading-[1.5] text-white/60">{p.note}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Stage>
        <Reveal variant="up" duration={1100}>
          <figure className="mt-10">
            <div className="media-elevated relative w-full overflow-hidden rounded-[20px] bg-[#e9e9ea]" style={{ aspectRatio: "1919 / 1079" }}>
              <ZoomImage src="/images/yearbook-system.png" alt="Yearbook spread system — DMJ 25-26 pages 52-53 in Pictavo" fill sizes="(min-width: 1440px) 1380px, 100vw" className="object-cover" />
            </div>
            <figcaption className="mt-3 text-[13px] text-ink/55">Pages 52–53 in Pictavo, built from the kit.</figcaption>
          </figure>
        </Reveal>
      </Chapter>

      {/* ── 03 The cover ──────────────────────────────────────────────── */}
      <Chapter
        n={3}
        id="cover"
        accent={ACCENT}
        title="Judge this book by its cover"
        lede="The cover had to capture the *Spotify* mood, not look like a yearbook. For once, judging a book by its cover is the right call: the first time you see it, you know you’re in for a treat."
      >
        <Reveal variant="up" duration={1100}>
          <figure>
            <div className="media-elevated relative w-full overflow-hidden rounded-[20px] bg-white" style={{ aspectRatio: "2560 / 1707" }}>
              <ZoomImage src="/images/yearbook-cover.jpg" alt="DMJ Wrapped — 2025–2026 yearbook cover proof, back, spine and front" fill sizes="(min-width: 1440px) 1380px, 100vw" className="object-cover" />
            </div>
            <figcaption className="mt-3 text-[13px] text-ink/55">The cover proof: a lyrics card on the back, the spine, and the album-art front with its player.</figcaption>
          </figure>
        </Reveal>
      </Chapter>

      {/* ── 04 Inside ─────────────────────────────────────────────────── */}
      <Chapter
        n={4}
        id="inside"
        accent={ACCENT}
        title="Inside the book"
        lede="Five pages from the finished book: dress-up days, science, soccer, TSA — and one you can play on."
      >
        <Stage
          background={BLACK}
          className="py-8 sm:py-12"
          style={{ backgroundImage: `radial-gradient(60% 80% at 0% 0%, rgba(47,107,255,0.22), transparent 60%), radial-gradient(50% 70% at 100% 100%, rgba(255,107,26,0.22), transparent 60%)` }}
        >
          <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:gap-6 sm:px-10 lg:grid lg:grid-cols-5 lg:overflow-visible">
            {PAGES.map((pg, i) => (
              <li key={pg.src} className="w-[62%] shrink-0 snap-center sm:w-[38%] lg:w-auto">
                <Reveal variant="up" delay={i * 80} duration={1000}>
                  <div className="relative w-full overflow-hidden rounded-[6px] shadow-[0_24px_50px_-18px_rgba(0,0,0,0.9)] ring-1 ring-white/10" style={{ aspectRatio: "1700 / 2200" }}>
                    <ZoomImage src={pg.src} alt={pg.alt} fill sizes="(min-width: 1024px) 260px, 60vw" className="object-cover" zoomItems={PAGES} zoomIndex={i} />
                  </div>
                  <p className="mt-3 text-[14px] font-medium tracking-tight text-white">{pg.title}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Stage>
      </Chapter>

      <NextProject href="/case-study/846-am" title="8:46 AM — A Short Documentary" />
    </article>
  );
}
