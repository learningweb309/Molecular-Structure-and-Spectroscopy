import { useEffect, useState } from "react";

export type Route =
  | { page: "home" }
  | { page: "chapter"; id: string; sub?: string }
  | { page: "qhome" }
  | { page: "qgroup"; id: string; sub?: string }
  | { page: "refs" };

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#\/?/, "");
  const parts = h.split("/").filter(Boolean).map(decodeURIComponent);
  if (parts[0] === "c" && parts[1]) return { page: "chapter", id: parts[1], sub: parts[2] };
  if (parts[0] === "q" && parts[1]) return { page: "qgroup", id: parts[1], sub: parts[2] };
  if (parts[0] === "q") return { page: "qhome" };
  if (parts[0] === "refs") return { page: "refs" };
  return { page: "home" };
}

export const href = {
  home: () => "#/",
  chapter: (id: string, sub?: string) => `#/c/${id}${sub ? `/${sub}` : ""}`,
  qhome: () => "#/q",
  qgroup: (id: string, sub?: string) => `#/q/${id}${sub ? `/${sub}` : ""}`,
  refs: () => "#/refs",
};

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

export type LangMode = "both" | "ar" | "en";

export function usePrefs() {
  const [dark, setDark] = useState<boolean>(() => {
    const s = localStorage.getItem("ms-theme");
    if (s) return s === "dark";
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  });
  const [mode, setMode] = useState<LangMode>(() => (localStorage.getItem("ms-lang") as LangMode) || "both");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("ms-theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    localStorage.setItem("ms-lang", mode);
  }, [mode]);
  return { dark, setDark, mode, setMode };
}
