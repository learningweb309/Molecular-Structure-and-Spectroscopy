import { useEffect } from "react";
import { Glossary, TOTAL_SYMBOLS } from "@/components/Glossary";
import { SymbolsIcon } from "@/components/Icons";
import { SOLUTION_LEGEND, SYMBOL_CATS } from "@/data/symbols";

export function SymbolsPage({ cat }: { cat?: string }) {
  useEffect(() => window.scrollTo({ top: 0 }), []);
  return (
    <div className="wrap py-8">
      <header className="relative overflow-hidden rounded-[28px] border border-[var(--gold)] bg-gradient-to-br from-[var(--gold-soft)] via-[var(--surface)] to-[var(--brand-soft)] p-6 shadow-sm sm:p-9">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <SymbolsIcon size={96} />
          <div>
            <div className="latin text-[11px] font-bold uppercase tracking-[.22em] text-[var(--gold)]">Symbols Glossary</div>
            <h1 className="font-display text-3xl font-extrabold sm:text-4xl">قاموس الرموز الشامل</h1>
            <p className="mt-2 max-w-2xl text-[0.98rem] leading-8 text-[var(--ink-soft)]">
              كل رموز المنهج ومعانيها بالعربية والإنجليزية، مع الوحدة أو القيمة والقانون المرتبط بها. اضغط على أي بطاقة لنسخ الرمز.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="chip latin !border-[var(--gold)] font-bold">{TOTAL_SYMBOLS} symbols</span>
              <span className="chip latin font-bold">{SYMBOL_CATS.length} categories</span>
              <span className="chip">AR + EN</span>
            </div>
          </div>
        </div>
      </header>

      {/* دليل قراءة الحلول */}
      <section className="mt-8">
        <h2 className="font-display text-xl font-extrabold">كيف تقرأ الحلول؟</h2>
        <div className="latin mb-3 text-xs text-[var(--muted)]">Reading guide — the words you will see inside every solution</div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SOLUTION_LEGEND.map((l) => (
            <div key={l.tag} className="card p-3.5" style={{ borderColor: `hsl(${l.hue} 55% 70%)` }}>
              <div className="flex items-center gap-2">
                <span
                  className="grid h-9 w-9 place-items-center rounded-xl text-lg font-bold"
                  style={{ background: `hsl(${l.hue} 75% 92%)`, color: `hsl(${l.hue} 60% 28%)` }}
                  aria-hidden
                >
                  {l.icon}
                </span>
                <div className="leading-tight">
                  <div className="font-display text-[0.95rem] font-extrabold">{l.tag}</div>
                  <div className="latin text-[11px] text-[var(--muted)]">{l.tagEn}</div>
                </div>
              </div>
              <p className="mt-2 text-[0.84rem] leading-7 text-[var(--ink-soft)]">{l.ar}</p>
              <p className="latin text-[0.78rem] leading-6 text-[var(--muted)]" dir="ltr">{l.en}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <Glossary initialCat={cat && SYMBOL_CATS.some((c) => c.id === cat) ? cat : "all"} />
      </section>
    </div>
  );
}
