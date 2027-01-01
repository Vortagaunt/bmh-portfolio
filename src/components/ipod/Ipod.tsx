"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ALBUMS, PHOTOS, TRACKS, findAlbum, type Track } from "./library";
import { START, itemsFor, navReducer, type Act, type Frame } from "./nav";
import { Screen } from "./Screens";
import { tick, wakeClicker } from "./sound";
import type { GameApi } from "./BrickGame";
import type { Player } from "./usePlayer";
import css from "./ipod.module.css";

const NOTCH = 16; // degrees of wheel per step
const HOLD_MS = 550;
const BUTTON = 0.365; // middle button, as a share of the wheel
type Key = "menu" | "next" | "play" | "prev" | "center";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const delta = (a: number, b: number) => ((((a - b) % 360) + 540) % 360) - 180;

type Props = {
  player: Player;
  /** On screen right now. Games pause and the demo rests when it isn't. */
  active: boolean;
  /** Nobody has touched it yet: the wheel shows how it works by itself. */
  demo: boolean;
  still: boolean;
  onTouched: () => void;
  /** The section can open a screen from outside (its Shuffle button). */
  openNow: number;
};

export function Ipod({ player, active, demo, still, onTouched, openNow }: Props) {
  const [nav, dispatch] = useReducer(navReducer, START);
  const [clicker, setClicker] = useState(true);
  const [fast, setFast] = useState(false);
  const [mode, setMode] = useState<"volume" | "scrub">("volume");
  const [volumeUp, setVolumeUp] = useState(false);
  const [pressed, setPressed] = useState<Key | null>(null);
  const [asleep, setAsleep] = useState(false);
  const [found, setFound] = useState<Record<number, Track[] | "loading" | "none">>({});

  const frame = nav.stack[nav.stack.length - 1];
  const settings = useMemo(
    () => ({ shuffle: player.shuffle, repeat: player.repeat, clicker, loaded: player.track }),
    [player.shuffle, player.repeat, clicker, player.track],
  );
  const items = useMemo(() => (frame.k === "list" ? itemsFor(frame.id, settings) : []), [frame, settings]);
  const tracksOf = useCallback(
    (i: number): Track[] | "loading" | "none" => (ALBUMS[i].tracks.length ? ALBUMS[i].tracks : (found[i] ?? "loading")),
    [found],
  );

  const wheel = useRef<HTMLDivElement>(null);
  const finger = useRef<HTMLDivElement>(null);
  const game = useRef<GameApi | null>(null);
  const timers = useRef<Record<string, number>>({});
  const s = useRef({ frame, items, player, mode, asleep, tracksOf, clicker });
  useIsoLayoutEffect(() => {
    s.current = { frame, items, player, mode, asleep, tracksOf, clicker };
  });

  const later = useCallback((name: string, ms: number, fn: () => void) => {
    window.clearTimeout(timers.current[name]);
    timers.current[name] = window.setTimeout(fn, ms);
  }, []);
  useEffect(() => {
    const t = timers.current;
    return () => Object.values(t).forEach((id) => window.clearTimeout(id));
  }, []);

  useEffect(() => {
    if (nav.ticks && clicker) tick();
  }, [nav.ticks, clicker]);

  const openedRef = useRef(openNow);
  useEffect(() => {
    if (openNow === openedRef.current) return;
    openedRef.current = openNow;
    if (s.current.frame.k !== "now") dispatch({ t: "push", frame: { k: "now" } });
  }, [openNow]);

  /* ---------- what the controls do ---------- */

  const act = useCallback((a: Act) => {
    const { player: pl } = s.current;
    if ("go" in a) {
      setMode("volume");
      dispatch({ t: "push", frame: a.go });
    } else if ("play" in a) {
      pl.play(a.play, a.at, { shuffle: a.shuffle });
      setMode("volume");
      dispatch({ t: "push", frame: { k: "now" } });
    } else if (a.set === "shuffle") pl.toggleShuffle();
    else if (a.set === "repeat") pl.cycleRepeat();
    else setClicker((c) => !c);
  }, []);

  /** Songs for a cover that isn't in the playlist. */
  const look = useCallback((i: number) => {
    if (ALBUMS[i].tracks.length) return;
    setFound((f) => (Array.isArray(f[i]) ? f : { ...f, [i]: "loading" }));
    findAlbum(ALBUMS[i])
      .then((t) => setFound((f) => ({ ...f, [i]: t.length ? t : "none" })))
      .catch(() => setFound((f) => ({ ...f, [i]: "none" })));
  }, []);

  const step = useCallback((d: number) => {
    const { frame: f, items: it, player: pl, mode: m, tracksOf: of } = s.current;
    if (f.k === "list") dispatch({ t: "step", d, n: it.length });
    else if (f.k === "flow") {
      const t = of(f.i);
      dispatch({ t: "step", d, n: f.flipped ? (Array.isArray(t) ? t.length : 0) : ALBUMS.length });
    } else if (f.k === "photos") dispatch({ t: "step", d, n: PHOTOS.length });
    else if (f.k === "now" && pl.track) {
      if (m === "scrub" || pl.volumeLocked) {
        pl.seekBy(d * 0.75);
        later("mode", 4000, () => setMode("volume"));
      } else {
        pl.nudgeVolume(d * 0.035);
        setVolumeUp(true);
        later("volume", 1600, () => setVolumeUp(false));
      }
    }
  }, [later]);

  const choose = useCallback((i?: number) => {
    const { frame: f, items: it, player: pl, mode: m, tracksOf: of } = s.current;
    if (f.k === "list") {
      const n = i ?? f.sel;
      if (i !== undefined) dispatch({ t: "pick", i });
      if (it[n]) act(it[n].act);
    } else if (f.k === "flow") {
      if (!f.flipped) {
        if (i !== undefined && i !== f.i) return dispatch({ t: "pick", i });
        look(f.i);
        dispatch({ t: "flip", on: true });
      } else {
        const t = of(f.i);
        if (Array.isArray(t)) act({ play: t, at: i ?? f.sel });
        else dispatch({ t: "flip", on: false });
      }
    } else if (f.k === "photos") {
      if (i !== undefined) dispatch({ t: "pick", i });
      dispatch({ t: "photo", full: !f.full });
    } else if (f.k === "brick" || f.k === "quiz") game.current?.press();
    else if (f.k === "now" && pl.track) {
      setVolumeUp(false);
      setMode(m === "volume" ? "scrub" : "volume");
      if (m === "volume") later("mode", 4000, () => setMode("volume"));
    }
  }, [act, later, look]);

  const press = useCallback((k: Key) => {
    const { frame: f, player: pl } = s.current;
    if (k === "center") return choose();
    if (k === "menu") {
      if (f.k === "flow" && f.flipped) dispatch({ t: "flip", on: false });
      else if (f.k === "photos" && f.full) dispatch({ t: "photo", full: false });
      else dispatch({ t: "pop" });
    } else if (k === "play") {
      if (pl.track) pl.toggle();
      else {
        const cur = f.k === "list" ? s.current.items[f.sel]?.act : undefined;
        act(cur && "play" in cur ? cur : { play: TRACKS, at: 0 });
      }
    } else if ((f.k === "photos" && f.full) || !pl.track) step(k === "next" ? 1 : -1);
    else if (k === "next") pl.next();
    else pl.prev();
  }, [act, choose, step]);

  /** Holding a button does something else, as it always did. */
  const hold = useCallback((k: Key) => {
    if (k === "menu") dispatch({ t: "home" });
    else if (k === "play") {
      s.current.player.pause();
      setAsleep(true);
    } else if (k !== "center" && s.current.player.track) {
      const wind = () => {
        s.current.player.seekBy(k === "next" ? 1 : -1);
        later("wind", 130, wind);
      };
      wind();
    } else return false;
    return true;
  }, [later]);

  /* ---------- the wheel ---------- */

  const grip = useRef({ on: false, key: "center" as Key, angle: 0, spun: 0, acc: 0, at: 0, speed: 0, held: false, woke: false });

  const aim = (e: PointerEvent) => {
    const r = wheel.current!.getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2;
    const dy = e.clientY - r.top - r.height / 2;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    const inner = Math.hypot(dx, dy) < (r.width / 2) * BUTTON;
    const key: Key = inner ? "center" : angle >= -135 && angle < -45 ? "menu" : angle >= -45 && angle < 45 ? "next" : angle >= 45 && angle < 135 ? "play" : "prev";
    return { angle, key };
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault(); // no text selection; focus is given by hand below
    const device = e.currentTarget.parentElement;
    if (device) {
      device.dataset.pointer = ""; // no focus ring for fingers and mice
      device.focus({ preventScroll: true });
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    wakeClicker();
    onTouched();
    const { angle, key } = aim(e);
    const woke = s.current.asleep;
    if (woke) setAsleep(false);
    grip.current = { on: true, key, angle, spun: 0, acc: 0, at: e.timeStamp, speed: 0, held: false, woke };
    setPressed(key);
    if (!woke) later("hold", HOLD_MS, () => { grip.current.held = hold(key); });
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = grip.current;
    if (!g.on || g.key === "center" || g.held || g.woke) return;
    const { angle } = aim(e);
    const d = delta(angle, g.angle);
    g.angle = angle;
    g.spun += Math.abs(d);
    g.acc += d;
    if (g.spun < 8) return;
    window.clearTimeout(timers.current.hold);
    setPressed(null);
    const f = s.current.frame;
    if (f.k === "brick" || f.k === "quiz") {
      game.current?.spin(d);
      return;
    }
    const ms = Math.max(1, e.timeStamp - g.at);
    g.at = e.timeStamp;
    g.speed = g.speed * 0.8 + (Math.abs(d) / ms) * 1000 * 0.2; // degrees a second
    const notches = Math.trunc(g.acc / NOTCH);
    if (!notches) return;
    g.acc -= notches * NOTCH;
    // long lists speed up the faster you spin
    const long = f.k === "list" && s.current.items.length > 30;
    const gear = !long ? 1 : g.speed > 900 ? 6 : g.speed > 600 ? 3 : g.speed > 380 ? 2 : 1;
    if (gear > 1) {
      setFast(true);
      later("fast", 500, () => setFast(false));
    }
    step(notches * gear);
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const g = grip.current;
    if (!g.on) return;
    g.on = false;
    window.clearTimeout(timers.current.hold);
    window.clearTimeout(timers.current.wind);
    setPressed(null);
    if (e.type === "pointercancel" || g.held || g.woke || g.spun >= 8) return;
    press(g.key);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const own = e.target === e.currentTarget;
    delete e.currentTarget.dataset.pointer;
    const f = s.current.frame;
    const gaming = f.k === "brick" || f.k === "quiz";
    const arrow = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    let run: (() => void) | undefined;
    if (arrow && gaming) run = () => game.current?.spin(arrow * (f.k === "brick" ? 12 : 20));
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") run = () => step(arrow!);
    else if (e.key === "ArrowRight") run = () => press("next");
    else if (e.key === "ArrowLeft") run = () => press("prev");
    else if (e.key === "Enter" && own) run = () => press("center");
    else if (e.key === " " && own) run = () => press(gaming ? "center" : "play");
    else if (e.key === "Escape" || e.key === "Backspace") run = () => press("menu");
    if (!run) return;
    e.preventDefault();
    wakeClicker();
    onTouched();
    if (s.current.asleep) setAsleep(false);
    else run();
  };

  /* ---------- the demo: a finger circling until someone takes over ---------- */

  const showing = demo && active && !still;
  useEffect(() => {
    if (!showing) return;
    let raf = 0, t0 = 0, at = 0;
    const STEPS = 4, SWEEP = 150, CYCLE = 5600;
    const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
    const part = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
    const run = (now: number) => {
      t0 ||= now;
      const t = (now - t0) % CYCLE;
      const p = part(t, 500, 2400) - part(t, 3200, 5000);
      if (finger.current) finger.current.style.transform = `rotate(${-75 + p * SWEEP}deg)`;
      const n = Math.round(p * STEPS);
      if (n !== at) {
        at = n;
        dispatch({ t: "pick", i: n });
      }
      raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [showing]);

  const screenProps = (f: Frame, live: boolean) => ({
    frame: f,
    items: live ? items : f.k === "list" ? itemsFor(f.id, settings) : [],
    player,
    fast: live && fast,
    scrubbing: mode === "scrub",
    volumeUp,
    flipTracks: f.k === "flow" ? tracksOf(f.i) : ("none" as const),
    still: still || !active,
    active: active && !asleep && live,
    game,
    onPick: (i: number) => {
      wakeClicker();
      onTouched();
      if (live) choose(i);
    },
  });

  const spoken =
    frame.k === "list" ? `${frame.title}: ${items[frame.sel]?.label ?? ""} ${items[frame.sel]?.value ?? ""}`
    : frame.k === "now" && player.track ? `Now playing: ${player.track.title} by ${player.track.artist}`
    : frame.k === "flow" ? `${ALBUMS[frame.i].title} by ${ALBUMS[frame.i].artist}`
    : frame.k === "photos" ? PHOTOS[frame.i].title
    : frame.k === "quiz" ? "Music Quiz" : frame.k === "brick" ? "Brick" : "About";

  const game2 = nav.prev && (nav.prev.k === "brick" || nav.prev.k === "quiz");
  const keys: [Key, string][] = [["menu", "Menu"], ["prev", "Previous"], ["center", "Select"], ["next", "Next"], ["play", "Play or pause"]];

  return (
    <div
      className={css.ipod}
      tabIndex={0}
      role="group"
      aria-label="iPod. Arrow keys scroll, Enter picks, Escape goes back, Space plays."
      onKeyDown={onKeyDown}
      onBlur={(e) => { delete e.currentTarget.dataset.pointer; }}
      data-demo={showing || undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={css.body_} src="/images/ipod/body.webp" alt="" width={1100} height={1793} draggable={false} />

      <div className={css.lcd} onClick={() => asleep && setAsleep(false)}>
        {nav.prev && !game2 && (
          <div key={`out${nav.seq}`} className={css.pane} data-move={nav.dir > 0 ? "out-left" : "out-right"} aria-hidden>
            <Screen {...screenProps(nav.prev, false)} />
          </div>
        )}
        <div
          key={nav.seq}
          className={css.pane}
          data-move={nav.seq ? (nav.dir > 0 ? "in-right" : "in-left") : undefined}
          onAnimationEnd={(e) => e.target === e.currentTarget && dispatch({ t: "settled" })}
        >
          <Screen {...screenProps(frame, true)} />
        </div>
        <div className={css.sleep} data-on={asleep || undefined} />
      </div>
      <div className={css.glass} aria-hidden />

      <div
        ref={wheel}
        className={css.wheel}
        data-pressed={pressed ?? undefined}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div className={css.shade} aria-hidden />
        <div className={css.finger} ref={finger} aria-hidden><i /></div>
        {/* The printed buttons, for keyboards and screen readers. Pointers go
            straight to the wheel, which works out what was pressed. */}
        {keys.map(([k, label]) => (
          <button key={k} type="button" data-key={k} aria-label={label} onClick={() => { wakeClicker(); onTouched(); press(k); }} />
        ))}
      </div>

      <p className="sr-only" aria-live="polite">{demo ? "" : spoken}</p>
    </div>
  );
}
