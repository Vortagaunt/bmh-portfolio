/**
 * Validate the LRHS mark library against its catalogue.
 *
 * src/data/lrhs-marks.json is the one list the deck, the PDF and the site all
 * read, so a mistake in it propagates to all three at once. This fails loud on:
 *   - a catalogued file that is not on disk, or a file on disk not catalogued
 *   - the same file catalogued twice
 *   - a mark pointing at a family that does not exist, or a family whose hero
 *     is not one of its own marks
 *   - a mark assigned to a ground it cannot be seen on (white ink on paper,
 *     dark ink on green), measured from the rendered artwork
 *
 * It also checks the holiday emblems (src/data/lrhs-holidays.json) are all in
 * public/images/lrhs-holidays, and nothing else is, and that every live mark and
 * holiday emblem has its 3D pictures in public/images/lrhs-3d (scripts/cut-3d-site.mjs).
 *
 * Optional: pass the source folder the marks were exported to, and it will also
 * check the library (and the holiday SVGs) match it byte for byte — the marks were renamed in that
 * folder mid-rebuild once already, and a stale copy would otherwise ship. The
 * one raster mark (LRHS Claw Emblem.png, Oct 12) isn't in the SVG export folder,
 * so only the SVG marks are compared.
 *
 * Run: node scripts/check-lrhs-marks.mjs ["C:/Users/B M H/Downloads/SVG"]
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(root, "public", "images", "lrhs-marks");
const cat = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "lrhs-marks.json"), "utf8"));

/* the holiday editions of the emblem (src/data/lrhs-holidays.json) live in
   their own folder and are not marks, but they come from the same export folder */
const HOL_DIR = path.join(root, "public", "images", "lrhs-holidays");
const holidays = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "lrhs-holidays.json"), "utf8")).holidays;
const holFiles = holidays.map((h) => h.file);

const problems = [];
for (const f of holFiles) if (!fs.existsSync(path.join(HOL_DIR, f))) problems.push(`holiday emblem listed but missing: ${f}`);
for (const f of fs.readdirSync(HOL_DIR)) if (!holFiles.includes(f)) problems.push(`in lrhs-holidays but not listed: ${f}`);
/* the 3D pictures: one per live mark and holiday emblem, large and small, and nothing left over */
const names3d = [...cat.marks, ...holidays].map((m) => m.file.replace(/\.\w+$/, ".webp"));
for (const d of ["", "small"]) {
  const dir = path.join(root, "public", "images", "lrhs-3d", d), have = fs.readdirSync(dir).filter((f) => f.endsWith(".webp"));
  for (const f of names3d) if (!have.includes(f)) problems.push(`no 3D picture: ${path.join(d, f)}`);
  for (const f of have) if (!names3d.includes(f)) problems.push(`3D picture for an emblem that isn't listed: ${path.join(d, f)}`);
}
/* the library is SVG, plus one PNG mark (LRHS Claw Emblem.png) */
const isMark = (f) => /\.(svg|png)$/i.test(f);
const onDisk = fs.readdirSync(DIR).filter(isMark).sort();
const listed = [...cat.marks, ...cat.retired].map((m) => m.file);

for (const f of listed) if (!onDisk.includes(f)) problems.push(`catalogued but missing: ${f}`);
for (const f of onDisk) if (!listed.includes(f)) problems.push(`on disk but not catalogued: ${f}`);
listed.forEach((f, i) => { if (listed.indexOf(f) !== i) problems.push(`catalogued twice: ${f}`); });

const fams = new Set(cat.families.map((f) => f.id));
for (const m of cat.marks) if (!fams.has(m.family)) problems.push(`${m.file}: unknown family "${m.family}"`);
for (const f of cat.families) {
  const hero = cat.marks.find((m) => m.file === f.hero);
  if (!hero) problems.push(`family ${f.id}: hero ${f.hero} is not a live mark`);
  else if (hero.family !== f.id) problems.push(`family ${f.id}: hero ${f.hero} belongs to ${hero.family}`);
}

/* ground check: mean luminance of the opaque ink against the assigned ground */
for (const m of cat.marks) {
  if (!onDisk.includes(m.file)) continue;
  const { data } = await sharp(fs.readFileSync(path.join(DIR, m.file)), { density: 72 })
    .resize(300).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let s = 0, n = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 200) { s += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; n++; }
  }
  const L = s / n / 255, ground = m.ground === "dark" ? 0.1 : 0.94;
  if (Math.abs(L - ground) < 0.3) problems.push(`${m.file}: ink (L=${L.toFixed(2)}) barely shows on ${m.ground}`);
}

/* optional byte-for-byte comparison with the export folder */
const source = process.argv[2];
if (source) {
  const hash = (p) => crypto.createHash("sha1").update(fs.readFileSync(p)).digest("hex");
  const src = fs.readdirSync(source).filter((f) => f.endsWith(".svg"));
  for (const f of src) {
    if (holFiles.includes(f)) {
      if (hash(path.join(source, f)) !== hash(path.join(HOL_DIR, f))) problems.push(`holiday emblem differs from source: ${f}`);
      continue;
    }
    if (!onDisk.includes(f)) problems.push(`in source folder, not in library: ${f}`);
    else if (hash(path.join(source, f)) !== hash(path.join(DIR, f))) problems.push(`differs from source: ${f}`);
  }
  for (const m of cat.marks) if (m.file.endsWith(".svg") && !src.includes(m.file)) problems.push(`live mark not in source folder: ${m.file}`);
  for (const f of holFiles) if (f.endsWith(".svg") && !src.includes(f)) problems.push(`holiday emblem not in source folder: ${f}`);
}

const byFam = {};
for (const m of cat.marks) byFam[m.family] = (byFam[m.family] || 0) + 1;
console.log(`library: ${cat.marks.length} live + ${cat.retired.length} retired  ${JSON.stringify(byFam)}` +
  `  + ${holFiles.length} holiday emblems, ${names3d.length} in 3D` + (source ? `  (checked against ${source})` : ""));
if (problems.length) { console.error("FAIL:\n  " + problems.join("\n  ")); process.exit(1); }
console.log("ok: folder, catalogue, families and grounds all agree");
