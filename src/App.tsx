import { useCallback, useEffect, useState } from "react";
import { chapters, qGroups } from "./lib/data";
import { parseHash, useRoute, usePrefs } from "./lib/router";
import { Footer, Header } from "./components/Layout";
import { Toc } from "./components/Toc";
import { SearchModal } from "./components/Search";
import { ContentPage, Home, QuestionsHome, Refs } from "./components/Pages";

export default function App() {
  const route = useRoute();
  const { dark, setDark, mode, setMode } = usePrefs();
  const [toc, setToc] = useState(false);
  const [searching, setSearching] = useState(false);
  const closeToc = useCallback(() => setToc(false), []);
  const closeSearch = useCallback(() => setSearching(false), []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  useEffect(() => {
    if (!window.location.hash) window.history.replaceState(null, "", "#/");
    else parseHash(window.location.hash);
  }, []);

  const area = route.page === "qhome" || route.page === "qgroup" ? "questions" : route.page === "refs" ? "other" : "notes";

  let page: React.ReactNode;
  if (route.page === "chapter") {
    const i = chapters.findIndex((c) => c.id === route.id);
    if (i >= 0) {
      const c = chapters[i];
      page = (
        <ContentPage
          item={{ ...c, kind: "chapter" }}
          sub={route.sub}
          prev={chapters[i - 1] && { id: chapters[i - 1].id, title: chapters[i - 1].titleAr }}
          next={chapters[i + 1] && { id: chapters[i + 1].id, title: chapters[i + 1].titleAr }}
          mode={mode}
          setMode={setMode}
        />
      );
    }
  } else if (route.page === "qgroup") {
    const i = qGroups.findIndex((g) => g.id === route.id);
    if (i >= 0) {
      const g = qGroups[i];
      page = (
        <ContentPage
          item={{ ...g, kind: "qgroup", titleAr: g.titleAr, titleEn: g.titleEn } as never}
          sub={route.sub}
          prev={qGroups[i - 1] && { id: qGroups[i - 1].id, title: qGroups[i - 1].titleAr }}
          next={qGroups[i + 1] && { id: qGroups[i + 1].id, title: qGroups[i + 1].titleAr }}
          mode={mode}
          setMode={setMode}
        />
      );
    }
  } else if (route.page === "qhome") page = <QuestionsHome onToc={() => setToc(true)} />;
  else if (route.page === "refs") page = <Refs />;
  if (!page) page = <Home onToc={() => setToc(true)} />;

  return (
    <div className={mode === "ar" ? "mode-ar" : mode === "en" ? "mode-en" : ""} dir="rtl" lang="ar">
      <Header area={area} mode={mode} setMode={setMode} dark={dark} setDark={setDark} onToc={() => setToc(true)} onSearch={() => setSearching(true)} />
      <main>{page}</main>
      <Footer />
      <Toc open={toc} onClose={closeToc} route={route} />
      <SearchModal open={searching} onClose={closeSearch} />
    </div>
  );
}
