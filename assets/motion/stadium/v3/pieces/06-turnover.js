/**
 * Turnover. A red slab carrying the other side's ball lands at 0.40 s, then
 * leaps and rolls over one and a half times in true 3D, light running along its
 * edges, and comes down (1.70 s) green side out with TURNOVER on its face.
 */
import * as THREE from "three";
import { E, HIT, clamp, kick, lerp, prog, pulse, slam } from "../page/time.js";
import { FLOOR, LIVE, inScene, noMirror, raysLeave } from "../page/stage.js";
import { director, drop, lowerThird, paint, press, flare } from "../page/build.js";

const UP = 0.62, LAND = 0.96, EM = 1.44, OUT = 6.1;

/** a football, drawn flat: two arcs and its laces */
const ballShape = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.quadraticCurveTo(0, h * 1.02, w / 2, 0); s.quadraticCurveTo(0, -h * 1.02, -w / 2, 0); return s; };

const piece = {
  id: "06", slug: "turnover", title: "Turnover", loopAt: 3.5,
  seconds: { full: 7, loop: 6, overlay: 6 },
  use: "Mustangs take the ball away, any way at all.",
  marks: "Emblem (LRHS Emblem.svg)",
  keys: { full: [0.5, 0.82, 4.2], loop: [0, 2, 4], overlay: [0.42, 2.6, 5.35] },
  holds: { full: [[1.9, 6.0]], overlay: [[1.0, 5.0]] },

  full(S, clock) {
    const { T } = S, P = paint(T), W = 1690, H = 340, d = 62, cap = 196, roll = new THREE.Group(), back = new THREE.Group(); S.scene.add(roll); roll.add(back); back.rotation.x = Math.PI;
    const red = S.box(W, H, { depth: d, color: T.red, side: "#5E1414", bevel: 7, shade: 0.86, gloss: 0.12 }), green = S.box(W, H, { depth: d, color: T.green, side: T.deep, rim: T.onGreen, bevel: 9, shade: 0.8, gloss: 0.6 }), w = S.word("TURNOVER", { cap, depth: 34, ...P.green, side: T.deep });
    red.position.set(0, -H / 2, d); green.position.set(0, -H / 2, d); w.position.set(0, -cap / 2, d + 24); roll.add(red); back.add(green, w); noMirror(w);
    const ball = S.solid(ballShape(470, 250), { depth: 24, color: T.paper, side: "#7E958A", bevel: 5, ground: false }), lace = [S.box(170, 14, { depth: 12, color: T.red, side: "#5E1414", bevel: 2 }), ...[-60, -20, 20, 60].map((x) => { const m = S.box(13, 62, { depth: 12, color: T.red, side: "#5E1414", bevel: 2 }); m.x0 = x; return m; })];
    ball.position.set(0, 0, d + 16); roll.add(ball); lace.forEach((m, i) => { m.position.set(m.x0 || 0, i ? -31 : -7, d + 26); roll.add(m); });
    const em = S.mark("LRHS Emblem.svg", { height: 460, depth: 80, side: T.deep }), wall = S.echoes("TURNOVER", [{ y: 330, z: -1900, dir: 1, turns: 1, o: 0.012 }, { y: -190, z: -1900, dir: -1, turns: 1, o: 0.012 }], { cap: 400 });
    const dust = [S.chalk(50, { seed: 13, width: 1700, size: 170 }), S.chalk(64, { seed: 14, width: 1750, size: 210 })], run = director(S, clock, { mid: [LIVE], out: OUT });
    return {
      words: [w], marks: [em], size: cap,
      update(t) {
        const c = clock.at(t), [kx, ky] = kick(t, [[HIT, 16], [LAND, 28], [EM, 14]]), D = S.drift(c, 100, 18), cam = { ...D, x: kx, y: ky, zoom: 1 - 0.012 * pulse(t, LAND, 0.05, 4) }, sc = run(t, cam);
        if (inScene(sc, 1, roll, em, wall, ...dust)) {
          const e = slam(t, 0.08, HIT, { over: 0.03 }), u = prog(t, UP, LAND), fall = u ** 1.12, dip = press(t, EM, 10);
          roll.position.set(0, FLOOR + H / 2 + 190 * 4 * fall * (1 - fall) - dip, (t < HIT ? lerp(-9000, 0, e) : (e - 1) * 2200) - d - 260 * Math.sin(Math.PI * u)); roll.rotation.x = -Math.PI * E.sine(u); roll.visible = roll.inScene !== false && t > 0.08;
          if (t >= LAND) roll.rotation.x = -Math.PI + 0.05 * Math.exp(-9 * (t - LAND)) * Math.sin((t - LAND) * 30);
          flare(roll, Math.abs(Math.sin(roll.rotation.x)));
          drop(em, t, EM, FLOOR + H + 40 - dip); wall.set(c.turn, E.out3(prog(t, 1.5, 2.4))); S.sweep(clock.sweep(t, [[1.9, 2.7]]), 1);
          const q = clock.settle(t, EM), near = clamp(1 - (roll.position.y - FLOOR - H / 2) / 260); S.ring(0, 0, 0, t - HIT, 0.9 * q); S.ring(1, 0, 0, t - LAND, 1.6 * q); S.standing(-W / 2, W / 2, 0.8 * near * prog(t, 0.34, HIT), sc.side(1));
          dust[0].at(t - HIT, 0.7); dust[1].at(q > 0 ? t - LAND : -1, 1.1 * q); S.backlight(0, 200, 440, 0.8 * E.out3(prog(t, EM - 0.05, EM + 0.5)), sc.side(1));
          S.e.post.rays = 0.12 * E.out3(prog(t, LAND, LAND + 0.3)) + 0.30 * q * pulse(t, LAND - 0.02, 0.05, 2); S.e.post.rayY = 120; S.e.post.rayR = 360; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "TURNOVER", cap: 142 }], mark: "LRHS Emblem.svg" }),
};
export default piece;
