#!/usr/bin/env python3
"""Assemble the Molecular Spectroscopy site using the exact shell/CSS/JS
of the original Transition-Elements site, with new content parts."""
import re
from pathlib import Path

ROOT = Path(__file__).parent
ORIG = ROOT / "original-site.html"
if not ORIG.exists():
    ORIG = Path("/home/user/transition-site/original-site.html")
PARTS = ROOT / "parts"

orig = ORIG.read_text(encoding="utf-8")

# ---- head: styles -------------------------------------------------------
styles = re.findall(r"<style>(.*?)</style>", orig, re.S)
head_styles = "\n".join(f"<style>{s}</style>" for s in styles)

extra_style = (ROOT / "extra-style.html").read_text(encoding="utf-8")

# ---- shell segments -----------------------------------------------------
toolbar = orig[orig.find('<div class="toolbar"'): orig.find('<div class="layout">')]
scripts = orig[orig.find("</main></div>") + len("</main></div>"):]
# keep everything after </main></div> up to </body></html>
scripts = scripts[: scripts.find("</body>") + len("</body></html>")]
# Preserve navigation icons when the mobile contents menu mirrors the desktop rail.
scripts = scripts.replace("copy.textContent=a.textContent.replace(/\\s+/g,' ').trim();", "copy.innerHTML=a.innerHTML;")
scripts = scripts.replace("copy.href=a.getAttribute('href');copy.innerHTML=a.innerHTML;", "copy.href=href;copy.className=a.className;copy.target=a.target;copy.rel=a.rel;copy.innerHTML=a.innerHTML;")
scripts = scripts.replace("side.querySelectorAll('a[href^=\"#\"]')", "side.querySelectorAll('a')")
scripts = scripts.replace("const target=document.querySelector(a.getAttribute('href'));if(!target)return;", "const href=a.getAttribute('href'),target=href&&href.startsWith('#')?document.querySelector(href):null;if(href&&href.startsWith('#')&&!target)return;")
scripts = scripts.replace("copy.href=a.getAttribute('href');copy.className=a.className;", "copy.href=href;copy.className=a.className;copy.target=a.target;copy.rel=a.rel;")
scripts = scripts.replace("copy.addEventListener('click',e=>{e.preventDefault();menu.hidden=true;btn.setAttribute('aria-expanded','false');target.scrollIntoView({behavior:'instant',block:'start'})});", "copy.addEventListener('click',e=>{menu.hidden=true;btn.setAttribute('aria-expanded','false');if(target){e.preventDefault();target.scrollIntoView({behavior:'instant',block:'start'})}});")

header = orig[orig.find("<body dir=\"rtl\">") + len("<body dir=\"rtl\">"): orig.find("</header>") + len("</header>")]

# ---- header adaptations (same design, new course identity) --------------
repl = [
    ("العناصر الانتقالية · كيمياء عناصر d و f",
     "البنية الجزيئية والطيّفية · Molecular Structure &amp; Spectroscopy"),
    ("TRANSITION ELEMENTS · d- AND f-BLOCK CHEMISTRY",
     "MOLECULAR STRUCTURE AND SPECTROSCOPY"),
    ("TRANSITION ELEMENTS · COURSE GUIDE",
     "MOLECULAR SPECTROSCOPY · COURSE GUIDE"),
    ("<h1>العناصر الانتقالية</h1>", "<h1>البنية الجزيئية والطيّفية</h1>"),
    ('<div class="hero-ar">Transition Elements</div>',
     '<div class="hero-ar">Molecular Structure and Spectroscopy</div>'),
    ("مذكرة تفاعلية تفصيلية في كيمياء العناصر الانتقالية، تشمل عناصر <bdi class=\"chem\" dir=\"ltr\">d</bdi> و<bdi class=\"chem\" dir=\"ltr\">f</bdi> والخواص والتطبيقات وأسئلة المقرر مع الشرح.",
     "مذكرة تفاعلية تفصيلية في البنية الجزيئية والطيّفية: الخلفية الكمية، طيّفات الامتصاص والانبعاث والدوران، مع الشرح والترجمة تحت كل فقرة إنجليزية وحلول مفصّلة لكل المسائل والأمثلة."),
    ('<span class="badge">كيمياء · الفرقة الثالثة</span>',
     '<span class="badge">كيمياء · 2024-2025</span>'),
    ('<span class="badge" dir="rtl"><bdi class="chem badge-term" dir="ltr">d-block</bdi><span class="badge-joiner">و</span><bdi class="chem badge-term" dir="ltr">f-block</bdi></span>',
     '<span class="badge">أمثلة ومسائل محلولة</span>'),
    ('>d</text>', '>M</text>'),
    ("d-ORBITAL SPLITTING", "ROTATIONAL TRANSITIONS"),
    ("d · f · TRANSITION CHEMISTRY", "MOLECULES · SPECTROSCOPY"),
]
for a, b in repl:
    header = header.replace(a, b)

# ---- nav ----------------------------------------------------------------
nav_links = [
    ('#guide', 'خريطة المذكرة', ''),
    ('#intro', '01 ·', 'مدخل التطيّف والطاقة'),
    ('#units', '', 'وحدات الطاقة وأنواع طاقة الجزيء'),
    ('#linewidth', '02 ·', 'عرض الخطوط الطيفية'),
    ('#emission', '03 ·', 'الانبعاث والليزر'),
    ('#quantum', '04 ·', 'الخلفية الكمية'),
    ('#systems', '05 ·', 'أنظمة كمّية بسيطة'),
    ('#hydrogen', '06 ·', 'ذرة الهيدروجين والطيّف الذري'),
    ('#ch1-problems', '07 ·', 'مسائل الفصل الأول'),
    ('#radiative', '08 ·', 'العمليات الإشعاعية وشدّة الخطوط'),
    ('#rotational', '09 ·', 'الطيفية الدورانية (ميكروويف)'),
    ('#rot-wf', '', 'دوال الموجة الدورانية والانتقالات'),
    ('#rot-apps', '10 ·', 'تطبيقات ومسائل دورانية'),
    ('#ch2-problems', '', 'مسائل الفصل الثاني'),
    ('#vib', '11 ·', 'الاهتزاز والأنماط الطبيعية'),
    ('#anharmonic', '12 ·', 'الذبذب غير التوافقي والأشرطة'),
    ('#isotope', '13 ·', 'تأثير النظائر في الاهتزاز'),
    ('#ir', '14 ·', 'الطيّفية تحت الحمراء'),
    ('#rovib', '15 ·', 'الطيفية الاهتزازية-الدورانية'),
    ('#ch3-problems', '16 ·', 'مسائل الفصل الثالث'),
    ('#final-exam', '17 ·', 'الفاينل — محلول'),
    ('#mcq-bank', '18 ·', 'بنك أسئلة MCQ'),
    ('#midterms', '19 ·', 'امتحانات منتصف الفصل'),
    ('questions-borates.html', '', 'أسئلة البورات'),
    ('#source-files', '', 'ملفات المصدر الأصلية'),
]
chapter_tags = {
    '#guide': 'دليل',
    '#intro': 'فصل 1', '#units': 'فصل 1', '#linewidth': 'فصل 1',
    '#emission': 'فصل 1', '#quantum': 'فصل 1', '#systems': 'فصل 1',
    '#hydrogen': 'فصل 1', '#ch1-problems': 'فصل 1', '#radiative': 'فصل 1',
    '#rotational': 'فصل 2', '#rot-wf': 'فصل 2',
    '#rot-apps': 'فصل 2', '#ch2-problems': 'فصل 2',
    '#vib': 'فصل 3', '#anharmonic': 'فصل 3', '#isotope': 'فصل 3',
    '#ir': 'فصل 3', '#rovib': 'فصل 3', '#ch3-problems': 'فصل 3',
    '#final-exam': 'الامتحانات', '#mcq-bank': 'الامتحانات', '#midterms': 'الامتحانات',
    'questions-borates.html': 'أسئلة الكتاب',
    '#source-files': 'المراجع',
}
nav_items = []
for href, num, label in nav_links:
    tag = f'<span class="nav-chapter">{chapter_tags[href]}</span>'
    copy = '<span class="nav-copy">'
    if num:
        copy += f'<span class="nav-num">{num}</span>'
    if href == '#source-files':
        copy += '<span class="nav-file-icon" aria-hidden="true" title="ملفات PDF الأصلية"><svg viewBox="0 0 24 24" focusable="false"><path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M8.5 12h7M8.5 15h7M8.5 18h4"/></svg></span>'
    elif href == 'questions-borates.html':
        copy += '<span class="nav-file-icon question-file-icon" aria-hidden="true" title="صفحة أسئلة البورات"><svg viewBox="0 0 24 24" focusable="false"><path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4"/><path d="M10 11a2 2 0 1 1 3.4 1.4c-.8.7-1.4 1-1.4 2"/><path d="M12 17.5v.1"/></svg></span>'
    copy += f'<span class="nav-label">{label}</span>{tag}</span>'
    if href not in ('#guide', '#source-files', 'questions-borates.html'):
        nav_items.append(f'<a class="has-nav-jump" href="{href}">{copy}<span class="nav-jump-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M12 5v14m0 0 6-6m-6 6-6-6"/></svg></span></a>')
    elif href in ('#source-files', 'questions-borates.html'):
        title = 'انتقل إلى ملفات المصدر الأصلية' if href == '#source-files' else 'افتح صفحة أسئلة البورات داخل الموقع'
        nav_items.append(f'<a class="has-nav-source" href="{href}" title="{title}">{copy}</a>')
    else:
        nav_items.append(f'<a href="{href}">{copy}</a>')

nav = (
    '<nav aria-label="محتويات المذكرة" class="side"><h3>محتويات المذكرة</h3>'
    '<div aria-hidden="true" class="progress"><i id="progress"></i></div>'
    + "".join(nav_items)
    + '<div class="side-footer">مذكرة طيّفية · عربي / <bdi class="chem" dir="ltr">English</bdi><br/>الصيغ والمعادلات باتجاهها الصحيح.</div>'
    "</nav>"
)

# ---- content parts ------------------------------------------------------
part_files = sorted(p for p in PARTS.glob("*.html"))
content = "\n".join(p.read_text(encoding="utf-8") for p in part_files)

html = f"""<!DOCTYPE html>
<html dir="rtl" lang="ar"><head><meta charset="utf-8"/><meta content="width=device-width,initial-scale=1" name="viewport"/><title>البنية الجزيئية والطيّفية · Molecular Structure and Spectroscopy</title>
<meta content="مذكرة تعليمية تشرح البنية الجزيئية والطيّفية بالعربية، مع ترجمة كل فقرة إنجليزية وشروحات ومسائل وأمثلة محلولة." name="description"/>
<meta content="website" property="og:type"/>
<meta content="البنية الجزيئية والطيّفية · Molecular Structure and Spectroscopy" property="og:title"/>
<meta content="مذكرة تعليمية تشرح البنية الجزيئية والطيّفية بالعربية، مع ترجمة كل فقرة إنجليزية وشروحات ومسائل وأمثلة محلولة." property="og:description"/>
<meta content="summary" name="twitter:card"/>
<meta content="البنية الجزيئية والطيّفية · Molecular Structure and Spectroscopy" property="twitter:title"/>
{head_styles}
{extra_style}</head>
<body dir="rtl">{header}{toolbar}<div class="layout">{nav}<main class="content">
{content}
</main></div>{scripts}"""

# ---- adapt search index selectors to the new note's structure ------------
html = html.replace(
    "document.querySelectorAll('#bank > .q, #exam-source-full .q, .chapter .lesson')",
    "document.querySelectorAll('.chapter .q, .chapter .lesson, .learning-map')",
)
html = html.replace(
    "let m=t.match(/سؤال\\s*(\\d+)/)",
    "let m=t.match(/مسألة\\s*(\\d+)/)||t.match(/سؤال\\s*(\\d+)/)",
)

import base64, re as _re
def _fig_uri(_m):
    _p = ROOT / "figures" / _m.group(1)
    return 'src="data:image/jpeg;base64,' + base64.b64encode(_p.read_bytes()).decode() + chr(34)
html = _re.sub(r'src="figures/([^"]+\.jpg)"', _fig_uri, html)
# Isolate unmarked Latin/Greek symbols, equations, units and numbers in Arabic text across the whole site.
bidi_helper = (ROOT / "bidi-helper.js").read_text(encoding="utf-8")
html = html.replace("</body>", "<script>" + bidi_helper + "</script></body>")

out = ROOT / "index.html"
out.write_text(html, encoding="utf-8")
print(f"built {out} ({len(html):,} chars) from {len(part_files)} parts")
for p in part_files:
    print("  -", p.name)
