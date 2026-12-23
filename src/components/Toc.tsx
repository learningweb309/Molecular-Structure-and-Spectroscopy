import { useEffect, useMemo, useState } from "react";
import { chapterGroups, chapters, qGroups, refs } from "../lib/data";
import { href, type Route } from "../lib/router";
import { Icon } from "./Layout";

type Tab = "notes" | "questions";

export function Toc({ open, onClose, route }: { open: boolean; onClose: () => void; route: Route }) {
  const area: Tab = route.page === "qgroup" || route.page === "qhome" ? "questions" : "notes";
  const [tab, setTab] = useState<Tab>(area);
  const [expanded, setExpanded] = useState<string | null>(null);

  const currentId = route.page === "chapter" || route.page === "qgroup" ? route.id : null;
  useEffect(() => {
    if (open) {
      setTab(area);
      setExpanded(currentId);
    }
  }, [open, area, currentId]);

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

  const byGroup = useMemo(() => chapterGroups.map((g) => ({ g, items: chapters.filter((c) => c.group === g.id) })), []);

  const toggle = (id: string) => setExpanded((e) => (e === id ? null : id));

  return (
    <div className={`no-print fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={onClose} className={`absolute inset-0 bg-[#050d1c]/60 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <aside
        role="dialog"
        aria-label="محتويات الموقع"
        className={`absolute inset-y-0 right-0 flex w-[min(92vw,420px)] flex-col border-l border-[var(--line)] bg-[var(--surface)] shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between gap-3 bg-gradient-to-l from-[var(--navy)] to-[var(--navy-2)] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10"><Icon.list /></span>
            <div className="leading-tight">
              <div className="font-display text-lg font-extrabold">المحتويات</div>
              <div className="text-xs text-white/85">اختر موضوعًا وسيظهر وحده في الصفحة</div>
            </div>
          </div>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition hover:bg-white/20" aria-label="إغلاق"><Icon.close /></button>
        </div>

        <div className="grid grid-cols-2 gap-1 border-b border-[var(--line)] bg-[var(--surface-2)] p-2">
          {([["notes", "📚 المذكرة"], ["questions", "❓ أسئلة البورات"]] as [Tab, string][]).map(([id, label]) => (
            <button key={id} onClick={() => { setTab(id); setExpanded(null); }} className={`rounded-xl py-2 text-sm font-bold transition ${tab === id ? "bg-[var(--surface)] text-[var(--brand-2)] shadow" : "text-[var(--muted)] hover:text-[var(--ink)]"}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          {tab === "notes" && (
            <>
              <a href={href.home()} onClick={onClose} className="mb-2 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--ink-soft)] no-underline hover:bg-[var(--surface-3)]">🏠 الصفحة الرئيسية</a>
              {byGroup.map(({ g, items }) => (
                <div key={g.id} className="mb-3">
                  <div className="px-3 pb-1 pt-2">
                    <div className="font-display text-[13px] font-extrabold text-[var(--brand-2)]">{g.ar} <span className="font-medium text-[var(--muted)]">· {g.sub}</span></div>
                  </div>
                  {items.map((c) => {
                    const isOpen = expanded === c.id;
                    const active = currentId === c.id && route.page === "chapter";
                    const hasSubs = c.subs.length > 1 || (c.subs.length === 1 && c.subs[0].kind === "h");
                    return (
                      <div key={c.id} className="mb-0.5">
                        <div className={`flex items-stretch rounded-xl transition ${active ? "bg-[var(--brand-soft)]" : "hover:bg-[var(--surface-3)]"}`}>
                          <a href={href.chapter(c.id)} onClick={onClose} className="flex flex-1 items-center gap-3 px-3 py-2 no-underline">
                            <span className={`latin grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-bold ${active ? "bg-[var(--accent-strong)] text-[var(--on-accent)]" : "bg-[var(--surface-3)] text-[var(--ink-soft)]"}`}>{c.num}</span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[14px] font-semibold leading-snug text-[var(--ink)]">{c.titleAr}</span>
                              {c.qCount > 0 && <span className="text-[11px] text-[var(--muted)]">{c.qCount} سؤالًا محلولًا</span>}
                            </span>
                          </a>
                          {hasSubs && (
                            <button onClick={() => toggle(c.id)} aria-label="عرض الأقسام الفرعية" className="grid w-9 place-items-center text-[var(--muted)]">
                              <Icon.chevron className={`h-4 w-4 transition ${isOpen ? "rotate-180" : ""}`} />
                            </button>
                          )}
                        </div>
                        {isOpen && hasSubs && (
                          <ul className="mb-1 me-5 mt-1 space-y-0.5 border-r-2 border-[var(--line)] pe-2">
                            {c.subs.map((s) => (
                              <li key={s.id}>
                                <a href={href.chapter(c.id, s.id)} onClick={onClose} className="block rounded-lg px-3 py-1.5 text-[13px] leading-snug text-[var(--ink-soft)] no-underline hover:bg-[var(--surface-3)] hover:text-[var(--brand-2)]">
                                  {s.ar}
                                </a>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
              <a href={href.refs()} onClick={onClose} className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--ink-soft)] no-underline hover:bg-[var(--surface-3)]">📎 المراجع والملفات الأصلية <span className="text-xs text-[var(--muted)]">({refs.length})</span></a>
            </>
          )}

          {tab === "questions" && (
            <>
              <a href={href.qhome()} onClick={onClose} className="mb-2 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--ink-soft)] no-underline hover:bg-[var(--surface-3)]">🏠 صفحة أسئلة البورات</a>
              {qGroups.map((g) => {
                const active = route.page === "qgroup" && route.id === g.id;
                return (
                  <a key={g.id} href={href.qgroup(g.id)} onClick={onClose} className={`mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 no-underline transition ${active ? "bg-[var(--brand-soft)]" : "hover:bg-[var(--surface-3)]"}`}>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--surface-3)] text-lg">{g.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-semibold leading-snug text-[var(--ink)]">{g.titleAr}</span>
                      <span className="text-[11px] text-[var(--muted)]">{g.qCount} سؤالًا</span>
                    </span>
                  </a>
                );
              })}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
