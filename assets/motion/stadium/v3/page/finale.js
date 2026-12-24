/**
 * The big finish, shared by Mustangs Win, Go Mustangs and the hype intro: a word
 * lands, a second one drives up under it and throws it into the air, the emblem
 * comes down on top and every light in the place is on.
 */
import { E, lerp, prog, pulse } from "./time.js";
import { FLOOR, raysLeave } from "./stage.js";
import { cannons, drop, fly, flyer, paint, press, rise, wave } from "./build.js";

export const A = 0.40, B = 0.96, C = 1.50, SETTLED = 3.8;   // the three hits, and where the loop can start

export function finale(S, { top, bottom, capTop, capBottom, fromDepth = false, emblem = 332, party = false }) {
  const { T } = S, P = paint(T), g1 = 40, g2 = 36;
  const a = fromDepth ? flyer(S, top, capTop, P.red, 110) : S.word(top, { cap: capTop, depth: 96, ...P.green }), b = S.word(bottom, { cap: capBottom, depth: 110, ...(fromDepth ? P.green : P.red) }), em = S.mark("LRHS Emblem.svg", { height: emblem, depth: 62, side: T.deep });
  const wall = S.echoes("MUSTANGS", [{ y: 330, z: -1900, dir: 1, turns: 1, o: 0.013 }, { y: -190, z: -1900, dir: -1, turns: 1, o: 0.013 }], { cap: 400 }), dust = [S.chalk(60, { seed: 51, width: 1700, size: 190 }), S.chalk(64, { seed: 52, width: 1700, size: 210 })];
  const mix = [T.paper, T.paper, T.red, T.onGreen, "#0A5733"], pops = party ? [1, 2, 3, 4].map((i) => S.confetti(250, { seed: 60 + i, colors: mix })) : [], rain = party ? S.confetti(460, { seed: 66, rain: true, colors: [T.paper, T.paper, T.red, T.red, "#0A5733"] }) : null;
  return {
    words: [a, b], marks: [em], size: Math.min(capTop, capBottom), props: [...(a.all || [a]), b, em, wall, ...dust, ...pops, ...(rain ? [rain] : [])],
    kicks: (t0) => [[t0 + A, 16], [t0 + B, 28], [t0 + C, 16]],
    /** close and low until the second word lands, then back to show the whole place */
    cam: (t, t0) => { const k = 1 - E.io3(prog(t, t0 + B - 0.15, t0 + B + 1.2)); const g = k * E.io3(prog(t, t0, t0 + 0.4)); return { zoom: 1 + 0.10 * g, ey: -40 * g }; },
    at(t, t0, clock, c, sc, k) {
      const u = t - t0, lead = rise(b, u, B - 0.34, B, FLOOR, 0, { over: 0.09 }), dip = press(u, C, 10); b.position.y = FLOOR - dip; const y = FLOOR + (capBottom + g1) * lead - dip;
      if (fromDepth) { fly(a, u, 0.08, A, y); } else wave(a, u, 0.06, { y });
      drop(em, u, C, FLOOR + capBottom + g1 + capTop + g2 - dip); wall.set(c.turn, E.out3(prog(u, 1.7, 2.7))); S.sweep(clock.sweep(t, [[t0 + 2.0, t0 + 2.9]]), 1);
      const q = clock.settle(t, t0 + C); S.ring(0, 0, 0, u - A, 0.9 * q); S.ring(1, 0, 0, u - B, 1.6 * q); S.ring(2, 0, 0, u - C, 0.8 * q); dust[0].at(q > 0 ? u - A : -1, 0.8 * q); dust[1].at(q > 0 ? u - B + 0.2 : -1, 1.1 * q);
      const m = prog(u, B - 0.3, B), wide = lerp(a.width / 2, b.width / 2, m); S.standing(-wide, wide, 0.8 * prog(u, 0.2, A), sc.side(k)); S.backlight(0, 280, 480, 0.9 * E.out3(prog(u, C - 0.05, C + 0.5)), sc.side(k));
      if (party) { cannons(pops.slice(0, 2), u, B, q); cannons(pops.slice(2), u, C + 0.25, q, { up: 4100, across: 2300 }); rain.u.uLoop.value = c.L; rain.u.uBorn.value = -1e9; rain.at(u > 1.9 ? t - clock.loopAt : -1e9, E.sine(prog(u, 1.9, 3.1))); }
      const R = S.e.post; R.rays = 0.17 * E.out3(prog(u, B, B + 0.4)) + 0.32 * q * pulse(u, B - 0.02, 0.05, 1.8); R.rayY = 200; R.rayR = 380; raysLeave(S, sc, k);
    },
  };
}
/** a full piece that is nothing but the finale */
export function finalePiece(S, clock, opts, { director, kick, inScene, LIVE, out }) {
  const f = finale(S, opts), run = director(S, clock, { mid: [LIVE], out });
  return { words: f.words, marks: f.marks, size: f.size, update(t) { const c = clock.at(t), [x, y] = kick(t, f.kicks(0)), z = f.cam(t, 0), D = S.drift(c, 120, 20), cam = { ...D, x, y, zoom: z.zoom, ey: D.ey + z.ey }, sc = run(t, cam); if (inScene(sc, 1, ...f.props)) f.at(t, 0, clock, c, sc, 1); return cam; } };
}
