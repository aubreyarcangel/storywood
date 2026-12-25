"""Draws a picture in the shape of each letter, out of the felt of the app's own cut-outs. Needs Pillow and numpy.

    python3 tools/pictures/letters/draw.py        every letter
    python3 tools/pictures/letters/draw.py m p    only these
    python3 tools/pictures/letters/draw.py things umbrella, vase and zebra, for docs/art. Then `npm run pictures`

Most are animals. No animal that we have starts with the short sound of a or u, and v and y had none that fits their shape, so those
four are an apple, an umbrella, a vase and yarn. It writes src/activities/letters/pictures/<letter>.webp. The strokes follow Andika's letters, which is the font a child reads.
"""
import sys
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


SIZE = (W * S, H * S)
GOLD = (240, 180, 45)


def line(*points):
    """A straight path through these points."""
    return np.concatenate([np.linspace(a, b, 80) for a, b in zip(points, points[1:])])


def arc(x, y, across, down, start, end):
    """Part of an oval. Angles are in degrees, with 0 at the right and 90 at the bottom."""
    t = np.radians(np.linspace(start, end, 160))
    return np.stack([x + across * np.cos(t), y + down * np.sin(t)], 1)


def path(*parts):
    return np.concatenate(parts)


def cut(piece, box, keep, high, folder=PIECES):
    """A head without its neck. `keep` lists the ovals to keep, and a number keeps everything above that height."""
    art = Image.open(folder / f'{piece}.webp').convert('RGBA').crop(box)
    mask = Image.new('L', art.size)
    draw = ImageDraw.Draw(mask)
    for part in keep:
        if isinstance(part, (int, float)):
            draw.rectangle([0, 0, art.width, part], fill=255)
        else:
            draw.ellipse(part, fill=255)
    art.putalpha(ImageChops.multiply(art.getchannel('A'), mask.filter(ImageFilter.GaussianBlur(1))))
    return art.resize((round(art.width * high * S / art.height), round(high * S)), Image.LANCZOS)


def recolor(art, color):
    """The same felt in another color. Only the orange parts change, so eyes, cheeks and stitches stay."""
    a = np.asarray(art).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    orange = np.clip((r - b - 70) / 50, 0, 1)[..., None]
    shade = (r / 235)[..., None]
    a[..., :3] = a[..., :3] * (1 - orange) + np.clip(np.array(color, float) * shade, 0, 255) * orange
    return Image.fromarray(a.astype('uint8'), 'RGBA')


def blob(shapes):
    """One mask from ovals (four numbers) and polygons (a list of points)."""
    mask = Image.new('L', SIZE)
    draw = ImageDraw.Draw(mask)
    for shape in shapes:
        if isinstance(shape[0], (int, float)):
            draw.ellipse([v * S for v in shape], fill=255)
        else:
            draw.polygon([(x * S, y * S) for x, y in shape], fill=255)
    return mask.filter(ImageFilter.GaussianBlur(S)).point(lambda v: 255 if v > 127 else 0).filter(ImageFilter.GaussianBlur(1))


def patch(picture, mask, color):
    picture.alpha_composite(sew(mask, felt(color, SIZE)))


def bands(points, wide, gap, thick, inside, offset=0):
    """Stripes across a stroke."""
    mask = Image.new('L', SIZE)
    draw = ImageDraw.Draw(mask)
    for i, ((x, y), (dx, dy)) in enumerate(zip(*evenly(points, gap))):
        if i < offset:
            continue
        ends = [((x - dy * s * wide) * S, (y + dx * s * wide) * S) for s in (-0.6, 0.6)]
        draw.line(ends, fill=255, width=round(thick * S))
    return ImageChops.multiply(mask, inside)


def body(strokes, wide, color, stitch=GOLD, marks=None, mark_color=None):
    """The letter in felt, with stitches down both edges wherever no other stroke crosses. `marks` gives a mask of stripes or spots."""
    masks = [stroke(one, wide) for one in strokes]
    whole = masks[0]
    for one in masks[1:]:
        whole = ImageChops.lighter(whole, one)
    cloth = felt(color, SIZE)
    if marks:
        cloth = Image.composite(felt(mark_color, SIZE), cloth, marks(whole))
    picture = Image.new('RGBA', SIZE)
    picture.alpha_composite(sew(whole, cloth))
    if stitch:
        for i, one in enumerate(strokes):
            seam = Image.new('RGBA', SIZE)
            stitches(seam, one, wide, stitch, skip=(1, 1))
            others = Image.new('L', SIZE)
            for j, mask in enumerate(masks):
                if j != i:
                    others = ImageChops.lighter(others, mask)
            seam.putalpha(ImageChops.multiply(seam.getchannel('A'), ImageChops.invert(others)))
            picture.alpha_composite(seam)
    return picture


def tip(strokes, wide, oval):
    """The part of a stroke's end that is inside an oval, for a tail with a tip of another color."""
    whole = stroke(strokes, wide)
    return ImageChops.multiply(whole, blob([oval]))


def apple():
    ring, stem = arc(200, 330, 138, 148, 0, 360), line((345, 170), (345, 500))
    picture = body([ring, stem], 78, (196, 44, 40))
    art = Image.open(PIECES / 'apple.webp').convert('RGBA')
    place(picture, art.resize((round(art.width * 205 * S / art.height), 205 * S), Image.LANCZOS), 200, 318)
    save(picture, 'a')


def mouse():
    wide = 74
    legs = [
        line((80, 150), (80, 505)),
        path(line((80, 505), (80, 290)), arc(160, 270, 80, 92, 180, 360), line((240, 270), (240, 505))),
        path(line((240, 505), (240, 290)), arc(320, 270, 80, 92, 180, 360), line((400, 270), (400, 505))),
    ]
    picture = body(legs, wide, (140, 138, 142), (98, 74, 70))
    place(picture, cut('mouse', (0, 0, 321, 218), [135, (68, 40, 272, 218)], 165), 118, 150)
    save(picture, 'm')


def pig():
    ring, stem = arc(255, 225, 145, 145, 0, 360), line((110, 85), (110, 555))
    picture = body([stem, ring], 76, (236, 150, 160))
    place(picture, cut('pig', (0, 0, 365, 250), [140, (40, 20, 330, 250)], 178), 258, 222)
    save(picture, 'p')


def iguana():
    green = (96, 150, 62)
    stem = line((240, 235), (240, 510))
    picture = Image.new('RGBA', SIZE)
    patch(picture, blob([[(274, y), (312, y + 20), (274, y + 40)] for y in range(300, 500, 40)]), GOLD)
    picture.alpha_composite(body([stem], 84, green, None, lambda whole: bands(stem, 84, 34, 9, whole, 3), (66, 112, 48)))
    # The flap under an iguana's chin, and the points along its head.
    patch(picture, blob([(158, 270, 236, 352)]), (150, 180, 84))
    patch(picture, blob([[(x, 214), (x + 17, 176 + lower), (x + 34, 214)] for x, lower in ((206, 8), (234, 0), (262, 8), (290, 24))]), GOLD)
    place(picture, recolor(cut('newt', (35, 0, 265, 178), [80, (8, 4, 222, 168)], 140), (120, 180, 78)), 240, 258)
    # The dot is a leaf, which an iguana eats.
    patch(picture, blob([(198, 62, 282, 142)]), (140, 170, 50))
    stitches(picture, line((240, 80), (240, 126)), 0, GOLD, gap=16, sides=(0,))
    save(picture, 'i')


def newt():
    wide = 80
    strokes = [line((105, 160), (105, 505)), path(line((105, 505), (105, 300)), arc(225, 270, 120, 108, 180, 360), line((345, 270), (345, 505)))]
    picture = body(strokes, wide, (226, 138, 40))
    dots = blob([(x - 7, y - 7, x + 7, y + 7) for one in (line((105, 280), (105, 490)), path(arc(225, 270, 120, 108, 250, 360), line((345, 270), (345, 490)))) for x, y in evenly(one, 52)[0]])
    patch(picture, dots, (80, 48, 44))
    place(picture, cut('newt', (35, 0, 265, 178), [80, (8, 4, 222, 168)], 150), 112, 150)
    save(picture, 'n')


def fox():
    wide = 78
    stem = path(arc(300, 178, 100, 100, 290, 180), line((200, 178), (200, 500)))
    bar = line((100, 245), (320, 245))
    picture = body([stem, bar], wide, (208, 76, 34))
    # The hook is its tail.
    patch(picture, tip(stem, wide, (285, 20, 420, 160)), (246, 228, 196))
    place(picture, cut('fox', (30, 0, 311, 235), [160, (0, 60, 281, 234)], 190), 205, 442)
    save(picture, 'f')


def octopus():
    ring = arc(240, 300, 175, 185, 0, 360)
    picture = body([ring], 84, (128, 38, 118))
    patch(picture, blob([(x - 13, y - 13, x + 13, y + 13) for x, y in evenly(arc(240, 300, 175, 185, 0, 344), 58)[0]]), (226, 130, 170))
    place(picture, cut('octopus', (100, 0, 425, 340), [(2, 0, 323, 339)], 232), 240, 300)
    save(picture, 'o')


def horse():
    stem = line((112, 110), (112, 520))
    arch = path(line((112, 520), (112, 380)), arc(225, 352, 113, 100, 180, 360), line((338, 352), (338, 520)))
    picture = Image.new('RGBA', SIZE)
    patch(picture, blob([(48, y, 106, y + 58) for y in range(170, 330, 34)]), (74, 50, 46))
    picture.alpha_composite(body([stem, arch], 76, (150, 82, 40)))
    for x in (112, 338):
        patch(picture, tip(line((x, 400), (x, 520)), 76, (x - 60, 478, x + 60, 640)), (246, 234, 212))
    place(picture, cut('horse', (40, 0, 275, 238), [140, (5, 25, 225, 238)], 190), 132, 128)
    save(picture, 'h')


def dog():
    ring, stem = arc(200, 385, 135, 135, 0, 360), line((338, 80), (338, 520))
    picture = body([stem, ring], 76, (238, 214, 174), (120, 72, 44))
    # The stem is its tail.
    patch(picture, tip(stem, 76, (270, 0, 410, 190)), (150, 88, 48))
    place(picture, cut('dog', (0, 0, 360, 200), [186, (90, 20, 265, 200)], 158), 200, 382)
    save(picture, 'd')


def umbrella():
    """The handle is the letter, and the cover is on top of its right side."""
    handle = path(line((90, 290), (90, 400)), arc(200, 400, 110, 112, 180, 0), line((310, 400), (310, 200)))
    foot = line((310, 200), (310, 515))
    picture = body([handle, foot], 66, (214, 166, 104), (150, 98, 50))
    cover = blob([(150, 60, 470, 370)])
    below = blob([[(100, 215), (480, 215), (480, 600), (100, 600)]] + [(x, 188, x + 64, 252) for x in (150, 214, 278, 342, 406)])
    cover = ImageChops.multiply(cover, ImageChops.invert(below))
    cloth = Image.composite(felt((232, 168, 40), SIZE), felt((62, 118, 160), SIZE), blob([[(310, 60), (214, 260), (278, 260)], [(310, 60), (342, 260), (406, 260)]]))
    picture.alpha_composite(sew(cover, cloth))
    patch(picture, blob([(296, 38, 324, 66)]), (214, 166, 104))
    save(picture, 'u')


def cat():
    wide = 86
    curve = arc(250, 300, 165, 175, 318, 42)
    picture = body([curve], wide, (232, 128, 30))
    patch(picture, tip(curve, wide, (330, 370, 480, 520)), (246, 228, 196))
    place(picture, cut('cat', (70, 0, 348, 250), [160, (5, 50, 275, 250)], 190), 362, 178)
    save(picture, 'c')


def rabbit():
    stem = line((120, 210), (120, 505))
    arm = path(line((120, 505), (120, 350)), arc(250, 340, 130, 118, 180, 290))
    picture = body([stem, arm], 80, (190, 146, 98))
    place(picture, cut('rabbit', (0, 0, 290, 385), [230, (5, 145, 275, 385)], 250), 312, 190)
    save(picture, 'r')


def goat():
    ring = arc(200, 215, 135, 138, 0, 360)
    stem = path(line((338, 85), (338, 420)), arc(225, 420, 113, 105, 0, 140))
    picture = body([stem, ring], 76, (236, 212, 164))
    place(picture, cut('goat', (0, 0, 518, 412), [285, (110, 60, 410, 350), (220, 290, 325, 412)], 200), 200, 208)
    save(picture, 'g')


def lamb():
    stem = path(line((190, 100), (190, 430)), arc(275, 430, 85, 72, 180, 80))
    picture = Image.new('RGBA', SIZE)
    wool = Image.new('L', SIZE)
    draw = ImageDraw.Draw(wool)
    curls = []
    for i, ((x, y), (dx, dy)) in enumerate(zip(*evenly(stem, 30))):
        for side in (-1, 1):
            curls.append((x - dy * side * 24, y + dx * side * 24 + (8 if side > 0 else -8)))
    for x, y in curls:
        draw.ellipse([(x - 27) * S, (y - 27) * S, (x + 27) * S, (y + 27) * S], fill=255)
    patch(picture, ImageChops.lighter(wool, stroke(stem, 60)), (244, 240, 230))
    for x, y in curls:
        spiral = np.array([(x + r * np.cos(r * 0.62), y + r * np.sin(r * 0.62)) for r in np.linspace(2, 17, 50)])
        ImageDraw.Draw(picture).line([(a * S, b * S) for a, b in spiral], fill=(206, 198, 186, 255), width=4 * S, joint='curve')
    place(picture, cut('lamb', (0, 0, 216, 185), [(-10, -30, 205, 181), (140, 50, 216, 150)], 170), 196, 118)
    save(picture, 'l')


def bear():
    ring, stem = arc(262, 385, 135, 135, 0, 360), line((124, 80), (124, 520))
    picture = body([stem, ring], 76, (160, 102, 48))
    place(picture, cut('cub', (15, 0, 300, 208), [120, (18, 20, 272, 208)], 180), 262, 380)
    save(picture, 'b')


def elephant():
    wide = 78
    picture = body([line((80, 295), (400, 295)), arc(240, 295, 160, 175, 0, -312)], wide, (112, 136, 162))
    place(picture, cut('elephant', (0, 0, 573, 292), [(0, 0, 215, 292), (358, 0, 573, 292), (120, 10, 455, 292)], 128), 352, 452)
    save(picture, 'e')


def jellyfish():
    """The arms make the letter. The dot is a bubble."""
    picture = Image.new('RGBA', SIZE)
    pink, plum = (224, 130, 170), (146, 74, 132)
    for shift, color in ((-26, plum), (26, plum), (0, pink)):
        arm = path(line((290 + shift, 220), (290 + shift, 430)), arc(190, 430, 100 + shift, 100 + shift, 0, 125))
        patch(picture, stroke(arm, 30), color)
    bell = ImageChops.multiply(blob([(170, 130, 410, 370)]), ImageChops.invert(blob([[(100, 258), (480, 258), (480, 600), (100, 600)]])))
    bell = ImageChops.lighter(bell, blob([(170 + i * 48, 232, 218 + i * 48, 280) for i in range(5)]))
    patch(picture, bell, (190, 104, 170))
    stitches(picture, arc(290, 250, 104, 104, 200, 340), 0, GOLD, sides=(0,))
    draw = ImageDraw.Draw(picture)
    for x in (250, 330):
        draw.ellipse([(x - 15) * S, 196 * S, (x + 15) * S, 226 * S], fill=(28, 20, 24, 255))
        draw.ellipse([(x - 9) * S, 200 * S, (x - 1) * S, 208 * S], fill=(255, 255, 255, 255))
        away = -26 if x < 290 else 26
        patch(picture, blob([(x + away - 14, 220, x + away + 14, 248)]), (250, 150, 160))
    draw.arc([268 * S, 206 * S, 312 * S, 244 * S], 20, 160, fill=(28, 20, 24, 255), width=4 * S)
    patch(picture, blob([(250, 40, 330, 118)]), (120, 178, 206))
    ImageDraw.Draw(picture).ellipse([268 * S, 56 * S, 286 * S, 72 * S], fill=(236, 246, 250, 255))
    save(picture, 'j')


def worm():
    wide = 74
    zigzag = path(line((60, 130), (150, 480), (240, 220), (330, 480), (420, 130)))
    picture = Image.new('RGBA', SIZE)
    # Rings, each lying a little over the one before.
    for x, y in evenly(zigzag, 25)[0]:
        patch(picture, blob([(x - wide / 2, y - wide / 2, x + wide / 2, y + wide / 2)]), (232, 150, 156))
    place(picture, cut('worm', (0, 0, 165, 158), [(0, -6, 162, 158)], 150), 402, 140)
    save(picture, 'w')


def kangaroo():
    stem, arm, leg = line((112, 170), (112, 520)), line((350, 250), (130, 405)), line((205, 350), (365, 515))
    picture = body([arm, leg, stem], 76, (208, 142, 66))
    place(picture, cut('kangaroo-grown', (20, 0, 330, 305), [190, (22, 90, 288, 304)], 215, ROOT / 'src/wood/pictures'), 138, 140)
    save(picture, 'k')


def vase():
    """Its two sides are the letter, with flowers between them."""
    picture = Image.new('RGBA', SIZE)
    for x, y, high, color in ((200, 205, 380, (232, 168, 40)), (285, 195, 380, (226, 120, 150)), (242, 120, 400, (244, 236, 216))):
        patch(picture, stroke(line((x, y), (240, high)), 12), (92, 130, 60))
        petals = [(x + 27 * np.cos(a) - 21, y + 27 * np.sin(a) - 21, x + 27 * np.cos(a) + 21, y + 27 * np.sin(a) + 21) for a in np.linspace(0, 2 * np.pi, 6)[:-1]]
        patch(picture, blob(petals), color)
        patch(picture, blob([(x - 15, y - 15, x + 15, y + 15)]), (150, 88, 48))
    picture.alpha_composite(body([line((66, 130), (240, 485)), line((414, 130), (240, 485))], 80, (62, 118, 160)))
    save(picture, 'v')


def yarn():
    wide = 74
    short, long = line((80, 90), (245, 385)), line((410, 90), (165, 530))
    picture = Image.new('RGBA', SIZE)
    for one in (short, long):
        cloth = felt((136, 66, 140), SIZE)
        # Twisted, like yarn.
        twist = Image.new('L', SIZE)
        draw = ImageDraw.Draw(twist)
        for (x, y), (dx, dy) in zip(*evenly(one, 17)):
            ends = [((x - dy * s * 45 + dx * s * 16) * S, (y + dx * s * 45 + dy * s * 16) * S) for s in (-1, 1)]
            draw.line(ends, fill=255, width=5 * S)
        cloth = Image.composite(felt((92, 38, 98), SIZE), cloth, twist.filter(ImageFilter.GaussianBlur(3)))
        picture.alpha_composite(sew(stroke(one, wide), cloth))
    art = Image.open(PIECES / 'yarn.webp').convert('RGBA').crop((0, 0, 262, 262))
    mask = Image.new('L', art.size)
    ImageDraw.Draw(mask).ellipse([0, 0, 258, 260], fill=255)
    art.putalpha(ImageChops.multiply(art.getchannel('A'), mask))
    place(picture, art.resize((160 * S, 160 * S), Image.LANCZOS), 165, 500)
    save(picture, 'y')


def face_stripes(art, left, k):
    """Makes the donkey's head a zebra's. `left` is where the head's part of the picture begins, and `k` how much larger it is drawn."""
    marks = Image.new('L', art.size)
    draw = ImageDraw.Draw(marks)
    middle = left + 146
    for y, reach in ((172, 26), (196, 20)):
        draw.line([((middle - reach) * k, y * k), (middle * k, (y + 16) * k), ((middle + reach) * k, y * k)], fill=255, width=round(8 * k), joint='curve')
    for side in (-1, 1):
        for y, near, far in ((176, 82, 104), (196, 92, 112), (290, 88, 106), (310, 78, 96)):
            draw.line([((middle + side * far) * k, (y - 6) * k), ((middle + side * near) * k, (y + 4) * k)], fill=255, width=round(9 * k))
    ink(art, marks)


def ink(art, marks):
    dark = felt((44, 40, 44), art.size).convert('RGBA')
    dark.putalpha(ImageChops.multiply(marks, art.getchannel('A')))
    art.alpha_composite(dark)


def zebra():
    wide = 78
    parts = [line((90, 140), (395, 140)), line((395, 140), (95, 490)), line((95, 490), (410, 490))]

    def stripes(whole):
        # The stripes stop short of the corners, where two directions would cross.
        slant, foot = parts[1][8:-16], parts[2][26:]
        return ImageChops.lighter(bands(parts[0][:-14], wide, 40, 17, whole, 1), ImageChops.lighter(bands(slant, wide, 40, 17, whole, 1), bands(foot, wide, 40, 17, whole)))

    picture = body(parts, wide, (240, 236, 228), None, stripes, (44, 40, 44))
    art = cut('donkey', (60, 0, 370, 360), [172, (22, 120, 272, 359)], 230)
    face_stripes(art, 0, 230 * S / 360)
    place(picture, art, 125, 165)
    save(picture, 'z')


def plain_zebra():
    """The whole donkey, with stripes on its gray felt only."""
    k = 2
    art = Image.open(PIECES / 'donkey.webp').convert('RGBA')
    a = np.asarray(art).astype(float)
    gray = ((a[..., :3].max(2) - a[..., :3].min(2) < 42) & (a[..., 2] >= a[..., 0]) & (a[..., :3].mean(2) > 135)).astype('uint8') * 255
    art = art.resize((art.width * k, art.height * k), Image.LANCZOS)
    gray = Image.fromarray(gray).filter(ImageFilter.MedianFilter(9)).resize(art.size, Image.BILINEAR).point(lambda v: 255 if v > 127 else 0)
    bars = Image.new('L', art.size)
    draw = ImageDraw.Draw(bars)
    for y in range(385, 575, 25):
        for middle, reach in ((128, 62), (300, 72)):
            draw.arc([(middle - reach) * k, (y - 10) * k, (middle + reach) * k, (y + 12) * k], 0, 180, fill=255, width=9 * k)
    ink(art, ImageChops.multiply(bars, gray).filter(ImageFilter.GaussianBlur(1)))
    face_stripes(art, 60, k)
    return art


def plain_umbrella():
    picture = Image.new('RGBA', SIZE)
    handle = path(line((240, 90), (240, 480)), arc(200, 480, 40, 44, 0, 180))
    patch(picture, stroke(handle, 24), (214, 166, 104))
    dome = ImageChops.multiply(blob([(30, 60, 450, 480)]), ImageChops.invert(blob([[(0, 275), (480, 275), (480, 600), (0, 600)]] + [(30 + i * 84, 236, 114 + i * 84, 314) for i in range(5)])))
    cloth = Image.composite(felt((232, 168, 40), SIZE), felt((62, 118, 160), SIZE), blob([[(240, 60), (114, 320), (198, 320)], [(240, 60), (282, 320), (366, 320)]]))
    picture.alpha_composite(sew(dome, cloth))
    stitches(picture, arc(240, 270, 196, 196, 200, 340), 0, GOLD, sides=(0,))
    patch(picture, blob([(224, 34, 256, 72)]), (214, 166, 104))
    return picture


def plain_vase():
    picture = Image.new('RGBA', SIZE)
    for x, y, color in ((150, 130, (232, 168, 40)), (330, 125, (226, 120, 150)), (240, 75, (244, 224, 176))):
        patch(picture, stroke(line((x, y), (240, 330)), 12), (92, 130, 60))
        patch(picture, blob([(x + 30 * np.cos(a) - 24, y + 30 * np.sin(a) - 24, x + 30 * np.cos(a) + 24, y + 30 * np.sin(a) + 24) for a in np.linspace(0, 2 * np.pi, 6)[:-1]]), color)
        patch(picture, blob([(x - 17, y - 17, x + 17, y + 17)]), (150, 88, 48))
    patch(picture, blob([[(170, 250), (310, 250), (290, 330), (190, 330)], (120, 290, 360, 530), [(170, 470), (310, 470), (300, 550), (180, 550)], (160, 238, 320, 276)]), (62, 118, 160))
    stitches(picture, arc(240, 410, 119, 119, 25, 155), 0, GOLD, sides=(0,))
    stitches(picture, line((184, 290), (296, 290)), 0, GOLD, sides=(0,))
    patch(picture, blob([(222 + 34 * np.cos(a), 392 + 34 * np.sin(a), 258 + 34 * np.cos(a), 428 + 34 * np.sin(a)) for a in np.linspace(-0.5 * np.pi, 1.5 * np.pi, 6)[:-1]]), (246, 228, 196))
    return picture


def things():
    """Three cut-outs that the lessons ask about, as a sheet for `npm run pictures`."""
    sheet = Image.new('RGBA', (1536, 1024), 'white')
    for i, one in enumerate((plain_umbrella(), plain_vase(), plain_zebra())):
        one = one.crop(one.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
        k = min(420 / one.width, 760 / one.height)
        one = one.resize((round(one.width * k), round(one.height * k)), Image.LANCZOS)
        sheet.alpha_composite(one, (256 + 512 * i - one.width // 2, 512 - one.height // 2))
    sheet.convert('RGB').save(ROOT / 'docs/art/pieces/letters-1.png')


DRAW = {
    'things': things,
    'a': apple, 'b': bear, 'c': cat, 'd': dog, 'e': elephant, 'f': fox, 'g': goat, 'h': horse, 'i': iguana, 'j': jellyfish, 'k': kangaroo, 'l': lamb,
    'm': mouse, 'n': newt, 'o': octopus, 'p': pig, 'r': rabbit, 's': snake, 't': tiger, 'u': umbrella, 'v': vase, 'w': worm, 'y': yarn, 'z': zebra,
}

if __name__ == '__main__':
    for letter in sys.argv[1:] or DRAW:
        DRAW[letter]()
