/**
 * Hype intro: the whole brand system in one take. A giant LR takes the first hit
 * (0.40 s). We go straight through the opening in its R and out over the field,
 * past the Mustang, the claws, the wordmark, the band, the retro mark and the
 * crest, faster each time, and come out into GO MUSTANGS.
 */
import { E, HIT, clamp, decay, kick, lerp, prog, pulse } from "../page/time.js";
import { FLOOR, LIVE, inScene, raysLeave } from "../page/stage.js";
import { director, lowerThird, march } from "../page/build.js";
import { finale } from "../page/finale.js";

const CUT = 6.75, OUT = 15.1;
/* when we are where: [seconds, how far, how fast]. Slow at each mark, quicker every time */
const PATH = [[0, 0, 0], [0.92, 0, 0], [2.0, 2200, 3200], [2.85, 4700, 900], [3.6, 7300, 1000], [4.32, 9900, 1100], [5.0, 12500, 1250], [5.65, 15100, 1450], [6.28, 17700, 2300], [7.1, 25000, 12000]];
const hermite = (t, P, v, d) => { let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const [t0, , ] = P[i], [t1] = P[i + 1], h = t1 - t0, s = clamp((t - t0) / h), a = P[i][v], b = P[i + 1][v], m0 = d ? P[i][d] * h : 0, m1 = d ? P[i + 1][d] * h : 0; return (2 * s ** 3 - 3 * s ** 2 + 1) * a + (s ** 3 - 2 * s ** 2 + s) * m0 + (-2 * s ** 3 + 3 * s ** 2) * b + (s ** 3 - s ** 2) * m1; };

const piece = {
  id: "20", slug: "hype-intro", title: "Hype Intro", loopAt: 10.8, travels: true,
  seconds: { full: 16, loop: 8, overlay: 6 },
  use: "The team runs out. Ends on GO MUSTANGS, which the loop holds.",
  marks: "LR (LRHS Emblem 3.svg), Mustang (LRHS Mustang.svg), Clawed (LRHS Clawed.svg), Wordmark (LRHS Wordmark 2.svg), Band Emblem (LRHS Band Emblem.svg), Retro Logo (LRHS Retro Logo 2.svg), Crest (LRHS Grad Mark.svg), Emblem (LRHS Emblem.svg)",
  keys: { full: [0.6, 3.62, 11.5], loop: [0, 2.7, 5.3], overlay: [0.42, 2.6, 5.35] },
  holds: { full: [[9.2, 15.0]], overlay: [[1.0, 5.0]] },

  full(S, clock) {
    const { T } = S, H = 860, lr = S.mark("LRHS Emblem 3.svg", { height: H, depth: 170, side: T.deep }), f = finale(S, { top: "GO", bottom: "MUSTANGS", capTop: 262, capBottom: 204, fromDepth: true });
    /* the opening in the R, measured from the drawing: 72.0% across, 55.0% down */
    const hx = lr.width * (0.7204 - 0.5), hy = FLOOR + H * (1 - 0.5505);
    const plaque = S.box(560, 820, { depth: 54, color: T.paper, side: T.green, shade: 0.93, gloss: 0.3, bevel: 5 }), crest = S.mark("LRHS Grad Mark.svg", { height: 730, depth: 0.4, step: 0.05, bevel: 0, side: "#7E958A", shade: 0.97, gloss: 0.35 }); crest.position.set(0, 45, 1); plaque.add(crest);
    const mk = (file, height, knockout) => S.mark(file, { height, depth: 90, side: T.deep, knockout }), run_ = [[mk("LRHS Mustang.svg", 700), 4700], [mk("LRHS Clawed.svg", 780), 7300], [mk("LRHS Wordmark 2.svg", 700, true), 9900], [mk("LRHS Band Emblem.svg", 800), 12500], [mk("LRHS Retro Logo 2.svg", 500, true), 15100], [plaque, 17700]];
    const items = [{ o: lr, half: lr.width / 2, x: 0, dist: 0, pass: 3000 }, ...run_.map(([o, dist], i) => { const half = (o.width || 560) / 2; return { o, half, dist, x: hx + (i & 1 ? -1 : 1) * (half + 760), ...(o.file?.includes("Wordmark") && { y: FLOOR + 46 }) }; })], go = march(S, items, { see: 2520, fade: 600, pass: 900 });
    /* the camera's side to side: to the opening first, then to each mark */
    /* it holds on a mark, then whips across to the next one before this one reaches us */
    const at = items.slice(1).map((m) => PATH.find((p) => p[1] === m.dist)[0]), side = [[0, 0], [0.42, 0], [1.5, hx], [2.04, hx], [2.5, items[1].x], ...items.slice(1).flatMap((m, i) => (i < 5 ? [[at[i] + 0.04, m.x], [at[i] + 0.40 * (at[i + 1] - at[i]), items[i + 2].x]] : [[at[i] + 0.02, m.x], [at[i] + 0.42, m.x + 1500], [7.1, m.x + 1500]]))];
    const run = director(S, clock, { mid: [LIVE, LIVE], cuts: [[0.02, 0.37], [CUT, CUT + 0.36]], rakes: [undefined, { lead: T.red, main: T.green, tail: T.paper, side: T.deep }], out: OUT });
    return {
      words: f.words, marks: [...items.filter((m) => m.o.isMark).map((m) => m.o), crest, ...f.marks], size: f.size, travels: true,
      update(t) {
        const c = clock.at(t), t0 = CUT + 0.02, late = t >= CUT, d = hermite(Math.min(t, 7.1), PATH, 1, 2), x = hermite(Math.min(t, 7.1), side, 1), into = E.io3(prog(t, 0.8, 1.8)) * (1 - E.io3(prog(t, 2.1, 2.9))), [kx, ky] = kick(t, [[HIT, 18], ...f.kicks(t0)]), D = S.drift(c, 120, 20), z = f.cam(t, t0);
        /* for the way through the R, the eye itself has to line up with the opening */
        const fly = t < CUT + 0.36, over = 1 - E.io3(prog(t, CUT, CUT + 0.36)), cam = fly ? { ex: 0, ey: lerp(-120, 0, into), ez: 2200, x: lerp(kx, x, 1) * over + (late ? 0 : kx), y: ky + hy * into, zoom: lerp(z.zoom, 1, over) } : { ...D, x: kx, y: ky, zoom: z.zoom, ey: D.ey + z.ey }; if (fly && late) { cam.ex = D.ex * (1 - over); cam.ey = lerp(D.ey + z.ey, -120, over); }
        const sc = run(t, cam); S.follow(cam.x - kx); S.scroll(d, { sc });
        if (inScene(sc, 1, ...items.map((m) => m.o))) {
          go(d, sc, 1); if (d < 2150) lr.opacity = t > 0.05 ? 1 : 0; if (t < HIT) lr.position.z = -7000 * (1 - E.in3(prog(t, 0.05, HIT)));
          const w = 0.5 * decay(t, HIT, 2.2); S.ring(0, 0, 0, t - HIT, 1.3 * (d < 1500 ? 1 : 0)); S.backlight(0, 60, 620, 0.8 * prog(t, HIT, HIT + 0.3) * (1 - prog(d, 0, 1800)), sc.side(1)); S.sweep(prog(t, 0.5, 1.0) < 1 ? prog(t, 0.5, 1.0) : ((d - 4700 + 1300 + 26000) % 2600) / 2600, 0.8);
          S.e.post.rays = 0.30 * pulse(t, HIT - 0.02, 0.05, 2) + 0.10 * w + 0.10 * prog(t, 2.4, 3.2); S.e.post.rayY = 40; S.e.post.rayR = 420; raysLeave(S, sc, 1);
        }
        if (inScene(sc, 2, ...f.props)) f.at(t, t0, clock, c, sc, 2);
        return cam;
      },
    };
  },
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "MUSTANGS", cap: 150 }], mark: "LRHS Emblem.svg" }),
};
export default piece;
