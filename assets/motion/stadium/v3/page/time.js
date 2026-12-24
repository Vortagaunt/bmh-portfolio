/**
 * Timing helpers. Everything on the board is a pure function of time, so any
 * frame (or motion-blur sub-frame) can be drawn in any order.
 */
export const HIT = 24 / (60000 / 1001);          // the family hit: frame 24, 0.40 s
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, b) => clamp((t - a) / (b - a));

export const E = {
  linear: (p) => p,
  in2: (p) => p * p,
  in3: (p) => p * p * p,
  in4: (p) => p ** 4,
  out3: (p) => 1 - (1 - p) ** 3,
  out5: (p) => 1 - (1 - p) ** 5,
  expoOut: (p) => (p >= 1 ? 1 : (1 - 2 ** (-10 * p)) / (1 - 2 ** -10)),
  expoIn: (p) => (p <= 0 ? 0 : (2 ** (10 * p) - 1) / (2 ** 10 - 1)),
  io3: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2),
  io5: (p) => (p < 0.5 ? 16 * p ** 5 : 1 - (-2 * p + 2) ** 5 / 2),
  sine: (p) => 0.5 - 0.5 * Math.cos(Math.PI * p),
};
/** a value that eases from a to b between t0 and t1 */
export const ease = (t, t0, t1, a, b, e = "io3") => lerp(a, b, E[e](prog(t, t0, t1)));

/**
 * A landing. 0 at t0, still speeding up when it reaches 1 at `hit` (that is what
 * gives it weight), then a short damped overshoot. Settled to nothing by ~0.5 s.
 */
export function slam(t, t0, hit, { over = 0.05, freq = 5.2, damp = 11, power = 2.6 } = {}) {
  if (t <= t0) return 0;
  if (t < hit) return ((t - t0) / (hit - t0)) ** power;
  const u = t - hit;
  return 1 + over * Math.exp(-damp * u) * Math.sin(TAU * freq * u);
}
/** a knock: 0 before t0, a sharp push that rings out */
export function knock(t, t0, { freq = 4.6, damp = 9 } = {}) {
  const u = t - t0;
  return u <= 0 ? 0 : Math.exp(-damp * u) * Math.sin(TAU * freq * u);
}
/** 0 before t0, 1 at t0, then falls away */
export const decay = (t, t0, k = 6) => (t < t0 ? 0 : Math.exp(-k * (t - t0)));
/** a soft pulse: up over `up` seconds, then down. Keeps white hits gentle. */
export const pulse = (t, t0, up = 0.05, k = 5) => (t < t0 ? 0 : t < t0 + up ? E.sine((t - t0) / up) : Math.exp(-k * (t - t0 - up)));

/** camera kick after a landing, in layout px */
export function kick(t, hits) {
  let x = 0, y = 0;
  for (const [t0, a] of hits) {
    const u = t - t0;
    if (u <= 0 || u > 0.7) continue;
    const e = a * Math.exp(-8.5 * u);
    x += e * 0.6 * Math.sin(TAU * 8.3 * u + 0.7);
    y += e * Math.sin(TAU * 6.7 * u);
  }
  return [x, y];
}

/** seeded random numbers, the same on every run */
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}
export function halton(i, b) {
  let f = 1, r = 0;
  for (i += 1; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); }
  return r;
}
