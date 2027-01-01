"use client";

import { useEffect, useRef, type RefObject } from "react";

/** What the click wheel can do to whichever game is on screen. */
export type GameApi = { spin: (deltaDeg: number) => void; press: () => void };

const COLS = 9;
const ROWS = 5;
const ROW_COLORS = ["#e5484d", "#f2922f", "#f0c330", "#4cb960", "#3f8cf0"];

/* Geometry on the iPod's own 320 x 216 pixel stage (the screen under the
 * title bar). Everything is drawn in these units and scaled to fit. */
const W = 320, H = 216;
const WALL_TOP = 30, BRICK_H = 11, GAP = 3;
const BRICK_W = (W - GAP * (COLS + 1)) / COLS;
const PADDLE_W = 52, PADDLE_H = 6, PADDLE_Y = H - 16;
const R = 3.6;

/**
 * Brick. All game state lives in the effect, so nothing re-renders per frame.
 * The paddle follows the wheel; the middle button serves, pauses and restarts.
 */
export function BrickGame({ apiRef, active }: { apiRef: RefObject<GameApi | null>; active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    activeRef.current = active;
    if (active) wakeRef.current();
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const fit = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);

    type Mode = "serve" | "run" | "paused" | "over";
    let mode: Mode = "serve";
    let paddle = W / 2;
    let ball = { x: W / 2, y: PADDLE_Y - R, vx: 0, vy: 0 };
    let bricks: boolean[] = [];
    let score = 0, lives = 3, level = 1;

    const serve = () => {
      ball = { x: paddle, y: PADDLE_Y - R, vx: 0, vy: 0 };
      mode = "serve";
    };
    const wall = () => { bricks = Array<boolean>(COLS * ROWS).fill(true); };
    const fresh = () => { score = 0; lives = 3; level = 1; wall(); serve(); };
    fresh();

    apiRef.current = {
      spin: (d) => {
        if (mode === "paused" || mode === "over") return;
        paddle = Math.min(W - PADDLE_W / 2, Math.max(PADDLE_W / 2, paddle + d * 1.35));
      },
      press: () => {
        if (mode === "serve") {
          const sp = 150 + level * 18;
          ball.vx = sp * 0.5 * (paddle < W / 2 ? 1 : -1);
          ball.vy = -sp * 0.866;
          mode = "run";
        } else if (mode === "run") mode = "paused";
        else if (mode === "paused") mode = "run";
        else fresh();
      },
    };

    const rect = (i: number) => ({
      x: GAP + (i % COLS) * (BRICK_W + GAP),
      y: WALL_TOP + Math.floor(i / COLS) * (BRICK_H + GAP),
    });

    const move = (dt: number) => {
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      if (ball.x < R) { ball.x = R; ball.vx = Math.abs(ball.vx); }
      if (ball.x > W - R) { ball.x = W - R; ball.vx = -Math.abs(ball.vx); }
      if (ball.y < 22 + R) { ball.y = 22 + R; ball.vy = Math.abs(ball.vy); }
      if (ball.vy > 0 && ball.y > PADDLE_Y - R && ball.y < PADDLE_Y + PADDLE_H && Math.abs(ball.x - paddle) < PADDLE_W / 2 + R) {
        // where it lands on the paddle steers it
        const sp = Math.hypot(ball.vx, ball.vy);
        const ang = ((ball.x - paddle) / (PADDLE_W / 2)) * 1.05;
        ball.vx = Math.sin(ang) * sp;
        ball.vy = -Math.cos(ang) * sp;
        ball.y = PADDLE_Y - R;
      }
      if (ball.y > H + R) {
        lives -= 1;
        if (lives) serve(); else mode = "over";
        return;
      }
      for (let i = 0; i < bricks.length; i++) {
        if (!bricks[i]) continue;
        const b = rect(i);
        if (ball.x <= b.x - R || ball.x >= b.x + BRICK_W + R || ball.y <= b.y - R || ball.y >= b.y + BRICK_H + R) continue;
        bricks[i] = false;
        score += ROWS - Math.floor(i / COLS);
        const dx = Math.min(ball.x - b.x + R, b.x + BRICK_W + R - ball.x);
        const dy = Math.min(ball.y - b.y + R, b.y + BRICK_H + R - ball.y);
        if (dx < dy) ball.vx = -ball.vx; else ball.vy = -ball.vy;
        break;
      }
      if (bricks.every((b) => !b)) { level += 1; wall(); serve(); }
    };

    const font = getComputedStyle(canvas).fontFamily;
    const text = (s: string, x: number, y: number, size: number, align: CanvasTextAlign, weight = 600) => {
      ctx.font = `${weight} ${size}px ${font}`;
      ctx.textAlign = align;
      ctx.fillText(s, x, y);
    };

    const draw = () => {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#eef3f9");
      bg.addColorStop(1, "#c9d6e6");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      ctx.textBaseline = "middle";
      ctx.fillStyle = "#26303d";
      text(String(score), 8, 12, 12, "left");
      text(`Level ${level}`, W / 2, 12, 12, "center");
      for (let i = 0; i < lives; i++) {
        ctx.beginPath();
        ctx.arc(W - 11 - i * 12, 12, R, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(38,48,61,.18)";
      ctx.fillRect(0, 21, W, 1);

      bricks.forEach((on, i) => {
        if (!on) return;
        const b = rect(i);
        ctx.fillStyle = ROW_COLORS[Math.floor(i / COLS)];
        ctx.fillRect(b.x, b.y, BRICK_W, BRICK_H);
        ctx.fillStyle = "rgba(255,255,255,.35)";
        ctx.fillRect(b.x, b.y, BRICK_W, 2);
        ctx.fillStyle = "rgba(0,0,0,.18)";
        ctx.fillRect(b.x, b.y + BRICK_H - 1.5, BRICK_W, 1.5);
      });

      ctx.fillStyle = "#26303d";
      ctx.beginPath();
      ctx.roundRect(paddle - PADDLE_W / 2, PADDLE_Y, PADDLE_W, PADDLE_H, 3);
      ctx.fill();
      if (mode !== "over") {
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, R, 0, 7);
        ctx.fill();
      }

      if (mode !== "run") {
        const [big, small] =
          mode === "serve" ? ["Press the middle to serve", "Spin the wheel to move"]
          : mode === "paused" ? ["Paused", "Press the middle to keep going"]
          : [`Game over: ${score}`, "Press the middle to play again"];
        text(big, W / 2, 132, 15, "center", 700);
        ctx.fillStyle = "rgba(38,48,61,.7)";
        text(small, W / 2, 151, 11.5, "center", 500);
      }
    };

    let raf = 0, last = 0;
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.03, (now - last) / 1000);
      last = now;
      if (!activeRef.current && mode === "run") mode = "paused";
      if (mode === "serve") ball.x = paddle;
      if (mode === "run") { move(dt / 2); if (mode === "run") move(dt / 2); }
      draw();
      if (activeRef.current) raf = requestAnimationFrame(frame);
    };
    wakeRef.current = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    wakeRef.current();

    return () => {
      cancelAnimationFrame(raf);
      wakeRef.current = () => {};
      ro.disconnect();
      apiRef.current = null;
    };
  }, [apiRef]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
