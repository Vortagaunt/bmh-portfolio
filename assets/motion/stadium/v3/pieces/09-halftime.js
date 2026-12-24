/**
 * Halftime, with The Mustang Band. HALFTIME comes up out of the turf at 0.40 s.
 * Then five yard lines lift off the field, become a staff and carry notes past
 * the band's own emblem. Slower and warmer than a game call.
 */
import { E, HIT, clamp, kick, lerp, prog, pulse } from "../page/time.js";
import { FLOOR, LIVE, inScene, raysLeave } from "../page/stage.js";
import { director, drop, lowerThird, paint, press, rise } from "../page/build.js";

const LIFT = 0.80, UP2 = 1.86, EM = 2.46, OUT = 11.1;

const piece = {
  id: "09", slug: "halftime", title: "Halftime · The Mustang Band", loopAt: 4.0,
  seconds: { full: 12, loop: 8, overlay: 7 },
  use: "Halftime, while the band takes the field.",
  marks: "Band Emblem (LRHS Band Emblem.svg)",
  keys: { full: [0.5, 1.5, 6.0], loop: [0, 2.7, 5.3], overlay: [0.42, 3.0, 6.35] },
  holds: { full: [[3.2, 11.0]], overlay: [[1.0, 6.0]] },

  full(S, clock) {
    const { T } = S, P = paint(T), c1 = 200, c2 = 134, g1 = 34, g2 = 34, H = 470;
    const half = S.word("HALFTIME", { cap: c1, depth: 100, ...P.green }), band = S.word("MUSTANG BAND", { cap: c2, depth: 76, ...P.red }), em = S.mark("LRHS Band Emblem.svg", { height: H, depth: 78, side: T.deep });
    const lines = S.staff({ gap: 58, y: 236, z: -330, width: 9 }), kinds = [[0, 1], [1, -1], [0, -0.5]], notes = Array.from({ length: 9 }, (_, i) => { const [two, line] = kinds[i % 3], g = S.note(i % 3 === 1 ? 168 : 150, { two: !!two }); g.i = i; g.line = line; return g; });
    const dust = [S.chalk(50, { seed: 43, width: 1500, size: 170 }), S.chalk(56, { seed: 44, width: 1700, size: 170 })], run = director(S, clock, { mid: [LIVE], out: OUT });
    return {
      words: [half, band], marks: [em], size: c2,
      update(t) {
        const c = clock.at(t), [kx, ky] = kick(t, [[HIT, 14], [UP2, 14], [EM, 12]]), D = S.drift(c, 130, 20), cam = { ...D, x: kx, y: ky }, sc = run(t, cam);
        if (inScene(sc, 1, half, band, em, lines, ...notes, ...dust)) {
          const dip = press(t, EM, 8), l2 = rise(band, t, UP2 - 0.34, UP2); band.position.y = FLOOR - dip; rise(half, t, 0.08, HIT, FLOOR + (c2 + g1) * l2 - dip); drop(em, t, EM, FLOOR + c2 + g1 + c1 + g2 - dip);
          lines.at(prog(t, LIFT, 2.5), c.phi, prog(t, LIFT - 0.1, LIFT + 0.2) * 0.9);
          /* the notes ride the staff left to right: three of a kind, so one loop moves them on by exactly one set */
          const show = E.out3(prog(t, 1.9, 2.9)), pitch = 560, span = pitch * 9, k = c.turn * 3;
          notes.forEach((g) => { let x = ((g.i + k) % 9 + 9) % 9 * pitch - span / 2 + pitch / 2; const p = lines.where(x, g.line, c.phi); g.position.set(...p); g.rotation.z = 0.10 * Math.sin(c.phi * 2 + (g.i % 3) * 2.1); g.scale.setScalar(lerp(0.3, 1, show)); g.fade(show * clamp((span / 2 - Math.abs(x)) / 260) * clamp((Math.abs(p[0]) - 300) / 130)); });
          S.sweep(clock.sweep(t, [[3.0, 3.9]]), 1); const q = clock.settle(t, EM); S.ring(0, 0, 0, t - HIT, 1.0 * q); S.ring(1, 0, 0, t - UP2, 1.0 * q); dust[0].at(q > 0 ? t - 0.2 : -1, 0.8 * q); dust[1].at(q > 0 ? t - UP2 + 0.2 : -1, 0.8 * q);
          const wide = lerp(half.width / 2, band.width / 2, prog(t, UP2 - 0.3, UP2)); S.standing(-wide, wide, 0.8 * prog(t, 0.2, HIT), sc.side(1)); S.backlight(0, 220, 520, 0.9 * E.out3(prog(t, EM - 0.05, EM + 0.6)), sc.side(1));
          S.e.post.rays = 0.13 * E.out3(prog(t, UP2, UP2 + 0.6)) + 0.18 * q * pulse(t, EM, 0.05, 2); S.e.post.rayY = 200; S.e.post.rayR = 360; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "HALFTIME", cap: 146 }], mark: "LRHS Band Emblem.svg" }),
};
export default piece;
