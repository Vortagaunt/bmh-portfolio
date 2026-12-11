"use client";

import { useMemo, useState } from "react";
import { ZoomImage } from "../ZoomImage";
import { RATIO, WORK_GROUPS, WORKS, type WorkGroup } from "@/data/recent-works";

/** The filter chips and the masonry wall. Clicking a piece opens the detail
 *  lightbox, which steps through whatever the current filter shows. */
export function RecentWorksGallery() {
  const [group, setGroup] = useState<WorkGroup | "all">("all");
  const shown = useMemo(() => (group === "all" ? WORKS : WORKS.filter((w) => w.group === group)), [group]);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const w of WORKS) c[w.group] = (c[w.group] ?? 0) + 1;
    return c;
  }, []);

  const chips: { id: WorkGroup | "all"; label: string; n: number }[] = [
    { id: "all", label: "Everything", n: WORKS.length },
    ...WORK_GROUPS.map((g) => ({ ...g, n: counts[g.id] ?? 0 })).filter((g) => g.n > 0),
  ];

  return (
    <>
      <div role="toolbar" aria-label="Filter the work" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {chips.map((c) => {
          const on = group === c.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => setGroup(c.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[14px] font-medium tracking-tight ring-1 transition-all duration-300 ${
                on ? "bg-ink text-paper ring-ink" : "bg-ink/[0.03] text-ink/80 ring-ink/15 hover:bg-ink/[0.07] hover:text-ink"
              }`}
            >
              {c.label}
              <span className={`text-[12px] tabular-nums ${on ? "text-paper/60" : "text-ink/45"}`}>{c.n}</span>
            </button>
          );
        })}
      </div>

      <ul key={group} className="mt-8 columns-1 gap-5 sm:mt-10 sm:columns-2 sm:gap-6 lg:columns-3">
        {shown.map((w, i) => (
          <li key={w.src} className="rw-in mb-5 break-inside-avoid sm:mb-6" style={{ animationDelay: `${Math.min(i, 12) * 45}ms` }}>
            <figure className="group">
              <div
                className="media-elevated relative w-full overflow-hidden rounded-[16px] bg-[#cfcfcf] sm:rounded-[20px]"
                style={{ aspectRatio: `${RATIO[w.ratio]} / 1` }}
              >
                <ZoomImage
                  src={w.src}
                  alt={w.alt}
                  fill
                  sizes="(min-width: 1024px) 460px, (min-width: 640px) 50vw, 100vw"
                  className="card-img-zoom object-cover"
                  zoomItems={shown}
                  zoomIndex={i}
                />
              </div>
              <figcaption className="mt-3 flex items-baseline justify-between gap-4 px-1">
                <span className="text-[15px] font-medium tracking-tight text-ink">{w.title}</span>
                <span className="shrink-0 text-[12.5px] text-ink/50">
                  {w.medium}
                  {w.date ? ` · ${w.date.replace(/^[A-Za-z]+ /, "")}` : ""}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </>
  );
}
