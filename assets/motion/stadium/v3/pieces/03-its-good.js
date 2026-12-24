/**
 * It's Good. We are the ball: up off the turf and through the
 * uprights at 0.40 s, stopping dead in front of a second pair as IT'S GOOD
 * lands on the crossbar. The emblem drops on top.
 */
import { E, HIT, clamp, kick, lerp, prog, pulse } from "../page/time.js";
import { FLOOR, LIVE, inScene, raysLeave } from "../page/stage.js";
import { director, drop, fly, flyer, lowerThird, paint, press } from "../page/build.js";

const LAND = 0.84, EM = 1.34, OUT = 6.1, FLIGHT = [0.1, 1.02], FAR = 5600;
/* the first uprights stand exactly where the eye is at 0.40 s */
const NEAR = 2200 + FAR * (1 - E.out3(prog(HIT, ...FLIGHT)));

const piece = {
  id: "03", slug: "its-good", title: "It’s Good", loopAt: 3.4,
  seconds: { full: 7, loop: 6, overlay: 6 },
  use: "Field goal or extra point is good.",
  marks: "Emblem (LRHS Emblem.svg)",
  keys: { full: [0.36, 0.9, 4.2], loop: [0, 2, 4], overlay: [0.42, 2.6, 5.35] },
  holds: { full: [[1.8, 6.0]], overlay: [[1.0, 5.0]] },

  full(S, clock) {
    const { T } = S, P = paint(T), cap = 198, half = 806, bar = 196, y = FLOOR + bar + 17;
    const gates = [0, NEAR].map((z) => { const g = S.goal({ half, bar, tall: z ? 1700 : 560 }); g.position.z = z; return g; });   // the far pair stops under the lights: white on white is no silhouette
    const w = flyer(S, "IT’S GOOD", cap, P.green, 90), em = S.mark("LRHS Emblem.svg", { height: 418, depth: 78, side: T.deep });
    const wall = S.echoes("IT’S GOOD", [{ y: 330, z: -1900, dir: 1, turns: 1, o: 0.013 }, { y: -190, z: -1900, dir: -1, turns: 1, o: 0.013 }], { cap: 400 });
    const dust = S.chalk(40, { seed: 8, width: 500, size: 170 }), run = director(S, clock, { mid: [LIVE], rakes: [{ lead: T.red, main: T.green, tail: T.red, side: T.deep }], out: OUT });
    return {
      words: [w], marks: [em], size: cap,
      update(t) {
        const c = clock.at(t), p = E.out3(prog(t, ...FLIGHT)), [kx, ky] = kick(t, [[HIT, 12], [LAND, 24], [EM, 14]]), D = S.drift(c, 110, 18);
        const go = E.io3(prog(t, 0, 0.26)), cam = { ...D, x: kx, y: ky - 120 * (1 - p) * go, z: FAR * (1 - p) * go, ey: lerp(D.ey, lerp(-60, D.ey, p), go) }, sc = run(t, cam);
        if (inScene(sc, 1, ...gates, ...w.all, em, wall, dust)) {
          const eye = cam.z + 2200; gates.forEach((g, i) => { g.glow(i ? 0 : 0.9 * pulse(t, LAND - 0.03, 0.05, 2.4)); g.fade(i ? clamp((eye - g.position.z - 260) / 900) : 1); });
          fly(w, t, LAND - 0.34, LAND, y); drop(em, t, EM, y + cap + 36 - press(t, EM, 8)); w.position.y -= press(t, EM, 8);
          wall.set(c.turn, E.out3(prog(t, 1.1, 2.0))); S.sweep(clock.sweep(t, [[1.8, 2.7]]), 1);
          const q = clock.settle(t, EM); S.ring(0, 0, 0, t - LAND, 1.2 * q); S.ring(1, 0, 0, t - EM, 0.8 * q); S.foot(0, -40, 40, -70, 0.8); dust.at(q > 0 ? t - LAND : -1, 0.7 * q);
          S.backlight(0, 262, 430, 0.85 * E.out3(prog(t, EM - 0.05, EM + 0.5)), sc.side(1));
          S.e.post.rays = 0.13 * E.out3(prog(t, LAND, LAND + 0.3)) + 0.30 * q * pulse(t, LAND - 0.02, 0.05, 2); S.e.post.rayY = 180; S.e.post.rayR = 340; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "IT’S GOOD", cap: 144 }], mark: "LRHS Emblem.svg" }),
};
export default piece;
