/**
 * Safety. SAFETY comes up out of the turf at 0.40 s exactly as two leaning steel
 * doors slam shut behind it. Then they are thrown open on red and +2 lands on top.
 */
import * as THREE from "three";
import { E, HIT, clamp, kick, lerp, prog, pulse, slam } from "../page/time.js";
import { FLOOR, RED, between, inScene, noMirror, raysLeave } from "../page/stage.js";
import { SLANT } from "../page/glsl.js";
import { director, lowerThird, paint, redRake, rise } from "../page/build.js";

/* the red stays low until the doors open: bright, dark, bright again inside a second is a flash too many */
const LOW = { mood: "red", pow: 0.34, lights: [0.25, 0.25, 0.2] };
const OPEN = 0.78, EM = 1.24, OUT = 5.1;
const lean = (w, h) => { const s = new THREE.Shape(), k = (h / 2) * SLANT; s.moveTo(-w / 2 - k, -h / 2); s.lineTo(w / 2 - k, -h / 2); s.lineTo(w / 2 + k, h / 2); s.lineTo(-w / 2 + k, h / 2); s.closePath(); return s; };

const piece = {
  id: "14", slug: "safety", title: "Safety", loopAt: 2.7,
  seconds: { full: 6, loop: 4, overlay: 5 },
  use: "Tackled in the end zone. Two points and the ball back.",
  marks: "Emblem (LRHS Emblem.svg)",
  keys: { full: [0.46, 0.94, 3.4], loop: [0, 1.4, 2.8], overlay: [0.42, 2.4, 4.35] },
  holds: { full: [[1.8, 5.0]], overlay: [[1.0, 4.0]] },

  full(S, clock) {
    const { T } = S, P = paint(T), cap = 262, big = 440, H = 1500, W = 1480;
    const doors = [-1, 1].map((s) => { const g = new THREE.Group(); S.scene.add(g); const a = S.solid(lean(W, H), { depth: 150, color: "#300C0B", side: T.ink, rim: T.red, bevel: 8, shade: 0.62, segments: 1, ground: false }), e = S.solid(lean(26, H), { depth: 158, color: T.paper, side: "#7E958A", bevel: 4, segments: 1, ground: false }); a.position.x = s * (W / 2 + 26); e.position.x = s * 13; g.add(a, e); noMirror(g); g.s = s; g.edge = e.material.uniforms; return g; });
    const w = S.word("SAFETY", { cap, depth: 120, ...P.ink }), two = S.word("+2", { cap: big, depth: 150, ...P.ink }), em = S.mark("LRHS Emblem.svg", { height: big, depth: 80, side: T.ink });
    const wall = S.echoes("SAFETY", [{ y: 560, z: -1500, dir: 1, turns: 1, o: 0.5 }, { y: 60, z: -1500, dir: -1, turns: 1, o: 0.5 }, { y: -440, z: -1500, dir: 1, turns: 1, o: 0.5 }], { cap: 400, color: "#5E1414" });
    const dust = [S.chalk(60, { seed: 25, width: 700, size: 220 }), S.chalk(56, { seed: 26, width: 1500, size: 180 })], run = director(S, clock, { mid: [(t) => between(LOW, RED, E.io3(prog(t, OPEN, OPEN + 0.7)))], rakes: [redRake(T)], out: OUT }), row = em.width + 90 + two.width, xe = -row / 2 + em.width / 2, x2 = row / 2 - two.width / 2;
    return {
      words: [w, two], marks: [em], size: cap,
      update(t) {
        const c = clock.at(t), [kx, ky] = kick(t, [[HIT, 30], [EM, 16]]), D = S.drift(c, 110, 18), cam = { ...D, x: kx, y: ky, zoom: 1 - 0.014 * pulse(t, HIT, 0.04, 5) }, sc = run(t, cam);
        if (inScene(sc, 1, ...doors, w, two, em, wall, ...dust)) {
          const shut = Math.min(1, slam(t, 0.04, HIT, { over: 0, power: 2 })), rebound = t > HIT ? 26 * Math.exp(-14 * (t - HIT)) * Math.abs(Math.sin((t - HIT) * 26)) : 0, open = E.out5(prog(t, OPEN, OPEN + 0.62));
          doors.forEach((g) => { g.position.set(g.s * (lerp(1250, 0, shut) + rebound + lerp(0, (g.s > 0 ? 1100 : 1010) + 14 * c.env * Math.sin(c.phi), open)), 0, lerp(-150, -330, open)); g.edge.uGlow.value = 0.8 * pulse(t, HIT - 0.02, 0.05, 5); });
          const show = t > OPEN - 0.02; rise(w, t, 0.05, HIT, FLOOR, 0, { spread: 0.03 });
          const y = FLOOR + cap + 44, land = (m, hit, x) => { const p = slam(t, hit - 0.28, hit, { over: 0.05 }); m.position.set(x, y, t < hit ? lerp(-7000, 0, p) : (p - 1) * 2000); m.opacity = show ? clamp((t - hit + 0.28) / 0.05) : 0; }; land(two, EM, x2); land(em, EM - 0.10, xe);
          wall.set(c.turn, E.out3(prog(t, OPEN, OPEN + 0.6))); S.sweep(clock.sweep(t, [[1.8, 2.6]]), 1);
          const q = clock.settle(t, EM); S.ring(0, 0, 0, t - HIT, 1.8 * q); S.ring(1, 0, 0, t - EM, 1.0 * q); dust[0].at(t - HIT, 1.2); dust[1].at(q > 0 ? t - OPEN : -1, 0.9 * q); S.standing(-w.width / 2, w.width / 2, 0.75 * prog(t, 0.2, HIT), sc.side(1));
          S.e.post.rays = 0.34 * pulse(t, OPEN - 0.02, 0.10, 1.6) * (1 - 0.0 * open) * q + 0.10 * open; S.e.post.rayY = 40; S.e.post.rayR = 420; S.e.post.rayCol.set(0.9, 0.18, 0.14); raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "SAFETY +2", cap: 142 }], mark: "LRHS Emblem.svg", color: S.T.red }),
};
export default piece;
