/**
 * Interception. A pass, drawn as a white streak, crosses the board. The Mustang
 * comes out of the depth and takes it out of the air at 0.40 s, and the word
 * comes up out of the turf under him.
 */
import { E, HIT, clamp, kick, lerp, prog, pulse, slam } from "../page/time.js";
import { FLOOR, LIVE, inScene, raysLeave } from "../page/stage.js";
import { director, lowerThird, paint, rise } from "../page/build.js";

const UP = 1.02, OUT = 6.1;

const piece = {
  id: "12", slug: "interception", title: "Interception", loopAt: 3.2,
  seconds: { full: 7, loop: 6, overlay: 6 },
  use: "Mustangs pick it off.",
  marks: "Mustang, keylined (LRHS Mustang.svg)",
  keys: { full: [0.36, 0.94, 4.0], loop: [0, 2, 4], overlay: [0.42, 2.6, 5.35] },
  holds: { full: [[1.9, 6.0]], overlay: [[1.0, 5.0]] },

  full(S, clock) {
    const { T } = S, P = paint(T), cap = 156, gap = 46, H = 600;
    const w = S.word("INTERCEPTION", { cap, depth: 86, ...P.red }), horse = S.mark("LRHS Mustang.svg", { height: H, depth: 84, side: T.deep }), pass = S.streak(1900, 150), ball = S.ball(150);
    const dust = [S.chalk(50, { seed: 19, width: 900, size: 180 }), S.chalk(56, { seed: 20, width: 1700, size: 180 })];
    const wall = S.echoes("INTERCEPTION", [{ y: 330, z: -1900, dir: 1, turns: 1, o: 0.012 }, { y: -190, z: -1900, dir: -1, turns: 1, o: 0.012 }], { cap: 400 }), run = director(S, clock, { mid: [LIVE], out: OUT });
    return {
      words: [w], marks: [horse], size: cap,
      update(t) {
        const c = clock.at(t), [kx, ky] = kick(t, [[HIT, 24], [UP, 16]]), D = S.drift(c, 110, 18), cam = { ...D, x: kx, y: ky }, sc = run(t, cam);
        if (inScene(sc, 1, w, horse, pass, ball, wall, ...dust)) {
          const lead = rise(w, t, UP - 0.34, UP), lift = (cap + gap) * lead, h = slam(t, 0.06, HIT, { over: 0.045, power: 2 }), mx = horse.width * 0.44, my = FLOOR + H * 0.36;
          horse.position.set(lerp(-760, 0, h), FLOOR + lift, t < HIT ? lerp(-6200, 0, h) : (h - 1) * 1500); horse.opacity = clamp((t - 0.06) / 0.05);
          /* the pass flies right to left, into his mouth */
          const u = prog(t, 0.02, HIT), head = lerp(1500, mx + 60, u); pass.rotation.z = Math.PI; pass.position.set(head + 1900 * E.out3(prog(t, HIT, HIT + 0.12)), my + 90 * (1 - u), 30); pass.scale.x = 1 - E.out3(prog(t, HIT, HIT + 0.12)); pass.strength(u > 0 && t < HIT + 0.12 ? 1.2 : 0); ball.position.set(head, my + 90 * (1 - u), 40); ball.rotation.x = t * 40; ball.visible = ball.inScene !== false && t < HIT + 0.01;
          wall.set(c.turn, E.out3(prog(t, 1.2, 2.1))); S.sweep(clock.sweep(t, [[1.7, 2.6]]), 1);
          const q = clock.settle(t, UP), wide = lerp(horse.width * 0.42, w.width / 2, clamp(prog(t, UP - 0.3, UP))); S.ring(0, mx, 0, t - HIT, 1.5 * q); S.ring(1, 0, 0, t - UP, 0.9 * q); S.standing(-wide, wide, 0.8 * prog(t, 0.3, HIT), sc.side(1)); dust[0].at(t - HIT, 0.9); dust[1].at(q > 0 ? t - UP + 0.2 : -1, 0.8 * q);
          S.backlight(0, FLOOR + lift + H / 2, 600, 0.75 * E.out3(prog(t, HIT, HIT + 0.6)), sc.side(1)); S.e.post.rays = 0.10 * E.out3(prog(t, HIT, HIT + 0.3)) + 0.32 * pulse(t, HIT - 0.02, 0.05, 3); S.e.post.rayY = 60; S.e.post.rayR = 420; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "INTERCEPTION", cap: 130 }], mark: "LRHS Emblem.svg", markH: 232, gap: 62 }),
};
export default piece;
