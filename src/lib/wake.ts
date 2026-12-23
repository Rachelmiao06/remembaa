// The moments a page is looked at again: the phone wakes, a tab comes to the front, Safari restores the page.
// Timers stand still while a page sleeps, so whatever depends on the clock or on another tab is read again here.

/** Runs `fn` each time the page is looked at again. Returns the way to stop. Does nothing outside a browser. */
export function onWake(fn: () => void): () => void {
  if (typeof window === "undefined" || typeof window.addEventListener !== "function") return () => {};
  const visible = () => { if (document.visibilityState !== "hidden") fn(); };
  document.addEventListener("visibilitychange", visible);
  window.addEventListener("pageshow", fn);
  window.addEventListener("focus", fn);
  return () => {
    document.removeEventListener("visibilitychange", visible);
    window.removeEventListener("pageshow", fn);
    window.removeEventListener("focus", fn);
  };
}
