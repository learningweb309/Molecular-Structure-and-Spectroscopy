#!/usr/bin/env python3
"""Figure cleanup v6: complete captions + higher resolution, text-safe raster cleanup.

NO PDF mutation — embedded images can never be destroyed.
Per key:
  gfx   = known good graphic region (FIXED) or caption-anchored cluster (auto)
  caps  = ALL caption lines (fragment match + multi-line expansion)
  clip  = gfx U caption U nearby short labels + pad
  render raw zoom<=3.5 / width<=1800 / quality=90
  white-out leaked text:
    keep: caption | short text with >50% raster overlap |
          short labels tightly inside graphic members |
          attribution lines in the gap (figure bottom .. caption top)
    white: everything else (body text, headers, page numbers)
"""
import pymupdf, re
from pathlib import Path
from PIL import Image, ImageDraw
from io import BytesIO

VOL = {1: "/home/user/uploads/MolSpec Pages From 1-54.pdf",
       2: "/home/user/uploads/MolSpec Pages From 55-90.pdf"}
OUT = Path("/home/user/site/figures")
docs = {v: pymupdf.open(p) for v, p in VOL.items()}

def norm(s):
    return re.sub(r"\s+", " ", s).strip().lower()

SPEC = {
 "f01-setup":      (1,  2, None, [("c", "basic setup for spectroscopic")]),
 "f02-wave":       (1,  3, (278, 228, 520, 410), [("c", "linearly polarized")]),
 "f03-spectrum":   (1,  4, None, [("c", "electromagnetic spectrum and the types")]),
 "f04-excitation": (1,  5, (280, 60, 530, 216), [("c", "excitation and relaxation")]),
 "f05-levels":     (1,  7, (300, 75, 545, 390), [("c", "arrangement of energy levels")]),
 "f07-fwhm":       (1, 10, None, [("c", "simple spectrum showing the broadening")]),
 "f08-processes":  (1, 12, None, [("c", "different optical processes")]),
 "f09-ruby":       (1, 15, None, [("c", "schematic of the basic setup of ruby laser")]),
 "f10-hcl":        (1, 44, (62, 232, 540, 538), [("c", "rotation of a diatomic molecule, hcl")]),
 "f11-axes":       (1, 45, (64, 262, 388, 442), [("c", "rotational axes for non-linear")]),
 "f11-jablonski":  (1, 39, None, [("c", "jablonski diagram illustrating")]),
 "f12-rotators":   (1, 45, (102, 480, 490, 766), [("c", "different type of rotators")]),
 "f121-balmer":    (1, 29, (115, 705, 485, 768), []),
 "f123-levels":    (1, 36, (103, 52, 437, 368), [("c", "energy levels for hydrogen atom")]),
 "f124-radial":    (1, 36, (103, 364, 512, 716), [("c", "radial distr")]),
 "f13-rigid":      (1, 46, None, [("c", "rigid rotator, consisting of two masses")]),
 "f14-levels":     (1, 47, (64, 405, 522, 746), [("c", "first few rotational energy level")]),
 "f162-layouts":   (1,  9, (90, 325, 570, 638), [("c", "simplified overview of optical layout")]),
 "f17-nonrigid":   (1, 54, (248, 78, 530, 405), [("c", "schematic representation of the energy")]),
 "f31-water":      (2,  2, (74, 510, 512, 682), [("p", "fig. 3.1")]),
 "f316-rovib":     (2, 30, None, [("c", "rotational energy levels for two vibrational states")]),
 "f317-spectra":   (2, 33, None, [("c", "cartoon depiction of an ideal rovibrational")]),
 "f32-co2":        (2,  3, (72, 118, 532, 280), [("p", "fig. 3.2"), ("p", "fig 3.2")]),
 "f34-levels":     (2, 11, (98, 62, 524, 492), [("c", "allowed vibrational energy levels and some transition")]),
 "f36-hcl":        (2, 13, None, [("c", "infrared spectrum of gaseous")]),
 "f37-hotbands":   (2, 15, None, [("c", "example of hot bands in a vibrational line")]),
}

def all_lines(page):
    out = []
    for b in page.get_text("dict")["blocks"]:
        if b["type"] != 0:
            continue
        for ln in b["lines"]:
            txt = "".join(s["text"] for s in ln["spans"])
            out.append({"rect": pymupdf.Rect(ln["bbox"]), "txt": txt, "block": id(b)})
    return out

def find_caption(lines, matchers):
    """Match captions as visual rows because PDFs often split words into blocks."""
    if not matchers:
        return []
    ordered = sorted(lines, key=lambda L: (L["rect"].y0, L["rect"].x0))
    rows = []
    for L in ordered:
        r = L["rect"]
        row = next((g for g in rows if abs(g[0]["rect"].y0 - r.y0) <= 1.8), None)
        if row is None:
            rows.append([L])
        else:
            row.append(L)
    matches = []
    for row in rows:
        row = sorted(row, key=lambda L: L["rect"].x0)
        # Captions can share a baseline with a body column; start at the Figure/Fig token.
        for i, L in enumerate(row):
            if not norm(L["txt"]).startswith(("figure", "fig")):
                continue
            tail = row[i:]
            text = norm(" ".join(M["txt"] for M in tail))
            for mode, frag in matchers:
                nf = norm(frag)
                if (mode == "c" and nf in text) or (mode == "p" and text.startswith(nf)):
                    matches.append((row, i)); break
    if not matches:
        return []
    first_row, start_i = min(matches, key=lambda item: min(L["rect"].y0 for L in item[0]))
    first_row = sorted(first_row, key=lambda L: L["rect"].x0)
    start_token = next(i for i, L in enumerate(first_row)
                       if norm(L["txt"]).startswith(("figure", "fig")))
    x0 = first_row[start_token]["rect"].x0
    y0 = min(L["rect"].y0 for L in first_row)
    selected = [L for L in first_row[start_token:]
                if x0 - 20 <= L["rect"].x0 <= x0 + 250]
    prev_y1 = max(L["rect"].y1 for L in selected)
    # Caption continuation rows align with the caption's column; keep up to six
    # visual rows while rejecting adjacent-column body text that starts to its left.
    continuation_rows = []
    for row in rows:
        row = sorted(row, key=lambda L: L["rect"].x0)
        ry = min(L["rect"].y0 for L in row)
        filtered = [L for L in row if x0 - 20 <= L["rect"].x0 <= x0 + 250]
        if ry > y0 + 1.8 and filtered:
            continuation_rows.append((ry, filtered))
    for ry, row in sorted(continuation_rows):
        if len({round(L["rect"].y0, 1) for L in selected}) >= 6:
            break
        gap = ry - prev_y1
        if gap > 10:
            break
        if gap >= -2:
            selected.extend(row)
            prev_y1 = max(L["rect"].y1 for L in row)
    return selected

def img_rects(page):
    out = []
    for im in page.get_images(full=True):
        try:
            for r in page.get_image_rects(im[0]):
                if r.width > 30 and r.height > 25:
                    out.append(r)
        except Exception:
            pass
    return out

def draw_rects(page):
    out = []
    for dr in page.get_drawings():
        r = dr["rect"]
        if r.width > 25 and r.height > 12 and r.width < 570 and r.height < 720:
            out.append(r)
    return out

def union(rs):
    u = pymupdf.Rect(rs[0])
    for r in rs[1:]:
        u |= r
    return u

def auto_gfx(cap_u, imgs, draws):
    cap_y = cap_u.y0
    def cluster(rects, above, span):
        sel = []
        for r in rects:
            if not (r.x1 > 25 and r.x0 < 570):
                continue
            if above and r.y1 <= cap_y + 12 and r.y1 >= cap_y - span and r.y0 > -60:
                sel.append(r)
            if not above and r.y0 >= cap_y - 12 and r.y0 <= cap_y + span:
                sel.append(r)
        return sel
    parts, members = [], []
    for src, span in ((imgs, 470), (draws, 430)):
        cl = cluster(src, True, span)
        if cl:
            parts.append(union(cl)); members += cl; break
    for src, span in ((imgs, 470), (draws, 430)):
        cl = cluster(src, False, span)
        if cl:
            u = union(cl)
            if u.y0 - cap_u.y1 < 60:
                parts.append(u); members += cl
            break
    if not parts:
        if imgs:
            parts.append(union(imgs)); members = list(imgs)
        elif draws:
            top = sorted(draws, key=lambda r: -r.width * r.height)[:6]
            parts.append(union(top)); members = top
    return (union(parts), members) if parts else (None, [])

def overlap_frac(a, b):
    inter = pymupdf.Rect(a) & pymupdf.Rect(b)
    if inter.is_empty or inter.width <= 0 or inter.height <= 0:
        return 0.0
    return (inter.width * inter.height) / max(1.0, a.width * a.height)

# ---------- pass 1: compute (read-only) ----------
plan = []
for key, (vol, pno, fixed, matchers) in SPEC.items():
    page = docs[vol][pno - 1]
    ph = page.rect.height
    lines = all_lines(page)
    imgs = img_rects(page)
    draws = draw_rects(page)
    gfx = pymupdf.Rect(*fixed) if fixed else None
    cap_lines = find_caption(lines, matchers)
    if not cap_lines and matchers and fixed is None:
        plan.append((key, vol, pno, None, None, None, "SKIP no caption")); continue
    if not cap_lines and matchers and fixed is not None:
        cap_lines = [L for L in lines
                     if norm(L["txt"]).startswith(("figure", "fig"))
                     and L["rect"].x1 > fixed[0] - 4 and L["rect"].x0 < fixed[2] + 4
                     and L["rect"].y1 > fixed[1] - 4 and L["rect"].y0 < fixed[3] + 4]
    cap_u = union([L["rect"] for L in cap_lines]) if cap_lines else None
    foot_members = None
    if gfx is None:
        if cap_u is None:
            plan.append((key, vol, pno, None, None, None, "SKIP no caption auto")); continue
        gfx, foot_members = auto_gfx(cap_u, imgs, draws)
        if gfx is None:
            plan.append((key, vol, pno, None, None, None, "NO GFX")); continue
    else:
        fm = [r for r in imgs if r.intersects(gfx)]
        fm += [r for r in draws if overlap_frac(r, gfx) > 0.4]
        foot_members = fm
    region = pymupdf.Rect(gfx)
    if cap_u:
        region |= cap_u
    gexp = pymupdf.Rect(gfx.x0 - 24, gfx.y0 - 24, gfx.x1 + 24, gfx.y1 + 24)
    for L in lines:
        r = L["rect"]
        if (len(L["txt"].strip()) < 44 and r.intersects(gexp)
                and r.x0 >= gfx.x0 - 12 and r.x1 <= gfx.x1 + 12
                and r.y1 >= 47 and r.y0 <= ph - 45
                and not (cap_u and r.intersects(cap_u))):
            region |= r
    region.x0 = max(0, region.x0 - 6); region.y0 = max(0, region.y0 - 4)
    region.x1 = min(page.rect.width, region.x1 + 6)
    region.y1 = min(ph, region.y1 + 6)
    plan.append((key, vol, pno, region, cap_lines, foot_members, None))

# ---------- pass 2: render + white-out ----------
report = []
for key, vol, pno, region, cap_lines, foot_members, err in plan:
    if err:
        report.append((key, err, "")); continue
    page = docs[vol][pno - 1]
    ph = page.rect.height
    lines = all_lines(page)
    imgs = img_rects(page)

    zoom = min(3.5, 1800 / region.width)
    pix = page.get_pixmap(clip=region, matrix=pymupdf.Matrix(zoom, zoom))
    im = Image.open(BytesIO(pix.tobytes("png"))).convert("RGB")
    drw = ImageDraw.Draw(im)

    cap_u = union([L["rect"] for L in cap_lines]) if cap_lines else None
    foot = union(foot_members) if foot_members else None
    if foot:
        foot = pymupdf.Rect(foot.x0 - 4, foot.y0 - 4, foot.x1 + 4, foot.y1 + 4)
    # gfx re-derive for label rule: foot if present else region core
    gfx_for_label = foot if foot else region
    gexp = pymupdf.Rect(gfx_for_label.x0 - 24, gfx_for_label.y0 - 24,
                        gfx_for_label.x1 + 24, gfx_for_label.y1 + 24)

    whited = 0
    for L in lines:
        r = L["rect"]
        if not (r.x1 > region.x0 and r.x0 < region.x1 and r.y1 > region.y0 and r.y0 < region.y1):
            continue
        if cap_u and r.intersects(cap_u):
            continue                                   # caption -> keep
        raster_overlap = max((overlap_frac(r, imr) for imr in imgs), default=0.0)
        # Figure 14's plotted equations are PDF text over blank space, not pixels;
        # they are part of the body text adjacent to the raster diagram, so remove them.
        force_white = (key == "f14-levels" and (
            360 <= (r.y0 + r.y1) / 2 <= 400 or
            440 <= (r.y0 + r.y1) / 2 <= 480))
        short_line = len(L["txt"].strip()) < 44
        if raster_overlap > 0.50 and short_line and not force_white:
            continue                                   # genuine raster-overlaid figure label
        in_band = (r.y1 < 47 or r.y0 > ph - 45)
        if not in_band and not force_white:
            # A short vector label is retained only when it lies tightly within
            # the actual graphic-member bounds (not the generous crop expansion).
            label_box = pymupdf.Rect(gfx_for_label.x0 - 6, gfx_for_label.y0 - 6,
                                     gfx_for_label.x1 + 6, gfx_for_label.y1 + 6)
            if (short_line and r.x0 >= label_box.x0 and r.x1 <= label_box.x1
                    and r.y0 >= label_box.y0 and r.y1 <= label_box.y1):
                continue                               # figure label -> keep
            if (foot and cap_u and cap_u.y0 > foot.y1
                    and r.y0 >= foot.y1 - 4 and r.y1 <= cap_u.y0 + 2
                    and r.x0 >= label_box.x0 and r.x1 <= label_box.x1):
                continue                               # attribution gap -> keep
        cr = pymupdf.Rect(max(r.x0 - 2, region.x0), max(r.y0 - 2, region.y0),
                          min(r.x1 + 2, region.x1), min(r.y1 + 2, region.y1))
        if cr.width < 2 or cr.height < 2:
            continue
        x0 = int((cr.x0 - region.x0) * zoom); y0 = int((cr.y0 - region.y0) * zoom)
        x1 = int((cr.x1 - region.x0) * zoom) + 1; y1 = int((cr.y1 - region.y0) * zoom) + 1
        x0 = max(0, x0); y0 = max(0, y0)
        x1 = min(im.width, x1); y1 = min(im.height, y1)
        if x1 > x0 and y1 > y0:
            drw.rectangle([x0, y0, x1, y1], fill=(255, 255, 255))
            whited += 1

    buf = BytesIO(); im.save(buf, "JPEG", quality=90, optimize=True)
    (OUT / f"{key}.jpg").write_bytes(buf.getvalue())
    cap_txt = " | ".join(L["txt"].strip()[:38] for L in (cap_lines or []))
    report.append((key, f"{im.width}x{im.height} {len(buf.getvalue())//1024}KB",
                   f"cap={len(cap_lines)} white={whited} :: {cap_txt}"))

for r in report:
    print(f"{r[0]:<16} {r[1]:<18} {r[2]}")
ok = sum(1 for r in report if not r[1].startswith(("SKIP", "NO ")))
print("done", ok, "/", len(SPEC))
