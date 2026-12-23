import { useEffect } from "react";
import { BANKS, CHAPTERS, GROUPS, REFS, href } from "@/lib/content";
import { SYMBOL_CATS } from "@/data/symbols";
import { Author, SymbolsIcon } from "@/components/Icons";
import { TOTAL_SYMBOLS } from "@/components/Glossary";
import { openSymbols } from "@/lib/ui";

const TOTAL_Q = CHAPTERS.reduce((n, c) => n + c.qCount, 0) + BANKS.reduce((n, b) => n + b.qCount, 0);

function HeroOrbit() {
  return (
    <svg viewBox="0 0 430 340" className="floaty h-full w-full" aria-hidden="true">
      <g fill="none" strokeWidth="1.4">
        <ellipse cx="215" cy="170" rx="150" ry="52" stroke="#7cf0dc" opacity=".7" className="orbit-a" />
        <ellipse cx="215" cy="170" rx="150" ry="52" stroke="#f0c15e" opacity=".8" transform="rotate(60 215 170)" className="orbit-b" />
        <ellipse cx="215" cy="170" rx="150" ry="52" stroke="#dff7f1" opacity=".5" transform="rotate(120 215 170)" className="orbit-a" />
      </g>
      <circle cx="215" cy="170" r="16" fill="#f0c15e" />
      <circle cx="215" cy="170" r="30" fill="#f0c15e" opacity=".15" />
      <g fontFamily="STIX Two Text, serif" fontSize="22" fill="#dff7f1" opacity=".9">
        <text x="40" y="60">λ</text>
        <text x="360" y="90">ν̃</text>
        <text x="60" y="290">ħω</text>
        <text x="340" y="290">ψ</text>
        <text x="190" y="40">ΔE</text>
      </g>
    </svg>
  );
}

const PREVIEW = ["λ", "ν̃", "ħ", "ψ", "Δ", "μ", "B", "J", "Ĥ", "τ", "ω", "∝"];

export default function Home({ anchor }: { anchor?: string }) {
  useEffect(() => {
    if (!anchor) {
      window.scrollTo({ top: 0 });
      return;
    }
    const t = setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return () => clearTimeout(t);
  }, [anchor]);

  return (
    <div>
      {/* ===== Hero ===== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#06142a] via-[#0b2a4d] to-[#0a5c5e] text-white">
        <div className="pointer-events-none absolute -top-24 start-1/3 h-72 w-72 rounded-full bg-[#2dd4bf]/20 blur-3xl" />
        <div className="wrap relative grid items-center gap-8 py-14 md:grid-cols-[1.25fr_1fr] md:py-20">
          <div className="fade-up">
            <span className="latin inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-semibold tracking-widest text-[#7cf0dc]">
              BILINGUAL STUDY NOTES · AR + EN
            </span>
            <h1 className="font-display mt-5 text-4xl font-extrabold leading-[1.25] sm:text-5xl">
              البنية الجزيئية <span className="text-[#f0c15e]">والطيفية</span>
            </h1>
            <p className="latin mt-1 text-xl font-medium text-white/80 sm:text-2xl">Molecular Structure & Spectroscopy</p>
            <p className="mt-5 max-w-xl text-[1.02rem] leading-8 text-white/85">
              مذكرة تفاعلية ثنائية اللغة: شرح مبسّط، ترجمة، وحلول مسائل وامتحانات <b>منظَّمة</b> — المعطيات ثم المطلوب ثم الحل خطوة بخطوة — مع قاموس شامل لكل رموز المنهج.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={href.chapter(CHAPTERS[0].id)} className="rounded-full bg-[#f0c15e] px-6 py-3 font-bold text-[#0b1d3a] no-underline shadow-lg transition hover:brightness-105">
                ابدأ المذكرة
              </a>
              <a href={href.symbols()} className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 py-1.5 pe-5 ps-2 font-bold text-white no-underline backdrop-blur transition hover:bg-white/20">
                <SymbolsIcon size={36} /> قاموس الرموز
              </a>
              <a href={href.qhome()} className="rounded-full border border-white/30 bg-white/5 px-6 py-3 font-semibold text-white no-underline transition hover:bg-white/15">
                أسئلة البنوك
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {[
                [CHAPTERS.length + "", "درس وفصل"],
                [TOTAL_Q + "", "سؤال محلول"],
                [TOTAL_SYMBOLS + "", "رمز مشروح"],
              ].map(([n, l]) => (
                <div key={l} className="rounded-2xl border border-white/15 bg-white/10 px-5 py-2.5 backdrop-blur">
                  <div className="latin font-display text-2xl font-extrabold text-[#7cf0dc]">{n}</div>
                  <div className="text-xs text-white/80">{l}</div>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <Author />
            </div>
          </div>
          <div className="hidden h-[340px] md:block">
            <HeroOrbit />
          </div>
        </div>
      </section>

      {/* ===== قاموس الرموز — بطاقة بارزة ===== */}
      <section className="wrap -mt-8 relative z-10">
        <div className="relative overflow-hidden rounded-[28px] border border-[var(--gold)] bg-[var(--surface)] p-5 shadow-xl sm:p-7">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[var(--gold-soft)] via-transparent to-transparent" />
          <div className="relative grid items-center gap-6 md:grid-cols-[auto_1fr_auto]">
            <SymbolsIcon size={92} />
            <div>
              <div className="latin text-[11px] font-bold uppercase tracking-[.22em] text-[var(--gold)]">New · Symbols Glossary</div>
              <h2 className="font-display mt-1 text-2xl font-extrabold">قاموس الرموز الشامل</h2>
              <p className="mt-1 max-w-2xl text-[0.95rem] leading-8 text-[var(--ink-soft)]">
                كل رمز في المنهج في مكان واحد: <b>الرمز ← معناه بالعربي والإنجليزي ← وحدته أو قيمته ← قانونه</b>. مقسّم إلى {SYMBOL_CATS.length} أقسام مرتّبة ومع بحث فوري.
              </p>
              <div className="latin mt-3 flex flex-wrap gap-2" dir="ltr">
                {PREVIEW.map((s) => (
                  <button
                    key={s}
                    onClick={() => openSymbols(s)}
                    style={{ fontFamily: "var(--font-math)" }}
                    className="grid h-10 min-w-10 place-items-center rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-2 text-lg font-bold text-[var(--math)] transition hover:-translate-y-0.5 hover:border-[var(--gold)]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <a href={href.symbols()} className="btn-accent rounded-full px-7 py-3 text-center font-bold no-underline shadow-md transition hover:brightness-110">
                افتح القاموس الكامل
              </a>
              <button onClick={() => openSymbols()} className="rounded-full border border-[var(--line)] px-7 py-2 text-sm font-semibold text-[var(--ink-soft)] transition hover:border-[var(--gold)]">
                بحث سريع
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ===== المحتويات ===== */}
      <section id="contents" className="wrap mt-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-extrabold">المحتويات</h2>
            <div className="latin text-sm text-[var(--muted)]">Table of Contents</div>
          </div>
        </div>

        <div className="space-y-12">
          {/* الرموز كأول عنصر في المحتويات */}
          <div>
            <div className="mb-4 flex items-baseline gap-3 border-b border-[var(--line)] pb-2">
              <span className="font-display text-xl font-extrabold text-[var(--brand-2)]">مرجع سريع</span>
              <span className="latin text-xs text-[var(--muted)]">Quick Reference</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <a href={href.symbols()} className="card flex gap-4 border-[var(--gold)] bg-[var(--gold-soft)] p-5 no-underline">
                <SymbolsIcon size={56} />
                <span className="min-w-0 leading-snug">
                  <span className="block font-display text-[1.05rem] font-extrabold text-[var(--ink)]">الرموز ومعانيها</span>
                  <span className="latin block text-xs text-[var(--muted)]">Symbols Glossary</span>
                  <span className="mt-2 block text-sm text-[var(--ink-soft)]">{TOTAL_SYMBOLS} رمزًا: ثوابت، إشعاع، كمّ، دوران، اهتزاز، رياضيات…</span>
                </span>
              </a>
            </div>
          </div>

          {GROUPS.map((g) => (
            <div key={g.id}>
              <div className="mb-4 flex flex-wrap items-baseline gap-x-3 border-b border-[var(--line)] pb-2">
                <span className="font-display text-xl font-extrabold text-[var(--brand-2)]">{g.ar}</span>
                <span className="text-sm text-[var(--ink-soft)]">{g.sub}</span>
                <span className="latin ms-auto text-xs text-[var(--muted)]">{g.en}</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {CHAPTERS.filter((c) => c.group === g.id).map((c) => (
                  <a key={c.id} href={href.chapter(c.id)} className="card flex flex-col gap-2 p-5 no-underline">
                    <div className="flex items-start gap-3">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--brand-soft)] text-2xl" aria-hidden>
                        {c.icon}
                      </span>
                      <span className="min-w-0 leading-snug">
                        <span className="block font-display text-[1.02rem] font-extrabold text-[var(--ink)]">{c.titleAr}</span>
                        <span className="latin block text-xs text-[var(--muted)]">{c.titleEn}</span>
                      </span>
                      {c.qCount > 0 && <span className="chip latin ms-auto shrink-0 !px-2.5 text-[11px] font-bold">{c.qCount} Q</span>}
                    </div>
                    <p className="line-clamp-3 text-[0.88rem] leading-7 text-[var(--ink-soft)]">{c.desc}</p>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== شكل الحل الجديد ===== */}
      <section className="wrap mt-20">
        <div className="mb-6">
          <h2 className="font-display text-3xl font-extrabold">كيف ستبدو الحلول؟</h2>
          <div className="latin text-sm text-[var(--muted)]">Every solution: Given → Required → Step-by-step</div>
        </div>
        <div className="card prose-sci grid gap-4 p-4 md:grid-cols-2 md:p-6">
          <div className="sol-panel sol-ar" dir="rtl">
            <div className="sol-tag"><span>مثال بالعربية</span></div>
            <div className="gcard gcard-given">
              <div className="gcard-head"><span className="gcard-ico">📋</span>المعطيات</div>
              <ul className="gv-list">
                <li><span className="gv-sym">λ</span><span className="gv-name">الطول الموجي</span><span className="gv-eq">=</span><span className="gv-val">1000 Å</span></li>
                <li><span className="gv-sym">c</span><span className="gv-name">سرعة الضوء</span><span className="gv-eq">=</span><span className="gv-val">3.00×10⁸ m/s</span></li>
              </ul>
            </div>
            <div className="gcard gcard-req">
              <div className="gcard-head"><span className="gcard-ico">🎯</span>المطلوب</div>
              <p className="req-text">احسب التردد ν والعدد الموجي ν̃ والطاقة E.</p>
            </div>
            <div className="sol-line"><span>✍</span>الحل خطوة بخطوة</div>
            <ol className="solsteps">
              <li className="st st-since"><span className="st-num">1</span><div className="st-main"><span className="st-conn"><i>∵</i>بما أن</span><div className="st-body"><bdi dir="ltr">λ = 1000 Å = 1.00×10⁻⁷ m</bdi></div></div></li>
              <li className="st st-then"><span className="st-num">2</span><div className="st-main"><span className="st-conn"><i>⚖</i>القانون</span><div className="st-body"><bdi dir="ltr">ν = c/λ ، ν̃ = 1/λ ، E = hν</bdi></div></div></li>
              <li className="st st-final"><span className="st-num">3</span><div className="st-main"><span className="st-conn"><i>∴</i>إذن · النتيجة</span><div className="st-body"><bdi dir="ltr">ν = 3.00×10¹⁵ Hz · ν̃ = 1.00×10⁵ cm⁻¹ · E = 12.40 eV</bdi></div></div></li>
            </ol>
          </div>
          <div className="sol-panel sol-en en" dir="ltr">
            <div className="sol-tag"><span>English example</span></div>
            <div className="gcard gcard-given">
              <div className="gcard-head"><span className="gcard-ico">📋</span>Given</div>
              <ul className="gv-list">
                <li><span className="gv-sym">λ</span><span className="gv-name">Wavelength</span><span className="gv-eq">=</span><span className="gv-val">1000 Å</span></li>
                <li><span className="gv-sym">c</span><span className="gv-name">Speed of light</span><span className="gv-eq">=</span><span className="gv-val">3.00×10⁸ m/s</span></li>
              </ul>
            </div>
            <div className="gcard gcard-req">
              <div className="gcard-head"><span className="gcard-ico">🎯</span>Required</div>
              <p className="req-text">Calculate the frequency ν, wavenumber ν̃ and energy E.</p>
            </div>
            <div className="sol-line"><span>✍</span>Step-by-step solution</div>
            <ol className="solsteps">
              <li className="st st-since"><span className="st-num">1</span><div className="st-main"><span className="st-conn"><i>∵</i>Since</span><div className="st-body"><bdi dir="ltr">λ = 1000 Å = 1.00×10⁻⁷ m</bdi></div></div></li>
              <li className="st st-then"><span className="st-num">2</span><div className="st-main"><span className="st-conn"><i>⚖</i>Law</span><div className="st-body"><bdi dir="ltr">ν = c/λ , ν̃ = 1/λ , E = hν</bdi></div></div></li>
              <li className="st st-final"><span className="st-num">3</span><div className="st-main"><span className="st-conn"><i>∴</i>Therefore · Result</span><div className="st-body"><bdi dir="ltr">ν = 3.00×10¹⁵ Hz · ν̃ = 1.00×10⁵ cm⁻¹ · E = 12.40 eV</bdi></div></div></li>
            </ol>
          </div>
        </div>
      </section>

      {/* ===== أسئلة البنوك ===== */}
      <section className="wrap mt-20">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl font-extrabold">أسئلة البنوك</h2>
            <div className="latin text-sm text-[var(--muted)]">Question banks from the course book</div>
          </div>
          <a href={href.qhome()} className="chip no-underline hover:border-[var(--brand)]">عرض الكل ‹</a>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BANKS.map((b) => (
            <a key={b.id} href={href.qgroup(b.id)} className="card flex flex-col gap-1 p-4 no-underline">
              <span className="text-2xl" aria-hidden>{b.icon}</span>
              <span className="font-display text-[0.98rem] font-extrabold leading-snug text-[var(--ink)]">{b.titleAr}</span>
              <span className="latin text-[11px] text-[var(--muted)]">{b.titleEn}</span>
              <span className="chip latin mt-2 w-fit !px-2.5 text-[11px] font-bold">{b.qCount} Q</span>
            </a>
          ))}
        </div>
      </section>

      {/* ===== ملفات المصادر ===== */}
      <section id="source-files" className="wrap mt-20 scroll-mt-24">
        <div className="mb-6">
          <h2 className="font-display text-3xl font-extrabold">ملفات المصادر الأصلية</h2>
          <div className="latin text-sm text-[var(--muted)]">Source files (PDF)</div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {REFS.map((r) => (
            <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer" className="card flex items-start gap-3 p-4 no-underline">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--surface-3)] text-lg" aria-hidden>📄</span>
              <span className="min-w-0 leading-snug">
                <span className="block text-[0.95rem] font-bold text-[var(--ink)]">{r.title}</span>
                <span className="mt-0.5 block text-xs leading-6 text-[var(--muted)]">{r.desc}</span>
              </span>
              <span className="ms-auto text-[var(--muted)]">↗</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
