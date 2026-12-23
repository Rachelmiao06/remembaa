"use client";
// The interactive proposal, at /proposal. Isolated: its state lives in memory only, it starts from a synthetic
// person, and it never calls the app's store. A reload starts over.
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { State } from "@/lib/store";
import { NavContext, css, Sheet, TYPE, type Nav } from "./kit";
import { personaOf, personaState, type PersonaId } from "./fixtures";
import { Assessment } from "./screens/Assessment";
import { Health } from "./screens/Health";
import { Overview } from "./screens/Overview";
import { Profile } from "./screens/Profile";
import { Reminders } from "./screens/Reminders";
import { SupplementPage } from "./screens/Supplement";
import { TodayScene } from "./screens/Today";

function App({ persona, params }: { persona: PersonaId; params: URLSearchParams }) {
  const [s, setS] = useState<State>(() => personaState(persona));
  const set = useCallback((patch: Partial<State>) => setS((old) => ({ ...old, ...patch })), []);
  const [soon, setSoon] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const depth = useRef(0);
  const first = useRef(true);
  const scroll = useRef(new Map<string, number>());
  const id = params.get("s");
  const page = params.get("p");
  const tab = params.get("tab") === "learn" ? "learn" : "use";
  const known = id !== null && Object.hasOwn(s.items, id) ? id : null;
  const where = known ? `s=${known}` : page ? `p=${page}` : "";

  const href = useCallback((query: string) => {
    const next = new URLSearchParams(query);
    for (const k of ["u", "font"]) { const v = params.get(k); if (v) next.set(k, v); }
    const q = next.toString();
    return q ? `/proposal?${q}` : "/proposal";
  }, [params]);

  const nav = useMemo<Nav>(() => ({
    go: (query) => {
      const swap = query.includes("&swap=1");
      const url = href(query.replace("&swap=1", ""));
      scroll.current.set(where, window.scrollY);
      if (swap) window.history.replaceState(null, "", url);
      else { depth.current += 1; window.history.pushState(null, "", url); }
    },
    back: (parent) => {
      if (depth.current > 0) { depth.current -= 1; window.history.back(); } else window.history.replaceState(null, "", href(parent));
    },
    later: setSoon,
  }), [href, where]);

  useEffect(() => {
    root.current?.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach((d) => d.close());
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, where === "" ? scroll.current.get("") ?? 0 : 0);
    root.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [where]);

  const today = page === "today" && !known;
  const tabs = [{ q: "p=today", label: "今天", on: today }, { q: "", label: "我的手记", on: !today }];
  return (
    <NavContext.Provider value={nav}>
      <div ref={root} data-title={params.get("font") === "song" ? "song" : undefined} className={`${css.root} mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-surface font-body text-ink`}>
        <main key={where} className="flex-1">
          {known ? <SupplementPage s={s} set={set} id={known} tab={tab} />
            : page === "today" ? <TodayScene s={s} />
            : page === "profile" ? <Profile s={s} set={set} />
            : page === "health" ? <Health s={s} set={set} />
            : page === "reminders" ? <Reminders s={s} set={set} />
            : page === "assess" ? <Assessment s={s} />
            : <Overview s={s} set={set} />}
        </main>
        <nav aria-label="主导航" className="sticky bottom-0 z-10 grid grid-cols-2 bg-surface pb-[env(safe-area-inset-bottom)]">
          {tabs.map((t) => (
            <button key={t.label} type="button" aria-current={t.on ? "page" : undefined} onClick={() => nav.go(t.q)} className={`min-h-[3.75rem] border-0 bg-transparent p-0 ${TYPE.body} ${t.on ? "font-medium!" : "text-ink-soft"}`}>
              <span className={t.on ? css.marker : ""} style={{ ["--marker" as string]: t.label === "今天" ? "var(--color-butter)" : "var(--color-blue)" }}>{t.label}</span>
            </button>
          ))}
        </nav>
        <Sheet open={soon !== null} onClose={() => setSoon(null)} title={soon ?? ""}><p className={TYPE.secondary}>此功能在现有应用中可用，本次预览未包含。</p></Sheet>
      </div>
    </NavContext.Provider>
  );
}

function Routed() {
  const params = useSearchParams();
  const persona = personaOf(params.get("u"));
  return <App key={persona} persona={persona} params={params} />;
}

export function Proposal() {
  return <Suspense fallback={<div className="min-h-dvh bg-surface" />}><Routed /></Suspense>;
}
