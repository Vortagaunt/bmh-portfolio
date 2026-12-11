import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { RichText } from "../CaseStudyLayout";
import { Reveal } from "../Reveal";

/* ─────────────────────────────────────────────────────────────────────
   Shared pieces for the December 2026 case studies (Yearbook, 8:46 AM,
   Dirty Sara-Soda, Recent Works). Same rhythm as the Grand Theft CarPlay
   and LRHS pages: a banner in the project's own colours, a meta row, a big
   overview paragraph, then numbered chapters. Each page passes its own
   accent so the number badges belong to that project.
   ───────────────────────────────────────────────────────────────────── */

/** A chapter: number badge, title and a short lede, then its work. */
export function Chapter({
  n,
  id,
  title,
  lede,
  accent,
  badgeStyle,
  titleStyle,
  children,
}: {
  n: number;
  id: string;
  title: string;
  lede?: string;
  /** CSS background for the number badge. */
  accent: string;
  badgeStyle?: CSSProperties;
  titleStyle?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <section id={id} className="relative mx-auto mt-28 max-w-[1440px] scroll-mt-24 px-5 sm:mt-44 sm:px-8">
      <Reveal variant="up" duration={1000}>
        <div className="grid grid-cols-12 gap-x-6 gap-y-5 border-t border-line pt-6 sm:gap-x-8 sm:pt-8">
          <div className="col-span-12 flex items-start gap-4 lg:col-span-6">
            <span
              className="mt-[0.35em] flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12.5px] font-semibold text-white tabular-nums sm:h-9 sm:w-9 sm:text-[13px]"
              style={{ background: accent, ...badgeStyle }}
            >
              {String(n).padStart(2, "0")}
            </span>
            <h2
              className="font-display text-ink"
              style={{ fontSize: "clamp(32px, 5.2vw, 68px)", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 0.98, ...titleStyle }}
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
      {children && <div className="mt-10 sm:mt-16">{children}</div>}
    </section>
  );
}

/** A sub-heading inside a chapter, with its paragraph beside the work. */
export function Part({
  title,
  body,
  children,
  flip = false,
}: {
  title: string;
  body: string;
  children?: ReactNode;
  flip?: boolean;
}) {
  return (
    <div className="mt-20 grid grid-cols-12 items-start gap-x-6 gap-y-8 first:mt-0 sm:mt-28 sm:gap-x-8 sm:first:mt-0">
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

/** A rounded panel in the project's own ground colour. */
export function Stage({
  children,
  className = "",
  background,
  style,
}: {
  children: ReactNode;
  className?: string;
  /** Any CSS background. */
  background: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`relative isolate overflow-hidden rounded-[24px] sm:rounded-[32px] ${className}`} style={{ background, ...style }}>
      {children}
    </div>
  );
}

/** Year / role / tools / format, then the big overview paragraph. */
export function MetaAndOverview({ meta, overview }: { meta: [string, string][]; overview: string }) {
  return (
    <section className="relative mx-auto mt-16 max-w-[1440px] px-5 sm:mt-24 sm:px-8">
      <Reveal variant="up" duration={1000}>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
          {meta.map(([k, v]) => (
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
          <RichText>{overview}</RichText>
        </p>
      </Reveal>
    </section>
  );
}

/** Label + value pairs with a hairline above each. */
export function Facts({ items, tone = "page" }: { items: [string, string][]; tone?: "page" | "stage" }) {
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

/** The big numbers under a banner. */
export function StatRow({ stats, className = "" }: { stats: [string, string][]; className?: string }) {
  return (
    <dl className={`grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-6 sm:grid-cols-4 ${className}`}>
      {stats.map(([n, label]) => (
        <div key={label} className="flex flex-col-reverse gap-1">
          <dt className="text-[13px] leading-[1.35] text-white/60">
            <RichText>{label}</RichText>
          </dt>
          <dd className="font-display text-[34px] leading-none font-semibold tracking-[-0.04em] tabular-nums sm:text-[44px]">{n}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A pill link, used for "Watch on YouTube", "See it on Instagram" and the like. */
export function PillLink({ href, children, newTab = false }: { href: string; children: ReactNode; newTab?: boolean }) {
  return (
    <a
      href={href}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group inline-flex items-center gap-2 rounded-full border border-ink/15 bg-ink/[0.03] px-5 py-2.5 text-[14px] font-medium tracking-tight text-ink transition-all duration-500 hover:scale-[1.02] hover:bg-ink/[0.08]"
    >
      {children}
      <span className="transition-transform duration-500 group-hover:translate-x-0.5">{newTab ? "↗" : "→"}</span>
    </a>
  );
}

/** The "Next Project" link at the end of every case study. */
export function NextProject({ href, title, label = "Next Project" }: { href: string; title: string; label?: string }) {
  const back = label === "Back to Work";
  return (
    <section className="relative mx-auto mt-28 max-w-[1280px] px-5 sm:mt-40 sm:px-8">
      <Reveal variant="up" duration={1100}>
        <Link href={href} className="group block border-t border-ink/15 pt-8 sm:pt-12">
          <div className="flex items-baseline justify-between gap-6 sm:gap-8">
            <span className="text-[11px] tracking-[0.18em] text-ink/55 uppercase">{label}</span>
            <span
              className={`text-[12px] tracking-[0.18em] text-ink/55 uppercase transition-transform duration-500 ${back ? "group-hover:-translate-x-2" : "group-hover:translate-x-2"}`}
            >
              {back ? "←" : "→"}
            </span>
          </div>
          <h3
            className="mt-4 font-display text-ink transition-transform duration-700 group-hover:-translate-y-1"
            style={{ fontSize: "clamp(32px, 8vw, 88px)", fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1 }}
          >
            {title}
          </h3>
        </Link>
      </Reveal>
    </section>
  );
}
