import { useEffect, useMemo, useRef, useState } from "react";
import { BANKS, CHAPTERS, GROUPS, bankHtml, chapterHtml, href, type SubItem } from "@/lib/content";
import { openSymbols } from "@/lib/ui";
import { IArrow, IPrint } from "@/components/Icons";

interface Doc {
  kind: "c" | "q";
  id: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  desc?: string;
  qCount: number;
  subs: SubItem[];
  html: string;
  groupLabel?: string;
  sourceHtml?: string;
}

function useDoc(kind: "c" | "q", id: string): { doc: Doc | null; prev?: Doc; next?: Doc } {
  return useMemo(() => {
    const list = kind === "c" ? CHAPTERS : BANKS;
    const i = list.findIndex((x) => x.id === id);
    if (i < 0) return { doc: null };
    const mk = (x: (typeof list)[number]): Doc => {
      if (kind === "c") {
        const c = x as (typeof CHAPTERS)[number];
        const g = GROUPS.find((g) => g.id === c.group);
        return { kind, id: c.id, icon: c.icon, titleAr: c.titleAr, titleEn: c.titleEn, desc: c.desc, qCount: c.qCount, subs: c.subs, html: "", groupLabel: g ? `${g.ar} · ${g.sub}` : "" };
      }
      const b = x as (typeof BANKS)[number];
      return { kind, id: b.id, icon: b.icon, titleAr: b.titleAr, titleEn: b.titleEn, qCount: b.qCount, subs: b.subs, html: "", groupLabel: b.chapterAr, sourceHtml: b.sourceHtml };
    };
    const doc = mk(list[i]);
    doc.html = kind === "c" ? chapterHtml(list[i] as (typeof CHAPTERS)[number]) : bankHtml(list[i] as (typeof BANKS)[number]);
    return { doc, prev: i > 0 ? mk(list[i - 1]) : undefined, next: i < list.length - 1 ? mk(list[i + 1]) : undefined };
  }, [kind, id]);
}

export default function Reader({ kind, id, anchor }: { kind: "c" | "q"; id: string; anchor?: string }) {
  const { doc, prev, next } = useDoc(kind, id);
  const box = useRef<HTMLDivElement>(null);
  const [showSubs, setShowSubs] = useState(false);

  // التمرير إلى الموضع المطلوب
  useEffect(() => {
    if (!doc) return;
    if (!anchor) {
      window.scrollTo({ top: 0 });
      return;
    }
    const t = setTimeout(() => {
      const el = document.getElementById(anchor);
      if (el) {
        const art = el.closest("article.q") ?? el;
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        if (art.matches("article.q")) openArticle(art as HTMLElement, true);
      }
    }, 120);
    return () => clearTimeout(t);
  }, [doc, anchor]);

  const openArticle = (art: HTMLElement, open: boolean) => {
    art.classList.toggle("open", open);
    const b = art.querySelector<HTMLButtonElement>(".reveal-answer");
    if (b) {
      b.setAttribute("aria-expanded", String(open));
      b.textContent = open ? "إخفاء الحل" : "إظهار الحل";
    }
  };

  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    const chip = t.closest<HTMLElement>(".sym-chip");
    if (chip) {
      openSymbols(chip.dataset.sym ?? "");
      return;
    }
    const btn = t.closest<HTMLElement>(".reveal-answer");
    if (btn) {
      const art = btn.closest<HTMLElement>("article.q");
      if (art) openArticle(art, !art.classList.contains("open"));
    }
  };

  const toggleAll = (open: boolean) => {
    box.current?.querySelectorAll<HTMLElement>("article.q").forEach((a) => openArticle(a, open));
  };

  if (!doc)
    return (
      <div className="wrap py-24 text-center">
        <p className="text-lg">الصفحة غير موجودة.</p>
        <a href={href.home()}>العودة للرئيسية</a>
      </div>
    );

  const pageHref = (d: Doc) => (d.kind === "c" ? href.chapter(d.id) : href.qgroup(d.id));
  const jump = doc.subs.filter((s) => s.kind === "q" || s.kind === "h" || s.kind === "g");

  return (
    <div className="wrap py-8">
      <nav className="no-print mb-4 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
        <a href={href.home()} className="no-underline hover:text-[var(--brand-2)]">الرئيسية</a>
        <span>›</span>
        <a href={doc.kind === "c" ? href.home() + "" : href.qhome()} className="no-underline hover:text-[var(--brand-2)]">
          {doc.kind === "c" ? "المذكرة" : "أسئلة البنوك"}
        </a>
        <span>›</span>
        <span className="text-[var(--ink)]">{doc.titleAr}</span>
      </nav>

      <header className="relative overflow-hidden rounded-[26px] border border-[var(--line)] bg-gradient-to-l from-[var(--brand-soft)] to-[var(--surface)] p-5 shadow-sm sm:p-7">
        <div className="flex items-start gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[var(--surface)] text-3xl shadow" aria-hidden>{doc.icon}</span>
          <div className="min-w-0">
            {doc.groupLabel && <div className="text-xs font-bold text-[var(--brand-2)]">{doc.groupLabel}</div>}
            <h1 className="font-display text-2xl font-extrabold leading-snug sm:text-3xl">{doc.titleAr}</h1>
            <div className="latin text-sm text-[var(--muted)]">{doc.titleEn}</div>
            {doc.desc && <p className="mt-2 max-w-3xl text-[0.95rem] leading-8 text-[var(--ink-soft)]">{doc.desc}</p>}
            {doc.sourceHtml && <p className="mt-2 text-sm text-[var(--ink-soft)] [&_a]:text-[var(--brand-2)]" dangerouslySetInnerHTML={{ __html: doc.sourceHtml }} />}
          </div>
        </div>

        <div className="no-print mt-5 flex flex-wrap items-center gap-2">
          {doc.qCount > 0 && (
            <>
              <button onClick={() => toggleAll(true)} className="btn-accent rounded-full px-4 py-1.5 text-sm font-bold shadow">إظهار كل الحلول</button>
              <button onClick={() => toggleAll(false)} className="chip hover:border-[var(--brand)]">إخفاء الكل</button>
            </>
          )}
          <button onClick={() => openSymbols()} className="chip border-[var(--gold)] bg-[var(--gold-soft)] font-semibold hover:brightness-105">🔣 معنى الرموز</button>
          <button onClick={() => window.print()} className="chip hover:border-[var(--brand)]"><IPrint className="h-4 w-4" /> طباعة</button>
          {jump.length > 1 && (
            <button onClick={() => setShowSubs((s) => !s)} className="chip ms-auto hover:border-[var(--brand)]">
              {showSubs ? "إخفاء الفهرس" : `فهرس الصفحة (${jump.length})`}
            </button>
          )}
        </div>

        {showSubs && (
          <div className="no-print mt-4 grid max-h-72 gap-1.5 overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3 sm:grid-cols-2">
            {jump.map((s) => (
              <a key={s.id} href={doc.kind === "c" ? href.chapter(doc.id, s.id) : href.qgroup(doc.id, s.id)} className="rounded-lg px-3 py-1 text-[13px] leading-snug text-[var(--ink-soft)] no-underline hover:bg-[var(--surface-3)]">
                {s.ar}
              </a>
            ))}
          </div>
        )}
      </header>

      <div ref={box} onClick={onClick} className="prose-sci mt-6 max-w-4xl" dangerouslySetInnerHTML={{ __html: doc.html }} />

      <div className="no-print mt-12 grid max-w-4xl gap-3 sm:grid-cols-2">
        {prev ? (
          <a href={pageHref(prev)} className="card flex items-center gap-3 p-4 no-underline">
            <IArrow className="h-5 w-5 rotate-180 text-[var(--muted)]" />
            <span className="leading-snug"><span className="block text-xs text-[var(--muted)]">السابق</span><span className="font-bold text-[var(--ink)]">{prev.titleAr}</span></span>
          </a>
        ) : <span />}
        {next && (
          <a href={pageHref(next)} className="card flex items-center justify-between gap-3 p-4 no-underline">
            <span className="leading-snug"><span className="block text-xs text-[var(--muted)]">التالي</span><span className="font-bold text-[var(--ink)]">{next.titleAr}</span></span>
            <IArrow className="h-5 w-5 text-[var(--muted)]" />
          </a>
        )}
      </div>
    </div>
  );
}
