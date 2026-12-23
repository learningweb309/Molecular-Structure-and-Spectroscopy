import { useEffect, useMemo, useRef, useState } from "react";
import { chapters, qGroups, search } from "../lib/data";
import { href } from "../lib/router";
import { Icon } from "./Layout";

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) {
      setQ("");
      setTimeout(() => ref.current?.focus(), 50);
      const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
      window.addEventListener("keydown", k);
      return () => window.removeEventListener("keydown", k);
    }
  }, [open, onClose]);

  const hits = useMemo(() => (open ? search(q) : []), [q, open]);

  if (!open) return null;
  const label = (h: (typeof hits)[number]) => {
    if (h.scope === "home") {
      const c = chapters.find((x) => x.id === h.c);
      return c ? `${c.num} · ${c.titleAr}` : "";
    }
    const g = qGroups.find((x) => x.id === h.c);
    return g ? `أسئلة البورات · ${g.titleAr}` : "";
  };
  const link = (h: (typeof hits)[number]) => (h.scope === "home" ? href.chapter(h.c, h.s ?? undefined) : href.qgroup(h.c, h.s ?? undefined));

  return (
    <div className="no-print fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[10vh]">
      <div onClick={onClose} className="absolute inset-0 bg-[#050d1c]/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[var(--line)] px-5 py-4">
          <Icon.search className="h-5 w-5 text-[var(--brand-2)]" />
          <input
            ref={ref}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث عن موضوع أو مصطلح أو سؤال… (مثال: دوبلر، Hamiltonian، قانون بير)"
            className="flex-1 bg-transparent text-base text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
          />
          <button onClick={onClose} className="rounded-lg border border-[var(--line)] px-2 py-0.5 text-xs text-[var(--muted)]">Esc</button>
        </div>
        <div className="max-h-[56vh] overflow-y-auto p-2">
          {q.trim().length < 2 && <p className="px-4 py-8 text-center text-sm text-[var(--muted)]">اكتب كلمتين على الأقل للبحث في المذكرة وفي أسئلة البورات.</p>}
          {q.trim().length >= 2 && hits.length === 0 && <p className="px-4 py-8 text-center text-sm text-[var(--muted)]">لا توجد نتائج مطابقة.</p>}
          {hits.map((h, i) => (
            <a key={i} href={link(h)} onClick={onClose} className="flex items-start gap-3 rounded-2xl px-4 py-3 no-underline transition hover:bg-[var(--surface-3)]">
              <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--brand-soft)] text-xs text-[var(--brand-2)]">{h.k === "q" ? "؟" : h.k === "c" ? "📖" : "§"}</span>
              <span className="min-w-0">
                <span className="block text-[14.5px] font-semibold text-[var(--ink)]">{h.t}</span>
                <span className="block text-[11.5px] font-medium text-[var(--brand-2)]">{label(h)}</span>
                {h.x && <span className="mt-0.5 line-clamp-2 block text-[12.5px] text-[var(--muted)]" dir="auto">{h.x.slice(0, 170)}</span>}
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
