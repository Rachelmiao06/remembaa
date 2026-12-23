// The type pairing of /today-2 and /journal-2. This file is the only place in the two folders where a
// font family is written. Each role is one CSS custom property, set on the root wrapper (Shell2 in calm.tsx):
//
//   --font-brand    the wordmark and the one expressive serif line of a screen
//   --font-numeral  dates and times
//   --font-name     supplement names (medium weight)
//   --font-body     body text and amounts
//   --font-voice    what the sheep says, and other emotional moments (handwriting)
//
// A set gives a stack only for the roles it changes. A role it leaves out is not set at all, and the
// classes in calm.tsx (FONT) fall back to the current stacks: --font-display for brand and for the date,
// --font-ui for everything else. `?font=<key>` picks a whole set; an unknown key means "system".
export type FontRole = "brand" | "numeral" | "name" | "body" | "voice";

export type FontSet = {
  /** Shown in the selector on /compare. */
  label: string;
  /** Role → font stack. End every stack with the token it replaces, e.g. `"Some Round SC", var(--font-ui)`. */
  stacks: Partial<Record<FontRole, string>>;
  /** The @font-face rules of the set, as CSS. Shell2 writes them into the page while the set is on. */
  faces?: string;
};

export const FONT_SETS: Record<string, FontSet> = {
  /** Today's look: nothing is set, every role falls back. */
  system: { label: "系统", stacks: {} },

  // ── SLOT 1 ── first pairing, to be filled when the candidates are chosen ──────────────────────────
  // set1: {
  //   label: "…",
  //   stacks: { numeral: `"…", var(--font-display)`, name: `"…", var(--font-ui)`, body: `"…", var(--font-ui)`, voice: `"…", var(--font-ui)` },
  //   faces: `@font-face { font-family: "…"; src: url("/fonts/….woff2") format("woff2"); font-display: swap; }`,
  // },

  // ── SLOT 2 ── second pairing ──────────────────────────────────────────────────────────────────────
  // set2: { label: "…", stacks: {}, faces: `` },

  // ── SLOT 3 ── third pairing ───────────────────────────────────────────────────────────────────────
  // set3: { label: "…", stacks: {}, faces: `` },
};

export const DEFAULT_FONT = "system";

export const fontSetOf = (key: string | null): FontSet => (key && Object.hasOwn(FONT_SETS, key) ? FONT_SETS[key] : FONT_SETS[DEFAULT_FONT]);

/** The query string that carries the chosen set from one calm page to the other. "" for the default. */
export const fontQuery = (search: string): string => {
  const key = new URLSearchParams(search).get("font");
  return key && key !== DEFAULT_FONT && Object.hasOwn(FONT_SETS, key) ? `?font=${encodeURIComponent(key)}` : "";
};
