/**
 * Stadium video-board motion, version 3: a real 3D stadium drawn on the GPU.
 * The plan and the rules: assets/motion/stadium/v3/PLAN.md.
 *
 * Headless Chrome draws every frame into its own float buffers (three.js, our
 * shaders) and posts it back as 10-bit YUV; ffmpeg encodes it as it arrives.
 * Nothing goes through the browser's compositor or DevTools, and at most two
 * frames are ever in memory.
 *
 * Per piece, in OUT_DIR (default assets/motion/stadium/out/v3, gitignored):
 *   <nn>-<slug>-full-4k.mov / .mp4      house frame, in, hold, out, house frame
 *   <nn>-<slug>-in-4k.mov               full, cut on the loop's first frame
 *   <nn>-<slug>-loop-4k.mov / .mp4      the hold, seamless
 *   <nn>-<slug>-overlay-4k.mov          ProRes 4444, straight alpha
 *   (4K only: there are no 8K masters, by decision, 2026-12-24)
 *
 * Templates (Starting Lineup, Player of the Game, Senior Night) make one video per entry in
 * v3/data/<name>.json. Those files hold placeholders only. Put real names and photos in a folder
 * outside the repo with the same file names and point DATA at it; nothing in it is ever copied here.
 *
 * Run: node scripts/render-stadium-v3.mjs [01 02 ... | all]
 *   PREVIEW=1          stills and contact sheets of every form, no video (into v3/preview, or OUT_DIR when DATA is set)
 *   STILLS=0.3,1.2     stills at those times  (FORM=full|loop|overlay, RES=1080|4k)
 *   STRIP=0:1:12       a strip of 12 stills between those times
 *   CHECK=1            only the checks (they always run before a render, and stop it)
 *   RES=4k              the default       FORM=full,loop,overlay    default all three
 *   FPS=59.94|29.97    SAMPLES=16 (sub-frames for a still frame; fast ones take more by themselves)
 *   A finished file is skipped on the next run, unless anything it was drawn from has changed since.
 *   JOBS=2             how many videos to render at once (each has its own Chrome and ffmpeg)
 *   FORCE=1            render even if the disk check says it won't fit
 *   optional env: DATA, OUT_DIR, CHROME, FFMPEG, INDUSTRY_FONT
 */
import crypto from "node:crypto";
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { T, catalogue, fonts } from "../assets/motion/stadium/kit.mjs";

const root = process.env.LRHS_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const V3 = path.join(root, "assets", "motion", "stadium", "v3"), OUT = process.env.OUT_DIR || path.join(root, "assets", "motion", "stadium", "out", "v3");
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe", FFMPEG = process.env.FFMPEG || "ffmpeg";
const FPS_LABEL = process.env.FPS || "59.94", [FN, FD] = { "59.94": [60000, 1001], "29.97": [30000, 1001] }[FPS_LABEL] || [+FPS_LABEL, 1], FPS = FN / FD;
const SIZES = { 1080: [1920, 1080], "4k": [3840, 2160], 540: [960, 540], 108: [192, 108] };
const SAMPLES = +(process.env.SAMPLES || 16), FORMS = (process.env.FORM || "full,loop,overlay").split(",");
const { live, retired } = catalogue(root), FONT = fonts(root).files.industry, MARKS = path.join(root, "public", "images", "lrhs-marks");

/* ---------------- one job = one page in its own Chrome ---------------- */
const TYPES = { ".js": "text/javascript", ".html": "text/html" };
const FILES = { "/three": "node_modules/three/build/three.module.js", "/three.core.js": "node_modules/three/build/three.core.js", "/opentype": "node_modules/opentype.js/dist/opentype.mjs", "/clipper": "node_modules/clipper-lib/clipper.js" };
const HTML = `<!doctype html><meta charset="utf-8"><script>addEventListener("error",e=>fetch("/fail",{method:"POST",body:(e.message||"could not load "+(e.target&&(e.target.src||e.target.href)))+" "+(e.filename||"")+":"+(e.lineno||"")}),true);addEventListener("unhandledrejection",e=>fetch("/fail",{method:"POST",body:String(e.reason&&e.reason.stack||e.reason)}))</script><script type="importmap">{"imports":{"three":"/three","three/addons/":"/addons/","opentype":"/opentype"}}</script><script type="module" src="/page/main.js"></script>`;

/* Chrome is a family of processes. Ending only the first one leaves helpers behind, and enough of those stop the next Chrome from starting */
const family = new Set();
const end = (c) => { if (!family.delete(c.pid)) return; if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(c.pid), "/T", "/F"], { stdio: "ignore" }); else c.kill("SIGKILL"); };
process.on("exit", () => { for (const pid of [...family]) end({ pid, kill: () => process.kill(pid, "SIGKILL") }); });

/* at most this many Chromes at once, and each one opens its page before the next one starts: twenty launches together leave half of them stuck */
const MOST = 6, queue = []; let open = 0, opening = Promise.resolve();
const page = async (job, onFrame) => { if (open >= MOST) await new Promise((r) => queue.push(r)); else open++; try { return await drive(job, onFrame); } finally { const next = queue.shift(); if (next) next(); else open--; } };

function drive(job, onFrame) {
  return new Promise((resolve, reject) => {
    let chrome, prof, result = null, over = false, asked = false, tries = 0, wait, opened = () => {}; const parts = new Map(), logs = [];
    let seen = Date.now(), drawn = false; const dog = setInterval(() => { if (Date.now() - seen > (job.kind === "render" ? 120000 : 45000)) again(`nothing heard from the page (last file asked for: ${lastFile})`); }, 2000); let lastFile = "";
    const stop = (c, dir) => { if (c) end(c); if (dir) setTimeout(() => fs.rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }, () => {}), 400); };
    const finish = (err) => { if (over) return; over = true; opened(); clearInterval(dog); clearTimeout(wait); srv.close(); srv.closeAllConnections?.(); stop(chrome, prof); if (err) reject(err); else resolve({ result, logs }); };
    const body = (q) => new Promise((r) => { const a = []; q.on("data", (d) => a.push(d)); q.on("end", () => r(Buffer.concat(a))); });
    const srv = http.createServer(async (q, r) => {
      try {
        const u = new URL(q.url, "http://x"), p = decodeURIComponent(u.pathname); seen = Date.now(); asked = true; opened(); if (q.method === "GET") lastFile = p;
        if (q.method === "POST") {
          const b = await body(q);
          if (p === "/frame") {
            drawn = true;
            const i = +u.searchParams.get("i"), k = +u.searchParams.get("k"), n = +u.searchParams.get("n"), f = parts.get(i) || []; f[k] = b; parts.set(i, f);
            if (f.filter(Boolean).length === n) { parts.delete(i); await onFrame(i, f); }
          } else if (p === "/log") { logs.push(b.toString()); console.error("  page: " + b.toString().slice(0, 2500)); }
          else if (p === "/result") result = JSON.parse(b.toString());
          else if (p === "/fail") { r.end(); return finish(new Error("page: " + b.toString())); }
          r.end(); if (p === "/done") finish(); return;
        }
        if (p === "/") { r.setHeader("content-type", "text/html"); return r.end(HTML); }
        if (p === "/job") return r.end(JSON.stringify(job));
        if (p === "/font") return fs.createReadStream(FONT).pipe(r);
        if (p === "/photo" && job.photo) { r.setHeader("content-type", "application/octet-stream"); return fs.createReadStream(job.photo).pipe(r); }
        let file = null;
        if (p.startsWith("/mark/")) { const f = p.slice(6); if (retired.has(f) || !live.has(f)) throw new Error(`${f} is not a live mark`); file = path.join(MARKS, f); }
        else if (FILES[p]) file = path.join(root, FILES[p]);
        else if (p.startsWith("/addons/")) file = path.join(root, "node_modules/three/examples/jsm", path.normalize(p.slice(8)));
        else if (p.startsWith("/page/") || p.startsWith("/pieces/")) file = path.join(V3, path.normalize(p));
        if (!file || !fs.existsSync(file)) { r.statusCode = 404; r.end(); if (p !== "/favicon.ico") finish(new Error("missing file " + p)); return; }
        r.setHeader("content-type", TYPES[path.extname(file)] || "text/javascript"); fs.createReadStream(file).pipe(r);
      } catch (e) { r.statusCode = 500; r.end(); finish(e); }
    });
    /* now and then a Chrome starts and goes quiet. As long as it has delivered no frame, close it and start another */
    const again = (why) => { if (over) return; clearTimeout(wait); if (drawn || ++tries > 3) return finish(new Error(`${job.file} ${job.form}: ${why}`)); console.error(`  ${job.file} ${job.form}: ${why}. Starting Chrome again (${tries} of 3)`); const c = chrome, dir = prof; chrome = null; stop(c, dir); asked = false; opened(); seen = Date.now(); launch(); };
    const launch = () => { const before = opening; opening = new Promise((r) => { opened = r; }); before.then(start); };
    const start = () => {
      if (over) return; seen = Date.now();
      const dir = (prof = fs.mkdtempSync(path.join(os.tmpdir(), "stadium-v3-")));
      const c = (chrome = spawn(CHROME, ["--headless=new", `--user-data-dir=${dir}`, "--no-first-run", "--no-default-browser-check", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--disable-gpu-watchdog", "--force-high-performance-gpu",
        "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--js-flags=--max-old-space-size=8192", `http://127.0.0.1:${srv.address().port}/`], { stdio: "ignore" }));
      family.add(c.pid); c.on("exit", () => { if (c === chrome) finish(new Error("Chrome closed before the job was done")); });
      wait = setTimeout(() => { if (!asked) again("Chrome started but never opened the page"); }, 12000);
    };
    srv.listen(0, "127.0.0.1", launch);
  });
}

/* ---------------- pieces ---------------- */
const DATA = process.env.DATA || path.join(V3, "data"), slugify = (s) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** a template becomes one piece per entry; the placeholder keeps the template's own name */
const entries = (p) => { if (!p.template) return [p]; const f = path.join(DATA, `${p.template}.json`), rows = JSON.parse(fs.readFileSync(f, "utf8")).entries;
  return rows.map((data) => { const photo = data.photo ? path.resolve(DATA, data.photo) : null; if (photo && !fs.existsSync(photo)) throw new Error(`${f}: no photo at ${photo}`); return { ...p, data, photo, tag: data.placeholder ? p.tag : `${p.tag}-${slugify(`${data.number || ""} ${data.first} ${data.last}`)}` }; }); };
const load = async () => { const out = []; for (const f of fs.readdirSync(path.join(V3, "pieces")).filter((f) => f.endsWith(".js")).sort()) {
  const src = fs.readFileSync(path.join(V3, "pieces", f), "utf8"); const marks = [...new Set([...src.matchAll(/(LRHS [^"()]+?\.svg)/g)].map((m) => m[1]))]; for (const m of marks) if (!live.has(m)) throw new Error(`${f}: ${m} is not a live mark`);
  const val = (k) => JSON.parse((src.match(new RegExp(`\\b${k}: ("[^"]*"|[\\d.]+)`)) || [])[1] ?? "null"), obj = (k) => new Function(`return ${src.match(new RegExp(`\\n  ${k}: (\\{.*\\}),\\n`))[1]}`)();
  out.push({ file: f, id: val("id"), slug: val("slug"), title: val("title"), use: val("use"), seconds: obj("seconds"), loopAt: val("loopAt"), marks, keys: obj("keys"), holds: obj("holds"), template: val("template"), tag: f.replace(/\.js$/, "") });
} return out.flatMap(entries); };
const formsOf = (p) => FORMS.filter((f) => p.seconds[f]);
const seconds = (p, form) => p.seconds[form];
const base = (p, form, size, more) => ({ file: p.file, marks: p.marks, data: p.data, photo: p.photo, T, form, w: SIZES[size][0], h: SIZES[size][1], samples: SAMPLES, ...more });

/* ---------------- stills ---------------- */
async function stills(p, form, times, { size = "1080", samples = SAMPLES, fixed } = {}) {
  const [w, h] = SIZES[size], out = [];
  await page(base(p, form, size, { kind: "stills", times, samples, fixed, probe: !!process.env.PROBE }), async (i, f) => { out[i] = { t: times[i], data: Buffer.concat(f), w, h }; });
  return out;
}
const checker = (w, h, s) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><pattern id="c" width="${s * 2}" height="${s * 2}" patternUnits="userSpaceOnUse"><rect width="${s * 2}" height="${s * 2}" fill="#8a8f94"/><rect width="${s}" height="${s}" fill="#b4b9be"/><rect x="${s}" y="${s}" width="${s}" height="${s}" fill="#b4b9be"/></pattern></defs><rect width="100%" height="100%" fill="url(#c)"/></svg>`)).png().toBuffer();
async function toImage(s, form) {
  const im = sharp(s.data, { raw: { width: s.w, height: s.h, channels: 4 } });
  if (form !== "overlay") return im.removeAlpha();
  return sharp(await checker(s.w, s.h, Math.round(s.h / 27))).composite([{ input: await im.png().toBuffer() }]).removeAlpha();
}

/* ---------------- checks: any problem stops the render ---------------- */
/* `far` is the share of samples that moved a lot. One worst pixel says nothing: a single sub-sample flipping on a black edge is already 70 steps */
const diff = (a, b) => { let s = 0, n = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); s += d; if (d > 24) n++; } return { mean: s / a.length, far: n / a.length }; };
async function check(p, forms) {
  const problems = [], info = [];
  await Promise.all(forms.map(async (form) => {
    const jobs = [page(base(p, form, "540", { kind: "audit" }))];
    if (form !== "overlay") jobs.push(page(base(p, form, "108", { kind: "flash" })));
    const T1 = seconds(p, form), f = 1 / FPS;
    jobs.push(stills(p, form, form === "loop" ? [0, T1, f, T1 - f] : [0, T1], { size: "540", samples: 16, fixed: 16 }));
    const [a, ...rest] = await Promise.all(jobs), ends = rest.pop();
    a.result.problems.forEach((m) => problems.push(`${form}: ${m}`));
    info.push(`${form}: capitals ${Object.entries(a.result.caps).map(([k, v]) => `${k} ${v.toFixed(0)}px`).join(", ")}`);
    if (rest[0]) { const { lum, red, when } = rest[0].result; info.push(`${form}: worst second has ${lum} flash${lum === 1 ? "" : "es"}, ${red} red${lum || red ? ` (ending ${when.toFixed(2)} s)` : ""}`); if (lum > 3 || red > 3) problems.push(`${form}: ${lum} flashes / ${red} red flashes inside one second (limit 3)`); }
    if (form === "loop") { const seam = diff(ends[0].data, ends[1].data), step = diff(ends[0].data, ends[2].data), last = diff(ends[3].data, ends[0].data); info.push(`loop: seam ${last.mean.toFixed(3)} against ${step.mean.toFixed(3)} between ordinary frames`); if (seam.mean > 0.12 || seam.far > 5e-5 || last.mean > step.mean * 1.6 + 0.15) problems.push(`loop: jumps at the seam (${seam.mean.toFixed(3)} mean, ${(seam.far * 100).toFixed(3)}% of the picture)`); }
    else if (form === "full") { const d = diff(ends[0].data, ends[1].data); info.push(`full: first and last frame differ by ${d.mean.toFixed(3)}`); if (d.mean > 0.12) problems.push(`full: does not end on the house frame it starts on (${d.mean.toFixed(3)})`); p.house = ends[0].data; }
    else for (const e of ends) { let m = 0; for (let i = 3; i < e.data.length; i += 4) m = Math.max(m, e.data[i]); if (m > 0) problems.push(`overlay: not fully clear at ${e.t.toFixed(2)} s (alpha ${m})`); }
  }));
  console.log(`${p.tag}\n   ${info.sort().join("\n   ")}${problems.length ? "\n   ! " + problems.join("\n   ! ") : "\n   all checks passed"}`);
  return problems;
}

/** a fingerprint of everything a video is drawn from; kept in its .done file, so a run never leaves an out-of-date render in place */
function madeFrom(p) {
  const h = crypto.createHash("sha1"), add = (f) => h.update(path.basename(f)).update(fs.readFileSync(f)), all = (d) => fs.readdirSync(d).sort().map((f) => path.join(d, f)).filter((f) => fs.statSync(f).isFile());
  [...all(path.join(V3, "page")), path.join(V3, "pieces", p.file), path.join(V3, "..", "kit.mjs"), FONT, ...all(MARKS), ...(p.photo ? [p.photo] : [])].forEach(add);
  return h.update(`${video} ${FPS_LABEL} ${SAMPLES} ${JSON.stringify(p.data || {})}`).digest("hex");
}

/* ---------------- video ---------------- */
const BT = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"];
async function video(p, form, size) {
  const [w, h] = SIZES[size], frames = Math.round(seconds(p, form) * FPS), name = `${p.tag}-${form}-${size}`, alpha = form === "overlay", pix = alpha ? "yuva444p10le" : "yuv422p10le", f = (e) => path.join(OUT, name + e);
  const pro = alpha ? ["-c:v", "prores_ks", "-profile:v", "4444", "-alpha_bits", "16", "-vendor", "apl0", "-pix_fmt", pix] : ["-c:v", "prores_ks", "-profile:v", "3", "-vendor", "apl0", "-pix_fmt", pix];
  const small = ["-c:v", "libx264", "-preset", "medium", "-profile:v", "high", "-level", "5.2", "-b:v", "70M", "-maxrate", "90M", "-bufsize", "140M", "-pix_fmt", "yuv420p"];
  const args = ["-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", pix, "-s", `${w}x${h}`, "-framerate", `${FN}/${FD}`, ...BT, "-i", "-", "-map", "0:v", ...pro, ...BT, "-an", f(".mov")];
  if (!alpha) args.push("-map", "0:v", "-vf", "scale=flags=accurate_rnd+full_chroma_int", ...small, ...BT, "-movflags", "+faststart", "-an", f(".mp4"));
  const ff = spawn(FFMPEG, args, { stdio: ["pipe", "inherit", "inherit"] }), t0 = Date.now(); let dead = null, next = 0; const wait = new Map();
  const done = new Promise((r) => ff.on("close", (c) => { dead = c ? new Error(`ffmpeg exited ${c}`) : null; r(); }));   // also ends any wait for ffmpeg to catch up
  ff.stdin.on("error", () => {});                                                                                                    // if it dies, the exit code above says so
  await page(base(p, form, size, { kind: "render", frames }), async (i, parts) => {
    if (i !== next) await new Promise((r) => wait.set(i, r));
    for (const b of parts) if (!ff.stdin.write(b)) await Promise.race([new Promise((r) => ff.stdin.once("drain", r)), done]);
    next = i + 1; wait.get(next)?.(); wait.delete(next); if (dead) throw dead;
    if (process.stdout.isTTY && i % 30 === 0) process.stdout.write(`\r  ${name} ${i}/${frames}`);
  });
  ff.stdin.end(); await done; if (dead) throw dead;
  if (form === "full") {   // every ProRes frame stands alone, so the "in" version is a cut, not another render
    const n = Math.round((p.loopAt / p.seconds.full) * frames);
    await new Promise((r, j) => spawn(FFMPEG, ["-y", "-hide_banner", "-loglevel", "error", "-i", f(".mov"), "-frames:v", String(n), "-c", "copy", ...BT, path.join(OUT, `${p.tag}-in-${size}.mov`)], { stdio: ["ignore", "inherit", "inherit"] }).on("close", (c) => (c ? j(new Error("could not cut the in version")) : r())));
  }
  fs.writeFileSync(path.join(OUT, `.${name}.done`), madeFrom(p));
  console.log(`${process.stdout.isTTY ? "\r" : ""}  ${name}: ${frames} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

/* ---------------- contact sheet ---------------- */
const NOTE = "Concept work · not affiliated with the school district";
async function contactSheet(rows, file) {
  const tw = 800, th = 450, gap = 16, left = 440, head = 150, W_ = left + 3 * (tw + gap) + 40, H_ = head + rows.length * (th + gap) + 30, esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"), comps = [], text = [];
  rows.forEach((r, y) => {
    const top = head + y * (th + gap);
    text.push(`<text x="40" y="${top + 60}" class="b" font-size="44">${r.p.id}</text><text x="40" y="${top + 104}" class="h" font-size="26">${esc(r.p.title)}</text><text x="40" y="${top + 140}" class="m" font-size="21">${r.form} · ${seconds(r.p, r.form)} s</text>`);
    r.shots.forEach((s, x) => { const l = left + x * (tw + gap); comps.push({ input: s.img, left: l, top }); text.push(`<rect x="${l + tw * 0.05}" y="${top + th * 0.05}" width="${tw * 0.9}" height="${th * 0.9}" fill="none" stroke="#F1F2F0" stroke-opacity=".28" stroke-dasharray="6 6"/><rect x="${l + 10}" y="${top + th - 34}" width="78" height="24" fill="#0C0C0C" fill-opacity=".7"/><text x="${l + 18}" y="${top + th - 16}" class="h" font-size="17">${s.t.toFixed(2)} s</text>`); });
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W_}" height="${H_}"><style>text{fill:#F1F2F0;font-family:'Hanken Grotesk','Segoe UI',sans-serif}.b{font-weight:800}.h{font-weight:700}.m{fill:#7E958A}</style><text x="40" y="70" class="b" font-size="46">The Ranch · stadium motion v3</text><text x="40" y="108" class="m" font-size="22">Dashed box = title-safe, centre 90%. Overlays shown on a checkerboard. ${NOTE}.</text>${text.join("")}</svg>`;
  await sharp({ create: { width: W_, height: H_, channels: 3, background: "#0C0C0C" } }).composite([...comps, { input: Buffer.from(svg), left: 0, top: 0 }]).jpeg({ quality: 90 }).toFile(file);
}

/* ---------------- run ---------------- */
const all = await load(), want = process.argv.slice(2), list = !want.length || want.includes("all") ? all : want.flatMap((a) => { const f = all.filter((p) => p.id === a || p.slug === a || p.tag === a); return f.length ? f : (console.error(`no piece "${a}" (${all.map((p) => p.id).join(", ")})`), process.exit(1)); });
/* pictures of real people never land in the repo: with DATA set, previews go where the videos go */
const DIR = process.env.DATA ? path.join(OUT, "preview") : path.join(V3, "preview");
const pool = async (items, n, fn) => { const q = [...items.entries()], out = []; await Promise.all(Array.from({ length: n }, async () => { while (q.length) { const [i, x] = q.shift(); out[i] = await fn(x); } })); return out; };
if (process.env.STILLS || process.env.STRIP) {
  const [a, b, n] = (process.env.STRIP || "0:1:1").split(":").map(Number), times = process.env.STILLS ? process.env.STILLS.split(",").map(Number) : Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1)), size = process.env.RES || "1080", dir = process.env.STILL_DIR || path.join(DIR, "stills"); fs.mkdirSync(dir, { recursive: true });
  await Promise.all(list.flatMap((p) => formsOf(p).map(async (form) => {
    const S = await stills(p, form, times, { size }), name = (s) => path.join(dir, `${p.tag}-${form}-${s.t.toFixed(3)}s${size === "1080" ? "" : "-" + size}`);
    if (process.env.STRIP) { const cols = +(process.env.COLS || 4), tw = +(process.env.TILE || 640), th = Math.round((tw * 9) / 16), im = await Promise.all(S.map(async (s, i) => ({ input: await sharp(await (await toImage(s, form)).png().toBuffer()).resize(tw, th).composite([{ input: Buffer.from(`<svg width="90" height="24"><rect width="90" height="24" fill="#000a"/><text x="6" y="17" font-family="Arial" font-size="15" fill="#fff">${s.t.toFixed(3)}</text></svg>`), left: 6, top: 6 }]).png().toBuffer(), left: (i % cols) * (tw + 6), top: Math.floor(i / cols) * (th + 6) })));
      const f = path.join(dir, `${p.tag}-${form}-strip.jpg`); await sharp({ create: { width: cols * (tw + 6), height: Math.ceil(S.length / cols) * (th + 6), channels: 3, background: "#000" } }).composite(im).jpeg({ quality: 88 }).toFile(f); console.log(f); }
    else for (const s of S) { await (await toImage(s, form)).png().toFile(name(s) + ".png"); console.log(name(s) + ".png"); }
  })));
  process.exit(0);
}
if (process.env.PREVIEW) {
  fs.mkdirSync(path.join(DIR, "stills"), { recursive: true });
  const rows = (await pool(list, 4, (p) => Promise.all(formsOf(p).map(async (form) => ({ p, form, shots: await Promise.all((await stills(p, form, p.keys[form])).map(async (s) => { const im = await (await toImage(s, form)).png().toBuffer(); await sharp(im).jpeg({ quality: 91 }).toFile(path.join(DIR, "stills", `${p.tag}-${form}-${s.t.toFixed(2)}s.jpg`)); return { t: s.t, img: await sharp(im).resize(800, 450).png().toBuffer() }; })) }))))).flat();
  /* four pieces to a page, so each one can be read */
  if (list.length < all.length) { const f = path.join(DIR, "contact-sheet-some.jpg"); await contactSheet(rows, f); console.log(f); }
  else for (let i = 0; i < list.length; i += 4) { const set = list.slice(i, i + 4), f = path.join(DIR, `contact-sheet-${i / 4 + 1}.jpg`); await contactSheet(rows.filter((r) => set.includes(r.p)), f); console.log(f); }
  process.exit(0);
}
const bad = (await pool(list, 3, (p) => check(p, formsOf(p)))).flat();
for (const p of list.slice(1)) if (p.house && list[0].house) { const d = diff(p.house, list[0].house); if (d.mean > 0.12) { bad.push(`${p.tag}: its house frame is not the same as ${list[0].tag}'s (${d.mean.toFixed(3)})`); console.log("   ! " + bad.at(-1)); } }
if (bad.length) { console.error(`\n${bad.length} problem${bad.length > 1 ? "s" : ""}: nothing rendered.`); process.exit(1); }
if (process.env.CHECK) process.exit(0);
const RES = (process.env.RES || "4k").split(","), jobs = list.flatMap((p) => RES.flatMap((size) => formsOf(p).map((form) => ({ p, form, size })))).filter((j) => { try { return fs.readFileSync(path.join(OUT, `.${j.p.tag}-${j.form}-${j.size}.done`), "utf8") !== madeFrom(j.p); } catch { return true; } });
fs.mkdirSync(OUT, { recursive: true });
const need = jobs.reduce((n, j) => { const s = seconds(j.p, j.form), px = SIZES[j.size][0] * SIZES[j.size][1]; return n + s * FPS * px * (j.form === "overlay" ? 0.5 : j.form === "full" ? 0.7 : 0.46) + s * 9e6; }, 0), st = fs.statfsSync(OUT), free = st.bavail * st.bsize, GB = (b) => (b / 1e9).toFixed(1) + " GB";
console.log(`${jobs.length} files to render into ${OUT}: about ${GB(need)}, ${GB(free)} free`);
if (need * 1.05 > free && process.env.FORCE !== "1") { console.error("Not enough space. Set OUT_DIR to another drive, or FORCE=1."); process.exit(1); }
await pool(jobs, +(process.env.JOBS || 2), (j) => video(j.p, j.form, j.size));
process.exit(0);
