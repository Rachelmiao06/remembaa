// The typeface question is settled: set A (docs/FONTS.md), for the whole app. The stacks are tokens in
// src/app/globals.css, the @font-face rules are in src/app/fonts.css. Nothing reads `?font=` any more.
// What is left here only keeps the unlinked comparison page (src/features/compare) compiling.
export const DEFAULT_FONT = "a";
export const FONT_SETS: Record<string, { label: string }> = { a: { label: "A" } };
