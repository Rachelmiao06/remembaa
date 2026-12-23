"use client";
// The calm Journal: a new index over the current Journal's own sub-views (article, month, about me,
// family) and the current "add one" flow. Nothing in those is copied; they are imported as they are.
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AboutMe } from "@/features/journal/AboutMe";
import { Article } from "@/features/journal/Article";
import { Family } from "@/features/journal/Family";
import { Calendar } from "@/features/journal/History";
import { useToday } from "@/features/journal/parts";
import { AddOne } from "@/features/onboarding/AddOne";
import { Shell2 } from "@/features/today2/calm";
import { fontQuery } from "@/features/today2/fonts";
import { useStore } from "@/lib/store";
import { SUPPLEMENTS } from "@/lib/supplements";
import { Index2, type View2 } from "./Index2";

/** Reads ?s=<id>. Alone inside Suspense, so the rest of the page can be prerendered. */
function UrlSupplement({ onId }: { onId: (id: string | null) => void }) {
  const id = useSearchParams().get("s");
  useEffect(() => { onId(id); }, [id, onId]);
  return null;
}

export function Journal2() {
  const s = useStore();
  const today = useToday();
  const router = useRouter();
  const [view, setView] = useState<View2>({ name: "index" });
  /** Where the calendar goes back to. */
  const [from, setFrom] = useState<View2>({ name: "index" });

  const open = useCallback((v: View2) => { setView(v); window.scrollTo(0, 0); }, []);
  const fromUrl = useCallback((id: string | null) => {
    if (id && SUPPLEMENTS.some((x) => x.id === id)) setView({ name: "article", id, fromUrl: true });
    else setView((v) => (v.name === "article" && v.fromUrl ? { name: "index" } : v));
  }, []);
  const home = () => {
    open({ name: "index" });
    if (window.location.search) router.replace(`/journal-2${fontQuery(window.location.search)}`, { scroll: false });
  };

  return (
    <Shell2 tab={view.name === "add" ? null : "journal"}>
      <Suspense fallback={null}><UrlSupplement onId={fromUrl} /></Suspense>
      {view.name === "index" ? <Index2 s={s} today={today} open={(v) => { setFrom({ name: "index" }); open(v); }} /> : null}
      {view.name === "article" ? (
        <Article key={view.id} s={s} id={view.id} today={today} onBack={home} openCalendar={() => { setFrom(view); open({ name: "calendar" }); }} />
      ) : null}
      {view.name === "calendar" ? <Calendar s={s} today={today} onBack={() => (from.name === "index" ? home() : open(from))} /> : null}
      {view.name === "about" ? <AboutMe s={s} onBack={home} /> : null}
      {view.name === "family" ? <Family s={s} onBack={home} /> : null}
      {view.name === "add" ? <AddOne s={s} done={home} /> : null}
    </Shell2>
  );
}
