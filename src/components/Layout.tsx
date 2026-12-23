import { useEffect, useMemo, useRef, useState } from "react";
import { BANKS, CHAPTERS, GROUPS, href, getSearchIndex, type Route } from "@/lib/content";
import { SYMBOL_CATS } from "@/data/symbols";
import { openSymbols, type LangMode } from "@/lib/ui";
import { Author, IChevron, IClose, IList, IMoon, ISearch, ISun, Logo, SymbolsIcon } from "./Icons";
import { Glossary, TOTAL_SYMBOLS } from "./Glossary";

const MODES: { id: LangMode; label: string; title: string }[] = [
  { id: "both", label: "ع + EN", title: "عرض العربية والإنجليزية" },
  { id: "ar", label: "ع", title: "عرض العربية فقط" },
  { id: "en", label: "EN", title: "English only" },
];

interface HeaderProps {
  route: Route;
  mode: LangMode;
  setMode: (m: LangMode) => void;
  dark: boolean;
  setDark: (d: boolean) => void;
  onToc: () => void;
  onSearch: () => void;
}

export function Header({ route, mode, setMode, dark, setDark, onToc, onSearch }: HeaderProps) {
  const area = route.page === "symbols" ? "symbols" : route.page === "qgroup" || route.page === "qhome" ? "questions" : "notes";
  const pill = (on: boolean) =>
    `rounded-full px-4 py-1.5 text-sm font-semibold transition no-underline ${
      on ? "bg-[var(--navy-2)] text-white shadow dark:bg-[var(--brand)] dark:text-[#04222a]" : "text-[var(--ink-soft)] hover:bg-[var(--surface-3)]"
    }`;
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] backdrop-blur-xl">
      <div className="wrap flex h-[68px] items-center gap-2 sm:gap-3">
        <a href={href.home()} className="flex min-w-0 items-center gap-3 no-underline">
          <Logo size={40} />
          <span className="hidden min-w-0 flex-col leading-tight xl:flex">
            <span className="font-display text-[15px] font-extrabold text-[var(--ink)]">البنية الجزيئية والطيفية</span>
            <span className="latin truncate text-[11px] font-medium tracking-wide text-[var(--muted)]">Molecular Structure & Spectroscopy</span>
          </span>
        </a>

        <nav className="mx-1 hidden items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1 lg:flex">
          <a href={href.home()} className={pill(area === "notes")}>
            المذكرة
          </a>
          <a href={href.qhome()} className={pill(area === "questions")}>
            أسئلة البنوك
          </a>
          <a href={href.symbols()} className={pill(area === "symbols")}>
            الرموز
          </a>
        </nav>

        <div className="ms-auto flex items-center gap-1.5 sm:gap-2">
          <button onClick={onSearch} className="hdr-btn sm:min-w-[170px] sm:justify-start" aria-label="بحث">
            <ISearch className="h-[18px] w-[18px]" />
            <span className="hidden text-[var(--muted)] sm:inline">ابحث في المذكرة…</span>
            <kbd className="latin ms-auto hidden rounded border border-[var(--line)] px-1.5 text-[10px] xl:inline">Ctrl K</kbd>
          </button>

          <a href={href.symbols()} className="hdr-btn hdr-sym no-underline" title="قاموس الرموز الشامل — كل رموز المنهج ومعانيها" aria-label="الرموز">
            <SymbolsIcon size={30} />
            <span className="hidden sm:inline">الرموز</span>
          </a>

          <div className="hidden items-center rounded-full border border-[var(--line)] bg-[var(--surface)] p-0.5 md:flex" role="group" aria-label="لغة العرض">
            {MODES.map((m) => (
              <button
                key={m.id}
                title={m.title}
                onClick={() => setMode(m.id)}
                className={`latin h-8 rounded-full px-3 text-[12px] font-bold transition ${
                  mode === m.id ? "bg-[var(--accent-strong)] text-[var(--on-accent)]" : "text-[var(--ink-soft)] hover:bg-[var(--surface-3)]"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button onClick={() => setDark(!dark)} className="hdr-btn" aria-label="الوضع الداكن" title={dark ? "الوضع الفاتح" : "الوضع الداكن"}>
            {dark ? <ISun /> : <IMoon />}
          </button>

          <button onClick={onToc} className="btn-accent flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold shadow-md transition hover:brightness-110" aria-label="فتح قائمة المحتويات">
            <IList />
            <span className="hidden sm:inline">المحتويات</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="no-print mt-20 border-t border-[var(--line)] bg-[var(--surface)]">
      <div className="wrap flex flex-col items-center justify-between gap-6 py-10 md:flex-row">
        <div className="flex items-center gap-3">
          <Logo size={44} />
          <div className="leading-tight">
            <div className="font-display text-lg font-extrabold">البنية الجزيئية والطيفية</div>
            <div className="latin text-xs text-[var(--muted)]">Molecular Structure and Spectroscopy · 2024–2025</div>
            <div className="text-xs text-[var(--muted)]">جامعة بني سويف · كلية العلوم · مذكرة تعليمية ثنائية اللغة</div>
          </div>
        </div>
        <Author variant="footer" />
      </div>
      <div className="border-t border-[var(--line)] py-3 text-center text-xs text-[var(--muted)]">
        المحتوى مبنيّ على كتاب المقرر وملفات الامتحانات · الترجمة والحلول للمراجعة والتعلّم
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ *
 *  قائمة المحتويات
 * ------------------------------------------------------------------ */
export function TocDrawer({ open, onClose, route }: { open: boolean; onClose: () => void; route: Route }) {
  const initTab = route.page === "qgroup" || route.page === "qhome" ? "q" : "n";
  const [tab, setTab] = useState<"n" | "q">(initTab);
  const [openId, setOpenId] = useState<string | null>(null);
  const activeId = route.page === "chapter" || route.page === "qgroup" ? route.id : null;

  useEffect(() => {
    if (open) {
      setTab(initTab);
      setOpenId(activeId);
    }
  }, [open, initTab, activeId]);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const grouped = useMemo(() => GROUPS.map((g) => ({ g, items: CHAPTERS.filter((c) => c.group === g.id) })), []);

  return (
    <div className={`no-print fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={onClose} className={`absolute inset-0 bg-[#050d1c]/60 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <aside
        className={`absolute inset-y-0 end-0 flex w-[min(94vw,430px)] flex-col border-s border-[var(--line)] bg-[var(--surface)] shadow-2xl transition-transform duration-300 ${
          open ? "translate-x-0" : "ltr:translate-x-full rtl:-translate-x-full"
        }`}
        role="dialog"
        aria-label="المحتويات"
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
          <div>
            <div className="font-display text-lg font-extrabold">المحتويات</div>
            <div className="latin text-xs text-[var(--muted)]">Table of Contents</div>
          </div>
          <button onClick={onClose} className="hdr-btn" aria-label="إغلاق">
            <IClose />
          </button>
        </div>

        {/* الرموز — أول عنصر في المحتويات */}
        <div className="px-4 pt-4">
          <a
            href={href.symbols()}
            onClick={onClose}
            className="group flex items-center gap-3 rounded-2xl border border-[var(--gold)] bg-[var(--gold-soft)] p-3 no-underline transition hover:shadow-md"
          >
            <SymbolsIcon size={48} />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block font-display text-[15px] font-extrabold text-[var(--ink)]">قاموس الرموز الشامل</span>
              <span className="latin block text-[11px] text-[var(--muted)]">All Symbols · Meaning · Unit · Formula</span>
              <span className="mt-1 block text-xs text-[var(--ink-soft)]">
                {TOTAL_SYMBOLS} رمزًا في {SYMBOL_CATS.length} أقسام
              </span>
            </span>
            <span className="text-xl text-[var(--gold)] transition group-hover:-translate-x-1">‹</span>
          </a>
        </div>

        <div className="px-4 pt-3">
          <div className="grid grid-cols-2 rounded-full border border-[var(--line)] bg-[var(--surface-2)] p-1">
            {(
              [
                ["n", "المذكرة"],
                ["q", "أسئلة البنوك"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`rounded-full py-1.5 text-sm font-bold transition ${
                  tab === id ? "bg-[var(--navy-2)] text-white dark:bg-[var(--brand)] dark:text-[#04222a]" : "text-[var(--ink-soft)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {tab === "n" ? (
            <div className="space-y-5">
              {grouped.map(({ g, items }) => (
                <div key={g.id}>
                  <div className="mb-2 px-1">
                    <div className="font-display text-sm font-extrabold text-[var(--brand-2)]">{g.ar} · {g.sub}</div>
                    <div className="latin text-[11px] text-[var(--muted)]">{g.en}</div>
                  </div>
                  <ul className="space-y-1.5">
                    {items.map((c) => {
                      const isOpen = openId === c.id;
                      const links = c.subs.filter((s) => s.kind !== "q").slice(0, 12);
                      return (
                        <li key={c.id} className={`overflow-hidden rounded-2xl border ${activeId === c.id ? "border-[var(--brand)] bg-[var(--brand-soft)]" : "border-[var(--line)] bg-[var(--surface)]"}`}>
                          <div className="flex items-stretch">
                            <a href={href.chapter(c.id)} onClick={onClose} className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 no-underline">
                              <span className="text-xl" aria-hidden>{c.icon}</span>
                              <span className="min-w-0 leading-tight">
                                <span className="block text-[14px] font-bold text-[var(--ink)]">{c.titleAr}</span>
                                <span className="latin block truncate text-[11px] text-[var(--muted)]">{c.titleEn}</span>
                              </span>
                              {c.qCount > 0 && <span className="chip latin ms-auto !px-2 text-[11px]">{c.qCount} Q</span>}
                            </a>
                            {links.length > 0 && (
                              <button onClick={() => setOpenId(isOpen ? null : c.id)} className="px-3 text-[var(--muted)]" aria-label="الأقسام">
                                <IChevron className={`h-4 w-4 transition ${isOpen ? "rotate-180" : ""}`} />
                              </button>
                            )}
                          </div>
                          {isOpen && (
                            <ul className="border-t border-[var(--line)] bg-[var(--surface-2)] px-3 py-2">
                              {links.map((s) => (
                                <li key={s.id}>
                                  <a href={href.chapter(c.id, s.id)} onClick={onClose} className="block rounded-lg px-2 py-1 text-[13px] leading-snug text-[var(--ink-soft)] no-underline hover:bg-[var(--surface-3)]">
                                    {s.ar}
                                  </a>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
              <a href={href.sources()} onClick={onClose} className="flex items-center gap-3 rounded-2xl border border-dashed border-[var(--line)] px-4 py-3 text-sm font-semibold text-[var(--ink-soft)] no-underline hover:border-[var(--brand)]">
                <span aria-hidden>📂</span> ملفات المصادر الأصلية
              </a>
            </div>
          ) : (
            <ul className="space-y-1.5">
              {BANKS.map((b) => (
                <li key={b.id}>
                  <a href={href.qgroup(b.id)} onClick={onClose} className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 no-underline ${activeId === b.id ? "border-[var(--brand)] bg-[var(--brand-soft)]" : "border-[var(--line)] bg-[var(--surface)]"}`}>
                    <span className="text-xl" aria-hidden>{b.icon}</span>
                    <span className="min-w-0 leading-tight">
                      <span className="block text-[14px] font-bold text-[var(--ink)]">{b.titleAr}</span>
                      <span className="latin block truncate text-[11px] text-[var(--muted)]">{b.titleEn}</span>
                    </span>
                    <span className="chip latin ms-auto !px-2 text-[11px]">{b.qCount} Q</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  البحث
 * ------------------------------------------------------------------ */
export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setTimeout(() => ref.current?.focus(), 50);
    }
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);

  const query = q.trim().toLowerCase();
  const results = useMemo(() => {
    if (!open || query.length < 2) return [];
    const words = query.split(/\s+/);
    const out: { d: ReturnType<typeof getSearchIndex>[number]; snip: string; score: number }[] = [];
    for (const d of getSearchIndex()) {
      const h = (d.title + " " + d.text).toLowerCase();
      if (!words.every((w) => h.includes(w))) continue;
      const i = h.indexOf(words[0]);
      const start = Math.max(0, i - 40);
      const snip = (d.title + " — " + d.text).slice(0, 0) + d.text.slice(start, start + 140);
      out.push({ d, snip, score: d.title.toLowerCase().includes(words[0]) ? 2 : 1 });
      if (out.length > 120) break;
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 30);
  }, [open, query]);

  const symHits = useMemo(() => {
    if (!open || query.length < 1) return [];
    const out: { s: string; ar: string; en: string }[] = [];
    for (const c of SYMBOL_CATS)
      for (const it of c.items)
        if ([it.s, it.ar, it.en].join(" ").toLowerCase().includes(query)) out.push(it);
    return out.slice(0, 6);
  }, [open, query]);

  if (!open) return null;
  return (
    <div className="no-print fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[10vh]">
      <div onClick={onClose} className="absolute inset-0 bg-[#050d1c]/65 backdrop-blur-sm" />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl" role="dialog" aria-label="بحث">
        <div className="flex items-center gap-3 border-b border-[var(--line)] px-5 py-4">
          <ISearch className="h-5 w-5 text-[var(--muted)]" />
          <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث في الشرح والأسئلة والحلول…" className="flex-1 bg-transparent text-base outline-none" />
          <button onClick={onClose} className="text-xs text-[var(--muted)]">Esc</button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-3">
          {symHits.length > 0 && (
            <div className="mb-3 rounded-2xl border border-[var(--gold)] bg-[var(--gold-soft)] p-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[var(--ink-soft)]">
                <SymbolsIcon size={22} /> رموز مطابقة
              </div>
              <div className="flex flex-wrap gap-2">
                {symHits.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      onClose();
                      openSymbols(s.s);
                    }}
                    className="sym-chip"
                  >
                    <b dir="ltr">{s.s}</b>
                    <span>{s.ar}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {query.length < 2 && <p className="px-3 py-8 text-center text-sm text-[var(--muted)]">اكتب حرفين على الأقل للبحث…</p>}
          {query.length >= 2 && results.length === 0 && <p className="px-3 py-8 text-center text-sm text-[var(--muted)]">لا نتائج.</p>}
          <ul className="space-y-1.5">
            {results.map(({ d, snip }, i) => (
              <li key={i}>
                <a
                  onClick={onClose}
                  href={d.kind === "c" ? href.chapter(d.id, d.anchor) : href.qgroup(d.id, d.anchor)}
                  className="block rounded-2xl border border-transparent px-4 py-2.5 no-underline hover:border-[var(--brand)] hover:bg-[var(--surface-2)]"
                >
                  <div className="text-[14px] font-bold text-[var(--ink)]">{d.title}</div>
                  <div className="text-[11px] text-[var(--brand-2)]">{d.titleEn}</div>
                  <div className="mt-0.5 line-clamp-2 text-xs text-[var(--muted)]">{snip}</div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  لوحة الرموز السريعة (زر عائم)
 * ------------------------------------------------------------------ */
export function SymbolsSheet({ open, query, onClose }: { open: boolean; query: string; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <div className={`no-print fixed inset-0 z-[55] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={onClose} className={`absolute inset-0 bg-[#050d1c]/55 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <aside
        className={`absolute inset-y-0 start-0 flex w-[min(96vw,560px)] flex-col border-e border-[var(--line)] bg-[var(--bg)] shadow-2xl transition-transform duration-300 ${
          open ? "translate-x-0" : "ltr:-translate-x-full rtl:translate-x-full"
        }`}
        role="dialog"
        aria-label="قاموس الرموز"
      >
        <div className="flex items-center gap-3 border-b border-[var(--line)] bg-[var(--surface)] px-4 py-3">
          <SymbolsIcon size={44} />
          <div className="min-w-0 flex-1 leading-tight">
            <div className="font-display text-base font-extrabold">قاموس الرموز</div>
            <div className="latin text-[11px] text-[var(--muted)]">Quick symbol lookup</div>
          </div>
          <a href={href.symbols()} onClick={onClose} className="chip no-underline hover:border-[var(--gold)]">
            الصفحة الكاملة ↗
          </a>
          <button onClick={onClose} className="hdr-btn" aria-label="إغلاق">
            <IClose />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-8">{open && <Glossary compact initialQuery={query} autoFocus />}</div>
      </aside>
    </div>
  );
}

export function SymbolsFab({ onClick, hidden }: { onClick: () => void; hidden: boolean }) {
  if (hidden) return null;
  return (
    <button onClick={onClick} className="fab-sym no-print" aria-label="افتح قاموس الرموز">
      <SymbolsIcon size={38} />
      <span>معنى الرمز؟</span>
    </button>
  );
}
