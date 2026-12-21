#!/usr/bin/env python3
"""Extract book figures as JPEGs into site/figures/ for embedding."""
import pymupdf, json, re, os
from pathlib import Path

VOL = {1: "/home/user/uploads/MolSpec Pages From 1-54.pdf",
       2: "/home/user/uploads/MolSpec Pages From 55-90.pdf"}
OUT = Path("/home/user/site/figures"); OUT.mkdir(exist_ok=True)
caps = json.load(open("/tmp/caps.json"))

# key, vol, page, caption-label, search-fallback
FIGS = [
 ("f01-setup",      1,  2, "Figure 1",      "Figure 1"),
 ("f02-wave",       1,  3, "Figure 2",      "Figure 2"),
 ("f03-spectrum",   1,  4, "Figure 3",      "Figure 3"),
 ("f04-excitation", 1,  5, "Figure 4",      "Figure 4"),
 ("f05-levels",     1,  7, "Figure 5",      "Figure 5"),
 ("f162-layouts",   1,  9, "Figure 1.6.2",  "Figure 1.6.2"),
 ("f07-fwhm",       1, 10, "Figure 7",      "Figure 7"),
 ("f08-processes",  1, 12, "Figure 8",      "Figure 8"),
 ("f09-ruby",       1, 15, "Figure 9",      "Figure 9"),
 ("f119-box",       1, 23, "Fig. 1.19",     "Fig. 1.19"),
 ("f120-eigen",     1, 26, "Fig. 1.20",     "Fig. 1.20"),
 ("f121-balmer",    1, 30, None,            "Figure 1.21"),
 ("f123-levels",    1, 36, "Fig. 1.23",     "Fig. 1.23"),
 ("f124-radial",    1, 36, "Fig. 1.24",     "Fig. 1.24"),
 ("f11-jablonski",  1, 39, "Figure  1.1",   "Figure  1.1"),
 ("f10-hcl",        1, 44, "Figure 10",     "Figure 10"),
 ("f11-axes",       1, 45, "Figure 11",     "Figure 11"),
 ("f12-rotators",   1, 45, "Figure 12",     "Figure 12"),
 ("f13-rigid",      1, 46, "Figure 13",     "Figure 13"),
 ("f14-levels",     1, 47, "Figure 14",     "Figure 14"),
 ("f15-co",         1, 50, "Figure 15",     "Figure 15"),
 ("f16-spectra",    1, 51, "Figure 16",     "Figure 16"),
 ("f17-nonrigid",   1, 54, "Figure 17",     "Figure 17"),
 ("f31-water",      2,  2, "Fig. 3.1",      "Fig. 3.1"),
 ("f32-co2",        2,  3, "Fig 3.2",       "Fig 3.2"),
 ("f34-levels",     2, 11, "Fig. 3.4",      "Fig. 3.4"),
 ("f35-potential",  2, 11, "Fig. 3.5",      "Fig. 3.5"),
 ("f36-hcl",        2, 13, "Fig.3.6",       "Fig.3.6"),
 ("f37-hotbands",   2, 15, "Fig. 3.7",      "Fig. 3.7"),
 ("f316-rovib",     2, 30, "Fig. 3.16",     "Fig. 3.16"),
 ("f317-spectra",   2, 33, "Fig. 3.17",     "Fig. 3.17"),
 ("fprob1",         2, 35, "Figure 1",      "Figure 1"),
]

docs = {v: pymupdf.open(p) for v, p in VOL.items()}

def caption_line(page, label):
    """Return bbox of the caption line (line starting with label) or None."""
    d = page.get_text("dict")
    best = None
    for b in d["blocks"]:
        if b["type"] != 0: continue
        for line in b["lines"]:
            txt = "".join(s["text"] for s in line["spans"])
            if re.match(r'\s*' + re.escape(label) + r'[\s.:]', txt) and len(txt) > 10:
                best = pymupdf.Rect(line["bbox"])  # keep last (captions often repeat refs)
    return best

def caption_y(page, vol, pno, label):
    if label:
        bb = caption_line(page, label)
        if bb: return bb, "line"
        hits = page.search_for(label)
        if hits:
            # prefer a hit whose line starts with the label
            for h in hits:
                words = [w for w in page.get_text("words") if abs(w[1] - h.y0) < 5]
                words.sort(key=lambda w: w[0])
                if words and words[0][4].rstrip('.:') in (label, label.rstrip('.')):
                    return pymupdf.Rect(h.x0, min(w[1] for w in words), h.x1 + 200, max(w[3] for w in words)), "wordline"
            h = hits[0]
            return pymupdf.Rect(h.x0, h.y0 - 4, h.x1 + 200, h.y1 + 4), "hit"
    return None, None

def page_images(page):
    rects = []
    for im in page.get_images(full=True):
        try:
            for r in page.get_image_rects(im[0]):
                if r.width > 30 and r.height > 25:
                    rects.append(r)
        except Exception:
            pass
    return rects

def page_drawings(page):
    out = []
    for dr in page.get_drawings():
        r = dr["rect"]
        if r.width > 35 and r.height > 18 and r.width < 560 and r.height < 700:
            out.append(r)
    return out

def union(rects):
    u = pymupdf.Rect(rects[0])
    for r in rects[1:]:
        u |= r
    return u

def cluster(rects, cap_y, above=True, span=470, xm=(25, 570)):
    sel = []
    for r in rects:
        if not (r.x1 > xm[0] and r.x0 < xm[1]):
            continue
        if above:
            if r.y1 <= cap_y + 12 and r.y1 >= cap_y - span and r.y0 > -60:
                sel.append(r)
        else:
            if r.y0 >= cap_y - 12 and r.y0 <= cap_y + span:
                sel.append(r)
    return sel

report = []
for key, vol, pno, label, fb in FIGS:
    doc = docs[vol]
    page = doc[pno - 1]
    ph = page.rect.height
    bb, how = caption_y(page, vol, pno, label or fb)
    imgs = page_images(page)
    draws = page_drawings(page)
    mode = None
    region = None
    if bb is not None:
        cap_y = bb.y0 if how == "line" else (bb.y0 + bb.y1) / 2
        # special: caption ABOVE figure?
        for prefer_above in (True, False):
            cl = cluster(imgs, cap_y, above=prefer_above)
            if cl:
                region = union(cl); mode = f"img-{'above' if prefer_above else 'below'}"; break
        if region is None:
            for prefer_above in (True, False):
                cl = cluster(draws, cap_y, above=prefer_above, span=430)
                if len(cl) >= 2 or (cl and cl[0].height > 60):
                    region = union(cl); mode = f"vec-{'above' if prefer_above else 'below'}"; break
    if region is None:
        # fallback: biggest drawing cluster / all images
        if imgs:
            region = union(imgs); mode = "all-imgs"
        elif draws:
            region = union(sorted(draws, key=lambda r: -r.width * r.height)[:6]); mode = "top-draws"
    if region is None:
        report.append((key, "FAILED", None)); continue
    # clip & pad
    clip = pymupdf.Rect(max(0, region.x0 - 8), max(0, region.y0 - 8),
                        min(page.rect.width, region.x1 + 8), min(ph, region.y1 + 8))
    if clip.width < 40 or clip.height < 30:
        report.append((key, "TINY", str(clip))); continue
    zoom = min(2.4, 1100 / clip.width)
    pix = page.get_pixmap(clip=clip, matrix=pymupdf.Matrix(zoom, zoom))
    data = pix.tobytes("jpeg", jpg_quality=82)
    (OUT / f"{key}.jpg").write_bytes(data)
    report.append((key, mode or "?", f"{pix.width}x{pix.height} {len(data)//1024}KB cap={how}"))

for r in report:
    print(f"{r[0]:<16} {str(r[1]):<14} {r[2]}")
print("extracted:", sum(1 for r in report if r[1] not in ("FAILED", "TINY")), "/", len(FIGS))
