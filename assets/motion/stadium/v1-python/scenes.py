"""The ten LRHS stadium graphics. Each scene: __init__(ctx) builds layers once, frame(t) returns an RGB frame."""
import math, random
from PIL import Image
from engine import *

T = 8.0  # seconds, every scene


def letters(ctx, word, cap, color=WHITE, slant=0.0):
    """Per-letter layers + x offsets (design units), positions from the whole-word layout."""
    whole = text_layer(ctx, word, cap, color, slant=slant)
    out = []; f_w = whole.width / ctx.S
    # measure prefix widths with the same font
    use_ib = bool(IB_FONT)
    size = max(4, int(round(ctx.S * cap / cap_ratio(900, use_ib))))
    f = font(900, size, use_ib)
    for i, ch in enumerate(word):
        if ch == ' ': continue
        # same layout as the tracked whole-word render: plain advances, no pair kerning
        x0 = (sum(f.getlength(ch2) for ch2 in word[:i]) + (i * IB_TRACK * size if use_ib else 0)) / ctx.S
        L = text_layer(ctx, ch, cap, color, slant=slant)
        out.append((L, x0 + f.getbbox(ch)[0] / ctx.S))
    return out, f_w


def draw_letters(fr, lets, word_w, cx, top, t, t0, stagger=0.05, dur=0.5, rise=80, scale_from=1.0):
    x_left = cx - word_w / 2
    for i, (L, x0) in enumerate(lets):
        p = out3(prog(t, t0 + i * stagger, t0 + i * stagger + dur))
        if p <= 0: continue
        fr.place(L, x_left + x0 + L.width / fr.c.S / 2, top + L.height / fr.c.S / 2 + (1 - p) * rise,
                 scale=lerp(scale_from, 1, p), alpha=p)


def emblem_w(ctx, w_u):
    return scaled(mark('LR-emblem-white-knockout.png'), w_u * ctx.S)


def kicker(ctx, s, cap=60, color=ONG):
    # supporting lines in Industry Black too, tracked out a little
    return text_layer(ctx, s, cap * 1.15, color, weight=900, track=0.12, ib=True)


def shake(t, t0, amp=30, dur=0.35, freq=38):
    if t < t0 or t > t0 + dur: return 0, 0
    k = 1 - (t - t0) / dur
    return amp * k * math.sin((t - t0) * freq), amp * k * math.cos((t - t0) * freq * 1.3)


def fade_in_from(fr, t, rgb=(0, 0, 0), d=0.35):
    if t < d: fr.fill(rgb, 1 - out3(t / d))


# 01 ---------------------------------------------------------------- MUSTANGS (intro)
class Intro:
    name = '01-mustangs-intro'; title = 'Mustangs — intro'
    def __init__(s, c):
        s.c = c; s.bg = field(c.W); s.emb = emblem_w(c, 1180)
        s.lets, s.ww = letters(c, 'MUSTANGS', 300)
        s.k = kicker(c, 'LAKEWOOD RANCH'); s.halo = halo(c.W, 2600, 0.10)
        s.mq = marquee(c, 'MUSTANGS', 560, WHITE, 0.045)
    def frame(s, t):
        fr = Frame(s.c, s.bg)
        a = prog(t, 0.2, 1.2); draw_marquee(fr, s.mq, 520, 120, t, a); draw_marquee(fr, s.mq, 1640, -120, t + 3, a)
        p = out3(prog(t, 0.6, 2.4)); fr.place(s.halo, 1920, 900, alpha=p * (0.85 + 0.15 * math.sin(t * 2)))
        p = out5(prog(t, 0.35, 1.5)); fr.place(s.emb, 1920, 900, scale=lerp(1.22, 1, p), alpha=prog(t, .35, .9))
        fr.place(s.k, 1920, 215, alpha=prog(t, 1.6, 2.2))
        draw_letters(fr, s.lets, s.ww, 1920, 1590, t, 1.75, 0.055, 0.55, 90)
        w = 760 * out3(prog(t, 2.5, 3.2)); fr.rect(1920 - w / 2, 2005, w, 18, RED)
        fade_in_from(fr, t, d=0.5)
        return fr.im


# 02 ---------------------------------------------------------------- TOUCHDOWN
class Touchdown:
    name = '02-touchdown'; title = 'Touchdown'
    def __init__(s, c):
        s.c = c; s.red = flat(c.W, RED); s.bg = field(c.W)
        cap = fit_cap(c, 'TOUCHDOWN', 3400, 640, slant=0.14)
        s.big = text_layer(c, 'TOUCHDOWN', cap, slant=0.14)
        s.ghost = with_alpha(scaled(mark('horse-ghost-white.png'), 3000 * c.S), 0.16)
        s.emb = emblem_w(c, 880); s.td2 = text_layer(c, 'TOUCHDOWN', 280)
        s.k = kicker(c, 'MUSTANGS SCORE')
        s.mq = marquee(c, 'TOUCHDOWN', 380, WHITE, 0.07)
    def red_part(s, t):
        fr = Frame(s.c, s.red)
        paste_stripes(fr, RED_D, 0.55, t * 1400)
        draw_marquee(fr, s.mq, 260, 900, t); draw_marquee(fr, s.mq, 1900, -900, t)
        gx = lerp(-1700, 5600, prog(t, 0.2, 3.4)); fr.place(s.ghost, gx, 1150)
        p = prog(t, 0.18, 0.6); dx, dy = shake(t, 0.6, 40)
        fr.place(s.big, 1920 + dx, 1080 + dy, scale=lerp(1.7, 1, back(p, 1.2)) if p < 1 else 1, alpha=out3(min(1, p * 2)))
        if t < 0.3: fr.fill(WHITE, 1 - t / 0.3)
        return fr.im
    def green_part(s, t):
        fr = Frame(s.c, s.bg)
        p = out5(prog(t, 4.0, 5.0)); fr.place(s.emb, 1920, 840, scale=lerp(0.8, 1, p), alpha=prog(t, 4.0, 4.5))
        p = out3(prog(t, 4.4, 5.1)); fr.place(s.td2, 1920, 1620 + (1 - p) * 70, alpha=p)
        fr.place(s.k, 1920, 1900, alpha=prog(t, 5.0, 5.6))
        w = 600 * out3(prog(t, 5.0, 5.7)); fr.rect(1920 - w / 2, 1990, w, 16, RED)
        return fr.im
    def frame(s, t):
        w = in3(prog(t, 3.6, 4.15)) * 0.6 + out3(prog(t, 3.6, 4.15)) * 0.4
        if w <= 0: return s.red_part(t)
        if w >= 1: return s.green_part(t)
        a, b = s.red_part(t), s.green_part(t)
        xe = lerp(-1200, 3840 + 1200, w)  # diagonal wipe edge, leaning
        mf = Frame(s.c, Image.new('L', a.size, 0))
        mf.poly([(-10, -10), (xe + 600, -10), (xe - 600, 2170), (-10, 2170)], 255)
        a.paste(b, (0, 0), mf.im)
        bar = Frame(s.c, a); bar.poly([(xe + 600, -10), (xe + 780, -10), (xe - 420, 2170), (xe - 600, 2170)], WHITE)
        return bar.im


# 03 ---------------------------------------------------------------- FIRST DOWN
class FirstDown:
    name = '03-first-down'; title = 'First down'
    def __init__(s, c):
        s.c = c; s.bg = field(c.W)
        s.w1 = text_layer(c, 'FIRST', 440, slant=0.12, max_w=1950); s.w2 = text_layer(c, 'DOWN', 440, slant=0.12, max_w=1950)
        s.k = kicker(c, 'MOVE THE CHAINS', 62)
        s.mini = emblem_w(c, 300)
    def chevron(s, fr, x, cy, a, col):
        w, h, t = 240, 760, 130
        y0 = cy - h / 2
        fr.poly([(x, y0), (x + t, y0), (x + w + t, cy), (x + t, y0 + h), (x, y0 + h), (x + w, cy)], col, a)
    def frame(s, t):
        fr = Frame(s.c, s.bg)
        fr.place(s.mini, 300, 260, alpha=prog(t, 1.0, 1.6), anchor='c')
        for i, (L, y) in enumerate(((s.w1, 820), (s.w2, 1360))):
            p = out5(prog(t, 0.15 + i * 0.12, 0.85 + i * 0.12))
            fr.place(L, lerp(-1800, 290, p), y, anchor='l')
        fr.place(s.k, 300 + (1 - out3(prog(t, .9, 1.5))) * -200, 1830, anchor='l', alpha=prog(t, .9, 1.5))
        fr.rect(300, 1915, 520 * out3(prog(t, 1.1, 1.7)), 16, RED)
        for i in range(4):
            x0 = 2440 + i * 280
            p = out5(prog(t, 0.4 + i * 0.09, 1.1 + i * 0.09))
            x = lerp(4200 + i * 300, x0, p)
            phase = (t - 1.6) * 2.2 - i * 0.25
            lit = 0.28 if t < 1.6 else 0.28 + 0.72 * max(0.0, math.cos(2 * math.pi * (phase % 1.0))) ** 4
            col = RED if i == 3 else WHITE
            self_a = lit if t >= 1.6 else (0.28 + 0.72 * (i == 3))
            s.chevron(fr, x, 1080, self_a * p if p < 1 else self_a, col)
        fade_in_from(fr, t, GREEN, 0.25)
        return fr.im


# 04 ---------------------------------------------------------------- DEFENSE
class Defense:
    name = '04-defense'; title = 'Defense'
    BEAT = 0.5
    def __init__(s, c):
        s.c = c; s.bg = field(c.W); s.green = flat(c.W, GREEN); s.red = flat(c.W, RED)
        cap = min(fit_cap(c, 'FENSE', 3300, 1000), fit_cap(c, 'DE', 3300, 1000))
        s.de = text_layer(c, 'DE', cap); s.fense = text_layer(c, 'FENSE', cap)
        s.word = text_layer(c, 'DEFENSE', 430)
        s.horse = scaled(mark('LRHS-Mustang.png'), 1500 * c.S)
        s.k = kicker(c, 'LET’S HEAR IT, MUSTANGS', 60)
        s.mq = marquee(c, 'DEFENSE', 520, WHITE, 0.045)
    def frame(s, t):
        n = int(t / s.BEAT)
        if t < 3.0:
            tb = t - n * s.BEAT; even = n % 2 == 0
            fr = Frame(s.c, s.green if even else s.red)
            paste_stripes(fr, (0, 0, 0), 0.10, (t * 900) * (1 if even else -1))
            p = out5(prog(tb, 0, 0.18))
            fr.place(s.de if even else s.fense, 1920, 1080, scale=lerp(1.25, 1, p))
            if tb < 0.06: fr.fill(WHITE, 0.22 * (1 - tb / 0.06))
            return fr.im
        fr = Frame(s.c, s.bg); tt = t - 3.0
        draw_marquee(fr, s.mq, 380, 160, t); draw_marquee(fr, s.mq, 1220, -160, t)
        p = out5(prog(tt, 0, 0.7)); fr.place(s.horse, 1920, 760 + (1 - p) * 120, alpha=prog(tt, 0, .4))
        beat = (t % s.BEAT) / s.BEAT; pulse = 1 + 0.035 * max(0, 1 - beat * 4) if tt > 0.9 else 1
        p = out5(prog(tt, 0.15, 0.6)); fr.place(s.word, 1920, 1555, scale=lerp(1.3, 1, p) * pulse, alpha=prog(tt, .15, .35))
        fr.place(s.k, 1920, 1915, alpha=prog(tt, 0.7, 1.2))
        hit = int(t / s.BEAT) % 2
        w = 700 * out3(prog(tt, .7, 1.2)); fr.rect(1920 - w / 2, 1990, w, 16, RED if hit or tt < 1.2 else WHITE)
        if tt < 0.1: fr.fill(WHITE, 0.3 * (1 - tt / 0.1))
        return fr.im


# 05 ---------------------------------------------------------------- MAKE SOME NOISE
class Noise:
    name = '05-make-some-noise'; title = 'Make some noise'
    N = 24
    def __init__(s, c):
        s.c = c; s.bg = field(c.W)
        s.l1 = text_layer(c, 'MAKE SOME', 260); s.l2 = text_layer(c, 'NOISE', 600)
        s.mini = emblem_w(c, 240)
        s.mq = marquee(c, 'LOUDER', 420, WHITE, 0.04)
    def level(s, t):
        base = out3(prog(t, 1.2, 6.0))
        wob = 0.08 * math.sin(t * 11) + 0.05 * math.sin(t * 23.7 + 1) + 0.04 * math.sin(t * 37.1)
        return clamp(base * (1 + wob) if t < 6.0 else 1.0 - 0.06 * abs(math.sin(t * 9)))
    def frame(s, t):
        fr = Frame(s.c, s.bg); lv = s.level(t)
        draw_marquee(fr, s.mq, 760, 150 + 600 * lv, t); draw_marquee(fr, s.mq, 1300, -(150 + 600 * lv), t)
        fr.place(s.mini, 1920, 195, alpha=prog(t, 0.2, 0.7))
        p = out5(prog(t, 0.1, 0.7)); fr.place(s.l1, 1920, 520 + (1 - p) * 90, alpha=p)
        p = out5(prog(t, 0.35, 0.95)); jx, jy = (math.sin(t * 61) * 22 * lv, math.cos(t * 47) * 16 * lv) if t > 1.2 else (0, 0)
        fr.place(s.l2, 1920 + jx, 1110 + jy, scale=lerp(1.35, 1, p) * (1 + 0.04 * lv), alpha=prog(t, .35, .6))
        x0, x1, y0, y1 = 300, 3540, 1560, 1930; gap = 28
        bw = (x1 - x0 - gap * (s.N - 1)) / s.N
        appear = prog(t, 0.6, 1.2)
        for i in range(s.N):
            f = (i + 1) / s.N; h = lerp(130, 370, f) * out3(clamp(appear * 2 - i / s.N))
            on = f <= lv + 1e-6
            col = RED if f > 0.8 else WHITE
            fr.rect(x0 + i * (bw + gap), y1 - h, bw, h, col if on else WHITE, 1.0 if on else 0.10)
        if 6.0 <= t < 6.25: fr.fill(RED, 0.3 * (1 - (t - 6.0) / 0.25))
        fade_in_from(fr, t, GREEN, 0.25)
        return fr.im


# 06 ---------------------------------------------------------------- IT'S GOOD
class ItsGood:
    name = '06-its-good'; title = 'It’s good (field goal / extra point)'
    def __init__(s, c):
        s.c = c; s.bg = field(c.W)
        s.word = text_layer(c, 'IT’S GOOD!', fit_cap(c, 'IT’S GOOD!', 3200, 560))
        s.k = kicker(c, 'LAKEWOOD RANCH MUSTANGS', 60)
        s.mq = marquee(c, 'MUSTANGS', 520, WHITE, 0.04)
    def posts(s, fr, t, a):
        lw = 46; p1 = out3(prog(t, 0.0, 0.5)); p2 = out3(prog(t, 0.3, 0.8)); p3 = out3(prog(t, 0.5, 1.1))
        fr.rect(1920 - lw / 2, 2160 - (2160 - 1300) * p1, lw, (2160 - 1300) * p1, WHITE, a)  # post
        hw = 650 * p2; fr.rect(1920 - hw, 1300 - lw / 2, hw * 2, lw, WHITE, a)  # crossbar
        h = 1050 * p3
        for x in (1270, 2570 - lw):
            fr.rect(x, 1300 - h, lw, h, WHITE, a)
    def frame(s, t):
        fr = Frame(s.c, s.bg)
        draw_marquee(fr, s.mq, 1960, 130, t, prog(t, 2.0, 2.8))
        a = 1.0 if t < 2.0 else lerp(1, 0.14, out3(prog(t, 2.0, 2.6)))
        s.posts(fr, t, a)
        # ball trail: from below frame up through the uprights
        tb = prog(t, 1.0, 1.9)
        if 0 < tb < 1 or (1.9 <= t < 2.3):
            for k in range(28):
                q = tb - k * 0.012
                if q < 0: break
                x = 1920 + 160 * math.sin(q * 2.0); y = lerp(2350, 400, out3(q))
                r = lerp(70, 26, q) * (1 - k / 28)
                al = (1 - k / 28) * (1 if t < 1.9 else 1 - prog(t, 1.9, 2.3))
                fr.poly([(x + r * math.cos(j / 10 * 2 * math.pi), y + r * math.sin(j / 10 * 2 * math.pi)) for j in range(10)], WHITE, al * 0.9, ss=1)
        if 1.9 <= t < 2.15: fr.fill(WHITE, 0.35 * (1 - prog(t, 1.9, 2.15)))
        p = prog(t, 2.0, 2.5); dx, dy = shake(t, 2.5, 34)
        fr.place(s.word, 1920 + dx, 1000 + dy, scale=lerp(1.6, 1, back(p, 1.1)) if p < 1 else 1, alpha=out3(min(1, p * 2)))
        fr.place(s.k, 1920, 1560, alpha=prog(t, 2.8, 3.3))
        w = 640 * out3(prog(t, 2.9, 3.5)); fr.rect(1920 - w / 2, 1650, w, 16, RED)
        fade_in_from(fr, t, GREEN, 0.2)
        return fr.im


# 07 ---------------------------------------------------------------- TURNOVER
class Turnover:
    name = '07-turnover'; title = 'Turnover'
    def __init__(s, c):
        s.c = c; s.paper = flat(c.W, PAPER)
        cap = min(fit_cap(c, 'TURN', 1450, 470, slant=0.12), fit_cap(c, 'OVER', 1450, 470, slant=0.12))
        s.w1 = text_layer(c, 'TURN', cap, GREEN, slant=0.12); s.w2 = text_layer(c, 'OVER', cap, GREEN, slant=0.12)
        s.horse = scaled(mark('LRHS-Mustang-2.png'), 1850 * c.S)
        s.k = kicker(c, 'MUSTANGS BALL', 66, RED)
    def frame(s, t):
        fr = Frame(s.c, s.paper)
        # full red at the cut, wiped off to the left, then one stripe slides back as the accent
        xw = lerp(4700, -1500, out3(prog(t, 0.08, 0.55)))
        fr.poly([(-10, -10), (xw + 260, -10), (xw - 520, 2170), (-10, 2170)], RED)
        if t >= 0.55:
            x = lerp(-1500, 1180, out5(prog(t, 0.55, 1.15)))
            fr.poly([(x - 260, -10), (x + 260, -10), (x - 520, 2170), (x - 1040, 2170)], RED)
        fr.rect(0, 0, 3840, 110 * out3(prog(t, .3, .8)), GREEN); fr.rect(0, 2160 - 110 * out3(prog(t, .3, .8)), 3840, 110, GREEN)
        p = out5(prog(t, 0.35, 1.25)); dx = 6 * math.sin(t * 5) if t > 1.3 else 0
        fr.place(s.horse, lerp(-1200, 1060, p) + dx, 1060 + 10 * math.sin(t * 3.1), alpha=prog(t, .35, .6))
        for i, (L, y) in enumerate(((s.w1, 800), (s.w2, 1340))):
            p = out5(prog(t, 0.6 + i * 0.12, 1.3 + i * 0.12))
            fr.place(L, lerp(4300, 2120, p), y, anchor='l')
        fr.place(s.k, 2150, 1780, anchor='l', alpha=prog(t, 1.3, 1.8))
        return fr.im


# 08 ---------------------------------------------------------------- HALFTIME — MUSTANG BAND
class Halftime:
    name = '08-halftime-mustang-band'; title = 'Halftime — the Mustang Band'
    def __init__(s, c):
        s.c = c; s.paper = flat(c.W, PAPER)
        s.band = scaled(mark('LRHS-Band.png'), 2000 * c.S)
        s.word = text_layer(c, 'HALFTIME', 250, GREEN)
        s.k = kicker(c, 'NOW ON THE FIELD', 62, BODY)
        s.mq = marquee(c, 'MUSTANG BAND', 420, GREEN, 0.05)
    def frame(s, t):
        fr = Frame(s.c, s.paper)
        draw_marquee(fr, s.mq, 620, 110, t); draw_marquee(fr, s.mq, 1300, -110, t)
        fr.place(s.k, 1920, 230, alpha=prog(t, 0.9, 1.4))
        beat = (t % 0.5) / 0.5; pulse = 1 + 0.018 * max(0, 1 - beat * 3) if t > 1.6 else 1
        p = out5(prog(t, 0.2, 1.2)); fr.place(s.band, 1920, 900 + (1 - p) * 100, scale=lerp(0.88, 1, p) * pulse, alpha=prog(t, .2, .6))
        lets_p = out5(prog(t, 0.9, 1.6)); fr.place(s.word, 1920, 1760 + (1 - lets_p) * 80, alpha=lets_p)
        w = 600 * out3(prog(t, 1.4, 2.0)); fr.rect(1920 - w / 2, 1965, w, 16, RED)
        fade_in_from(fr, t, GREEN, 0.3)
        return fr.im


# 09 ---------------------------------------------------------------- WELCOME → GO MUSTANGS
class Welcome:
    name = '09-welcome-go-mustangs'; title = 'Welcome — Go Mustangs'
    def __init__(s, c):
        s.c = c; s.paper = flat(c.W, PAPER); s.bg = field(c.W)
        s.wm = scaled(mark('LRHS-Wordmark-2.png'), 2150 * c.S)
        s.k = kicker(c, 'WELCOME TO', 70, GREEN)
        s.emb = emblem_w(c, 1000)
        s.go = text_layer(c, 'GO MUSTANGS', 300)
        s.mq = marquee(c, 'HOME OF THE MUSTANGS', 360, GREEN, 0.05)
        s.mq2 = marquee(c, 'GO MUSTANGS', 520, WHITE, 0.045)
    def paper_part(s, t):
        fr = Frame(s.c, s.paper)
        draw_marquee(fr, s.mq, 380, 100, t); draw_marquee(fr, s.mq, 1960, -100, t)
        fr.place(s.k, 1920, 330 + (1 - out3(prog(t, .2, .8))) * 60, alpha=prog(t, .2, .7))
        p = out5(prog(t, 0.45, 1.5)); fr.place(s.wm, 1920, 1170, scale=lerp(0.9, 1, p), alpha=prog(t, .45, .9))
        w = 700 * out3(prog(t, 1.3, 2.0)); fr.rect(1920 - w / 2, 1975, w, 16, RED)
        return fr.im
    def green_part(s, t):
        fr = Frame(s.c, s.bg)
        draw_marquee(fr, s.mq2, 520, 120, t); draw_marquee(fr, s.mq2, 1640, -120, t)
        p = out5(prog(t, 4.3, 5.4)); fr.place(s.emb, 1920, 880, scale=lerp(1.18, 1, p), alpha=prog(t, 4.3, 4.8))
        p = out5(prog(t, 4.8, 5.5)); fr.place(s.go, 1920, 1720 + (1 - p) * 80, alpha=p)
        w = 760 * out3(prog(t, 5.3, 6.0)); fr.rect(1920 - w / 2, 1990, w, 16, RED)
        return fr.im
    def frame(s, t):
        p = inout3(prog(t, 3.7, 4.45))
        if p <= 0: return s.paper_part(t)
        if p >= 1: return s.green_part(t)
        a = s.paper_part(t); b = s.green_part(t)
        y = int(s.c.H * (1 - p))
        a.paste(b.crop((0, y, s.c.W, s.c.H)), (0, y))
        fr = Frame(s.c, a); fr.rect(0, y / s.c.S - 18, 3840, 18, RED)
        return fr.im


# 10 ---------------------------------------------------------------- MUSTANGS WIN
class Win:
    name = '10-mustangs-win'; title = 'Mustangs win'
    def __init__(s, c):
        s.c = c; s.bg = field(c.W)
        s.emb = emblem_w(c, 430)
        s.w1 = text_layer(c, 'MUSTANGS', 360); s.w2 = text_layer(c, 'WIN', 720)
        s.mq = marquee(c, 'MUSTANGS WIN', 420, WHITE, 0.045)
        rnd = random.Random(1998); cols = [PAPER, PAPER, ONG, RED, RED, (10, 87, 51)]
        s.conf = [dict(x=rnd.uniform(-100, 3940), v=rnd.uniform(380, 720), d=rnd.uniform(0, 4.5), w=rnd.uniform(26, 58),
                       sp=rnd.uniform(3, 9), ph=rnd.uniform(0, 6.28), sw=rnd.uniform(20, 90), rot=rnd.uniform(0, 6.28),
                       col=rnd.choice(cols)) for _ in range(380)]
    def frame(s, t):
        fr = Frame(s.c, s.bg)
        draw_marquee(fr, s.mq, 300, 140, t); draw_marquee(fr, s.mq, 1300, -140, t); draw_marquee(fr, s.mq, 2000, 140, t + 2)
        p = out5(prog(t, 0.1, 0.9)); fr.place(s.emb, 1920, 400 + (1 - p) * 60, alpha=prog(t, .1, .5))
        p = out5(prog(t, 0.35, 1.0)); fr.place(s.w1, 1920, 880 + (1 - p) * 80, alpha=p)
        p = prog(t, 0.65, 1.1); dx, dy = shake(t, 1.1, 30)
        fr.place(s.w2, 1920 + dx, 1650 + dy, scale=lerp(1.5, 1, back(p, 1.1)) if p < 1 else 1, alpha=out3(min(1, p * 2)))
        if 1.1 <= t < 1.3: fr.fill(WHITE, 0.35 * (1 - prog(t, 1.1, 1.3)))
        for c in s.conf:
            tt = t - 1.0 - c['d'] * 0.25
            if tt < 0: continue
            y = -100 + c['v'] * tt
            if y > 2260: continue
            x = c['x'] + c['sw'] * math.sin(c['ph'] + tt * 2.2)
            a = c['rot'] + tt * c['sp']; w = c['w']; h = w * 0.55 * abs(math.cos(c['ph'] + tt * c['sp'] * 0.7)) + 4
            ca, sa = math.cos(a), math.sin(a)
            pts = [(x + ca * px - sa * py, y + sa * px + ca * py) for px, py in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))]
            fr.poly(pts, c['col'], 1.0, ss=1)
        fade_in_from(fr, t, GREEN, 0.2)
        return fr.im


SCENES = [Intro, Touchdown, FirstDown, Defense, Noise, ItsGood, Turnover, Halftime, Welcome, Win]
