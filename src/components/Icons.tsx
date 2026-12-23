import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = (p: P): P => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  ...p,
});

export const IList = (p: P) => (
  <svg {...base(p)} className={p.className ?? "h-5 w-5"}>
    <path d="M8 6h12M8 12h12M8 18h12" />
    <circle cx="4" cy="6" r="1" fill="currentColor" />
    <circle cx="4" cy="12" r="1" fill="currentColor" />
    <circle cx="4" cy="18" r="1" fill="currentColor" />
  </svg>
);
export const ISearch = (p: P) => (
  <svg {...base(p)} className={p.className ?? "h-5 w-5"}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-3.6-3.6" />
  </svg>
);
export const IMoon = (p: P) => (
  <svg {...base(p)} className={p.className ?? "h-5 w-5"}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </svg>
);
export const ISun = (p: P) => (
  <svg {...base(p)} className={p.className ?? "h-5 w-5"}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
export const IClose = (p: P) => (
  <svg {...base(p)} strokeWidth={2} className={p.className ?? "h-5 w-5"}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const IChevron = (p: P) => (
  <svg {...base(p)} strokeWidth={2} className={p.className ?? "h-4 w-4"}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);
export const IArrow = (p: P) => (
  <svg {...base(p)} strokeWidth={2} className={p.className ?? "h-4 w-4"}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const IPrint = (p: P) => (
  <svg {...base(p)} className={p.className ?? "h-5 w-5"}>
    <path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" />
    <rect x="7" y="14" width="10" height="7" rx="1" />
  </svg>
);

/** أيقونة الرموز الشاملة */
export function SymbolsIcon({ size = 40 }: { size?: number }) {
  return (
    <span
      className="sym-icon"
      style={{ width: size, height: size, fontSize: size * 0.62 }}
      aria-hidden="true"
      dir="ltr"
    >
      <span className="s1">λ</span>
      <span className="s3">Ω</span>
      <span className="s2">ħ</span>
    </span>
  );
}

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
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

export function Author({ variant = "hero" }: { variant?: "hero" | "footer" }) {
  const hero = variant === "hero";
  return (
    <div
      dir="ltr"
      lang="en"
      className={`latin inline-flex items-center gap-3.5 rounded-2xl border px-4 py-2.5 backdrop-blur ${
        hero ? "border-white/20 bg-white/10 text-white" : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-sm"
      }`}
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#f0c15e] to-[#d9a43a] text-[15px] font-bold tracking-wide text-[#0b1d3a] ring-2 ring-white/30">
        SM
      </span>
      <span className="flex flex-col leading-tight">
        <span className={`text-[10.5px] font-semibold uppercase tracking-[.22em] ${hero ? "text-[#7cf0dc]" : "text-[var(--brand-2)]"}`}>
          Created by
        </span>
        <span className="font-display text-[17px] font-bold tracking-tight">Shrouk Montaser Moawad</span>
        <span className={`text-[11.5px] ${hero ? "text-white/85" : "text-[var(--muted)]"}`}>
          Faculty of Science · Beni-Suef University
        </span>
      </span>
    </div>
  );
}
