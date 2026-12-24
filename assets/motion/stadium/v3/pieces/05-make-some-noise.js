/**
 * Make Some Noise, then Defense. A sound meter the width of the end zone comes
 * up out of the turf on a two-a-second beat with NOISE in front of it. Later the
 * words drop, the meter jumps to the top and DEFENSE punches through it.
 * Only size and height keep the beat. Brightness never does.
 */
import { E, HIT, clamp, kick, lerp, prog, pulse, slam } from "../page/time.js";
import { FLOOR, LIVE, inScene, raysLeave } from "../page/stage.js";
import { beat, director, drop, fly, flyer, lowerThird, paint, press, rise, sink } from "../page/build.js";

const UP2 = 0.92, DOWN = 4.42, DEF = 5.1, EM = 5.56, OUT = 7.1;

const piece = {
  id: "05", slug: "make-some-noise", title: "Make Some Noise / Defense", loopAt: 2.3,
  seconds: { full: 8, loop: 4, overlay: 6 },
  use: "Defense on the field. The crowd prompt.",
  marks: "Clawed (LRHS Clawed.svg)",
  keys: { full: [0.62, 3.2, 6.3], loop: [0, 1.3, 2.6], overlay: [0.42, 2.6, 5.35] },
  holds: { full: [[1.5, 4.4], [6.1, 7.0]], overlay: [[1.0, 5.0]] },

  full(S, clock) {
    const { T } = S, P = paint(T), c1 = 340, c2 = 172, g1 = 48, L = 4;
    const noise = S.word("NOISE", { cap: c1, depth: 130, ...P.red }), make = S.word("MAKE SOME", { cap: c2, depth: 90, ...P.red }), def = flyer(S, "DEFENSE", 240, P.red, 120);
    const claw = S.mark("LRHS Clawed.svg", { height: 520, depth: 84, side: T.deep }), xs = Array.from({ length: 25 }, (_, i) => (i - 12) * 122), bars = S.meter(xs);
    const dust = [S.chalk(56, { seed: 11, width: 1400, size: 180 }), S.chalk(56, { seed: 12, width: 1700, size: 180 })], run = director(S, clock, { mid: [LIVE], out: OUT });
    return {
      words: [make, noise, def], marks: [claw], size: c2,
      update(t) {
        const c = clock.at(t), late = clock.ends && t > DOWN, [kx, ky] = kick(t, [[HIT, 12], [UP2, 22], ...(clock.ends ? [[DEF, 26], [EM, 14]] : [])]), D = S.drift(c, 90, 16), cam = { ...D, x: kx, y: ky, zoom: 1 - 0.010 * (late ? pulse(t, DEF, 0.05, 4) : 0) }, sc = run(t, cam);
        if (inScene(sc, 1, noise, make, ...def.all, claw, bars, ...dust)) {
          /* the meter: low, full by 1.4 s, then right up for DEFENSE and back to half behind it */
          const up = 0.35 + 0.65 * E.io3(prog(t, 0.6, 1.6)), jump = clock.ends ? E.out3(prog(t, DEF - 0.36, DEF - 0.04)) * (1 - E.io3(prog(t, DEF, DEF + 0.7))) : 0, rest = clock.ends ? 1 - 0.42 * E.io3(prog(t, DEF, DEF + 0.7)) : 1;
          bars.at(xs.map((x, i) => { const edge = 0.74 + 0.26 * Math.abs(x) / 1464, on = slam(t, 0.12, HIT, { over: 0.06 }); return on * lerp(1010 * edge * up * rest * beat(t, i, L), 880 * edge, jump); }));
          if (!late || t < DEF - 0.2) {
            const l1 = rise(make, t, 0.10, HIT), l2 = rise(noise, t, 0.58, UP2), b = beat(t, 40, L, { low: 1 }), s = 1 + 0.022 * c.env * (b - 0.72) / 0.28; let y = FLOOR + (c1 + g1) * l2;
            if (late) { y = FLOOR + (c1 + g1) * (1 - sink(noise, t, DOWN, DOWN + 0.26)); sink(make, t, DOWN + 0.14, DOWN + 0.36); }
            noise.scale.setScalar(s); noise.position.y = FLOOR; make.position.y = y + c1 * (s - 1) * l2; def.all.forEach((q) => { q.opacity = 0; }); claw.opacity = 0; void l1;
            S.standing(-noise.width / 2, noise.width / 2, 0.8 * prog(t, 0.2, 0.4) * (late ? 1 - prog(t, DOWN + 0.1, DOWN + 0.4) : 1), sc.side(1));
          } else {
            noise.opacity = make.opacity = 0; const d = press(t, EM, 14); fly(def, t, DEF - 0.32, DEF, FLOOR - d); drop(claw, t, EM, FLOOR + 240 + 44 - d);
            S.standing(-def.width / 2, def.width / 2, 0.8 * prog(t, DEF - 0.05, DEF), sc.side(1)); S.backlight(0, 150, 470, 0.7 * E.out3(prog(t, EM - 0.05, EM + 0.4)), sc.side(1));
          }
          S.sweep(clock.sweep(t, [[1.3, 2.1], ...(clock.ends ? [[5.9, 6.8]] : [])]), 1);
          const q = clock.settle(t, UP2); S.ring(0, 0, 0, t - HIT, 0.8 * q); S.ring(1, 0, 0, t - UP2, 1.3 * q); if (late) S.ring(2, 0, 0, t - DEF, 1.5); dust[0].at(q > 0 ? t - UP2 + 0.2 : -1, 0.9 * q); dust[1].at(late ? t - DEF : -1, 1);
          S.e.post.rays = 0.06 * clamp(up) + (late ? 0.26 * pulse(t, DEF - 0.02, 0.05, 2) : 0.18 * q * pulse(t, UP2, 0.05, 2)); S.e.post.rayY = -60; S.e.post.rayR = 420; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "MAKE SOME", cap: 132 }, { text: "NOISE", cap: 152 }], mark: "LRHS Clawed.svg" }),
};
export default piece;
