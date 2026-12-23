import { useEffect, useMemo, useRef, useState } from "react";
import { SYMBOL_CATS, type Sym } from "@/data/symbols";
import { useLang } from "@/lib/ui";
import { ISearch } from "./Icons";

export const TOTAL_SYMBOLS = SYMBOL_CATS.reduce((n, c) => n + c.items.length, 0);

const hay = (s: Sym) => [s.s, s.ar, s.en, s.u, s.eq, s.note, ...(s.tok ?? [])].filter(Boolean).join(" ").toLowerCase();

function SymCard({ sym, hue }: { sym: Sym; hue: number }) {
  const mode = useLang();
  const [copied, setCopied] = useState(false);
  const len = [...sym.s].length;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sym.s);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* ignore */
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="sym-card"
      style={{ ["--h" as string]: hue }}
      title="اضغط لنسخ الرمز · Click to copy"
    >
      {copied && <span className="sym-copied">تم النسخ ✓</span>}
      <div className={`sym-tile ${len > 14 ? "xlong" : len > 5 ? "long" : ""}`}>{sym.s}</div>
      <div className="min-w-0">
        {mode !== "en" && <div className="sym-ar">{sym.ar}</div>}
        {mode !== "ar" && (
          <div className="sym-en" dir="ltr">
            {sym.en}
          </div>
        )}
        <div className="sym-meta">
          {sym.u && (
            <span className="sym-pill u" dir="ltr">
              {sym.u}
            </span>
          )}
          {sym.eq && (
            <span className="sym-pill eq" dir="ltr">
              {sym.eq}
            </span>
          )}
          {sym.note && mode !== "en" && <span className="sym-note">{sym.note}</span>}
        </div>
      </div>
    </button>
  );
}

interface Props {
  compact?: boolean;
  initialQuery?: string;
  initialCat?: string;
  autoFocus?: boolean;
}

export function Glossary({ compact = false, initialQuery = "", initialCat = "all", autoFocus = false }: Props) {
  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState(initialCat);
  const inp = useRef<HTMLInputElement>(null);

  useEffect(() => setQ(initialQuery), [initialQuery]);
  useEffect(() => setCat(initialCat), [initialCat]);
  useEffect(() => {
    if (autoFocus) inp.current?.focus();
  }, [autoFocus]);

  const query = q.trim().toLowerCase();
  const cats = useMemo(
    () =>
      SYMBOL_CATS.filter((c) => cat === "all" || c.id === cat)
        .map((c) => ({ ...c, items: query ? c.items.filter((i) => hay(i).includes(query)) : c.items }))
        .filter((c) => c.items.length),
    [cat, query]
  );
  const shown = cats.reduce((n, c) => n + c.items.length, 0);

  return (
    <div>
      <div className={`${compact ? "" : "sticky top-[68px] z-30 -mx-4 px-4 sm:-mx-6 sm:px-6"} bg-[var(--bg)]/95 pb-3 pt-3 backdrop-blur`}>
        <label className="flex h-12 items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 shadow-sm focus-within:border-[var(--gold)]">
          <ISearch className="h-5 w-5 text-[var(--muted)]" />
          <input
            ref={inp}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث عن رمز أو معنى أو وحدة…  (λ · ثابت بلانك · cm⁻¹ · Rydberg)"
            className="min-w-0 flex-1 bg-transparent text-[0.95rem] outline-none placeholder:text-[var(--muted)]"
          />
          {q && (
            <button onClick={() => setQ("")} className="text-xs text-[var(--muted)] hover:text-[var(--ink)]">
              مسح
            </button>
          )}
          <span className="latin rounded-full bg-[var(--surface-3)] px-2.5 text-xs font-semibold text-[var(--ink-soft)]">
            {shown}
          </span>
        </label>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          <button className={`glo-cat-btn ${cat === "all" ? "on" : ""}`} onClick={() => setCat("all")}>
            ✦ الكل <span className="latin text-[11px] opacity-70">{TOTAL_SYMBOLS}</span>
          </button>
          {SYMBOL_CATS.map((c) => (
            <button key={c.id} className={`glo-cat-btn ${cat === c.id ? "on" : ""}`} onClick={() => setCat(c.id)}>
              <span aria-hidden>{c.icon}</span>
              {c.ar}
            </button>
          ))}
        </div>
      </div>

      {cats.length === 0 && (
        <div className="card mt-6 p-10 text-center text-[var(--muted)]">لا توجد رموز مطابقة لـ «{q}» — جرّب كلمة أخرى.</div>
      )}

      <div className="mt-3 space-y-9">
        {cats.map((c) => (
          <section key={c.id} id={`cat-${c.id}`} style={{ scrollMarginTop: 150 }}>
            <header className="mb-3 flex flex-wrap items-center gap-3">
              <span
                className="grid h-10 w-10 place-items-center rounded-xl text-xl"
                style={{ background: `hsl(${c.hue} 70% 92%)`, color: `hsl(${c.hue} 60% 28%)` }}
                aria-hidden
              >
                {c.icon}
              </span>
              <div className="leading-tight">
                <h2 className="font-display text-lg font-extrabold">{c.ar}</h2>
                <div className="latin text-xs text-[var(--muted)]">{c.en}</div>
              </div>
              <span className="chip latin ms-auto">{c.items.length}</span>
            </header>
            <div className="glo-grid">
              {c.items.map((it, i) => (
                <SymCard key={c.id + i + it.s} sym={it} hue={c.hue} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
