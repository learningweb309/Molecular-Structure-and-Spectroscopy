#!/usr/bin/env python3
"""Re-extract problem figures with manual regions + text redaction (keep caption only)."""
import pymupdf, json
from pathlib import Path

VOL = {1: "/home/user/uploads/MolSpec Pages From 1-54.pdf",
       2: "/home/user/uploads/MolSpec Pages From 55-90.pdf"}
OUT = Path("/home/user/site/figures")
docs = {v: pymupdf.open(p) for v, p in VOL.items()}
caps = json.load(open("/tmp/caps.json"))

def cap_line(page, prefix):
    d = page.get_text("dict")
    best = None
    for b in d["blocks"]:
        if b["type"] != 0: continue
        for line in b["lines"]:
            txt = "".join(s["text"] for s in line["spans"])
            if txt.strip().startswith(prefix) and len(txt) > 8:
                best = pymupdf.Rect(line["bbox"])
    return best

def img_rects(page):
    out = []
    for im in page.get_images(full=True):
        try:
            for r in page.get_image_rects(im[0]):
                if r.width > 30 and r.height > 25: out.append(r)
        except Exception: pass
    return out

def draw_rects(page, y0, y1):
    out = []
    for dr in page.get_drawings():
        r = dr["rect"]
        if r.width > 30 and r.height > 15 and r.y1 > y0 and r.y0 < y1:
            out.append(r)
    return out

def union(rs):
    u = pymupdf.Rect(rs[0])
    for r in rs[1:]: u |= r
    return u

# key: (vol, page, region-or-"auto", keep-caption-prefix)
FIX = {
 "f02-wave":      (1,  3, (58, 232, 545, 410), "Figure 2 A linearly"),
 "f04-excitation":(1,  5, (315, 6, 512, 212), "Figure 4 Excitation"),
 "f162-layouts":  (1,  9, (35, 283, 478, 642), "Figure 1.6.2"),
 "f121-balmer":   (1, 29, (115, 638, 485, 706), None),
 "f123-levels":   (1, 36, (103, 52, 437, 368), "Fig. 1.23"),
 "f124-radial":   (1, 36, (103, 364, 512, 710), "Fig. 1.24"),
 "f10-hcl":       (1, 44, (62, 232, 470, 512), "Figure 10 The rotation"),
 "f11-axes":      (1, 45, (112, 262, 388, 442), "Figure 11 Rotational"),
 "f12-rotators":  (1, 45, (102, 480, 490, 766), "Figure 12 Different"),
 "f13-rigid":     (1, 46, "auto-cap-img", "Figure 13 A rigid"),
 "f14-levels":    (1, 47, (90, 405, 522, 734), "Figure 14 TOP"),
 "f16-spectra":   (1, 51, (44, 470, 532, 715), "Figure 16 Rotational"),
 "f17-nonrigid":  (1, 54, (158, 0, 618, 482), "Figure 17 Schematic"),
 "f31-water":     (2,  2, (74, 510, 512, 682), "Fig. 3.1"),
 "f32-co2":       (2,  3, (72, 118, 532, 280), "Fig 3.2"),
 "f34-levels":    (2, 11, (98, 62, 524, 474), "Fig. 3.4"),
 "fprob1":        (2, 35, (280, 34, 514, 194), "Figure 1"),
}

# auto region: union of images/drawings above caption (window 340pt) + caption
def auto_region(page, keep):
    cl = cap_line(page, keep)
    if cl is None: return None, None
    win = (cl.y0 - 340, cl.y0 + 6)
    rs = [r for r in img_rects(page) if r.y1 > win[0] and r.y1 < cl.y0 + 10 and r.y0 > cl.y0 - 345]
    rs += draw_rects(page, win[0], cl.y0)
    if not rs: return None, cl
    u = union(rs + [cl])
    u.x0 = max(0, u.x0 - 8); u.y0 = max(0, u.y0 - 6)
    u.x1 = min(page.rect.width, u.x1 + 8); u.y1 = min(page.rect.height, cl.y1 + 8)
    return u, cl

def redact_all_except(page, keep):
    """Remove all text on page except caption lines starting with keep."""
    d = page.get_text("dict")
    keep_rects = []
    if keep:
        for b in d["blocks"]:
            if b["type"] != 0: continue
            for line in b["lines"]:
                txt = "".join(s["text"] for s in line["spans"])
                if txt.strip().startswith(keep):
                    keep_rects.append(pymupdf.Rect(line["bbox"]))
    for b in d["blocks"]:
        if b["type"] != 0: continue
        r = pymupdf.Rect(b["bbox"])
        # skip blocks that are (part of) the caption
        if any(pymupdf.Rect(k).intersects(r) and r.y0 >= k.y0 - 4 and r.y1 <= k.y1 + 6 for k in keep_rects):
            continue
        # also skip if block contains only the caption text
        txt = "".join(s["text"] for ln in b["lines"] for s in ln["spans"])
        if keep and txt.strip().startswith(keep):
            continue
        page.add_redact_annot(r)
    page.apply_redactions(images=0, graphics=0)

report = []
for key, (vol, pno, region, keep) in FIX.items():
    doc = docs[vol]
    page = doc[pno - 1]
    if region == "auto-cap-img":
        rect, cl = auto_region(page, keep)
        if rect is None:
            report.append((key, "FAILED auto")); continue
    else:
        rect = pymupdf.Rect(*region)
        cl = cap_line(page, keep) if keep else None
    redact_all_except(page, keep)
    zoom = min(2.4, 1100 / rect.width)
    pix = page.get_pixmap(clip=rect, matrix=pymupdf.Matrix(zoom, zoom))
    data = pix.tobytes("jpeg", jpg_quality=82)
    (OUT / f"{key}.jpg").write_bytes(data)
    report.append((key, f"{pix.width}x{pix.height} {len(data)//1024}KB"))

for r in report: print(r[0], "->", r[1])
print("done", len(report), "/", len(FIX))
