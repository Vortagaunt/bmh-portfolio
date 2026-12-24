/**
 * Assemble deck/img from assets that live in the repo.
 *
 * Everything here is derived, never authored: marks are exported from the SVGs
 * in public/images/lrhs-marks, photographs are copied from public/images, and
 * the 4K emblem/horse used by the wallpaper are rendered from the same SVGs.
 * That means deck/img can be deleted and rebuilt at any time — which is the
 * point, after the previous deck was lost with its scratch directory.
 *
 * Run: node deck/prepare-assets.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const IMG = path.join(root, "deck", "img");
const pub = (...p) => path.join(root, "public", "images", ...p);

const mk = (d) => fs.mkdirSync(d, { recursive: true });
/* cleared first: the library was renamed, and stale PNGs of removed marks would
   otherwise keep rendering on any slide that still referred to them */
fs.rmSync(path.join(IMG, "marks"), { recursive: true, force: true });
mk(IMG); mk(path.join(IMG, "stadium")); mk(path.join(IMG, "marks")); mk(path.join(IMG, "audit")); mk(path.join(IMG, "apparel")); mk(path.join(IMG, "signage")); mk(path.join(IMG, "powerhouse")); mk(path.join(IMG, "ids")); mk(path.join(IMG, "holidays")); mk(path.join(IMG, "studio-examples"));

/* ---- 1. marks: SVG -> PNG at deck resolution ---- */
const marksDir = pub("lrhs-marks");

/* Rasterise an SVG with its long side at `px` pixels, then let the caller
   downscale. Density is chosen per file from its viewBox: the new library's
   artboards run up to 4122 units across, and the old fixed density of 400 asked
   sharp for a 274-megapixel crest, past its pixel limit. */
function raster(file, px) {
  const svg = fs.readFileSync(path.join(marksDir, file));
  const [, , vw, vh] = svg.toString().match(/viewBox="([^"]+)"/)[1].trim()
    .split(/[\s,]+/).map(Number);
  const density = Math.max(72, Math.round((72 * px) / Math.max(vw, vh)));
  return sharp(svg, { density });
}
let n = 0;
for (const f of fs.readdirSync(marksDir).filter((f) => f.endsWith(".svg"))) {
  const out = path.join(IMG, "marks", f.replace(/\.svg$/, "").replace(/ /g, "-") + ".png");
  /* 2x oversample then down to 1800 on the long side — a tile on a 4K slide
     is ~600px, so this is three times what any slide needs */
  await raster(f, 3600)
    .resize({ width: 1800, height: 1800, fit: "inside" })
    .png({ compressionLevel: 9 })
    .toFile(out);
  n++;
}
/* the one raster mark (LRHS Claw Emblem.png, 4000 px): its transparent margin
   trimmed, so it sits the same size as the SVGs (whose viewBoxes are tight),
   then the same 1800 px long side */
for (const f of fs.readdirSync(marksDir).filter((f) => f.endsWith(".png"))) {
  const trimmed = await sharp(path.join(marksDir, f)).trim().toBuffer();
  await sharp(trimmed)
    .resize({ width: 1800, height: 1800, fit: "inside" })
    .png({ compressionLevel: 9 })
    .toFile(path.join(IMG, "marks", f.replace(/ /g, "-")));
  n++;
}
console.log(`marks     : ${n}`);

/* ---- 2. the emblem and horse the wallpaper needs, knocked out to white ---- */
await raster("LRHS Emblem Mono.svg", 4400)
  .resize({ width: 2200 }).png().toFile(path.join(IMG, "emblem-white.png"));
await raster("LRHS Emblem Mono.svg", 6400)
  .resize({ width: 3200 }).png().toFile(path.join(IMG, "emblem-white-4k.png"));
await raster("LRHS Mustang 4.svg", 7200)
  .resize({ width: 3600 }).png().toFile(path.join(IMG, "horse-4k.png"));
console.log("emblem    : emblem-white, emblem-white-4k, horse-4k");

/* ---- 3. photographs already in the repo ---- */
const copies = [
  [pub("lrhs-banner.jpg"), "lrhs-banner.jpg"],
  [pub("lrhs-hero.png"), "lrhs-hero.png"],
  [pub("bronx-portrait.png"), "portrait.png"],
  [path.join(root, "assets", "deck", "lrhs-go-mustangs.jpg"), "lrhs-go-mustangs.jpg"],
  [path.join(root, "assets", "flyer", "lrhs-bento-v2.jpg"), "lrhs-bento.jpg"],
  [path.join(root, "assets", "motion", "lrhs-bento-motion-1080.mp4"), "lrhs-bento-motion.mp4"],   // the bento building in (render-bento-motion.mjs)
  [path.join(root, "assets", "flyer", "mustang-studio-bento-wide.jpg"), "mustang-studio-bento.jpg"],   // Mustang Studio on one page, 16:9
  [path.join(root, "assets", "motion", "mustang-studio-bento-wide-motion-1080.mp4"), "mustang-studio-bento-motion.mp4"],
];
for (const [from, to] of copies) {
  if (!fs.existsSync(from)) { console.log("  ! missing", from); continue; }
  fs.copyFileSync(from, path.join(IMG, to));
}
console.log(`photos    : ${copies.length}`);

/* ---- 3b. the LR before and after its corners were rounded ---- */
mk(path.join(IMG, "corners"));
fs.copyFileSync(pub("lrhs-corners", "LRHS-Emblem-square.svg"), path.join(IMG, "corners", "emblem-square.svg"));
fs.copyFileSync(pub("lrhs-marks", "LRHS Emblem.svg"), path.join(IMG, "corners", "emblem-rounded.svg"));
console.log("corners   : emblem-square, emblem-rounded");

/* ---- 3c. Mustang Studio: screens and template exports captured from the app ---- */
mk(path.join(IMG, "studio"));
{
  const from = path.join(root, "assets", "studio");
  let c = 0;
  for (const f of fs.readdirSync(from)) if (/\.(jpg|png)$/.test(f)) { fs.copyFileSync(path.join(from, f), path.join(IMG, "studio", f)); c++; }
  console.log(`studio    : ${c}`);
}

/* ---- 4. campus audit, apparel, signage, IDs, the holiday emblems, the Studio examples and the stadium hold frames, straight from the site ---- */
for (const [src, dst] of [["lrhs-audit", "audit"], ["lrhs-apparel", "apparel"], ["lrhs-signage", "signage"], ["lrhs-powerhouse", "powerhouse"], ["lrhs-ids", "ids"], ["lrhs-holidays", "holidays"], ["lrhs-studio-examples", "studio-examples"], ["lrhs-stadium", "stadium"], ["lrhs-3d", "3d"], ["lrhs-3d/small", "3d/small"]]) {
  const from = pub(src);
  let c = 0;
  mk(path.join(IMG, dst));
  for (const f of fs.readdirSync(from)) if (fs.statSync(path.join(from, f)).isFile()) { fs.copyFileSync(path.join(from, f), path.join(IMG, dst, f)); c++; }
  console.log(`${dst.padEnd(10)}: ${c}`);
}
