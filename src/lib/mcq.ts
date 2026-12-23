/*
 * Interactive multiple-choice layer.
 * The original HTML (question, options, solution) is left untouched; this module only
 * lets the reader PICK an option and shows whether it matches the answer key stored in the
 * site's own solution text.
 */

export interface McqStats {
  total: number;
  answered: number;
  correct: number;
  wrong: number;
}

const STORE = "ms-mcq-picks-v1";
const LETTERS = "abcde";
const AR_TO_EN: Record<string, string> = { أ: "a", ب: "b", ج: "c", د: "d", هـ: "e", ه: "e" };

/** Questions whose option lists are sub-parts (not choices) — never turned into MCQ. */
const NOT_MCQ = new Set(["wq-7", "wq-8", "wq-11", "qce-1"]);

/** Keys that cannot be read automatically from the solution's "answer" line. */
const KEY_OVERRIDES: Record<string, string[] | null> = {
  "fin-15": ["d"],
  "fin-27": ["b"],
  "bank-6": null, // printed options are garbled; the site gives no confirmed key
  "bank-8": ["c"],
  "bank-9": ["c"],
  "bank-10": ["b"],
  "bank-12": ["a"],
  "bank-18": ["a"],
  "single-1": ["e"],
  "qce-6": ["b", "c", "d"],
  "qce-11": ["c"],
  "qce-16": ["d"],
};

type Picks = Record<string, string[]>;
const load = (): Picks => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "{}");
  } catch {
    return {};
  }
};
const save = (p: Picks) => {
  try {
    localStorage.setItem(STORE, JSON.stringify(p));
  } catch {
    /* ignore */
  }
};

const enBlock = (art: Element) => art.querySelector<HTMLElement>(":scope > .en");
const arBlock = (art: Element) => art.querySelector<HTMLElement>(":scope > .question-ar");
const optList = (block: HTMLElement | null) => (block ? Array.from(block.querySelectorAll<HTMLElement>(".opt")) : []);

function readKey(art: Element, id: string, count: number): string[] | null | undefined {
  if (id in KEY_OVERRIDES) return KEY_OVERRIDES[id];
  const li = art.querySelector('li[data-kind="answer"]');
  if (!li) return undefined;
  let t = li.textContent || "";
  const tick = t.indexOf("✓");
  if (tick >= 0) t = t.slice(0, tick);
  t = t.split(" — ")[0].split("[")[0];
  const found: string[] = [];
  const re = /\(\s*(هـ|[أبجده]|[a-e])\s*\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const l = AR_TO_EN[m[1]] ?? m[1];
    if (!found.includes(l) && LETTERS.indexOf(l) < count) found.push(l);
  }
  return found.length ? found : undefined;
}

interface Info {
  key: string[] | null; // null = no confirmed key
  n: number;
  multi: boolean;
}
const infos = new WeakMap<Element, Info>();

function emit(root: HTMLElement) {
  root.dispatchEvent(new CustomEvent("mcq-change", { bubbles: true, detail: stats(root) }));
}

export function stats(root: HTMLElement): McqStats {
  const arts = Array.from(root.querySelectorAll<HTMLElement>("article.q.mcq"));
  let answered = 0;
  let correct = 0;
  let wrong = 0;
  for (const a of arts) {
    if (!a.classList.contains("mcq-locked")) continue;
    answered++;
    if (a.classList.contains("mcq-ok")) correct++;
    else if (a.classList.contains("mcq-bad")) wrong++;
  }
  return { total: arts.length, answered, correct, wrong };
}

function paint(art: HTMLElement, picked: string[], locked: boolean) {
  const info = infos.get(art)!;
  const blocks = [enBlock(art), arBlock(art)];
  const fb = art.querySelector<HTMLElement>(".mcq-feedback")!;
  const check = art.querySelector<HTMLButtonElement>(".mcq-check");
  art.classList.toggle("mcq-locked", locked);
  art.classList.remove("mcq-ok", "mcq-bad");
  blocks.forEach((b) =>
    optList(b).forEach((o, i) => {
      const l = LETTERS[i];
      const isPicked = picked.includes(l);
      o.classList.toggle("picked", isPicked && !locked);
      o.classList.remove("is-correct", "is-wrong");
      o.setAttribute("aria-pressed", String(isPicked));
      if (locked && info.key) {
        if (info.key.includes(l)) o.classList.add("is-correct");
        else if (isPicked) o.classList.add("is-wrong");
      } else if (locked && isPicked) o.classList.add("picked");
    })
  );
  if (check) check.disabled = picked.length === 0;
  fb.className = "mcq-feedback";
  fb.innerHTML = "";
  if (!locked) return;
  const label = (l: string) => `(${l})`;
  let text = "";
  if (!info.key) {
    fb.classList.add("show", "neutral");
    text = "تم تسجيل اختيارك. هذا السؤال بدون مفتاح مؤكد في المصدر — راجع «إظهار الحل».";
  } else {
    const ok = picked.length === info.key.length && picked.every((p) => info.key!.includes(p));
    art.classList.add(ok ? "mcq-ok" : "mcq-bad");
    fb.classList.add("show", ok ? "ok" : "bad");
    text = ok ? "✓ إجابة صحيحة، أحسنت!" : `✗ إجابة غير صحيحة — الإجابة الصحيحة: ${info.key.map(label).join(" ، ")}`;
  }
  const span = document.createElement("span");
  span.textContent = text;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "mcq-retry";
  btn.textContent = "إعادة المحاولة";
  fb.append(span, btn);
}

/** Prepare every multiple-choice question inside `root`. Safe to call once per rendered HTML. */
export function setupMcq(root: HTMLElement) {
  const saved = load();
  root.querySelectorAll<HTMLElement>("article.q").forEach((art) => {
    const id = art.id;
    if (!id || NOT_MCQ.has(id) || art.classList.contains("mcq")) return;
    const en = optList(enBlock(art));
    if (en.length < 3) return;
    const letters = en.map((o) => (o.textContent || "").trim().match(/^\(([a-e])\)/)?.[1]);
    if (letters.slice(0, 3).join("") !== "abc") return;
    const key = readKey(art, id, en.length);
    if (key === undefined) return;
    const info: Info = { key, n: en.length, multi: !!key && key.length > 1 };
    infos.set(art, info);
    art.classList.add("mcq");
    art.dataset.mcqMulti = String(info.multi);
    [enBlock(art), arBlock(art)].forEach((b) =>
      optList(b).forEach((o, i) => {
        o.classList.add("opt-pick");
        o.dataset.i = String(i);
        o.setAttribute("role", info.multi ? "checkbox" : "button");
        o.tabIndex = 0;
      })
    );
    const anchor = art.querySelector<HTMLElement>("button.reveal-answer");
    const hint = document.createElement("div");
    hint.className = "mcq-hint";
    hint.textContent = info.multi ? "👆 اختر كل الإجابات الصحيحة ثم اضغط «تحقّق» — والحل الكامل يظل متاحًا بالأسفل." : "👆 اختر إجابتك بالضغط على أحد الاختيارات — والحل الكامل يظل متاحًا بالأسفل.";
    const fb = document.createElement("div");
    fb.className = "mcq-feedback";
    fb.setAttribute("role", "status");
    fb.setAttribute("aria-live", "polite");
    const parent = (anchor ?? art).parentElement!;
    const before = anchor ?? null;
    parent.insertBefore(hint, before);
    if (info.multi) {
      const c = document.createElement("button");
      c.type = "button";
      c.className = "mcq-check";
      c.textContent = "تحقّق";
      c.disabled = true;
      parent.insertBefore(c, before);
    }
    parent.insertBefore(fb, before);
    const p = saved[id];
    if (p && p.length) paint(art, p, true);
    else paint(art, [], false);
  });
  emit(root);
}

const pickedNow = (art: HTMLElement) => {
  const en = optList(enBlock(art));
  return en.map((o, i) => (o.classList.contains("picked") ? LETTERS[i] : "")).filter(Boolean);
};

/** Handles clicks / key presses inside the content. Returns true if the event was consumed. */
export function handleMcqEvent(root: HTMLElement, target: HTMLElement): boolean {
  const art = target.closest<HTMLElement>("article.q.mcq");
  if (!art) return false;
  const info = infos.get(art);
  if (!info) return false;
  const picks = load();

  if (target.closest(".mcq-retry")) {
    delete picks[art.id];
    save(picks);
    paint(art, [], false);
    emit(root);
    return true;
  }
  if (target.closest(".mcq-check")) {
    const p = pickedNow(art);
    if (!p.length) return true;
    picks[art.id] = p;
    save(picks);
    paint(art, p, true);
    emit(root);
    return true;
  }
  const opt = target.closest<HTMLElement>(".opt-pick");
  if (!opt) return false;
  if (art.classList.contains("mcq-locked")) return true;
  const l = LETTERS[Number(opt.dataset.i)];
  if (info.multi) {
    const cur = pickedNow(art);
    const next = cur.includes(l) ? cur.filter((x) => x !== l) : [...cur, l];
    paint(art, next, false);
  } else {
    picks[art.id] = [l];
    save(picks);
    paint(art, [l], true);
    emit(root);
  }
  return true;
}

export function resetAllMcq(root: HTMLElement) {
  const picks = load();
  root.querySelectorAll<HTMLElement>("article.q.mcq").forEach((a) => {
    delete picks[a.id];
    paint(a, [], false);
  });
  save(picks);
  emit(root);
}
