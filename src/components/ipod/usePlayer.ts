"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { Track } from "./library";

export type Repeat = "Off" | "One" | "All";

function shuffled<T>(list: T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** The music side of the iPod: one <audio>, a queue, shuffle and repeat. */
export function usePlayer(audioRef: RefObject<HTMLAudioElement | null>) {
  const [queue, setQueue] = useState<Track[]>([]);
  const [qi, setQi] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [volume, setVol] = useState(0.7);
  // iPhones don't let a page set the volume; the wheel scrubs there instead.
  const [volumeLocked, setVolumeLocked] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<Repeat>("All");
  const [failed, setFailed] = useState(false);

  const s = useRef({ queue, qi, shuffle, repeat });
  useEffect(() => {
    s.current = { queue, qi, shuffle, repeat };
  });

  const load = useCallback(
    (list: Track[], i: number) => {
      const a = audioRef.current;
      if (!a || !list[i]) return;
      s.current = { ...s.current, queue: list, qi: i };
      setQueue(list);
      setQi(i);
      setTime(0);
      setDur(0);
      setFailed(false);
      a.src = list[i].src;
      a.play().catch((e: unknown) => {
        // AbortError just means the next song was picked before this one began
        if (!(e instanceof DOMException && e.name === "AbortError")) setPlaying(false);
      });
    },
    [audioRef],
  );

  /** Play `list` from `i`. With shuffle on, the chosen song leads. */
  const play = useCallback(
    (list: Track[], i: number, opts?: { shuffle?: boolean }) => {
      if (opts?.shuffle) {
        setShuffle(true);
        load(shuffled(list), 0);
      } else if (s.current.shuffle) {
        load([list[i], ...shuffled(list.filter((_, n) => n !== i))], 0);
      } else load(list, i);
    },
    [load],
  );

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a || !s.current.queue.length) return;
    if (a.paused) a.play().catch(() => setPlaying(false));
    else a.pause();
  }, [audioRef]);

  const pause = useCallback(() => audioRef.current?.pause(), [audioRef]);

  const next = useCallback(() => {
    const { queue: q, qi: i } = s.current;
    if (q.length) load(q, (i + 1) % q.length);
  }, [load]);

  /** Back to the start of the song, or the one before if it only just began. */
  const prev = useCallback(() => {
    const { queue: q, qi: i } = s.current;
    const a = audioRef.current;
    if (!a || !q.length) return;
    if (a.currentTime > 3) {
      a.currentTime = 0;
      setTime(0);
    } else load(q, (i - 1 + q.length) % q.length);
  }, [audioRef, load]);

  const seekBy = useCallback(
    (secs: number) => {
      const a = audioRef.current;
      if (!a || !a.duration) return;
      a.currentTime = Math.min(a.duration - 0.2, Math.max(0, a.currentTime + secs));
      setTime(a.currentTime);
    },
    [audioRef],
  );

  const nudgeVolume = useCallback(
    (d: number) => {
      const a = audioRef.current;
      if (!a) return;
      const v = Math.min(1, Math.max(0, a.volume + d));
      a.volume = v;
      if (Math.abs(a.volume - v) > 0.01) setVolumeLocked(true);
      else setVol(v);
    },
    [audioRef],
  );

  const toggleShuffle = useCallback(() => {
    const { queue: q, qi: i, shuffle: on } = s.current;
    if (!on && q.length) {
      // keep the current song going and shuffle what's left behind it
      const rest = shuffled(q.filter((_, n) => n !== i));
      setQueue([q[i], ...rest]);
      setQi(0);
    }
    setShuffle(!on);
  }, []);

  const cycleRepeat = useCallback(() => setRepeat((r) => (r === "All" ? "One" : r === "One" ? "Off" : "All")), []);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = 0.7;
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    const meta = () => setDur(a.duration || 0);
    const time = () => setTime((t) => (Math.floor(t) === Math.floor(a.currentTime) ? t : a.currentTime));
    const err = () => {
      setFailed(true);
      setPlaying(false);
    };
    const ended = () => {
      const { queue: q, qi: i, repeat: r } = s.current;
      if (r === "One") load(q, i);
      else if (i < q.length - 1 || r === "All") load(q, (i + 1) % q.length);
    };
    a.addEventListener("play", on);
    a.addEventListener("pause", off);
    a.addEventListener("loadedmetadata", meta);
    a.addEventListener("timeupdate", time);
    a.addEventListener("error", err);
    a.addEventListener("ended", ended);
    return () => {
      a.removeEventListener("play", on);
      a.removeEventListener("pause", off);
      a.removeEventListener("loadedmetadata", meta);
      a.removeEventListener("timeupdate", time);
      a.removeEventListener("error", err);
      a.removeEventListener("ended", ended);
      a.pause();
    };
  }, [audioRef, load]);

  const track = queue[qi] as Track | undefined;

  /* Keyboard media keys and the phone's lock screen. */
  useEffect(() => {
    if (!track || !("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    ms.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist,
      album: track.album,
      artwork: [{ src: new URL(track.art, window.location.href).href }],
    });
    ms.setActionHandler("play", toggle);
    ms.setActionHandler("pause", toggle);
    ms.setActionHandler("nexttrack", next);
    ms.setActionHandler("previoustrack", prev);
    return () => {
      ms.metadata = null;
      for (const k of ["play", "pause", "nexttrack", "previoustrack"] as const) ms.setActionHandler(k, null);
    };
  }, [track, toggle, next, prev]);

  return useMemo(
    () => ({
      track, queue, qi, playing, time, dur, volume, volumeLocked, shuffle, repeat, failed,
      play, toggle, pause, next, prev, seekBy, nudgeVolume, toggleShuffle, cycleRepeat,
    }),
    [track, queue, qi, playing, time, dur, volume, volumeLocked, shuffle, repeat, failed,
      play, toggle, pause, next, prev, seekBy, nudgeVolume, toggleShuffle, cycleRepeat],
  );
}

export type Player = ReturnType<typeof usePlayer>;
