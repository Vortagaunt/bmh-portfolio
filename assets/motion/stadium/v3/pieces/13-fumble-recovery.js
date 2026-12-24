/**
 * Fumble Recovery. FUMBLE hits the turf at 0.40 s and comes loose, every letter
 * bouncing its own way. At 1.72 s RECOVERY drives up out of the ground beneath
 * them and they snap into line on its back.
 */
import { E, HIT, clamp, kick, lerp, prog, pulse, rng, slam } from "../page/time.js";
import { FLOOR, LIVE, inScene, raysLeave } from "../page/stage.js";
import { director, drop, lowerThird, paint, press, rise } from "../page/build.js";

const DROP = 0.70, SNAP = 1.94, EM = 2.40, OUT = 6.1;

const piece = {
  id: "13", slug: "fumble-recovery", title: "Fumble Recovery", loopAt: 3.9,
  seconds: { full: 7, loop: 6, overlay: 6 },
  use: "Loose ball, Mustangs on it.",
  marks: "Mustang, keylined (LRHS Mustang.svg)",
  keys: { full: [0.5, 1.0, 4.2], loop: [0, 2, 4], overlay: [0.42, 2.6, 5.35] },
  holds: { full: [[2.9, 6.0]], overlay: [[1.0, 5.0]] },

  full(S, clock) {
    const { T } = S, P = paint(T), cap = 208, gap = 40, R = rng(77);
    const f = S.word("FUMBLE", { cap, depth: 100, ...P.red }), r = S.word("RECOVERY", { cap, depth: 100, ...P.green }), horse = S.mark("LRHS Mustang.svg", { height: 380, depth: 70, side: T.deep });
    const loose = f.letters.map((l, i) => ({ x: (i - 2.5) * 262 + (R() - 0.5) * 50, tilt: (i & 1 ? -1 : 1) * (0.5 + R() * 0.75), up: 190 + R() * 210, z: (R() - 0.5) * 420, beat: 0.46 + R() * 0.10 }));
    const wall = S.echoes("RECOVERY", [{ y: 330, z: -1900, dir: 1, turns: 1, o: 0.012 }, { y: -190, z: -1900, dir: -1, turns: 1, o: 0.012 }], { cap: 400 }), dust = [S.chalk(56, { seed: 23, width: 1500, size: 180 }), S.chalk(60, { seed: 24, width: 1700, size: 200 })], run = director(S, clock, { mid: [LIVE], out: OUT });
    return {
      words: [f, r], marks: [horse], size: cap,
      update(t) {
        const c = clock.at(t), [kx, ky] = kick(t, [[HIT, 20], [DROP, 14], [SNAP, 28], [EM, 14]]), D = S.drift(c, 100, 18), cam = { ...D, x: kx, y: ky, zoom: 1 - 0.012 * pulse(t, SNAP, 0.05, 4) }, sc = run(t, cam);
        if (inScene(sc, 1, f, r, horse, wall, ...dust)) {
          const lead = rise(r, t, SNAP - 0.34, SNAP), dip = press(t, EM, 12), s = E.in3(prog(t, SNAP - 0.30, SNAP)), p = slam(t, 0.08, HIT, { over: 0 }); r.position.y = FLOOR - dip; f.opacity = clamp((t - 0.08) / 0.05);
          f.letters.forEach((l, i) => {
            /* one big bounce, one small one, then it lies where it fell; every pose is the whole letter turned, never bent */
            const q = loose[i], u = Math.max(0, t - DROP), a = q.beat, b = a * 0.52, hop = u < a ? q.up * 4 * (u / a) * (1 - u / a) : u < a + b ? q.up * 0.26 * 4 * ((u - a) / b) * (1 - (u - a) / b) : 0, k = E.out3(clamp(u / (a + b))) * (1 - s);
            const rot = q.tilt * k, h = (Math.abs(Math.cos(rot)) * cap + Math.abs(Math.sin(rot)) * l.adv) / 2, x = lerp(l.home, q.x, k), y = h + hop * (1 - s); l.rotation.z = rot; l.position.set(x + Math.sin(rot) * (cap / 2), y - Math.cos(rot) * (cap / 2), q.z * k);
          });
          f.position.set(0, FLOOR + (cap + gap) * lead * (t < SNAP - 0.34 ? 0 : 1) - dip, t < HIT ? lerp(-9000, 0, p) : 0); drop(horse, t, EM, FLOOR + 2 * (cap + gap) - dip);
          wall.set(c.turn, E.out3(prog(t, 1.9, 2.8))); S.sweep(clock.sweep(t, [[2.5, 3.3]]), 1);
          const q = clock.settle(t, EM); S.ring(0, 0, 0, t - HIT, 1.1 * q); S.ring(1, 0, 0, t - SNAP, 1.6 * q); S.standing(-r.width / 2, r.width / 2, 0.8 * prog(t, SNAP - 0.34, SNAP), sc.side(1)); dust[0].at(t - HIT, 1); dust[1].at(q > 0 ? t - SNAP + 0.18 : -1, q);
          S.backlight(0, 290, 440, 0.8 * E.out3(prog(t, EM - 0.05, EM + 0.5)), sc.side(1)); S.e.post.rays = 0.10 * E.out3(prog(t, SNAP, SNAP + 0.3)) + 0.28 * q * pulse(t, SNAP - 0.02, 0.05, 2); S.e.post.rayY = 120; S.e.post.rayR = 360; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "FUMBLE", cap: 132 }, { text: "RECOVERY", cap: 152 }], mark: "LRHS Emblem.svg" }),
};
export default piece;
