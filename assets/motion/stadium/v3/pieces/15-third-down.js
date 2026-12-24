/**
 * 3rd Down. The crowd prompt before the snap. A 3 as tall as the board lands at
 * 0.40 s; it drops back into 3RD, DOWN comes up beneath it (1.36 s) and the
 * noise meter climbs at both edges and keeps climbing.
 */
import { E, HIT, kick, lerp, prog, pulse, slam } from "../page/time.js";
import { FLOOR, LIVE, inScene, raysLeave } from "../page/stage.js";
import { beat, director, fly, flyer, lowerThird, paint, rise } from "../page/build.js";

const BACK = 0.92, UP = 1.36, OUT = 7.1;

const piece = {
  id: "15", slug: "third-down", title: "3rd Down", loopAt: 3.0,
  seconds: { full: 8, loop: 4, overlay: 6 },
  use: "Third down on defense. Get the crowd up.",
  marks: "None: the number is the mark",
  keys: { full: [0.5, 1.2, 4.6], loop: [0, 1.3, 2.6], overlay: [0.42, 2.6, 5.35] },
  holds: { full: [[2.0, 7.0]], overlay: [[1.0, 5.0]] },

  full(S, clock) {
    const { T } = S, P = paint(T), cap = 372, gap = 46, huge = 860, L = 4, LW = S.type.layout("3RD", cap).width;
    const three = flyer(S, "3", huge, P.red, 300), rd = S.word("RD", { cap, depth: 130, ...P.red }), down = S.word("DOWN", { cap, depth: 130, ...P.red }), k = cap / huge, x3 = -LW / 2 + (three.width * k) / 2, xr = LW / 2 - rd.width / 2, yTop = FLOOR + cap + gap;
    const xs = [-1300, -1190, -1080, -970, 970, 1080, 1190, 1300], bars = S.meter(xs, { z: -330, w: 86, hotFrom: 600 }), wide = Array.from({ length: 17 }, (_, i) => (i - 8) * 150), back = S.meter(wide, { z: -1500, w: 104, color: "#084A2C", cap: "#1F7049", hot: "#1F7049" });
    const dust = [S.chalk(60, { seed: 27, width: 900, size: 220 }), S.chalk(60, { seed: 28, width: 1500, size: 190 })], run = director(S, clock, { mid: [LIVE], out: OUT });
    return {
      words: [three, rd, down], marks: [], size: cap,
      update(t) {
        const c = clock.at(t), [kx, ky] = kick(t, [[HIT, 26], [UP, 24]]), D = S.drift(c, 100, 16), cam = { ...D, x: kx, y: ky, zoom: 1 - 0.012 * pulse(t, UP, 0.05, 4) }, sc = run(t, cam);
        if (inScene(sc, 1, ...three.all, rd, down, bars, back, ...dust)) {
          const m = E.io3(prog(t, BACK - 0.14, UP - 0.06)), lead = rise(down, t, UP - 0.34, UP), y0 = FLOOR - 8; fly(three, t, 0.08, HIT, y0); three.all.forEach((g) => { g.scale.setScalar(lerp(1, k, m)); });
          three.position.x = lerp(0, x3, m); three.position.y = lerp(y0, yTop, m) + (t > UP ? (lead - 1) * (cap + gap) : 0);
          const p = slam(t, BACK + 0.06, UP, { over: 0.03 }); rd.position.set(lerp(x3 + 80, xr, Math.min(p, 1.03)), yTop + (t > UP ? (lead - 1) * (cap + gap) : 0), lerp(-900, 0, Math.min(1, p))); rd.opacity = prog(t, BACK + 0.06, BACK + 0.16);
          const up = E.io3(prog(t, 0.7, 2.6)) * lerp(0.86, 1, 0.5 - 0.5 * Math.cos(c.phi)); bars.at(xs.map((x, i) => 930 * up * beat(t, i, L, { low: 0.6 }))); back.at(wide.map((x, i) => 640 * up * beat(t, i + 11, L)));
          const b = beat(t, 40, L, { low: 1 }), s = 1 + 0.016 * c.env * (b - 0.72) / 0.28; if (t > UP + 0.5) { down.scale.setScalar(s); three.scale.setScalar(k * s); rd.scale.setScalar(s); three.position.x = x3 * s; rd.position.x = xr * s; three.position.y = rd.position.y = FLOOR + (cap + gap) * s; } else { down.scale.setScalar(1); rd.scale.setScalar(1); }
          S.sweep(clock.sweep(t, [[1.8, 2.6]]), 1); const q = clock.settle(t, UP); S.ring(0, 0, 0, t - HIT, 1.4 * q); S.ring(1, 0, 0, t - UP, 1.4 * q); dust[0].at(t - HIT, 1); dust[1].at(q > 0 ? t - UP + 0.2 : -1, 0.9 * q);
          const hw = lerp(three.width / 2, down.width / 2, m); S.standing(-hw, hw, 0.8 * prog(t, 0.34, HIT), sc.side(1)); S.e.post.rays = 0.10 * E.out3(prog(t, HIT, HIT + 0.3)) + 0.26 * q * pulse(t, HIT - 0.02, 0.05, 2.4); S.e.post.rayY = 0; S.e.post.rayR = 440; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "3RD DOWN", cap: 146 }], mark: "LRHS Clawed.svg" }),
};
export default piece;
