/**
 * Brand filler, for dead time: a slow flight down a dark field past the marks,
 * one every five seconds. Each one gets its moment dead centre, then slides by.
 * Six marks, thirty seconds, and it ends where it began.
 */
import { E, TAU, clamp, prog } from "../page/time.js";
import { FLOOR, LIVE, inScene, raysLeave } from "../page/stage.js";
import { director, lowerThird, march } from "../page/build.js";

const STEP = 3600, EACH = 5, FIRST = 1.2, OUT = 12.1;

const piece = {
  id: "19", slug: "brand-filler", title: "Brand Filler", loopAt: 3.0, travels: true,
  seconds: { full: 13, loop: 30, overlay: 7 },
  use: "Dead time: timeouts, before gates, between quarters. Loop it as long as you like.",
  marks: "Emblem (LRHS Emblem.svg), Mustang (LRHS Mustang.svg), Wordmark (LRHS Wordmark 2.svg), Band Emblem (LRHS Band Emblem.svg), Clawed (LRHS Clawed.svg), Retro Logo (LRHS Retro Logo 2.svg)",
  keys: { full: [1.2, 5.0, 11.2], loop: [3.2, 13.2, 18.2], overlay: [0.5, 3.0, 6.35] },
  holds: { full: [[1.0, 12.0]], overlay: [[1.0, 6.0]] },

  full(S, clock) {
    const { T } = S, list = [["LRHS Emblem.svg", 760], ["LRHS Mustang.svg", 640], ["LRHS Wordmark 2.svg", 640, true], ["LRHS Band Emblem.svg", 760], ["LRHS Clawed.svg", 740], ["LRHS Retro Logo 2.svg", 460, true]], P = STEP * list.length;
    const items = list.map(([f, height, knockout], i) => { const o = S.mark(f, { height, depth: 90, side: T.deep, knockout }), half = o.width / 2; return { o, half, x: (i & 1 ? 1 : -1) * (half + 430), dist: STEP * i, ...(f.includes("Wordmark") && { y: FLOOR + 46 }) }; }); const x0 = items[0].x; items.forEach((m) => { m.x -= x0; });
    const go = march(S, items, { period: P, see: 3250, fade: 800 }), run = director(S, clock, { mid: [LIVE], out: OUT }), X = (k) => items[((k % 6) + 6) % 6].x;
    return {
      words: [], marks: items.map((m) => m.o), size: 200, travels: true,
      update(t) {
        const c = clock.at(t), q = (t - FIRST) / EACH, k = Math.floor(q + 1e-9), f = q - k, d = STEP * (q - (0.80 * Math.sin(TAU * q)) / TAU);
        /* the camera crosses to each mark in turn; it starts and ends square to the field, where the house frame is */
        const on = clock.ends ? E.io3(prog(t, 0, 0.36)) * (1 - E.io3(prog(t, OUT, OUT + 0.42))) : 1, x = X(k) + (X(k + 1) - X(k)) * E.io3(clamp((f - 0.08) / 0.44)), cam = { ...S.drift(c, 60, 14), x: x * on }, sc = run(t, cam);
        S.follow(x * on); S.scroll(d, { sc, period: P, turn: clock.form === "loop" ? (t - clock.loopAt) / clock.L : 0 });
        if (inScene(sc, 1, ...items.map((m) => m.o))) {
          go(d, sc, 1); S.sweep(prog(((t - FIRST) % EACH + EACH) % EACH, 0.15, 1.25) * (t > FIRST ? 1 : 0), 0.9); S.backlight(x, 40, 640, 0.6 * (0.5 + 0.5 * Math.cos(TAU * q)) * on, sc.side(1));
          S.e.post.rays = 0.09 * on * (0.5 + 0.5 * Math.cos(TAU * q)); S.e.post.rayY = 20; S.e.post.rayR = 420; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "LAKEWOOD", cap: 134 }, { text: "RANCH", cap: 150 }], mark: "LRHS Emblem.svg" }),
};
export default piece;
