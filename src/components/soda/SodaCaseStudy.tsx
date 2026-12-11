import localFont from "next/font/local";
import type { CSSProperties, ReactNode } from "react";
import { RichText } from "../CaseStudyLayout";
import { Reveal } from "../Reveal";
import { ZoomImage } from "../ZoomImage";
import { Chapter, MetaAndOverview, NextProject, PillLink } from "../cs/Kit";

/* ─────────────────────────────────────────────────────────────────────
   Dirty Sara-Soda — rebuilt Dec 2026 in the same shape as the Grand Theft
   CarPlay and LRHS pages, but in the brand's own rules: flat colour blocks
   of pink, cyan and ink, hard ink drop shadows, no gradients or glows.
   Bowlby One and Rubik (both SIL OFL) are vendored in ./fonts.
   The page as it was is kept at /case-study/dirty-sara-soda/classic.

   The only logo file in the repo is the 512px web export; the mark here is
   that file with its dark backdrop keyed out (dirty-sara-soda-mark.png).
   If the Illustrator files turn up, swap them in for a sharper mark.
   ───────────────────────────────────────────────────────────────────── */

const bowlby = localFont({ src: "./fonts/BowlbyOne-Regular.woff2", weight: "400", display: "swap", variable: "--font-bowlby" });
const rubik = localFont({ src: "./fonts/Rubik-Variable.woff2", weight: "300 900", display: "swap", variable: "--font-rubik" });

/* The logo file's own colours. */
const PINK = "#ED2C92";
const CYAN = "#2AACE2";
const INK = "#111111";
const PINK_TINT = "#FFE3F1";
const CYAN_TINT = "#E3F5FD";
/* Cut out of the 512px web export (its dark backdrop keyed away). */
const LOGO = "/images/dirty-sara-soda-mark.png";

const display: CSSProperties = { fontFamily: "var(--font-bowlby), sans-serif", textTransform: "uppercase", letterSpacing: "-0.01em", lineHeight: 0.88 };
const label: CSSProperties = { fontFamily: "var(--font-rubik), sans-serif", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em" };
/** Hard ink shadow, no blur. */
const hard = (px: number) => `${px}px ${px}px 0 ${INK}`;
/** 5% ink dot grain on big colour fields. */
const grain: CSSProperties = { backgroundImage: "radial-gradient(rgba(17,17,17,0.09) 1px, transparent 1.2px)", backgroundSize: "7px 7px" };

function Logo({ className = "", sizes = "420px", priority = false }: { className?: string; sizes?: string; priority?: boolean }) {
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: "884 / 486" }}>
      <ZoomImage src={LOGO} alt="The Dirty Sara-Soda mark: a running soda-cup mascot in sunglasses, the script name, and Dirty Soda Jerks · Sarasota, FL" fill sizes={sizes} priority={priority} className="object-contain" />
    </div>
  );
}

function Block({ bg, children, className = "", style }: { bg: string; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[22px] border-[3px] sm:rounded-[28px] ${className}`}
      style={{
        background: bg,
        // an ink block on the dark site theme needs a light edge to read
        borderColor: bg === INK ? "#fff" : INK,
        boxShadow: bg === INK ? `8px 8px 0 ${PINK}` : hard(8),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function SodaCaseStudy() {
  return (
    <article className={`${bowlby.variable} ${rubik.variable} relative pb-24 sm:pb-32`}>
      {/* ── Banner: a pink field, the mark on a sticker ──────────────── */}
      <header className="relative mx-auto max-w-[1440px] px-3 pt-3 sm:px-6 sm:pt-6">
        <div className="relative overflow-hidden rounded-[28px] text-white sm:rounded-[36px]" style={{ background: PINK, ...grain }}>
          {/* a cyan block in the corner, colour-blocked, not blended */}
          <div aria-hidden className="absolute right-0 bottom-0 h-[46%] w-[58%] rounded-tl-[48px] sm:rounded-tl-[64px]" style={{ background: CYAN, ...grain }} />

          <div className="relative grid grid-cols-12 gap-x-6 px-6 pt-6 pb-8 sm:px-10 sm:pt-9 lg:min-h-[min(820px,calc(100vh-100px))] lg:px-14 lg:pt-12 lg:pb-12">
            <div className="col-span-12 flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-full px-3.5 py-1.5 text-[11.5px]" style={{ ...label, background: CYAN, color: INK, border: `2px solid ${INK}` }}>
                Brand · Client work
              </span>
              <span className="text-[13px] tracking-tight text-white/85" style={{ fontFamily: "var(--font-rubik), sans-serif", fontWeight: 500 }}>
                (04) · Sarasota, FL · 2026
              </span>
            </div>

            <div className="col-span-12 mt-14 flex flex-col lg:col-span-6 lg:mt-0 lg:justify-center">
              <Reveal variant="up" duration={1100}>
                <h1 className="text-white" style={{ ...display, fontSize: "clamp(56px, 8.6vw, 132px)", textShadow: hard(6) }}>
                  Dirty
                  <br />
                  Sara-
                  <br />
                  <span style={{ color: CYAN }}>Soda.</span>
                </h1>
              </Reveal>
              <Reveal variant="up" delay={160} duration={1100}>
                <p className="mt-7 max-w-[30em] text-[17px] leading-[1.55] text-white sm:text-[19px]" style={{ fontFamily: "var(--font-rubik), sans-serif", fontWeight: 500 }}>
                  Real branding for a real business: the launch mark and identity for a family-run mobile dirty-soda stand rolling through Sarasota, Florida. My first real client.
                </p>
              </Reveal>
            </div>

            <div className="relative col-span-12 mt-10 flex items-center justify-center lg:col-span-6 lg:mt-0">
              <Reveal variant="scale" delay={200} duration={1200} className="w-full max-w-[560px]">
                <div className="rounded-[28px] border-[3px] bg-white p-5 sm:p-8" style={{ borderColor: INK, boxShadow: hard(10), transform: "rotate(-3deg)" }}>
                  <Logo priority sizes="(min-width: 1024px) 500px, 90vw" />
                </div>
              </Reveal>
              {/* starburst sticker */}
              <Reveal variant="scale" delay={420} duration={900} className="absolute top-[-4%] right-[2%] w-[24%] max-w-[150px] lg:top-[6%]">
                <div className="relative" style={{ aspectRatio: "1 / 1", transform: "rotate(9deg)" }}>
                  <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
                    <polygon
                      points={Array.from({ length: 28 }, (_, i) => {
                        const a = (i / 28) * Math.PI * 2;
                        const r = i % 2 ? 40 : 49;
                        return `${(50 + Math.cos(a) * r).toFixed(2)},${(50 + Math.sin(a) * r).toFixed(2)}`;
                      }).join(" ")}
                      fill="#fff"
                      stroke={INK}
                      strokeWidth="2.5"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-center text-[clamp(11px,1.4vw,17px)]" style={{ ...display, color: INK }}>
                    First
                    <br />
                    client
                  </span>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </header>

      <MetaAndOverview
        meta={[
          ["Year", "2026"],
          ["Role", "Brand Designer"],
          ["Tools", "*Illustrator*, *Photoshop*"],
          ["Type", "Client · Family business"],
        ]}
        overview="A new mobile *dirty soda* business needed a face before launch — fun enough to stop foot traffic, bold enough to read from across a parking lot, and flexible enough to live on cups, stickers and the stand itself."
      />

      {/* ── 01 The brief ──────────────────────────────────────────────── */}
      <Chapter
        n={1}
        id="brief"
        accent={PINK}
        badgeStyle={{ border: `2px solid ${INK}`, boxShadow: hard(2) }}
        title="Loud, sweet, a little chaotic"
        lede="Dirty sodas are loud, sweet and a little chaotic — the brand had to be too. The name came with personality built in, so the job was giving it a body: a mark that felt like a soda-shop mascot from another era, wearing sunglasses in the *Florida* sun."
      >
        <div className="grid grid-cols-12 gap-5 sm:gap-6">
          {[
            ["Stop foot traffic", "A character, not a logo. Something you smile at from the sidewalk.", PINK_TINT],
            ["Read across a lot", "Chunky letters and a fat outline that survive distance and sunlight.", CYAN_TINT],
            ["Live on anything", "Cups, stickers, the stand, a phone screen — same mark every time.", "#fff"],
          ].map(([t, b, bg], i) => (
            <Reveal key={t} variant="up" delay={i * 100} duration={1000} className="col-span-12 md:col-span-4">
              <Block bg={bg} className="h-full p-6 sm:p-7">
                <p className="text-[22px] sm:text-[26px]" style={{ ...display, color: INK }}>
                  {t}
                </p>
                <p className="mt-3 text-[15.5px] leading-[1.6]" style={{ fontFamily: "var(--font-rubik), sans-serif", color: "#333" }}>
                  {b}
                </p>
              </Block>
            </Reveal>
          ))}
        </div>
      </Chapter>

      {/* ── 02 The mark ───────────────────────────────────────────────── */}
      <Chapter
        n={2}
        id="mark"
        accent={PINK}
        badgeStyle={{ border: `2px solid ${INK}`, boxShadow: hard(2) }}
        title="The mark"
        lede="A strutting soda-cup mascot in shades, mid-fizz, wrapped in a bubbly hand-lettered script. The sticker-style white outline keeps it punchy on any background, and the *Dirty Soda Jerks* banner locks up location and attitude in one line."
      >
        <Reveal variant="up" duration={1100}>
          <Block bg="#fff" className="flex items-center justify-center px-6 py-12 sm:py-20" style={grain}>
            <Logo className="w-full max-w-[640px]" sizes="(min-width: 1024px) 640px, 90vw" />
          </Block>
        </Reveal>
        <p className="mt-14 mb-6 text-[13px] text-ink/60" style={label}>
          On any background
        </p>
        <div className="grid grid-cols-2 gap-5 sm:gap-6 lg:grid-cols-4">
          {[
            ["Pink", PINK],
            ["Cyan", CYAN],
            ["Ink", INK],
            ["Sky", "#7FD3F7"],
          ].map(([n, bg], i) => (
            <Reveal key={n} variant="up" delay={i * 90} duration={1000}>
              <Block bg={bg} className="flex flex-col items-center justify-center gap-4 px-4 py-8 sm:py-10" style={n === "Pink" || n === "Cyan" ? grain : undefined}>
                <Logo className="w-[88%]" sizes="(min-width: 1024px) 300px, 45vw" />
              </Block>
              <p className="mt-3 text-[12px] text-ink/60" style={label}>
                {n}
              </p>
            </Reveal>
          ))}
        </div>
      </Chapter>

      {/* ── 03 Colour ─────────────────────────────────────────────────── */}
      <Chapter
        n={3}
        id="colour"
        accent={PINK}
        badgeStyle={{ border: `2px solid ${INK}`, boxShadow: hard(2) }}
        title="Bubblegum and cream soda"
        lede="Bubblegum pink and cream-soda blue carry the palette, held together by a hard ink outline. Flat colour, no gradients: it should look printed, like a sticker on a cup."
      >
        <div className="grid grid-cols-12 gap-5 sm:gap-6">
          {[
            ["Bubblegum", PINK, "#fff", "col-span-12 md:col-span-6", "h-[220px] sm:h-[300px]"],
            ["Cream soda", CYAN, INK, "col-span-12 md:col-span-6", "h-[220px] sm:h-[300px]"],
            ["Ink", INK, "#fff", "col-span-6 md:col-span-4", "h-[150px] sm:h-[180px]"],
            ["Pink tint", PINK_TINT, INK, "col-span-6 md:col-span-4", "h-[150px] sm:h-[180px]"],
            ["Cyan tint", CYAN_TINT, INK, "col-span-12 md:col-span-4", "h-[150px] sm:h-[180px]"],
          ].map(([n, bg, fg, span, h], i) => (
            <Reveal key={n} variant="up" delay={(i % 3) * 90} duration={1000} className={span}>
              <Block bg={bg} className={`flex flex-col justify-end p-5 sm:p-7 ${h}`} style={i < 2 ? grain : undefined}>
                <p className="text-[24px] sm:text-[32px]" style={{ ...display, color: fg }}>
                  {n}
                </p>
                <p className="mt-2 text-[13px] tabular-nums" style={{ ...label, color: fg, opacity: 0.8 }}>
                  {bg}
                </p>
              </Block>
            </Reveal>
          ))}
        </div>
      </Chapter>

      {/* ── 04 On the road ────────────────────────────────────────────── */}
      <Chapter
        n={4}
        id="on-the-road"
        accent={PINK}
        badgeStyle={{ border: `2px solid ${INK}`, boxShadow: hard(2) }}
        title="On the road"
        lede="The brand launched with the business itself — on the stand, the cups and the socials — and the launch even caught the attention of the local news. Nothing beats seeing your work hand people actual drinks."
      >
        <Reveal variant="up" duration={1100}>
          <Block bg={INK} className="grid grid-cols-12 items-center gap-6 p-7 sm:p-12">
            <div className="col-span-12 lg:col-span-7">
              <p className="text-white" style={{ ...display, fontSize: "clamp(44px, 7vw, 96px)", textShadow: `5px 5px 0 ${PINK}` }}>
                Let’s get
                <br />
                <span style={{ color: CYAN }}>dirty.</span>
              </p>
              <p className="mt-6 max-w-[40ch] text-[16px] leading-[1.6] text-white/75" style={{ fontFamily: "var(--font-rubik), sans-serif" }}>
                <RichText>{"The line the business opens with today — same pink, same cyan, same hard shadow, same mascot."}</RichText>
              </p>
            </div>
            <div className="col-span-12 lg:col-span-5">
              <div className="rounded-[22px] border-[3px] bg-white p-5" style={{ borderColor: "#fff", boxShadow: `8px 8px 0 ${CYAN}`, transform: "rotate(2deg)" }}>
                <Logo sizes="(min-width: 1024px) 420px, 90vw" />
              </div>
            </div>
          </Block>
        </Reveal>
        <div className="mt-8 flex flex-wrap gap-3">
          <PillLink href="https://www.dirtysarasoda.com/" newTab>
            Visit dirtysarasoda.com
          </PillLink>
        </div>
      </Chapter>

      <NextProject href="/case-study/recent-works" title="Recent Works" />
    </article>
  );
}
