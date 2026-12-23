"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/features/shell/AppShell";
import { useStore } from "@/lib/store";
import { isKnown } from "@/lib/day";
import type { View } from "./content";
import { useToday } from "./parts";
import { Index } from "./Index";
import { Article } from "./Article";
import { Calendar } from "./History";
import { AboutMe } from "./AboutMe";
import { SharePage } from "@/features/share/SharePage";
import { T } from "./content";
import { SavedNotice } from "./SavedNotice";

/** Reads ?s=<id>. Alone inside Suspense, so the rest of the page can be prerendered. */
function UrlSupplement({ onId }: { onId: (id: string | null) => void }) {
  const id = useSearchParams().get("s");
  useEffect(() => { onId(id); }, [id, onId]);
  return null;
}

export function Journal() {
  const s = useStore();
  const today = useToday();
  const router = useRouter();
  const [view, setView] = useState<View>({ name: "index" });
  /** Where the calendar goes back to. */
  const [from, setFrom] = useState<View>({ name: "index" });

  const open = useCallback((v: View) => { setView(v); window.scrollTo(0, 0); }, []);
  const fromUrl = useCallback((id: string | null) => {
    /* A sample, or a typed supplement ("extra-N"). The page itself says so when the id is not in the list. */
    if (id && (isKnown(id) || /^extra-\d+$/.test(id))) setView({ name: "article", id, fromUrl: true });
    else setView((v) => (v.name === "article" && v.fromUrl ? { name: "index" } : v));
  }, []);
  const home = () => {
    open({ name: "index" });
    if (window.location.search) router.replace("/old/journal", { scroll: false });
  };

  return (
    <AppShell tab="journal" lifted={view.name === "index"}>
      <Suspense fallback={null}><UrlSupplement onId={fromUrl} /></Suspense>
      <SavedNotice s={s} />
      {view.name === "index" ? <Index s={s} today={today} open={(v) => { setFrom({ name: "index" }); open(v); }} /> : null}
      {view.name === "article" ? (
        <Article key={view.id} s={s} id={view.id} today={today} onBack={home} openCalendar={() => { setFrom(view); open({ name: "calendar" }); }} />
      ) : null}
      {view.name === "calendar" ? <Calendar s={s} today={today} onBack={() => (from.name === "index" ? home() : open(from))} /> : null}
      {view.name === "about" ? <AboutMe s={s} onBack={home} /> : null}
      {view.name === "family" ? <SharePage s={s} today={today} back={T.title} onBack={home} /> : null}
    </AppShell>
  );
}
