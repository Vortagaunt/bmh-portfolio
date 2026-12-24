/**
 * Player of the Game, a template. PLAYER lands at 0.40 s, OF THE GAME comes up
 * under it. They go back into the turf and the card takes their place: the
 * photo, the name, and a slab that flips from one stat to the next, big enough to read.
 */
import { E, HIT, clamp, kick, lerp, prog, pulse, slam } from "../page/time.js";
import { CARD, FLOOR, LIVE, between, inScene, noMirror, raysLeave } from "../page/stage.js";
import { director, drop, fit, flipper, fly, flyer, landed, lowerThird, paint, press, rise, sink } from "../page/build.js";
import { LEFT, PANEL, TALL, WIDE, X0, names, raise, upper } from "../page/card.js";

const UP2 = 1.02, EM = 1.50, GO = 2.70, UP = 3.36, H1 = 3.56, H2 = 3.70, S1 = 3.98, OUT = 12.2;

const piece = {
  id: "17", slug: "player-of-the-game", title: "Player of the Game", loopAt: 5.6,
  template: "player-of-the-game",
  seconds: { full: 13.1, loop: 8, overlay: 9 },
  use: "After the game, or at the end of the third quarter. One video per player, from the data file.",
  marks: "Emblem (LRHS Emblem.svg)",
  keys: { full: [0.5, 2.2, 7.4], loop: [0, 3.9, 6], overlay: [0.5, 1.8, 5.6] },
  holds: { full: [[1.9, 2.6], [4.4, 12.1]], overlay: [[1.0, 2.5], [3.3, 8.0]] },

  full(S, clock, data) {
    const { T } = S, P = paint(T), c1 = 292, c2 = 172, g1 = 40, L = 8;
    const player = flyer(S, "PLAYER", c1, P.red, 120), game = S.word("OF THE GAME", { cap: c2, depth: 90, ...P.green }), em = S.mark("LRHS Emblem.svg", { height: 336, depth: 62, side: T.deep });
    const sh = 344, n = names(S, data, FLOOR + sh + 36, { first: 142, last: 220, gap: 30, style: P.green }), stats = data.stats.map((s) => { const x = upper(s); return S.word(x, { cap: fit(S, x, 196, WIDE - 150), depth: 34, ...P.green, side: T.deep, ground: false }); });
    const d = 60, slab = S.box(WIDE, sh, { depth: d, color: T.red, side: "#5E1414", bevel: 7, shade: 0.95, gloss: 0.12, ground: false }); slab.position.set(0, -sh / 2, d / 2);
    /* the last face says what this is, for anyone who looked up late */
    const award = ["GAME", "MVP"].map((x, i) => { const w = S.word(x, { cap: 134, depth: 34, ...P.green, side: T.deep, ground: false }); w.position.set(0, i ? -152 : 16, d / 2 + 22); return w; }), faces = [...stats.map((w) => { w.position.set(0, -w.cap / 2, d / 2 + 22); return [w]; }), award], turn = flipper(S, faces); turn.add(slab); faces.flat().forEach(noMirror);
    const panel = S.panel(PANEL, TALL, { photo: data.photo }), wall = S.echoes("PLAYER OF THE GAME", [{ y: 330, z: -1900, dir: 1, turns: 1, o: 0.02 }, { y: -190, z: -1900, dir: -1, turns: 1, o: 0.02 }], { cap: 400 }), dust = [S.chalk(56, { seed: 91, width: 1600, size: 180 }), S.chalk(60, { seed: 92, width: 1800, size: 190 })], run = director(S, clock, { mid: [(t) => between(LIVE, CARD, E.io3(prog(t, GO, UP)))], out: OUT });
    return {
      words: [player, game, ...n.words, ...faces.flat()], marks: [em], size: 134,
      update(t) {
        const c = clock.at(t), [kx, ky] = kick(t, [[HIT, 20], [UP2, 16], [EM, 12], [UP, 10], [H1, 16], [S1, 16]]), D = S.drift(c, 220, 20), cam = { ...D, x: kx, y: ky }, sc = run(t, cam);
        if (inScene(sc, 1, ...player.all, game, em, ...n.all, turn, panel, wall, ...dust)) {
          const early = t < GO + 0.6;
          if (early) {
            const l2 = rise(game, t, UP2 - 0.34, UP2), dip = press(t, EM, 10); let y = FLOOR + (c2 + g1) * l2 - dip; fly(player, t, 0.08, HIT, y); game.position.y = FLOOR - dip; drop(em, t, EM, FLOOR + c2 + g1 + c1 + 34 - dip);
            /* the whole stack goes down into the turf together */
            const q = E.in3(prog(t, GO, GO + 0.5)) * (c2 + g1 + c1 + 34 + 380); if (q > 0) [player, game, em].forEach((o) => { o.position.y -= q; }); void sink;
          } else { player.all.forEach((o) => { o.opacity = 0; }); game.opacity = 0; em.opacity = 0; }
          raise(panel, t, UP - 0.44, UP, LEFT + PANEL / 2); n.land(t, H1, H2);
          const p = slam(t, S1 - 0.32, S1, { over: 0.035 }), m = faces.length, every = L / m, /* it turns halfway between seams, so a loop starts and ends on a still slab */
            u = t - clock.loopAt + every / 2, i = Math.floor((u + 0.36) / every), f = clamp((u - i * every + 0.36) / 0.36), mod = (k) => ((k % m) + m) % m, first = i <= 0;
          if (first) turn.show(0, 0, 0); else turn.show(mod(i - 1), mod(i), E.io3(f), f >= 1 ? landed(u, i * every, 0.05) : 0);
          faces.flat().forEach((w) => { w.opacity = t > S1 - 0.32 ? 1 : 0; }); turn.position.set(X0 + WIDE / 2, FLOOR + sh / 2 + 4, (t < S1 ? lerp(-9000, 0, p) : (p - 1) * 2200) - d / 2); turn.visible = turn.inScene && t > S1 - 0.32;
          wall.set(c.turn, E.out3(prog(t, 1.4, 2.4))); S.sweep(clock.sweep(t, [[1.7, 2.5], [4.3, 5.2]]), 1); const q = clock.settle(t, S1); S.ring(0, 0, 0, t - HIT, 1.1 * q); S.ring(1, 0, 0, t - UP2, 1.0 * q); if (t > S1) S.ring(2, 320, 0, t - S1, 1.2 * q); dust[0].at(t < GO ? t - HIT : -1, 0.9); dust[1].at(q > 0 && t > GO ? t - GO - 0.3 : -1, 0.9 * q);
          const old = 1 - prog(t, GO + 0.2, GO + 0.5); S.foot(0, -game.width / 2, game.width / 2, 0, 0.8 * prog(t, 0.34, HIT) * old, sc.side(1)); S.foot(1, LEFT, LEFT + PANEL, 0, 0.8 * prog(t, UP - 0.4, UP), sc.side(1)); S.foot(2, X0, X0 + WIDE, 0, 0.8 * prog(t, S1 - 0.05, S1), sc.side(1));
          S.backlight(lerp(0, 320, 1 - old), 160, 520, 0.7 * E.out3(prog(t, EM, EM + 0.5)), sc.side(1)); S.e.post.rays = 0.10 * E.out3(prog(t, HIT, HIT + 0.3)) + 0.26 * pulse(t, HIT - 0.02, 0.05, 2.4) + 0.18 * q * pulse(t, S1, 0.05, 2.4); S.e.post.rayX = 0; S.e.post.rayY = 140; S.e.post.rayR = 380; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },
  overlay: (S, clock, data) => { const f = upper(data.first), l = upper(data.last), x = 1285; return lowerThird(S, clock, { lines: [{ text: "PLAYER", cap: Math.min(150, fit(S, f, 150, x)) }, { text: "OF THE GAME", cap: Math.min(130, fit(S, l, 130, x)) }], then: [{ text: f }, { text: l }], flipAt: 3.0, mark: "LRHS Emblem.svg" }); },
};
export default piece;
