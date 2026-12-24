/**
 * The site's copies of the stadium set, cut from the finished 4K renders.
 *
 * For every piece in src/data/lrhs-stadium.json:
 *   public/videos/stadium/<file>.mp4        the full version at 1080p, 29.97 fps, H.264, no audio
 *   public/images/lrhs-stadium/<file>.jpg   its hold frame (the last of the piece's `keys.full` times, or the second `still` names)
 *
 * Run: MASTERS="D:/…/14 Stadium motion v3" node scripts/cut-stadium-site.mjs [file …]
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const V3 = path.join(root, "assets", "motion", "stadium", "v3", "pieces");
const MASTERS = process.env.MASTERS || path.join(root, "assets", "motion", "stadium", "out", "v3");
const VIDEOS = path.join(root, "public", "videos", "stadium"), FRAMES = path.join(root, "public", "images", "lrhs-stadium");
const { pieces } = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "lrhs-stadium.json"), "utf8"));
const want = process.argv.slice(2), list = want.length ? pieces.filter((p) => want.includes(p.file)) : pieces;
const BT = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"];

const ffmpeg = (args, out) => new Promise((resolve, reject) => {
  const bits = [], p = spawn(process.env.FFMPEG || "ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...args], { stdio: ["ignore", out ? "pipe" : "ignore", "inherit"] });
  if (out) p.stdout.on("data", (d) => bits.push(d));
  p.on("close", (c) => (c ? reject(new Error(`ffmpeg exited ${c}: ${args.join(" ")}`)) : resolve(Buffer.concat(bits))));
});
/** the moment the piece is standing still, as its own file says */
const hold = (file) => {
  const keys = fs.readFileSync(path.join(V3, `${file}.js`), "utf8").match(/keys: \{ full: \[([^\]]+)\]/);
  if (!keys) throw new Error(`${file}: no keys.full`);
  return keys[1].split(",").map(Number).at(-1);
};

async function cut({ file, still }) {
  const src = path.join(MASTERS, `${file}-full-4k.mov`), mp4 = path.join(VIDEOS, `${file}.mp4`), jpg = path.join(FRAMES, `${file}.jpg`);
  if (!fs.existsSync(src)) throw new Error(`missing ${src}`);
  await ffmpeg(["-i", src, "-vf", "fps=30000/1001,scale=1920:1080:flags=lanczos+accurate_rnd,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-crf", "25", "-maxrate", "4M", "-bufsize", "8M", ...BT, "-movflags", "+faststart", "-an", mp4]);
  const png = await ffmpeg(["-ss", String(still ?? hold(file)), "-i", src, "-frames:v", "1", "-vf", "scale=1920:1080:flags=lanczos+accurate_rnd:in_color_matrix=bt709:in_range=tv,format=rgb24", "-f", "image2pipe", "-c:v", "png", "-"], true);
  await sharp(png).jpeg({ quality: 88, mozjpeg: true }).toFile(jpg);
  console.log(`${file}: ${(fs.statSync(mp4).size / 1e6).toFixed(1)} MB, frame ${(fs.statSync(jpg).size / 1e3).toFixed(0)} KB`);
}

const queue = [...list];
await Promise.all(Array.from({ length: +(process.env.JOBS || 3) }, async () => { while (queue.length) await cut(queue.shift()); }));
const keep = new Set(pieces.map((p) => p.file));
for (const dir of [VIDEOS, FRAMES]) for (const f of fs.readdirSync(dir)) if (!keep.has(path.parse(f).name)) console.log(`not in the list any more: ${path.join(dir, f)}`);
