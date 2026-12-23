import { useEffect } from "react";
import { BANKS, href } from "@/lib/content";

export default function QHome() {
  useEffect(() => window.scrollTo({ top: 0 }), []);
  return (
    <div className="wrap py-10">
      <h1 className="font-display text-3xl font-extrabold">أسئلة البنوك</h1>
      <div className="latin mb-8 text-sm text-[var(--muted)]">Review questions & problems — every solution is structured (Given · Required · Solution)</div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BANKS.map((b) => (
          <a key={b.id} href={href.qgroup(b.id)} className="card flex flex-col gap-2 p-5 no-underline">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--brand-soft)] text-2xl" aria-hidden>{b.icon}</span>
              <span className="chip latin ms-auto !px-2.5 text-[11px] font-bold">{b.qCount} Q</span>
            </div>
            <span className="font-display text-[1.02rem] font-extrabold leading-snug text-[var(--ink)]">{b.titleAr}</span>
            <span className="latin text-xs text-[var(--muted)]">{b.titleEn}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
