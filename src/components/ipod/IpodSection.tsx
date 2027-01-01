"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Reveal } from "../Reveal";
import { Ipod } from "./Ipod";
import { TRACKS } from "./library";
import { usePlayer } from "./usePlayer";

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (cb: () => void) => {
  const m = window.matchMedia(REDUCE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

const HOW = [
  ["Spin the wheel", "to scroll"],
  ["Press the middle", "to pick"],
  ["Press MENU", "to go back"],
] as const;

/**
 * The working iPod, right on the page (it used to hide in the footer behind a
 * click). Until someone touches it, a finger circles the wheel and the menu
 * follows, so it's obvious what it does. Music keeps going while you scroll
 * on; a small player then holds the pause button.
 */
export function IpodSection() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const player = usePlayer(audioRef);
  const [inView, setInView] = useState(false);
  const [touched, setTouched] = useState(false);
  const [openNow, setOpenNow] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const still = useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => false);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const obs = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 });
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  const onTouched = useCallback(() => {
    setTouched(true);
    setDismissed(false);
  }, []);

  const shuffle = () => {
    onTouched();
    if (player.track) player.toggle();
    else {
      player.play(TRACKS, 0, { shuffle: true });
      setOpenNow((n) => n + 1);
    }
  };

  const back = () => {
    const node = stageRef.current;
    if (!node) return;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o: { offset: number }) => void } }).__lenis;
    const gap = Math.max(72, (window.innerHeight - node.offsetHeight) / 2);
    if (lenis) lenis.scrollTo(node, { offset: -gap });
    else window.scrollTo({ top: node.getBoundingClientRect().top + window.scrollY - gap });
  };

  const { track, playing } = player;

  return (
    <section id="ipod" aria-labelledby="ipod-title" className="relative scroll-mt-20 px-5 pt-8 pb-24 sm:px-8 sm:pt-12 sm:pb-32">
      <div className="mx-auto grid max-w-[1280px] grid-cols-12 items-center gap-x-6 gap-y-12">
        <div className="col-span-12 md:col-span-6 lg:col-span-5 lg:col-start-2">
          <Reveal variant="up">
            <h2
              id="ipod-title"
              className="font-display text-ink"
              style={{ fontSize: "clamp(44px, 6.4vw, 88px)", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 0.96 }}
            >
              On{" "}
              <span className="font-serif" style={{ fontWeight: 400, letterSpacing: "-0.02em" }}>repeat</span>
            </h2>
            <p className="mt-6 max-w-[40ch] text-[16px] leading-[1.6] text-ink/80 sm:text-[18px]">
              {TRACKS.length} songs from my playlist, on an iPod that really works. Give the wheel a spin.
            </p>
            <dl className="mt-8 max-w-[340px] text-[15px]">
              {HOW.map(([what, why]) => (
                <div key={what} className="flex justify-between gap-6 border-t border-line py-3">
                  <dt className="font-medium text-ink">{what}</dt>
                  <dd className="text-ink-muted">{why}</dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              onClick={shuffle}
              className="mt-5 inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-ink pr-6 pl-5 text-[15px] font-medium text-paper transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
            >
              <PlayGlyph playing={playing} />
              {playing ? "Pause" : track ? "Play" : "Shuffle songs"}
            </button>
            <p className="mt-4 text-[13px] text-ink-muted">Songs are 30-second previews from Apple.</p>
          </Reveal>
        </div>

        <div className="col-span-12 flex justify-center md:col-span-6 lg:col-span-5">
          <Reveal variant="scale" duration={1200} className="w-full max-w-[330px] sm:max-w-[390px]">
            <div ref={stageRef}>
              <Ipod player={player} active={inView} demo={!touched} still={still} onTouched={onTouched} openNow={openNow} />
            </div>
          </Reveal>
        </div>
      </div>

      <audio ref={audioRef} preload="none" />

      {track && !inView && !dismissed &&
        createPortal(
          <div className="glass fixed right-4 bottom-4 z-40 flex w-[300px] max-w-[calc(100vw-32px)] items-center gap-3 rounded-[18px] bg-surface! p-2 text-ink sm:right-6 sm:bottom-6">
            <button type="button" onClick={back} aria-label="Back to the iPod" className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={track.art} alt="" className="h-11 w-11 shrink-0 rounded-[10px] object-cover" />
              <span className="min-w-0">
                <span className="block truncate text-[14px] leading-tight font-medium">{track.title}</span>
                <span className="block truncate text-[12.5px] text-ink-muted">{track.artist}</span>
              </span>
            </button>
            <button type="button" onClick={player.toggle} aria-label={playing ? "Pause" : "Play"} className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-ink/10">
              <PlayGlyph playing={playing} />
            </button>
            <button type="button" onClick={() => { player.pause(); setDismissed(true); }} aria-label="Stop and close" className="flex h-10 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-ink/10">
              <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden><path d="M2 2l8 8M10 2l-8 8" /></svg>
            </button>
          </div>,
          document.body,
        )}
    </section>
  );
}

function PlayGlyph({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 12 12" className="h-3.5 w-3.5 shrink-0" fill="currentColor" aria-hidden>
      {playing ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M2.500.8 11 6l-8.500 5.200z" />}
    </svg>
  );
}
