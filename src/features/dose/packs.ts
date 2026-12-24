import type { LabelIndex, Pack } from "@/lib/label-index";

let of: LabelIndex | null = null;
let map = new Map<number, Pack>();
/** The packages by their number, made once for the file that is open. */
export function packsById(index: LabelIndex): Map<number, Pack> {
  if (of !== index) { of = index; map = new Map(index.packs.map((p) => [p.dsldId, p])); }
  return map;
}
