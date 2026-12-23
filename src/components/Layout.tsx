import type { ReactNode } from "react";
import type { LangMode } from "../lib/router";
import { href } from "../lib/router";

export const Icon = {
  list: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={p.className ?? "h-5 w-5"} aria-hidden>
      <path d="M8 6h12M8 12h12M8 18h12" />
      <circle cx="4" cy="6" r="1" fill="currentColor" />
      <circle cx="4" cy="12" r="1" fill="currentColor" />
      <circle cx="4" cy="18" r="1" fill="currentColor" />
    </svg>
  ),
  search: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={p.className ?? "h-5 w-5"} aria-hidden>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-3.6-3.6" />
    </svg>
  ),
  moon: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={p.className ?? "h-5 w-5"} aria-hidden>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
  ),
  sun: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={p.className ?? "h-5 w-5"} aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  ),
  chevron: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={p.className ?? "h-4 w-4"} aria-hidden>
      <path d="m6 9 6 6 6-6" />
    </svg>
  ),
  close: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={p.className ?? "h-5 w-5"} aria-hidden>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  ),
  arrow: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={p.className ?? "h-4 w-4"} aria-hidden>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  ),
  print: (p: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={p.className ?? "h-5 w-5"} aria-hidden>
      <path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" />
      <rect x="7" y="14" width="10" height="7" rx="1" />
    </svg>
  ),
};

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#12305a" />
          <stop offset="1" stopColor="#0b7f73" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#lg)" />
      <circle cx="24" cy="24" r="3.6" fill="#f0c15e" />
      <ellipse cx="24" cy="24" rx="16" ry="6" fill="none" stroke="#7cf0dc" strokeWidth="1.5" />
      <ellipse cx="24" cy="24" rx="16" ry="6" fill="none" stroke="#dff7f1" strokeWidth="1.2" transform="rotate(60 24 24)" />
      <ellipse cx="24" cy="24" rx="16" ry="6" fill="none" stroke="#f0c15e" strokeWidth="1.2" transform="rotate(120 24 24)" />
    </svg>
  );
}

export function Credit({ variant = "hero" }: { variant?: "hero" | "footer" }) {
  const dark = variant === "hero";
  return (
    <div
      dir="ltr"
      lang="en"
      className={`latin inline-flex items-center gap-3.5 rounded-2xl border px-4 py-2.5 backdrop-blur ${
        dark ? "border-white/20 bg-white/10 text-white" : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-sm"
      }`}
    >
      <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#f0c15e] to-[#d9a43a] text-[15px] font-bold tracking-wide text-[#0b1d3a] shadow-inner ring-2 ring-white/30">
        SM
      </span>
      <span className="flex flex-col leading-tight">
        <span className={`text-[10.5px] font-semibold uppercase tracking-[.22em] ${dark ? "text-[#7cf0dc]" : "text-[var(--brand-2)]"}`}>Created by</span>
        <span className="font-display text-[17px] font-bold tracking-tight">Shrouk Montaser Moawad</span>
        <span className={`text-[11.5px] ${dark ? "text-white/70" : "text-[var(--muted)]"}`}>Faculty of Science · Beni-Suef University</span>
      </span>
    </div>
  );
}

const MODES: { id: LangMode; label: string; title: string }[] = [
  { id: "both", label: "ع + EN", title: "عرض العربية والإنجليزية" },
  { id: "ar", label: "ع", title: "عرض العربية فقط" },
  { id: "en", label: "EN", title: "English only" },
];

export function Header(props: {
  area: "notes" | "questions" | "other";
  mode: LangMode;
  setMode: (m: LangMode) => void;
  dark: boolean;
  setDark: (d: boolean) => void;
  onToc: () => void;
  onSearch: () => void;
}) {
  const { area, mode, setMode, dark, setDark, onToc, onSearch } = props;
  const tab = (active: boolean) =>
    `rounded-full px-4 py-1.5 text-sm font-semibold transition ${
      active ? "bg-[var(--navy-2)] text-white shadow dark:bg-[var(--brand)] dark:text-[#04222a]" : "text-[var(--ink-soft)] hover:bg-[var(--surface-3)]"
    }`;
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center gap-3 px-4 sm:px-6">
        <a href={href.home()} className="flex min-w-0 items-center gap-3 no-underline">
          <Logo size={40} />
          <span className="hidden min-w-0 flex-col leading-tight sm:flex">
            <span className="font-display text-[15px] font-extrabold text-[var(--ink)]">البنية الجزيئية والطيفية</span>
            <span className="latin truncate text-[11px] font-medium tracking-wide text-[var(--muted)]">Molecular Structure &amp; Spectroscopy</span>
          </span>
        </a>

        <nav className="mx-2 hidden items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1 lg:flex">
          <a href={href.home()} className={tab(area === "notes")}>المذكرة</a>
          <a href={href.qhome()} className={tab(area === "questions")}>أسئلة البورات</a>
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <button onClick={onSearch} className="flex h-10 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 text-sm text-[var(--muted)] transition hover:border-[var(--brand)] sm:min-w-[190px]" aria-label="بحث">
            <Icon.search className="h-[18px] w-[18px]" />
            <span className="hidden sm:inline">ابحث في المذكرة…</span>
            <kbd className="latin ms-auto hidden rounded border border-[var(--line)] px-1.5 text-[10px] md:inline">Ctrl K</kbd>
          </button>

          <div className="hidden items-center rounded-full border border-[var(--line)] bg-[var(--surface)] p-0.5 md:flex" role="group" aria-label="لغة العرض">
            {MODES.map((m) => (
              <button
                key={m.id}
                title={m.title}
                onClick={() => setMode(m.id)}
                className={`latin h-8 rounded-full px-3 text-[12px] font-bold transition ${
                  mode === m.id ? "bg-[var(--brand)] text-white dark:text-[#04222a]" : "text-[var(--ink-soft)] hover:bg-[var(--surface-3)]"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button onClick={() => setDark(!dark)} className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-soft)] transition hover:border-[var(--brand)]" aria-label="تبديل الوضع الداكن" title={dark ? "الوضع الفاتح" : "الوضع الداكن"}>
            {dark ? <Icon.sun /> : <Icon.moon />}
          </button>

          <button onClick={onToc} className="flex h-10 items-center gap-2 rounded-full bg-gradient-to-l from-[var(--navy-2)] to-[var(--brand-2)] px-4 text-sm font-bold text-white shadow-md transition hover:brightness-110" aria-label="فتح قائمة المحتويات">
            <Icon.list />
            <span>المحتويات</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="no-print mt-20 border-t border-[var(--line)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 py-10 md:flex-row">
        <div className="flex items-center gap-3">
          <Logo size={44} />
          <div className="leading-tight">
            <div className="font-display text-lg font-extrabold">البنية الجزيئية والطيفية</div>
            <div className="latin text-xs text-[var(--muted)]">Molecular Structure and Spectroscopy · 2024–2025</div>
            <div className="text-xs text-[var(--muted)]">جامعة بني سويف · كلية العلوم · مذكرة تعليمية ثنائية اللغة</div>
          </div>
        </div>
        <Credit variant="footer" />
      </div>
      <div className="border-t border-[var(--line)] py-3 text-center text-xs text-[var(--muted)]">
        المحتوى مبنيّ على كتاب المقرر وملفات الامتحانات · الترجمة والحلول للمراجعة والتعلّم
      </div>
    </footer>
  );
}

export function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`mx-auto max-w-7xl px-4 sm:px-6 ${className}`}>{children}</section>;
}
