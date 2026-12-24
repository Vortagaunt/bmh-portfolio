/**
 * Countdown to kickoff. The title holds (that is the loop); then the numbers
 * flip on the second, exactly one second each, while the towers come on bank by
 * bank. Zero is KICKOFF, with every light in the place lit.
 */
import { E, HIT, clamp, kick, lerp, prog, pulse } from "./time.js";
import { FLOOR, LIVE, between, inScene, raysLeave } from "./stage.js";
import { director, drop, fly, flyer, lowerThird, paint, press, roller } from "./build.js";

export const START = 3;              // the first number lands this many seconds in; zero is START + from
const EM = 0.86, LOW = { mood: "green", pow: 0.42, lights: [0.35, 0.35, 0.25] };

export function countdownFull(S, clock, from) {
  const { T } = S, P = paint(T), Z = START + from, c0 = 160, c1 = 140, cn = 650, ck = 262, values = Array.from({ length: from }, (_, i) => String(from - i));
  const title = flyer(S, "KICKOFF SOON", c0, P.green, 90), head = flyer(S, "KICKOFF IN", c1, P.green, 70), go = flyer(S, "KICKOFF", ck, P.red, 120), em = S.mark("LRHS Emblem.svg", { height: 560, depth: 90, side: T.deep }), num = roller(S, values, { cap: cn, style: (x) => (x === 0 || from <= 10 ? P.red : P.green) });
  const wall = S.echoes("KICKOFF", [{ y: 330, z: -1900, dir: 1, turns: 1, o: 0.013 }, { y: -190, z: -1900, dir: -1, turns: 1, o: 0.013 }], { cap: 400 }), dust = [S.chalk(50, { seed: 101, width: 1600, size: 180 }), S.chalk(64, { seed: 102, width: 1800, size: 210 })];
  /* one bank after another, a step on every second; only ever up */
  const world = (t) => { const u = clock.ends ? t - START : -1, k = u < 0 ? 0 : clamp((Math.floor(u) + E.out3(clamp((u % 1) / 0.5))) / from); return u >= from - 0.02 ? between(LOW, LIVE, 1) : { mood: "green", pow: lerp(LOW.pow, 0.86, k), lights: LOW.lights.map((v, i) => lerp(v, [1, 1, 1][i], E.io3(clamp(k * 3 - i)))) }; };
  const run = director(S, clock, { mid: [world], out: clock.T - 0.9 });
  return {
    words: [title, head, go, ...num.words], marks: [em], size: c1,
    update(t) {
      const late = clock.ends && t > START - 0.6, c = clock.at(t), hits = [[HIT, 18], [EM, 14]]; if (late) { const i = Math.floor(t - START); if (i >= 0 && i < from) hits.push([START + i, 9]); hits.push([Z, 30], [Z + 0.46, 14]); }
      const [kx, ky] = kick(t, hits), D = S.drift(c, 90, 16), cam = { ...D, x: kx, y: ky, zoom: 1 - 0.012 * (late ? pulse(t, Z, 0.05, 4) : 0) }, sc = run(t, cam);
      if (inScene(sc, 1, ...title.all, ...head.all, ...go.all, em, ...num.slots, wall, ...dust)) {
        /* the title goes back into the dark with the emblem, and KICKOFF IN takes its place over the numbers. It leaves before the 1 lands */
        const m = late ? E.in2(prog(t, START - 0.62, START - 0.2)) : 0, dip = press(t, EM, 10) * (1 - m); fly(title, t, 0.08, HIT, FLOOR - dip); if (m > 0) { title.position.z = -9000 * m; if (m >= 1) title.all.forEach((o) => { o.opacity = 0; }); }
        const gone = late ? E.in3(prog(t, Z - 1.40, Z - 1.06)) : 0; if (late && gone < 1) { fly(head, t, START - 0.38, START - 0.06, FLOOR + cn + 38); if (gone > 0) { head.position.z = -9000 * gone; head.all.forEach((o) => { o.opacity = 1 - clamp(gone * 6); }); } } else head.all.forEach((o) => { o.opacity = 0; });
        drop(em, t, EM, FLOOR + c0 + 36 - dip); if (m > 0) { em.position.z = -9000 * m; if (m >= 1) em.opacity = 0; }
        /* the last 1 drops into the turf, and the board is clear when KICKOFF arrives */
        if (late) num.put(Math.min(t, Z - 0.3), START, 0, FLOOR - (cn + 60) * E.in2(prog(t, Z - 0.34, Z - 0.12))); num.slots.forEach((g) => { g.visible = g.inScene && late && t < Z - 0.12; });
        if (late && t > Z - 0.3) { fly(go, t, Z - 0.22, Z, FLOOR - press(t, Z + 0.46, 12)); if (t > Z) drop(em, t, Z + 0.46, FLOOR + ck + 38 - press(t, Z + 0.46, 12)); } else go.all.forEach((o) => { o.opacity = 0; });
        em.scale.setScalar(t > Z ? 0.93 : 1); wall.set(c.turn, E.out3(prog(t, 1.2, 2.0)) * (late ? 1 - prog(t, START - 0.5, START) + prog(t, Z + 0.4, Z + 1.2) : 1)); S.sweep(clock.ends ? prog(t, 1.5, 2.3) || prog(t, Z + 0.9, Z + 1.8) : clock.sweep(t, []), 1); if (clock.ends && t > 2.3 && t < Z + 0.9) S.sweep(0, 0);
        const q = clock.settle(t, EM), wide = lerp(title.width / 2, num.width / 2, m); S.ring(0, 0, 0, t - HIT, q); if (late) { const i = Math.floor(t - START); if (i >= 0 && t < Z) S.ring(1, 0, 0, t - START - i, 0.7); if (t >= Z) S.ring(2, 0, 0, t - Z, 1.8); } dust[0].at(q > 0 && !late ? t - HIT : -1, 0.8 * q); dust[1].at(late ? t - Z : -1, 1.2);
        S.standing(t > Z - 0.05 ? -go.width / 2 : -wide, t > Z - 0.05 ? go.width / 2 : wide, 0.8 * prog(t, 0.34, HIT), sc.side(1)); S.backlight(0, 90, 560, 0.7 * E.out3(prog(t, EM, EM + 0.5)), sc.side(1));
        S.e.post.rays = 0.08 * E.out3(prog(t, HIT, HIT + 0.3)) + (late ? 0.10 * prog(t, START, Z) + 0.36 * pulse(t, Z - 0.02, 0.05, 1.6) : 0); S.e.post.rayY = 60; S.e.post.rayR = 440; raysLeave(S, sc, 1);
      }
      return cam;
    },
  };
}
/** over live video: the count runs in the bar. The first number lands at 1.0 s; zero is 1 + from */
export function countdownOverlay(S, clock, from) {
  const values = Array.from({ length: from }, (_, i) => String(from - i)), cap = 192, num = roller(S, values, { cap, depth: 46, style: { color: S.T.paper, side: S.T.red, rim: S.T.onGreen, shade: 0.86 }, ground: false }), lt = lowerThird(S, clock, { lines: [{ text: "KICKOFF IN", cap: 131 }], room: num.width + 56, extra: ({ t, show, right, base }) => { num.slots.forEach(show); if (t < 0.6) num.slots.forEach((g) => { g.visible = false; }); else { const v = num.slots[0].visible; num.put(t, 1, right - num.width / 2, base + 32, 10); if (!v) num.slots.forEach((g) => { g.visible = false; }); } } });
  return { ...lt, words: [...lt.words, ...num.words] };
}
