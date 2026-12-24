/** Runs in the page: takes one job from the server, draws it, sends the frames back. */
import * as THREE from "three";
import * as opentype from "opentype";
import { Engine, W, H } from "./engine.js";
import { Stage } from "./stage.js";
import { TAU, E, clamp, prog } from "./time.js";

const post = (url, body) => fetch(url, { method: "POST", body });
const say = (m) => post("/log", String(m));

/** a piece's clock: turns a frame time into loop phase and envelope, for whichever form is being made */
export function makeClock(piece, form) {
  const T = piece.seconds[form], L = piece.seconds.loop || T, at0 = piece.loopAt, ends = form === "full";
  const [sa, sb] = piece.loopSweep || [L * 0.34, L * 0.34 + 1];
  return {
    T, L, loopAt: at0, ends, form,
    time: (u) => (form === "loop" ? at0 + u : u),
    at(t) {
      const turn = Math.round(((t - at0) / L) * 1e9) / 1e9, phi = TAU * (turn - Math.floor(turn));   // the loop's last frame lands on exactly the numbers of its first
      const env = form === "loop" ? 1 : E.io3(prog(t, 0.3, Math.min(3, at0))) * (1 - E.io3(prog(t, T - 1.9, T - 0.02)));
      return { phi, env, turn, L };
    },
    /** 1, falling to 0 just before the loop point, for anything started before it: nothing left over may cross the seam */
    settle: (t, t0) => (t0 >= at0 ? 1 : 1 - E.sine(prog(t, at0 - 0.9, at0))),
    /** the light sweep: the build's own passes, then once per loop */
    sweep(t, passes) {
      if (t >= at0) { const u = t - at0; if (u >= sa && u <= sb && (!ends || !passes.some(([a, b]) => a > at0 && a < at0 + sb && b > at0 + sa))) return prog(u, sa, sb); }
      for (const [a, b] of passes) if (t > a && t < b) return prog(t, a, b);
      return 0;
    },
  };
}

/* ---- where things are on the board ---- */
const box = new THREE.Vector3(), m4 = new THREE.Matrix4();
function project(e, mesh, ground) {
  const b = mesh.geometry.boundingBox, r = { l: 1e9, t: 1e9, r: -1e9, b: -1e9 };
  m4.multiplyMatrices(e.cam.projectionMatrix, e.cam.matrixWorldInverse);
  if (ground) { const top = box.set(0, b.max.y, 0).applyMatrix4(mesh.matrixWorld).y; if (top <= e.U.uFloorY.value) return null; }
  for (let i = 0; i < 8; i++) {
    box.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(mesh.matrixWorld);
    if (ground) box.y = Math.max(box.y, e.U.uFloorY.value);
    box.applyMatrix4(m4); const x = (box.x * 0.5 + 0.5) * W, y = (0.5 - box.y * 0.5) * H;
    r.l = Math.min(r.l, x); r.r = Math.max(r.r, x); r.t = Math.min(r.t, y); r.b = Math.max(r.b, y);
  }
  return r;
}
const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const place = (e, st, t) => { const cam = st.update(t); e.setCamera(cam); e.scene.updateMatrixWorld(); };

/** how far the fastest solid thing moves while the shutter is open, in output px */
function travel(e, st, t, sh) {
  const list = []; e.scene.traverse((o) => { if (o.isMesh && o.geometry.boundingBox && (o.solid || o.layers.isEnabled(1))) list.push(o); });
  place(e, st, t - sh / 2); const a = list.map((o) => (shown(o) ? project(e, o) : null));
  place(e, st, t + sh / 2); let m = 0;
  list.forEach((o, i) => { if (!a[i] || !shown(o)) return; const b = project(e, o), q = a[i]; if (b.r < 0 || b.l > W || b.b < 0 || b.t > H) return; m = Math.max(m, Math.min(260, Math.max(Math.abs(b.l - q.l), Math.abs(b.r - q.r), Math.abs(b.t - q.t), Math.abs(b.b - q.b)))); });
  if (!Number.isFinite(m)) throw new Error(`something in the scene has no size at ${t.toFixed(3)} s`);
  return m * e.scale;
}

const SAFE = { l: W * 0.05, t: H * 0.05, r: W * 0.95, b: H * 0.95 }, MIN_CAP = H * 0.12;
function audit(e, st, piece, clock) {
  const bad = new Map(), note = (k, t, m) => { if (!bad.has(k)) bad.set(k, { m, from: t, to: t }); else bad.get(k).to = t; };
  const holds = clock.form === "loop" ? [[0, clock.T]] : piece.holds[clock.form], caps = {};
  for (let i = 0; i <= clock.T * 60; i++) {
    const u = i / 60, t = clock.time(u); place(e, st, t);
    const hold = holds.some(([a, b]) => u >= a && u <= b), box_ = (o, meshes) => { let r = null; for (const m of meshes) { const q = project(e, m, m.material.uniforms.uGround.value > 0.5); if (!q) continue; r = r ? { l: Math.min(r.l, q.l), t: Math.min(r.t, q.t), r: Math.max(r.r, q.r), b: Math.max(r.b, q.b) } : q; } return r; };
    for (const w of st.words) {
      if (!shown(w) || w.opacity < 0.02) continue; const r = box_(w, w.letters); if (!r) continue;
      if (r.l < -0.5 || r.t < -0.5 || r.r > W + 0.5 || r.b > H + 0.5) note("edge:" + w.text, u, `"${w.text}" touches the frame edge (${r.l.toFixed(0)},${r.t.toFixed(0)})-(${r.r.toFixed(0)},${r.b.toFixed(0)})`);
      if (hold) {
        if (r.l < SAFE.l - 1 || r.t < SAFE.t - 1 || r.r > SAFE.r + 1 || r.b > SAFE.b + 1) note("safe:" + w.text, u, `"${w.text}" leaves title-safe in the hold (${r.l.toFixed(0)},${r.t.toFixed(0)})-(${r.r.toFixed(0)},${r.b.toFixed(0)})`);
        if (w.turning) continue;   // edge-on for a moment in the middle of a flip: size counts when it is still
        const l = w.letters[0], a = box.set(0, 0, 0).applyMatrix4(l.matrixWorld).applyMatrix4(m4).y, b = box.set(0, w.cap, 0).applyMatrix4(l.matrixWorld).applyMatrix4(m4).y, c = Math.abs(b - a) * H / 2;
        caps[w.text] = Math.min(caps[w.text] ?? 1e9, c); if (c < MIN_CAP) note("size:" + w.text, u, `"${w.text}" capitals ${c.toFixed(0)} px, under ${MIN_CAP.toFixed(0)}`);
      }
    }
    if (hold) for (const k of st.also || []) { if (!shown(k)) continue; const l = []; k.traverse((o) => { if (o.isMesh) l.push(o); }); const r = box_(k, l); if (r && (r.l < SAFE.l - 1 || r.t < SAFE.t - 1 || r.r > SAFE.r + 1 || r.b > SAFE.b + 1)) note("safe:" + k.name, u, `${k.name} leaves title-safe in the hold (${r.l.toFixed(0)},${r.t.toFixed(0)})-(${r.r.toFixed(0)},${r.b.toFixed(0)})`); }
    if (hold && !piece.travels) for (const k of st.marks) { if (!shown(k) || k.opacity < 0.02) continue; const r = box_(k, k.children); if (r && (r.l < SAFE.l - 1 || r.t < SAFE.t - 1 || r.r > SAFE.r + 1 || r.b > SAFE.b + 1)) note("safe:" + k.file, u, `${k.file} leaves title-safe in the hold (${r.l.toFixed(0)},${r.t.toFixed(0)})-(${r.r.toFixed(0)},${r.b.toFixed(0)})`); }
  }
  return { problems: [...bad.values()].map((b) => `${b.m} at ${b.from.toFixed(2)}-${b.to.toFixed(2)} s`), caps };
}

/**
 * Flashes, counted the way WCAG 2.3.1 and the broadcasters do. Each area of the picture counts its own turns:
 * a swing of 10% in luminance (or into or out of saturated red), and the next one back the other way. Two turns
 * make a flash. The score is the most flashes that at least a quarter of the picture sees inside one second.
 */
function flashes(e, st, clock, fps) {
  const n = Math.round(clock.T * fps), gw = 32, gh = 18, N = gw * gh, L = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), lut = Array.from({ length: 256 }, (_, i) => L(i / 255));
  const track = () => Array.from({ length: N }, () => ({ lo: 9, hi: -9, dir: 0, at: [] })), kinds = { lum: { th: 0.1, c: track(), worst: 0, when: 0 }, red: { th: 20 / 320, c: track(), worst: 0, when: 0 } };
  for (let i = 0; i < n; i++) {
    e.frame(st, clock.time((i / n) * clock.T), { samples: 4, shutter: 0.5 / fps }); const p = e.readRGBA(), cw = e.w / gw, ch = e.h / gh;
    for (let k = 0; k < N; k++) {
      const x0 = (k % gw) * cw, y0 = Math.floor(k / gw) * ch; let r = 0, g = 0, b = 0, m = 0;
      for (let y = y0; y < y0 + ch; y++) for (let x = x0; x < x0 + cw; x++) { const q = (y * e.w + x) * 4; r += lut[p[q]]; g += lut[p[q + 1]]; b += lut[p[q + 2]]; m++; }
      r /= m; g /= m; b /= m;
      for (const key in kinds) {
        const K = kinds[key], s = K.c[k], v = key === "lum" ? 0.2126 * r + 0.7152 * g + 0.0722 * b : r / (r + g + b + 1e-6) >= 0.8 ? Math.max(0, r - g - b) : 0, dark = (a) => key === "red" || a < 0.8;
        /* lo and hi: the extremes since the last turn */
        s.lo = Math.min(s.lo, v); s.hi = Math.max(s.hi, v);
        if (s.dir <= 0 && v - s.lo >= K.th && dark(s.lo)) { s.dir = 1; s.lo = s.hi = v; s.at.push(i); }
        else if (s.dir >= 0 && s.hi - v >= K.th && dark(v)) { s.dir = -1; s.lo = s.hi = v; s.at.push(i); }
        else if (s.dir > 0) s.lo = v; else if (s.dir < 0) s.hi = v;
        while (s.at.length && s.at[0] <= i - fps) s.at.shift();
      }
    }
    for (const key in kinds) { const K = kinds[key], f = K.c.map((s) => s.at.length / 2).sort((a, b) => b - a)[Math.floor(N / 4)]; if (f > K.worst) { K.worst = f; K.when = i / fps; } }
  }
  return { lum: kinds.lum.worst, red: kinds.red.worst, when: Math.max(kinds.lum.when, kinds.red.when) };
}

async function send(i, buf) {
  const k = 8, n = Math.ceil(buf.length / k / 4096) * 4096;
  await Promise.all(Array.from({ length: k }, (_, j) => post(`/frame?i=${i}&k=${j}&n=${k}`, buf.subarray(j * n, Math.min(buf.length, (j + 1) * n))).then((r) => { if (!r.ok) throw new Error("server refused a frame"); })));
}

async function run() {
  const job = await (await fetch("/job")).json();
  const font = opentype.parse(await (await fetch("/font")).arrayBuffer());
  const piece = (await import(`/pieces/${job.file}`)).default;
  const names = [...new Set(["LRHS Mustang 4.svg", ...(job.marks || [])])], marks = Object.fromEntries(await Promise.all(names.map(async (f) => [f, await (await fetch("/mark/" + encodeURIComponent(f))).text()])));
  const alpha = job.form === "overlay", e = new Engine({ width: job.w, height: job.h, alpha }), S = new Stage(e, { font, marks, T: job.T });
  const photo = job.photo ? await new THREE.TextureLoader().loadAsync("/photo") : null; if (photo) { photo.generateMipmaps = true; photo.minFilter = THREE.LinearMipmapLinearFilter; photo.anisotropy = 8; }
  const clock = makeClock(piece, job.form), st = (alpha ? piece.overlay : piece.full)(S, clock, { ...job.data, photo });
  st.reflecting = (on) => S.reflecting(on);
  await post("/ready", "");

  if (job.kind === "render") {
    const n = job.frames, sh = (0.5 * clock.T) / n; let buf = null, pending = Promise.resolve(), spare = null;
    for (let i = 0; i < n; i++) {
      const t = clock.time((i / n) * clock.T), s = Math.round(clamp(travel(e, st, t, sh) / 1.4, job.samples, 144));
      e.frame(st, t, { shutter: sh, samples: s, seed: i });
      const out = e.readYUV(spare); spare = null; await pending;
      pending = send(i, out).then(() => { spare = out; }); buf = out;
    }
    await pending; void buf;
  } else if (job.kind === "stills") {
    for (const [i, u] of job.times.entries()) {
      const t = clock.time(u), sh = (0.5 * clock.T) / Math.round(clock.T * 60), s = job.fixed || Math.round(clamp(travel(e, st, t, sh) / 1.4, job.samples, 144));
      e.frame(st, t, { shutter: sh, samples: s, seed: job.fixed ? 0 : Math.round(u * 60) }); if (job.probe) await say(e.probe()); await send(i, e.readRGBA(job.ow || e.w, job.oh || e.h));
    }
  } else if (job.kind === "audit") { await post("/result", JSON.stringify(audit(e, st, piece, clock))); }
  else if (job.kind === "flash") { await post("/result", JSON.stringify(flashes(e, st, clock, 60000 / 1001))); }
  const err = e.gl.getError(); if (err) await say("GL error " + err);
  await post("/done", "");
}
window.addEventListener("error", (ev) => post("/fail", ev.message + " " + (ev.filename || "") + ":" + ev.lineno));
const cerr = console.error; console.error = (...a) => { cerr(...a); say(a.map(String).join(" ").slice(0, 3000)); };
run().catch((err) => post("/fail", String(err.stack || err)));
