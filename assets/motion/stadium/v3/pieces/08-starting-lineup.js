/**
 * Starting Lineup, a template: one video per player in data/starting-lineup.json.
 * The number hits first (0.40 s). The photo panel turns up out of the turf beside
 * it, the name lands under it, and the camera arcs so the planes slide past each other.
 */
import { E, HIT, kick, prog, pulse, slam } from "../page/time.js";
import { CARD, FLOOR, inScene, raysLeave } from "../page/stage.js";
import { director, fit, fly, flyer, lowerThird, paint } from "../page/build.js";
import { LEFT, PANEL, TALL, X0, names, raise, upper } from "../page/card.js";

const UP = 0.86, H1 = 1.08, H2 = 1.22, H3 = 1.46, OUT = 7.1;

const piece = {
  id: "08", slug: "starting-lineup", title: "Starting Lineup", loopAt: 3.0,
  template: "starting-lineup",
  seconds: { full: 8, loop: 6, overlay: 6 },
  use: "Player introductions. One video per player, from the data file.",
  marks: "Mustang ghosted on the empty photo panel (LRHS Mustang 4.svg)",
  keys: { full: [0.46, 0.92, 4.4], loop: [0, 2, 4], overlay: [0.42, 2.6, 5.35] },
  holds: { full: [[2.0, 7.0]], overlay: [[1.0, 5.0]] },

  full(S, clock, data) {
    const { T } = S, P = paint(T), n = names(S, data, FLOOR, { first: 150, last: 250, style: P.green }), room = 366 - n.top - 34, cn = Math.min(300, room), num = flyer(S, upper(data.number), cn, P.red, 120), y = n.top + 34, xn = X0 + num.width / 2;
    const sx = X0 + num.width + 56, bits = [upper(data.position)].map((s) => { const w = S.word(s, { cap: fit(S, s, 200, 864 - sx), depth: 72, ...P.green }); w.y0 = y; return w; });
    const panel = S.panel(PANEL, TALL, { photo: data.photo }), wall = S.echoes("MUSTANGS", [{ y: 330, z: -1900, dir: 1, turns: 1, o: 0.012 }, { y: -190, z: -1900, dir: -1, turns: 1, o: 0.012 }], { cap: 400 }), dust = [S.chalk(50, { seed: 81, width: 700, size: 170 }), S.chalk(50, { seed: 82, width: 1200, size: 170 })], run = director(S, clock, { mid: [CARD], out: OUT });
    return {
      words: [...n.words, num, ...bits], marks: [], size: 130,
      update(t) {
        const c = clock.at(t), [kx, ky] = kick(t, [[HIT, 20], [UP, 10], [H1, 18], [H2, 8]]), D = S.drift(c, 260, 22), cam = { ...D, x: kx, y: ky }, sc = run(t, cam);
        if (inScene(sc, 1, ...n.all, ...num.all, ...bits, panel, wall, ...dust)) {
          fly(num, t, 0.08, HIT, y, xn); n.land(t, H1, H2); raise(panel, t, 0.46, UP, LEFT + PANEL / 2);
          bits.forEach((w, i) => { const h = H3 + 0.10 * i, p = slam(t, h - 0.26, h, { over: 0.05 }); w.position.set(sx + w.width / 2 + 700 * (1 - Math.min(1, p)), w.y0, (p - 1) * (p < 1 ? 1800 : 900)); w.opacity = prog(t, h - 0.24, h - 0.10); });
          wall.set(c.turn, E.out3(prog(t, 1.5, 2.4))); S.sweep(clock.sweep(t, [[1.8, 2.7]]), 1); const q = clock.settle(t, H3); S.ring(0, xn, 0, t - HIT, 0.8 * q); S.ring(1, 320, 0, t - H1, 1.1 * q); dust.forEach((d) => { d.u.uX.value = -300; }); dust[0].u.uX.value = LEFT + PANEL / 2; dust[1].u.uX.value = 320; dust[0].at(q > 0 ? t - 0.6 : -1, 0.9 * q); dust[1].at(q > 0 ? t - H1 : -1, 0.9 * q);
          S.foot(0, LEFT, LEFT + PANEL, 0, 0.8 * prog(t, 0.5, UP), sc.side(1)); S.foot(1, X0, X0 + n.L.width, 0, 0.8 * prog(t, H1 - 0.05, H1), sc.side(1)); S.backlight(320, 60, 620, 0.6 * E.out3(prog(t, H1, H1 + 0.6)), sc.side(1));
          S.e.post.rays = 0.10 * E.out3(prog(t, HIT, HIT + 0.3)) + 0.26 * pulse(t, HIT - 0.02, 0.05, 2.4) * q; S.e.post.rayX = 200; S.e.post.rayY = 120; S.e.post.rayR = 380; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock, data) => { const f = upper(data.first), l = upper(data.last), num = upper(data.number), x = 1720 - S.type.layout(num, 262).width - 84; return lowerThird(S, clock, { lines: [{ text: f, cap: fit(S, f, 134, x) }, { text: l, cap: fit(S, l, 154, x) }], badge: { text: num, cap: 262 } }); },
};
export default piece;
