/**
 * What the pieces are built from: the family's moves, its scene changes and its
 * lower third. Kept in one place so every piece moves and lands the same way.
 */
import * as THREE from "three";
import { E, HIT, clamp, decay, kick, lerp, prog, slam } from "./time.js";
import { FLOOR, HOUSE, LIVE, punch, scenes, stamp } from "./stage.js";

/** the three ways a white word is painted: green sides, red sides, or dark sides for the red worlds */
export const paint = (T) => ({
  green: { color: T.paper, side: T.green, rim: T.onGreen, shade: 0.8, gloss: 0.75 },
  red: { color: T.paper, side: T.red, rim: T.paper, shade: 0.8, gloss: 0.7 },
  ink: { color: T.paper, side: T.ink, rim: T.red, shade: 0.84, gloss: 0.6 },
});
/** blades for a cut into red. One white blade only: a second one, with white type behind it, is a fourth flash */
export const redRake = (T) => ({ lead: T.paper, main: T.red, thin: T.deep, tail: T.deep, side: T.ink });

/**
 * Runs the scene changes. Scene 0 is the house frame, `mid` are the piece's own
 * worlds (or functions of time), and the house frame closes it when the form ends.
 * Returns a function: give it the time and the camera, get back who is on which side.
 */
export function director(S, clock, { mid = [LIVE], cuts = [[0.02, 0.37]], rakes = [], out }) {
  const T = S.T, first = { lead: T.paper, main: T.green, tail: T.red, side: T.deep }, last = { lead: T.red, main: T.green, tail: T.paper, side: T.deep };
  const all = [...cuts, ...(clock.ends ? [[out, out + 0.42]] : [])], blades = all.map((_, i) => S.rake(rakes[i] || (i < cuts.length ? first : last))), worlds = [HOUSE, ...mid, HOUSE];
  const world = (k, t) => (typeof worlds[k] === "function" ? worlds[k](t) : worlds[k]);
  return (t, cam) => {
    const sc = scenes(t, all); let wipe = 1e6;
    blades.forEach((r, i) => { const x = r.run(i === sc.a ? sc.p : 0, cam); if (i === sc.a && sc.p > 0) wipe = x; });
    S.set({ ...clock.at(t), A: world(sc.a, t), B: world(sc.b, t), wipe }); return sc;
  };
}

/** a line of letters coming up out of the turf; the middle ones lead. Returns how far it has lifted what stands on it */
export function rise(w, t, t0, hit, y = FLOOR, x = 0, { spread = 0.10, over = 0.055 } = {}) {
  let lead = 0; const n = w.letters.length, mid = Math.max((n - 1) / 2, 0.5);
  w.letters.forEach((l, i) => { const d = (Math.abs(i - (n - 1) / 2) / mid) * spread, p = slam(t, t0 + d, hit + d, { over, power: 1.5, freq: 4.4, damp: 10 }); l.position.y = (p - 1) * (w.cap + 14); lead = Math.max(lead, d < 0.35 * spread ? p : 0); });
  w.position.set(x, y, 0); w.opacity = t > t0 - 0.02 ? 1 : 0; return lead;
}
/** and back down into it; returns how far the slowest letter has got */
export function sink(w, t, t0, t1) { let q = 1; const n = w.letters.length, mid = Math.max((n - 1) / 2, 0.5); w.letters.forEach((l, i) => { const d = (Math.abs(i - (n - 1) / 2) / mid) * 0.08, p = E.in3(prog(t, t0 + d, t1 + d)); l.position.y = -p * (w.cap + 14); q = Math.min(q, p); }); if (q >= 1) w.opacity = 0; return q; }

/** a word with the trail it leaves when it flies in */
export function flyer(S, text, cap, style, depth = cap * 0.43) {
  const w = S.word(text, { cap, depth, ...style }), trail = [0, 1, 2, 3].map(() => S.word(text, { cap, flat: true, blend: true, color: S.T.paper, shade: 1 }));
  trail.forEach((g) => { g.isWord = false; g.traverse((c) => { c.renderOrder = -5; }); }); w.trail = trail; w.all = [w, ...trail]; return w;
}
/** out of the depth, and stopped dead */
export function fly(w, t, t0, hit, y = FLOOR, x = 0, { from = -9000, over = 0.035 } = {}) {
  const p = slam(t, t0, hit, { over }); w.position.set(x, y, t < hit ? lerp(from, 0, p) : (p - 1) * 2600); w.opacity = clamp((t - t0) / 0.05);
  w.trail?.forEach((g, i) => { const u = t - 0.022 * (i + 1), q = slam(u, t0, hit, { over: 0 }), o = u < hit ? clamp((u - t0) / 0.05) * (0.34 - 0.07 * i) : 0; g.position.set(x, y, lerp(from, -170, q)); g.opacity = o * (t < hit + 0.09 ? 1 : 0); });
}
/** something heavy landed on this at t0: how far it is pushed down */
export const press = (t, t0, a = 15) => (t > t0 ? Math.max(0, a * decay(t, t0, 7) * Math.cos((t - t0) * 34)) : 0);
/** a mark dropped from above onto y; it bounces once, barely */
export function drop(m, t, hit, y, x = 0, { from = 1150 } = {}) {
  const e = slam(t, hit - 0.30, hit, { over: 0, power: 2.1 }), b = t > hit ? 20 * Math.abs(Math.sin((t - hit) * 15)) * decay(t, hit, 9) : 0;
  m.position.set(x, y + lerp(from, 0, Math.min(1, e)) + b, 0); m.opacity = t > hit - 0.30 ? 1 : 0;
}
/** confetti from both sides, launched from outside the picture */
export function cannons(pair, t, t0, k = 1, { up = 3700, across = 2800, spread = [1800, 1900, 1600] } = {}) {
  pair.forEach((q, i) => { const s = i ? 1 : -1; q.u.uFrom.value.set(1420 * s, -380, -200); q.u.uVel.value.set(-across * s, up, 100); q.u.uSpread.value.set(...spread); q.at(t - t0, k); });
}
/** a bar's height on a two-a-second beat: only size moves, never brightness. `L` seconds hold a whole number of beats */
export function beat(t, i, L, { low = 0.52, seed = 0 } = {}) {
  const u = (((t % L) + L) % L) * 2, n = Math.floor(u), f = u - n, total = Math.round(L * 2), h = (k) => { const s = Math.sin((i + seed) * 12.9898 + (k % total) * 78.233) * 43758.5453; return low + (1 - low) * (s - Math.floor(s)); };
  const hit = E.out3(clamp(f / 0.22)), a = h(n + total - 1), b = h(n); return (a * 0.72 + (b - a * 0.72) * hit) * (1 - 0.28 * E.sine(clamp((f - 0.22) / 0.78)));
}

/** letters standing up one after another, like people in the bleachers. Returns how far the line has lifted what stands on it */
export function wave(w, t, t0, { up = 0.27, step = 0.02, y = FLOOR, x = 0, over = 0.075 } = {}) {
  let lead = 0; w.letters.forEach((l, i) => { const p = slam(t, t0 + step * i, t0 + step * i + up, { over, power: 1.5, freq: 4.4, damp: 10 }); l.position.y = (p - 1) * (w.cap + 14); lead = Math.max(lead, p); });
  w.position.set(x, y, 0); w.opacity = t > t0 - 0.02 ? 1 : 0; return lead;
}
/** the size a line can be: as big as asked, or as big as fits. Under the 130 px floor it stops the build and says why */
export function fit(S, text, max, wide) {
  for (const ch of text) if (ch !== " " && S.type.font.charToGlyphIndex(ch) === 0) throw new Error(`Industry Black has no "${ch}" (in "${text}")`);
  const cap = Math.floor(Math.min(max, (100 * wide) / S.type.layout(text, 100).width)); if (cap < 130) throw new Error(`"${text}" is too long: in ${Math.round(wide)} px it would be ${cap} px tall, and nothing goes under 130. Shorten it`);
  return cap;
}

/** a face that tips up at the lights must not flare white: k is how far over it is, 0 facing us, 1 edge-on */
export function flare(g, k) { (g.flares ||= (() => { const l = []; g.traverse((o) => { if (o.material?.uniforms.uFlare) l.push(o.material.uniforms.uFlare); }); return l; })()).forEach((u) => { u.value = 1 - 0.95 * clamp(k * 3.2); }); }
/**
 * The set's flip: a thing turns half over about its middle and shows its other face, as the slab
 * in Turnover does. Each face is a list of objects placed about (x, 0) and in front of z = 0.
 */
export function flipper(S, faces) {
  const g = new THREE.Group(); S.scene.add(g);
  const hs = faces.map((list) => { const h = new THREE.Group(); list.forEach((o) => h.add(o)); g.add(h); return h; });
  /** from face a to face b, p 0..1; `ring` is what is left of the landing */
  g.show = (a, b, p, ring = 0) => { if (p >= 1) { a = b; p = 0; } /* landed: the same pose as never having turned, so loops close */ hs.forEach((h, i) => { const front = i === a && p < 0.5, back = i === b && p >= 0.5; h.visible = front || back; h.rotation.x = back ? Math.PI : 0; }); g.rotation.x = -Math.PI * p + ring;
    const moving = p > 0 && p < 1; flare(g, Math.sin(Math.PI * p)); faces.flat().forEach((o) => { o.turning = moving; }); };
  return g;
}
export const landed = (t, hit, a = 0.07) => (t > hit ? a * decay(t, hit, 9) * Math.sin((t - hit) * 32) : 0);
/** numbers that flip on the second: only the digits that change turn over. values[i] lands at t0 + i and stays one second */
export function roller(S, values, { cap, depth = cap * 0.17, style, ground = true, R = 0.26 }) {
  const step = S.type.layout("0", cap).width + cap * 0.10, parts = (v) => (v == null ? [] : [...v].map((c, i) => [c, i - (v.length - 1) / 2])), at = new Map();
  values.forEach((v) => parts(v).forEach(([c, x]) => { if (!at.has(x)) at.set(x, []); if (!at.get(x).includes(c)) at.get(x).push(c); }));
  const slots = [...at].map(([x, chars]) => { const words = chars.map((c) => { const w = S.word(c, { cap, depth, ...(typeof style === "function" ? style(x) : style), ground }); w.position.set(c === "1" && x < 0 ? cap * 0.07 : 0, -cap / 2, depth / 2); return w; }), g = flipper(S, words.map((w) => [w])); g.slot = x; g.chars = chars; g.words = words; return g; });
  const face = (g, v) => { const q = parts(v).find((k) => k[1] === g.slot); return q ? g.chars.indexOf(q[0]) : -1; };
  return {
    slots, words: slots.flatMap((g) => g.words), width: step * Math.max(...values.map((v) => v.length)),
    put(t, t0, x, y, z = 0) { const u = t - t0, i = Math.floor(u + R), p = clamp((u - i + R) / R); slots.forEach((g) => { const a = face(g, values[i - 1]), b = face(g, values[i]); if (a === b) g.show(a, a, 0); else g.show(a, b, E.io3(p), p >= 1 ? landed(u, i) : 0); g.position.set(x + g.slot * step, y + cap / 2, z - depth / 2); }); },
  };
}

/**
 * The lower third every overlay is built on: a slanted bar with the mark on its
 * left end and one or two lines of type. It enters and leaves behind a short
 * Rake that stays inside the bar's own strip, so the live picture is never covered.
 * `badge` puts a number where the mark goes; `then` is a second set of lines the first flips into.
 */
export function lowerThird(S, clock, { lines, mark, badge, then, flipAt = 3, markH, knockout = false, color, side, rim, edge, blades, pop, gap = 84, room = 0, extra }) {
  const { T } = S, two = lines.length > 1, base = -486, caps = lines.map((l) => l.cap || (two ? 132 : 138)), h = two ? caps[0] + caps[1] + 82 : 232, dark = color === T.red ? T.ink : T.deep; color ||= T.green; side ||= dark; rim ||= color === T.red ? T.red : T.onGreen; edge ||= color === T.red ? T.paper : T.red;
  const H = markH || (two ? 338 : 312), em = mark ? S.mark(mark, { height: H, depth: 42, side, knockout }) : null, num = badge ? S.word(badge.text, { cap: badge.cap, depth: 60, color: T.paper, side: T.red, rim, ground: false, shade: 0.86 }) : null; em?.each((u) => { u.uGround.value = 0; });
  const mk = (l, i) => S.word(l.text, { cap: caps[i], depth: 46, color: l.color || T.paper, side, rim, ground: false, shade: 0.86 }), words = lines.map(mk), next = (then || []).map(mk), flips = next.map((w, i) => flipper(S, [[words[i]], [w]]));
  const left = -856, x0 = left + (em || num ? (em || num).width + gap : 0), wide = Math.max(...[...words, ...next].map((w) => w.width)), right = x0 + wide + room; if (right > 864) throw new Error(`overlay: "${[...lines, ...(then || [])].map((l) => l.text).join(" / ")}" runs ${Math.ceil(right - 864)} px past title-safe`);
  const b0 = em || num ? -812 : -1060, b1 = right + 110 < 830 ? right + 110 : 1280, bw = b1 - b0, bx = (b0 + b1) / 2, band = { y: base + (two ? 202 : 172), h: two ? 440 : 380 };
  const pl = S.plate(bw, h, { color, side, depth: 70, shade: color === T.red ? 0.8 : 0.62 }), ln = S.plate(bw, 12, { color: edge, side: dark, depth: 74, bevel: 2 });
  const rk = blades || (color === T.red ? { lead: T.paper, main: T.red, tail: T.deep, side: T.ink } : { lead: T.paper, main: T.green, tail: T.red, side: T.deep }), r1 = S.rake(rk, band), r2 = S.rake(rk, band), parts = [pl, ln, ...(em ? [em] : []), ...(num ? [num] : []), ...(then ? flips : words)];
  const ys = two ? [base + 38 + caps[1] + 30, base + 38] : [base + 12 + (h - caps[0]) / 2], y0 = Math.max(base + 8, base + (two ? 237 : 190) - H / 2), hits = [HIT, HIT + 0.12], land = two ? 0.68 : 0.62;
  return {
    words: [...words, ...next, ...(num ? [num] : [])], marks: em ? [em] : [], size: Math.min(...caps),
    update(t) {
      const out = clock.T - 0.62, [kx, ky] = kick(t, [[HIT, 7], [land, 9]]), cam = { ex: lerp(-220, 60, E.sine(prog(t, 0.2, clock.T - 1))), ey: -40, ez: 2200, x: kx, y: ky };
      const p1 = prog(t, 0, 0.42), p2 = prog(t, out, out + 0.42), a = r1.run(p1, cam), b = r2.run(p2, cam), on = p1 > 0 && p2 < 1, vis = p2 > 0 ? 1 : p1 < 1 ? -1 : 0;
      S.set({ A: LIVE, B: LIVE, wipe: p2 > 0 ? b : a });
      const show = (o) => { o.visible = on; o.traverse((q) => { if (q.material?.uniforms.uVis) q.material.uniforms.uVis.value = vis; }); if (o.u?.uVis) o.u.uVis.value = vis; }; parts.forEach(show);
      pl.position.set(bx, base + 12, -60); ln.position.set(bx - 2, base, -58);
      words.forEach((w, i) => {
        const t0 = 0.10 + 0.12 * i, p = slam(t, t0, hits[i], { over: 0.05 }), g = flips[i]; if (!g) punch(w, x0 + w.width / 2, ys[i], w.cap, p); w.opacity = on ? clamp((t - t0) / 0.06) : 0; if (!g) return;
        /* the line turns over about its own middle */
        const q = next[i], z = 23, at = flipAt + 0.10 * i; g.position.set(0, ys[i] + caps[i] / 2, -z); punch(w, x0 + w.width / 2, -caps[i] / 2, w.cap, p); w.position.z = z; q.position.set(x0 + q.width / 2, -caps[i] / 2, z); q.opacity = 1; g.show(0, 1, E.io3(prog(t, at - 0.34, at)), landed(t, at));
      });
      if (em) { stamp(em, left + em.width / 2, y0, H, t, land - 0.24, land); if (!on) em.opacity = 0; }
      if (num) { punch(num, left + num.width / 2, base + 34, num.cap, slam(t, land - 0.28, land, { over: 0.06 })); num.opacity = on ? clamp((t - land + 0.28) / 0.05) : 0; }
      S.sweep(prog(t, 1.4, 2.3), 1); const s2 = clock.T * 0.6; if (t > s2) S.sweep(prog(t, s2, s2 + 0.9), 1);
      if (pop) cannons(pop, t, HIT, 1 - prog(t, 2.6, 3.4), { up: 2700, across: 2100, spread: [1500, 1500, 900] });
      extra?.({ t, on, vis, show, x0, right, base, h, cam }); return cam;
    },
  };
}

/* ------------------------------------------------------------ the flight */
/** a list of marks standing along the field, and a camera that passes them. Each item: { o: object, x, dist, y } */
export function march(S, items, { period = 0, see = 5200, fade = 1900, pass = 1e9 } = {}) {
  /* `y` lifts a mark off the turf: the wordmark ends in a small line of type that its own reflection would run into */
  /* only the next mark shows ahead, so nothing crowds the one in front of us; with `pass`, a mark lets go once we are beside it */
  return (d, sc, scene) => items.forEach((m, i) => {
    let z = d - m.dist; if (period) z = 2200 - ((((2200 - z) % period) + period) % period);
    const near = z < 2140, far = z > -see, on = m.o.inScene !== false && near && far; m.o.visible = on; if (!on) return;
    m.o.position.set(m.x, m.y ?? FLOOR, z); const k = clamp((z + see) / fade) * (1 - clamp((z - (m.pass ?? pass)) / 600)); m.o.traverse((q) => { if (q.material?.uniforms.uOpacity) q.material.uniforms.uOpacity.value = k; }); m.o.visible = k > 0.001; if (i < 8 && !(m.y > FLOOR + 60)) S.foot(i % 8, m.x - m.half, m.x + m.half, z, 0.75 * k, sc.side(scene));
  });
}
