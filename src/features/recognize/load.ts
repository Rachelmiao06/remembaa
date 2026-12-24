// Opens the bundled label index (2.4 MB, from this app's own address) once, the first time somebody searches.
// What is typed never leaves the phone: the whole file comes down, the search runs here.
import { useEffect, useState } from "react";
import { parseIndex, type LabelIndex } from "@/lib/product-search";

const FILE = "/data/dsld-index.tsv.gz";
let opening: Promise<LabelIndex> | null = null;

/** The text of a bundled .gz file, from this app's own address. */
export async function openText(file: string): Promise<string> {
  const res = await fetch(file);
  if (!res.ok) throw new Error(`${file}: ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  /* Some servers unpack .gz on the way. The first two bytes say whether this one did. */
  const packed = bytes[0] === 0x1f && bytes[1] === 0x8b;
  return packed
    ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text()
    : new TextDecoder().decode(bytes);
}

export function openIndex(): Promise<LabelIndex> {
  opening ??= openText(FILE).then(parseIndex).catch((e) => { opening = null; throw e; });
  return opening;
}

export type IndexState = { is: "closed" | "opening" | "failed"; index: null } | { is: "ready"; index: LabelIndex };

/** `wanted` false: nothing is fetched yet. */
export function useLabelIndex(wanted: boolean): [IndexState, () => void] {
  const [state, setState] = useState<IndexState>({ is: "closed", index: null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!wanted) return;
    let live = true;
    openIndex().then((index) => { if (live) setState({ is: "ready", index }); }, () => { if (live) setState({ is: "failed", index: null }); });
    return () => { live = false; };
  }, [wanted, attempt]);
  const shown: IndexState = wanted && state.is === "closed" ? { is: "opening", index: null } : state;
  return [shown, () => { setState({ is: "opening", index: null }); setAttempt((n) => n + 1); }];
}
