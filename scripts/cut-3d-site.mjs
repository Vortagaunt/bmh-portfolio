/**
 * The site's copies of the 3D emblems, cut from the finished Blender renders.
 *
 * For every mark in src/data/lrhs-marks.json (not the retired ones) and every
 * holiday emblem in src/data/lrhs-holidays.json:
 *   public/images/lrhs-3d/<name>.webp        the angled picture, 1600 px on its long side, clear background
 *   public/images/lrhs-3d/small/<name>.webp  the same at 640 px, for the tiles
 * and for the "drag to compare" picture, the main emblem straight on:
 *   public/images/lrhs-3d/compare/flat.webp, solid.webp      the same frame, so the two line up
 *
 * The case study, the deck's "In 3D" slide and the marks PDF all read this folder;
 * scripts/check-lrhs-marks.mjs fails if a picture is missing.
 *
 * Run: EMBLEMS="D:/…/15 3D emblems" node scripts/cut-3d-site.mjs [name …]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const FROM = process.env.EMBLEMS, OUT = path.join(root, "public", "images", "lrhs-3d");
if (!FROM || !fs.existsSync(FROM)) throw new Error("Set EMBLEMS to the 3D emblems folder.");
const json = (f) => JSON.parse(fs.readFileSync(path.join(root, "src", "data", f), "utf8"));
const base = (f) => f.replace(/\.\w+$/, "");
const all = [...json("lrhs-marks.json").marks, ...json("lrhs-holidays.json").holidays].map((m) => base(m.file));
const want = process.argv.slice(2), list = want.length ? all.filter((n) => want.includes(n)) : all;
const picture = (n, end = "") => path.join(FROM, `${n} 3D`, `${n} 3D${end}.png`);
const webp = { quality: 88, alphaQuality: 95, effort: 5, smartSubsample: true };

for (const d of ["compare", "small"]) fs.mkdirSync(path.join(OUT, d), { recursive: true });
let bytes = 0;
for (let i = 0; i < list.length; i += 4) {
  await Promise.all(list.slice(i, i + 4).map(async (n) => {
    for (const [px, to] of [[1600, OUT], [640, path.join(OUT, "small")]]) {
      const { size } = await sharp(picture(n)).resize({ width: px, height: px, fit: "inside" }).webp(webp).toFile(path.join(to, `${n}.webp`));
      bytes += size;
    }
  }));
}

/* the main emblem, flat and solid, both cut to their own edges and set in one frame */
if (!want.length) {
  const W = 1600, H = 1000, box = 860;
  const flat = await sharp(path.join(root, "public", "images", "lrhs-marks", "LRHS Emblem.svg"), { density: 400 }).trim({ threshold: 1 }).png().toBuffer();
  const solid = await sharp(picture("LRHS Emblem", " front")).trim({ threshold: 1 }).png().toBuffer();
  for (const [name, art] of [["flat", flat], ["solid", solid]]) {
    const { data, info } = await sharp(art).resize({ height: box }).png().toBuffer({ resolveWithObject: true });
    const { size } = await sharp({ create: { width: W, height: H, channels: 4, background: "#F4F4F200" } })
      .composite([{ input: data, left: Math.round((W - info.width) / 2), top: Math.round((H - info.height) / 2) }])
      .webp(webp).toFile(path.join(OUT, "compare", `${name}.webp`));
    console.log(`compare/${name}: art ${info.width}x${info.height}`);
    bytes += size;
  }
}
console.log(`${list.length} emblems, ${(bytes / 1048576).toFixed(1)} MB`);
