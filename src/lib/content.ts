import chaptersRaw from "@/data/chapters.json";
import banksRaw from "@/data/banks.json";
import metaRaw from "@/data/meta.json";
import { restructure } from "./solution";

export interface SubItem {
  id: string;
  ar: string;
  en: string;
  kind: string;
  group?: string | null;
}
export interface Chapter {
  id: string;
  group: string;
  titleAr: string;
  titleEn: string;
  desc: string;
  icon: string;
  qCount: number;
  subs: SubItem[];
  qsubs: SubItem[];
  groups: { id: string; title: string }[];
  html: string;
  num?: number;
}
export interface Bank {
  id: string;
  icon: string;
  titleAr: string;
  short: string;
  chapterAr: string;
  titleEn: string;
  sourceHtml: string;
  qCount: number;
  subs: SubItem[];
  html: string;
}
export interface Group {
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

export const CHAPTERS = chaptersRaw as unknown as Chapter[];
export const BANKS = banksRaw as unknown as Bank[];
export const GROUPS = (metaRaw as { groups: Group[] }).groups;
export const REFS = (metaRaw as { refs: Ref[] }).refs;

const imgs = import.meta.glob("../assets/book/*.jpg", { eager: true, query: "?url", import: "default" }) as Record<
  string,
  string
>;
const IMG: Record<string, string> = {};
for (const [p, url] of Object.entries(imgs)) {
  const name = p.split("/").pop()!.replace(".jpg", "");
  IMG[name] = url;
}

const cache = new Map<string, string>();

function prepare(key: string, html: string): string {
  const hit = cache.get(key);
  if (hit) return hit;
  const withImgs = html.replace(/@@(img\d+)@@/g, (_, n) => IMG[n] ?? "");
  const out = restructure(withImgs);
  cache.set(key, out);
  return out;
}

export const chapterHtml = (c: Chapter) => prepare("c:" + c.id, c.html);
export const bankHtml = (b: Bank) => prepare("q:" + b.id, b.html);

export const stripTags = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/* ------------------------------ البحث ------------------------------ */
export interface SearchDoc {
  kind: "c" | "q";
  id: string;
  anchor: string;
  title: string;
  titleEn: string;
  text: string;
}

let searchIndex: SearchDoc[] | null = null;

export function getSearchIndex(): SearchDoc[] {
  if (searchIndex) return searchIndex;
  const docs: SearchDoc[] = [];
  const push = (kind: "c" | "q", id: string, title: string, titleEn: string, html: string) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    const parts = tmp.querySelectorAll("article.q, h3.sect-title, h3.bilingual-lesson-title, .dual.pair, .callout");
    if (!parts.length) {
      docs.push({ kind, id, anchor: "", title, titleEn, text: stripTags(html).slice(0, 4000) });
      return;
    }
    parts.forEach((el) => {
      let a = el.id || "";
      if (!a) {
        const h = el.closest("[id]");
        a = h?.id ?? "";
      }
      let sub = title;
      const h3 = el.querySelector("h3");
      if (el.matches("article.q")) sub = (h3?.textContent ?? "").trim() || title;
      else if (el.matches("h3")) sub = (el.textContent ?? "").trim();
      docs.push({ kind, id, anchor: a, title: sub || title, titleEn: title, text: (el.textContent ?? "").replace(/\s+/g, " ").slice(0, 1800) });
    });
  };
  CHAPTERS.forEach((c) => push("c", c.id, c.titleAr, c.titleEn, c.html.replace(/@@img\d+@@/g, "")));
  BANKS.forEach((b) => push("q", b.id, b.titleAr, b.titleEn, b.html));
  searchIndex = docs;
  return docs;
}

/* ------------------------------ المسارات ------------------------------ */
export type Route =
  | { page: "home"; anchor?: string }
  | { page: "chapter"; id: string; anchor?: string }
  | { page: "qhome" }
  | { page: "qgroup"; id: string; anchor?: string }
  | { page: "symbols"; cat?: string; q?: string };

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#/, "");
  if (!h || h === "/") return { page: "home" };
  if (!h.startsWith("/")) return { page: "home", anchor: h };
  const p = h.split("/").filter(Boolean);
  if (p[0] === "c" && p[1]) return { page: "chapter", id: p[1], anchor: p[2] };
  if (p[0] === "q") return p[1] ? { page: "qgroup", id: p[1], anchor: p[2] } : { page: "qhome" };
  if (p[0] === "symbols") return { page: "symbols", cat: p[1] };
  if (p[0] === "refs") return { page: "home", anchor: "source-files" };
  return { page: "home" };
}

export const href = {
  home: () => "#/",
  chapter: (id: string, a?: string) => `#/c/${id}${a ? "/" + a : ""}`,
  qhome: () => "#/q",
  qgroup: (id: string, a?: string) => `#/q/${id}${a ? "/" + a : ""}`,
  symbols: (cat?: string) => `#/symbols${cat ? "/" + cat : ""}`,
  sources: () => "#source-files",
};
