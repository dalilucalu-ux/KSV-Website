"""KSV Sans: saubere Überschriften-Schrift der KSV, abgeleitet von Outfit (SIL OFL 1.1, daher frei nutzbar).
Eigen: alle Punkte (i, j, Umlaute, Satzzeichen) sind große runde Perlen wie auf der Website, das e hat einen schrägen Strich.
Aufruf: python build_ksv_sans.py outfit-wght.woff2 ZIELORDNER   (braucht fonttools und brotli)"""
import math, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.boundsPen import BoundsPen
quelle, ziel = sys.argv[1:3]
DICKE, PERLE, NEIGUNG = 540, 1.34, 13
f = TTFont(quelle); f = instantiateVariableFont(f, {"wght": DICKE}); f.flavor = None
gs, cmap, glyf = f.getGlyphSet(), f.getBestCmap(), f["glyf"]

def konturen(name):
    p = DecomposingRecordingPen(gs); gs[name].draw(p); teile, jetzt = [], []
    for op, a in p.value:
        jetzt.append((op, a))
        if op in ("closePath", "endPath"): teile.append(jetzt); jetzt = []
    return teile
def kasten(k):
    b = BoundsPen(None); [getattr(b, op)(*a) for op, a in k]; return b.bounds
def kreis(stift, x, y, r, n=8):
    # TrueType dreht im Uhrzeigersinn
    k = r / math.cos(math.pi / n); pkt = lambda w, q: (round(x + q * math.cos(w)), round(y + q * math.sin(w)))
    stift.moveTo(pkt(0, r))
    for i in range(n): stift.qCurveTo(pkt(-(2 * i + 1) * math.pi / n, k), pkt(-(2 * i + 2) * math.pi / n, r))
    stift.closePath()

PUNKTE = "ijäöüÄÖÜ.:!?;"
neu = {}
for z in PUNKTE:
    name = cmap[ord(z)]; stift = TTGlyphPen(None); alle = konturen(name); n = 0
    for k in alle:
        x0, y0, x1, y1 = kasten(k); b, h = x1 - x0, y1 - y0
        if b < 190 and abs(b - h) < 12:
            r = max(b, h) / 2 * PERLE; cy = (y0 + y1) / 2
            if y0 < 20: cy = r - 10                       # steht auf der Grundlinie
            elif z in "ij": cy += 14
            cx = (x0 + x1) / 2
            if z in "äöüÄÖÜ":                              # Umlautpunkte auseinanderrücken
                mitte = f["hmtx"][name][0] / 2; cx += 12 if cx > mitte else -12; cy += 10
            kreis(stift, cx, cy, r); n += 1
        else: [getattr(stift, op)(*a) for op, a in k]
    print(z, "Perlen:", n); neu[name] = stift.glyph()
# e drehen: Außenform ist rund, nur Strich und Öffnung kippen
e = cmap[ord("e")]; b = BoundsPen(gs); gs[e].draw(b); cx, cy = (b.bounds[0] + b.bounds[2]) / 2, (b.bounds[1] + b.bounds[3]) / 2; w = math.radians(NEIGUNG)
dreh = lambda p: (round(cx + (p[0] - cx) * math.cos(w) - (p[1] - cy) * math.sin(w)), round(cy + (p[0] - cx) * math.sin(w) + (p[1] - cy) * math.cos(w)))
stift = TTGlyphPen(None)
for k in konturen(e):
    for op, a in k: getattr(stift, op)(*[dreh(p) if p is not None else None for p in a])
neu[e] = stift.glyph()
for name, g in neu.items(): glyf[name] = g; g.recalcBounds(glyf); f["hmtx"][name] = (f["hmtx"][name][0], g.xMin)
for t in ("gvar", "fvar", "STAT", "avar", "HVAR", "MVAR"):
    if t in f: del f[t]
for r in f["name"].names[:]:
    if r.nameID in (1, 16): r.string = "KSV Sans"
    elif r.nameID in (2, 17): r.string = "Regular"
    elif r.nameID == 4: r.string = "KSV Sans"
    elif r.nameID == 6: r.string = "KSVSans-Regular"
    elif r.nameID == 3: r.string = "KSVSans-Regular-2027"
    elif r.nameID >= 21 and r.nameID < 26: f["name"].names.remove(r)
f["OS/2"].usWeightClass = 400
f.save(f"{ziel}/KSVSans-Regular.ttf"); f.flavor = "woff2"; f.save(f"{ziel}/KSVSans-Regular.woff2")
