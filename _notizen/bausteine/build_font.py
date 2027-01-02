"""KSV Halle: eigene kantige Display-Schrift fuer die KSV-Seite.

Gebaut aus Rechtecken und Diagonalen (keine fremde Vorlage). Grossbuchstaben und Ziffern,
Kleinbuchstaben zeigen auf dieselben Formen (die Seite schreibt Ueberschriften in Grossbuchstaben).
Ausfuehren: py -3 build_font.py  ->  ../assets/KSVHalle-Regular.ttf
"""
import math
import os

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

H = 700      # Versalhoehe
W = 125      # Strichstaerke
M = 350      # Mitte
SB = 60      # Seitenabstand links und rechts
D = 500      # Standardbreite


def ccw(poly):
    area = 0.0
    for i in range(len(poly)):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % len(poly)]
        area += x1 * y2 - x2 * y1
    return poly if area >= 0 else list(reversed(poly))


def rect(x0, y0, x1, y1):
    return ccw([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def diag(p, q, t=W):
    dx, dy = q[0] - p[0], q[1] - p[1]
    length = math.hypot(dx, dy)
    nx, ny = -dy / length * t / 2, dx / length * t / 2
    return ccw([
        (p[0] + nx, p[1] + ny), (q[0] + nx, q[1] + ny),
        (q[0] - nx, q[1] - ny), (p[0] - nx, p[1] - ny),
    ])


def top(w, bar=None):
    return rect(0, H - W, bar if bar else w, H)


def bottom(w, bar=None):
    return rect(0, 0, bar if bar else w, W)


def mid(w, bar=None):
    return rect(0, M - W / 2, bar if bar else w, M + W / 2)


def left(full=True):
    return rect(0, 0 if full else M, W, H if full or True else M)


def leftlow():
    return rect(0, 0, W, M + W / 2)


def leftup():
    return rect(0, M - W / 2, W, H)


def right(w, full=True):
    return rect(w - W, 0 if full else M - W / 2, w, H)


def rightup(w):
    return rect(w - W, M - W / 2, w, H)


def rightlow(w):
    return rect(w - W, 0, w, M + W / 2)


def stem(x):
    return rect(x - W / 2, 0, x + W / 2, H)


def glyphs_table():
    g = {}

    def add(ch, width, polys):
        g[ch] = (width, polys)

    # Buchstaben
    w = D
    add('A', w, [diag((0, 0), (w / 2, H)), diag((w, 0), (w / 2, H)), rect(w * 0.24, 230, w * 0.76, 230 + W * 0.85)])
    add('B', w, [rect(0, 0, W, H), top(w, w * 0.88), mid(w, w * 0.88), bottom(w, w * 0.88), rightup(w), rightlow(w)])
    add('C', w, [rect(0, 0, W, H), top(w), bottom(w)])
    add('D', w, [rect(0, 0, W, H), top(w, w * 0.8), bottom(w, w * 0.8), rect(w - W, W, w, H - W)])
    add('E', w, [rect(0, 0, W, H), top(w), mid(w, w * 0.86), bottom(w)])
    add('F', w, [rect(0, 0, W, H), top(w), mid(w, w * 0.86)])
    add('G', w, [rect(0, 0, W, H), top(w), bottom(w), rightlow(w), rect(w * 0.5, M - W / 2, w, M + W / 2)])
    add('H', w, [rect(0, 0, W, H), right(w), mid(w)])
    add('I', 240, [stem(120), top(240), bottom(240)])
    add('J', 400, [rect(400 - W, W, 400, H), bottom(400), rect(0, H - W, W * 1.5, H)])
    add('K', w, [rect(0, 0, W, H), diag((W * 0.6, M), (w, H)), diag((W * 0.6, M), (w, 0))])
    add('L', w, [rect(0, 0, W, H), bottom(w)])
    add('M', 640, [rect(0, 0, W, H), right(640), diag((W / 2, H), (320, 150)), diag((640 - W / 2, H), (320, 150))])
    add('N', w, [rect(0, 0, W, H), right(w), diag((W / 2, H), (w - W / 2, 0))])
    add('O', w, [rect(0, 0, W, H), right(w), top(w), bottom(w)])
    add('P', w, [rect(0, 0, W, H), top(w), mid(w), rightup(w)])
    add('Q', 560, [rect(0, 0, W, H), right(560), top(560), bottom(560), diag((320, 230), (560, -10))])
    add('R', w, [rect(0, 0, W, H), top(w), mid(w), rightup(w), diag((w * 0.45, M), (w, 0))])
    add('S', w, [top(w), mid(w), bottom(w), leftup(), rightlow(w)])
    add('T', w, [top(w), stem(w / 2)])
    add('U', w, [rect(0, 0, W, H), right(w), bottom(w)])
    add('V', w, [diag((0, H), (w / 2, 0)), diag((w, H), (w / 2, 0))])
    add('W', 760, [diag((0, H), (190, 0)), diag((190, 0), (380, 520)), diag((380, 520), (570, 0)), diag((570, 0), (760, H))])
    add('X', w, [diag((0, H), (w, 0)), diag((0, 0), (w, H))])
    add('Y', w, [diag((0, H), (w / 2, M)), diag((w, H), (w / 2, M)), rect(w / 2 - W / 2, 0, w / 2 + W / 2, M + W / 2)])
    add('Z', w, [top(w), bottom(w), diag((w - W / 2, H - W / 2), (W / 2, W / 2))])

    # Ziffern
    add('0', w, [rect(0, 0, W, H), right(w), top(w), bottom(w), diag((W, 150), (w - W, H - 150), t=W * 0.7)])
    add('1', 300, [stem(190), diag((190, H - 40), (40, H - 210), t=W * 0.9)])
    add('2', w, [top(w), rightup(w), mid(w), leftlow(), bottom(w)])
    add('3', w, [top(w), mid(w), bottom(w), right(w)])
    add('4', w, [leftup(), mid(w), right(w)])
    add('5', w, [top(w), mid(w), bottom(w), leftup(), rightlow(w)])
    add('6', w, [rect(0, 0, W, H), top(w), mid(w), bottom(w), rightlow(w)])
    add('7', w, [top(w), diag((w - W / 2, H - W / 2), (w * 0.4, 0))])
    add('8', w, [rect(0, 0, W, H), right(w), top(w), mid(w), bottom(w)])
    add('9', w, [rect(0, M - W / 2, W, H), right(w), top(w), mid(w), bottom(w)])

    # Zeichen
    add('.', 200, [rect(0, 0, W, W)])
    add(':', 200, [rect(0, 0, W, W), rect(0, 300, W, 300 + W)])
    add('-', 300, [rect(0, M - W / 2, 300, M + W / 2)])
    add('!', 200, [rect(100 - W / 2, 250, 100 + W / 2, H), rect(100 - W / 2, 0, 100 + W / 2, W)])
    add('/', 400, [diag((0, 0), (400, H), t=W * 0.9)])
    add(' ', 240, [])
    add(',', 200, [rect(0, -150, W, 20)])

    # Umlaute: die Grundbuchstaben plus zwei Punkte oben. ß: vorerst als B-Form (ohne fremde Vorlage).
    def dots(w):
        return [rect(w / 2 - 150, 770, w / 2 - 70, 850), rect(w / 2 + 70, 770, w / 2 + 150, 850)]
    for base, umlaut in (('A', 'Ä'), ('O', 'Ö'), ('U', 'Ü')):
        bw, bpolys = g[base]
        add(umlaut, bw, bpolys + dots(bw))
    add('ß', D, g['B'][1])
    return g


def build(outdir):
    table = glyphs_table()
    order = ['.notdef']
    cmap = {}
    glyph_polys = {}

    def gname(ch):
        return 'g_%04X' % ord(ch)

    # Hauptglyphen
    for ch, (width, polys) in table.items():
        name = gname(ch)
        order.append(name)
        glyph_polys[name] = (width, polys)
        cmap[ord(ch)] = name
    # Kleinbuchstaben zeigen auf die Grossform
    for ch in 'abcdefghijklmnopqrstuvwxyz':
        cmap[ord(ch)] = gname(ch.upper())
    for ch, up in (('ä', 'Ä'), ('ö', 'Ö'), ('ü', 'Ü')):
        cmap[ord(ch)] = gname(up)
    # Notdef: leeres Kaestchen
    glyph_polys['.notdef'] = (500, [rect(40, 0, 460, 700), rect(80, 40, 420, 660)])

    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)

    glyf = {}
    metrics = {}
    for name in order:
        width, polys = glyph_polys[name]
        pen = TTGlyphPen(None)
        for poly in polys:
            pts = [(round(x), round(y)) for x, y in poly]
            pen.moveTo(pts[0])
            for p in pts[1:]:
                pen.lineTo(p)
            pen.closePath()
        glyf[name] = pen.glyph()
        metrics[name] = (int(width + 2 * SB), SB)

    fb.setupGlyf(glyf)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=800, descent=-200)
    fb.setupNameTable({'familyName': 'KSV Halle', 'styleName': 'Regular'})
    fb.setupOS2(sTypoAscender=800, sTypoDescender=-200, sTypoLineGap=0,
                usWinAscent=820, usWinDescent=220, sxHeight=500, sCapHeight=H,
                achVendID='KSV ')
    fb.setupPost()
    fb.setupMaxp = getattr(fb, 'setupMaxp', None)
    if fb.setupMaxp:
        fb.setupMaxp()
    path = os.path.join(outdir, 'KSVHalle-Regular.ttf')
    fb.save(path)
    return path


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    out = os.path.normpath(os.path.join(here, '..', 'assets'))
    os.makedirs(out, exist_ok=True)
    print(build(out))
