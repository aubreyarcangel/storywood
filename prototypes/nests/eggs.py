"""Throwaway: dyes the app's own felt egg to hint at each creature. python3 eggs.py <egg.webp> <out folder>"""
import sys, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC, OUT = sys.argv[1:3]
os.makedirs(OUT, exist_ok=True)
base = Image.open(SRC).convert('RGBA'); W, H = base.size
a = np.asarray(base).astype(float); alpha = a[..., 3]; rgb = a[..., :3]
sat = rgb.max(2) - rgb.min(2); lum = rgb @ [.3, .59, .11]
def blur(x, r):
    n = int(r * 3); k = np.exp(-(np.arange(-n, n + 1) / r) ** 2 / 2); k /= k.sum()
    for axis in (0, 1): x = np.apply_along_axis(lambda v: np.convolve(np.pad(v, n, 'edge'), k, 'valid'), axis, x)
    return x
# The plain egg: where the dots are, take the shading around them and the grain of the felt beside them.
dots = np.asarray(Image.fromarray(((lum < 165) & (alpha > 200)).astype('uint8') * 255).filter(ImageFilter.MaxFilter(17))) > 0
yy, xx = np.mgrid[0:H, 0:W]
rim = ((xx - W / 2) / (W / 2)) ** 2 + ((yy - H * .53) / (H * .5)) ** 2 > .86
dots &= ~rim
keep = (~dots & (alpha > 200)).astype(float)
smooth = blur(lum * keep, 16) / np.maximum(blur(keep, 16), 1e-3)
grain = np.where(keep > 0, lum - smooth, 0)
rng = np.random.default_rng(3)
noise = blur(rng.normal(size=(H, W)), .9); noise *= 5 / noise.std()
felt = np.where(dots, smooth + noise, lum) / 225
felt = np.clip(felt, .35, 1.12)

S = 3
def layer(draw):
    m = Image.new('L', (W * S, H * S)); draw(ImageDraw.Draw(m)); return m
hexed = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
P = lambda pts: [(x * W * S, y * H * S) for x, y in pts]
CREAM, GOLD, PLUM, BROWN, BLACK, PINK, ORANGE = '#f3e4c6', '#eeb02f', '#6f2b47', '#5b3524', '#2f2c30', '#efa0ac', '#e8862a'

def poly(*shapes):
    return lambda d: [d.polygon(P(s), fill=255) for s in shapes]
def dot(*spots):  # x, y, radius across, radius down
    return lambda d: [d.ellipse(P([(x - r, y - (q or r * W / H)), (x + r, y + (q or r * W / H))]), fill=255) for x, y, r, q in [(*s, None)[:4] for s in spots]]
def wave(y, high, times, kind='sin', top=False, thick=None, bend=0):
    """A band edge across the egg; below it, above it, or a stripe of a thickness."""
    def at(x):
        t = x * times
        k = {'sin': math.sin(2 * math.pi * t), 'zig': 4 * abs(t % 1 - .5) - 1, 'cup': 1 - 2 * abs(math.sin(math.pi * t)), 'flat': 0}[kind]
        return y + high * k + bend * (1 - (2 * x - 1) ** 2)
    xs = [i / 200 for i in range(201)]
    line = [(x, at(x)) for x in xs]
    if thick: return poly(line + [(x, y0 + thick) for x, y0 in reversed(line)])
    return poly(line + ([(1, 0), (0, 0)] if top else [(1, 1), (0, 1)]))
def heart_v(*at, s=.07):  # the little stitched V that every creature wears
    def d(dr):
        for x, y in at: dr.line(P([(x - s, y - s * .55), (x, y + s * .45), (x + s, y - s * .55)]), fill=255, width=int(.055 * W * S), joint='curve')
    return d
def spiral(x, y, r, turns, thick):
    def d(dr):
        pts = [(x + r * t * math.cos(turns * 2 * math.pi * t), y + r * t * W / H * math.sin(turns * 2 * math.pi * t)) for t in [i / 300 for i in range(20, 301)]]
        dr.line(P(pts), fill=255, width=int(thick * W * S), joint='curve')
    return d
def rows(ys, times, thick=.018, high=.035):
    return lambda d: [wave(y, high, times + (.5 if i % 2 else 0), 'cup', thick=thick)(d) for i, y in enumerate(ys)]
def drops(*at, r=.075, h=.075):
    return lambda d: [(d.ellipse(P([(x - r, y - r * W / H), (x + r, y + r * W / H)]), fill=255), d.polygon(P([(x - r * .93, y - r * .28), (x, y - h - r * .4), (x + r * .93, y - r * .28)]), fill=255)) for x, y in at]
def many(*fs): return lambda d: [f(d) for f in fs]
tri = lambda y, n, w, h: poly(*[[((i + .5) / n - w, y), ((i + .5) / n + w, y), ((i + .5) / n, y + h)] for i in range(n)])

def egg(name, shell, *marks):
    colour = np.ones((H, W, 3)) * hexed(shell); shade = np.ones((H, W))
    for c, draw in marks:
        m = np.asarray(layer(draw).resize((W, H), Image.LANCZOS)).astype(float) / 255
        near = blur(m, 3.2)
        shade *= 1 - .30 * np.clip(near, 0, 1) * (1 - m) # the piece's shadow on the felt below
        edge = np.clip(m - blur(m, 2.2), 0, 1); shade *= 1 + .16 * edge * m
        colour = colour * (1 - m[..., None]) + hexed(c) * m[..., None]
    out = np.clip(colour * felt[..., None] * shade[..., None], 0, 255)
    img = Image.fromarray(np.dstack([out, alpha]).astype('uint8'), 'RGBA')
    # Gold thread just inside the edge, as on every creature.
    big = Image.new('RGBA', (W * 2, H * 2)); d = ImageDraw.Draw(big)
    solid = np.asarray(Image.fromarray(alpha.astype('uint8')).resize((W * 2, H * 2)))
    cy = H * 1.06; edge = []
    for k in range(720):
        t = k * math.pi / 360; r = 0
        while 0 <= W + r * math.cos(t) < 2 * W and 0 <= cy + r * math.sin(t) < 2 * H and solid[int(cy + r * math.sin(t)), int(W + r * math.cos(t))] > 128: r += 3
        edge.append((W + (r - 30) * math.cos(t), cy + (r - 30) * math.sin(t)))
    thread = CREAM if shell in (GOLD, '#f0b93a', '#f6d25e') else GOLD
    for k in range(0, 720, 15): d.line([edge[(k + j) % 720] for j in range(9)], fill=(*hexed(thread).astype(int), 235), width=7, joint='curve')
    big = big.resize((W, H), Image.LANCZOS); big.putalpha(Image.fromarray(np.minimum(np.asarray(big)[..., 3], alpha).astype('uint8')))
    img.alpha_composite(big); img.save(f'{OUT}/egg-{name}.webp', quality=88)

V3 = heart_v((.38, .62), (.62, .62), (.5, .75))
egg('cat', '#e08232', (BROWN, poly([(.44, .05), (.56, .05), (.5, .3)], [(.24, .12), (.34, .08), (.36, .29)], [(.76, .12), (.66, .08), (.64, .29)])), (CREAM, dot((.5, .82, .3, .24))))
egg('pig', '#eda0ab', ('#f7c3c8', dot((.5, .55, .27, .15))), (PLUM, dot((.4, .55, .055, .055), (.6, .55, .055, .055))))
egg('sheep', CREAM, ('#d9c09a', rows([.2, .36, .52, .68], 4)), (PLUM, wave(.84, .02, 3)))
egg('snake', '#6f8c35', (GOLD, dot((.3, .27, .08), (.62, .2, .08), (.5, .43, .08), (.78, .45, .08), (.22, .56, .08), (.62, .64, .08), (.36, .76, .08), (.76, .8, .07))))
egg('mole', '#85807f', ('#c9bcae', dot((.5, .74, .29, .23))), (PINK, dot((.5, .3, .1, .065))))
egg('owl', CREAM, ('#7a4a2e', wave(.36, .05, 1, 'cup', top=True)), (GOLD, V3))
egg('duck', '#f0b93a', (ORANGE, wave(.72, .035, 3)))
egg('chick', '#f6d25e', (CREAM, dot((.5, .66, .32, .24))), (ORANGE, poly([(.42, .3), (.58, .3), (.5, .39)])))
egg('moth', PLUM, (GOLD, drops((.3, .34), (.7, .34), (.5, .58), (.26, .74), (.74, .74), r=.08, h=.1)))
egg('hedgehog', '#ead2ab', (BROWN, many(wave(.42, .001, 1, 'flat', top=True), tri(.415, 6, .083, .11))))
egg('kingfisher', '#3b86b8', (ORANGE, wave(.55, .03, 1, bend=0)), (CREAM, dot((.25, .27, .05), (.5, .2, .05), (.75, .27, .05), (.37, .38, .05), (.63, .38, .05))))
egg('mule', '#cdb9a6', (BROWN, poly([(.4, 0), (.6, 0), (.57, .5), (.5, .58), (.43, .5)])), (CREAM, wave(.8, .0, 1, 'flat', bend=-.05)))
egg('frog', '#7ea032', (CREAM, dot((.5, .74, .26, .28))), ('#56741f', dot((.27, .27, .09), (.73, .27, .09))))
egg('elephant', '#8aa1ba', (PINK, dot((.2, .48, .16, .2), (.8, .48, .16, .2))))
egg('puffin', BLACK, (CREAM, dot((.5, .72, .34, .33))), (ORANGE, poly([(.36, .33), (.64, .33), (.5, .56)])), (GOLD, poly([(.36, .33), (.64, .33), (.6, .39), (.4, .39)])))
egg('camel', '#e6c288', ('#b07a3c', many(poly([(.5 + .33 * math.cos(t / 40 * math.pi), .56 - .2 * math.sin(t / 40 * math.pi)) for t in range(41)]), wave(.8, .02, 4))))
egg('skunk', BLACK, (CREAM, poly([(.36, 0), (.64, 0), (.66, .5), (.74, 1), (.26, 1), (.34, .5)])))
egg('squirrel', '#cc6a34', (CREAM, spiral(.5, .54, .33, 2.2, .075)))
egg('whale', '#5fa0c8', (CREAM, wave(.56, 0, 1, 'flat', bend=.05)), ('#c9b083', poly(*[[(x - .013, .67), (x + .013, .67), (x + .013, .9), (x - .013, .9)] for x in (.26, .42, .58, .74)])))
egg('wallaby', '#c9a283', (CREAM, poly([(.24, .6), (.76, .6), *[(.5 + .26 * math.cos(t / 20 * math.pi), .6 + .24 * math.sin(t / 20 * math.pi)) for t in range(21)]])), (BROWN, wave(.60, 0, 1, 'flat', thick=.001)))
egg('ducklings', '#f6d25e', (GOLD, poly([(.5, 0), (1, 0), (1, 1), (.5, 1)])), (ORANGE, dot((.29, .56, .1), (.71, .56, .1))))
egg('foxes', '#dd5e2a', (CREAM, wave(.6, .06, 2, 'zig')))
egg('hippo', '#8a6478', (PINK, wave(.52, 0, 1, 'flat', bend=-.08)), (PLUM, dot((.36, .6, .05, .035), (.64, .6, .05, .035))))
egg('bee', '#f0b93a', (BROWN, many(wave(.2, 0, 1, 'flat', thick=.12, bend=.04), wave(.45, 0, 1, 'flat', thick=.12, bend=.04), wave(.7, 0, 1, 'flat', thick=.12, bend=.04))))
egg('seal', '#9aa0a8', ('#6f757f', dot((.3, .3, .07), (.55, .22, .05), (.72, .38, .08), (.42, .47, .05), (.24, .6, .06), (.63, .62, .06), (.45, .78, .07), (.76, .76, .05))))
egg('snail', CREAM, (PLUM, spiral(.5, .52, .36, 2.4, .085)))
egg('goat', '#eadbbd', ('#b98d57', dot((.24, .3, .2, .13), (.78, .55, .2, .15), (.32, .82, .18, .1))))
egg('crow', '#343a4c', ('#6d84b5', rows([.3, .46, .62, .78], 3, .016)))
egg('starling', '#1f4d4c', (CREAM, dot(*[(x + (.09 if r % 2 else 0), .16 + r * .13, .032) for r in range(6) for x in (.2, .38, .56, .74)])))
egg('red-panda', '#c0562a', (CREAM, many(wave(.24, 0, 1, 'flat', thick=.1, bend=.04), wave(.48, 0, 1, 'flat', thick=.1, bend=.04))), (BROWN, wave(.76, 0, 1, 'flat', bend=.04)))
