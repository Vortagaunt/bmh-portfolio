/**
 * Sack. SACK lands whole on red (0.40 s). Four claws rip down through it at
 * 1.0 s, one through each letter; the pieces spring apart and hang there, lit from inside, with light
 * pouring through the cuts.
 */
import { E, HIT, clamp, decay, kick, lerp, prog, pulse, slam } from "../page/time.js";
import { FLOOR, RED, inScene, raysLeave } from "../page/stage.js";
import { SLANT } from "../page/glsl.js";
import { director, drop, lowerThird, paint, press, redRake } from "../page/build.js";

const RIP = [0.94, 1.0, 1.06, 1.12], EM = 1.62, OUT = 5.1, CUT = [-528, -140, 246, 664], ANGLE = Math.atan2(1, SLANT);

const piece = {
  id: "07", slug: "sack", title: "Sack", loopAt: 2.8,
  seconds: { full: 6, loop: 4, overlay: 5 },
  use: "Quarterback sack.",
  marks: "Clawed (LRHS Clawed.svg)",
  keys: { full: [0.46, 1.1, 3.4], loop: [0, 1.4, 2.8], overlay: [0.42, 2.4, 4.35] },
  holds: { full: [[2.2, 5.0]], overlay: [[1.0, 4.0]] },

  full(S, clock) {
    const { T } = S, P = paint(T), cap = 400, edges = [-9000, ...CUT, 9000];
    const bits = edges.slice(0, 5).map((a, i) => { const w = S.word("SACK", { cap, depth: 150, ...P.ink }); w.strip = [a, edges[i + 1]]; w.material.uniforms.uInner.value.set(0.045, 0.004, 0.004, 0); return w; });
    const claw = S.mark("LRHS Clawed.svg", { height: 404, depth: 72, side: T.ink }), slash = CUT.map(() => S.streak(1500, 90)), glow = CUT.map(() => { const s = S.streak(640, 130, "#FF4A38"); s.rotation.z = ANGLE; return s; });
    const wall = S.echoes("SACK", [{ y: 560, z: -1500, dir: 1, turns: 2, o: 0.55 }, { y: 60, z: -1500, dir: -1, turns: 2, o: 0.55 }, { y: -440, z: -1500, dir: 1, turns: 2, o: 0.55 }], { cap: 400, color: "#5E1414" });
    const dust = S.chalk(60, { seed: 15, width: 1500, size: 200 }), run = director(S, clock, { mid: [RED], rakes: [redRake(T)], out: OUT });
    const push = [[-52, -15, -10], [-26, 14, 14], [0, -14, -10], [26, 14, 14], [52, -15, -10]];
    return {
      words: bits, marks: [claw], size: cap,
      update(t) {
        const c = clock.at(t), [kx, ky] = kick(t, [[HIT, 26], [RIP[1], 22], [EM, 14]]), D = S.drift(c, 120, 18), cam = { ...D, x: kx, y: ky, zoom: 1 - 0.012 * decay(t, HIT, 5) }, sc = run(t, cam);
        if (inScene(sc, 1, ...bits, claw, wall, dust, ...slash, ...glow)) {
          const p = slam(t, 0.08, HIT, { over: 0.03 }), z = t < HIT ? lerp(-9000, 0, p) : (p - 1) * 2600, open = slam(t, RIP[0] + 0.04, RIP[3] + 0.12, { over: 0.10, power: 1.2, damp: 8 }), dip = press(t, EM, 10);
          bits.forEach((w, i) => {
            const [a, b, d] = push[i], live = 1 + 0.10 * c.env * Math.sin(c.phi + i * 1.6), k = open * live, ox = a * k + b * k * SLANT, oy = b * k - dip; w.position.set(ox, FLOOR + oy, z + d * k); w.opacity = clamp((t - 0.08) / 0.05);
            const u = w.material.uniforms; if (t > RIP[0]) u.uStrip.value.set(w.strip[0], w.strip[1], ox, oy); else u.uStrip.value.set(i ? 1 : -9000, i ? 2 : 9000, i ? 99999 : 0, 0); u.uInner.value.w = 1.5 * clamp(open) * (1 + 0.10 * c.env * Math.sin(c.phi * 2));
          });
          slash.forEach((s, i) => { const u = prog(t, RIP[i] - 0.10, RIP[i] + 0.12), y = lerp(760, -1500, u); s.rotation.z = ANGLE + Math.PI; s.position.set(CUT[i] + y * SLANT, y, 60); s.strength(u > 0 && u < 1 ? 1.2 : 0); });
          glow.forEach((s, i) => { const y = -28; s.position.set((push[i][0] + push[i + 1][0]) / 2 * clamp(open) + CUT[i] + y * SLANT, y, -78); s.strength(1.3 * pulse(t, RIP[i], 0.04, 7)); });
          drop(claw, t, EM, FLOOR + cap + 54 - dip); wall.set(clock.form === "loop" ? c.turn : (t - clock.loopAt) / clock.L, E.out3(prog(t, HIT, HIT + 0.35))); S.sweep(clock.sweep(t, [[1.9, 2.6]]), 0.8);
          const q = clock.settle(t, EM); S.ring(0, 0, 0, t - HIT, 1.4 * q); S.ring(1, 0, 0, t - RIP[1], 1.0 * q); S.standing(-840, 840, 0.75 * prog(t, 0.34, HIT), sc.side(1)); dust.at(q > 0 ? t - HIT : -1, 1.1 * q);
          const P_ = S.e.post; P_.rays = 0.22 * pulse(t, HIT - 0.02, 0.05, 3) + 0.12 * clamp(open) * (1 + 0.08 * c.env * Math.sin(c.phi * 2)) + 0.20 * pulse(t, RIP[1], 0.05, 5); P_.rayX = -20; P_.rayY = -200; P_.rayR = 460; P_.rayLen = 0.62; P_.rayCol.set(0.80, 0.10, 0.08); raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "SACK", cap: 160 }], mark: "LRHS Clawed.svg", color: S.T.red }),
};
export default piece;
