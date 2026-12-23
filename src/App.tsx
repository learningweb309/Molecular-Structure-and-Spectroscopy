import { useCallback, useEffect, useState } from "react";
import { LangCtx, usePrefs, useRoute } from "@/lib/ui";
import { Footer, Header, SearchModal, SymbolsFab, SymbolsSheet, TocDrawer } from "@/components/Layout";
import Home from "@/pages/Home";
import Reader from "@/pages/Reader";
import QHome from "@/pages/QHome";
import { SymbolsPage } from "@/pages/SymbolsPage";

export default function App() {
  const route = useRoute();
  const { dark, setDark, mode, setMode } = usePrefs();
  const [toc, setToc] = useState(false);
  const [search, setSearch] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [sheetQ, setSheetQ] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    const onSym = (e: Event) => {
      setSheetQ(String((e as CustomEvent).detail ?? ""));
      setSheet(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("ms:symbols", onSym);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("ms:symbols", onSym);
    };
  }, []);

  // إغلاق اللوحات عند تغيير الصفحة
  useEffect(() => setSheet(false), [route]);

  const closeToc = useCallback(() => setToc(false), []);
  const closeSearch = useCallback(() => setSearch(false), []);
  const closeSheet = useCallback(() => setSheet(false), []);

  let page;
  switch (route.page) {
    case "chapter":
      page = <Reader key={route.id} kind="c" id={route.id} anchor={route.anchor} />;
      break;
    case "qgroup":
      page = <Reader key={"q" + route.id} kind="q" id={route.id} anchor={route.anchor} />;
      break;
    case "qhome":
      page = <QHome />;
      break;
    case "symbols":
      page = <SymbolsPage cat={route.cat} />;
      break;
    default:
      page = <Home anchor={route.anchor} />;
  }

  return (
    <LangCtx.Provider value={mode}>
      <Header
        route={route}
        mode={mode}
        setMode={setMode}
        dark={dark}
        setDark={setDark}
        onToc={() => setToc(true)}
        onSearch={() => setSearch(true)}
      />
      <main>{page}</main>
      <Footer />
      <TocDrawer open={toc} onClose={closeToc} route={route} />
      <SearchModal open={search} onClose={closeSearch} />
      <SymbolsSheet open={sheet} query={sheetQ} onClose={closeSheet} />
      <SymbolsFab hidden={route.page === "symbols" || sheet} onClick={() => setSheet(true)} />
    </LangCtx.Provider>
  );
}
