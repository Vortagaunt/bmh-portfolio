/**
 * Senior Night, a template. SENIOR NIGHT comes up out of the turf with the school
 * crest standing on it, on a paper plaque. The plaque steps aside and grows, and
 * the senior's name takes the board. Slow, and kind.
 */
import { E, HIT, kick, lerp, prog, pulse, slam } from "../page/time.js";
import { CARD, FLOOR, LIVE, between, inScene, raysLeave } from "../page/stage.js";
import { director, fit, fly, flyer, lowerThird, paint, rise, sink } from "../page/build.js";
import { LEFT, PANEL, TALL, WIDE, X0, names, upper } from "../page/card.js";

const PL = 1.10, GO = 3.40, MOVE = 4.40, H1 = 4.55, H2 = 4.80, H3 = 5.10, OUT = 15.1;

const piece = {
  id: "18", slug: "senior-night", title: "Senior Night", loopAt: 6.8,
  template: "senior-night",
  seconds: { full: 16, loop: 8, overlay: 9 },
  use: "Senior introductions. One video per senior, from the data file.",
  marks: "Crest (LRHS Grad Mark.svg); Emblem on the overlay (LRHS Emblem.svg)",
  keys: { full: [0.6, 2.6, 8.6], loop: [0, 2.7, 5.3], overlay: [0.5, 1.8, 5.6] },
  holds: { full: [[1.9, 3.3], [5.6, 15.0]], overlay: [[1.0, 2.5], [3.3, 8.0]] },

  full(S, clock, data) {
    const { T } = S, P = paint(T), cap = 162, w = S.word("SENIOR NIGHT", { cap, depth: 86, ...P.green }), h = TALL, act = upper(data.activity);
    const line = flyer(S, act, fit(S, act, 146, WIDE), P.red, 64), n = names(S, data, FLOOR + line.cap + 40, { first: 160, last: 250, gap: 34, style: P.green });
    /* the plaque: paper, the crest in its own colours, the class year at its foot */
    const pq = data.photo ? S.panel(PANEL, h, { photo: data.photo }) : S.box(PANEL, h, { depth: 54, color: T.paper, side: T.green, shade: 0.93, gloss: 0.3, bevel: 5 }), crest = data.photo ? null : S.mark("LRHS Grad Mark.svg", { height: 548, depth: 0.4, step: 0.05, bevel: 0, side: "#7E958A", shade: 0.97, gloss: 0.35 }), year = data.photo ? null : S.word(upper(data.classOf), { cap: 132, depth: 14, color: T.green, side: "#7E958A", shade: 0.95, gloss: 0.3 });
    if (crest) { pq.add(crest, year); }
    const wall = S.echoes("SENIOR NIGHT", [{ y: 330, z: -1900, dir: 1, turns: 1, o: 0.018 }, { y: -190, z: -1900, dir: -1, turns: 1, o: 0.018 }], { cap: 400 }), dust = [S.chalk(50, { seed: 95, width: 1600, size: 170 }), S.chalk(46, { seed: 96, width: 1200, size: 170 })], run = director(S, clock, { mid: [(t) => between(LIVE, CARD, E.io3(prog(t, GO, MOVE)))], out: OUT });
    return {
      words: [w, line, ...n.words, ...(year ? [year] : [])], marks: crest ? [crest] : [], size: 132,
      update(t) {
        const c = clock.at(t), [kx, ky] = kick(t, [[HIT, 12], [PL, 8], [H1, 12]]), D = S.drift(c, 240, 22), cam = { ...D, x: kx, y: ky }, sc = run(t, cam);
        if (inScene(sc, 1, w, pq, ...line.all, ...n.all, wall, ...dust)) {
          rise(w, t, 0.06, HIT); const gone = t > GO ? sink(w, t, GO, GO + 0.5) : 0, m = E.io3(prog(t, GO + 0.1, MOVE)), a = 0.83, on = E.out3(prog(t, 0.60, PL));
          /* it stands on the words, then on the turf */
          const y = FLOOR + (cap + 34) * (1 - gone); pq.scale.setScalar(lerp(a, 1, m)); pq.position.set(lerp(0, LEFT + PANEL / 2, m), y - (1 - on) * 60, lerp(-2600 * (1 - on), -10, m)); pq.rotation.y = 0.5 * (1 - on) + 0.30 * Math.sin(Math.PI * m); if (pq.fade) pq.fade(t > 0.6 ? 1 : 0); else pq.visible = pq.inScene && t > 0.60;
          /* alone on the title the crest sits in the middle; it moves up as the class year lands at its foot */
          if (crest) { const yp = slam(t, H2 - 0.30, H2, { over: 0.05 }); crest.scale.setScalar(lerp(1.2, 1, m)); crest.position.set(0, lerp(54, 194, m), 1); year.position.set(0, 34, 14); year.scale.setScalar(lerp(0.55, 1, yp)); year.opacity = prog(t, H2 - 0.26, H2 - 0.12); }
          n.land(t, H1, H2); fly(line, t, H3 - 0.34, H3, FLOOR, X0 + line.width / 2);
          wall.set(c.turn, E.out3(prog(t, 1.2, 2.4))); S.sweep(clock.sweep(t, [[1.7, 3.0], [5.4, 6.5]]), 0.8); const q = clock.settle(t, H3); S.ring(0, 0, 0, t - HIT, 0.8 * q); if (t > H1) S.ring(1, 320, 0, t - H1, 0.9 * q); dust[0].at(t < GO ? t - 0.2 : -1, 0.7); dust[1].u.uX.value = 320; dust[1].at(q > 0 ? t - H1 : -1, 0.7 * q);
          const old = 1 - prog(t, GO + 0.2, GO + 0.5), px = pq.position.x; S.foot(0, -w.width / 2, w.width / 2, 0, 0.8 * prog(t, 0.2, HIT) * old, sc.side(1)); S.foot(1, px - PANEL / 2, px + PANEL / 2, 0, 0.8 * prog(t, GO + 0.5, MOVE), sc.side(1)); S.foot(2, X0, X0 + line.width, 0, 0.8 * prog(t, H3 - 0.05, H3), sc.side(1)); void slam;
          S.backlight(px, 100, 620, 0.9 * E.out3(prog(t, PL, PL + 0.8)), sc.side(1)); S.e.post.rays = 0.15 * E.out3(prog(t, PL - 0.2, PL + 0.6)) + 0.10 * pulse(t, HIT, 0.05, 2.4) * q; S.e.post.rayX = px; S.e.post.rayY = 120; S.e.post.rayR = 420; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock, data) => { const f = upper(data.first), l = upper(data.last), x = 1285; return lowerThird(S, clock, { lines: [{ text: "SENIOR", cap: fit(S, f, 134, x) }, { text: "NIGHT", cap: fit(S, l, 154, x) }], then: [{ text: f }, { text: l }], flipAt: 3.0, mark: "LRHS Emblem.svg" }); },
};
export default piece;
