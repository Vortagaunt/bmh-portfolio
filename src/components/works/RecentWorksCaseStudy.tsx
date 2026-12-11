import Image from "next/image";
import { INSTAGRAM_URL } from "@/data/instagram";
import { WORKS } from "@/data/recent-works";
import { RichText } from "../CaseStudyLayout";
import { Reveal } from "../Reveal";
import { NextProject, PillLink, StatRow } from "../cs/Kit";
import { RecentWorksGallery } from "./RecentWorksGallery";

/* ─────────────────────────────────────────────────────────────────────
   Recent Works — rebuilt Dec 2026 to sit with the Grand Theft CarPlay and
   LRHS pages: a dark banner with the work drifting past in two rows, the
   numbers, then a filterable wall. The list lives in src/data/recent-works.ts.
   The page as it was is kept at /case-study/recent-works/classic.
   ───────────────────────────────────────────────────────────────────── */

const INK = "#0c0c0d";

export function RecentWorksCaseStudy() {
  const count = (g: string) => WORKS.filter((w) => w.group === g).length;
  // Two rows for the banner, every piece once, squares cropped from the middle.
  const rowA = WORKS.filter((_, i) => i % 2 === 0);
  const rowB = WORKS.filter((_, i) => i % 2 === 1);

  return (
    <article className="relative pb-24 sm:pb-32">
      {/* ── Banner ────────────────────────────────────────────────────── */}
      <header className="relative mx-auto max-w-[1440px] px-3 pt-3 sm:px-6 sm:pt-6">
        <div className="relative isolate overflow-hidden rounded-[28px] text-white sm:rounded-[36px]" style={{ background: INK }}>
          {/* the work, drifting past behind the title */}
          <div aria-hidden className="absolute inset-x-0 top-[12%] -z-10 flex -rotate-[4deg] flex-col gap-4 opacity-55 sm:top-[8%] sm:gap-5">
            {[rowA, rowB].map((row, r) => (
              <div key={r} className="flex w-max gap-4 sm:gap-5" style={{ animation: `rw-marquee ${r ? 90 : 75}s linear infinite ${r ? "reverse" : ""}` }}>
                {[...row, ...row].map((w, i) => (
                  <div key={`${w.src}-${i}`} className="relative h-[150px] w-[150px] shrink-0 overflow-hidden rounded-[14px] sm:h-[220px] sm:w-[220px] sm:rounded-[18px]">
                    <Image src={w.src} alt="" fill sizes="220px" className="object-cover" />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div
            aria-hidden
            className="absolute inset-0 -z-10"
            style={{ background: `linear-gradient(to bottom, rgba(12,12,13,0.2) 0%, rgba(12,12,13,0.55) 40%, ${INK} 78%)` }}
          />

          <div className="relative flex flex-col px-6 pt-6 pb-8 sm:px-10 sm:pt-9 lg:min-h-[min(820px,calc(100vh-100px))] lg:px-14 lg:pt-12 lg:pb-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.1] px-3.5 py-1.5 text-[13px] font-medium tracking-tight ring-1 ring-white/15 backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-white" />
                Photoshop · Illustrator · and more
              </span>
              <span className="text-[13px] tracking-tight text-white/70">(06) · Gallery · 2025–2026</span>
            </div>

            <div className="mt-[34vh] sm:mt-[30vh] lg:mt-auto">
              <Reveal variant="blur" duration={1300}>
                <h1
                  className="font-display text-white"
                  style={{ fontSize: "clamp(60px, 11vw, 168px)", fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 0.86 }}
                >
                  Recent Works
                </h1>
              </Reveal>
              <Reveal variant="up" delay={160} duration={1100}>
                <p className="mt-6 max-w-[36em] text-[17px] leading-[1.5] text-white/80 sm:text-[19px]">
                  <RichText>
                    {
                      "Album covers, posters, stream art and marks — client work and concepts, made in *Photoshop*, *Illustrator* and more. Filter the wall, or open any piece for the story behind it."
                    }
                  </RichText>
                </p>
              </Reveal>
              <StatRow
                className="mt-10 lg:mt-14"
                stats={[
                  [String(WORKS.length), "pieces on this page"],
                  [String(count("covers")), "album and single covers"],
                  [String(count("posters") + count("band")), "posters"],
                  [String(count("stream")), "stream graphics for *AUGER*"],
                ]}
              />
            </div>
          </div>
        </div>
      </header>

      {/* ── The wall ──────────────────────────────────────────────────── */}
      <section className="relative mx-auto mt-16 max-w-[1440px] px-5 sm:mt-24 sm:px-8">
        <RecentWorksGallery />
        <div className="mt-10 flex flex-wrap gap-3">
          <PillLink href={INSTAGRAM_URL} newTab>
            More on Instagram
          </PillLink>
        </div>
      </section>

      <NextProject href="/#works" title="All Projects" label="Back to Work" />
    </article>
  );
}
