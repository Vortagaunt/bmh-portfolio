import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { RichText } from "../CaseStudyLayout";
import { Reveal } from "../Reveal";
import { ZoomImage, type ZoomItem } from "../ZoomImage";
import { LoopVideo } from "../LoopVideo";

/* ─────────────────────────────────────────────────────────────────────
   Grand Theft CarPlay — a fan-made navigation and radio app for iPhone
   and CarPlay. Every screen on this page is the app's own Windows/browser
   preview (preview/ in the app repo), driven by a script on real Miami map
   data (OpenStreetMap via OpenFreeMap, routes from OSRM), December 2026.

   The app repo is private on purpose (it holds a personal pack of game
   files), so nothing here links to it, and none of the screenshots use that
   pack: station art is the app's own generated artwork and the blips are
   the Material Design Icons set drawn in each game's look.

   Numbers come from the app repo as of commit 3dcf645 (Dec 4, 2026):
   data/catalog (9 games, 133 stations, 2,628 songs), themes/blips.json
   (92 blips), preview/lib/fun.js (21 awards, 8 cheat codes), tests/ and
   ios/Packages/GTCCore/Tests (31 + 39 tests).
   ───────────────────────────────────────────────────────────────────── */

const IMG = "/images/gtc";
const NIGHT = "#0d0716";
const PINK = "#FF5DAA";
const CYAN = "#2ED3E6";

/* The nine games, oldest first: the theme name the app uses, the game, its
   radar shape and blip look, and the two accent colours from themes.json. */
const GAMES = [
  { id: "gta3", theme: "Liberty City ’01", game: "GTA III", year: 2001, stations: 9, shape: "Circle", look: "Colour blips", a: "#8FA3BF", b: "#C9C6C0" },
  { id: "vc", theme: "Vice City ’86", game: "Vice City", year: 2002, stations: 9, shape: "Circle", look: "Colour blips", a: "#FF5DAA", b: "#2ED3E6" },
  { id: "sa", theme: "San Andreas ’92", game: "San Andreas", year: 2004, stations: 11, shape: "Circle", look: "Colour blips", a: "#7C9A4A", b: "#C2B07A" },
  { id: "lcs", theme: "Liberty City ’98", game: "Liberty City Stories", year: 2005, stations: 10, shape: "Circle", look: "Colour blips", a: "#7F95B5", b: "#B8BCC4" },
  { id: "vcs", theme: "Vice City ’84", game: "Vice City Stories", year: 2006, stations: 9, shape: "Circle", look: "Colour blips", a: "#C75AD6", b: "#18B8B0" },
  { id: "gta4", theme: "Liberty City ’08", game: "GTA IV", year: 2008, stations: 23, shape: "Circle, health ring", look: "White blips", a: "#4FA0B8", b: "#5A9468" },
  { id: "ctw", theme: "Chinatown Wars", game: "Chinatown Wars", year: 2009, stations: 12, shape: "Circle", look: "Badges", a: "#FF8A00", b: "#FFD21F" },
  { id: "gta5", theme: "Los Santos ’13", game: "GTA V", year: 2013, stations: 26, shape: "Rectangle, three bars", look: "White blips", a: "#418CAE", b: "#4E9853" },
  { id: "gta6", theme: "Leonida ’26", game: "GTA VI", year: 2026, stations: 24, shape: "Rounded rectangle", look: "Pastel tiles", a: "#FF70A2", b: "#19E3FF" },
];

const STATS: [string, string][] = [
  ["9", "games, GTA III to GTA VI"],
  ["133", "radio stations"],
  ["2,628", "songs, with sources"],
  ["92", "map blips, in four looks"],
];

/* ── Building blocks ───────────────────────────────────────────────── */

/** A chapter: number, title and a short lede, then its work. */
function Chapter({ n, id, title, lede, children }: { n: number; id: string; title: string; lede?: string; children: ReactNode }) {
  return (
    <section id={id} className="relative mx-auto mt-28 max-w-[1440px] scroll-mt-24 px-5 sm:mt-44 sm:px-8">
      <Reveal variant="up" duration={1000}>
        <div className="grid grid-cols-12 gap-x-6 gap-y-5 border-t border-line pt-6 sm:gap-x-8 sm:pt-8">
          <div className="col-span-12 flex items-start gap-4 lg:col-span-6">
            <span
              className="mt-[0.35em] flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12.5px] font-semibold text-white tabular-nums sm:h-9 sm:w-9 sm:text-[13px]"
              style={{ background: `linear-gradient(135deg, ${PINK}, #8a3cc8 55%, ${CYAN})` }}
            >
              {String(n).padStart(2, "0")}
            </span>
            <h2
              className="font-display text-ink"
              style={{ fontSize: "clamp(32px, 5.2vw, 68px)", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 0.98 }}
            >
              {title}
            </h2>
          </div>
          {lede && (
            <p className="col-span-12 max-w-[58ch] text-[17px] leading-[1.55] text-ink/75 sm:text-[18px] lg:col-span-5 lg:col-start-8 lg:pt-2">
              <RichText>{lede}</RichText>
            </p>
          )}
        </div>
      </Reveal>
      <div className="mt-10 sm:mt-16">{children}</div>
    </section>
  );
}

/** A sub-heading inside a chapter, with its paragraph beside the work. */
function Part({ title, body, children, flip = false }: { title: string; body: string; children?: ReactNode; flip?: boolean }) {
  return (
    <div className="mt-20 grid grid-cols-12 items-start gap-x-6 gap-y-8 sm:mt-28 sm:gap-x-8">
      <div className={`col-span-12 lg:col-span-4 ${flip ? "lg:order-2 lg:col-start-9" : ""}`}>
        <h3
          className="font-display text-ink"
          style={{ fontSize: "clamp(24px, 3vw, 36px)", fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.05 }}
        >
          {title}
        </h3>
        <p className="mt-4 max-w-[46ch] text-[16px] leading-[1.6] text-ink/75 sm:text-[17px]">
          <RichText>{body}</RichText>
        </p>
      </div>
      <div className={`col-span-12 lg:col-span-8 ${flip ? "lg:order-1" : ""}`}>{children}</div>
    </div>
  );
}

/** The dark ground the app sits on: night purple with a low sunset glow. */
function Stage({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative isolate overflow-hidden rounded-[24px] sm:rounded-[32px] ${className}`} style={{ background: NIGHT }}>
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(70% 60% at 50% 110%, rgba(214,90,138,0.38) 0%, rgba(120,40,140,0.22) 45%, rgba(13,7,22,0) 75%), radial-gradient(60% 50% at 10% 0%, rgba(46,211,230,0.10) 0%, rgba(13,7,22,0) 70%)",
        }}
      />
      {children}
    </div>
  );
}

type Screen = { src: string; alt: string; title: string; note?: string };

/** One iPhone screenshot in a plain black bezel. Screens are 430 × 932 pt. */
function Phone({ s, items, index, sizes = "(min-width: 1024px) 280px, 45vw" }: { s: Screen; items?: ZoomItem[]; index?: number; sizes?: string }) {
  return (
    <figure className="flex flex-col">
      <div className="relative w-full rounded-[13%/6%] bg-[#050507] p-[3.2%] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.65)] ring-1 ring-white/10">
        <div className="relative w-full overflow-hidden rounded-[10.5%/4.9%]" style={{ aspectRatio: "430 / 932" }}>
          <ZoomImage src={s.src} alt={s.alt} fill sizes={sizes} className="object-cover" zoomItems={items} zoomIndex={index} />
        </div>
      </div>
      <figcaption className="mt-4 flex flex-col gap-0.5 px-1">
        <span className="text-[14px] font-medium tracking-tight text-white">{s.title}</span>
        {s.note && <span className="text-[13px] leading-[1.45] text-white/60">{s.note}</span>}
      </figcaption>
    </figure>
  );
}

/** A row of phones on a Stage, zoomable as one set. */
function PhoneRow({ screens, cols = 4 }: { screens: Screen[]; cols?: 2 | 3 | 4 }) {
  const items: ZoomItem[] = screens.map((s) => ({ src: s.src, alt: s.alt, title: s.title, description: s.note }));
  const grid = { 2: "grid-cols-2", 3: "grid-cols-2 md:grid-cols-3", 4: "grid-cols-2 md:grid-cols-4" }[cols];
  return (
    <Stage className="px-5 pt-8 pb-8 sm:px-10 sm:pt-12 sm:pb-12">
      <ul className={`grid gap-x-5 gap-y-10 sm:gap-x-8 ${grid}`}>
        {screens.map((s, i) => (
          <li key={s.src}>
            <Reveal variant="up" delay={(i % 4) * 90} duration={1000}>
              <Phone s={s} items={items} index={i} />
            </Reveal>
          </li>
        ))}
      </ul>
    </Stage>
  );
}

/** A silent screen recording inside the same bezel. */
function PhoneVideo({ src, poster, alt, title, note }: { src: string; poster: string; alt: string; title: string; note?: string }) {
  return (
    <figure className="flex flex-col">
      <div className="relative w-full rounded-[13%/6%] bg-[#050507] p-[3.2%] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.65)] ring-1 ring-white/10">
        <div className="relative w-full overflow-hidden rounded-[10.5%/4.9%]" style={{ aspectRatio: "430 / 932" }}>
          <LoopVideo src={src} poster={poster} alt={alt} sizes="(min-width: 1024px) 340px, 70vw" />
        </div>
      </div>
      <figcaption className="mt-4 flex flex-col gap-0.5 px-1">
        <span className="text-[14px] font-medium tracking-tight text-white">{title}</span>
        {note && <span className="text-[13px] leading-[1.45] text-white/60">{note}</span>}
      </figcaption>
    </figure>
  );
}

/** Small bulleted facts, the way the docs in the app repo list decisions. */
function Facts({ items, tone = "page" }: { items: [string, string][]; tone?: "page" | "stage" }) {
  const t = tone === "stage";
  return (
    <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
      {items.map(([k, v]) => (
        <div key={k} className={`border-t pt-4 ${t ? "border-white/15" : "border-line"}`}>
          <dt className={`text-[14px] font-medium tracking-tight ${t ? "text-white" : "text-ink"}`}>{k}</dt>
          <dd className={`mt-1.5 text-[15px] leading-[1.55] ${t ? "text-white/65" : "text-ink/70"}`}>
            <RichText>{v}</RichText>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ── Screens ───────────────────────────────────────────────────────── */

const s = (file: string, title: string, alt: string, note?: string): Screen => ({ src: `${IMG}/screens/${file}.jpg`, title, alt, note });

const NAV = [
  s("search-gta6", "Search", "The Drive tab searching for Wynwood Walls, with three results under the search bar", "Real places, with the GTA VI radar waiting underneath."),
  s("plan-full-gta6", "Pick a route", "The route from South Beach to Wynwood across Biscayne Bay, drawn in the GTA VI map style, with the route card below", "14 minutes, 9.7 km — drawn in the game’s colours."),
  s("drive-full-gta6", "Drive", "Turn-by-turn guidance on the MacArthur Causeway in a tilted 3D view, with the speed in a white circle", "The next turn up top, the speedometer bottom left."),
  s("drive-radar-gta5", "Or just the radar", "The GTA V style rectangular radar over the causeway with the route in purple and three coloured bars underneath", "GTA V’s rectangle, with its three bars."),
];

const SPEED = [
  s("drive-radar-vc", "Vice City", "The Vice City radar mid-drive, with the speedometer reading 55 km/h and one wanted star", "55 km/h, one star — for the distance."),
  s("drive-radar-sa", "San Andreas", "The San Andreas radar mid-drive, with a red route, the speedometer and one wanted star", "Same moment, San Andreas’ colours."),
];

const VIEWS = [
  s("view-radar-gta6", "Radar", "The map as a small rounded radar in the middle of the screen", "The game’s minimap, alone."),
  s("view-full-gta6", "Full map", "The map filling the whole screen, tilted, with buildings in 3D", "The whole screen, tilted when moving."),
  s("view-apple-gta6", "Driving", "A steeply tilted driving view with the car in the lower part of the screen and the city ahead", "Apple Maps’ driving camera, in the game’s colours."),
  s("view-hybrid-gta6", "Corner", "A small radar in the lower left corner, like the minimap in the game", "Where the minimap sits in the game."),
];

const RADIO = [
  s("radio-vc", "Vice City", "Cover Flow of Vice City stations with Flash FM in the centre and the station details below", "Flash FM, centre stage."),
  s("radio-sa", "San Andreas", "Cover Flow of San Andreas stations with Radio Los Santos in the centre", "The accent follows the game."),
  s("radio-gta6", "GTA VI", "Cover Flow of GTA VI stations with CircoLoco Records Radio in the centre", "Twenty-four stations, still being filled in."),
  s("radio-tracks-vc", "Every song", "The Flash FM song list, with notes on which versions of the game each song is in", "Which edition a song was cut from, and why."),
];

const FUN = [
  s("mission-vc", "Mission passed", "A Mission Passed card with Respect +19 and the trip’s distance, time, speeds and arrival time", "Every trip ends like a mission."),
  s("cheat-rain-gta4", "Cheat codes", "The GTA IV radar during a drive with rain falling over the screen and six wanted stars", "MAKEITRAIN and BRINGITON, typed into the search bar."),
  s("quiz", "Soundtrack quiz", "A quiz question asking which game Shook Ones Pt. II by Mobb Deep is from, answered correctly", "Ten songs: which game is it from?"),
  s("you-awards-vc", "Awards", "The You tab with distance driven, today’s challenge and the awards list with First ride unlocked", "Twenty-one awards and a daily challenge."),
];

/* ── The page ──────────────────────────────────────────────────────── */

export function GtcCaseStudy() {
  return (
    <article className="relative pb-24 sm:pb-32">
      {/* ── Banner: the app icon's synthwave sunset ─────────────────── */}
      <header className="relative mx-auto max-w-[1440px] px-3 pt-3 sm:px-6 sm:pt-6">
        <div className="relative isolate overflow-hidden rounded-[28px] text-white sm:rounded-[36px]" style={{ background: NIGHT }}>
          <div
            aria-hidden
            className="absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(80% 70% at 78% 105%, #a0386f 0%, #5a1d63 38%, #24103a 66%, #0d0716 100%)",
            }}
          />
          {/* the sun, sliced like the icon's */}
          <div
            aria-hidden
            className="pointer-events-none absolute -z-10 aspect-square w-[78%] max-w-[880px] rounded-full opacity-70 sm:w-[60%] lg:right-[3%] lg:bottom-[-34%] lg:w-[54%]"
            style={{
              right: "-14%",
              bottom: "-18%",
              background: "linear-gradient(180deg, #d0577f 0%, #9a3a86 55%, #5b2370 100%)",
              WebkitMaskImage:
                "linear-gradient(180deg, #000 0 52%, transparent 52% 55%, #000 55% 62%, transparent 62% 65.5%, #000 65.5% 71%, transparent 71% 75%, #000 75% 79%, transparent 79% 84%, #000 84% 87%, transparent 87%)",
              maskImage:
                "linear-gradient(180deg, #000 0 52%, transparent 52% 55%, #000 55% 62%, transparent 62% 65.5%, #000 65.5% 71%, transparent 71% 75%, #000 75% 79%, transparent 79% 84%, #000 84% 87%, transparent 87%)",
            }}
          />

          <div className="relative grid grid-cols-12 gap-x-6 px-6 pt-6 pb-8 sm:px-10 sm:pt-9 lg:min-h-[min(880px,calc(100vh-100px))] lg:px-14 lg:pt-12 lg:pb-12">
            <div className="col-span-12 flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] py-1.5 pr-3.5 pl-1.5 text-[13px] font-medium tracking-tight ring-1 ring-white/15">
                <Image src={`${IMG}/icon.png`} alt="" width={22} height={22} className="rounded-[6px]" />
                iPhone · CarPlay · Windows preview
              </span>
              <span className="text-[13px] tracking-tight text-white/60">(05) · App design · 2026</span>
            </div>

            <div className="col-span-12 mt-12 flex flex-col lg:col-span-6 lg:mt-0 lg:justify-end">
              <Reveal variant="scale" duration={1200}>
                <Image
                  src={`${IMG}/icon.png`}
                  alt="The Grand Theft CarPlay app icon: a GTA-style radar with a pink route over a synthwave sunset"
                  width={132}
                  height={132}
                  priority
                  className="h-[96px] w-[96px] rounded-[22%] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)] ring-1 ring-white/15 sm:h-[124px] sm:w-[124px]"
                />
              </Reveal>
              <Reveal variant="blur" delay={120} duration={1300}>
                <h1
                  className="mt-8 font-display text-white"
                  style={{ fontSize: "clamp(52px, 8.4vw, 132px)", fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 0.88 }}
                >
                  Grand Theft CarPlay
                </h1>
              </Reveal>
              <Reveal variant="up" delay={260} duration={1100}>
                <p className="mt-6 max-w-[33em] text-[17px] leading-[1.5] text-white/80 sm:mt-8 sm:text-[19px]">
                  <RichText>
                    {
                      "Real turn-by-turn navigation, drawn like the minimap from every *Grand Theft Auto* game — and every station from all nine soundtracks, in a Cover Flow. A fan-made app for *iPhone* and *CarPlay*."
                    }
                  </RichText>
                </p>
              </Reveal>
            </div>

            {/* three screens, fanned */}
            <div className="relative col-span-12 mt-12 h-[420px] sm:h-[560px] lg:col-span-6 lg:mt-6 lg:h-auto lg:min-h-[640px]">
              {[
                { f: "drive-radar-vc", rot: -9, x: "4%", y: "12%", z: 1, alt: "The Vice City radar on the MacArthur Causeway" },
                { f: "radio-gta6", rot: 7, x: "56%", y: "10%", z: 1, alt: "GTA VI stations in Cover Flow" },
                { f: "drive-full-gta6", rot: 0, x: "29%", y: "0%", z: 2, alt: "Driving across Biscayne Bay in the GTA VI map style" },
              ].map((p, i) => (
                <Reveal
                  key={p.f}
                  variant="up"
                  delay={300 + i * 140}
                  duration={1300}
                  className="absolute w-[40%] max-w-[300px]"
                  style={{ left: p.x, top: p.y, zIndex: p.z }}
                >
                  <div style={{ transform: `rotate(${p.rot}deg)` }}>
                    <div className="relative w-full rounded-[13%/6%] bg-[#050507] p-[3.2%] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/15">
                      <div className="relative w-full overflow-hidden rounded-[10.5%/4.9%]" style={{ aspectRatio: "430 / 932" }}>
                        <Image src={`${IMG}/screens/${p.f}.jpg`} alt={p.alt} fill priority={i === 2} sizes="300px" className="object-cover" />
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <dl className="relative col-span-12 mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-6 sm:grid-cols-4 lg:mt-12">
              {STATS.map(([n, label]) => (
                <div key={label} className="flex flex-col-reverse gap-1">
                  <dt className="text-[13px] leading-[1.35] text-white/60">{label}</dt>
                  <dd className="font-display text-[34px] leading-none font-semibold tracking-[-0.04em] tabular-nums sm:text-[44px]">{n}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </header>

      {/* ── Meta + overview ───────────────────────────────────────────── */}
      <section className="relative mx-auto mt-16 max-w-[1440px] px-5 sm:mt-24 sm:px-8">
        <Reveal variant="up" duration={1000}>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
            {[
              ["Year", "2026 · nine days, Nov 26 – Dec 4"],
              ["Role", "Product design · Direction"],
              ["Built with", "*SwiftUI*, *MapLibre*, JavaScript · *Claude Code*"],
              ["Platforms", "iPhone, CarPlay, Windows (browser)"],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1">
                <dt className="text-[11px] tracking-[0.18em] text-ink/55 uppercase">{k}</dt>
                <dd className="text-[14px] tracking-tight text-ink sm:text-[15px]">
                  <RichText>{v}</RichText>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <Reveal variant="up" delay={120} duration={1100}>
          <p className="mt-16 max-w-[1080px] text-[21px] leading-[1.4] tracking-[-0.01em] text-ink sm:mt-24 sm:text-[28px] sm:leading-[1.35]">
            <RichText>
              {
                "Every GTA game teaches you its city through one small thing in the corner of the screen: the *radar*. I wanted that on my real drives — not a GTA skin slapped on Google Maps, but each game’s minimap, measured and rebuilt, guiding me down actual streets. And while I’m driving, the radio from the game. This is that app: two iPhone apps and a Windows preview from one codebase, designed by me and built with *Claude Code* as my programming partner."
              }
            </RichText>
          </p>
        </Reveal>
      </section>

      {/* ── 01 Nine radars ────────────────────────────────────────────── */}
      <Chapter
        n={1}
        id="nine-radars"
        title="Nine games, nine radars"
        lede="I took screenshots in each game and measured the minimap: its shape, the road and water colours, the ring, the arrow, where the N sits. Each one became a map style. Same Miami street, same moment — nine different decades."
      >
        <Stage className="p-4 sm:p-8 lg:p-10">
          <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-12">
            {GAMES.map((g, i) => (
              <li key={g.id}>
                <Reveal variant="up" delay={(i % 3) * 90} duration={1000}>
                  <figure>
                    <div className="relative w-full" style={{ aspectRatio: "1 / 1" }}>
                      <ZoomImage
                        src={`${IMG}/radars/${g.id}.png`}
                        alt={`The ${g.game} radar style (${g.theme}) over the MacArthur Causeway, mid-route`}
                        fill
                        sizes="(min-width: 1024px) 420px, 45vw"
                        className="object-contain"
                        zoomItems={GAMES.map((x) => ({
                          src: `${IMG}/radars/${x.id}.png`,
                          alt: `The ${x.game} radar style`,
                          title: x.theme,
                          project: x.game,
                          description: `${x.shape} · ${x.look} · ${x.stations} stations`,
                        }))}
                        zoomIndex={i}
                      />
                    </div>
                    <figcaption className="mt-2 flex items-center gap-2.5 px-1 sm:px-3">
                      <span
                        aria-hidden
                        className="h-3.5 w-3.5 shrink-0 rounded-full"
                        style={{ background: `linear-gradient(135deg, ${g.a} 50%, ${g.b} 50%)` }}
                      />
                      <span className="flex flex-col">
                        <span className="text-[14px] font-medium tracking-tight text-white">{g.theme}</span>
                        <span className="text-[12.5px] text-white/55">
                          {g.game} · {g.shape}
                        </span>
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              </li>
            ))}
          </ul>
        </Stage>
        <div className="mt-10 grid grid-cols-12 gap-x-8">
          <p className="col-span-12 max-w-[64ch] text-[16px] leading-[1.6] text-ink/70 sm:text-[17px] lg:col-span-8">
            <RichText>
              {
                "The details carry the most: GTA IV’s ring is a health meter (here, your phone’s battery) on one side and armour (how far along the trip you are) on the other. GTA V’s three bars are battery, trip and *song progress*. The 3D-era games mark the destination with a square, the HD games with a circle, and GTA V and VI lie flat when you stop and tilt once you drive."
              }
            </RichText>
          </p>
        </div>
      </Chapter>

      {/* ── 02 Navigation ─────────────────────────────────────────────── */}
      <Chapter
        n={2}
        id="navigation"
        title="Real roads, game rules"
        lede="Underneath the costume it’s a real navigation app. Search, pick a route, drive. Routes come from *Apple Maps* on the iPhone; the game only decides how they look."
      >
        <PhoneRow screens={NAV} />

        <Part
          title="It drives like the game"
          body="The camera zooms out as you speed up, like the games do — close in when you’re stopped, wide on the highway. Turns get spoken at about *500 m* and again at *120 m*. Drift more than *45 m* off the route and it quietly reroutes. Tap the radar to zoom out for a few seconds, the way GTA IV and Online let you."
        >
          <Stage className="flex flex-col items-center gap-10 px-6 py-10 sm:flex-row sm:items-end sm:justify-center sm:gap-14 sm:py-14">
            <div className="w-[62%] max-w-[300px] sm:w-[42%]">
              <PhoneVideo
                src="/videos/gtc/drive-gta5.mp4"
                poster={`${IMG}/video/drive-gta5.jpg`}
                alt="A screen recording: the GTA V radar following the car across the MacArthur Causeway towards downtown Miami"
                title="GTA V, on the causeway"
                note="A simulated drive at four times real speed."
              />
            </div>
            <div className="w-[62%] max-w-[300px] sm:w-[42%]">
              <PhoneVideo
                src="/videos/gtc/drive-gta6.mp4"
                poster={`${IMG}/video/drive-gta6.jpg`}
                alt="A screen recording: the GTA VI style driving view, tilted, with downtown Miami’s buildings rising ahead"
                title="GTA VI, Driving view"
                note="Leonida is Florida, so Miami felt right."
              />
            </div>
          </Stage>
        </Part>

        <Part
          flip
          title="A speedometer, and no speed points"
          body="There’s a Waze-style speedometer and an optional speed alert that turns it red. The wanted stars are a joke on GTA — you earn them for *distance, time and new places*, never for speed. I didn’t want an app that rewards driving like you’re in the game."
        >
          <Stage className="px-5 pt-8 pb-8 sm:px-10 sm:pt-12 sm:pb-12">
            <ul className="mx-auto grid max-w-[640px] grid-cols-2 gap-x-5 sm:gap-x-8">
              {SPEED.map((x, i) => (
                <li key={x.src}>
                  <Phone s={x} items={SPEED.map((y) => ({ src: y.src, alt: y.alt, title: y.title, description: y.note }))} index={i} />
                </li>
              ))}
            </ul>
          </Stage>
        </Part>
      </Chapter>

      {/* ── 03 Four views ─────────────────────────────────────────────── */}
      <Chapter
        n={3}
        id="views"
        title="Four ways to see it"
        lede="One map button, four views. The car is frozen at the same spot on the causeway in all four, so you can compare."
      >
        <PhoneRow screens={VIEWS} />
      </Chapter>

      {/* ── 04 Blips ──────────────────────────────────────────────────── */}
      <Chapter
        n={4}
        id="blips"
        title="Ninety-two blips"
        lede="Shops, food, fuel, airports, marinas, parks — ninety-two kinds of place, matched to real map data and drawn in each era’s look. Parking only shows up when you’re close, like the games."
      >
        <Stage className="p-4 sm:p-8">
          <div className="relative w-full" style={{ aspectRatio: "2400 / 1240" }}>
            <ZoomImage
              src={`${IMG}/blips.png`}
              alt="A sheet of map blips — hospital, police, fuel, airport, burger, coffee, cinema, music and more — drawn four ways: full colour, white with a black outline, coloured badges and pastel tiles"
              fill
              sizes="(min-width: 1024px) 1300px, 100vw"
              className="object-contain"
            />
          </div>
        </Stage>
        <div className="mt-10">
          <Facts
            items={[
              ["Full colour", "GTA III, Vice City, San Andreas and the Stories games: a coloured icon with a thick black outline."],
              ["White, outlined", "GTA IV and GTA V: white icons with a black edge."],
              ["Badges", "Chinatown Wars: a white icon on a coloured square."],
              ["Pastel tiles", "GTA VI: a black icon on a soft tile with a dark border."],
            ]}
          />
          <p className="mt-8 text-[13px] leading-[1.5] text-ink/55">
            Glyphs from Material Design Icons by Pictogrammers (Apache 2.0), plus original drawings.
          </p>
        </div>
      </Chapter>

      {/* ── 05 Radio ──────────────────────────────────────────────────── */}
      <Chapter
        n={5}
        id="radio"
        title="Every station, in Cover Flow"
        lede="All nine soundtracks — 133 stations and 2,628 songs — compiled from public sources and cited, down to which songs were cut from which edition. Flip through them like an old iPod."
      >
        <PhoneRow screens={RADIO} />

        <Part
          title="Played through Spotify"
          body="Spotify doesn’t let apps stream music themselves any more, so the app finds each song on your Spotify and plays the station *in its original order*. Matching scores the title and artist and pushes away live versions, remixes, covers and re-recordings — unless the game used that version. Songs that were made for the game are marked *Game only* and never searched."
        >
          <Stage className="flex flex-col items-center gap-10 px-6 py-10 sm:flex-row sm:items-end sm:justify-center sm:gap-14 sm:py-14">
            <div className="w-[62%] max-w-[300px] sm:w-[42%]">
              <PhoneVideo
                src="/videos/gtc/radio-vc.mp4"
                poster={`${IMG}/video/radio-vc.jpg`}
                alt="A screen recording: flipping through Vice City’s stations in Cover Flow, the cards turning in 3D"
                title="Flipping through Vice City"
                note="Station art is generated from each game’s colours."
              />
            </div>
            <div className="w-[62%] max-w-[300px] sm:w-[42%]">
              <Phone
                s={s("radio-nowplaying-vc", "Now Playing", "The Now Playing screen for Out of Touch by Hall & Oates on Flash FM, with links to Spotify, Apple Music and YouTube", "Sleep timer, station scan, and links out.")}
              />
            </div>
          </Stage>
        </Part>
      </Chapter>

      {/* ── 06 CarPlay ────────────────────────────────────────────────── */}
      <Chapter
        n={6}
        id="carplay"
        title="On the car’s screen"
        lede="CarPlay is strict. Apps are built from Apple’s templates, and only navigation apps get to draw anything of their own — and only the map. That rule decided the whole shape of the project."
      >
        <Stage className="p-4 sm:p-10">
          <div className="relative mx-auto w-full max-w-[1000px] overflow-hidden rounded-[18px] ring-1 ring-white/10">
            <div className="relative w-full" style={{ aspectRatio: "1600 / 960" }}>
              <ZoomImage
                src={`${IMG}/carplay-gta6.jpg`}
                alt="The CarPlay preview: a wide car screen with the GTA VI radar, the next turn card on the left and zoom buttons on the right"
                fill
                sizes="(min-width: 1024px) 1100px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
          <p className="mx-auto mt-4 max-w-[1000px] text-[13px] text-white/55">
            The CarPlay layout, mocked up in the Windows preview: the themed map with Apple’s turn card on top.
          </p>
        </Stage>
        <div className="mt-14 grid grid-cols-12 gap-x-8 gap-y-10">
          <p className="col-span-12 text-[17px] leading-[1.6] text-ink/80 sm:text-[18px] lg:col-span-5">
            <RichText>
              {
                "Every CarPlay app needs one permission from Apple — navigation *or* audio — and you can’t have both. One app with a GTA map *and* a GTA radio on the car screen isn’t allowed. So it’s two apps from one codebase, and both are full apps on the phone."
              }
            </RichText>
          </p>
          <div className="col-span-12 grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {[
              ["GTC Drive", "Navigation", "The themed map on the car screen, Apple’s guidance cards, search, saved places and a button for the next station."],
              ["GTC Radio", "Audio", "Games, then stations as artwork rows, favourites, recents and Now Playing — in Apple’s own layout."],
            ].map(([name, kind, body]) => (
              <div key={name} className="rounded-[20px] border border-line p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-[26px] font-semibold tracking-[-0.03em] text-ink">{name}</span>
                  <span className="rounded-full border border-line px-2.5 py-1 text-[11px] tracking-[0.14em] text-ink/60 uppercase">{kind}</span>
                </div>
                <p className="mt-3 text-[15px] leading-[1.55] text-ink/70">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </Chapter>

      {/* ── 07 Fun ────────────────────────────────────────────────────── */}
      <Chapter
        n={7}
        id="mission-passed"
        title="Mission passed"
        lede="The extras are where it stops being a map app. Arrive anywhere and you get the *Mission Passed* screen, with Respect for the trip. The classic cheat codes work in the search bar — they change the look, never the directions."
      >
        <PhoneRow screens={FUN} />
        <div className="mt-10">
          <Facts
            items={[
              ["Cheat codes", "HESOYAM fills the meters, BRINGITON gives six stars, MAKEITRAIN makes it rain on the map. Eight in all, all cosmetic."],
              ["Awards and challenges", "Twenty-one awards and a new challenge every day — none of them for speed."],
              ["Surprise me", "A random game, map style, station and voice in one tap."],
              ["Four GPS voices", "Classic, Minimal, Retro arcade, or silent."],
            ]}
          />
        </div>
      </Chapter>

      {/* ── 08 Playing fair ───────────────────────────────────────────── */}
      <Chapter
        n={8}
        id="playing-fair"
        title="Playing fair"
        lede="Before writing anything, I checked what Apple, Spotify and the law actually allow. A lot of the design comes from those answers."
      >
        <Facts
          items={[
            ["No game files in the app", "No logos, textures, DJ audio or music are copied. Station art is generated from colour and type; the radars are measured approximations, not ripped assets."],
            ["Music stays on Spotify", "Nothing is downloaded or cached — the app keeps only which Spotify song matches which track."],
            ["Names as facts", "Games, stations and songs are named to describe the content. The app’s own names are GTC Drive and GTC Radio, and it isn’t affiliated with Rockstar Games."],
            ["Real map data", "Streets from OpenStreetMap, drawn with the open-source MapLibre; places and routes from Apple Maps on the iPhone."],
            ["Private by default", "Stats, favourites and mixes stay on the device. The weather pill sends a rounded location, about a kilometre wide."],
            ["Accessible", "Reduce Motion flattens Cover Flow and removes the tuning static; High Contrast swaps the glass for solid black."],
          ]}
        />
      </Chapter>

      {/* ── 09 Under the hood ─────────────────────────────────────────── */}
      <Chapter
        n={9}
        id="under-the-hood"
        title="Under the hood"
        lede="I don’t have a Mac. So the app has a *Windows preview* that runs the same themes, catalogue and rules in a browser, and the iPhone app is built in the cloud on GitHub’s Macs."
      >
        <Stage className="p-6 sm:p-10">
          <div className="grid grid-cols-12 gap-x-8 gap-y-10">
            <div className="col-span-12 lg:col-span-5">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-8">
                {[
                  ["15", "commits in nine days"],
                  ["6,400", "lines of Swift"],
                  ["70", "tests, in JavaScript and Swift"],
                  ["2", "iPhone apps, one codebase"],
                ].map(([n, label]) => (
                  <div key={label} className="flex flex-col-reverse gap-1 border-t border-white/15 pt-4">
                    <dt className="text-[13px] leading-[1.35] text-white/60">{label}</dt>
                    <dd className="font-display text-[40px] leading-none font-semibold tracking-[-0.04em] text-white tabular-nums">{n}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="col-span-12 lg:col-span-7">
              <Facts
                tone="stage"
                items={[
                  ["One set of rules, twice", "Route matching, the station queue, the wanted level, awards and the quiz are written once in JavaScript and once in Swift — and tested with *the same cases* on both sides."],
                  ["Data, not code", "Each game is one JSON file of stations and songs, each map style is generated from a list of colours. A new game is new data."],
                  ["A free iPhone build", "GitHub Actions checks the catalogue, runs the tests and builds an unsigned iPhone app I can sign with a free Apple ID."],
                  ["Claude Code as the programmer", "I directed it: what to build, how it should look and feel, what was wrong. Claude Code wrote and tested the code, commit by commit."],
                ]}
              />
            </div>
          </div>
        </Stage>
        <Reveal variant="up" duration={1100}>
          <figure className="mt-10">
            <div className="media-elevated relative w-full overflow-hidden rounded-[20px] bg-[#0e0f12]" style={{ aspectRatio: "1400 / 875" }}>
              <ZoomImage
                src={`${IMG}/desktop-plan-gta6.jpg`}
                alt="The Windows preview at desktop size: the whole route from South Beach to Wynwood across Biscayne Bay in the GTA VI style, with the route card bottom left"
                fill
                sizes="(min-width: 1440px) 1380px, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-[13px] text-ink/55">
              The Windows preview at desktop size — the whole trip from South Beach to Wynwood, in GTA VI’s colours.
            </figcaption>
          </figure>
        </Reveal>
        <div className="mt-12 grid grid-cols-12 gap-x-8">
          <div className="col-span-12 lg:col-span-8">
            <h3 className="font-display text-[26px] font-semibold tracking-[-0.03em] text-ink sm:text-[32px]">Where it stands</h3>
            <p className="mt-4 text-[16px] leading-[1.6] text-ink/75 sm:text-[17px]">
              <RichText>
                {
                  "The Windows preview works end to end — maps, routing, the drive simulator, the radio and the extras. The iPhone app builds in the cloud. Still to do: the CarPlay screens have only run in the preview so far, not in a car; playback needs Spotify Premium, and a public release would need Apple’s CarPlay permission and Spotify’s approval. Until then it’s a personal project — the app on my phone, for my drives."
                }
              </RichText>
            </p>
          </div>
        </div>
      </Chapter>

      {/* ── Credits ───────────────────────────────────────────────────── */}
      <section className="relative mx-auto mt-28 max-w-[1440px] px-5 sm:mt-40 sm:px-8">
        <p className="max-w-[90ch] border-t border-line pt-6 text-[13px] leading-[1.6] text-ink/50">
          A fan project. Not affiliated with or endorsed by Rockstar Games or Take-Two Interactive; Grand Theft Auto and the
          game and station names belong to them. Screenshots are the app’s Windows preview. Map data © OpenStreetMap
          contributors, tiles by OpenFreeMap, routes by OSRM, search by Nominatim, weather by Open-Meteo.
        </p>
      </section>

      {/* ── Next case study ───────────────────────────────────────────── */}
      <section className="relative mx-auto mt-16 max-w-[1280px] px-5 sm:mt-24 sm:px-8">
        <Reveal variant="up" duration={1100}>
          <Link href="/case-study/recent-works" className="group block border-t border-ink/15 pt-8 sm:pt-12">
            <div className="flex items-baseline justify-between gap-6 sm:gap-8">
              <span className="text-[11px] tracking-[0.18em] text-ink/55 uppercase">Next Project</span>
              <span className="text-[12px] tracking-[0.18em] text-ink/55 uppercase transition-transform duration-500 group-hover:translate-x-2">
                →
              </span>
            </div>
            <h3
              className="mt-4 font-display text-ink transition-transform duration-700 group-hover:-translate-y-1"
              style={{ fontSize: "clamp(32px, 8vw, 88px)", fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1 }}
            >
              Recent Works
            </h3>
          </Link>
        </Reveal>
      </section>
    </article>
  );
}
