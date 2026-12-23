import { useEffect, useMemo, useRef, useState } from "react";
import {
  chapterGroups,
  chapters,
  qGroups,
  refs,
  totalBookQ,
  totalSolved,
  withImages,
  type Chapter,
  type QGroup,
} from "../lib/data";
import { href, type LangMode } from "../lib/router";
import { handleMcqEvent, resetAllMcq, setupMcq, type McqStats } from "../lib/mcq";
import { Credit, Icon, Section } from "./Layout";

/* ============================ HERO ART ============================ */
function MoleculeArt() {
  return (
    <svg viewBox="0 0 430 340" className="floaty w-full max-w-[460px]" fill="none" role="img" aria-label="رسم مداري لجزيء">
      <defs>
        <radialGradient id="core" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#1b4f7e" />
          <stop offset="1" stopColor="#0b2a4d" />
        </radialGradient>
      </defs>
      <circle cx="215" cy="170" r="150" stroke="#7cf0dc" strokeOpacity=".08" />
      <circle cx="215" cy="170" r="110" stroke="#7cf0dc" strokeOpacity=".12" />
      <g className="orbit-a">
        <ellipse cx="215" cy="170" rx="142" ry="52" stroke="#55d7c1" strokeOpacity=".75" strokeWidth="2" transform="rotate(-30 215 170)" />
        <circle cx="86" cy="104" r="8" fill="#52d9c0" />
        <circle cx="338" cy="236" r="6" fill="#efc66b" />
      </g>
      <g className="orbit-b">
        <ellipse cx="215" cy="170" rx="142" ry="52" stroke="#b9dfe0" strokeOpacity=".6" strokeWidth="2" transform="rotate(30 215 170)" />
        <circle cx="344" cy="112" r="7" fill="#efc66b" />
        <circle cx="94" cy="238" r="6" fill="#52d9c0" />
      </g>
      <ellipse cx="215" cy="170" rx="142" ry="52" stroke="#e6c56c" strokeOpacity=".5" strokeWidth="2" transform="rotate(90 215 170)" />
      <circle cx="215" cy="170" r="40" fill="url(#core)" stroke="#55d7c1" strokeOpacity=".9" strokeWidth="1.5" />
      <text x="215" y="182" textAnchor="middle" fontFamily="Georgia, serif" fontSize="36" fill="#f0c15e">ψ</text>
      <text x="215" y="30" textAnchor="middle" fontFamily="Arial" fontSize="12" letterSpacing="3" fill="#c8e3e4">ΔE = hν</text>
      <text x="215" y="320" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14" letterSpacing="2" fill="#e6c56c">MOLECULES · SPECTROSCOPY</text>
    </svg>
  );
}

function Hero(props: { eyebrow: string; title: string; subtitle: string; desc: string; children?: React.ReactNode; stats: { n: string | number; l: string }[] }) {
  return (
    <div className="relative isolate overflow-hidden bg-gradient-to-br from-[#06142a] via-[#0b2a4d] to-[#0a5c5e] text-white">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-40" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,.16) 1px, transparent 0)", backgroundSize: "30px 30px", maskImage: "linear-gradient(to left, #000, transparent 75%)" }} />
      <div className="pointer-events-none absolute -left-24 -top-24 -z-10 h-96 w-96 rounded-full bg-[#0e9f8e]/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-10 -z-10 h-96 w-96 rounded-full bg-[#d9a43a]/15 blur-3xl" />
      <Section className="grid items-center gap-10 py-14 lg:grid-cols-[1.25fr_.75fr] lg:py-20">
        <div className="fade-up">
          <div className="latin mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[.2em] text-[#9ff3e3]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#f0c15e]" /> {props.eyebrow}
          </div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.25] sm:text-5xl lg:text-[3.4rem]">{props.title}</h1>
          <div className="latin mt-2 text-lg font-medium text-[#f0c15e] sm:text-xl">{props.subtitle}</div>
          <p className="mt-5 max-w-2xl text-[1.04rem] leading-9 text-white/90">{props.desc}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">{props.children}</div>
          <div className="mt-8">
            <Credit variant="hero" />
          </div>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            {props.stats.map((s) => (
              <div key={s.l} className="leading-tight">
                <div className="latin font-display text-3xl font-extrabold text-white">{s.n}</div>
                <div className="text-xs text-white/85">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="hidden justify-center lg:flex"><MoleculeArt /></div>
      </Section>
    </div>
  );
}

const btnPrimary = "inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-[#f0c15e] to-[#d9a43a] px-6 py-3 text-[15px] font-extrabold text-[#0b1d3a] no-underline shadow-lg shadow-[#d9a43a]/25 transition hover:-translate-y-0.5 hover:brightness-105";
const btnGhost = "inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-[15px] font-bold text-white no-underline backdrop-blur transition hover:bg-white/20";

/* ============================ HOME ============================ */
export function Home({ onToc }: { onToc: () => void }) {
  return (
    <>
      <Hero
        eyebrow="Beni-Suef University · Faculty of Science"
        title="البنية الجزيئية والطيفية"
        subtitle="Molecular Structure and Spectroscopy"
        desc="مذكرة تفاعلية ثنائية اللغة مبنية على كتاب المقرر 2024–2025: الخلفية الكمّية، الطيفية الدورانية والاهتزازية وتحت الحمراء — فقرات إنجليزية بترجمة عربية مباشرة، وشرح، وحلول مسائل وامتحانات مرتّبة خطوة بخطوة."
        stats={[
          { n: chapters.length, l: "قسمًا دراسيًا" },
          { n: totalSolved, l: "مسألة وسؤالًا محلولًا" },
          { n: totalBookQ, l: "من أسئلة البورات" },
          { n: "AR · EN", l: "شرح بلغتين" },
        ]}
      >
        <a href={href.chapter(chapters[0].id)} className={btnPrimary}>ابدأ التعلّم <Icon.arrow /></a>
        <button onClick={onToc} className={btnGhost}><Icon.list /> قائمة المحتويات</button>
        <a href={href.qhome()} className={btnGhost}>❓ أسئلة البورات</a>
      </Hero>

      <Section className="relative z-10 -mt-8">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["📖", "ترجمة وشرح", "كل فقرة إنجليزية يليها نصها العربي، مع الرموز والمعادلات مكتوبة من اليسار لليمين كما في المرجع."],
            ["🪜", "حلول خطوة بخطوة", "المعطيات ← القانون ← التعويض ← النتيجة؛ كل خطوة في بطاقة مرقّمة وملوّنة."],
            ["🎯", "صفحة واحدة لكل موضوع", "اختر من قائمة المحتويات فيظهر الموضوع وحده، فلا تزدحم الصفحة الرئيسية."],
          ].map(([i, t, d]) => (
            <div key={t} className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow)]">
              <div className="mb-2 text-2xl">{i}</div>
              <div className="font-display text-lg font-extrabold">{t}</div>
              <p className="mt-1 text-sm leading-7 text-[var(--ink-soft)]">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="mt-14">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <div className="latin text-xs font-bold uppercase tracking-[.25em] text-[var(--brand-2)]">Course Map</div>
            <h2 className="font-display text-3xl font-extrabold">خريطة المذكرة</h2>
            <p className="mt-1 text-[var(--ink-soft)]">اضغط على أي بطاقة لفتح الموضوع.</p>
          </div>
        </div>
        <div className="space-y-12">
          {chapterGroups.map((g) => (
            <div key={g.id}>
              <div className="mb-4 flex items-center gap-3">
                <span className="h-8 w-1.5 rounded-full bg-gradient-to-b from-[var(--brand)] to-[var(--gold)]" />
                <div className="leading-tight">
                  <div className="font-display text-xl font-extrabold">{g.ar} <span className="text-base font-semibold text-[var(--muted)]">· {g.sub}</span></div>
                  <div className="latin text-xs text-[var(--muted)]">{g.en}</div>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {chapters.filter((c) => c.group === g.id).map((c) => <ChapterCard key={c.id} c={c} />)}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section className="mt-16">
        <a href={href.qhome()} className="group relative block overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0b2a4d] via-[#0f3d63] to-[#0b7f73] p-8 text-white no-underline shadow-[var(--shadow)] sm:p-10">
          <div className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <div className="latin text-xs font-bold uppercase tracking-[.25em] text-[#9ff3e3]">Question Bank</div>
              <h2 className="mt-1 font-display text-3xl font-extrabold">أسئلة البورات</h2>
              <p className="mt-2 max-w-2xl leading-8 text-white/90">{totalBookQ} سؤالًا ومسألة من فصول الكتاب (1 · 2 · 6 · 7) مع ترجمة عربية وحلول ثنائية اللغة مرتّبة في خطوات، وروابط مباشرة لصفحات المصدر.</p>
            </div>
            <span className="inline-flex items-center gap-2 self-start rounded-full bg-white px-6 py-3 font-extrabold text-[#0b2a4d] transition group-hover:-translate-x-1">افتح الأسئلة <Icon.arrow /></span>
          </div>
        </a>
      </Section>

      <Section className="mt-10">
        <a href={href.refs()} className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-6 py-4 no-underline transition hover:border-[var(--brand)]">
          <span className="flex items-center gap-3"><span className="text-2xl">📎</span><span><span className="block font-bold text-[var(--ink)]">المراجع والملفات الأصلية</span><span className="text-sm text-[var(--muted)]">{refs.length} ملفات PDF للكتاب والامتحانات</span></span></span>
          <Icon.arrow className="h-5 w-5 text-[var(--brand-2)]" />
        </a>
      </Section>
    </>
  );
}

function ChapterCard({ c }: { c: Chapter }) {
  return (
    <a href={href.chapter(c.id)} className="group relative flex flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 no-underline shadow-[var(--shadow-sm)] transition duration-200 hover:-translate-y-1 hover:border-[var(--brand)] hover:shadow-[var(--shadow)]">
      <div className="flex items-start justify-between">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--brand-soft)] text-2xl">{c.icon}</span>
        <span className="latin font-display text-3xl font-extrabold text-[var(--brand-2)] transition group-hover:text-[var(--ink)]">{c.num}</span>
      </div>
      <h3 className="mt-3 font-display text-[17px] font-extrabold leading-snug text-[var(--ink)]">{c.titleAr}</h3>
      <div className="latin text-[12px] font-medium text-[var(--muted)]">{c.titleEn}</div>
      <p className="mt-2 flex-1 text-[13.5px] leading-7 text-[var(--ink-soft)]">{c.desc}</p>
      <div className="mt-3 flex items-center justify-between text-xs">
        {c.qCount > 0 ? <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 font-semibold text-[var(--ink-soft)]">{c.qCount} سؤالًا محلولًا</span> : <span className="rounded-full bg-[var(--surface-3)] px-2.5 py-0.5 font-semibold text-[var(--ink-soft)]">شرح ومعادلات</span>}
        <span className="flex items-center gap-1 font-bold text-[var(--brand-2)]">افتح <Icon.arrow className="h-3.5 w-3.5 transition group-hover:-translate-x-1" /></span>
      </div>
    </a>
  );
}

/* ============================ QUESTIONS HOME ============================ */
export function QuestionsHome({ onToc }: { onToc: () => void }) {
  return (
    <>
      <Hero
        eyebrow="Question Bank · Chapters 1 · 2 · 6 · 7"
        title="أسئلة البورات"
        subtitle="Book Questions · Worked Solutions"
        desc="مجموعة مرتّبة من أسئلة المراجعة والمسائل من كتاب المقرر، مع ترجمة عربية للسؤال وحل مفصّل بخطوات واضحة بالعربية والإنجليزية. اختر فصلًا من القائمة فتظهر أسئلته وحدها."
        stats={[
          { n: totalBookQ, l: "سؤالًا ومسألة" },
          { n: qGroups.length, l: "مجموعات" },
          { n: "4", l: "فصول من الكتاب" },
          { n: "AR · EN", l: "حلول بلغتين" },
        ]}
      >
        <a href={href.qgroup(qGroups[0].id)} className={btnPrimary}>ابدأ بالأسئلة <Icon.arrow /></a>
        <button onClick={onToc} className={btnGhost}><Icon.list /> قائمة المحتويات</button>
        <a href={href.home()} className={btnGhost}>📚 المذكرة</a>
      </Hero>
      <Section className="mt-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {qGroups.map((g) => (
            <a key={g.id} href={href.qgroup(g.id)} className="group flex flex-col rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 no-underline shadow-[var(--shadow-sm)] transition hover:-translate-y-1 hover:border-[var(--brand)] hover:shadow-[var(--shadow)]">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--brand-soft)] text-2xl">{g.icon}</span>
              <div className="mt-3 text-xs font-bold text-[var(--brand-2)]">{g.chapterAr}</div>
              <h3 className="font-display text-[17px] font-extrabold leading-snug text-[var(--ink)]">{g.short}</h3>
              <div className="latin mt-0.5 text-[11.5px] text-[var(--muted)]">{g.titleEn}</div>
              <div className="mt-auto flex items-center justify-between pt-4 text-xs">
                <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 font-semibold text-[var(--ink-soft)]">{g.qCount} سؤالًا</span>
                <span className="flex items-center gap-1 font-bold text-[var(--brand-2)]">افتح <Icon.arrow className="h-3.5 w-3.5" /></span>
              </div>
            </a>
          ))}
        </div>
      </Section>
    </>
  );
}

/* ============================ REFERENCES ============================ */
export function Refs() {
  return (
    <Section className="py-10">
      <PageBanner icon="📎" num="★" titleAr="المراجع والملفات الأصلية" titleEn="Original source files" desc="ملفات PDF للكتاب والامتحانات التي بُنيت عليها المذكرة؛ تُفتح من الموقع الأصلي للمقرر." />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {refs.map((r) => (
          <a key={r.href} href={r.href} target="_blank" rel="noopener" className="group flex items-start gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 no-underline transition hover:border-[var(--brand)] hover:shadow-[var(--shadow-sm)]">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--brand-soft)] text-xl">📄</span>
            <span>
              <span className="block font-bold leading-snug text-[var(--ink)]">{r.title}</span>
              <span className="mt-0.5 block text-sm leading-6 text-[var(--muted)]">{r.desc}</span>
              <span className="mt-2 inline-block text-xs font-bold text-[var(--brand-2)]">فتح ملف PDF ↗</span>
            </span>
          </a>
        ))}
      </div>
    </Section>
  );
}

/* ============================ PAGE BANNER ============================ */
function PageBanner(props: { icon: string; num: string; titleAr: string; titleEn: string; desc?: string; crumb?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#06142a] via-[#0b2a4d] to-[#0b7f73] p-6 text-white shadow-[var(--shadow)] sm:p-8">
      <div className="pointer-events-none absolute -left-8 -top-12 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/12 text-3xl ring-1 ring-white/20">{props.icon}</span>
          <div>
            {props.crumb}
            <h1 className="font-display text-2xl font-extrabold leading-snug sm:text-3xl">{props.titleAr}</h1>
            <div className="latin mt-0.5 text-sm font-medium text-[#f0c15e]">{props.titleEn}</div>
            {props.desc && <p className="mt-2 max-w-3xl text-sm leading-7 text-white/90">{props.desc}</p>}
          </div>
        </div>
        <span className="latin font-display text-5xl font-extrabold text-white/35">{props.num}</span>
      </div>
      {props.right && <div className="relative mt-5 flex flex-wrap items-center gap-2">{props.right}</div>}
    </div>
  );
}

const shortLabel = (t: string) => {
  let s = t.replace(/\s*\(.*$/, "").trim();
  if (s.length > 34) s = s.split(" — ")[0];
  return s;
};

/* ============================ CONTENT PAGE ============================ */
type Item = (Chapter & { kind: "chapter" }) | (QGroup & { kind: "qgroup" });

export function ContentPage(props: { item: Item; sub?: string; prev?: { id: string; title: string }; next?: { id: string; title: string }; mode: LangMode; setMode: (m: LangMode) => void }) {
  const { item, sub, prev, next, mode, setMode } = props;
  const isChapter = item.kind === "chapter";
  const ch = isChapter ? (item as Chapter) : null;
  const groups = ch?.groups ?? [];
  const html = useMemo(() => withImages(item.html), [item]);
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(groups[0]?.id ?? null);
  const [allOpen, setAllOpen] = useState(false);
  const [score, setScore] = useState<McqStats>({ total: 0, answered: 0, correct: 0, wrong: 0 });

  const urlOf = (id: string, s?: string) => (isChapter ? href.chapter(id, s) : href.qgroup(id, s));

  // choose active exam group from the requested sub
  useEffect(() => {
    if (!groups.length) return;
    let g = groups[0].id;
    if (sub) {
      if (groups.some((x) => x.id === sub)) g = sub;
      else {
        const q = ch?.qsubs.find((x) => x.id === sub);
        if (q?.group) g = q.group;
      }
    }
    setActive(g);
  }, [item.id, sub]); // eslint-disable-line react-hooks/exhaustive-deps

  // apply active group + scrolling
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>(".exam-group").forEach((el) => el.classList.toggle("is-active", el.dataset.group === active));
  }, [active, html]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const t = setTimeout(() => {
      if (sub) {
        const el = document.getElementById(sub);
        if (el) {
          if (el.matches("article.q")) {
            el.classList.add("open");
            const b = el.querySelector("button.reveal-answer");
            if (b) { b.setAttribute("aria-expanded", "true"); b.textContent = "إخفاء الحل"; }
          }
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
      }
      window.scrollTo({ top: 0 });
    }, 70);
    return () => clearTimeout(t);
  }, [item.id, sub, active]);

  useEffect(() => setAllOpen(false), [item.id]);

  // interactive multiple-choice (reader can pick an option; stored solutions stay untouched)
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const on = (e: Event) => setScore((e as CustomEvent<McqStats>).detail);
    root.addEventListener("mcq-change", on);
    setupMcq(root);
    return () => root.removeEventListener("mcq-change", on);
  }, [item.id, html]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const t = e.target as HTMLElement;
    if (!t.classList?.contains("opt-pick") || !ref.current) return;
    e.preventDefault();
    handleMcqEvent(ref.current, t);
  };

  const onClick = (e: React.MouseEvent) => {
    if (ref.current && handleMcqEvent(ref.current, e.target as HTMLElement)) return;
    const btn = (e.target as HTMLElement).closest("button.reveal-answer");
    if (!btn) return;
    const art = btn.closest("article.q");
    if (!art) return;
    const open = art.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "إخفاء الحل" : "إظهار الحل";
  };

  const toggleAll = () => {
    const root = ref.current;
    if (!root) return;
    const next = !allOpen;
    root.querySelectorAll<HTMLElement>("article.q").forEach((a) => {
      a.classList.toggle("open", next);
      const b = a.querySelector("button.reveal-answer");
      if (b) { b.setAttribute("aria-expanded", String(next)); b.textContent = next ? "إخفاء الحل" : "إظهار الحل"; }
    });
    setAllOpen(next);
  };

  // side list
  const side = useMemo(() => {
    if (!ch) return (item as QGroup).subs;
    if (groups.length) return ch.qsubs.filter((q) => q.group === active);
    return ch.subs;
  }, [item, ch, groups.length, active]);

  const hasQuestions = isChapter ? (item as Chapter).qCount > 0 : true;
  const num = isChapter ? (item as Chapter).num : "؟";
  const titleAr = item.titleAr;
  const titleEn = item.titleEn;

  return (
    <Section className="py-8">
      <PageBanner
        icon={isChapter ? (item as Chapter).icon : (item as QGroup).icon}
        num={num}
        titleAr={titleAr}
        titleEn={titleEn}
        desc={isChapter ? (item as Chapter).desc : undefined}
        crumb={
          <nav className="mb-1 flex flex-wrap items-center gap-1.5 text-xs text-white/85">
            <a href={href.home()} className="text-white/90 no-underline hover:text-white">{isChapter ? "المذكرة" : "الرئيسية"}</a>
            <span>/</span>
            {isChapter ? <span>{chapterGroups.find((g) => g.id === (item as Chapter).group)?.ar}</span> : <a href={href.qhome()} className="text-white/90 no-underline hover:text-white">أسئلة البورات</a>}
          </nav>
        }
        right={
          <>
            {hasQuestions && (
              <button onClick={toggleAll} className="rounded-full bg-white/15 px-4 py-1.5 text-sm font-bold text-white ring-1 ring-white/25 transition hover:bg-white/25">
                {allOpen ? "إخفاء كل الحلول" : "إظهار كل الحلول"}
              </button>
            )}
            <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-white/90 ring-1 ring-white/20 transition hover:bg-white/20"><Icon.print className="h-4 w-4" /> طباعة / PDF</button>
            <div className="latin ms-auto flex items-center rounded-full bg-white/10 p-0.5 ring-1 ring-white/20 md:hidden" role="group">
              {(["both", "ar", "en"] as LangMode[]).map((m) => (
                <button key={m} onClick={() => setMode(m)} className={`h-7 rounded-full px-3 text-[11px] font-bold ${mode === m ? "bg-white text-[#0b2a4d]" : "text-white/90"}`}>{m === "both" ? "ع+EN" : m === "ar" ? "ع" : "EN"}</button>
              ))}
            </div>
          </>
        }
      />

      {!isChapter && (item as QGroup).sourceHtml && (
        <p className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--ink-soft)] [&_a]:font-semibold [&_a]:text-[var(--brand-2)]" dangerouslySetInnerHTML={{ __html: (item as QGroup).sourceHtml }} />
      )}

      {groups.length > 0 && (
        <div className="no-print mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist">
          {groups.map((g) => {
            const n = ch!.qsubs.filter((q) => q.group === g.id).length;
            const on = active === g.id;
            return (
              <a key={g.id} role="tab" aria-selected={on} href={urlOf(item.id, g.id)} title={g.title} className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold no-underline transition ${on ? "border-transparent bg-[var(--navy-2)] text-white shadow dark:bg-[var(--brand)] dark:text-[#04222a]" : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink-soft)] hover:border-[var(--brand)]"}`}>
                {shortLabel(g.title)}
                <span className="latin rounded-full bg-black/10 px-2 text-[11px] dark:bg-white/20">{n}</span>
              </a>
            );
          })}
        </div>
      )}

      <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_280px]">
        <article className="min-w-0">
          {score.total > 0 && (
            <div className="score-bar no-print" role="status">
              <span>🎯 اختبر نفسك:</span>
              <span>أجبت <b>{score.answered}</b> من <b>{score.total}</b></span>
              <span className="ok-n">✓ {score.correct}</span>
              <span className="bad-n">✗ {score.wrong}</span>
              <span className="track" aria-hidden><span className="fill block" style={{ width: `${(score.answered / score.total) * 100}%` }} /></span>
              {score.answered > 0 && <button type="button" onClick={() => ref.current && resetAllMcq(ref.current)}>مسح الاختيارات</button>}
            </div>
          )}
          <div key={item.id} ref={ref} onClick={onClick} onKeyDown={onKeyDown} className="prose-sci" dangerouslySetInnerHTML={{ __html: html }} />

          <div className="no-print mt-12 grid gap-3 sm:grid-cols-2">
            {next ? (
              <a href={urlOf(next.id)} className="order-1 flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 no-underline transition hover:border-[var(--brand)] sm:order-2 sm:text-left">
                <span className="text-xs font-semibold text-[var(--muted)]">التالي ←</span>
                <span className="font-display font-bold text-[var(--ink)]">{next.title}</span>
              </a>
            ) : <span className="order-1 sm:order-2" />}
            {prev ? (
              <a href={urlOf(prev.id)} className="order-2 flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 no-underline transition hover:border-[var(--brand)] sm:order-1">
                <span className="text-xs font-semibold text-[var(--muted)]">→ السابق</span>
                <span className="font-display font-bold text-[var(--ink)]">{prev.title}</span>
              </a>
            ) : <span className="order-2 sm:order-1" />}
          </div>
        </article>

        {side.length > 1 && (
          <aside className="no-print hidden xl:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
              <div className="mb-2 flex items-center gap-2 font-display text-sm font-extrabold text-[var(--brand-2)]"><Icon.list className="h-4 w-4" /> في هذه الصفحة</div>
              <ul className="space-y-0.5">
                {side.map((s) => (
                  <li key={s.id}>
                    <a href={urlOf(item.id, s.id)} className={`block rounded-lg px-3 py-1.5 text-[13px] leading-snug no-underline transition hover:bg-[var(--surface-3)] ${sub === s.id ? "bg-[var(--brand-soft)] font-bold text-[var(--brand-2)]" : "text-[var(--ink-soft)]"}`}>{s.ar}</a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </div>
    </Section>
  );
}
