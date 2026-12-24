/**
 * Welcome to The Ranch. The stadium wakes up: towers fire one by one on a giant
 * LR standing on the field, the camera swings round to face it, and the words
 * push up out of the turf and lift the emblem as they come.
 */
import { E, HIT, clamp, decay, ease, kick, lerp, prog, pulse, slam } from "../page/time.js";
import { FLOOR, HOUSE, LIVE, between, inScene, punch, raysLeave, scenes, stamp } from "../page/stage.js";

const ON1 = HIT, ON2 = 0.8, ON3 = 1.2, UP1 = 2.62, UP2 = 3.16;          // lights; the two lines landing
const DOWN = 7.35, SIT = 7.85, UP3 = 8.32, UP4 = 8.82;                 // the swap
const DARK = { mood: "green", pow: 0.08, lights: [0.02, 0.02, 0.0] };

const piece = {
  id: "01", slug: "welcome-to-the-ranch", title: "Welcome to The Ranch", loopAt: 4.8,
  seconds: { full: 12, loop: 8, overlay: 7 },
  use: "Gates open. The first thing on the board.",
  marks: "Emblem (LRHS Emblem.svg)",
  keys: { full: [0.62, 2.95, 5.6], loop: [0, 2.7, 5.3], overlay: [0.42, 3.0, 6.35] },
  holds: { full: [[3.7, 7.3], [9.3, 11.0]], overlay: [[1.4, 5.9]] },

  full(S, clock) {
    const { T } = S, line = { color: T.paper, side: T.green, rim: T.onGreen, shade: 0.8, gloss: 0.75 };
    const c1 = 140, c2 = 204, g1 = 38, g2 = 36;
    const top = S.word("WELCOME TO", { cap: c1, depth: 80, ...line }), ranch = S.word("THE RANCH", { cap: c2, depth: 100, ...line });
    const top2 = S.word("HOME OF THE", { cap: c1, depth: 80, ...line }), must = S.word("MUSTANGS", { cap: c2, depth: 100, ...line });
    const em = S.mark("LRHS Emblem.svg", { height: 462, depth: 84, side: T.deep });
    const wall = S.echoes("THE RANCH", [{ y: 300, z: -2100, dir: 1, turns: 1, o: 0.012 }, { y: -230, z: -2100, dir: -1, turns: 1, o: 0.012 }], { cap: 420 });
    const dust = [0, 1, 2, 3].map((i) => S.chalk(56, { seed: 5 + i, width: i & 1 ? 1700 : 1250, size: 170 }));
    const r1 = S.rake({ lead: T.paper, main: T.green, tail: T.onGreen, side: T.deep }), r2 = S.rake({ lead: T.red, main: T.green, tail: T.paper, side: T.deep });
    const cuts = [[0.0, 0.38], ...(clock.ends ? [[11.1, 11.52]] : [])];

    /** a line of letters coming up out of the turf; the middle ones lead. Returns how far it has lifted what stands on it */
    const rise = (w, t, t0, hit, y) => {
      let lead = 0; const n = w.letters.length;
      w.letters.forEach((l, i) => { const d = Math.abs(i - (n - 1) / 2) / (n / 2) * 0.10, p = slam(t, t0 + d, hit + d, { over: 0.055, power: 1.5, freq: 4.4, damp: 10 }); l.position.y = (p - 1) * (w.cap + 14); lead = Math.max(lead, d < 0.03 ? p : 0); });
      w.position.set(0, y, 0); return lead;
    };
    /** and back down into it. Returns how far the slowest letter has got: whatever stands on the line rides on that one, so nothing collides */
    const sink = (w, t, t0, t1) => { let q = 1; const n = w.letters.length; w.letters.forEach((l, i) => { const d = Math.abs(i - (n - 1) / 2) / (n / 2) * 0.08, p = E.in3(prog(t, t0 + d, t1 + d)); l.position.y = -p * (w.cap + 14); q = Math.min(q, p); }); return q; };
    return {
      words: [top, ranch, top2, must], marks: [em], size: c1, freeMarksUntil: 3.2,
      update(t0_) {
        const c = clock.at(t0_), t = t0_, late = clock.ends, sc = scenes(t, cuts);
        /* the lights */
        const a = pulse(t, ON1 - 0.05, 0.05, 0), b = pulse(t, ON2, 0.05, 0), u = pulse(t, ON3, 0.08, 0), full = E.io3(prog(t, ON3, 2.1));
        const wake = { mood: "green", pow: clamp(0.08 + 0.20 * a + 0.28 * b + 0.22 * u + 0.22 * full), lights: [Math.max(0.02, b), Math.max(0.02, a * (1 + 0.5 * decay(t, ON1, 5))), u] };
        const W = [between(HOUSE, DARK, E.io3(prog(t, 0, 0.3))), t < ON1 ? DARK : wake, HOUSE];
        /* the camera: low and close, swinging round to face the emblem, then back as the words come up */
        const back = E.io3(prog(t, 1.72, 2.78)), face = E.io3(prog(t, 0.1, 2.35)), [kx, ky] = kick(t, [[ON1, 9], [ON2, 7], [ON3, 7], [UP1, 12], [UP2, 24], ...(late ? [[SIT, 10], [UP3, 10], [UP4, 22]] : [])]);
        const D = S.drift(c, 110, 18), inn = E.io3(prog(t, 0.0, 0.42));
        const cam = { ex: D.ex, ey: lerp(lerp(-120, -96, inn), D.ey, back), ez: lerp(lerp(2200, 1290, inn), 2200, back), zoom: lerp(lerp(1, 1.66, inn), 1, back), x: kx, y: lerp(lerp(0, -172, inn), 0, back) + ky,
          yaw: inn * lerp(-0.70, 0, E.out3(face)) * (1 - back * 0.0), pitch: inn * lerp(0.075, 0, face) };
        const w1 = r1.run(sc.a === 0 ? sc.p : 0, cam), w2 = r2.run(sc.a === 1 ? sc.p : 0, cam);
        S.set({ ...c, A: W[sc.a], B: W[sc.b], wipe: sc.p > 0 ? (sc.a === 0 ? w1 : w2) : 1e6 });

        const on = inScene(sc, 1, top, ranch, top2, must, em, wall, ...dust);
        if (on) {
          /* everything is stacked: ranch lifts top, both lift the emblem */
          let y1 = FLOOR, lift = 0;
          if (!late || t < SIT) {
            const l1 = rise(top, t, 2.24, UP1, FLOOR), l2 = rise(ranch, t, 2.80, UP2, FLOOR);
            y1 = FLOOR + (c2 + g1) * l2; top.position.y = y1; lift = (c1 + g2) * l1 + (c2 + g1) * l2;
            if (late && t > DOWN) { const a2 = (c2 + g1) * (1 - sink(ranch, t, DOWN, SIT - 0.17)); top.position.y = FLOOR + a2; lift = a2 + (c1 + g2) * (1 - sink(top, t, DOWN + 0.16, SIT - 0.09)); }
            top.opacity = ranch.opacity = 1; top2.opacity = must.opacity = 0;
          } else {
            const l1 = rise(top2, t, SIT + 0.04, UP3, FLOOR), l2 = rise(must, t, UP3 + 0.12, UP4, FLOOR);
            top2.position.y = FLOOR + (c2 + g1) * l2; lift = (c1 + g2) * l1 + (c2 + g1) * l2;
            top.opacity = ranch.opacity = 0; top2.opacity = must.opacity = 1;
          }
          em.position.set(0, FLOOR + lift, 0); em.opacity = 1;
          em.each((q) => { q.uLit.value = lerp(0.015, 1, clamp(0.24 * a + 0.36 * b + 0.40 * E.io3(prog(t, ON3, 1.75)))); });
          const q0 = clock.settle(t, UP2); [dust[0], dust[1]].forEach((d, i) => d.at(q0 > 0 ? t - [UP1 - 0.25, UP2 - 0.25][i] : -1, 0.9 * q0)); [dust[2], dust[3]].forEach((d, i) => d.at(late ? t - [UP3 - 0.25, UP4 - 0.25][i] : -1, 0.9));
          wall.set(c.turn, E.io3(prog(t, 2.9, 4.0)));
          S.sweep(clock.sweep(t, [[1.3, 2.25], [3.5, 4.4], ...(late ? [[9.4, 10.3]] : [])]), 1.05);
          const wide = lerp(230, ranch.width / 2, clamp(prog(t, 2.3, 2.9))); S.standing(-wide, wide, 0.8 * prog(t, 0.2, 0.32), sc.side(1)); S.backlight(0, FLOOR + lift + 231, 430, 0.85 * E.io3(prog(t, 2.2, 3.6)), sc.side(1));
          S.ring(0, 0, 0, t - UP1, 0.8 * q0); S.ring(1, 0, 0, t - UP2, 1.4 * q0); if (late) { S.ring(0, 0, 0, t - UP3, t > SIT ? 0.8 : 0); if (t > UP4) S.ring(1, 0, 0, t - UP4, 1.4); }
          /* the first tower fires behind the emblem, so its light streams round the letters */
          const P = S.e.post, [lx, ly] = S.screen([1990, 1330, -3200], cam), far = 1 - prog(t, 1.0, 1.9);
          P.rays = far > 0 ? (0.95 * a + 0.5 * decay(t, ON1, 4)) * far : 0.12 * back + 0.20 * q0 * pulse(t, UP2, 0.05, 2);
          P.rayX = far > 0 ? lx : 0; P.rayY = far > 0 ? ly : 230; P.rayR = far > 0 ? 190 : 320; P.rayLen = far > 0 ? 0.8 : 0.55; raysLeave(S, sc, 1);
        }
        return cam;
      },
    };
  },

  overlay(S, clock) {
    const { T } = S, base = -486, h = 366, c1 = 132, c2 = 152, x = 226, band = { y: base + 202, h: 440 };
    const pl = S.plate(2000, h, { color: T.green, side: T.deep, depth: 70, shade: 0.62 }), edge = S.plate(2000, 12, { color: T.red, side: T.ink, depth: 74, bevel: 2 });
    const line = { side: T.deep, rim: T.onGreen, ground: false, shade: 0.86 };
    const a = S.word("WELCOME TO", { cap: c1, depth: 40, color: T.paper, ...line }), b = S.word("THE RANCH", { cap: c2, depth: 46, color: T.paper, ...line });
    const em = S.mark("LRHS Emblem.svg", { height: 338, depth: 44, side: T.deep }); em.each((u) => { u.uGround.value = 0; });
    const r1 = S.rake({ lead: T.paper, main: T.green, tail: T.red, side: T.deep }, band), r2 = S.rake({ lead: T.paper, main: T.green, tail: T.red, side: T.deep }, band);
    return {
      words: [a, b], marks: [em], size: c1,
      update(t) {
        const out = clock.T - 0.62, [kx, ky] = kick(t, [[HIT, 6], [0.52, 6], [0.68, 9]]);
        const cam = { ex: lerp(-220, 60, ease(t, 0.2, 6, 0, 1, "sine")), ey: -40, ez: 2200, x: kx, y: ky };
        const p1 = prog(t, 0, 0.42), p2 = prog(t, out, out + 0.42), x1 = r1.run(p1, cam), x2 = r2.run(p2, cam);
        S.set({ A: LIVE, B: LIVE, wipe: p2 > 0 ? x2 : x1 });
        const vis = p2 > 0 ? 1 : p1 < 1 ? -1 : 0, on = p1 > 0 && p2 < 1; [pl, edge, a, b, em].forEach((o) => { o.visible = on; o.traverse((q) => { if (q.material?.uniforms.uVis) q.material.uniforms.uVis.value = vis; }); });
        pl.position.set(220, base + 12, -60); edge.position.set(218, base, -58);   // runs off the right of the board
        const y2 = base + 12 + 26, y1 = y2 + c2 + 30, s1 = slam(t, 0.12, HIT, { over: 0.05 }), s2 = slam(t, 0.24, 0.52, { over: 0.05 });
        punch(a, x + 4, y1, c1, s1); a.opacity = on ? clamp((t - 0.12) / 0.06) : 0;
        punch(b, x - 4, y2, c2, s2); b.opacity = on ? clamp((t - 0.24) / 0.06) : 0;
        stamp(em, -680, base + 68, 338, t, 0.44, 0.68); if (p2 >= 1) em.opacity = 0;
        S.sweep(prog(t, 1.4, 2.3), 1); if (t > 3.7) S.sweep(prog(t, 3.9, 4.8), 1);
        return cam;
      },
    };
  },
};
export default piece;
