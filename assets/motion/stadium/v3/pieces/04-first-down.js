/**
 * First Down. We run downfield at turf height with the yard numbers streaming
 * under us. FIRST DOWN lands in front of us at 0.40 s and rides along until the
 * line to gain, red, locks in under it (1.0 s). The Mustang drives three arrows on.
 */
import { E, HIT, clamp, kick, lerp, prog, pulse, slam } from "../page/time.js";
import { FLOOR, LIVE, inScene, raysLeave } from "../page/stage.js";
import { director, fly, flyer, lowerThird, paint } from "../page/build.js";

const LOCK = 1.0, HORSE = 0.74, GO = 1.12, OUT = 5.1, RUN = 8400;

const piece = {
  id: "04", slug: "first-down", title: "First Down", loopAt: 2.7,
  seconds: { full: 6, loop: 4, overlay: 5 },
  use: "The Mustangs move the chains.",
  marks: "Mustang, keylined (LRHS Mustang.svg)",
  keys: { full: [0.44, 0.84, 3.4], loop: [0, 1.4, 2.8], overlay: [0.42, 2.4, 4.35] },
  holds: { full: [[1.8, 5.0]], overlay: [[1.0, 4.0]] },

  full(S, clock) {
    const { T } = S, P = paint(T), cap = 182, base = FLOOR + cap + 50, H = 500, x0 = -356;
    const w = flyer(S, "FIRST DOWN", cap, P.red, 90), horse = S.mark("LRHS Mustang.svg", { height: H, depth: 70, side: T.deep });
    const go = [0, 1, 2].map(() => Object.assign(S.chevron(296), { name: "an arrow" })), gain = S.box(2700, 14, { depth: 46, color: T.red, side: T.red, bevel: 3 });
    const nums = []; for (let k = 0; k < 10; k++) for (const s of [-1, 1]) { const n = S.paint(String([50, 40, 30, 20, 10, 20, 30, 40, 50, 40][k]), 250); n.position.x = s * 1330; n.z0 = 900 - 1200 * k; nums.push(n); }
    const wall = S.echoes("MUSTANGS", [{ y: 330, z: -1900, dir: 1, turns: 1, o: 0.012 }, { y: -190, z: -1900, dir: -1, turns: 1, o: 0.012 }], { cap: 400 });
    const dust = S.chalk(56, { seed: 9, width: 1700, size: 180 }), run = director(S, clock, { mid: [LIVE], out: OUT });
    return {
      words: [w], marks: [horse], also: go, size: cap,
      update(t) {
        const c = clock.at(t), far = -RUN * (1 - E.out3(prog(t, 0.02, LOCK))), low = E.io3(prog(t, 0, 0.30)) * (1 - E.io3(prog(t, 0.35, 1.5))), [kx, ky] = kick(t, [[HIT, 16], [LOCK, 20], [GO, 8]]), D = S.drift(c, 90, 16);
        const cam = { ...D, ex: D.ex - 260 * low, ey: D.ey - 170 * low, x: kx, y: ky }, sc = run(t, cam); S.scroll(far, { sc });
        if (inScene(sc, 1, ...w.all, horse, ...go, gain, wall, dust, ...nums)) {
          nums.forEach((n) => { n.position.z = n.z0 + far; n.opacity = 0.42 * clamp((n.position.z + 9800) / 3000) * (n.position.z > 1500 ? 0 : 1); });
          fly(w, t, 0.08, HIT); gain.position.set(0, FLOOR, 76 + far); gain.material.uniforms.uGlow.value = 0.5 + 1.1 * pulse(t, LOCK - 0.04, 0.05, 2.2);
          const h = slam(t, HORSE - 0.30, HORSE, { over: 0.035 }); horse.position.set(x0, base, t < HORSE ? lerp(-7000, 0, h) : (h - 1) * 2200); horse.opacity = clamp((t - HORSE + 0.30) / 0.05);
          const first = x0 + horse.width / 2 + 70 + go[0].wide / 2;
          go.forEach((g, i) => { const t0 = GO + 0.09 * i, p = slam(t, t0 - 0.16, t0, { over: 0.10, freq: 4 }), u = t * 0.5 - i * 0.10, f = u - Math.floor(u), push = c.env * 20 * (f < 0.42 ? Math.sin((f / 0.42) * Math.PI) : 0); g.position.set(first + i * 186 - 260 * (1 - p) + push, base + H * 0.50, -30); g.scale.setScalar(Math.max(0.001, clamp(p, 0, 1.02))); g.visible = g.inScene !== false && p > 0.01; });
          wall.set(c.turn, E.out3(prog(t, 1.1, 2))); S.sweep(clock.sweep(t, [[1.5, 2.3]]), 1);
          const q = clock.settle(t, LOCK); S.ring(0, 0, 0, t - HIT, 0.9 * q); S.ring(1, 0, 76, t - LOCK, 1.5 * q); dust.at(q > 0 ? t - LOCK : -1, 0.9 * q); S.standing(-w.width / 2, w.width / 2, 0.8 * prog(t, 0.34, HIT), sc.side(1));
          S.backlight(-60, 90, 560, 0.7 * E.out3(prog(t, LOCK, LOCK + 0.5)), sc.side(1));
          S.e.post.rays = 0.10 * E.out3(prog(t, LOCK, LOCK + 0.3)) + 0.22 * q * pulse(t, LOCK - 0.02, 0.05, 2); S.e.post.rayY = 60; S.e.post.rayR = 380; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "FIRST DOWN", cap: 131 }], mark: "LRHS Mustang.svg", markH: 176, gap: 26 }),
};
export default piece;
