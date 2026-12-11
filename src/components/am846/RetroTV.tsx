"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";

/* ─────────────────────────────────────────────────────────────────────
   The 8:46 AM television (Dec 2026). Drawn to match the set on the film's
   own poster: a dark wood cabinet, a black bezel round a curved tube, and
   a column of chrome channel dials and a speaker grille on the right.

   At rest it shows the film's clock title card through scanlines and
   glass. Play dims the page, lifts the set into the middle of the screen,
   turns the knob to channel 2 and "warms up" the tube (the white line
   that opens into a picture), then plays the film from YouTube. The power
   button, the Lights up button, Esc or a click outside turn it off again.

   The old set (FilmPlayer.tsx) is still used by /case-study/846-am/classic.
   ───────────────────────────────────────────────────────────────────── */

const VW = 1000;
const VH = 660;
/** The tube, in viewBox units. 16:9 video sits inside it, letterboxed. */
const GLASS = { x: 82, y: 80, w: 644, h: 460 };
const KNOB_CX = 858;
const CH_KNOB = { cy: 198, r: 46, ring: 64 };
const FINE_KNOB = { cy: 372, r: 36, ring: 46 };
const POWER = { cx: 812, cy: 566 };
/* Channel dial: 2–13 over 300°. Channel 2 sits at the start of the sweep. */
const CHANNELS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const SWEEP_FROM = -150;
const SWEEP = 300;
const angleFor = (i: number) => SWEEP_FROM + (SWEEP / (CHANNELS.length - 1)) * i;
const pct = (v: number, of: number) => `${(v / of) * 100}%`;
/** Round drawn coordinates so the server and browser print the same numbers. */
const r2 = (n: number) => Math.round(n * 100) / 100;

type Phase = "off" | "warming" | "on" | "cooling";

export function RetroTV({
  videoId,
  poster,
  title,
  runtime = "7 min",
}: {
  videoId: string;
  poster: string;
  title: string;
  runtime?: string;
}) {
  const [phase, setPhase] = useState<Phase>("off");
  const live = phase !== "off";

  const turnOn = useCallback(() => setPhase("warming"), []);
  const turnOff = useCallback(() => setPhase((p) => (p === "off" ? p : "cooling")), []);

  // Warm-up and cool-down are short CSS animations; these move the phase on.
  useEffect(() => {
    if (phase === "warming") {
      const t = window.setTimeout(() => setPhase("on"), 900);
      return () => window.clearTimeout(t);
    }
    if (phase === "cooling") {
      const t = window.setTimeout(() => setPhase("off"), 520);
      return () => window.clearTimeout(t);
    }
  }, [phase]);

  useEffect(() => {
    if (!live) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && turnOff();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [live, turnOff]);

  const set = (inTheater: boolean) => (
    <TVSet
      inTheater={inTheater}
      phase={inTheater ? phase : "off"}
      videoId={videoId}
      poster={poster}
      title={title}
      runtime={runtime}
      onPlay={turnOn}
      onPower={inTheater ? turnOff : turnOn}
    />
  );

  return (
    <>
      {/* In-flow set: hidden while the theater is up, but keeps its space. */}
      <div style={live ? { visibility: "hidden" } : undefined} aria-hidden={live}>
        {set(false)}
      </div>

      {live &&
        createPortal(
          <div className="fixed inset-0 z-[9994] flex items-center justify-center px-3 sm:px-8" role="dialog" aria-label={title}>
            <div
              aria-hidden
              onClick={turnOff}
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(120% 90% at 50% 55%, rgba(10,8,6,0.82) 0%, rgba(6,5,4,0.94) 55%, rgba(3,3,3,0.985) 100%)",
                animation: phase === "cooling" ? "tv-lights-up .5s ease both" : "lights-down .7s ease both",
              }}
            />
            <button
              type="button"
              onClick={turnOff}
              className="absolute top-4 right-4 z-10 inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-[13px] font-medium tracking-tight text-white/80 ring-1 ring-white/15 transition-colors hover:bg-white/[0.14] hover:text-white sm:top-6 sm:right-6"
            >
              Lights up <span aria-hidden>✕</span>
            </button>
            <div
              className="relative"
              style={{
                width: `min(1400px, 96vw, calc(84vh * ${VW} / ${VH}))`,
                animation: phase === "cooling" ? "tv-theater-out .5s ease both" : "theater-in .6s cubic-bezier(.2,.7,.1,1) both",
              }}
            >
              {set(true)}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

function TVSet({
  inTheater,
  phase,
  videoId,
  poster,
  title,
  runtime,
  onPlay,
  onPower,
}: {
  inTheater: boolean;
  phase: Phase;
  videoId: string;
  poster: string;
  title: string;
  runtime: string;
  onPlay: () => void;
  onPower: () => void;
}) {
  const on = phase === "warming" || phase === "on";
  const showVideo = phase === "warming" || phase === "on";
  const knobAngle = on ? angleFor(0) : angleFor(4);

  return (
    <div className="group/tv relative w-full select-none" style={{ aspectRatio: `${VW} / ${VH}` }}>
      <Cabinet knobAngle={knobAngle} lit={on} />

      {/* ── The tube ─────────────────────────────────────────────── */}
      <div
        className="absolute overflow-hidden bg-black"
        style={{
          left: pct(GLASS.x, VW),
          top: pct(GLASS.y, VH),
          width: pct(GLASS.w, VW),
          height: pct(GLASS.h, VH),
          borderRadius: "10% / 13.5%",
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.05)",
        }}
      >
        {showVideo ? (
          <>
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2" style={{ aspectRatio: "16 / 9" }}>
              <iframe
                className="absolute inset-0 h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            {phase === "warming" && (
              <span aria-hidden className="tv-warmup pointer-events-none absolute inset-0 bg-[#f4f1ea]" />
            )}
          </>
        ) : phase === "cooling" ? (
          <span aria-hidden className="tv-cooldown pointer-events-none absolute inset-0 bg-[#f4f1ea]" />
        ) : (
          <button
            type="button"
            onClick={onPlay}
            aria-label={`Play ${title}`}
            className="group/play absolute inset-0 h-full w-full cursor-pointer text-white"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={poster}
              alt=""
              draggable={false}
              className="tv-flicker absolute inset-0 h-full w-full object-cover transition-[filter,transform] duration-700 group-hover/play:scale-[1.015]"
              style={{ filter: "contrast(1.12) saturate(0.85) brightness(0.82)" }}
            />
            {/* phosphor bloom on the red numbers */}
            <span aria-hidden className="pointer-events-none absolute inset-0 mix-blend-screen" style={{ background: "radial-gradient(40% 30% at 50% 46%, rgba(255,60,40,0.16), transparent 70%)" }} />
            {/* on-screen display */}
            <span
              aria-hidden
              className="absolute top-[9%] left-[8%] font-mono text-[clamp(9px,1.5vw,17px)] font-bold tracking-[0.08em] text-[#8dff9c]"
              style={{ textShadow: "0 0 6px rgba(120,255,140,0.75)" }}
            >
              CH 02
            </span>
            <span className="absolute inset-x-0 bottom-[10%] flex flex-col items-center gap-[0.9em]">
              <span className="flex h-[clamp(44px,7vw,76px)] w-[clamp(44px,7vw,76px)] items-center justify-center rounded-full bg-black/45 ring-1 ring-white/40 backdrop-blur-[3px] transition-all duration-500 group-hover/play:scale-110 group-hover/play:bg-black/60 group-hover/play:ring-white/70">
                <svg viewBox="0 0 24 24" className="ml-[8%] h-[38%] w-[38%]" aria-hidden>
                  <path d="M6 3.8v16.4c0 .8.9 1.3 1.6.9l13-8.2c.6-.4.6-1.3 0-1.7l-13-8.2C6.9 2.5 6 3 6 3.8Z" fill="currentColor" />
                </svg>
              </span>
              <span className="text-[clamp(9px,1.05vw,12px)] font-medium tracking-[0.22em] text-white/85 uppercase" style={{ textShadow: "0 1px 8px rgba(0,0,0,0.9)" }}>
                Play the film · {runtime}
              </span>
            </span>
          </button>
        )}

        {/* Glass: scanlines, shadow mask, vignette and the window's reflection.
            pointer-events-none so the player underneath stays clickable. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to bottom, rgba(0,0,0,0.2) 0 1px, transparent 1px 3px), repeating-linear-gradient(to right, rgba(255,0,0,0.018) 0 1px, rgba(0,255,0,0.012) 1px 2px, rgba(0,0,255,0.018) 2px 3px)",
            opacity: phase === "on" ? 0.45 : 1,
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: "radial-gradient(115% 120% at 50% 50%, transparent 52%, rgba(0,0,0,0.55) 82%, rgba(0,0,0,0.9) 100%)",
            borderRadius: "inherit",
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(70% 45% at 28% 12%, rgba(255,255,255,0.13), rgba(255,255,255,0.03) 60%, transparent 75%), linear-gradient(160deg, transparent 58%, rgba(255,255,255,0.035) 66%, transparent 74%)",
            borderRadius: "inherit",
          }}
        />
      </div>

      {/* Power button: a real button over the drawn one. */}
      <button
        type="button"
        onClick={onPower}
        aria-label={inTheater ? "Turn the TV off" : `Turn the TV on and play ${title}`}
        className="absolute rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        style={{
          left: pct(POWER.cx - 22, VW),
          top: pct(POWER.cy - 22, VH),
          width: pct(44, VW),
          height: pct(44, VH),
        }}
      />
    </div>
  );
}

/* ── The cabinet, as one SVG ─────────────────────────────────────── */

function Cabinet({ knobAngle, lit }: { knobAngle: number; lit: boolean }) {
  const g = GLASS;
  // Two sets can be on the page at once (in the page, and in the theater),
  // so every gradient and filter id is unique to its set.
  const uid = useId().replace(/:/g, "");
  const id = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id={id("tv-wood")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a271a" />
          <stop offset="0.5" stopColor="#2a1c12" />
          <stop offset="1" stopColor="#1a110b" />
        </linearGradient>
        <filter id={id("tv-grain")} x="0" y="0" width="100%" height="100%">
          {/* long, stretched noise = wood grain */}
          <feTurbulence type="fractalNoise" baseFrequency="0.0022 0.045" numOctaves="4" seed="8" result="n" />
          <feColorMatrix
            in="n"
            type="matrix"
            values="0 0 0 0 0.5  0 0 0 0 0.32  0 0 0 0 0.2  0 0 0 1.8 -0.75"
          />
        </filter>
        <linearGradient id={id("tv-face")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d1c1b" />
          <stop offset="1" stopColor="#0f0e0d" />
        </linearGradient>
        <linearGradient id={id("tv-bezel")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0b0b" />
          <stop offset="1" stopColor="#161514" />
        </linearGradient>
        <linearGradient id={id("tv-chamfer")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a8780" />
          <stop offset="0.45" stopColor="#3a3936" />
          <stop offset="1" stopColor="#b4b0a6" />
        </linearGradient>
        <radialGradient id={id("tv-knob")} cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#f2f0ea" />
          <stop offset="0.35" stopColor="#b9b6ae" />
          <stop offset="0.75" stopColor="#5d5b56" />
          <stop offset="1" stopColor="#2c2b29" />
        </radialGradient>
        <radialGradient id={id("tv-cap")} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#3b3a38" />
          <stop offset="1" stopColor="#121212" />
        </radialGradient>
        <linearGradient id={id("tv-plate")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9d6ce" />
          <stop offset="0.5" stopColor="#8d8a83" />
          <stop offset="1" stopColor="#c9c5bc" />
        </linearGradient>
        <linearGradient id={id("tv-shade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgba(255,235,210,0.10)" />
          <stop offset="0.08" stopColor="rgba(255,235,210,0)" />
          <stop offset="0.85" stopColor="rgba(0,0,0,0)" />
          <stop offset="1" stopColor="rgba(0,0,0,0.35)" />
        </linearGradient>
        <clipPath id={id("tv-body-clip")}>
          <rect x="10" y="10" width="980" height="600" rx="40" />
        </clipPath>
      </defs>

      {/* floor shadow */}
      <ellipse cx="500" cy="648" rx="470" ry="14" fill="rgba(0,0,0,0.45)" style={{ filter: "blur(6px)" }} />

      {/* feet */}
      {[118, 822].map((x) => (
        <path key={x} d={`M${x} 604 h60 l-8 40 h-44 z`} fill="#0d0b0a" stroke="rgba(255,255,255,0.06)" />
      ))}

      {/* body: dark walnut */}
      <g clipPath={url("tv-body-clip")}>
        <rect x="10" y="10" width="980" height="600" fill={url("tv-wood")} />
        <rect x="10" y="10" width="980" height="600" filter={url("tv-grain")} opacity="0.55" />
        {/* top light, bottom shade */}
        <rect x="10" y="10" width="980" height="600" fill={url("tv-shade")} />
      </g>
      <rect x="10.5" y="10.5" width="979" height="599" rx="40" fill="none" stroke="rgba(255,225,190,0.14)" />

      {/* front face, set into the wood */}
      <rect x="34" y="34" width="932" height="552" rx="24" fill={url("tv-face")} />
      <rect x="34" y="34" width="932" height="552" rx="24" fill="none" stroke="rgba(0,0,0,0.85)" strokeWidth="3" />
      <rect x="35.5" y="35.5" width="929" height="549" rx="23" fill="none" stroke="rgba(255,255,255,0.05)" />

      {/* screen surround: a chrome chamfer, then the black bezel */}
      <rect x={g.x - 26} y={g.y - 24} width={g.w + 52} height={g.h + 48} rx="40" fill={url("tv-chamfer")} opacity="0.55" />
      <rect x={g.x - 22} y={g.y - 20} width={g.w + 44} height={g.h + 40} rx="36" fill={url("tv-bezel")} />
      {/* the tube's edge, sunk into the bezel */}
      <rect
        x={g.x - 3}
        y={g.y - 3}
        width={g.w + 6}
        height={g.h + 6}
        rx={g.w * 0.1 + 3}
        ry={g.h * 0.135 + 3}
        fill="#000"
        stroke="rgba(255,255,255,0.07)"
        strokeWidth="1.5"
      />

      {/* control column */}
      <rect x="768" y="58" width="180" height="528" rx="14" fill="rgba(255,255,255,0.02)" stroke="rgba(0,0,0,0.6)" strokeWidth="2" />

      {/* nameplate */}
      <rect x={KNOB_CX - 46} y="76" width="92" height="30" rx="4" fill={url("tv-plate")} />
      <rect x={KNOB_CX - 46} y="76" width="92" height="30" rx="4" fill="none" stroke="rgba(0,0,0,0.5)" />
      <text x={KNOB_CX} y="97" textAnchor="middle" fontFamily="var(--font-display), sans-serif" fontWeight="700" fontSize="17" letterSpacing="5" fill="#1a1816">
        BMH
      </text>

      {/* channel dial */}
      <Dial cy={CH_KNOB.cy} r={CH_KNOB.r} ring={CH_KNOB.ring} angle={knobAngle} numbers label="VHF" url={url} />
      {/* fine tuning */}
      <Dial cy={FINE_KNOB.cy} r={FINE_KNOB.r} ring={FINE_KNOB.ring} angle={lit ? 20 : -35} label="FINE" url={url} />

      {/* speaker grille */}
      <rect x="790" y="452" width="136" height="88" rx="10" fill="#0b0a09" stroke="rgba(255,255,255,0.05)" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x="802" y={461 + i * 9.6} width="112" height="4" rx="2" fill="#000" stroke="rgba(255,255,255,0.045)" strokeWidth="0.8" />
      ))}

      {/* power button and lamp */}
      <circle cx={POWER.cx} cy={POWER.cy} r="13" fill={url("tv-knob")} />
      <circle cx={POWER.cx} cy={POWER.cy} r="8.5" fill={url("tv-cap")} />
      <text x={POWER.cx + 26} y={POWER.cy + 4} fontFamily="ui-sans-serif, system-ui" fontSize="10" letterSpacing="2" fill="rgba(255,255,255,0.38)">
        POWER
      </text>
      <circle
        cx="918"
        cy={POWER.cy}
        r="5"
        fill={lit ? "#ff3b2e" : "#3a1613"}
        style={{ filter: lit ? "drop-shadow(0 0 6px rgba(255,59,46,0.95))" : "none", transition: "fill .4s" }}
      />
    </svg>
  );
}

function Dial({
  cy,
  r,
  ring,
  angle,
  numbers = false,
  label,
  url,
}: {
  cy: number;
  r: number;
  ring: number;
  angle: number;
  numbers?: boolean;
  label: string;
  url: (name: string) => string;
}) {
  const cx = KNOB_CX;
  const ticks = numbers ? CHANNELS.length : 21;
  return (
    <g>
      {/* printed scale */}
      {Array.from({ length: ticks }, (_, i) => {
        const a = ((SWEEP_FROM + (SWEEP / (ticks - 1)) * i - 90) * Math.PI) / 180;
        const rIn = ring - (numbers ? 6 : 4);
        const rOut = ring;
        return (
          <line
            key={i}
            x1={r2(cx + Math.cos(a) * rIn)}
            y1={r2(cy + Math.sin(a) * rIn)}
            x2={r2(cx + Math.cos(a) * rOut)}
            y2={r2(cy + Math.sin(a) * rOut)}
            stroke="rgba(255,255,255,0.4)"
            strokeWidth={numbers ? 1.6 : 1}
          />
        );
      })}
      {numbers &&
        CHANNELS.map((c, i) => {
          if (i % 2 === 1) return null;
          const a = ((angleFor(i) - 90) * Math.PI) / 180;
          const rr = ring + 11;
          return (
            <text
              key={c}
              x={r2(cx + Math.cos(a) * rr)}
              y={r2(cy + Math.sin(a) * rr + 3.5)}
              textAnchor="middle"
              fontFamily="ui-sans-serif, system-ui"
              fontSize="10"
              fontWeight="600"
              fill={i === 0 ? "rgba(255,120,100,0.9)" : "rgba(255,255,255,0.5)"}
            >
              {c}
            </text>
          );
        })}
      <text x={cx} y={cy + ring + (numbers ? 26 : 18)} textAnchor="middle" fontFamily="ui-sans-serif, system-ui" fontSize="9.5" letterSpacing="2.5" fill="rgba(255,255,255,0.35)">
        {label}
      </text>

      {/* the knob: chrome skirt, ridged grip, dark cap, pointer */}
      <circle cx={cx} cy={cy + 3} r={r + 2} fill="rgba(0,0,0,0.6)" style={{ filter: "blur(3px)" }} />
      <circle cx={cx} cy={cy} r={r} fill={url("tv-knob")} />
      <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${cx}px ${cy}px`, transformBox: "view-box", transition: "transform 0.9s cubic-bezier(.3,1.4,.5,1)" }}>
        {Array.from({ length: 40 }, (_, i) => {
          const a = (i / 40) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={r2(cx + Math.cos(a) * (r * 0.7))}
              y1={r2(cy + Math.sin(a) * (r * 0.7))}
              x2={r2(cx + Math.cos(a) * (r - 1.5))}
              y2={r2(cy + Math.sin(a) * (r - 1.5))}
              stroke={i % 2 ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.25)"}
              strokeWidth="1.4"
            />
          );
        })}
        <circle cx={cx} cy={cy} r={r * 0.66} fill={url("tv-cap")} stroke="rgba(255,255,255,0.12)" />
        <rect x={cx - 2.2} y={cy - r * 0.62} width="4.4" height={r * 0.42} rx="2.2" fill="#e9e5dc" />
      </g>
    </g>
  );
}
