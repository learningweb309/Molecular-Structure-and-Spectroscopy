import chaptersJson from "../data/chapters.json";
import questionsJson from "../data/questions.json";
import searchJson from "../data/search.json";

export interface Sub {
  id: string;
  ar: string;
  en: string;
  kind: "h" | "q";
  group?: string | null;
}
export interface ExamGroup {
  id: string;
  title: string;
}
export interface Chapter {
  id: string;
  num: string;
  group: string;
  titleAr: string;
  titleEn: string;
  desc: string;
  icon: string;
  qCount: number;
  subs: Sub[];
  qsubs: Sub[];
  groups: ExamGroup[];
  html: string;
}
export interface ChapterGroup {
  id: string;
  ar: string;
  sub: string;
  en: string;
}
export interface Ref {
  title: string;
  desc: string;
  href: string;
}
export interface QGroup {
  id: string;
  icon: string;
  titleAr: string;
  short: string;
  chapterAr: string;
  titleEn: string;
  sourceHtml: string;
  qCount: number;
  subs: Sub[];
  html: string;
}
export interface SearchEntry {
  c: string;
  s: string | null;
  t: string;
  x: string;
  k: "c" | "h" | "q";
}

export const chapterGroups = (chaptersJson as unknown as { groups: ChapterGroup[] }).groups;
export const chapters = (chaptersJson as unknown as { chapters: Chapter[] }).chapters;
export const refs = (chaptersJson as unknown as { refs: Ref[] }).refs;
export const qGroups = (questionsJson as unknown as { groups: QGroup[] }).groups;

const images = import.meta.glob("../assets/book/*.jpg", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const imgMap: Record<string, string> = {};
for (const [path, url] of Object.entries(images)) {
  const name = path.split("/").pop()!.replace(".jpg", "");
  imgMap[name] = url;
}
export const withImages = (html: string) => html.replace(/@@(img\d+)@@/g, (_, n) => imgMap[n] ?? "");

export const totalSolved = chapters.reduce((a, c) => a + c.qCount, 0);
export const totalBookQ = qGroups.reduce((a, g) => a + g.qCount, 0);

/* ------------------------------ search ------------------------------ */
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim();

type Indexed = SearchEntry & { scope: "home" | "q"; nt: string; nx: string };
let index: Indexed[] | null = null;
const buildIndex = (): Indexed[] => {
  const s = searchJson as unknown as { home: SearchEntry[]; q: SearchEntry[] };
  const all: Indexed[] = [];
  for (const e of s.home) all.push({ ...e, scope: "home", nt: normalize(e.t), nx: normalize(e.x) });
  for (const e of s.q) all.push({ ...e, scope: "q", nt: normalize(e.t), nx: normalize(e.x) });
  return all;
};

export interface Hit extends SearchEntry {
  scope: "home" | "q";
  score: number;
}
export function search(query: string, limit = 24): Hit[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  if (!index) index = buildIndex();
  const words = q.split(" ").filter(Boolean);
  const hits: Hit[] = [];
  for (const e of index) {
    let score = 0;
    let ok = true;
    for (const w of words) {
      const inT = e.nt.includes(w);
      const inX = e.nx.includes(w);
      if (!inT && !inX) {
        ok = false;
        break;
      }
      score += (inT ? 5 : 0) + (inX ? 1 : 0);
    }
    if (!ok) continue;
    if (e.k === "c") score += 3;
    hits.push({ c: e.c, s: e.s, t: e.t, x: e.x, k: e.k, scope: e.scope, score });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
