"""Photo-based nature textures for the web game -> assets/nature/*.webp (packed by build.py into models/nature.js).

  python tools/make_nature.py <PolyHaven folder>

Sources are Poly Haven scans (CC0). Leaves are cut out of the scans and arranged into branch sprites; ground scans
are flattened (large light/dark blotches removed) so they tile, and shipped with their normal maps.
Leaf sprites are near-neutral: the game multiplies them with each tree's own green."""
import os, sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

PH = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'nature')
os.makedirs(OUT, exist_ok=True)
random.seed(11); np.random.seed(11)


def save(im, name, q=84):
    p = os.path.join(OUT, name + '.webp'); im.save(p, quality=q, method=6, alpha_quality=90, exact=True)
    print(name, im.size, os.path.getsize(p) // 1024, 'KB')


# ---------------------------------------------------------------- leaves cut out of the scan (black background)
def cut_leaves():
    im = Image.open(f'{PH}/Models/island_tree_01/textures/island_tree_01_leaves_diff_1k.jpg').convert('RGB')
    a = np.asarray(im).astype(float); m = (a.max(2) > 26)
    from collections import deque
    lab = np.zeros(m.shape, int); n = 0; out = []
    small = m[::4, ::4]; lab = np.zeros(small.shape, int)
    for y in range(small.shape[0]):
        for x in range(small.shape[1]):
            if small[y, x] and not lab[y, x]:
                n += 1; q = deque([(y, x)]); lab[y, x] = n; pts = []
                while q:
                    cy, cx = q.popleft(); pts.append((cy, cx))
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        yy, xx = cy + dy, cx + dx
                        if 0 <= yy < small.shape[0] and 0 <= xx < small.shape[1] and small[yy, xx] and not lab[yy, xx]:
                            lab[yy, xx] = n; q.append((yy, xx))
                if len(pts) > 600:
                    ys = [p[0] for p in pts]; xs = [p[1] for p in pts]
                    out.append((min(xs) * 4, min(ys) * 4, max(xs) * 4 + 4, max(ys) * 4 + 4))
    leaves = []
    for b in out:
        c = a[b[1]:b[3], b[0]:b[2]]; mk = (c.max(2) > 30).astype(np.uint8) * 255
        mk = Image.fromarray(mk).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(0.8))
        lum = (c * [0.3, 0.6, 0.1]).sum(2); sel = np.asarray(mk) > 128; lum = lum / max(1, lum[sel].mean())
        lum = np.clip(0.35 + 0.65 * lum, 0.45, 1.5)
        leaves.append((lum, np.asarray(mk)))
    print('leaves', len(leaves)); return leaves


LEAVES = cut_leaves()


def leaf(size, wide, tint, light):
    """one leaf sprite, stalk at the bottom centre"""
    lum, mk = random.choice(LEAVES)
    rgb = np.clip(lum[..., None] * np.array(tint)[None, None] * light, 0, 255).astype(np.uint8)
    im = Image.fromarray(np.dstack([rgb, mk]), 'RGBA')
    h = max(6, int(size)); w = max(4, int(h * im.width / im.height * wide))
    return im.resize((w, h), Image.LANCZOS)


def put(cv, im, x, y, ang):
    """paste im so that its bottom centre sits at x,y, pointing along ang (radians, 0 = up)"""
    d = int(math.hypot(im.width, im.height)) * 2 + 4; t = Image.new('RGBA', (d, d))
    t.paste(im, (d // 2 - im.width // 2, d // 2 - im.height)); t = t.rotate(-math.degrees(ang), Image.BICUBIC)
    cv.alpha_composite(t, (max(-0, int(x - d / 2)) if x - d / 2 >= 0 else 0, max(0, int(y - d / 2))),
                       (max(0, int(d / 2 - x)), max(0, int(d / 2 - y)))) if x < cv.width and y < cv.height and x > -d / 2 and y > -d / 2 else None


def bleed(im):
    """fill transparent pixels with the average leaf colour so mip-maps have no dark fringe"""
    a = np.asarray(im).astype(float); al = a[..., 3:] / 255
    mean = (a[..., :3] * al).sum((0, 1)) / max(1, al.sum())
    blur = np.asarray(Image.fromarray(np.dstack([a[..., :3] * al, a[..., 3:]]).astype(np.uint8), 'RGBA').filter(ImageFilter.GaussianBlur(10))).astype(float)
    fill = np.where(blur[..., 3:] > 6, blur[..., :3] / np.maximum(blur[..., 3:] / 255, .02), mean)
    rgb = np.where(al > .55, a[..., :3], np.clip(fill, 0, 255))
    return Image.fromarray(np.dstack([rgb, a[..., 3:]]).astype(np.uint8), 'RGBA')


GREEN = (178, 188, 146)


def tint(c, j=.1):
    k = random.random(); l = random.uniform(1 - j, 1 + j)
    f = (1.16, 1.0, .74) if k < .035 else (1.05, 1.02, .86) if k < .3 else (.94, 1.0, .94) if k < .6 else (1, 1, 1)
    return [v * g * l * random.uniform(.985, 1.015) for v, g in zip(c, f)]


def broad(N=1024):
    """a leafy bough seen from outside the crown: many twigs, dark inside, light outside"""
    cv = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(cv); C = N / 2; items = []
    for t in range(84):
        a = random.uniform(0, math.tau); r0 = random.uniform(0, .2) * N; x, y = C + math.cos(a) * r0, C + math.sin(a) * r0
        aa = a + random.uniform(-.7, .7); L = random.uniform(.16, .34) * N; k = 0
        d.line([(x, y), (x + math.cos(aa) * L, y + math.sin(aa) * L)], fill=(92, 78, 58, 255), width=5)
        while k < L:
            px, py = x + math.cos(aa) * k, y + math.sin(aa) * k; rr = math.hypot(px - C, py - C) / (N / 2)
            if rr < .84:
                for s in (-1, 1): items.append((px, py, aa + math.pi / 2 + s * random.uniform(.5, 1.25), rr))
            k += random.uniform(19, 31)
    random.shuffle(items); n = len(items)
    for i, (x, y, a, rr) in enumerate(items):
        z = i / n; put(cv, leaf(random.uniform(48, 80), 1.4, tint(GREEN), .42 + .66 * z + .14 * rr), x, y, a)
    return bleed(cv.resize((512, 512), Image.LANCZOS))


def fir(N=1024):
    """a spruce bough: hanging side twigs thick with needles; the stem side is at the left edge"""
    cv = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(cv)
    def needles(x0, y0, x1, y1, ln, lt):
        L = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0); n = int(L / 3.2)
        d.line([(x0, y0), (x1, y1)], fill=(96, 74, 52, 255), width=6)
        for i in range(n):
            t = i / n; x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            for s in (-1, 1):
                b = a + s * random.uniform(.55, 1.05); l = ln * random.uniform(.7, 1.1) * (1 - .45 * t); g = lt * random.uniform(.72, 1.18)
                d.line([(x, y), (x + math.cos(b) * l, y + math.sin(b) * l)], fill=(int(128 * g), int(166 * g), int(124 * g), 255), width=5)
    y = N * .36
    for layer in (.62, 1.0):
        for i in range(21):
            t = i / 20; x = N * .02 + t * N * .9; yy = y + 90 * t * t
            for s in (-1, 1):
                L = N * (.33 if s > 0 else .24) * (1 - .72 * t) * random.uniform(.8, 1.1); b = (.95 if s > 0 else -.75) + random.uniform(-.14, .14)
                needles(x, yy, x + math.cos(b) * L, yy + math.sin(b) * L, 46, layer)
        needles(0, y, N * .95, y + 95, 50, layer)
    return bleed(cv.resize((512, 512), Image.LANCZOS))


def willow(N=1024):
    """hanging willow strands"""
    cv = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(cv)
    for s in range(17):
        x = N * (.08 + .84 * (s + .5) / 17) + random.uniform(-22, 22); y = random.uniform(0, 40); L = N * random.uniform(.68, .97); lt = random.uniform(.62, 1.12); ph = random.uniform(0, 6)
        pts = [(x + math.sin(k / 9 + ph) * 13, y + (L - y) * k / 40) for k in range(41)]
        d.line(pts, fill=(134, 122, 74, 255), width=5)
        for (px, py) in pts[1:]:
            for sd in (-1, 1): put(cv, leaf(random.uniform(48, 74), .62, tint((186, 192, 140)), lt * random.uniform(.85, 1.15)), px, py, math.pi + sd * random.uniform(.25, .75))
    return bleed(cv.resize((512, 512), Image.LANCZOS))


def aster(N=1024):
    """autumn asters: a clump of stems with purple daisies, base at the bottom edge (true colours)"""
    cv = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(cv); heads = []
    for s in range(38):
        x0 = N * random.uniform(.32, .68); x1 = N * random.uniform(.08, .92); y1 = N * random.uniform(.1, .62); mid = ((x0 + x1) / 2 + random.uniform(-40, 40), N * .62)
        pts = [((1 - t) ** 2 * x0 + 2 * t * (1 - t) * mid[0] + t * t * x1, (1 - t) ** 2 * N + 2 * t * (1 - t) * mid[1] + t * t * y1) for t in [k / 14 for k in range(15)]]
        d.line(pts, fill=(74, 98, 48, 255), width=7); heads.append((x1, y1))
        for p in pts[2:-2]:
            put(cv, leaf(random.uniform(52, 92), .6, (96, 128, 62), random.uniform(.6, 1.1)), p[0], p[1], random.choice((-1, 1)) * random.uniform(.6, 1.5))
    for (x, y) in heads:
        for q in range(random.randint(2, 4)):
            hx, hy, r = x + random.uniform(-46, 46), y + random.uniform(-34, 46), random.uniform(30, 44); lt = random.uniform(.75, 1.12); sq = random.uniform(.6, 1)
            for k in range(17):
                a = k / 17 * math.tau + random.uniform(-.1, .1); ex, ey = hx + math.cos(a) * r, hy + math.sin(a) * r * sq
                d.line([(hx, hy), (ex, ey)], fill=(int(168 * lt), int(132 * lt), int(206 * lt), 255), width=9)
            d.ellipse([hx - 10, hy - 9, hx + 10, hy + 9], fill=(222, 178, 58, 255))
    return bleed(cv.resize((512, 512), Image.LANCZOS))


def leaf_tile(N=1024):
    """a wall of leaves that tiles: hedges and ivy. Luminance with a little hue; the vertex colour adds the green"""
    cv = Image.new('RGBA', (N, N), (46, 52, 38, 255))
    for i in range(2300):
        z = i / 2300; im = leaf(random.uniform(56, 92), 1.35, tint((202, 206, 188), .06), .5 + .55 * z); x, y, a = random.uniform(0, N), random.uniform(0, N), random.uniform(0, math.tau)
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                if -130 < x + ox < N + 130 and -130 < y + oy < N + 130: put(cv, im, x + ox, y + oy, a)
    return cv.convert('RGB').resize((512, 512), Image.LANCZOS)




# ---------------------------------------------------------------- ground scans
def flatten(path, size, gray=.0, contrast=1.0, target=128):
    """remove the large blotches (they make tiling obvious) and centre the brightness"""
    im = Image.open(path).convert('RGB').resize((size, size), Image.LANCZOS); a = np.asarray(im).astype(float)
    w = np.tile(a, (3, 3, 1)).astype(np.uint8); b = np.asarray(Image.fromarray(w).filter(ImageFilter.GaussianBlur(size / 9))).astype(float)[size:2 * size, size:2 * size]
    r = a / np.maximum(b, 8); r = (r - 1) * contrast + 1
    mean = a.mean((0, 1)); mean = mean / mean.mean(); g = r.mean(2, keepdims=True); r = r * (1 - gray) + g * gray
    return Image.fromarray(np.clip(r * mean ** (1 - gray) * target, 0, 255).astype(np.uint8))


def normal(path, size): return Image.open(path).convert('RGB').resize((size, size), Image.LANCZOS)


def grass(N=2048):
    """meadow seen from above: thousands of short blades over dark soil, tiling; returns colour and normal map"""
    c = Image.new('RGB', (N, N), (74, 82, 56)); h = Image.new('L', (N, N), 30); dc, dh = ImageDraw.Draw(c), ImageDraw.Draw(h); n = 30000
    for i in range(n):
        z = i / n; x, y, a, L = random.uniform(0, N), random.uniform(0, N), random.uniform(0, math.tau), random.uniform(26, 74); b = a + random.uniform(-.6, .6); k = random.random()
        col = (176, 164, 104) if k < .07 else (150, 168, 98) if k < .3 else (112, 142, 74) if k < .7 else (92, 124, 66); l = .52 + .55 * z + random.uniform(-.1, .1); col = tuple(int(v * l) for v in col); w = random.randint(4, 7)
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                X, Y = x + ox, y + oy
                if -80 < X < N + 80 and -80 < Y < N + 80:
                    P = [(X, Y), (X + math.cos(a) * L * .5, Y + math.sin(a) * L * .5), (X + math.cos(a) * L * .5 + math.cos(b) * L * .5, Y + math.sin(a) * L * .5 + math.sin(b) * L * .5)]
                    dc.line(P, fill=col, width=w); dh.line(P, fill=int(50 + 200 * z), width=w)
    H = np.asarray(h.resize((512, 512), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.7))).astype(float) / 255 * 3
    dx = np.roll(H, 1, 1) - np.roll(H, -1, 1); dy = np.roll(H, -1, 0) - np.roll(H, 1, 0); l = np.sqrt(dx * dx + dy * dy + 1)
    nm = np.dstack([dx / l, dy / l, 1 / l]) * .5 + .5
    a = np.asarray(c.resize((1024, 1024), Image.LANCZOS)).astype(float); m = a.mean((0, 1)); a = a / m * 128 * (m / m.mean()) ** .2  # near neutral: the painted ground supplies the green
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), Image.fromarray((nm * 255).astype(np.uint8))


def scan(name, p, gray, tgt, con=1.0, keep=0.0):
    im = flatten(f'{PH}/{p}_diff.jpg', 1024, gray, con, tgt)
    if keep:  # leave some of the big weathering blotches
        raw = Image.open(f'{PH}/{p}_diff.jpg').convert('L').resize((1024, 1024), Image.LANCZOS).filter(ImageFilter.GaussianBlur(12)); r = np.asarray(raw).astype(float); r = 1 + (r / r.mean() - 1) * keep
        im = Image.fromarray(np.clip(np.asarray(im) * r[..., None], 0, 255).astype(np.uint8))
    save(im, name, 80); save(normal(f'{PH}/{p}_nor.jpg', 512), name + '_n', 82)


def job(k):
    random.seed(11 + k)
    if k < 4: return [broad, fir, willow, aster][k]()
    if k == 4: save(leaf_tile(), 'leafwall', 82)
    if k == 5: c, n = grass(); save(c, 'grass', 78); save(n, 'grass_n', 82)
    if k == 6: scan('dirt', 'gravel_road/gravel_road', .6, 128)
    if k == 7: scan('asphalt', 'asfalt_sivi/asfalt_sivi', .85, 98)
    if k == 8: scan('plaster', 'white_plaster_02/white_plaster_02', .75, 224, .8, .45)
    if k == 9: scan('rooftile', 'clay_roof_tiles_02/clay_roof_tiles_02', .72, 196, .85)
    if k == 10: scan('plinth', 'granular_concrete/granular_concrete', .8, 176, 1.2)


if __name__ == '__main__':
    from multiprocessing import Pool
    with Pool(6) as pool: res = pool.map(job, range(11), chunksize=1)
    atlas = Image.new('RGBA', (1024, 1024))
    for i in range(4): atlas.paste(res[i], ((i % 2) * 512, (i // 2) * 512))
    save(atlas, 'leaves', 86)
    print('total', sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024, 'KB')
