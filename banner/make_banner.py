# YouTube channel banner for Barely Makes Sense (what-if / fun-facts sci-fi channel).
# No text anywhere. Original "question-mark buddy" mascot drawn in code in the style of the
# channel photo: chunky yellow ?-character with googly eyes and a grin, thick dark outlines,
# white gloves, red sneakers, running across a royal-blue field with question marks, sparkles,
# wedge bursts, dots and motion swooshes. 2560x1440, desktop strip (1546x423 centred) honoured.
from PIL import Image, ImageDraw
import math, os

SS = 2                                # supersample
W, H = 2560 * SS, 1440 * SS

BLUE   = (27, 72, 222, 255)
BLUE2  = (44, 96, 238, 255)
YELLOW = (255, 201, 31, 255)
YEL2   = (240, 170, 10, 255)
CORAL  = (255, 107, 94, 255)
CORAL2 = (250, 128, 118, 255)
CREAM  = (251, 243, 228, 255)
TEAL   = (53, 196, 181, 255)
SOLE   = (222, 184, 148, 255)
INK    = (42, 24, 16, 255)
PINKY  = (255, 140, 122, 255)
WHITE  = (255, 255, 255, 255)
MOUTH  = (74, 32, 26, 255)
OUT    = 26


def circle(d, cx, cy, r, fill, outline=INK, w=OUT):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill, outline=outline, width=w)


def pts_arc(cx, cy, r, a0, a1, n=64):
    return [(cx + r * math.cos(math.radians(t)), cy + r * math.sin(math.radians(t)))
            for t in [a0 + (a1 - a0) * i / n for i in range(n + 1)]]


def stroke(d, pts, w, color):
    """Noodle: colour stroke with round caps and round joints."""
    d.line(pts, fill=color, width=w, joint='curve')
    for p in (pts[0], pts[-1]):
        d.ellipse([p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2], fill=color)


def outlined_noodle(d, pts, w, color):
    stroke(d, pts, w + 2 * OUT, INK)
    stroke(d, pts, w, color)


def blob_outline(d, pts, w=OUT):
    d.line(list(pts) + [pts[0]], fill=INK, width=w, joint='curve')


def sparkle(d, cx, cy, r, color=WHITE, w=10):
    pts = []
    for k in range(8):
        ang = math.radians(k * 45 - 90)
        rr = r if k % 2 == 0 else r * 0.30
        pts.append((cx + rr * math.cos(ang), cy + rr * math.sin(ang)))
    d.polygon(pts, fill=color)


def burst(d, cx, cy, r, rot, color):
    for k in (-1, 0, 1):
        a = math.radians(rot + k * 27)
        tip = (cx + r * math.cos(a), cy + r * math.sin(a))
        pa = a + math.pi / 2
        b1 = (cx + r * 0.40 * math.cos(a) + r * 0.17 * math.cos(pa), cy + r * 0.40 * math.sin(a) + r * 0.17 * math.sin(pa))
        b2 = (cx + r * 0.40 * math.cos(a) - r * 0.17 * math.cos(pa), cy + r * 0.40 * math.sin(a) - r * 0.17 * math.sin(pa))
        d.polygon([tip, b1, b2], fill=color, outline=INK)


def swoosh(d, cx, cy, r, a0, a1, color, w):
    d.line(pts_arc(cx, cy, r, a0, a1, 60), fill=color, width=w, joint='curve')


def mini_q(s, color, rot=0):
    img = Image.new('RGBA', (int(560 * s) + 80, int(600 * s) + 80), (0, 0, 0, 0))
    dd = ImageDraw.Draw(img)
    ox, oy = 40 + 200 * s, 40 + 230 * s
    hook = pts_arc(ox, oy, 200 * s, 150, 430, 48)
    mid = pts_arc(ox, oy, 200 * s, 150, 430, 48)
    dd.line(hook, fill=INK, width=int(118 * s), joint='curve')
    for p in (hook[0], hook[-1]):
        dd.ellipse([p[0] - 59 * s, p[1] - 59 * s, p[0] + 59 * s, p[1] + 59 * s], fill=INK)
    dd.line(mid, fill=color, width=int(118 * s - 2 * OUT * s / 1), joint='curve')
    for p in (mid[0], mid[-1]):
        dd.ellipse([p[0] - (59 * s - OUT), p[1] - (59 * s - OUT), p[0] + (59 * s - OUT), p[1] + (59 * s - OUT)], fill=color)
    # stem + dot
    stem = [(ox + 200 * s * math.cos(math.radians(70)), oy + 200 * s * math.sin(math.radians(70))),
            (ox + 235 * s, oy + 265 * s), (ox + 185 * s, oy + 330 * s)]
    dd.line(stem, fill=INK, width=int(108 * s), joint='curve')
    dd.line(stem, fill=color, width=int(108 * s - 2 * OUT), joint='curve')
    dd.ellipse([ox - 60 * s, oy + 340 * s, ox + 92 * s, oy + 490 * s], fill=INK)
    dd.ellipse([ox - 60 * s + OUT, oy + 340 * s + OUT, ox + 92 * s - OUT, oy + 490 * s - OUT], fill=color)
    return img.rotate(rot, expand=True, resample=Image.BICUBIC)


def glove(d, cx, cy, s, rot=0):
    """White three-finger glove: fingers (outlined), palm over the bases."""
    fingers = ((-56, 200), (-2, 235), (50, 190))
    for ang, ln in fingers:
        a = math.radians(ang + rot)
        x0, y0 = cx + 42 * s * math.cos(a), cy + 42 * s * math.sin(a)
        x1, y1 = cx + (42 + ln) * s * math.cos(a), cy + (42 + ln) * s * math.sin(a)
        d.line([(x0, y0), (x1, y1)], fill=INK, width=int(150 * s), joint='curve')
        d.ellipse([x1 - 75 * s, y1 - 75 * s, x1 + 75 * s, y1 + 75 * s], fill=INK)
    for ang, ln in fingers:
        a = math.radians(ang + rot)
        x0, y0 = cx + 42 * s * math.cos(a), cy + 42 * s * math.sin(a)
        x1, y1 = cx + (42 + ln) * s * math.cos(a), cy + (42 + ln) * s * math.sin(a)
        d.line([(x0, y0), (x1, y1)], fill=CREAM, width=int(150 * s - 2 * OUT), joint='curve')
        d.ellipse([x1 - 75 * s + OUT, y1 - 75 * s + OUT, x1 + 75 * s - OUT, y1 + 75 * s - OUT], fill=CREAM)
    d.ellipse([cx - 112 * s, cy - 112 * s, cx + 112 * s, cy + 112 * s], fill=INK)
    d.ellipse([cx - 112 * s + OUT, cy - 112 * s + OUT, cx + 112 * s - OUT, cy + 112 * s - OUT], fill=CREAM)


def sneaker_planted(s, rot=0):
    """Side-view sneaker, toe pointing left: red upper, cream toe cap/collar/sole, teal patch."""
    img = Image.new('RGBA', (900, 760), (0, 0, 0, 0))
    dd = ImageDraw.Draw(img)
    ox, oy = 450, 480
    u = 1.0
    # sole
    dd.rounded_rectangle([ox - 330 * u, oy + 20 * u, ox + 310 * u, oy + 130 * u],
                         radius=60 * u, fill=CREAM, outline=INK, width=OUT - 2)
    # red upper
    up = [(ox - 320 * u, oy + 30 * u), (ox - 300 * u, oy - 120 * u), (ox - 190 * u, oy - 240 * u),
          (ox + 10 * u, oy - 280 * u), (ox + 200 * u, oy - 240 * u), (ox + 300 * u, oy - 120 * u),
          (ox + 305 * u, oy + 30 * u)]
    dd.polygon(up, fill=CORAL)
    blob_outline(dd, up, OUT - 2)
    # toe cap
    cap = [(ox - 320 * u, oy - 30 * u), (ox - 300 * u, oy - 120 * u), (ox - 190 * u, oy - 240 * u),
           (ox - 100 * u, oy - 225 * u), (ox - 115 * u, oy - 40 * u), (ox - 200 * u, oy - 20 * u)]
    dd.polygon(cap, fill=CREAM)
    blob_outline(dd, cap, OUT - 6)
    # ankle collar (slim opening)
    dd.ellipse([ox + 150 * u, oy - 255 * u, ox + 305 * u, oy - 145 * u], fill=CREAM, outline=INK, width=OUT - 8)
    # teal patch
    dd.rounded_rectangle([ox - 170 * u, oy - 235 * u, ox - 30 * u, oy - 105 * u], radius=38 * u,
                         fill=TEAL, outline=INK, width=12)
    # lace bars crossing the instep (vertical, short)
    for i in range(3):
        xx = ox - 140 * u + i * 62 * u
        dd.line([(xx, oy - 238 * u), (xx + 8 * u, oy - 158 * u)], fill=INK, width=42, joint='curve')
        dd.line([(xx, oy - 232 * u), (xx + 8 * u, oy - 164 * u)], fill=CREAM, width=22, joint='curve')
    # teal patch on the heel side
    dd.rounded_rectangle([ox + 150 * u, oy - 130 * u, ox + 280 * u, oy - 40 * u], radius=30 * u,
                         fill=TEAL, outline=INK, width=12)
    return img.rotate(rot, expand=True, resample=Image.BICUBIC)


def sneaker_kick(s, rot=0):
    """Kicking shoe seen from the sole: tan oval sole + tread, coral rim, cream lace bow."""
    img = Image.new('RGBA', (1000, 1000), (0, 0, 0, 0))
    dd = ImageDraw.Draw(img)
    ox, oy = 500, 560
    # coral rim ellipse slightly up, then sole over it -> crescent
    dd.ellipse([ox - 340, oy - 290, ox + 340, oy + 90], fill=CORAL, outline=INK, width=OUT)
    dd.ellipse([ox - 330, oy - 210, ox + 330, oy + 210], fill=SOLE, outline=INK, width=OUT)
    # tread arcs on the lower half of the sole
    for r, wd in ((260, 20), (190, 18), (120, 16)):
        dd.arc([ox - r, oy - int(r * 0.64), ox + r, oy + int(r * 0.64)], 15, 165, fill=INK, width=wd)
    # lace bow above the rim
    for side in (-1, 1):
        bx = ox + side * 130
        dd.ellipse([bx - 105, oy - 360, bx + 105, oy - 210], fill=CREAM, outline=INK, width=18)
    dd.ellipse([ox - 60, oy - 330, ox + 60, oy - 220], fill=CREAM, outline=INK, width=16)
    dd.line([(ox, oy - 230), (ox, oy - 150)], fill=INK, width=30)
    dd.line([(ox, oy - 224), (ox, oy - 156)], fill=CREAM, width=18)
    return img.rotate(rot, expand=True, resample=Image.BICUBIC)


# ------------------------------------------------------------------ mascot ---
MC = 3000                       # local mascot canvas
m = Image.new('RGBA', (MC, MC), (0, 0, 0, 0))
d = ImageDraw.Draw(m)
CX, CY = 1400, 1200             # centre of the ? curl
R_MID, R_OUT, R_IN = 430, 560, 255

# ground shadow
d.ellipse([620, 2740, 1160, 2810], fill=(18, 12, 9, 80))

# motion arcs (left, behind)
swoosh(d, 620, 1650, 520, 118, 208, CREAM, 20)
swoosh(d, 560, 1700, 620, 124, 200, CREAM, 14)

# dust puffs behind the planted shoe
for (px, py, pr) in ((640, 2640, 95), (540, 2550, 70), (620, 2740, 58)):
    circle(d, px, py, pr, CREAM, w=16)

# --- back limbs (behind body) ---
# back leg (planted, left-down) + sneaker
outlined_noodle(d, [(1120, 2340), (1000, 2440), (930, 2500)], 200, INK)
sh = sneaker_planted(1.0, -6)
m.paste(sh, (int(880 - sh.width / 2), int(2560 - sh.height / 2)), sh)

# --- body: the question mark as one continuous tube --------------------------
hook = pts_arc(CX, CY, R_MID, 150, 430, 72)
stem = [(1547, 1604), (1575, 1745), (1490, 1875), (1345, 1950), (1290, 2030)]
body = hook + stem[1:]
stroke(d, body, R_MID - R_IN + 2 * OUT, INK)                    # dark pass (tube + outline)
d.ellipse([CX - 0, CY - 0, CX + 0, CY + 0]) if False else None  # (keep flake quiet)
dd_r = 215
d.ellipse([1180 - dd_r - OUT, 2160 - dd_r - OUT, 1180 + dd_r + OUT, 2160 + dd_r + OUT], fill=INK)
d.ellipse([1180 - dd_r, 2160 - dd_r, 1180 + dd_r, 2160 + dd_r], fill=YELLOW)
stroke(d, body, R_MID - R_IN, YELLOW)                           # yellow pass covers the dot's rim where the stem enters
# re-stroke a short yellow stub so the join into the dot is clean
stroke(d, [hook[-1], stem[-1]], R_MID - R_IN, YELLOW)

# --- face --------------------------------------------------------------------
# eyes (right one bigger and higher)
for (ex, ey, rx, ry) in ((1150, 880, 135, 160), (1380, 800, 160, 190)):
    d.ellipse([ex - rx, ey - ry, ex + rx, ey + ry], fill=WHITE, outline=INK, width=OUT - 4)
    d.ellipse([ex - 62, ey - 96, ex + 66, ey + 72], fill=INK)
    d.ellipse([ex - 38, ey - 70, ex + 6, ey - 16], fill=WHITE)
# brows
for (bx0, by0, bx1, by1) in ((1060, 730, 1230, 690), (1300, 645, 1480, 675)):
    stroke(d, [(bx0, by0), (bx1, by1)], 46, INK)
# blush
d.ellipse([975, 1030, 1085, 1110], fill=PINKY)
d.ellipse([1595, 860, 1705, 940], fill=PINKY)
# open grin on the left limb (kept inside the tube width)
mouth = [(867, 1150), (1071, 1105), (1107, 1240), (999, 1330), (874, 1310), (889, 1210)]
d.polygon(mouth, fill=MOUTH)
blob_outline(d, mouth, OUT - 4)
teeth = [(874, 1152), (1068, 1112), (1086, 1190), (881, 1225)]
d.polygon(teeth, fill=WHITE)
blob_outline(d, teeth, 10)
for i in range(3):
    xx = 910 + i * 62
    d.line([(xx, 1128 + i * 3), (xx - 6, 1180 + i * 4)], fill=INK, width=8)
# tongue hanging down over the tube's tail end
tongue = [(950, 1290), (875, 1380), (858, 1480), (945, 1535), (1020, 1455), (1030, 1320)]
d.polygon(tongue, fill=CORAL2)
blob_outline(d, tongue, OUT - 4)

# --- front limbs -------------------------------------------------------------
outlined_noodle(d, [(1800, 1060), (2000, 940), (2090, 770)], 190, INK)          # raised arm
glove(d, 2150, 660, 1.0, rot=-18)
outlined_noodle(d, [(1300, 2330), (1580, 2400), (1790, 2340)], 200, INK)        # kicking leg
kk = sneaker_kick(1.0, -24)
m.paste(kk, (int(1950 - kk.width / 2), int(2255 - kk.height / 2)), kk)

# content bbox (for placement math)
bbox = m.getbbox()
print('mascot bbox:', bbox)

# ------------------------------------------------------------------ banner ---
canvas = Image.new('RGBA', (W, H), BLUE)
dc = ImageDraw.Draw(canvas)

# subtle lighter-blue arcs for depth (corners only)
swoosh(dc, 380 * SS, 1180 * SS, 620 * SS, 200, 320, BLUE2, 26)
swoosh(dc, 2260 * SS, 260 * SS, 560 * SS, 30, 150, BLUE2, 22)

# dots
for (bx, by, br, col) in ((300, 220, 24, CREAM), (620, 130, 15, YELLOW), (2150, 190, 20, YELLOW),
                          (2330, 350, 13, CREAM), (180, 1240, 18, YELLOW), (430, 1330, 12, CREAM),
                          (2380, 1180, 20, YELLOW), (2210, 1310, 12, CREAM), (900, 120, 12, CREAM),
                          (1700, 90, 10, YELLOW)):
    circle(dc, bx * SS, by * SS, br * SS, col, w=9)

# bursts
burst(dc, 470 * SS, 420 * SS, 220 * SS, 205, CORAL)
burst(dc, 2120 * SS, 1060 * SS, 200 * SS, 25, YELLOW)
burst(dc, 290 * SS, 1140 * SS, 170 * SS, 160, YELLOW)
burst(dc, 2230 * SS, 300 * SS, 150 * SS, 340, CORAL)

# sparkles
for (sx, sy, sr, col) in ((240, 760, 85, CREAM), (820, 200, 65, YELLOW), (1720, 130, 75, CREAM),
                          (2360, 770, 95, YELLOW), (1520, 1310, 65, CREAM), (700, 1300, 50, YELLOW),
                          (1960, 1200, 55, CREAM), (1130, 160, 50, YELLOW), (2540 - 240, 1000, 55, CREAM)):
    sparkle(dc, sx * SS, sy * SS, sr * SS, col, 10)

# mini question marks (symbols, matching the channel photo)
for (qx, qy, qs, qcol, qrot) in ((420, 900, 0.55, YELLOW, -14), (2090, 960, 0.5, YELLOW, 12),
                                 (1770, 250, 0.45, YELLOW, -18),
                                 (140, 480, 0.5, CREAM, 10), (2430, 530, 0.42, YELLOW, -6)):
    qimg = mini_q(qs * SS, qcol, qrot)
    canvas.paste(qimg, (int(qx * SS - qimg.width / 2), int(qy * SS - qimg.height / 2)), qimg)

# ---------------------------------------------------------------- mascot in --
rot_m = m.rotate(-8, expand=True, resample=Image.BICUBIC)
target_h = int(H * 0.75)                      # mascot box height on the banner
k = target_h / rot_m.height
rot_m = rot_m.resize((int(rot_m.width * k), int(rot_m.height * k)), Image.LANCZOS)
mx = W // 2 - rot_m.width // 2
my = int(H * 0.245)                           # face lands in the desktop strip
canvas.paste(rot_m, (mx, my), rot_m)

final = canvas.resize((2560, 1440), Image.LANCZOS).convert('RGB')
out_dir = os.path.dirname(os.path.abspath(__file__))
final.save(os.path.join(out_dir, 'youtube-banner.png'), optimize=True)
final.crop((0, 508, 2560, 931)).save(os.path.join(out_dir, 'youtube-banner-desktop-preview.jpg'), quality=92)

guide = final.copy()
gd = ImageDraw.Draw(guide)
gd.rectangle((507, 508, 2053, 931), outline=WHITE, width=6)
guide.save(os.path.join(out_dir, 'banner-safe-area-guide.jpg'), quality=90)
print('banner done:', final.size)
