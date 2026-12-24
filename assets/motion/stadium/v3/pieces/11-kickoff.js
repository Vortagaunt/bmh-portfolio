/**
 * Kickoff. The word is the ball. KICK is set on the line; at 0.40 s it swings
 * and OFF is launched end over end, high and away downfield, then comes back
 * down into its place (1.34 s).
 */
import * as THREE from "three";
import { E, HIT, clamp, kick, knock, prog, pulse } from "../page/time.js";
import { FLOOR, LIVE, inScene, raysLeave } from "../page/stage.js";
import { director, drop, lowerThird, paint, press } from "../page/build.js";

const LAND = 1.34, EM = 1.80, OUT = 5.1;

const piece = {
  id: "11", slug: "kickoff", title: "Kickoff", loopAt: 3.0,
  seconds: { full: 6, loop: 4, overlay: 5 },
  use: "Opening kickoff, the second half, and after every Mustangs score.",
  marks: "Emblem (LRHS Emblem.svg)",
  keys: { full: [0.42, 0.86, 3.6], loop: [0, 1.4, 2.8], overlay: [0.42, 2.4, 4.35] },
  holds: { full: [[2.3, 5.0]], overlay: [[1.0, 4.0]] },

  full(S, clock) {
    const { T } = S, P = paint(T), cap = 262, d = 120, L = S.type.layout("KICKOFF", cap).width;
    const a = S.word("KICK", { cap, depth: d, ...P.red }), b = S.word("OFF", { cap, depth: d, ...P.red }), spin = new THREE.Group(); S.scene.add(spin); spin.add(b); b.position.set(0, -cap / 2, d / 2);
    const em = S.mark("LRHS Emblem.svg", { height: 520, depth: 86, side: T.deep }), wall = S.echoes("KICKOFF", [{ y: 330, z: -1900, dir: 1, turns: 1, o: 0.013 }, { y: -190, z: -1900, dir: -1, turns: 1, o: 0.013 }], { cap: 400 });
    const xa = -L / 2 + a.width / 2, xb = L / 2 - b.width / 2, dust = [S.chalk(46, { seed: 17, width: 700, size: 180 }), S.chalk(56, { seed: 18, width: 900, size: 200 })], run = director(S, clock, { mid: [LIVE], out: OUT });
    return {
      words: [a, b], marks: [em], size: cap,
      update(t) {
        const c = clock.at(t), [kx, ky] = kick(t, [[HIT, 18], [LAND, 24], [EM, 14]]), D = S.drift(c, 100, 18), cam = { ...D, x: kx, y: ky }, sc = run(t, cam);
        if (inScene(sc, 1, a, spin, em, wall, ...dust)) {
          const wind = E.io3(prog(t, 0.12, 0.30)), swing = E.in3(prog(t, 0.30, HIT)), u = prog(t, HIT, LAND), dip = press(t, EM, 12);
          /* KICK draws back, swings through and rocks */
          a.position.set(xa - 46 * wind * (1 - swing) + (t > HIT ? 30 * knock(t, HIT, { freq: 3.4, damp: 7 }) - 10 * knock(t, LAND) : 0), FLOOR - dip, 0); a.opacity = 1;
          const away = Math.sin(Math.PI * u) ** 0.9; spin.position.set(xb + 40 * Math.sin(Math.PI * u), FLOOR + cap / 2 + 2950 * u * (1 - u) - dip, -d / 2 - 3300 * away); spin.rotation.set(-4 * Math.PI * u, 0, 0); b.opacity = 1;
          if (t > LAND) spin.position.y -= 12 * Math.max(0, knock(t, LAND));
          drop(em, t, EM, FLOOR + cap + 38 - dip); wall.set(c.turn, E.out3(prog(t, 1.5, 2.4))); S.sweep(clock.sweep(t, [[2.1, 2.9]]), 1);
          const q = clock.settle(t, EM), low = clamp(1 - Math.min(u, 1 - u) * 9) * (u > 0 && u < 1 ? 1 : 1); S.ring(0, xb - 200, 0, t - HIT, 1.2 * q); S.ring(1, xb, 0, t - LAND, 1.4 * q); dust[0].u.uX.value = xb - 250; dust[1].u.uX.value = xb; dust[0].at(t - HIT, 1); dust[1].at(q > 0 ? t - LAND : -1, q);
          S.standing(-L / 2, xa + a.width / 2, 0.8, sc.side(1)); S.foot(0, xb - b.width / 2, L / 2, 0, sc.side(1) === 0 ? 0.8 * low : 0);
          S.backlight(0, 122, 470, 0.85 * E.out3(prog(t, EM - 0.05, EM + 0.5)), sc.side(1));
          S.e.post.rays = 0.12 * E.out3(prog(t, LAND, LAND + 0.3)) + 0.28 * q * pulse(t, LAND - 0.02, 0.05, 2); S.e.post.rayY = 100; S.e.post.rayR = 360; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "KICKOFF", cap: 150 }], mark: "LRHS Emblem.svg" }),
};
export default piece;
