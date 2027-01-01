"""Clean up the iPod artwork for the home page player.

assets/ipod/ipod-original.webp is the original artwork. It was stretched about 4%
tall (the click wheel measured 674 x 698) and an upscaler left a wormy
texture in the metal. This script squares the wheel, relays the metal smooth
with a fine even grain, and redraws the seams sharp. Colours and lettering
come from the original.

Run: python3 scripts/build-ipod-body.py   (needs numpy, scipy, Pillow)
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, binary_dilation

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets/ipod/ipod-original.webp"
OUT = ROOT / "public/images/ipod/body.webp"

W, H = 1100, 1793
CX, CY, R, RC = 549.5, 1268, 336.5, 122.5     # wheel centre, radius, middle button
SCREEN = (87, 85, 1012, 770)                  # the black glass
SS = 4


def mask(draw_fn):
    m = Image.new("L", (W * SS, H * SS), 0)
    draw_fn(ImageDraw.Draw(m))
    return np.asarray(m.resize((W, H), Image.LANCZOS), np.float32) / 255


def disc(r):
    return mask(lambda d: d.ellipse([(CX - r) * SS, (CY - r) * SS, (CX + r) * SS, (CY + r) * SS], fill=255))


def relay(rgb, m, sigma):
    """Blur rgb inside m only, so neighbours never bleed in."""
    w = gaussian_filter(m, sigma) + 1e-4
    return np.stack([gaussian_filter(rgb[..., i] * m, sigma) / w for i in range(3)], -1)


im = Image.open(SRC).convert("RGBA").resize((W, H), Image.LANCZOS)
a = np.asarray(im, np.float32)
rgb, alpha = a[..., :3], a[..., 3] / 255

yy, xx = np.mgrid[0:H, 0:W]
dist = np.hypot(xx - CX, yy - CY)
ring = (dist < R - 5) & (dist > RC + 5)
letters = ring & (rgb[..., 0] > 60)
legend = np.where(ring, np.clip((rgb[..., 0] - 60) / 150, 0, 1), 0)
glass = (xx > SCREEN[0] - 6) & (xx < SCREEN[2] + 6) & (yy > SCREEN[1] - 6) & (yy < SCREEN[3] + 6)

metal_m = ((alpha > 0.98) & ~glass & (dist > R + 5)).astype(np.float32)
metal = relay(rgb, metal_m, 11)
wheel = relay(rgb, (ring & ~binary_dilation(letters, iterations=7)).astype(np.float32), 30)
button = relay(rgb, (dist < RC - 5).astype(np.float32), 16)

rng = np.random.default_rng(7)
grain = gaussian_filter(rng.normal(0, 1, (H, W)), 0.55)
grain = (grain / grain.std())[..., None]

out = metal + grain * 2.6
d_wheel, d_btn = disc(R)[..., None], disc(RC)[..., None]
out = out * (1 - d_wheel) + (wheel + grain * 0.7) * d_wheel
out = out * (1 - d_btn) + (button + grain * 2.6) * d_btn

# seams: a dark hairline with light catching the lower lip
for r in (R, RC):
    line = (disc(r + 1.4) - disc(r - 1.4))[..., None].clip(0, 1)
    out = out * (1 - line * 0.62)
    lip = (disc(r + 3.2) - disc(r + 1.4))[..., None].clip(0, 1) * ((yy - CY) / r).clip(0, 1)[..., None]
    out = out + (255 - out) * lip * 0.28

lg = legend[..., None]
out = out * (1 - lg) + 246 * lg
g = mask(lambda d: d.rounded_rectangle([v * SS for v in SCREEN], radius=20 * SS, fill=255))[..., None]
out = out * (1 - g) + 6 * g

OUT.parent.mkdir(parents=True, exist_ok=True)
res = np.dstack([out.clip(0, 255), alpha * 255]).round().astype(np.uint8)
Image.fromarray(res, "RGBA").save(OUT, quality=90, method=6)
print(OUT, (W, H), OUT.stat().st_size // 1024, "KB")
