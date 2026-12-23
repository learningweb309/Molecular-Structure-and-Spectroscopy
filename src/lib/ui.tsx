import { createContext, useContext, useEffect, useState } from "react";
import { parseHash, type Route } from "./content";

export type LangMode = "both" | "ar" | "en";

export const LangCtx = createContext<LangMode>("both");
export const useLang = () => useContext(LangCtx);

export function useRoute(): Route {
  const [r, setR] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setR(parseHash(window.location.hash));
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return r;
}

export function usePrefs() {
  const [dark, setDark] = useState<boolean>(() => {
    const t = localStorage.getItem("ms-theme");
    return t ? t === "dark" : window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  });
  const [mode, setMode] = useState<LangMode>(() => (localStorage.getItem("ms-lang") as LangMode) || "both");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("ms-theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    localStorage.setItem("ms-lang", mode);
    const b = document.body;
    b.classList.remove("mode-ar", "mode-en", "mode-both");
    b.classList.add("mode-" + mode);
  }, [mode]);
  return { dark, setDark, mode, setMode };
}

/** حدث عام لفتح لوحة الرموز السريعة */
export const openSymbols = (q = "") => window.dispatchEvent(new CustomEvent("ms:symbols", { detail: q }));
