import { IG_POSTS } from "@/data/instagram";
import { RichText } from "../CaseStudyLayout";
import { Reveal } from "../Reveal";
import { ZoomImage, type ZoomItem } from "../ZoomImage";
import { Chapter, MetaAndOverview, NextProject, PillLink, Stage, StatRow } from "../cs/Kit";
import { RetroTV } from "./RetroTV";
import { SegmentClock } from "./SegmentClock";

/* ─────────────────────────────────────────────────────────────────────
   8:46 AM — the case study, rebuilt Dec 2026 in the same shape as the
   Grand Theft CarPlay and LRHS pages. Black and quiet, like the film's
   poster: white segment numbers, one red accent (the clock).
   The page as it was is kept at /case-study/846-am/classic.
   ───────────────────────────────────────────────────────────────────── */

const VIDEO_ID = "5JL9cPFDxKM";
const RED = "#e5352b";
const ACCENT = `linear-gradient(135deg, ${RED}, #7a1712)`;
const INK = "#0a0909";

const STILLS: ZoomItem[] = [
  { src: "/images/846-breaking-news.png", alt: "Archive news still: Breaking News, World Trade Center Disaster", title: "Breaking News", description: "Archive broadcast, shown through the old TV." },
  { src: "/images/846-bush.png", alt: "President George W. Bush addressing the nation", title: "The address", description: "Archive footage of the President speaking that morning." },
  { src: "/images/846-clock.png", alt: "The 8:46 AM clock over clouds, the film's recurring motif", title: "The clock", description: "The motif that ties the timeline together." },
];

const PEOPLE: (ZoomItem & { name: string; role: string })[] = [
  {
    src: "/images/846-carol-lin.png",
    alt: "Carol Lin, retired CNN anchor, during her interview",
    title: "Carol Lin",
    name: "Carol Lin",
    role: "Retired *CNN* anchor — the first person to cover the attacks on air.",
    description: "Retired CNN anchor, the first person to cover the attacks on air.",
  },
  {
    src: "/images/846-jordan.png",
    alt: "Jordan Swonger during his interview",
    title: "Jordan Swonger",
    name: "Jordan Swonger",
    role: "A local student at the time, called in as a first responder at the *Pentagon*.",
    description: "A local student at the time, called in as a first responder at the Pentagon.",
  },
];

export function Am846CaseStudy() {
  return (
    <article className="relative pb-24 sm:pb-32">
      {/* ── Banner: the poster's black, white segment numbers ─────────── */}
      <header className="relative mx-auto max-w-[1440px] px-3 pt-3 sm:px-6 sm:pt-6">
        <div className="relative isolate overflow-hidden rounded-[28px] text-white sm:rounded-[36px]" style={{ background: INK }}>
          <div
            aria-hidden
            className="absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(55% 60% at 82% 95%, rgba(229,53,43,0.16), transparent 70%), radial-gradient(50% 50% at 20% 40%, rgba(255,255,255,0.05), transparent 70%)",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 opacity-60"
            style={{ backgroundImage: "repeating-linear-gradient(to bottom, rgba(0,0,0,0.35) 0 1px, transparent 1px 3px)" }}
          />

          <div className="relative grid grid-cols-12 gap-x-6 px-6 pt-6 pb-8 sm:px-10 sm:pt-9 lg:min-h-[min(820px,calc(100vh-100px))] lg:px-14 lg:pt-12 lg:pb-12">
            <div className="col-span-12 flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-3.5 py-1.5 text-[13px] font-medium tracking-tight ring-1 ring-white/15">
                <span className="h-2 w-2 rounded-full" style={{ background: RED, boxShadow: `0 0 8px ${RED}` }} />
                A BMH Production
              </span>
              <span className="text-[13px] tracking-tight text-white/60">(02) · Documentary · 2026</span>
            </div>

            <div className="col-span-12 mt-14 flex flex-col lg:col-span-7 lg:mt-0 lg:justify-end">
              <Reveal variant="blur" duration={1400}>
                <h1>
                  <SegmentClock className="h-auto w-full max-w-[720px]" />
                </h1>
              </Reveal>
              <Reveal variant="up" delay={200} duration={1100}>
                <p className="mt-8 text-[13px] font-semibold tracking-[0.22em] text-white/55 uppercase">One incident changed the world forever</p>
              </Reveal>
              <Reveal variant="up" delay={300} duration={1100}>
                <p className="mt-4 max-w-[34em] text-[17px] leading-[1.5] text-white/80 sm:text-[19px]">
                  <RichText>
                    {
                      "A seven-minute documentary about the morning of *September 11, 2001* — researched, filmed and edited by me, with first-hand interviews from the people who were there."
                    }
                  </RichText>
                </p>
              </Reveal>
              <Reveal variant="up" delay={400} duration={1100}>
                <a
                  href="#watch"
                  className="group mt-8 inline-flex w-fit items-center gap-2.5 rounded-full bg-white px-5 py-3 text-[14px] font-semibold tracking-tight text-black transition-transform duration-500 hover:scale-[1.03]"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden>
                    <path d="M6 3.8v16.4c0 .8.9 1.3 1.6.9l13-8.2c.6-.4.6-1.3 0-1.7l-13-8.2C6.9 2.5 6 3 6 3.8Z" fill="currentColor" />
                  </svg>
                  Watch the film
                </a>
              </Reveal>
            </div>

            <div className="relative col-span-12 mt-12 flex items-end justify-center lg:col-span-5 lg:mt-0 lg:justify-end">
              <Reveal variant="up" delay={250} duration={1300} className="w-[62%] max-w-[360px] lg:w-[78%]">
                <div className="relative overflow-hidden rounded-[6px] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10" style={{ aspectRatio: "691 / 1024", transform: "rotate(2.5deg)" }}>
                  <ZoomImage
                    src="/images/846am-poster.png"
                    alt="The 8:46 AM poster: an old TV showing the Breaking News broadcast, under the white segment title"
                    fill
                    sizes="360px"
                    className="object-cover"
                  />
                </div>
              </Reveal>
            </div>

            <StatRow
              className="relative col-span-12 mt-12 lg:mt-14"
              stats={[
                ["7 min", "short documentary, 2026"],
                ["2", "first-hand interviews"],
                ["Winner", "Manatee Film Rush · Jim Harbin Student Festival"],
                ["25", "years since that morning"],
              ]}
            />
          </div>
        </div>
      </header>

      <MetaAndOverview
        meta={[
          ["Year", "2026"],
          ["Role", "Director · Editor"],
          ["Tools", "*Premiere Pro*, *After Effects*"],
          ["Runtime", "Short · 7 min"],
        ]}
        overview="A familiar story told in an unfamiliar register — quiet, slow and observational. The film weaves archive material with newly shot interviews into a meditative timeline of a single morning."
      />

      {/* ── Now playing ───────────────────────────────────────────────── */}
      <section id="watch" className="relative mx-auto mt-24 max-w-[1440px] scroll-mt-24 px-5 sm:mt-36 sm:px-8">
        <Stage
          background={`radial-gradient(70% 60% at 50% 38%, #2a1f17 0%, #15100c 55%, ${INK} 100%)`}
          className="px-5 pt-10 pb-8 sm:px-12 sm:pt-16 sm:pb-12 lg:px-24"
        >
          {/* lamp light from the left, and the floor the set stands on */}
          <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "radial-gradient(40% 50% at 8% 10%, rgba(255,190,120,0.10), transparent 70%)" }} />
          <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[22%]" style={{ background: "linear-gradient(to bottom, transparent, rgba(0,0,0,0.45))" }} />
          <div className="flex flex-wrap items-baseline justify-between gap-3 text-white">
            <h2 className="font-display text-[26px] font-semibold tracking-[-0.03em] sm:text-[34px]">Now playing</h2>
            <span className="text-[12px] tracking-[0.18em] text-white/50 uppercase">8:46 AM · 7 min</span>
          </div>
          <Reveal variant="up" duration={1200}>
            <div className="mx-auto mt-10 max-w-[1040px] sm:mt-14">
              <RetroTV videoId={VIDEO_ID} poster="/images/846-clock.png" title="8:46 AM — a short documentary by Bronx Hanratty" />
            </div>
          </Reveal>
          <p className="mx-auto mt-10 max-w-[52ch] text-center text-[13px] leading-[1.55] text-white/50">
            Press play and the lights go down. Esc, the power button or a click outside brings them back up.
          </p>
        </Stage>
        <div className="mt-6 flex flex-wrap gap-3">
          <PillLink href={`https://www.youtube.com/watch?v=${VIDEO_ID}`} newTab>
            Watch on YouTube
          </PillLink>
          <PillLink href={IG_POSTS.am846} newTab>
            The 25th-anniversary post on Instagram
          </PillLink>
        </div>
      </section>

      {/* ── 01 Research ───────────────────────────────────────────────── */}
      <Chapter
        n={1}
        id="research"
        accent={ACCENT}
        title="Start with the archive"
        lede="I started with raw archive — news broadcasts, oral histories and photographs — looking for the small details that don’t make the usual montages: a half-finished coffee, the weather report from earlier that morning, a child’s drawing. The idea: the texture of an ordinary day is what makes the story land."
      >
        <Reveal variant="up" duration={1100}>
          <figure>
            <div className="media-elevated relative w-full overflow-hidden rounded-[20px] bg-black" style={{ aspectRatio: "1700 / 970" }}>
              <ZoomImage
                src="/images/846-research.png"
                alt="Understanding 9/11 — the Television News Archive's grid of every channel's coverage, hour by hour"
                fill
                sizes="(min-width: 1440px) 1380px, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-[13px] text-ink/55">
              The Television News Archive’s “Understanding 9/11” — every channel, hour by hour. Where the research began.
            </figcaption>
          </figure>
        </Reveal>
      </Chapter>

      {/* ── 02 Interviews ─────────────────────────────────────────────── */}
      <Chapter
        n={2}
        id="interviews"
        accent={ACCENT}
        title="Two people who were there"
        lede="With the help of my team, I interviewed *Carol Lin* and *Jordan Swonger*. One told the world what was happening; the other ran toward it. Between them, the film hears both sides of that morning."
      >
        <ul className="grid gap-6 sm:grid-cols-2 sm:gap-8">
          {PEOPLE.map((p, i) => (
            <li key={p.src}>
              <Reveal variant="up" delay={i * 120} duration={1100}>
                <figure>
                  <div className="media-elevated relative w-full overflow-hidden rounded-[20px] bg-black" style={{ aspectRatio: "16 / 9" }}>
                    <ZoomImage src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 680px, 100vw" className="object-cover" zoomItems={PEOPLE} zoomIndex={i} />
                    {/* lower third, like the film's */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-5 pt-14 pb-4 text-white sm:px-6 sm:pb-5">
                      <span className="block text-[18px] font-semibold tracking-tight sm:text-[22px]">{p.name}</span>
                    </div>
                  </div>
                  <figcaption className="mt-3 max-w-[44ch] text-[15px] leading-[1.5] text-ink/70">
                    <RichText>{p.role}</RichText>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </Chapter>

      {/* ── 03 Edit ───────────────────────────────────────────────────── */}
      <Chapter
        n={3}
        id="edit"
        accent={ACCENT}
        title="Cut at the pace of a walk"
        lede="Long holds on still frames, ambient room tone, and one recurring motif — a wall clock — that ties the timeline together. I kept dramatic music out until the final 30 seconds, where it enters and immediately resolves."
      >
        <Stage background={INK} className="p-3 sm:p-5">
          {/* a strip of film: sprocket holes top and bottom */}
          <div aria-hidden className="h-3 sm:h-4" style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.16) 0 14px, transparent 14px 30px)", backgroundSize: "30px 8px", backgroundRepeat: "repeat-x", backgroundPosition: "0 50%" }} />
          <ul className="my-3 grid grid-cols-1 gap-3 sm:my-4 sm:grid-cols-3 sm:gap-4">
            {STILLS.map((st, i) => (
              <li key={st.src}>
                <Reveal variant="up" delay={i * 100} duration={1000}>
                  <div className="relative w-full overflow-hidden rounded-[8px] bg-black" style={{ aspectRatio: "16 / 9" }}>
                    <ZoomImage src={st.src} alt={st.alt} fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" zoomItems={STILLS} zoomIndex={i} />
                  </div>
                  <p className="mt-2.5 px-1 text-[13px] tracking-tight text-white/70">{st.title}</p>
                </Reveal>
              </li>
            ))}
          </ul>
          <div aria-hidden className="h-3 sm:h-4" style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.16) 0 14px, transparent 14px 30px)", backgroundSize: "30px 8px", backgroundRepeat: "repeat-x", backgroundPosition: "0 50%" }} />
        </Stage>
      </Chapter>

      {/* ── 04 Poster ─────────────────────────────────────────────────── */}
      <Chapter
        n={4}
        id="poster"
        accent={ACCENT}
        title="The poster"
        lede="The same TV, the same segment numbers. The poster and the key art carry the film’s look out into the world — the key art now with the line *Winner of Manatee Film Rush, Jim Harbin Student Festival*."
      >
        <div className="grid grid-cols-12 gap-6 sm:gap-8">
          <Reveal variant="up" duration={1100} className="col-span-12 sm:col-span-5 lg:col-span-4">
            <div className="media-elevated relative w-full overflow-hidden rounded-[14px] bg-black" style={{ aspectRatio: "691 / 1024" }}>
              <ZoomImage src="/images/846am-poster.png" alt="8:46 AM — film poster with credits" fill sizes="(min-width: 1024px) 440px, 45vw" className="object-cover" />
            </div>
          </Reveal>
          <Reveal variant="up" delay={120} duration={1100} className="col-span-12 sm:col-span-7 lg:col-span-8">
            <div className="media-elevated relative w-full overflow-hidden rounded-[14px] bg-black" style={{ aspectRatio: "2560 / 1440" }}>
              <ZoomImage src="/images/846am.jpg" alt="8:46 AM — key art: the title over the TV, with the festival win" fill sizes="(min-width: 1024px) 900px, 55vw" className="object-cover" />
            </div>
          </Reveal>
        </div>
      </Chapter>

      <NextProject href="/case-study/lakewood-ranch-redesign" title="Lakewood Ranch HS — Redesign Concept" />
    </article>
  );
}
