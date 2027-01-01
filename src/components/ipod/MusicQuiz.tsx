"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { TRACKS, type Track } from "./library";
import type { GameApi } from "./BrickGame";
import css from "./ipod.module.css";

const ROUNDS = 10;
const SECONDS = 10;
type Round = { answer: Track; options: Track[] };

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

function deal(used: Set<string>): Round {
  const answer = pick(TRACKS.filter((t) => !used.has(t.title)));
  used.add(answer.title);
  const options = [answer];
  while (options.length < 4) {
    const t = pick(TRACKS);
    if (!options.some((o) => o.title === t.title)) options.push(t);
  }
  return { answer, options: options.sort(() => Math.random() - 0.5) };
}

type Phase = "intro" | "loading" | "guess" | "shown" | "done" | "failed";

/** Music Quiz: a clip plays, name the song before the clock runs out. */
export function MusicQuiz({ apiRef, active, volume, onStart }: { apiRef: RefObject<GameApi | null>; active: boolean; volume: number; onStart: () => void }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [round, setRound] = useState<Round | null>(null);
  const [n, setN] = useState(0);
  const [sel, setSel] = useState(0);
  const [score, setScore] = useState(0);
  const [right, setRight] = useState(0);
  const [left, setLeft] = useState(SECONDS);
  const audio = useRef<HTMLAudioElement>(null);
  const used = useRef(new Set<string>());
  const turn = useRef(0);

  const ask = useCallback((num: number) => {
    const r = deal(used.current);
    setRound(r);
    setN(num);
    setSel(0);
    setLeft(SECONDS);
    setPhase("loading");
    const a = audio.current;
    if (!a) return;
    a.src = r.answer.src;
    a.play().catch((e: unknown) => {
      if (!(e instanceof DOMException && e.name === "AbortError")) setPhase("failed");
    });
  }, []);

  const start = useCallback(() => {
    onStart();
    used.current.clear();
    setScore(0);
    setRight(0);
    ask(1);
  }, [ask, onStart]);

  /** Show the answer for a moment, then move on. */
  const reveal = useCallback((choice: number | null) => {
    if (!round) return;
    setPhase("shown");
    setSel(choice ?? -1);
    if (choice !== null && round.options[choice] === round.answer) {
      setScore((s) => s + Math.ceil(left) * 10);
      setRight((c) => c + 1);
    }
  }, [round, left]);

  useEffect(() => {
    if (phase !== "shown") return;
    const id = window.setTimeout(() => {
      if (n < ROUNDS) ask(n + 1);
      else {
        audio.current?.pause();
        setPhase("done");
      }
    }, 1700);
    return () => window.clearTimeout(id);
  }, [phase, n, ask]);

  /* The clock only runs while the clip does. */
  useEffect(() => {
    if (phase !== "guess" || !active) return;
    const id = window.setInterval(() => setLeft((l) => Math.max(0, l - 0.1)), 100);
    return () => window.clearInterval(id);
  }, [phase, active]);

  useEffect(() => {
    if (phase !== "guess" || left > 0) return;
    const id = window.setTimeout(() => reveal(null), 0);
    return () => window.clearTimeout(id);
  }, [phase, left, reveal]);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    a.volume = volume;
    if (!active) a.pause();
    else if (phase === "guess" && a.paused) void a.play().catch(() => {});
  }, [active, phase, volume]);

  useEffect(() => {
    apiRef.current = {
      spin: (d) => {
        if (phase !== "guess" && phase !== "loading") return;
        turn.current += d;
        const steps = Math.trunc(turn.current / 20);
        if (!steps) return;
        turn.current -= steps * 20;
        setSel((s) => Math.min(3, Math.max(0, s + steps)));
      },
      press: () => {
        if (phase === "intro" || phase === "done" || phase === "failed") start();
        else if (phase === "guess") reveal(sel);
      },
    };
    return () => { apiRef.current = null; };
  }, [apiRef, phase, sel, start, reveal]);

  const answering = phase === "guess" || phase === "loading" || phase === "shown";
  return (
    <div className={css.quiz}>
      <audio ref={audio} onPlaying={() => setPhase((p) => (p === "loading" ? "guess" : p))} onError={() => setPhase("failed")} />
      {answering && round ? (
        <>
          <div className={css.quizTop}>
            <span>{n} of {ROUNDS}</span>
            <span className={css.quizBar}><i style={{ transform: `scaleX(${left / SECONDS})` }} /></span>
            <span>{score}</span>
          </div>
          <ul>
            {round.options.map((o, i) => {
              const state =
                phase === "shown" ? (o === round.answer ? "right" : i === sel ? "wrong" : "rest") : i === sel ? "on" : undefined;
              return (
                <li key={o.src} data-state={state} onClick={() => phase === "guess" && reveal(i)}>
                  <span>{o.title}</span>
                </li>
              );
            })}
          </ul>
          <p className={css.quizFoot}>{phase === "loading" ? "Listen…" : phase === "shown" ? round.answer.artist : "Which song is this?"}</p>
        </>
      ) : (
        <div className={css.quizCard} onClick={start}>
          <strong>{phase === "done" ? `${score} points` : phase === "failed" ? "No sound" : "Music Quiz"}</strong>
          <span>
            {phase === "done" ? `You got ${right} out of ${ROUNDS}.`
              : phase === "failed" ? "The song didn’t load."
              : "Ten songs, ten seconds each."}
          </span>
          <em>{phase === "intro" ? "Press the middle to start" : "Press the middle to play again"}</em>
        </div>
      )}
    </div>
  );
}
