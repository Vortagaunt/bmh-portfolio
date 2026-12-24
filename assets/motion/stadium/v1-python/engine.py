"""LRHS stadium motion engine — Pillow + numpy, design space 3840x2160 (u)."""
import os, math, functools
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))  # my-clone
KIT = os.environ.get('KIT', HERE)                              # needs marks/ (PNG marks from the LRHS Image Kit)
FONTS = os.environ.get('FONTS', os.path.join(HERE, 'fonts'))  # Hanken Grotesk woff files (OFL)
_ib = os.path.join(REPO, 'deck', 'fonts', 'industry-black.otf')
IB_FONT = os.environ.get('IB_FONT') or (_ib if os.path.exists(_ib) else None)  # Industry Black for every call word
IB_TRACK = 0.055  # IB has zero sidebearings: this much tracking (x font size) keeps letters from touching

GREEN = (0, 60, 36); DEEP = (5, 40, 26); RED = (168, 36, 36); RED_D = (122, 24, 24)
PAPER = (241, 242, 240); INK = (12, 12, 12); MUTED = (126, 149, 138); ONG = (214, 226, 218)
BODY = (90, 106, 97); WHITE = (255, 255, 255); LIGHT_G = (10, 87, 51)


def hexrgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


# ---------- easing ----------
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def prog(t, t0, t1): return clamp((t - t0) / (t1 - t0)) if t1 > t0 else float(t >= t0)
def out3(x): return 1 - (1 - x) ** 3
def out5(x): return 1 - (1 - x) ** 5
def inout3(x): return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def in3(x): return x ** 3
def back(x, s=1.70158):
    x = x - 1; return 1 + (s + 1) * x ** 3 + s * x ** 2
def lerp(a, b, x): return a + (b - a) * x


class Ctx:
    def __init__(self, W):
        self.W = W; self.H = W * 9 // 16; self.S = W / 3840

    def px(self, u): return int(round(u * self.S))


# ---------- assets ----------
@functools.lru_cache(None)
def mark(name):
    p = os.path.join(KIT, 'marks', name)
    return Image.open(p).convert('RGBA')


def font(weight, size_px, ib=False):
    if ib and IB_FONT:
        return ImageFont.truetype(IB_FONT, size_px)
    return ImageFont.truetype(f'{FONTS}/hanken-grotesk-latin-{weight}-normal.woff', size_px)


@functools.lru_cache(None)
def cap_ratio(weight, ib=False):
    f = font(weight, 1000, ib); b = f.getbbox('H'); return (b[3] - b[1]) / 1000


def text_layer(ctx, s, cap_u, color=WHITE, weight=900, track=0.0, slant=0.0, ib=True, max_w=3400):
    """RGBA text cropped to its ink. cap_u = cap height in design units; shrinks to fit max_w (design units)."""
    im = _text_layer(ctx, s, cap_u, color, weight, track, slant, ib)
    if im.width / ctx.S > max_w:
        im = _text_layer(ctx, s, cap_u * max_w / (im.width / ctx.S) * 0.995, color, weight, track, slant, ib)
    return im


def _text_layer(ctx, s, cap_u, color, weight, track, slant, ib):
    use_ib = ib and bool(IB_FONT)
    if use_ib: slant = 0.0  # never shear the licensed face
    if use_ib and track == 0: track = IB_TRACK  # IB has zero sidebearings: letters touch without tracking
    cap = ctx.S * cap_u
    size = max(4, int(round(cap / cap_ratio(weight, use_ib))))
    f = font(weight, size, use_ib)
    asc = f.getbbox('H')[1]
    if track == 0:
        w = int(f.getlength(s)) + size
        im = Image.new('RGBA', (w, size * 2), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((size // 4, 0), s, font=f, fill=color)
    else:
        adv = [f.getlength(c) for c in s]
        w = int(sum(adv) + track * size * len(s)) + size
        im = Image.new('RGBA', (w, size * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im); x = size // 4
        for c, a in zip(s, adv):
            d.text((x, 0), c, font=f, fill=color); x += a + track * size
    bb = im.getchannel('A').getbbox()
    # keep round-letter overshoot (O, S, G, C) and any descenders: crop to the real ink, never to the cap box
    pad = max(2, int(size * 0.02))
    im = im.crop((max(0, bb[0] - pad), max(0, min(bb[1], asc) - pad), bb[2] + pad, bb[3] + pad))
    if slant:
        w, h = im.size; k = slant; extra = int(abs(k) * h) + 2
        im = im.transform((w + extra, h), Image.AFFINE, (1, k, -k * h if k > 0 else 0, 0, 1, 0), Image.BICUBIC)
    return im


def fit_cap(ctx, s, max_w_u, max_cap_u, weight=900, slant=0.0):
    t = _text_layer(ctx, s, max_cap_u, WHITE, weight, 0.0, slant, True)
    w_u = t.width / ctx.S
    return max_cap_u if w_u <= max_w_u else max_cap_u * max_w_u / w_u


def scaled(img, w_px):
    w_px = max(1, int(round(w_px)))
    h = max(1, int(round(img.height * w_px / img.width)))
    return img.resize((w_px, h), Image.LANCZOS if w_px < img.width else Image.BICUBIC)


def with_alpha(img, a):
    if a >= 0.999: return img
    im = img.copy(); al = im.getchannel('A').point(lambda v: int(v * a)); im.putalpha(al); return im


def tint(img, rgb):
    im = Image.new('RGBA', img.size, rgb + (0,)); im.putalpha(img.getchannel('A')); return im


# ---------- frame ----------
class Frame:
    def __init__(self, ctx, base):
        self.c = ctx; self.im = base.copy()

    def place(self, layer, cx_u, cy_u, scale=1.0, alpha=1.0, rot=0.0, anchor='c'):
        """Paste an RGBA layer (already at its 'scale 1' pixel size) centred on design point."""
        if alpha <= 0.002 or scale <= 0.001: return
        L = layer
        # never let a slam/zoom push a layer past the frame edge (no clipping mid-animation)
        if scale > 1: scale = min(scale, max(1.0, 0.97 * self.c.W / L.width))
        if abs(scale - 1) > 1e-3:
            L = L.resize((max(1, int(L.width * scale)), max(1, int(L.height * scale))), Image.BICUBIC)
        if rot: L = L.rotate(rot, Image.BICUBIC, expand=True)
        L = with_alpha(L, alpha)
        x = self.c.S * cx_u; y = self.c.S * cy_u
        if anchor == 'c': x -= L.width / 2; y -= L.height / 2
        elif anchor == 'l': y -= L.height / 2
        elif anchor == 'tl': pass
        elif anchor == 'bl': y -= L.height
        self.im.paste(L, (int(round(x)), int(round(y))), L)

    def fill(self, rgb, alpha=1.0, mask=None):
        if alpha <= 0.002: return
        ov = Image.new('RGB', self.im.size, rgb)
        if mask is None:
            self.im = Image.blend(self.im, ov, alpha) if alpha < 1 else ov
        else:
            m = mask if alpha >= 1 else mask.point(lambda v: int(v * alpha))
            self.im.paste(ov, (0, 0), m)

    def rect(self, x, y, w, h, rgb, alpha=1.0):
        c = self.c
        x0, y0, x1, y1 = c.px(x), c.px(y), c.px(x + w), c.px(y + h)
        if x1 <= x0 or y1 <= y0 or alpha <= 0.002: return
        if alpha >= 1:
            ImageDraw.Draw(self.im).rectangle((x0, y0, x1 - 1, y1 - 1), fill=rgb)
        else:
            box = (max(0, x0), max(0, y0), min(c.W, x1), min(c.H, y1))
            if box[2] <= box[0] or box[3] <= box[1]: return
            reg = self.im.crop(box)
            self.im.paste(Image.blend(reg, Image.new('RGB', reg.size, rgb), alpha), box[:2])

    def poly(self, pts_u, rgb, alpha=1.0, ss=2):
        """Anti-aliased polygon (supersampled mask on its bounding box)."""
        c = self.c
        pts = [(x * c.S, y * c.S) for x, y in pts_u]
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        x0 = max(0, int(min(xs)) - 2); y0 = max(0, int(min(ys)) - 2)
        x1 = min(c.W, int(max(xs)) + 3); y1 = min(c.H, int(max(ys)) + 3)
        if x1 <= x0 or y1 <= y0 or alpha <= 0.002: return
        m = Image.new('L', ((x1 - x0) * ss, (y1 - y0) * ss), 0)
        ImageDraw.Draw(m).polygon([((x - x0) * ss, (y - y0) * ss) for x, y in pts], fill=int(255 * alpha))
        if ss > 1: m = m.resize((x1 - x0, y1 - y0), Image.BOX)
        self.im.paste(rgb, (x0, y0, x1, y1), m)

    def flash(self, rgb, a): self.fill(rgb, a)


# ---------- backgrounds ----------
def _radial(W, H, cx, cy, rx, ry, stop):
    y, x = np.ogrid[0:H, 0:W]
    d = np.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)
    return np.clip(1 - d / stop, 0, 1).astype(np.float32)


@functools.lru_cache(None)
def field(W, ghost=True, emblem=False, grid=True):
    """The LRHS wallpaper field (Image-Playbook §1), built natively at W."""
    H = W * 9 // 16
    cache = os.path.join(HERE, 'cache', f'field-{W}-{int(ghost)}-{int(grid)}.png')
    if os.path.exists(cache) and not emblem:
        return Image.open(cache).convert('RGB')
    a = math.radians(146); dx, dy = math.sin(a), -math.cos(a)
    Lg = abs(W * dx) + abs(H * dy)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    p = ((x - W / 2) * dx + (y - H / 2) * dy) / Lg + 0.5
    del x, y
    c0, c1, c2 = [np.array(hexrgb(h), np.float32) for h in ('04482A', '003C24', '05281A')]
    img = np.empty((H, W, 3), np.float32)
    t1 = np.clip(p / 0.44, 0, 1)[..., None]; t2 = np.clip((p - 0.44) / 0.56, 0, 1)[..., None]
    m = (p < 0.44)[..., None]
    img[:] = np.where(m, c0 + (c1 - c0) * t1, c1 + (c2 - c1) * t2)
    del t1, t2, m, p
    for col, cx, cy, rx, ry, st in ((hexrgb('0A5733'), .22, .12, 1.2, .9, .62), (hexrgb('021A10'), .88, .96, 1.1, 1.0, .58)):
        al = _radial(W, H, cx * W, cy * H, rx * W, ry * H, st)[..., None]
        img += (np.array(col, np.float32) - img) * al
        del al
    out = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); del img
    if ghost:
        g = mark('horse-ghost-white.png'); g = scaled(g, 0.83 * W)
        g = with_alpha(g, 0.042)
        out.paste(g, (int(0.40 * W), int(0.22 * H)), g)
    if grid:
        d = ImageDraw.Draw(out, 'RGBA'); lw = max(1, W // 3840 * 2)
        for i in range(6):
            gx = int(0.08 * W + i * 0.84 * W / 5)
            d.rectangle((gx, 0, gx + lw - 1, H), fill=(255, 255, 255, 6))
    arr = np.asarray(out).astype(np.float32)
    v = 1 - _radial(W, H, .5 * W, .45 * H, 1.3 * W, 1.05 * H, 1.0)  # 0 centre -> 1 edge
    v = np.clip((v - 0.38) / 0.62, 0, 1)[..., None] * 0.34
    arr = arr * (1 - v)
    arr += np.random.default_rng(7).uniform(-0.6, 0.6, arr.shape[:2])[..., None]  # dither vs banding
    out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    os.makedirs(os.path.dirname(cache), exist_ok=True)
    out.save(cache)
    return out


@functools.lru_cache(None)
def flat(W, rgb):
    return Image.new('RGB', (W, W * 9 // 16), rgb)


@functools.lru_cache(None)
def stripes(W, rgb, alpha, period_u=360, width_u=150, angle=-22):
    """Diagonal stripe overlay larger than the frame, to be offset each frame."""
    H = W * 9 // 16; S = W / 3840
    big = int(W * 1.6)
    ss = 2
    m = Image.new('L', (big * ss, big * ss), 0); d = ImageDraw.Draw(m)
    p = period_u * S * ss; w = width_u * S * ss
    x = -big * ss
    while x < big * 2 * ss:
        d.polygon([(x, 0), (x + w, 0), (x + w + big * ss * 0.4, big * ss), (x + big * ss * 0.4, big * ss)], fill=int(255 * alpha))
        x += p
    m = m.resize((big, big), Image.BOX)
    lay = Image.new('RGBA', (big, big), rgb + (0,)); lay.putalpha(m)
    return lay, p / ss


def paste_stripes(fr, rgb, alpha, offset_u, **kw):
    lay, period = stripes(fr.c.W, rgb, alpha, **kw)
    off = (offset_u * fr.c.S) % period
    fr.im.paste(lay, (int(-fr.c.W * 0.3 + off - period), int(-fr.c.H * 0.6)), lay)


@functools.lru_cache(None)
def halo(W, d_u=2200, a=0.12, rgb=WHITE):
    S = W / 3840; n = int(d_u * S)
    small = 256
    y, x = np.ogrid[0:small, 0:small]
    r = np.sqrt((x - small / 2) ** 2 + (y - small / 2) ** 2) / (small / 2)
    al = (np.clip(1 - r, 0, 1) ** 2 * 255 * a).astype(np.uint8)
    m = Image.fromarray(al).resize((n, n), Image.BICUBIC)
    lay = Image.new('RGBA', (n, n), rgb + (0,)); lay.putalpha(m); return lay


def marquee(ctx, text, cap_u, color, alpha, gap_u=160):
    """One long strip of repeated IB text for a slow-scrolling background row."""
    unit = text_layer(ctx, text, cap_u, color, max_w=99999)
    g = int(gap_u * ctx.S); n = int(ctx.W * 2.4 / (unit.width + g)) + 2
    strip = Image.new('RGBA', (n * (unit.width + g), unit.height), (0, 0, 0, 0))
    for k in range(n): strip.paste(unit, (k * (unit.width + g), 0))
    return with_alpha(strip, alpha), (unit.width + g) / ctx.S


def draw_marquee(fr, m, y_u, speed_u, t, alpha=1.0):
    strip, period = m
    off = (t * speed_u) % period
    fr.place(strip, -off - period, y_u, alpha=alpha, anchor='l')
