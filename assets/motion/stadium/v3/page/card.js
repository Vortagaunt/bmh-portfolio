/** The name card: a panel on the left, names on the right. Used by everything with a person in it. */
import { E, clamp, slam, lerp } from "./time.js";
import { FLOOR } from "./stage.js";
import { fit, fly, flyer } from "./build.js";

export const LEFT = -864, PANEL = 560, TALL = 766, X0 = -222, WIDE = 864 - X0;   // the panel, and where the names start and how much room they have
const up = (s) => String(s).trim().toUpperCase();

/** first and last name, as big as each can be. The last name stands at y0, the first on top of it */
export function names(S, data, y0, { first = 150, last = 250, gap = 32, style }) {
  const f = up(data.first), l = up(data.last), cl = fit(S, l, last, WIDE), cf = Math.min(fit(S, f, first, WIDE), cl), L = flyer(S, l, cl, style, 90), F = flyer(S, f, cf, style, 70); L.y0 = y0; F.y0 = y0 + cl + gap; [L, F].forEach((w) => { w.x0 = X0 + w.width / 2; });
  return { L, F, all: [...L.all, ...F.all], words: [L, F], top: F.y0 + cf, land(t, h1, h2) { fly(L, t, h1 - 0.32, h1, L.y0, L.x0); fly(F, t, h2 - 0.32, h2, F.y0, F.x0); } };
}
/** the panel comes up out of the turf, turning to face us */
export function raise(g, t, t0, hit, x, { h = g.h, turn = 0.9 } = {}) { const p = slam(t, t0, hit, { over: 0.025, power: 1.6 }); g.position.set(x, FLOOR - (1 - p) * (h + 40), -10); g.rotation.y = turn * (1 - E.io3(clamp((t - t0) / (hit - t0 + 0.35)))); g.fade(t > t0 ? 1 : 0); }
export const upper = up;
export { lerp };
