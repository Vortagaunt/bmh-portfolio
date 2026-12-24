/**
 * Touchdown. Three hits: TOUCH flies out of the depth and stops dead (0.40 s),
 * DOWN slams in under it (0.90 s: any sooner and the first second has more than three flashes), then the Rake turns the world green, the two
 * halves lock into one word and the emblem lands on it (2.70 s).
 */
import { E, HIT, clamp, decay, ease, kick, knock, lerp, prog, pulse, slam } from "../page/time.js";
import { FLOOR, HOUSE, LIVE, RED, inScene, punch, raysLeave, scenes, stamp } from "../page/stage.js";

const H1 = HIT, H2 = 0.90, LOCK = 2.44, H3 = 2.72;

const piece = {
  id: "02", slug: "touchdown", title: "Touchdown", loopAt: 4.4,
  seconds: { full: 8, loop: 6, overlay: 6 },
  use: "Straight after a Mustangs touchdown.",
  marks: "Emblem (LRHS Emblem.svg)",
  keys: { full: [0.44, 1.4, 5.4], loop: [0, 2, 4], overlay: [0.42, 2.6, 5.35] },
  holds: { full: [[1.15, 1.95], [3.3, 6.95]], overlay: [[1.0, 5.0]] },

  full(S, clock) {
    const { T } = S, big = 350, small = 182, gap = 46;
    /* red world: the word stacked, filling the board */
    const onRed = { color: T.paper, side: T.ink, rim: T.red, shade: 0.84, gloss: 0.6 };
    const touch = S.word("TOUCH", { cap: big, depth: 150, ...onRed }), down = S.word("DOWN", { cap: big, depth: 150, ...onRed });
    const ghosts = [0, 1, 2, 3].map(() => S.word("TOUCH", { cap: big, flat: true, blend: true, color: T.paper, shade: 1 }));
    const ghosts2 = [0, 1, 2, 3].map(() => S.word("DOWN", { cap: big, flat: true, blend: true, color: T.paper, shade: 1 }));
    [...ghosts, ...ghosts2].forEach((g) => { g.isWord = false; g.traverse((c) => { c.renderOrder = -5; }); });
    const wall = S.echoes("TOUCHDOWN", [{ y: 560, z: -1500, dir: 1, turns: 1, o: 0.55 }, { y: 60, z: -1500, dir: -1, turns: 1, o: 0.55 }, { y: -440, z: -1500, dir: 1, turns: 1, o: 0.55 }], { cap: 400, color: "#5E1414" });
    /* green world: one word, one emblem */
    const onGreen = { color: T.paper, side: T.red, rim: T.paper, shade: 0.8, gloss: 0.7 };
    const L = S.type.layout("TOUCHDOWN", small), k = small / big;
    const touch2 = S.word("TOUCH", { cap: big, depth: 170, ...onGreen }), down2 = S.word("DOWN", { cap: big, depth: 170, ...onGreen });
    const em = S.mark("LRHS Emblem.svg", { height: 590, depth: 92, side: T.deep });
    const wall2 = S.echoes("MUSTANGS", [{ y: 330, z: -1900, dir: 1, turns: 1, o: 0.013 }, { y: -190, z: -1900, dir: -1, turns: 1, o: 0.013 }], { cap: 400 });
    const pop = [S.confetti(240, { seed: 11, colors: [T.paper, T.paper, T.paper, T.onGreen, "#0A5733"] }), S.confetti(240, { seed: 12, colors: [T.paper, T.paper, T.paper, T.onGreen, "#0A5733"] })];
    const pop2 = [S.confetti(260, { seed: 13 }), S.confetti(260, { seed: 14 })];
    const rain = S.confetti(420, { seed: 21, rain: true, colors: [T.paper, T.paper, T.red, T.red, "#0A5733"] });
    const dust = [S.chalk(60, { seed: 3, width: 1500, size: 210 }), S.chalk(60, { seed: 4, width: 1700, size: 170 })];
    /* only one white blade on the way in: a second one, with the letters right behind it, makes four flashes in a second */
    const r1 = S.rake({ lead: T.paper, main: T.red, thin: T.deep, tail: T.deep, side: T.ink }), r2 = S.rake({ lead: T.paper, main: T.green, tail: T.red, side: T.deep }), r3 = S.rake({ lead: T.red, main: T.green, tail: T.paper, side: T.deep });
    const out = 7.0, cuts = [[0.02, 0.37], [2.06, 2.42], ...(clock.ends ? [[out, out + 0.42]] : [])];
    const worlds = [HOUSE, RED, LIVE, HOUSE], yTop = FLOOR + big + gap;

    const fly = (w, trail, t, t0, hit, y) => {
      const p = slam(t, t0, hit, { over: 0.035 });
      const z = t < hit ? lerp(-9000, 0, p) : (p - 1) * 2600;
      w.position.set(0, y, z); w.opacity = clamp((t - t0) / 0.05);
      trail.forEach((g, i) => { const u = t - 0.022 * (i + 1), q = slam(u, t0, hit, { over: 0 }), o = u < hit ? clamp((u - t0) / 0.05) * (0.34 - 0.07 * i) : 0; g.position.set(0, y, lerp(-9000, -170, q)); g.opacity = o * (t < hit + 0.09 ? 1 : 0); });
    };
    return {
      words: [touch, down, touch2, down2], marks: [em], size: small,
      update(t) {
        const c = clock.at(t), sc = scenes(t, cuts), A = worlds[sc.a], B = worlds[sc.b];
        const [kx, ky] = kick(t, [[H1, 16], [H2, 26], [LOCK, 10], [H3, 22]]);
        const cam = S.drift(c, 90, 18);
        /* an arc past the big stack, then settle in front */
        const arc = ease(t, H2, 2.3, 0, 1, "sine"); cam.ex += (t < 2.06 ? lerp(0, 1, prog(t, 0.05, 0.4)) * lerp(-300, 260, arc) : lerp(260, 0, E.out5(prog(t, 2.06, 3.2))));
        cam.x = kx; cam.y = ky; cam.zoom = 1 - 0.012 * (decay(t, H2, 5) + decay(t, H3, 5));
        const active = [r1, r2, r3]; let wipe = 1e6;
        active.forEach((r, i) => { const w = r.run(i === sc.a ? sc.p : 0, cam); if (i === sc.a && sc.p > 0) wipe = w; });
        S.set({ ...c, A, B, wipe });

        if (inScene(sc, 1, touch, down, wall, ...ghosts, ...ghosts2)) {
          fly(touch, ghosts, t, 0.08, H1, yTop + knock(t, H2, { freq: 5 }) * 20);
          fly(down, ghosts2, t, 0.62, H2, FLOOR);
          wall.set((t - 0.4) / 14, E.out3(prog(t, H1, H1 + 0.35)));
          S.sweep(prog(t, 1.15, 1.9), 1);
          S.standing(-down.width / 2, down.width / 2, 0.75 * prog(t, H2 - 0.05, H2), sc.side(1));
          S.ring(0, 0, 0, t - H1, 1.0); S.ring(1, 0, 0, t - H2, 1.5);
          S.e.post.rays = 0.30 * pulse(t, H1 - 0.02, 0.05, 1.4) + 0.30 * pulse(t, H2 - 0.02, 0.05, 1.2); S.e.post.rayR = 420; S.e.post.rayCol.set(0.85, 0.12, 0.10); raysLeave(S, sc, 1);
        }
        inScene(sc, 1, ...pop, dust[0]); pop[0].u.uFrom.value.set(-1420, -380, -200); pop[0].u.uVel.value.set(2900, 3500, 200); pop[1].u.uFrom.value.set(1420, -380, -200); pop[1].u.uVel.value.set(-2900, 3500, 200);
        pop.forEach((q) => { q.u.uSpread.value.set(1700, 1900, 1700); q.at(t - H2); }); dust[0].at(t - H2, 1.1);

        if (inScene(sc, 2, touch2, down2, em, wall2)) {
          /* the halves part, then lock */
          const m = prog(t, 2.02, 2.3), x = 1 - slam(t, LOCK - 0.14, LOCK, { over: 0.03, freq: 6 });
          /* both are held at their outer ends and grow into each other: the gap closes and neither ever leaves title-safe */
          const sc_ = k * (1 - 0.12 * x), wT = touch2.width * sc_, wD = down2.width * sc_, drop = 15 * decay(t, H3, 7) * Math.cos((t - H3) * 34) * (t > H3 ? 1 : 0);
          touch2.scale.setScalar(sc_); down2.scale.setScalar(sc_);
          touch2.position.set(-L.width / 2 + wT / 2, FLOOR - Math.max(0, drop), 0); down2.position.set(L.width / 2 - wD / 2, FLOOR - Math.max(0, drop), 0);
          touch2.opacity = down2.opacity = 1;
          /* the emblem falls onto it */
          const e = slam(t, H3 - 0.30, H3, { over: 0, power: 2.1 }), bounce = t > H3 ? 20 * Math.abs(Math.sin((t - H3) * 15)) * decay(t, H3, 9) : 0;
          em.position.set(0, FLOOR + small + 34 + lerp(1150, 0, Math.min(1, e)) + bounce - Math.max(0, drop), 0); em.opacity = t > H3 - 0.30 ? 1 : 0;
          wall2.set(c.turn, E.out3(prog(t, 2.5, 3.3)));
          S.sweep(clock.sweep(t, [[3.05, 3.95]]), 1);
          if (sc.side(2) !== -1 || t > 2.2) S.standing(-L.width / 2, L.width / 2, 0.8 * m, sc.side(2)); S.backlight(0, 110, 480, 0.85 * E.out3(prog(t, H3 - 0.05, H3 + 0.5)), sc.side(2));
          const q = clock.settle(t, H3); S.ring(0, 0, 0, t - LOCK, 0.6 * q); S.ring(1, 0, 0, t - H3, 1.5 * q);
          S.e.post.rays = 0.13 * E.out3(prog(t, H3 - 0.05, H3 + 0.1)) + 0.34 * q * pulse(t, H3 - 0.02, 0.05, 1.6); S.e.post.rayY = 150; S.e.post.rayR = 330; raysLeave(S, sc, 2);
        }
        inScene(sc, 2, ...pop2, rain, dust[1]);
        pop2[0].u.uFrom.value.set(-1420, -380, -200); pop2[0].u.uVel.value.set(2800, 3700, 100); pop2[1].u.uFrom.value.set(1420, -380, -200); pop2[1].u.uVel.value.set(-2800, 3700, 100);
        const st = clock.settle(t, H3); pop2.forEach((q) => { q.u.uSpread.value.set(1800, 1900, 1600); q.at(t - H3, st); }); dust[1].at(st > 0 ? t - H3 : -1, st);
        rain.u.uLoop.value = c.L; rain.u.uBorn.value = -1e9; rain.at(t - clock.loopAt);
        return cam;
      },
    };
  },

  overlay(S, clock) {
    const { T } = S, cap = 138, base = -486, h = 232;
    const pl = S.plate(1864, h, { color: T.red, side: T.ink, depth: 70, shade: 0.8 }), edge = S.plate(1864, 12, { color: T.paper, side: T.deep, depth: 74, bevel: 2 });
    const w = S.word("TOUCHDOWN", { cap, depth: 46, color: T.paper, side: T.ink, rim: T.red, ground: false, shade: 0.86 });
    const em = S.mark("LRHS Emblem.svg", { height: 312, depth: 40, side: T.ink });
    em.each((u) => { u.uGround.value = 0; });
    const pop = [S.confetti(150, { seed: 31, colors: [T.paper, T.paper, T.red, T.onGreen] }), S.confetti(150, { seed: 32, colors: [T.paper, T.paper, T.red, T.onGreen] })];
    const band = { y: base + 172, h: 380 }, r1 = S.rake({ lead: T.paper, main: T.red, tail: T.deep, side: T.ink }, band), r2 = S.rake({ lead: T.paper, main: T.red, tail: T.deep, side: T.ink }, band);
    const X0 = -694, wx = 212;
    return {
      words: [w], marks: [em], size: cap,
      update(t) {
        const out = clock.T - 0.62, [kx, ky] = kick(t, [[H1, 7], [0.62, 9]]);
        const cam = { ex: lerp(-220, 60, ease(t, 0.2, 5, 0, 1, "sine")), ey: -40, ez: 2200, x: kx, y: ky };
        const p1 = prog(t, 0.0, 0.42), p2 = prog(t, out, out + 0.42), x1 = r1.run(p1, cam), x2 = r2.run(p2, cam);
        S.set({ A: LIVE, B: LIVE, wipe: p2 > 0 ? x2 : x1 });
        const vis = p2 > 0 ? 1 : p1 < 1 ? -1 : 0; [pl, edge, w, em].forEach((o) => { o.visible = p1 > 0 && p2 < 1; o.traverse((c) => { if (c.material?.uniforms.uVis) c.material.uniforms.uVis.value = vis; }); });
        pl.position.set(120, base + 12, -60); edge.position.set(118, base, -58);   // runs off the right of the board
        const s = slam(t, 0.1, H1, { over: 0.05 }); punch(w, wx, base + 12 + (h - cap) / 2, cap, s); w.opacity = p1 > 0 && p2 < 1 ? clamp((t - 0.1) / 0.06) : 0;
        stamp(em, X0, base + 34, 312, t, 0.38, 0.62); if (p2 >= 1) em.opacity = 0;
        S.sweep(prog(t, 1.35, 2.25) || 0, 1); if (t > 3.4) S.sweep(prog(t, 3.5, 4.4), 1);
        pop[0].u.uFrom.value.set(-1380, -420, -200); pop[0].u.uVel.value.set(2100, 2700, 100); pop[1].u.uFrom.value.set(1380, -420, -200); pop[1].u.uVel.value.set(-2100, 2700, 100);
        pop.forEach((q) => { q.u.uSpread.value.set(1500, 1500, 900); q.at(t - H1, 1 - prog(t, 2.6, 3.4)); });
        return cam;
      },
    };
  },
};
export default piece;
