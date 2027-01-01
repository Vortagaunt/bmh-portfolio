/* Small copies of the Recent Works pieces for the iPod's Photos screen.
 * Reads the list in src/data/recent-works.ts, writes
 * public/images/ipod/photos/<name>.webp. Run after adding a piece:
 *     node scripts/build-ipod-photos.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public/images/ipod/photos");
fs.mkdirSync(out, { recursive: true });

const list = fs.readFileSync(path.join(root, "src/data/recent-works.ts"), "utf8");
for (const [, src] of list.matchAll(/\{ src: "([^"]+)"/g)) {
  const name = path.basename(src).replace(/\.\w+$/, "") + ".webp";
  const { size } = await sharp(path.join(root, "public", src))
    .resize(640, 480, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(path.join(out, name));
  console.log(name, Math.round(size / 1024) + " KB");
}
