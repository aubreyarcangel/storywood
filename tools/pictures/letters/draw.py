"""Draws an animal in the shape of a letter, out of the felt of its own cut-out. Needs Pillow and numpy.

    python3 tools/pictures/letters/draw.py

It writes src/activities/letters/pictures/<letter>.webp. The strokes follow Andika's letters, which is the font a child reads.
"""
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[3]
PIECES = ROOT / 'src/activities/pieces/pictures'
OUT = ROOT / 'src/activities/letters/pictures'
S = 3  # Drawn larger, then made smaller, for smooth edges.
W, H = 480, 600


def bezier(a, b, c, d, n=60):
    t = np.linspace(0, 1, n)[:, None]
    a, b, c, d = map(np.array, (a, b, c, d))
    return (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t**2 * c + t**3 * d


def evenly(points, gap):
    """Points this far apart along the line, each with its direction."""
    steps = np.hypot(*np.diff(points, axis=0).T)
    along = np.concatenate([[0], np.cumsum(steps)])
    at = np.arange(0, along[-1], gap)
    xy = np.stack([np.interp(at, along, points[:, i]) for i in (0, 1)], 1)
    ahead = np.stack([np.interp(at + 2, along, points[:, i]) for i in (0, 1)], 1)
    behind = np.stack([np.interp(at - 2, along, points[:, i]) for i in (0, 1)], 1)
    way = ahead - behind
    return xy, way / np.maximum(np.hypot(*way.T), 1e-6)[:, None]


def stroke(points, wide):
    mask = Image.new('L', (W * S, H * S))
    draw = ImageDraw.Draw(mask)
    for x, y in evenly(points, 1.5)[0]:
        draw.ellipse([(x - wide / 2) * S, (y - wide / 2) * S, (x + wide / 2) * S, (y + wide / 2) * S], fill=255)
    return mask


def felt(color, size):
    """Felt of one color, with the grain of the app's own felt, which repeats without a seam."""
    tile = Image.open(ROOT / 'src/ui/pictures/felt-spruce.webp').convert('L')
    tile = tile.resize((130 * S, 130 * S), Image.LANCZOS)
    grain = np.asarray(tile, float)
    grain = (grain - grain.mean()) / grain.std()
    many = np.tile(grain, (size[1] // grain.shape[0] + 1, size[0] // grain.shape[1] + 1))[: size[1], : size[0]]
    return Image.fromarray(np.clip(np.array(color, float) * (1 + 0.085 * many[..., None]), 0, 255).astype('uint8'))


def sew(mask, cloth):
    """Cloth cut to a shape, rounded at its edge, with a soft shadow under it."""
    # Rounded: darker toward the edge, at the lower right more than the upper left.
    small = mask.resize((W, H), Image.BOX)
    depth = np.asarray(small.filter(ImageFilter.GaussianBlur(9)), float) / 255
    dy, dx = np.gradient(depth)
    light = (0.66 + depth * 0.42) * np.clip(1 + 4.5 * (dx * 0.5 + dy * 0.85), 0.72, 1.25)
    light = np.asarray(Image.fromarray((np.clip(light, 0, 1.3) * 190).astype('uint8')).resize(mask.size, Image.BILINEAR), float) / 190
    out = Image.fromarray(np.clip(np.asarray(cloth, float) * light[..., None], 0, 255).astype('uint8')).convert('RGBA')
    out.putalpha(mask)
    return out


def stitches(onto, points, wide, color, gap=17, long=9, thick=3.4, skip=(0, 0), sides=(-1, 1)):
    draw = ImageDraw.Draw(onto)
    xy, way = evenly(points, gap)
    for (x, y), (dx, dy) in list(zip(xy, way))[skip[0]: len(xy) - skip[1]]:
        for side in sides:
            cx, cy = x - dy * side * (wide / 2 - 7), y + dx * side * (wide / 2 - 7)
            for shade, off in ((tuple(int(c * 0.55) for c in color), 1.3), (color, 0)):
                ends = [((cx + s * dx * long / 2) * S, (cy + s * dy * long / 2 + off) * S) for s in (-1, 1)]
                draw.line(ends, fill=shade, width=int(thick * S))
                for ex, ey in ends:
                    r = thick * S / 2
                    draw.ellipse([ex - r, ey - r, ex + r, ey + r], fill=shade)


def head(piece, box, high, erase=None):
    """The top of a cut-out. `erase` rounds off its neck: an ellipse to keep, inside the box."""
    art = Image.open(PIECES / f'{piece}.webp').convert('RGBA').crop(box)
    if erase:
        keep = Image.new('L', art.size)
        ImageDraw.Draw(keep).ellipse(erase, fill=255)
        ImageDraw.Draw(keep).rectangle([0, 0, art.width, (erase[1] + erase[3]) / 2], fill=255)
        art.putalpha(ImageChops.multiply(art.getchannel('A'), keep.filter(ImageFilter.GaussianBlur(1))))
    return art.resize((round(art.width * high * S / art.height), round(high * S)), Image.LANCZOS)


def place(onto, art, x, y, turn=0):
    if turn:
        art = art.rotate(turn, Image.BICUBIC, expand=True)
    shadow = Image.new('RGBA', art.size, (20, 26, 14, 0))
    shadow.putalpha(art.getchannel('A').filter(ImageFilter.GaussianBlur(9)).point(lambda a: int(a * 0.4)))
    at = (round(x * S - art.width / 2), round(y * S - art.height / 2))
    onto.alpha_composite(shadow, (at[0] + 3, at[1] + 12))
    onto.alpha_composite(art, at)


def save(picture, name):
    picture = picture.resize((W, H), Image.LANCZOS)
    picture = picture.crop(picture.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    OUT.mkdir(parents=True, exist_ok=True)
    picture.save(OUT / f'{name}.webp', quality=90, method=6)
    print(name, picture.size)


def snake():
    wide = 88
    body = np.concatenate([
        bezier((338, 128), (300, 70), (118, 66), (112, 178)),
        bezier((112, 178), (106, 300), (362, 262), (362, 402)),
        bezier((362, 402), (362, 532), (160, 548), (92, 470)),
    ])
    picture = Image.new('RGBA', (W * S, H * S))
    picture.alpha_composite(sew(stroke(body, wide), felt((112, 126, 38), (W * S, H * S))))
    gold = (240, 180, 45)
    stitches(picture, body, wide, gold, skip=(3, 0))
    xy, _ = evenly(body, 62)
    dots = Image.new('L', picture.size)
    for x, y in xy[1:]:
        ImageDraw.Draw(dots).ellipse([(x - 13) * S, (y - 13) * S, (x + 13) * S, (y + 13) * S], fill=255)
    picture.alpha_composite(sew(dots, felt((232, 168, 40), picture.size)))
    place(picture, head('snake', (60, 0, 272, 165), 172, (0, 6, 212, 160)), 352, 122)
    save(picture, 's')


def tiger():
    """The t is the tiger's back, with its tail up at the top and its face where the letter ends.

    The face is never at the top: over a crossbar, that looks like an animal with its arms held out.
    """
    wide = 84
    x, bar_y = 170, 190
    stem = np.concatenate([
        np.linspace((x, 66), (x, 400), 90),
        bezier((x, 400), (x, 510), (240, 536), (330, 500)),
    ])
    bar = np.linspace((66, bar_y), (296, bar_y), 60)
    size = (W * S, H * S)
    dark = Image.new('L', size)
    draw = ImageDraw.Draw(dark)

    def stripe(at, way, side, reach):
        """A curved wedge from one edge toward the middle."""
        (px, py), (dx, dy) = at, way
        nx, ny = -dy * side, dx * side
        for t in np.linspace(0, 1, 40):
            out = wide * (0.52 - reach * t)
            bend, r = 7 * t * t, 8.5 * (1 - t) ** 0.7 + 1
            cx, cy = px + nx * out + dx * bend, py + ny * out + dy * bend
            draw.ellipse([(cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S], fill=255)

    for i, (at, way) in enumerate(zip(*evenly(stem, 21))):
        if at[1] < 122 or abs(at[1] - bar_y) < 62 or at[0] > 250:
            continue
        stripe(at, way, 1 if i % 2 else -1, 0.5)
    for i, bx in enumerate((62, 88, 114, 226, 252, 278)):
        stripe((bx, bar_y), (1, 0), 1 if i % 2 else -1, 0.46)
    # The tail's black tip.
    draw.rectangle([0, 0, W * S, 84 * S], fill=255)
    cloth = Image.composite(felt((52, 44, 42), size), felt((222, 140, 48), size), dark)
    picture = Image.new('RGBA', size)
    picture.alpha_composite(sew(ImageChops.lighter(stroke(stem, wide), stroke(bar, wide)), cloth))
    gold = (250, 205, 95)
    line = evenly(stem, 2)[0]
    for part in (line[line[:, 1] < bar_y - 44], line[line[:, 1] > bar_y + 44]):
        stitches(picture, part, wide, gold)
    for part in ((64, x - 44), (x + 44, 298)):
        stitches(picture, np.linspace((part[0], bar_y), (part[1], bar_y), 40), wide, gold)
    place(picture, head('tiger', (90, 0, 510, 355), 178, (6, 30, 412, 350)), 350, 466)
    save(picture, 't')


snake()
tiger()
