import { SYMBOL_CATS, type Sym } from "@/data/symbols";

/* ---------------------------------------------------------------- *
 *  أدوات عامة
 * ---------------------------------------------------------------- */
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const KEYBR = /\[(?:Printed key|Printed table|Key|Marked|Answer|المفتاح|مفتاح|جدول)[^\]]*\]/gi;

const norm = (s: string) => s.replace(/\s+/g, " ").trim();

/* ---------------------------------------------------------------- *
 *  خريطة الرموز (للتعرف على الرموز داخل المسائل)
 * ---------------------------------------------------------------- */
interface TokEntry {
  tok: string;
  sym: Sym;
  glyph: boolean; // رمز غير لاتيني بسيط => يُبحث عنه في كل النص
  re: RegExp;
}

const TOKS: TokEntry[] = [];
const TOK_SEEN = new Set<string>();
const MATH_OK = new Set(["Δ", "∂", "∫", "Σ", "∝", "π", "∇²"]);
for (const cat of SYMBOL_CATS) {
  for (const it of cat.items) {
    if (cat.id === "math" && !MATH_OK.has(it.s)) continue;
    for (const t of it.tok ?? []) {
      if (TOK_SEEN.has(t)) continue;
      TOK_SEEN.add(t);
      const escd = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const isLatin = /^[A-Za-z]/.test(t);
      TOKS.push({
        tok: t,
        sym: it,
        glyph: !isLatin,
        re: new RegExp(`(?<![A-Za-z0-9_₀-₉'′″\\u0300-\\u036f])${escd}(?![A-Za-z0-9_₀-₉'′″\\u0300-\\u036f])`),
      });
    }
  }
}

/** البحث عن الرموز المستخدمة في المسألة */
function findSymbols(mathText: string, fullText: string): Sym[] {
  const found: { sym: Sym; pos: number }[] = [];
  const seen = new Set<Sym>();
  for (const t of TOKS) {
    if (seen.has(t.sym)) continue;
    const hay = t.glyph ? fullText : mathText;
    const m = t.re.exec(hay);
    if (m) {
      seen.add(t.sym);
      found.push({ sym: t.sym, pos: m.index + (t.glyph ? 0 : 100000) });
    }
  }
  found.sort((a, b) => a.pos - b.pos);
  return found.slice(0, 10).map((f) => f.sym);
}

/* ---------------------------------------------------------------- *
 *  استخراج المعطيات
 * ---------------------------------------------------------------- */
interface Given {
  sym: string;
  ar: string;
  en: string;
  value: string;
}

const KW: [RegExp, string, string, string][] = [
  [/reduced mass/gi, "μ", "الكتلة المختزلة", "Reduced mass"],
  [/force constant/gi, "k", "ثابت القوة", "Force constant"],
  [/bond length|internuclear (?:distance|separation)|bond distance|equilibrium (?:distance|bond)/gi, "r", "طول الرابطة", "Bond length"],
  [/moment of inertia/gi, "I", "عزم القصور", "Moment of inertia"],
  [/rotational constant/gi, "B", "ثابت الدوران", "Rotational constant"],
  [/dipole moment/gi, "μ", "عزم ثنائي القطب", "Dipole moment"],
  [/wave ?number/gi, "ν̃", "العدد الموجي", "Wavenumber"],
  [/wavelength|wave length/gi, "λ", "الطول الموجي", "Wavelength"],
  [/frequency/gi, "ν", "التردد", "Frequency"],
  [/life ?time/gi, "τ", "عمر الحالة", "Lifetime"],
  [/temperature/gi, "T", "درجة الحرارة", "Temperature"],
  [/dissociation energy/gi, "D", "طاقة التفكك", "Dissociation energy"],
  [/energy/gi, "E", "الطاقة", "Energy"],
  [/mass/gi, "m", "الكتلة", "Mass"],
  [/speed|velocity/gi, "v", "السرعة", "Speed"],
  [/line ?width|(?<![a-z])width/gi, "Δν", "عرض الخط", "Line width"],
  [/spacing|separation|interval|gap/gi, "Δ", "الفاصل", "Spacing"],
  [/pressure/gi, "P", "الضغط", "Pressure"],
  [/(?<![a-z])length|box/gi, "L", "الطول", "Length"],
  [/distance|radius/gi, "r", "المسافة", "Distance"],
];

const UNIT_SYM: Record<string, [string, string, string]> = {
  "cm⁻¹": ["ν̃", "العدد الموجي", "Wavenumber"],
  Hz: ["ν", "التردد", "Frequency"],
  kHz: ["ν", "التردد", "Frequency"],
  MHz: ["ν", "التردد", "Frequency"],
  GHz: ["ν", "التردد", "Frequency"],
  THz: ["ν", "التردد", "Frequency"],
  eV: ["E", "الطاقة", "Energy"],
  J: ["E", "الطاقة", "Energy"],
  "kJ/mol": ["E", "الطاقة", "Energy"],
  K: ["T", "درجة الحرارة", "Temperature"],
  "N/m": ["k", "ثابت القوة", "Force constant"],
  kg: ["m", "الكتلة", "Mass"],
  amu: ["m", "الكتلة", "Mass"],
  nm: ["λ", "الطول الموجي", "Wavelength"],
  "μm": ["λ", "الطول الموجي", "Wavelength"],
  "µm": ["λ", "الطول الموجي", "Wavelength"],
  Å: ["r", "الطول / المسافة", "Length / distance"],
  pm: ["r", "الطول / المسافة", "Length / distance"],
  D: ["μ", "عزم ثنائي القطب", "Dipole moment"],
  s: ["t", "الزمن", "Time"],
  ps: ["t", "الزمن", "Time"],
  fs: ["t", "الزمن", "Time"],
  ns: ["t", "الزمن", "Time"],
};

const UNIT =
  "Å|nm|pm|[μµ]m|mm|cm⁻¹|cm|km|kHz|MHz|GHz|THz|Hz|eV|kJ\\/mol|kcal\\/mol|J\\/mol|J|K|kg|g\\/mol|amu|N\\/m|N ?m⁻¹|D|ps|fs|ns|[μµ]s|ms|s|atm|bar|Torr|Pa|%|°C|mol|m";
const NUM = "(?:\\d+(?:[.,]\\d+)?(?:\\s*[×x]\\s*10\\s*[⁻⁺-]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?|10\\s*[⁻⁺-]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)";

function symNameFor(token: string): { ar: string; en: string } | null {
  const hit = TOKS.find((t) => t.tok === token);
  if (hit) return { ar: hit.sym.ar, en: hit.sym.en };
  const map: Record<string, [string, string]> = {
    m: ["الكتلة", "Mass"],
    T: ["درجة الحرارة", "Temperature"],
    r: ["طول الرابطة / المسافة", "Bond length / distance"],
    L: ["الطول", "Length"],
    k: ["ثابت القوة", "Force constant"],
    n: ["العدد الكمّي", "Quantum number"],
    E: ["الطاقة", "Energy"],
    N: ["عدد الجسيمات / الذرات", "Number"],
    d: ["المسافة", "Distance"],
    l: ["الطول / العدد المداري", "Length / orbital number"],
    P: ["الضغط", "Pressure"],
    t: ["الزمن", "Time"],
    c: ["سرعة الضوء", "Speed of light"],
    h: ["ثابت بلانك", "Planck constant"],
    I: ["عزم القصور", "Moment of inertia"],
    B: ["ثابت الدوران", "Rotational constant"],
    J: ["العدد الدوراني", "Rotational quantum number"],
    v: ["العدد الاهتزازي", "Vibrational quantum number"],
    D: ["طاقة التفكك", "Dissociation energy"],
    λ: ["الطول الموجي", "Wavelength"],
  };
  const m = map[token];
  return m ? { ar: m[0], en: m[1] } : null;
}

function extractGivens(text: string): Given[] {
  const t = text.replace(KEYBR, " ");
  const out: Given[] = [];
  const used: [number, number][] = [];
  const overlaps = (a: number, b: number) => used.some(([x, y]) => a < y && b > x);

  // 1) رمز = قيمة
  const re1 = new RegExp(
    `(?<![A-Za-z0-9₀-₉])(ν̃|ṽ|Δ[A-Za-zνλ]{1,2}|[A-Za-zαβγδεθλμνπρστφψω][A-Za-z₀-₉′]{0,2})\\s*(?:=|≈|:)\\s*(${NUM}(?:\\s*(?:${UNIT})(?![A-Za-zÅ]))?)`,
    "g"
  );
  let m: RegExpExecArray | null;
  while ((m = re1.exec(t))) {
    const sym = m[1];
    const nm = symNameFor(sym);
    if (!nm) continue;
    used.push([m.index, m.index + m[0].length]);
    out.push({ sym, ar: nm.ar, en: nm.en, value: norm(m[2]) });
  }

  // 2) قيمة + وحدة (مع كلمة وصفية قبلها)
  const re2 = new RegExp(`(${NUM})\\s*(${UNIT})(?![A-Za-zÅ])`, "g");
  while ((m = re2.exec(t))) {
    if (overlaps(m.index, m.index + m[0].length)) continue;
    const before = t.slice(Math.max(0, m.index - 48), m.index);
    const after = t.slice(m.index + m[0].length, m.index + m[0].length + 22);
    let best: { idx: number; kw: (typeof KW)[number] } | null = null;
    for (const kw of KW) {
      kw[0].lastIndex = 0;
      let mm: RegExpExecArray | null;
      let last = -1;
      while ((mm = kw[0].exec(before))) last = mm.index;
      if (last >= 0 && (!best || last > best.idx)) best = { idx: last, kw };
    }
    let kw = best?.kw;
    if (!kw) {
      for (const k of KW) {
        k[0].lastIndex = 0;
        if (k[0].test(after)) {
          kw = k;
          break;
        }
      }
    }
    used.push([m.index, m.index + m[0].length]);
    const byUnit = UNIT_SYM[m[2]];
    out.push({
      sym: kw ? kw[1] : byUnit ? byUnit[0] : "•",
      ar: kw ? kw[2] : byUnit ? byUnit[1] : "قيمة معطاة",
      en: kw ? kw[3] : byUnit ? byUnit[2] : "Given value",
      value: norm(`${m[1]} ${m[2]}`),
    });
  }

  // 3) احتياطي: رقم + أي وحدة قصيرة، إذا لم نجد شيئًا
  if (!out.length) {
    const re3 = /(\d+(?:[.,]\d+)?(?:\s*[×x]\s*10\s*[⁻⁺-]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?)\s*([A-Za-zμÅ°%][A-Za-z⁻⁰¹²³⁴⁵⁶⁷⁸⁹\/·]{0,7})(?![A-Za-z])/g;
    const stop = /^(and|of|the|to|is|in|at|for|or|eV|Hz)$/i;
    while ((m = re3.exec(t))) {
      if (stop.test(m[2]) && !/^(eV|Hz)$/.test(m[2])) continue;
      out.push({ sym: "•", ar: "قيمة معطاة", en: "Given value", value: norm(`${m[1]} ${m[2]}`) });
    }
  }

  // إزالة التكرار
  const seen = new Set<string>();
  const uniq = out.filter((g) => {
    const k = g.sym + "|" + g.value;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return uniq.slice(0, 9);
}

/* ---------------------------------------------------------------- *
 *  استخراج المطلوب
 * ---------------------------------------------------------------- */
const REQ_EN =
  /\b(calculate|calculat|find|determine|evaluate|estimate|compute|what (?:is|are|will|would|does|do)|show|prove|derive|explain|why|state|define|which|deduce|obtain|give|list|write|sketch|draw|discuss|describe|compare|identify|how (?:many|much|does|do|can)|can we|is it|are there|predict|suggest|sum|plot|represent|classify|name)\b/i;
const REQ_AR =
  /(?<![\u0600-\u06FF])(احسب|أوجد|اوجد|جد |حدّد|حدد|اذكر|اشرح|لماذا|ما |ماذا|هل |أثبت|اثبت|استنتج|قارن|بيّن|بين |وضّح|وضح|ارسم|اكتب|عرّف|عرف|أيّ|أي |كم |كيف|قدّر|قدر|صنّف|مثّل|ناقش|صِف|اشتق|تنبأ|اقترح)/;

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.?!؟])\s+(?=\S)/)
    .map(norm)
    .filter(Boolean);
}

function pickRequired(text: string, re: RegExp, maxLen = 240, preferLast = false): string {
  const clean = norm(text.replace(KEYBR, " "));
  if (!clean) return "";
  const sents = splitSentences(clean);
  if (preferLast) {
    const q = [...sents].reverse().find((x) => /[?؟:]$/.test(x)) ?? sents[sents.length - 1];
    return q.length > maxLen ? q.slice(0, maxLen).trim() + "…" : q;
  }
  for (const s of sents) {
    const m = re.exec(s);
    if (m) {
      const part = s.slice(m.index);
      return part.length > maxLen ? part.slice(0, maxLen).trim() + "…" : part;
    }
  }
  const last = sents[sents.length - 1] ?? clean;
  return last.length > maxLen ? last.slice(0, maxLen).trim() + "…" : last;
}

/* ---------------------------------------------------------------- *
 *  تصنيف خطوات الحل
 * ---------------------------------------------------------------- */
type Kind = "first" | "law" | "given" | "convert" | "sub" | "since" | "then" | "therefore" | "note" | "answer" | "plain";

interface Step {
  kind: Kind;
  html: string;
  final?: boolean;
}

const LABELS: Record<"ar" | "en", Record<Kind, { t: string; i: string }>> = {
  ar: {
    first: { t: "التعليل", i: "①" },
    law: { t: "القانون", i: "⚖" },
    given: { t: "المعطيات", i: "▤" },
    convert: { t: "تحويل الوحدات", i: "⇄" },
    sub: { t: "التعويض", i: "⤓" },
    since: { t: "بما أن", i: "∵" },
    then: { t: "ثم", i: "➜" },
    therefore: { t: "إذن", i: "∴" },
    note: { t: "ملاحظة", i: "✎" },
    answer: { t: "الإجابة النهائية", i: "✓" },
    plain: { t: "ثم", i: "➜" },
  },
  en: {
    first: { t: "Reasoning", i: "①" },
    law: { t: "Law", i: "⚖" },
    given: { t: "Given", i: "▤" },
    convert: { t: "Unit conversion", i: "⇄" },
    sub: { t: "Substitution", i: "⤓" },
    since: { t: "Since", i: "∵" },
    then: { t: "Then", i: "➜" },
    therefore: { t: "Therefore", i: "∴" },
    note: { t: "Note", i: "✎" },
    answer: { t: "Final answer", i: "✓" },
    plain: { t: "Then", i: "➜" },
  },
};

const AR_SINCE = /^\s*(و?بما أن|و?لأن|و?حيث|و?ما دام|و?بما أنّ)/;
const AR_THEREFORE = /^\s*(إذن|اذن|إذًا|إذاً|ومنه|وبالتالي|لذلك|لذا|فإن|فإنّ|ينتج|ومن ثم|ومن ثمّ|وعليه|فيكون|نجد|فالنتيجة)/;
const AR_LAW = /(قانون|القاعدة|العلاقة|المعادلة|التعريف|مبدأ|القاعدة الحاكمة)/;
const AR_SUB = /(بالتعويض|نعوّض|نعوض|عوّض|بتعويض)/;
const AR_CONV = /(تحويل|نحوّل|نحول)/;

const EN_SINCE = /^\s*(since|because|as\b|given that|for (?:a|an|the)\b|in\b)/i;
const EN_THEREFORE = /^\s*(so\b|thus|hence|therefore|then\b|consequently|accordingly|this gives|which gives|gives|giving)/i;
const EN_LAW = /^\s*(using|use\b|recall|law|formula|by definition|the (?:law|formula|rule|selection rule|relation))/i;
const EN_SUB = /^\s*(substituting|substitute|plugging|inserting)/i;
const EN_CONV = /^\s*(convert|converting)/i;
const EN_ANS = /^\s*(answer|final answer|ans\b)/i;

function classify(plain: string, lang: "ar" | "en", declared?: string | null): Kind {
  if (declared) {
    if (["law", "given", "convert", "sub", "note", "answer", "result"].includes(declared))
      return (declared === "result" ? "answer" : declared) as Kind;
  }
  if (lang === "ar") {
    if (AR_SINCE.test(plain)) return "since";
    if (AR_THEREFORE.test(plain)) return "therefore";
    if (AR_SUB.test(plain.slice(0, 40))) return "sub";
    if (AR_CONV.test(plain.slice(0, 40))) return "convert";
    if (AR_LAW.test(plain.slice(0, 36))) return "law";
  } else {
    if (/^\s*[(\[]/.test(plain)) return "note";
    if (EN_ANS.test(plain)) return "answer";
    if (EN_SINCE.test(plain)) return "since";
    if (EN_THEREFORE.test(plain)) return "therefore";
    if (EN_SUB.test(plain)) return "sub";
    if (EN_CONV.test(plain)) return "convert";
    if (EN_LAW.test(plain)) return "law";
  }
  return "plain";
}

/** يوزّع روابط المنطق: بما أن → ثم → إذن → النتيجة */
function assignFlow(steps: Step[], hasPremise: boolean) {
  const main = steps.filter((s) => s.kind !== "note");
  if (!main.length) return;
  const lastIdx = steps.lastIndexOf(main[main.length - 1]);
  steps[lastIdx].final = true;
  const premise = hasPremise || ["since", "law", "given", "convert", "sub"].includes(main[0].kind);
  let firstDone = premise;
  steps.forEach((s, i) => {
    if (s.kind !== "plain") return;
    if (i === lastIdx && main.length > 1) {
      s.kind = "therefore";
      return;
    }
    if (!firstDone && main.length > 1) {
      s.kind = "first";
      firstDone = true;
      return;
    }
    s.kind = i === lastIdx ? "therefore" : "then";
  });
}

function premiseStep(lang: "ar" | "en", givens: Given[]): Step | null {
  const g = givens.filter((x) => x.sym !== "•");
  const list = (g.length ? g : givens).slice(0, 5);
  if (!list.length) return null;
  const joined = list
    .map((x) => `<bdi dir="ltr">${x.sym === "•" ? "" : esc(x.sym) + " = "}${esc(x.value)}</bdi>`)
    .join(lang === "ar" ? " ، " : " , ");
  const html = lang === "ar" ? `المعطيات: ${joined}.` : `the data are: ${joined}.`;
  return { kind: "since", html };
}

function stepHtml(s: Step, n: number, lang: "ar" | "en"): string {
  const L = LABELS[lang][s.kind];
  const label = s.final && s.kind !== "answer" ? (lang === "ar" ? "إذن · النتيجة" : "Therefore · Result") : L.t;
  const icon = s.final && s.kind !== "answer" ? "∴" : L.i;
  const cls = `st st-${s.kind}${s.final ? " st-final" : ""}`;
  const num = s.kind === "note" ? "✎" : String(n);
  return `<li class="${cls}"><span class="st-num">${num}</span><div class="st-main"><span class="st-conn"><i>${icon}</i>${label}</span><div class="st-body">${s.html}</div></div></li>`;
}

/* ---------------------------------------------------------------- *
 *  بناء الخطوات من DOM
 * ---------------------------------------------------------------- */
function stepsFromArabic(panel: Element | null): Step[] {
  if (!panel) return [];
  const lis = Array.from(panel.querySelectorAll(":scope > ol.steps > li"));
  if (lis.length) {
    return lis.map((li) => {
      const bodyEl = li.querySelector(".step-body");
      const html = bodyEl ? bodyEl.innerHTML : li.innerHTML;
      const plain = norm(bodyEl?.textContent ?? li.textContent ?? "");
      return { kind: classify(plain, "ar", li.getAttribute("data-kind")), html };
    });
  }
  const clone = panel.cloneNode(true) as Element;
  clone.querySelectorAll(".panel-label").forEach((e) => e.remove());
  const ps = Array.from(clone.querySelectorAll("p"));
  if (ps.length) return ps.map((p) => ({ kind: classify(norm(p.textContent ?? ""), "ar"), html: p.innerHTML }));
  const html = clone.innerHTML.trim();
  return html ? [{ kind: "plain", html }] : [];
}

function stepsFromEnglish(panel: Element | null): Step[] {
  if (!panel) return [];
  const lis = Array.from(panel.querySelectorAll(":scope > ol.steps > li"));
  if (lis.length) {
    return lis.map((li) => {
      const bodyEl = li.querySelector(".step-body");
      const html = bodyEl ? bodyEl.innerHTML : li.innerHTML;
      const plain = norm(bodyEl?.textContent ?? li.textContent ?? "");
      return { kind: classify(plain, "en", li.getAttribute("data-kind")), html };
    });
  }
  const clone = panel.cloneNode(true) as Element;
  clone.querySelectorAll(".panel-label").forEach((e) => e.remove());
  const html = clone.innerHTML.trim();
  if (!html) return [];
  const pieces = html
    .split(/(?<=[.!?])\s+(?=[A-Z(\[α-ωΑ-Ωνλμ])/)
    .map((p) => p.trim())
    .filter(Boolean);
  const balanced = pieces.every((p) => (p.match(/</g) || []).length === (p.match(/>/g) || []).length);
  const list = balanced ? pieces : [html];
  return list.map((p) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = p;
    return { kind: classify(norm(tmp.textContent ?? ""), "en"), html: p };
  });
}

/* ---------------------------------------------------------------- *
 *  بطاقات المعطيات / المطلوب
 * ---------------------------------------------------------------- */
function givenCard(
  lang: "ar" | "en",
  givens: Given[],
  fallback: "mcq" | "tf" | "theory"
): string {
  const title = lang === "ar" ? "المعطيات" : "Given";
  if (givens.length) {
    const rows = givens
      .map(
        (g) =>
          `<li><span class="gv-sym" dir="ltr">${esc(g.sym)}</span><span class="gv-name">${esc(lang === "ar" ? g.ar : g.en)}</span><span class="gv-eq">=</span><span class="gv-val" dir="ltr">${esc(g.value)}</span></li>`
      )
      .join("");
    return `<div class="gcard gcard-given"><div class="gcard-head"><span class="gcard-ico">📋</span>${title}</div><ul class="gv-list">${rows}</ul></div>`;
  }
  const msg: Record<typeof fallback, [string, string]> = {
    mcq: ["سؤال اختيار من متعدد — الخيارات مرتّبة تحت نص السؤال، ولا توجد قيم عددية مستقلة.", "Multiple-choice question — options are listed under the stem; no separate numerical data."],
    tf: ["عبارة تُحكم عليها بالصحة أو الخطأ — لا توجد قيم عددية.", "A statement to be judged true or false — no numerical data."],
    theory: ["سؤال نظري / مفاهيمي — لا توجد قيم عددية، والحل يعتمد على القوانين والمفاهيم.", "Conceptual question — no numerical data; the answer relies on laws and concepts."],
  };
  return `<div class="gcard gcard-given"><div class="gcard-head"><span class="gcard-ico">📋</span>${title}</div><p class="gcard-empty">${msg[fallback][lang === "ar" ? 0 : 1]}</p></div>`;
}

function requiredCard(lang: "ar" | "en", text: string): string {
  const title = lang === "ar" ? "المطلوب" : "Required";
  return `<div class="gcard gcard-req"><div class="gcard-head"><span class="gcard-ico">🎯</span>${title}</div><p class="req-text" dir="auto">${esc(text)}</p></div>`;
}

function symbolsStrip(lang: "ar" | "en", syms: Sym[]): string {
  if (!syms.length) return "";
  const title = lang === "ar" ? "رموز المسألة" : "Symbols in this problem";
  const chips = syms
    .map(
      (s) =>
        `<button type="button" class="sym-chip" data-sym="${esc(s.s)}" title="${esc(s.ar)} · ${esc(s.en)}"><b dir="ltr">${esc(s.s)}</b><span>${esc(lang === "ar" ? s.ar : s.en)}</span></button>`
    )
    .join("");
  return `<div class="gcard gcard-syms"><div class="gcard-head"><span class="gcard-ico">🔣</span>${title}<small>${lang === "ar" ? "اضغط على أي رمز لعرض شرحه" : "tap a symbol for details"}</small></div><div class="sym-chips">${chips}</div></div>`;
}

/* ---------------------------------------------------------------- *
 *  تحويل مقال سؤال واحد
 * ---------------------------------------------------------------- */
function transformArticle(art: Element) {
  const kids = Array.from(art.children);
  const enQ = kids.find((c) => c.classList.contains("en") && !c.classList.contains("answer-en"));
  const arQ = kids.find((c) => c.classList.contains("question-ar"));
  const answer = kids.find((c) => c.classList.contains("answer"));
  if (!answer) return;

  const ansAr = answer.querySelector(".answer-ar");
  const ansEn = answer.querySelector(".answer-en");

  const stemText = (el?: Element) => {
    if (!el) return "";
    const c = el.cloneNode(true) as Element;
    c.querySelectorAll(".panel-label, .opt, .tf").forEach((e) => e.remove());
    c.querySelectorAll("br").forEach((b) => b.replaceWith(" "));
    return norm(c.textContent ?? "");
  };
  const hasOpts = !!(enQ?.querySelector(".opt") || arQ?.querySelector(".opt")) && (enQ?.querySelectorAll(".opt").length ?? 0) > 1;
  const isTF = !!(enQ?.querySelector(".tf") || arQ?.querySelector(".tf"));

  const enText = stemText(enQ);
  const arText = stemText(arQ);

  const givens = extractGivens(enText || arText);
  const fallback: "mcq" | "tf" | "theory" = isTF ? "tf" : hasOpts ? "mcq" : "theory";

  let reqEn = pickRequired(enText, REQ_EN, 240, hasOpts);
  let reqAr = pickRequired(arText, REQ_AR, 240, hasOpts);
  if (isTF) {
    reqEn = "Decide whether the statement is true or false.";
    reqAr = "حدّد هل العبارة صحيحة أم خاطئة.";
  } else if (hasOpts) {
    reqEn = "Choose the correct answer. " + (reqEn ? "— " + reqEn : "");
    reqAr = "اختر الإجابة الصحيحة. " + (reqAr ? "— " + reqAr : "");
  }

  // رموز المسألة
  const qBdi = [enQ, arQ].flatMap((q) => (q ? Array.from(q.querySelectorAll("bdi")) : []));
  const mathText = qBdi.map((b) => b.textContent ?? "").join("  ¦  ") + "  ¦  " + enText.replace(/\b[A-Z]\b(?=\s+[a-z])/g, " ");
  const fullText = enText + " " + arText + " " + Array.from(art.querySelectorAll("bdi")).map((b) => b.textContent ?? "").join(" ");
  const syms = findSymbols(mathText, fullText);

  // خطوات الحل
  const stepsAr = stepsFromArabic(ansAr);
  const stepsEn = stepsFromEnglish(ansEn);
  const hasExplicitAr = stepsAr.some((s) => ["since", "given"].includes(s.kind));
  const hasExplicitEn = stepsEn.some((s) => ["since", "given"].includes(s.kind));
  if (!hasExplicitAr) {
    const p = premiseStep("ar", givens);
    if (p) stepsAr.unshift(p);
  }
  if (!hasExplicitEn) {
    const p = premiseStep("en", givens);
    if (p) stepsEn.unshift(p);
  }
  assignFlow(stepsAr, !hasExplicitAr && givens.length > 0);
  assignFlow(stepsEn, !hasExplicitEn && givens.length > 0);

  const olAr = stepsAr.map((s, i) => stepHtml(s, i + 1, "ar")).join("");
  const olEn = stepsEn.map((s, i) => stepHtml(s, i + 1, "en")).join("");

  const sectionAr = `<section class="sol-panel sol-ar ar-block" dir="rtl" lang="ar">
    <div class="sol-tag"><span>الحل بالعربية</span></div>
    ${givenCard("ar", givens, fallback)}
    ${requiredCard("ar", reqAr)}
    ${symbolsStrip("ar", syms)}
    <div class="sol-line"><span>✍</span>الحل خطوة بخطوة</div>
    <ol class="solsteps">${olAr}</ol>
  </section>`;

  const sectionEn = `<section class="sol-panel sol-en en" dir="ltr" lang="en">
    <div class="sol-tag"><span>English solution</span></div>
    ${givenCard("en", givens, fallback)}
    ${requiredCard("en", reqEn)}
    ${symbolsStrip("en", syms)}
    <div class="sol-line"><span>✍</span>Step-by-step solution</div>
    <ol class="solsteps">${olEn}</ol>
  </section>`;

  answer.innerHTML = `<div class="solution-head"><span class="solution-icon">✓</span><strong>الحل المنظَّم</strong><span class="solution-subtitle en">Structured solution · Given → Required → Solution</span></div>${sectionAr}${sectionEn}`;
  answer.removeAttribute("aria-label");
  answer.setAttribute("aria-label", "Solution");
}

/** يحوّل HTML فصل كامل */
export function restructure(html: string): string {
  const doc = new DOMParser().parseFromString(`<div id="__r">${html}</div>`, "text/html");
  const root = doc.getElementById("__r")!;
  root.querySelectorAll("article.q").forEach((a) => {
    try {
      transformArticle(a);
    } catch (e) {
      console.warn("restructure failed", e);
    }
  });
  return root.innerHTML;
}
