// Cuts bottles out away from the screen. The pieces of the photo stay inside this page.
import { InferenceSession, Tensor as OrtTensor, env } from "onnxruntime-web/wasm";
import { LOOK, cutBottle, framesIn, type Bottle, type Cutter, type Frame, type Look } from "./cutout";
import type { Pixels } from "./lines";

export type CutAsk = { open: { engine: ArrayBuffer; see: ArrayBuffer; cut: ArrayBuffer } } | { photo: Pixels; bottles: Bottle[] };
/** `piece`: which part of the photo `alpha` covers. `frame`: where the bottle stands. */
export type CutTell = { is: "open" } | { is: "cut"; n: number; got: { alpha: Uint8ClampedArray<ArrayBuffer>; width: number; height: number; piece: Frame; frame: Frame } | null } | { is: "done" } | { is: "failed"; why: string };

const here = self as unknown as { onmessage: ((e: MessageEvent<CutAsk>) => void) | null; postMessage: (m: CutTell, move?: Transferable[]) => void };
let model: Cutter | null = null;

async function open({ engine, see, cut }: { engine: ArrayBuffer; see: ArrayBuffer; cut: ArrayBuffer }): Promise<Cutter> {
  env.wasm.numThreads = 1;
  env.wasm.wasmBinary = engine;
  const start = (m: ArrayBuffer) => InferenceSession.create(new Uint8Array(m), { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
  const a = await start(see), b = await start(cut);
  return {
    see: (t) => a.run({ pixel_values: new OrtTensor("float32", t.data, t.dims) }),
    draw: async (seen, p, labels) => {
      const r = await b.run({ ...(seen as Record<string, OrtTensor>), input_points: new OrtTensor("float32", p.data, p.dims), input_labels: new OrtTensor("int64", BigInt64Array.from(labels, BigInt), [1, 1, labels.length]) });
      return { logits: r.pred_masks.data as Float32Array, scores: r.iou_scores.data as Float32Array };
    },
  };
}

/** A piece of the photo, made smaller by averaging. */
const lookAt = (photo: Pixels): Look => (f) => {
  const s = Math.min(1, LOOK / Math.max(f.w, f.h)), width = Math.max(1, Math.round(f.w * s)), height = Math.max(1, Math.round(f.h * s)), data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const x0 = Math.floor(f.x + x / s), y0 = Math.floor(f.y + y / s), x1 = Math.min(photo.width, Math.max(x0 + 1, Math.floor(f.x + (x + 1) / s))), y1 = Math.min(photo.height, Math.max(y0 + 1, Math.floor(f.y + (y + 1) / s)));
    let [n, r, g, b] = [0, 0, 0, 0];
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const k = (j * photo.width + i) * 4; n++; r += photo.data[k]; g += photo.data[k + 1]; b += photo.data[k + 2]; }
    const o = (y * width + x) * 4;
    if (n > 0) { data[o] = r / n; data[o + 1] = g / n; data[o + 2] = b / n; data[o + 3] = 255; }
  }
  return { data, width, height };
};

here.onmessage = async ({ data }) => {
  try {
    if ("open" in data) { model = await open(data.open); here.postMessage({ is: "open" }); return; }
    if (!model) throw new Error("not open");
    const { photo, bottles } = data, look = lookAt(photo);
    const frames = await framesIn(photo, bottles, look, model);
    for (const [n, b] of bottles.entries()) {
      const r = await cutBottle(photo, { ...b, frame: frames[n] }, look, model);
      if (r) here.postMessage({ is: "cut", n, got: { alpha: r.cut.alpha, width: r.cut.width, height: r.cut.height, piece: r.piece, frame: r.frame } }, [r.cut.alpha.buffer]);
      else here.postMessage({ is: "cut", n, got: null });
    }
    here.postMessage({ is: "done" });
  } catch (e) { here.postMessage({ is: "failed", why: String(e) }); }
};
