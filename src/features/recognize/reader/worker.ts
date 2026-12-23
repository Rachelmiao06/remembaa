// Runs the reader away from the screen, so scrolling and tapping stay smooth while it works.
import { openEngine, type Parts } from "./engine";
import { linesIn, type Line, type Pixels, type Run } from "./lines";

export type Ask = { open: Parts; letters: string[] } | { read: Pixels };
export type Tell = { is: "open" } | { is: "step"; done: number } | { is: "lines"; lines: Line[] } | { is: "failed"; why: string };

const here = self as unknown as { onmessage: ((e: MessageEvent<Ask>) => void) | null; postMessage: (m: Tell) => void };
let run: Run | null = null;
let letters: string[] = [];

here.onmessage = async ({ data }) => {
  try {
    if ("open" in data) { letters = data.letters; run = await openEngine(data.open); here.postMessage({ is: "open" }); return; }
    if (!run) throw new Error("not open");
    here.postMessage({ is: "lines", lines: await linesIn(data.read, letters, run, (done) => here.postMessage({ is: "step", done })) });
  } catch (e) { here.postMessage({ is: "failed", why: String(e) }); }
};
